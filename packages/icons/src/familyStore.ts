import { useEffect, useSyncExternalStore } from 'react';
import type { FamilyData, IconFamily } from './families';
import { familyParts } from './data/families';

/*
 * One payload per family, loaded on demand — the flag set alone is three
 * megabytes, so nothing is pulled in until a story actually renders it. A
 * payload is stored in parts under 400 KB (scripts/parts.mjs), fetched in
 * parallel; each part carries the family's fields and a run of its items.
 */
// The generated JSON widens `family` to `string`, so the payload is cast on arrival.
const load = (family: IconFamily): Promise<FamilyData> =>
  Promise.all(familyParts[family].map((part) => part())).then((modules) => {
    const parts = modules.map((module) => ((module as { default?: unknown }).default ?? module) as FamilyData);
    return { ...parts[0], items: parts.flatMap((part) => part.items) };
  });

const cache = new Map<IconFamily, FamilyData>();
const inflight = new Map<IconFamily, Promise<FamilyData>>();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function loadFamily(family: IconFamily): Promise<FamilyData> {
  const cached = cache.get(family);
  if (cached) return Promise.resolve(cached);

  let pending = inflight.get(family);
  if (!pending) {
    pending = load(family).then((data) => {
      cache.set(family, data);
      inflight.delete(family);
      emit();
      return data;
    });
    inflight.set(family, pending);
  }
  return pending;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Returns a family's entries, or `null` until they have loaded. */
export function useFamily(family: IconFamily): FamilyData | null {
  const data = useSyncExternalStore(
    subscribe,
    () => cache.get(family) ?? null,
    () => null,
  );

  useEffect(() => {
    void loadFamily(family);
  }, [family]);

  return data;
}
