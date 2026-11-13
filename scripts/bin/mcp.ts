#!/usr/bin/env node
// Turn device MCP servers on or off for the project in the current directory:
//   mcp                  show what's on here
//   mcp ios | android    enable that group for this project (Claude's local scope)
//   mcp ios off          disable it again
// Browsers (Chrome, Firefox, Safari) are always on — scripts/lib/mcp.ts.

import { alwaysOn, onDemand, putServer, removeServer, storedServers } from '../lib/mcp.ts';
import { ok, warn } from '../lib/utils.ts';

const [group, action = 'on'] = process.argv.slice(2);
const here = storedServers('local');
const everywhere = storedServers('user');

if (!group) {
  console.log(`Always on: ${Object.keys(alwaysOn).filter((name) => name in everywhere).join(', ')}`);
  for (const [name, servers] of Object.entries(onDemand)) {
    const enabled = Object.keys(servers).every((server) => server in here);
    console.log(`${name.padEnd(8)} ${enabled ? 'on' : 'off'} here  (${Object.keys(servers).join(', ')})`);
  }
  console.log('\nUsage: mcp <group> [on|off] — then restart Claude Code in this directory');
  process.exit(0);
}

const servers = onDemand[group];
if (!servers || !['on', 'off'].includes(action)) {
  warn(`usage: mcp <${Object.keys(onDemand).join('|')}> [on|off]`);
  process.exit(1);
}

for (const [name, server] of Object.entries(servers)) {
  if (action === 'off') {
    if (name in here) removeServer(name, 'local');
    ok(`${name} off`);
  } else {
    putServer(name, server, 'local', here);
    ok(`${name} on`);
  }
}
console.log(`Restart Claude Code in ${process.cwd()} to pick it up.`);
