#!/usr/bin/env node
// Record the skills installed on this Mac in claude/skills.json — run after
// `skills add …` or `skills remove …`, then commit the change.

import { writeFileSync } from 'node:fs';
import { manifestFromLock, manifestPath, readLock, readManifest } from '../lib/skills.ts';
import { ok } from '../lib/utils.ts';

const lock = readLock();
let agents = lock.lastSelectedAgents ?? [];
try {
  agents = readManifest().agents; // keep the agents chosen in the repo
} catch {}

const manifest = manifestFromLock(lock, agents);
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const count = Object.values(manifest.sources).flat().length;
ok(`${count} skills from ${Object.keys(manifest.sources).length} sources → ${manifestPath}`);
