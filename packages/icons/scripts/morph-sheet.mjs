/**
 * A review sheet for the morph pairs: each pair frame by frame, as the runtime
 * draws it, with Lucide's own target icon last for comparison.
 *
 *   node scripts/morph-sheet.mjs            → storyboard/morphs.html
 *   node scripts/morph-sheet.mjs menu x     → only pairs with these icons
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readLucide } from './lib/lucide.mjs';
import { buildPair, trackPaths } from './lib/morph.mjs';
import morphs from '../data/morphs.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FRAMES = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
const only = process.argv.slice(2);
const icons = new Map((await readLucide()).map((i) => [i.name, i]));
const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
const svg = (kids, size = 44) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${kids}</svg>`;
const lucide = (i) => svg(i.node.map(([t, a]) => `<${t} ${attr(a)}/>`).join(''));
const clamp = (v) => Math.min(1, Math.max(0, v));
const opacity = (f, t) => (f === 1 ? clamp((0.8 - t) / 0.5) : f === 2 ? clamp((t - 0.2) / 0.5) : 1);

const rows = [];
for (const spec of morphs) {
  if (only.length && !spec.pair.some((n) => only.includes(n))) continue;
  const [a, b] = spec.pair.map((n) => icons.get(n));
  const tracks = buildPair(a, b, spec);
  const frames = FRAMES.map((t) => {
    const ds = trackPaths(tracks, t);
    return svg(ds.map((d, k) => `<path d="${d}" opacity="${opacity(tracks[k][2]?.f, t).toFixed(2)}"/>`).join(''));
  });
  const bytes = JSON.stringify(tracks).length;
  rows.push(`<div class="row"><b>${a.name} → ${b.name}<small>${tracks.length} tracks · ${bytes} B</small></b>${lucide(a)}<span class="sep"></span>${frames.join('')}<span class="sep"></span>${lucide(b)}</div>`);
}
const html = `<!doctype html><meta charset="utf-8"><title>morph pairs</title><style>
body{font:12px system-ui;margin:16px;background:#fff;color:#111}
.row{display:flex;align-items:center;gap:10px;border-bottom:1px solid #eee;padding:4px 0}
.row b{width:150px;font-weight:600;display:grid}.row small{font-weight:400;color:#888}
.sep{width:1px;height:40px;background:#ddd}
</style>${rows.join('')}`;
mkdirSync(join(root, 'storyboard'), { recursive: true });
writeFileSync(join(root, 'storyboard/morphs.html'), html);
console.log(join(root, 'storyboard/morphs.html'));
