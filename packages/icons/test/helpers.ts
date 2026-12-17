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
