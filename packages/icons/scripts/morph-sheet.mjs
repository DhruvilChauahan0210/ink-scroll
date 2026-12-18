/**
 * A review sheet for the morph pairs: each pair frame by frame, as the runtime
 * draws it, with Lucide's own target icon last for comparison.
 *
 *   node scripts/morph-sheet.mjs            → storyboard/morphs.html
 *   node scripts/morph-sheet.mjs menu x     → only pairs with these icons
 *   node scripts/morph-sheet.mjs --grid     → storyboard/morphs-grid.html: every
 *                                             pair at its start, middle and end, by category
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readLucide } from './lib/lucide.mjs';
import { buildPair, trackPaths } from './lib/morph.mjs';
import morphs, { GROUPS } from '../data/morphs.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const grid = args.includes('--grid');
const only = args.filter((a) => !a.startsWith('--'));
const FRAMES = grid ? [0, 0.5, 1] : [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
const icons = new Map();
for (const i of await readLucide()) {
  icons.set(i.name, i);
  for (const a of i.aliases ?? []) if (!icons.has(a)) icons.set(a, i);
}
const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
const svg = (kids, size = 44) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${kids}</svg>`;
const lucide = (i, size) => svg(i.node.map(([t, a]) => `<${t} ${attr(a)}/>`).join(''), size);
const clamp = (v) => Math.min(1, Math.max(0, v));
// As the runtime: a stroke that grows from a point fades; one that draws itself shows its drawn share.
const opacity = (f, t) => (f === 1 ? clamp((0.8 - t) / 0.5) : f === 2 ? clamp((t - 0.2) / 0.5) : 1);
const drawn = (w, t) => clamp(w === 2 ? t : 1 - t);
const frame = (tracks, t, size) =>
  svg(
    trackPaths(tracks, t)
      .map((d, k) => {
        const o = tracks[k][2];
        if (o?.w) {
          const v = drawn(o.w, t);
          return `<path d="${d}" stroke-dasharray="${(v * o.l).toFixed(2)} ${o.l}" opacity="${v > 0.005 ? 1 : 0}"/>`;
        }
        return `<path d="${d}" opacity="${opacity(o?.f, t).toFixed(2)}"/>`;
      })
      .join(''),
    size,
  );

const rows = [];
const cells = new Map();
for (const spec of morphs) {
  if (only.length && !spec.pair.some((n) => only.includes(n))) continue;
  const [a, b] = spec.pair.map((n) => icons.get(n));
  const tracks = buildPair(a, b, spec);
  const bytes = JSON.stringify(tracks).length;
  if (grid) {
    const group = GROUPS[spec.group] ?? 'Other';
    const frames = FRAMES.map((t) => frame(tracks, t, 40)).join('');
    cells.set(group, [...(cells.get(group) ?? []), `<div class="cell"><div class="f">${frames}</div><small>${a.name} → ${b.name}</small></div>`]);
    continue;
  }
  const frames = FRAMES.map((t) => frame(tracks, t));
  rows.push(`<div class="row"><b>${a.name} → ${b.name}<small>${tracks.length} tracks · ${bytes} B${spec.group ? ` · ${spec.group}` : ''}</small></b>${lucide(a)}<span class="sep"></span>${frames.join('')}<span class="sep"></span>${lucide(b)}</div>`);
}
const style = `body{font:12px system-ui;margin:16px;background:#fff;color:#111}
.row{display:flex;align-items:center;gap:10px;border-bottom:1px solid #eee;padding:4px 0}
.row b{width:190px;font-weight:600;display:grid}.row small{font-weight:400;color:#888}
.sep{width:1px;height:40px;background:#ddd}
h2{font-size:13px;margin:18px 0 6px;text-transform:uppercase;letter-spacing:.06em;color:#555}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px 10px}
.cell{border:1px solid #eee;border-radius:6px;padding:6px 6px 4px;display:grid;justify-items:center;gap:2px}
.cell .f{display:flex;gap:4px}.cell small{color:#555;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}`;
const total = [...cells.values()].reduce((s, c) => s + c.length, 0);
const body = grid
  ? `<p><b>svg-scroll-draw-icons morph pairs</b>: ${total} pairs, each at its start, middle and end (the runtime's own tracks).</p>` +
    [...cells].sort(([a], [b]) => Object.values(GROUPS).indexOf(a) - Object.values(GROUPS).indexOf(b)).map(([g, cs]) => `<h2>${g} (${cs.length})</h2><div class="grid">${cs.join('')}</div>`).join('')
  : rows.join('');
const html = `<!doctype html><meta charset="utf-8"><title>morph pairs</title><style>${style}</style>${body}`;
mkdirSync(join(root, 'storyboard'), { recursive: true });
const file = join(root, grid ? 'storyboard/morphs-grid.html' : 'storyboard/morphs.html');
writeFileSync(file, html);
console.log(file);
