#!/usr/bin/env node
// Main installer — run from the repo root: node scripts/install.ts [--dry-run]

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { alwaysOn, miseShims, onDemand, putServer, removeServer, storedServers } from './lib/mcp.ts';
import { readLock, readManifest } from './lib/skills.ts';
import { dryRun, home, link, mergeJson, ok, probe, run, step, warn } from './lib/utils.ts';

// The repo root, wherever it was cloned (bootstrap.sh uses ~/Development/.dotfiles)
const dotfiles = dirname(import.meta.dirname);

// bootstrap.sh runs this before .zshrc ever has: put mise's shims (node, pnpm and the
// CLIs in home/.config/mise/config.toml) on PATH so later steps find what earlier ones installed
process.env.PATH = [miseShims, process.env.PATH].join(':');

// User-scope servers this repo used to add, removed on the next sync
const retiredServers = ['playwright-webkit'];

/** Parsed JSON output of a read-only command, or `fallback` if it fails. */
function probeJson<T>(command: string, fallback: T): T {
  const result = probe(command);
  if (!result.ok) return fallback;
  try {
    return JSON.parse(result.output) as T;
  } catch {
    return fallback;
  }
}


if (!existsSync(join(dotfiles, 'Brewfile'))) {
  console.error(`Expected the repo at ${dotfiles} — run this from a clone of the dotfiles repo.`);
  process.exit(1);
}

console.log('\n🖥  Setting up this Mac' + (dryRun ? ' (dry run)' : ''));

let incomplete = false;

step('Hiding "last login" message');
if (existsSync(join(home, '.hushlogin'))) {
  ok('~/.hushlogin already exists');
} else {
  if (!dryRun) writeFileSync(join(home, '.hushlogin'), '');
  ok('~/.hushlogin');
}

step('Installing Homebrew packages');
const brewfile = join(dotfiles, 'Brewfile');
const check = probe(`brew bundle check --verbose --file ${brewfile}`);

if (check.ok) {
  ok('all Brewfile packages already installed');
} else {
  const missing = check.output.split('\n').filter((line) => line.startsWith('→'));
  if (missing.length > 0) {
    warn(`${missing.length} missing or outdated:`);
    for (const line of missing) console.log(`    ${line.replace('→ ', '')}`);
  } else {
    warn('brew bundle check failed:');
    console.log(check.output.trim());
  }
  try {
    run(`brew bundle --file ${brewfile}`);
  } catch {
    incomplete = true;
    warn('some Brewfile packages failed — continuing; re-run `pnpm sync` to retry');
  }
}

step('Checking Xcode and iOS simulators');
const developerDir = probe('xcode-select -p').output.trim();
if (!existsSync('/Applications/Xcode.app')) {
  warn('Xcode is not installed — install it with: xcodes install --latest --select');
} else if (!developerDir.startsWith('/Applications/Xcode.app')) {
  warn(`xcode-select points at ${developerDir || 'nothing'}, not Xcode`);
  console.log('    fix: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer');
} else if (!probe('xcodebuild -checkFirstLaunchStatus').ok) {
  warn("Xcode's first-launch setup hasn't run — fix: sudo xcodebuild -runFirstLaunch");
} else {
  const runtimes = probe('xcrun simctl list runtimes').output.split('\n').filter((line) => line.startsWith('iOS '));
  if (runtimes.length === 0) {
    warn('no iOS simulator runtime — fix: xcodebuild -downloadPlatform iOS');
  } else {
    ok(`Xcode ready, iOS runtimes: ${runtimes.map((line) => line.split(' (')[0]).join(', ')}`);
  }
}

step('Checking the Android SDK');
const androidSdk = join(home, 'Library', 'Android', 'sdk');
if (existsSync(join(androidSdk, 'platform-tools', 'adb')) && existsSync(join(androidSdk, 'emulator', 'emulator'))) {
  ok(`${androidSdk} has adb and the emulator`);
} else {
  warn('no Android SDK yet — open Android Studio once and finish its setup wizard');
  console.log('    it installs the SDK, the emulator and a virtual device into ~/Library/Android/sdk');
}

step('Installing oh-my-zsh');
if (existsSync(join(home, '.oh-my-zsh'))) {
  ok('already installed');
} else {
  run(
    'RUNZSH=no CHSH=no KEEP_ZSHRC=yes sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"',
  );
}

step('Linking dotfiles');
// Every file under home/ is symlinked to the same path in $HOME — add a dotfile by adding it there
// ssh refuses to use a config inside a directory others can read
if (!dryRun) for (const dir of ['.ssh', '.ssh/config.d', '.ssh/sockets']) mkdirSync(join(home, dir), { recursive: true, mode: 0o700 });
const homeDir = join(dotfiles, 'home');
for (const file of readdirSync(homeDir, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || file.name === '.DS_Store') continue;
  const path = relative(homeDir, join(file.parentPath, file.name));
  link(join(homeDir, path), join(home, path));
}
// The 1Password plugin starts `1password-mcp` from PATH; the app ships it inside its bundle
const onePasswordMcp = '/Applications/1Password.app/Contents/MacOS/1password-mcp';
if (existsSync(onePasswordMcp)) link(onePasswordMcp, join(home, '.local', 'bin', '1password-mcp'));

step('Scanning commits in this repo for secrets');
if (probe(`git -C ${dotfiles} config core.hooksPath`).output.trim() === '.githooks') {
  ok('gitleaks pre-commit hook already enabled');
} else {
  run(`git -C ${dotfiles} config core.hooksPath .githooks`);
  ok('gitleaks pre-commit hook enabled (.githooks/pre-commit)');
}

step('Installing runtimes and CLIs with mise');
const miseConfig = join(dotfiles, 'home', '.config', 'mise', 'config.toml');
if (!probe('command -v mise').ok) {
  incomplete = true;
  warn('mise is not on PATH — skipping; it comes from the Brewfile');
} else if (probe('mise ls --current --missing').output.trim() === '') {
  ok(`all tools in ${relative(dotfiles, miseConfig)} installed`);
} else {
  try {
    run('mise install');
  } catch {
    incomplete = true;
    warn('mise install failed');
  }
}

// CLIs used to be `pnpm add -g` globals; drop a global copy of anything mise now provides
const miseNpmTools = [...readFileSync(miseConfig, 'utf8').matchAll(/^"npm:([^"]+)"/gm)].map((match) => match[1]);
const pnpmGlobals = probeJson<{ dependencies?: Record<string, unknown> }[]>('pnpm ls -g --json', []).flatMap(
  (entry) => Object.keys(entry.dependencies ?? {}),
);
const shadowed = pnpmGlobals.filter((name) => miseNpmTools.includes(name));
if (shadowed.length > 0) run(`pnpm remove -g ${shadowed.join(' ')}`);

step('Installing agent skills');
if (!probe('command -v skills').ok) {
  incomplete = true;
  warn('the skills CLI is not on PATH — skipping; it comes from mise');
} else {
  const wanted = readManifest();
  const installedSkills = new Set(Object.keys(readLock().skills ?? {}));
  const wantedSkills = Object.values(wanted.sources).flat();
  for (const [source, names] of Object.entries(wanted.sources)) {
    const missing = names.filter((name) => !installedSkills.has(name));
    if (missing.length === 0) continue;
    try {
      run(`skills add ${source} -g -y -a ${wanted.agents.join(' ')} -s ${missing.join(' ')}`);
    } catch {
      incomplete = true;
      warn(`could not install ${missing.join(', ')} from ${source}`);
    }
  }
  if (wantedSkills.every((name) => installedSkills.has(name))) ok(`all ${wantedSkills.length} skills in claude/skills.json installed`);
  const unrecorded = [...installedSkills].filter((name) => !wantedSkills.includes(name));
  if (unrecorded.length > 0) warn(`${unrecorded.length} installed skill(s) not in claude/skills.json — record them: skills-save`);
}

step('Configuring Claude Code');
// Merged, not linked: Claude Code rewrites settings.json and would replace a symlink
const claudeSettings = join(dotfiles, 'claude', 'settings.json');
mergeJson(claudeSettings, join(home, '.claude', 'settings.json'));

if (!probe('command -v claude').ok) {
  incomplete = true;
  warn('claude is not on PATH — skipping plugins and MCP servers');
} else {
  type MarketplaceSource = { source: 'github'; repo: string } | { source: 'git'; url: string };
  const settings = JSON.parse(readFileSync(claudeSettings, 'utf8')) as {
    enabledPlugins?: Record<string, boolean>;
    extraKnownMarketplaces?: Record<string, { source: MarketplaceSource }>;
  };
  const installed = new Set(
    probeJson<{ id: string; scope: string }[]>('claude plugin list --json', [])
      .filter((plugin) => plugin.scope === 'user')
      .map((plugin) => plugin.id),
  );
  const marketplaces = new Set(
    probeJson<{ name: string }[]>('claude plugin marketplace list --json', []).map((m) => m.name),
  );

  for (const [id, enabled] of Object.entries(settings.enabledPlugins ?? {})) {
    if (!enabled) continue;
    if (installed.has(id)) {
      ok(`plugin ${id} already installed`);
      continue;
    }
    const marketplace = id.slice(id.indexOf('@') + 1);
    try {
      if (!marketplaces.has(marketplace)) {
        const source = settings.extraKnownMarketplaces?.[marketplace]?.source;
        if (!source) throw new Error(`no extraKnownMarketplaces entry for ${marketplace}`);
        run(`claude plugin marketplace add ${source.source === 'github' ? source.repo : source.url}`);
        marketplaces.add(marketplace);
      }
      run(`claude plugin install ${id} --scope user`);
    } catch (error) {
      incomplete = true;
      warn(`could not install plugin ${id}: ${(error as Error).message.split('\n')[0]}`);
    }
  }

  const stored = storedServers('user');
  for (const [name, server] of Object.entries(alwaysOn)) {
    try {
      if (putServer(name, server, 'user', stored)) ok(`MCP server ${name} added`);
      else ok(`MCP server ${name} already added`);
    } catch {
      incomplete = true;
      warn(`could not add MCP server ${name}`);
    }
  }
  // Device servers are per project (`mcp ios`, `mcp android`), not on for every session
  const perProject = Object.values(onDemand).flatMap((group) => Object.keys(group));
  for (const name of [...retiredServers, ...perProject]) {
    if (!(name in stored)) continue;
    removeServer(name, 'user');
    ok(`MCP server ${name} removed from user scope`);
  }
}

// Read-only: what still needs a one-time sign-in. Not counted as a failure.
step('Checking sign-ins');
const signIns: [name: string, signedIn: () => boolean, fix: string][] = [
  ['GitHub CLI', () => probe('gh auth status').ok, 'gh auth login'],
  ['Vercel CLI', () => probe('vercel whoami').ok, 'vercel login'],
  [
    '1Password CLI',
    () => probe('op account list --format json').output.includes('"url"'),
    '1Password ▸ Settings ▸ Developer ▸ Integrate with 1Password CLI',
  ],
  ['CodeRabbit CLI', () => /signed in/i.test(probe('coderabbit auth status').output), 'coderabbit auth login'],
];
for (const [name, signedIn, fix] of signIns) {
  if (signedIn()) ok(`${name} signed in`);
  else warn(`${name} not signed in — ${fix}`);
}
if (probe('command -v claude').ok) {
  // e.g. "plugin:sentry:sentry: https://mcp.sentry.dev/mcp (HTTP) - ! Needs authentication"
  const pending = probe('claude mcp list')
    .output.split('\n')
    .filter((line) => line.includes('Needs authentication'))
    .map((line) => /^(\S+?): /.exec(line)?.[1]?.split(':').at(-1))
    .filter(Boolean);
  if (pending.length === 0) ok('Claude Code MCP servers all signed in');
  else warn(`Claude Code MCP servers to sign in to — run /mcp in Claude Code: ${pending.join(', ')}`);
}

if (dryRun) {
  console.log('\n🔍 Dry run — nothing was changed. Apply with: pnpm sync');
} else {
  if (incomplete) {
    console.log('\n⚠️  Finished with some failures — safe to re-run: pnpm sync');
  } else {
    console.log('\n✨ Done. Next steps:');
  }
  console.log('   • restart the terminal (or run: exec zsh)');
  console.log('   • optionally apply macOS defaults: node scripts/macos.ts');
  warn('anything replaced by symlinks was backed up to ~/.dotfiles-backup/');
}
// A dry run reports problems but changes nothing, so it doesn't fail (CI runs it)
process.exit(incomplete && !dryRun ? 1 : 0);
