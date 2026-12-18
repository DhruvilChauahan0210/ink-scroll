import { generateData } from '../scripts/generate.mjs';
import type { IconData } from '../src/core/types';

type Generated = IconData & { exports: string[]; tiers: string[]; top: boolean; overridden: boolean; aliases: string[] };

let cached: Promise<{ icons: Generated[]; version: string }> | null = null;
/** Every icon as the build generates it, in memory (no dist/ needed). */
export function data() {
  cached ??= generateData() as Promise<{ icons: Generated[]; version: string }>;
  return cached;
}

export async function icon(name: string): Promise<Generated> {
  const { icons } = await data();
  const found = icons.find((i) => i.name === name || i.aliases.includes(name));
  if (!found) throw new Error(`no icon ${name}`);
  return found;
}

/** Slot of element i. */
export const slot = (i: IconData, el: number) => i.plan![el][0];

type Pair = { a: Generated; b: Generated; tracks: import('../src/core/types').MorphTrack[] };
let pairs: Promise<Pair[]> | null = null;
/** Every morph pair as the build generates it: { a, b, tracks }. */
export function morphPairs(): Promise<Pair[]> {
  pairs ??= data().then(async ({ icons }) => (await import('../scripts/generate.mjs')).generateMorphs(icons) as Pair[]);
  return pairs;
}

/** An icon as `svg-scroll-draw-icons/morph` exports it: its data, its pairs, and the morph runtime. */
export async function morphIcon(name: string): Promise<import('../src/core/types').IconData> {
  const { morphIcon: run } = await import('../src/morph/runtime');
  const self = await icon(name);
  const morphs: Record<string, import('../src/core/types').MorphPair> = {};
  for (const p of await morphPairs()) {
    if (p.a.name === name) morphs[p.b.name] = { a: p.a, b: p.b, t: p.tracks };
    if (p.b.name === name) morphs[p.a.name] = { a: p.a, b: p.b, t: p.tracks };
  }
  return { ...self, morphs, morph: run };
}
