#!/usr/bin/env node
// Main installer — run from the repo root: node scripts/install.ts [--dry-run]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dryRun, home, link, mergeJson, ok, probe, run, step, warn } from './lib/utils.ts';

const dotfiles = join(home, 'Development', '.dotfiles');

// Casks from third-party taps that Homebrew refuses to load until trusted.
// Each one is also listed in the Brewfile.
const trustedCasks = ['android/tap/android-cli'];

// User-scope Claude Code MCP servers. Claude keeps them in ~/.claude.json next to
// its own state, so they are declared here and added through the CLI.
const mcpServers: Record<string, string> = {
  // Chrome inside the Android emulator, reachable once `adb-link` forwards port 9333
  'chrome-devtools-android':
    'npx -y chrome-devtools-mcp@latest --wsEndpoint=ws://127.0.0.1:9333/devtools/browser/ --no-usage-statistics',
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

if (!existsSync(join(dotfiles, 'Brewfile'))) {
  console.error(`Expected the repo at ${dotfiles} — clone it there first.`);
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

step('Trusting third-party Homebrew casks');
const taps = probe('brew tap').output.split('\n');
for (const cask of trustedCasks) {
  const tap = cask.split('/').slice(0, 2).join('/');
  if (taps.includes(tap) && probe(`brew info --cask ${cask}`).ok) {
    ok(`${cask} already trusted`);
    continue;
  }
  try {
    run(`brew tap ${tap}`);
    run(`brew trust --cask ${cask}`);
  } catch {
    incomplete = true;
    warn(`could not trust ${cask} — brew bundle will fail on it`);
  }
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

// ssh wants its directory private before anything is linked into it
if (!dryRun) mkdirSync(join(home, '.ssh'), { recursive: true, mode: 0o700 });
link(join(dotfiles, '.ssh', 'config'), join(home, '.ssh', 'config'));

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

  for (const [name, command] of Object.entries(mcpServers)) {
    if (probe(`claude mcp get ${name}`).ok) {
      ok(`MCP server ${name} already added`);
      continue;
    }
    try {
      run(`claude mcp add ${name} --scope user -- ${command}`);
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
process.exit(incomplete ? 1 : 0);
