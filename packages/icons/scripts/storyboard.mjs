/**
 * A review sheet for draw orders: each icon coloured by draw order (red first,
 * violet last) and frozen at four points of its draw, using the real painter.
 *
 *   node scripts/storyboard.mjs              → storyboard/top-<n>.html, 40 icons a page (the top 200)
 *   node scripts/storyboard.mjs check x menu → storyboard/pick.html
 *
 * Needs a build (reads dist/).
 */
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import top200 from '../data/top-200.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { timing, paintStep, EASINGS } = await import(pathToFileURL(join(root, 'dist/core/paint.js')).href);
const meta = JSON.parse(readFileSync(join(root, 'dist/meta.json'), 'utf8'));
const byName = new Map();
for (const m of meta.icons) {
  byName.set(m.name, m.name);
  for (const a of m.aliases) if (!byName.has(a)) byName.set(a, m.name);
}
const load = async (name) => (await import(pathToFileURL(join(root, 'dist/icons', `${name}.js`)).href)).default;

const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
const FRAMES = [0.2, 0.45, 0.7, 0.9];

function frame(icon, p, size) {
  const t = timing(icon.plan, 0.85);
  const kids = icon.node.map(([tag, a], i) => {
    const step = icon.plan[i];
    const raw = Math.min(1, Math.max(0, (p * t.total - t.start[step[0]]) / t.width[step[0]]));
    const q = raw <= 0 ? 0 : raw >= 1 ? 1 : EASINGS['ease-in-out'](raw);
    const style = {};
    paintStep({ style, getAttribute: () => null }, step, q, a.fill && a.fill !== 'none');
    const css = Object.entries(style).filter(([, v]) => v !== '').map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${v}`).join(';');
    return `<${tag} ${attr(a)} style="${css}"/>`;
  });
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${kids.join('')}</svg>`;
}

function coloured(icon, size) {
  const slots = Math.max(...icon.plan.map((s) => s[0])) + 1;
  const kids = icon.node.map(([tag, a], i) => {
    const hue = slots === 1 ? 0 : Math.round((i === -1 ? 0 : icon.plan[i][0] / (slots - 1)) * 270);
    return `<${tag} ${attr(a)} stroke="hsl(${hue} 80% 45%)"/>`;
  });
  const labels = icon.plan.map((s, i) => `${i}→${s[0]}${s[2] ? 'r' : ''}${s[3] != null ? '@' + s[3] : ''}`).join(' ');
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>${labels}</title>${kids.join('')}</svg>`;
}

async function page(names, file, title) {
  const rows = [];
  for (const n of names) {
    const icon = await load(byName.get(n) ?? n);
    rows.push(`<div class="row"><b>${icon.name}</b><span class="c">${coloured(icon, 36)}</span>${FRAMES.map((p) => frame(icon, p, 30)).join('')}</div>`);
  }
  const html = `<!doctype html><meta charset="utf-8"><title>${title}</title><style>
body{font:12px system-ui;margin:12px;background:#fff;color:#111}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:0 16px}
.row{display:flex;align-items:center;gap:8px;border-bottom:1px solid #eee;padding:2px 0}
.row b{width:110px;font-weight:600;overflow:hidden;font-size:11px}
.c{display:flex;align-items:center;width:44px} code{font-size:10px;color:#555;word-break:break-all}
</style><h3>${title}</h3><div class="grid">${rows.join('')}</div>`;
  mkdirSync(join(root, 'storyboard'), { recursive: true });
  writeFileSync(join(root, 'storyboard', file), html);
  return join(root, 'storyboard', file);
}

const args = process.argv.slice(2);
if (args.length) console.log(await page(args, 'pick.html', 'pick'));
else {
  for (let i = 0; i < top200.length; i += 40) {
    const n = i / 40 + 1;
    console.log(await page(top200.slice(i, i + 40), `top-${n}.html`, `top 200 — page ${n} (${i + 1}–${Math.min(i + 40, top200.length)})`));
  }
}
