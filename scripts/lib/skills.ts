// Agent skills (the `skills` CLI, installed by mise). claude/skills.json lists which
// skills to have, grouped by source repo; the CLI's own lock at ~/.agents/.skill-lock.json
// records what is installed. The lock carries timestamps and hashes, so it isn't tracked.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { home } from './utils.ts';

export type SkillsManifest = {
  /** Agents the skills are linked into (`skills add -a …`) */
  agents: string[];
  /** Source repo → skill names */
  sources: Record<string, string[]>;
};

type Lock = { skills?: Record<string, { source: string }>; lastSelectedAgents?: string[] };

export const manifestPath = join(dirname(dirname(import.meta.dirname)), 'claude', 'skills.json');
const lockPath = join(home, '.agents', '.skill-lock.json');

export function readLock(): Lock {
  return existsSync(lockPath) ? (JSON.parse(readFileSync(lockPath, 'utf8')) as Lock) : {};
}

export function readManifest(): SkillsManifest {
  return JSON.parse(readFileSync(manifestPath, 'utf8')) as SkillsManifest;
}

/** The manifest that matches what is installed now, sorted so diffs stay small. */
export function manifestFromLock(lock: Lock, agents: string[]): SkillsManifest {
  const sources: Record<string, string[]> = {};
  for (const [name, { source }] of Object.entries(lock.skills ?? {})) (sources[source] ??= []).push(name);
  const sorted = Object.fromEntries(
    Object.keys(sources)
      .sort((a, b) => a.localeCompare(b))
      .map((source) => [source, sources[source].sort()]),
  );
  return { agents: [...agents].sort(), sources: sorted };
}
