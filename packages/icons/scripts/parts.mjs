/**
 * Icon payloads are written in parts. One JSON file per style (up to 1.7 MB)
 * or per family (Flags: 3 MB) is one module, which a bundler cannot split, so
 * every app that loads it got one oversized chunk. Parts stay under
 * `PART_BYTES`; the stores load a style's or a family's parts in parallel and
 * merge them, so nothing changes for `Icon` and `FamilyIcon`.
 */

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Ceiling for one part's JSON, under Vite's 500 kB chunk warning with room to spare. */
export const PART_BYTES = 400 * 1024;

/**
 * Consecutive runs of `entries` whose JSON stays under `PART_BYTES`, in the
 * original order. An entry bigger than the ceiling gets a part of its own.
 */
export function partition(entries) {
  const parts = [];
  let current = [];
  let bytes = 0;
  for (const entry of entries) {
    const size = Buffer.byteLength(JSON.stringify(entry)) + 1;
    if (current.length && bytes + size > PART_BYTES) {
      parts.push(current);
      current = [];
      bytes = 0;
    }
    current.push(entry);
    bytes += size;
  }
  if (current.length) parts.push(current);
  return parts;
}

/** Replaces `dir` with `0.json`, `1.json`, … — one per part. Returns the file names. */
export function writeParts(dir, parts) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return parts.map((part, i) => {
    const file = `${i}.json`;
    writeFileSync(join(dir, file), `${JSON.stringify(part)}\n`);
    return file;
  });
}

/** The parts in `dir`, in order — for tests and scripts that need a whole payload. */
export function readParts(dir) {
  return readdirSync(dir)
    .filter((f) => /^\d+\.json$/.test(f))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

/** `() => import('./<dir>/0.json'), …` for a generated loader module. */
export const importers = (dir, files) => files.map((f) => `() => import('./${dir}/${f}')`).join(', ');
