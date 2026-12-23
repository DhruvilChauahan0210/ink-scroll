import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

/**
 * Every permanent redirect, as [from, to]. One list for both hosts: Next serves
 * it from next.config.ts, and scripts/build-static.mjs writes it to `_redirects`
 * for the plain-file build, which has no server to answer them.
 */
const require = createRequire(import.meta.url);
const { icons } = JSON.parse(readFileSync(require.resolve('svg-scroll-draw-icons/meta.json'), 'utf8'));

export const REDIRECTS = [
  // The cornerstone guide was renamed from -2025 to -2026 on 2026-10-30.
  ['/blog/complete-guide-scroll-animations-2025', '/blog/complete-guide-scroll-animations-2026'],
  // An old Lucide name goes to the current one: /icons/edit → /icons/square-pen.
  ...icons.flatMap((i) => i.aliases.map((a) => [`/icons/${a}`, `/icons/${i.name}`])),
];
