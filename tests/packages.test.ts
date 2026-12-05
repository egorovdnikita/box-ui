import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const packages = readdirSync(join(root, 'packages')).filter((name) =>
  statSync(join(root, 'packages', name, 'package.json'), { throwIfNoEntry: false }),
);

// A package without src/ (tokens is generated into dist/) imports nothing to check.
const sources = (dir: string): string[] =>
  (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'data' ? [] : sources(path);
    return /\.(ts|tsx|css)$/.test(entry.name) ? [path] : [];
  });

describe('package manifests', () => {
  // Inside the monorepo every workspace resolves through the shared
  // node_modules, so an undeclared @box-ui/* import works here and breaks for
  // anyone who installs the package alone — @box-ui/react used @box-ui/icons
  // without listing it.
  it.each(packages)('%s declares every @box-ui package it imports', (name) => {
    const manifest = JSON.parse(readFileSync(join(root, 'packages', name, 'package.json'), 'utf8'));
    const declared = new Set(Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }));
    const imported = new Set<string>();
    for (const file of sources(join(root, 'packages', name, 'src'))) {
      for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*['"](@box-ui\/[a-z-]+)/g)) {
        if (m[1] !== manifest.name) imported.add(m[1]);
      }
    }
    expect([...imported].filter((dep) => !declared.has(dep))).toEqual([]);
  });
});
