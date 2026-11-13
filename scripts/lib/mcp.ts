// Claude Code MCP servers, shared by scripts/install.ts (always-on servers, user
// scope) and the `mcp` command in scripts/bin/mcp.ts (on-demand groups, enabled
// per project).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { home, run } from './utils.ts';

export type McpServer = { type: 'stdio'; command: string; args: string[] } | { type: 'http'; url: string };

// npm-based servers are installed by mise (home/.config/mise/config.toml); its shims
// resolve them for any client, including GUI apps that never read .zshrc
export const miseShims = join(home, '.local', 'share', 'mise', 'shims');
const shim = (name: string) => join(miseShims, name);
const stdio = (command: string, ...args: string[]): McpServer => ({ type: 'stdio', command, args });
const http = (url: string): McpServer => ({ type: 'http', url });

/** Added for every project. Each one starts its browser only on first use. */
export const alwaysOn: Record<string, McpServer> = {
  // Chrome, clean profile — Lighthouse, performance traces, network
  'chrome-devtools': stdio(shim('chrome-devtools-mcp'), '--isolated', '--no-usage-statistics'),
  // Firefox (Mozilla) — trusts the macOS keychain, so portless HTTPS URLs load
  'firefox-devtools': stdio(shim('firefox-devtools-mcp'), '--pref', 'security.enterprise_roots.enabled=true'),
  // Safari — Apple's own MCP server, built into safaridriver (Safari 27+)
  safari: stdio('/usr/bin/safaridriver', '--mcp'),

  fallow: stdio(shim('fallow-mcp')),
  'nuxt-docs': http('https://nuxt.com/mcp'),
  'vue-docs': http('https://mcp.vue-mcp.org/mcp'),
  'better-auth-docs': http('https://mcp.better-auth.com/mcp'),
  motion: http('https://mcp.motion.dev'),
  'threejs-resources': http('https://threejsresources.com/api/mcp'),
};

/** Device servers, enabled per project with `mcp ios` / `mcp android`. */
export const onDemand: Record<string, Record<string, McpServer>> = {
  ios: {
    // Simulators: boot, build, install, launch, screenshots, taps (XcodeBuildMCP)
    xcodebuild: stdio(shim('xcodebuildmcp'), 'mcp'),
    // Apple's bridge to a running Xcode (builds, tests, previews)
    xcode: stdio('xcrun', 'mcpbridge'),
  },
  android: {
    // Chrome inside the emulator, reachable once `adb-link` forwards port 9333
    'chrome-devtools-android': stdio(
      shim('chrome-devtools-mcp'),
      '--wsEndpoint=ws://127.0.0.1:9333/devtools/browser/',
      '--no-usage-statistics',
    ),
  },
};

export type Scope = 'user' | 'local';
type Stored = { type?: string; command?: string; args?: string[]; url?: string };

/** Servers Claude has stored for a scope (`local` = the project at `cwd`). */
export function storedServers(scope: Scope, cwd = process.cwd()): Record<string, Stored> {
  const file = join(home, '.claude.json');
  if (!existsSync(file)) return {};
  const config = JSON.parse(readFileSync(file, 'utf8'));
  return (scope === 'user' ? config.mcpServers : config.projects?.[cwd]?.mcpServers) ?? {};
}

export function sameServer(stored: Stored | undefined, wanted: McpServer): boolean {
  if (!stored) return false;
  if (wanted.type === 'http') return stored.type === 'http' && stored.url === wanted.url;
  return (
    (stored.type ?? 'stdio') === 'stdio' &&
    stored.command === wanted.command &&
    JSON.stringify(stored.args ?? []) === JSON.stringify(wanted.args)
  );
}

const shellQuote = (value: string) => `'${value.replaceAll("'", `'\\''`)}'`;

/** Add `name`, replacing a stored server whose config differs. Returns false if it was already current. */
export function putServer(name: string, server: McpServer, scope: Scope, stored = storedServers(scope)): boolean {
  if (sameServer(stored[name], server)) return false;
  if (stored[name]) removeServer(name, scope);
  run(`claude mcp add-json ${name} ${shellQuote(JSON.stringify(server))} --scope ${scope}`, { silent: true });
  return true;
}

export function removeServer(name: string, scope: Scope) {
  run(`claude mcp remove ${name} --scope ${scope}`, { silent: true });
}
