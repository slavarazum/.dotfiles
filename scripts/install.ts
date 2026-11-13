#!/usr/bin/env node
// Main installer — run from the repo root: node scripts/install.ts [--dry-run]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { dryRun, home, link, mergeJson, ok, probe, run, step, warn } from './lib/utils.ts';

// The repo root, wherever it was cloned (bootstrap.sh uses ~/Development/.dotfiles)
const dotfiles = dirname(import.meta.dirname);
const pnpmBin = join(home, 'Library', 'pnpm', 'bin');

// Global CLIs, installed with `pnpm add -g`. Several of them are MCP servers below:
// a global install starts faster than `npx -y …@latest` on every session.
const pnpmGlobals = [
  'agent-browser', // scripted browser runs for QA (Chromium)
  'chrome-devtools-mcp', // desktop Chrome + Chrome in the Android emulator
  '@mozilla/firefox-devtools-mcp', // Firefox
  '@playwright/mcp', // WebKit, the engine behind Safari
  'xcodebuildmcp', // iOS simulators: build, run, screenshots, taps
  'convex',
  'fallow',
  'portless',
  'vercel',
];

type McpServer = { type: 'stdio'; command: string; args?: string[] } | { type: 'http'; url: string };

// User-scope Claude Code MCP servers. Claude keeps them in ~/.claude.json next to
// its own state, so they are declared here and written through the CLI. A server
// whose config differs from this is replaced; servers not listed are left alone.
const stdio = (command: string, ...args: string[]): McpServer => ({ type: 'stdio', command, args });
const http = (url: string): McpServer => ({ type: 'http', url });
const mcpServers: Record<string, McpServer> = {
  // Browsers
  'chrome-devtools': stdio(join(pnpmBin, 'chrome-devtools-mcp'), '--isolated', '--no-usage-statistics'),
  'firefox-devtools': stdio(join(pnpmBin, 'firefox-devtools-mcp')),
  'playwright-webkit': stdio(join(pnpmBin, 'playwright-mcp'), '--browser', 'webkit', '--isolated'),

  // Devices — Chrome inside the Android emulator, reachable once `adb-link` forwards port 9333
  'chrome-devtools-android': stdio(
    join(pnpmBin, 'chrome-devtools-mcp'),
    '--wsEndpoint=ws://127.0.0.1:9333/devtools/browser/',
    '--no-usage-statistics',
  ),
  // iOS simulators (boot, build, install, screenshots, UI automation)
  xcodebuild: stdio(join(pnpmBin, 'xcodebuildmcp'), 'mcp'),
  // Apple's own Xcode MCP bridge — needs Xcode running with a project open
  xcode: stdio('xcrun', 'mcpbridge'),

  // Code analysis and docs
  fallow: stdio(join(pnpmBin, 'fallow-mcp')),
  'nuxt-docs': http('https://nuxt.com/mcp'),
  'vue-docs': http('https://mcp.vue-mcp.org/mcp'),
  motion: http('https://mcp.motion.dev'),
  'threejs-resources': http('https://threejsresources.com/api/mcp'),
};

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

const shellQuote = (value: string) => `'${value.replaceAll("'", `'\\''`)}'`;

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
link(join(dotfiles, '.zshrc'), join(home, '.zshrc'));
link(join(dotfiles, '.gitconfig'), join(home, '.gitconfig'));
link(join(dotfiles, '.inputrc'), join(home, '.inputrc'));
link(join(dotfiles, '.config', 'starship.toml'), join(home, '.config', 'starship.toml'));
link(join(dotfiles, '.config', 'ghostty', 'config'), join(home, '.config', 'ghostty', 'config'));
link(join(dotfiles, '.config', 'gh', 'config.yml'), join(home, '.config', 'gh', 'config.yml'));
link(join(dotfiles, '.config', 'mise', 'config.toml'), join(home, '.config', 'mise', 'config.toml'));
link(join(dotfiles, '.claude', 'CLAUDE.md'), join(home, '.claude', 'CLAUDE.md'));

// ssh wants its directories private before anything is linked into them
if (!dryRun) {
  mkdirSync(join(home, '.ssh', 'config.d'), { recursive: true, mode: 0o700 });
  mkdirSync(join(home, '.ssh', 'sockets'), { recursive: true, mode: 0o700 });
}
link(join(dotfiles, '.ssh', 'config'), join(home, '.ssh', 'config'));

step('Scanning commits in this repo for secrets');
if (probe(`git -C ${dotfiles} config core.hooksPath`).output.trim() === '.githooks') {
  ok('gitleaks pre-commit hook already enabled');
} else {
  run(`git -C ${dotfiles} config core.hooksPath .githooks`);
  ok('gitleaks pre-commit hook enabled (.githooks/pre-commit)');
}

step('Installing Node with mise');
if (!probe('command -v mise').ok) {
  incomplete = true;
  warn('mise is not on PATH — skipping; it comes from the Brewfile');
} else if (probe('mise ls --current --missing').output.trim() === '') {
  ok(`node ${probe('mise exec -- node --version').output.trim()} from ~/.config/mise/config.toml`);
} else {
  try {
    run('mise install');
  } catch {
    incomplete = true;
    warn('mise install failed');
  }
}

step('Installing global pnpm packages');
const globals = probeJson<{ dependencies?: Record<string, unknown> }[]>('pnpm ls -g --json', []);
const installedGlobals = new Set(globals.flatMap((entry) => Object.keys(entry.dependencies ?? {})));
const missingGlobals = pnpmGlobals.filter((name) => !installedGlobals.has(name));
if (missingGlobals.length === 0) {
  ok(`all ${pnpmGlobals.length} already installed`);
} else {
  try {
    run(`pnpm add -g ${missingGlobals.join(' ')}`);
  } catch {
    incomplete = true;
    warn(`could not install: ${missingGlobals.join(', ')}`);
  }
}

step('Installing Playwright WebKit (Safari engine) for the playwright-webkit MCP server');
// Uses the playwright copy inside @playwright/mcp, so the browser build always matches it
const playwrightMcpPath = globals
  .map((entry) => (entry.dependencies?.['@playwright/mcp'] as { path?: string } | undefined)?.path)
  .find(Boolean);
const playwrightPackage = playwrightMcpPath
  ? probe(
      `node -p "require.resolve('playwright/package.json', { paths: [require('node:fs').realpathSync('${playwrightMcpPath}')] })"`,
    )
  : { ok: false, output: '' };
if (!playwrightPackage.ok) {
  warn('@playwright/mcp is not installed yet — re-run after the pnpm step succeeds');
} else {
  const playwrightCli = `node ${join(dirname(playwrightPackage.output.trim()), 'cli.js')}`;
  const location = /Install location:\s+(\S+webkit-\d+)/.exec(probe(`${playwrightCli} install --dry-run webkit`).output)?.[1];
  if (location && existsSync(location)) {
    ok(`WebKit already installed (${location})`);
  } else {
    try {
      run(`${playwrightCli} install webkit`);
    } catch {
      incomplete = true;
      warn('could not install Playwright WebKit');
    }
  }
}

step('Configuring Claude Code');
// Merged, not linked: Claude Code rewrites settings.json and would replace a symlink
const claudeSettings = join(dotfiles, '.claude', 'settings.json');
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

  // User-scope servers as Claude stored them, to compare with the declarations
  const claudeJson = join(home, '.claude.json');
  const current: Record<string, Partial<McpServer & { args: string[]; command: string; url: string }>> =
    existsSync(claudeJson) ? (JSON.parse(readFileSync(claudeJson, 'utf8')).mcpServers ?? {}) : {};
  const sameServer = (name: string, wanted: McpServer) => {
    const have = current[name];
    if (!have) return false;
    if (wanted.type === 'http') return have.type === 'http' && have.url === wanted.url;
    return (
      (have.type ?? 'stdio') === 'stdio' &&
      have.command === wanted.command &&
      JSON.stringify(have.args ?? []) === JSON.stringify(wanted.args ?? [])
    );
  };

  for (const [name, server] of Object.entries(mcpServers)) {
    if (sameServer(name, server)) {
      ok(`MCP server ${name} already added`);
      continue;
    }
    try {
      if (current[name]) run(`claude mcp remove ${name} --scope user`, { silent: true });
      run(`claude mcp add-json ${name} ${shellQuote(JSON.stringify(server))} --scope user`);
    } catch {
      incomplete = true;
      warn(`could not add MCP server ${name}`);
    }
  }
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
