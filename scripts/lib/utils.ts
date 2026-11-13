import { execSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { homedir } from 'node:os';

export const dryRun = process.argv.includes('--dry-run');

export const home = homedir();

const blue = (s: string) => `\x1b[34m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;

export const step = (msg: string) => console.log(`\n${blue('▸')} ${msg}`);
export const ok = (msg: string) => console.log(`${green('✓')} ${msg}`);
export const warn = (msg: string) => console.log(`${yellow('!')} ${msg}`);

export function run(command: string, options: { silent?: boolean } = {}) {
  if (dryRun) {
    console.log(`${dim('would run:')} ${command}`);
    return;
  }
  execSync(command, { stdio: options.silent ? 'pipe' : 'inherit' });
}

/**
 * Result of a read-only command: whether it succeeded, plus combined
 * stdout+stderr (brew reports failures on stderr).
 * Runs in --dry-run too — only use for commands that change nothing.
 */
export function probe(command: string): { ok: boolean; output: string } {
  try {
    return { ok: true, output: execSync(command, { stdio: 'pipe', encoding: 'utf8' }) };
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: Buffer | string; stderr?: Buffer | string };
    return { ok: false, output: `${stdout ?? ''}${stderr ?? ''}` };
  }
}

let backupDir: string | null = null;

function backupPath(): string {
  if (!backupDir) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    backupDir = join(home, '.dotfiles-backup', stamp);
  }
  return backupDir;
}

/** Symlink target → source, backing up whatever was there before. */
export function link(source: string, target: string) {
  const isLink = isSymlink(target);

  if (isLink && readlinkSync(target) === source) {
    ok(`${target} ${dim('already linked')}`);
    return;
  }

  if (dryRun) {
    console.log(`${dim('would link:')} ${target} → ${source}`);
    return;
  }

  if (existsSync(target) || isLink) {
    const backup = backupPath();
    mkdirSync(backup, { recursive: true });
    renameSync(target, join(backup, target.split('/').at(-1)!));
    warn(`moved existing ${target} to ${backup}`);
  }

  mkdirSync(dirname(target), { recursive: true });
  symlinkSync(source, target);
  ok(`${target} → ${source}`);
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

const isObject = (value: Json): value is { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * `local` plus whatever `base` has that `local` lacks: objects merge key by key,
 * arrays gain missing items, and an existing local value always wins.
 * Each addition is recorded in `added` as a dotted path.
 */
function fillMissing(local: Json, base: Json, path: string, added: string[]): Json {
  if (Array.isArray(local) && Array.isArray(base)) {
    const seen = new Set(local.map((item) => JSON.stringify(item)));
    const extra = base.filter((item) => !seen.has(JSON.stringify(item)));
    for (const item of extra) added.push(`${path}[] ${JSON.stringify(item)}`);
    return [...local, ...extra];
  }
  if (isObject(local) && isObject(base)) {
    const merged = { ...local };
    for (const [key, value] of Object.entries(base)) {
      const keyPath = path ? `${path}.${key}` : key;
      if (key in local) {
        merged[key] = fillMissing(local[key], value, keyPath, added);
      } else {
        merged[key] = value;
        added.push(keyPath);
      }
    }
    return merged;
  }
  return local;
}

/**
 * For JSON config an app rewrites itself (a symlink would be replaced by a plain
 * file on its next save): copy source → target, or, when target exists, add only
 * the keys it is missing and keep every local value. The old file is backed up.
 */
export function mergeJson(source: string, target: string) {
  if (isSymlink(target) && readlinkSync(target) === source) {
    ok(`${target} ${dim('linked to the repo copy')}`);
    return;
  }

  const base = JSON.parse(readFileSync(source, 'utf8')) as Json;

  if (!existsSync(target)) {
    if (dryRun) {
      console.log(`${dim('would copy:')} ${source} → ${target}`);
      return;
    }
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
    ok(`${target} ← ${source}`);
    return;
  }

  const added: string[] = [];
  const merged = fillMissing(JSON.parse(readFileSync(target, 'utf8')) as Json, base, '', added);

  if (added.length === 0) {
    ok(`${target} ${dim('has everything from the repo copy')}`);
    return;
  }

  if (dryRun) {
    console.log(`${dim('would add to')} ${target}:`);
  } else {
    const backup = backupPath();
    mkdirSync(backup, { recursive: true });
    copyFileSync(target, join(backup, basename(target)));
    writeFileSync(target, `${JSON.stringify(merged, null, 2)}\n`);
    ok(`${target} ${dim(`gained ${added.length} setting(s) from the repo copy, backup in ${backup}`)}`);
  }
  for (const path of added) console.log(`    ${path}`);
}

function isSymlink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}
