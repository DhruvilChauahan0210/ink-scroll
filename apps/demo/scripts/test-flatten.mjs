#!/usr/bin/env node
/**
 * Checks the SVG transform flattener (/svg-flatten-transforms).
 *
 * 1. The maths, in Node: the transform reader, and points sampled on paths and
 *    shapes under random nested matrices against the same points on the result.
 * 2. Whole files, in Chromium, which is the independent judge: its own
 *    getCTM() and getPointAtLength() say where each outline was and is, and
 *    both files are drawn and compared pixel by pixel. Every feature that must
 *    be left alone has a case, with the reason it should be given.
 *
 * Run: node apps/demo/scripts/test-flatten.mjs
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../src/components');
const entry = {
  contents: `
    export * from './flatten/matrix';
    export * from './flatten/flatten-path';
    export { arcCenter, arcPoint, geometry, parsePath, writeD } from './pathedit/path-data';
  `,
  resolveDir: src, loader: 'ts',
};
const browserEntry = {
  contents: `
    export { flattenSvg } from './flatten/flatten-svg';
    export { SAMPLE } from './flatten/sample';
    export { compare, frameOf, picture } from './flatten/compare';
    export { parseTransform } from './flatten/matrix';
  `,
  resolveDir: src, loader: 'ts',
};
const bundle = (stdin, format, globalName) =>
  build({ stdin, bundle: true, format, globalName, write: false, tsconfig: resolve(here, '../tsconfig.json'), logLevel: 'warning' }).then((r) => r.outputFiles[0].text);

let checks = 0;
const failures = [];
const check = (ok, name, detail = '') => {
  checks++;
  if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ''}`);
};

/** A seeded generator, so a failure can be run again. */
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (r, a, b) => a + (b - a) * r();
const pick = (r, list) => list[Math.floor(r() * list.length)];
const f = (n) => String(Number(n.toFixed(3)));

const TRANSFORMS = {
  translate: (r) => `translate(${f(between(r, -40, 40))} ${f(between(r, -40, 40))})`,
  uniform: (r) => `scale(${f(between(r, 0.4, 2))})`,
  rotate: (r) => `rotate(${f(between(r, -200, 200))})`,
  about: (r) => `rotate(${f(between(r, -200, 200))}, ${f(between(r, 0, 100))}, ${f(between(r, 0, 100))})`,
  mirror: (r) => pick(r, ['scale(-1 1)', 'scale(1,-1)']),
  scale: (r) => `scale(${f(between(r, 0.4, 2))} ${f(between(r, 0.4, 2))})`,
  skewX: (r) => `skewX(${f(between(r, -40, 40))})`,
  skewY: (r) => `skewY(${f(between(r, -40, 40))})`,
  matrix: (r) => `matrix(${[between(r, 0.5, 1.5), between(r, -0.5, 0.5), between(r, -0.5, 0.5), between(r, 0.5, 1.5), between(r, -20, 20), between(r, -20, 20)].map(f).join(' ')})`,
};
const EVEN = ['translate', 'uniform', 'rotate', 'about', 'mirror'];
const chain = (r, kinds) => Array.from({ length: 1 + Math.floor(r() * 2) }, () => TRANSFORMS[pick(r, kinds)](r)).join(' ');

function randomPath(r) {
  const n = (a = 0, b = 100) => f(between(r, a, b));
  const rel = () => n(-40, 40);
  const makers = [
    () => `L${n()} ${n()}`, () => `l${rel()} ${rel()}`, () => `H${n()}`, () => `h${rel()}`, () => `V${n()}`, () => `v${rel()}`,
    () => `C${n()} ${n()} ${n()} ${n()} ${n()} ${n()}`, () => `c${rel()} ${rel()} ${rel()} ${rel()} ${rel()} ${rel()}`,
    () => `S${n()} ${n()} ${n()} ${n()}`, () => `s${rel()} ${rel()} ${rel()} ${rel()}`,
    () => `Q${n()} ${n()} ${n()} ${n()}`, () => `q${rel()} ${rel()} ${rel()} ${rel()}`, () => `T${n()} ${n()}`, () => `t${rel()} ${rel()}`,
    () => `A${n(5, 60)} ${n(5, 60)} ${n(-90, 90)} ${pick(r, [0, 1])} ${pick(r, [0, 1])} ${n()} ${n()}`,
    () => `a${n(5, 60)} ${n(5, 60)} ${n(-90, 90)} ${pick(r, [0, 1])} ${pick(r, [0, 1])} ${rel()} ${rel()}`,
    () => 'Z',
  ];
  return `${pick(r, ['M', 'm'])}${n()} ${n()} ${Array.from({ length: 2 + Math.floor(r() * 7) }, () => pick(r, makers)()).join(' ')}`;
}

// ── 1. The maths ─────────────────────────────────────────────────────────────

const lib = await import(`data:text/javascript;base64,${Buffer.from(await bundle(entry, 'esm')).toString('base64')}`);
const { parseTransform, multiply, apply, uniformScale, flattenPath, parsePath, geometry, arcCenter, arcPoint, writeD } = lib;

const near = (a, b, tol = 1e-9) => a !== null && a.every((v, i) => Math.abs(v - b[i]) <= tol);
check(near(parseTransform('rotate(90 50 50)'), [0, 1, -1, 0, 100, 0]), 'rotate about a point');
check(near(parseTransform('translate(5)'), [1, 0, 0, 1, 5, 0]), 'translate with one number');
check(near(parseTransform('scale(2),translate(1-3)'), [2, 0, 0, 2, 2, -6]), 'a comma between, a sign as separator');
check(near(parseTransform(' matrix(1,2 3,4 , 5 .6) '), [1, 2, 3, 4, 5, 0.6]), 'matrix separators');
check(near(parseTransform(''), [1, 0, 0, 1, 0, 0]), 'an empty transform');
for (const bad of ['rotate(45deg)', 'translate(10px 5px)', 'scale()', 'rotate(1 2)', 'spin(3)', 'rotate(45', 'translate(1,)', 'rotate(1) x', 'scale(1),']) {
  check(parseTransform(bad) === null, 'unreadable transform is refused', bad);
}
check(uniformScale(parseTransform('rotate(33) scale(-2 2)')) !== null, 'a mirror keeps strokes even');
check(uniformScale(parseTransform('scale(2 1)')) === null, 'a stretch does not');
check(uniformScale(parseTransform('skewX(10)')) === null, 'a skew does not');

/** Points along every segment of a path, the same number on each. */
function samples(segs) {
  const out = [];
  for (const g of geometry(segs)) {
    if (g.type === 'M') { out.push(g.end); continue; }
    const c = g.type === 'A' ? arcCenter(g.start, g.end, g.arc) : null;
    for (let k = 1; k <= 24; k++) {
      const t = k / 24;
      const mix = (...p) => { let q = p; while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]); return q[0]; };
      if (c) out.push(arcPoint(c, c.theta1 + c.dtheta * t));
      else if (g.type === 'C' || g.type === 'S') out.push(mix(g.start, g.c1, g.c2, g.end));
      else if (g.type === 'Q' || g.type === 'T') out.push(mix(g.start, g.c1, g.end));
      else out.push(mix(g.start, g.end));
    }
  }
  return out;
}
/** The furthest any point of `a` is from the line through `b`. */
function strayed(a, b) {
  let far = 0;
  for (const p of a) {
    let best = Infinity;
    for (let i = 0; i < b.length; i++) {
      const q = b[Math.max(0, i - 1)];
      const [dx, dy] = [b[i][0] - q[0], b[i][1] - q[1]];
      const t = Math.min(1, Math.max(0, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(p[0] - q[0] - dx * t, p[1] - q[1] - dy * t));
    }
    far = Math.max(far, best);
  }
  return far;
}

let worstShift = 0;
let cut = 0;
for (let seed = 1; seed <= 1500; seed++) {
  const r = random(seed);
  const m = Array.from({ length: 1 + Math.floor(r() * 3) }, () => parseTransform(chain(r, Object.keys(TRANSFORMS)))).reduce(multiply);
  const d = randomPath(r);
  const { segs } = parsePath(d);
  const places = pick(r, ['exact', 4, 3, 2, 1]);
  const flat = flattenPath(segs, m, places);
  const back = parsePath(writeD(flat.segs));
  if (back.error) { check(false, `seed ${seed}`, back.error.message); continue; }
  const want = samples(segs).map((p) => apply(m, p));
  const got = samples(back.segs);
  const unit = places === 'exact' ? 1e-6 : 10 ** -places;
  let far;
  if (want.length === got.length) far = Math.max(...want.map((p, i) => Math.hypot(p[0] - got[i][0], p[1] - got[i][1])));
  else { cut++; far = strayed(want, got) - 0.4; } // an arc cut in pieces: chords of the samples stand off the curve
  worstShift = Math.max(worstShift, far / unit);
  check(far <= 3.5 * unit, `seed ${seed}: points on the flattened path`, `off by ${far} at ${places} decimals\n    ${d}\n    ${m}`);
}

// A circle is two half arcs: rounded up, a radius would swing them off centre.
for (let i = 0; i < 300; i++) {
  const r = random(9000 + i);
  const R = between(r, 1, 400);
  const m = parseTransform(chain(r, Object.keys(TRANSFORMS)));
  const { segs } = parsePath(`M${R} 0 A${R} ${R} 0 1 1 ${-R} 0 A${R} ${R} 0 1 1 ${R} 0 Z`);
  for (const places of [1, 2, 3]) {
    const { shift } = flattenPath(segs, m, places);
    check(shift <= 2 * 10 ** -places, `circle r ${R} at ${places} decimals`, `moved ${shift}`);
  }
}

// ── 2. Whole files, judged by Chromium ───────────────────────────────────────

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('dialog', (d) => { problems.push(`a dialog opened: ${d.message()}`); void d.dismiss(); });
  page.on('request', (q) => { if (!/^(data|about|blob):/.test(q.url())) problems.push(`a request went out: ${q.url()}`); });
  await page.setContent('<!doctype html><body></body>');
  await page.addScriptTag({ content: await bundle(browserEntry, 'iife', 'flat') });

  /** Flattens, measures every outline by id with the browser, and compares the two pictures. */
  const run = (svg, options = { places: 3, keepShapes: true }, outlines = false) => page.evaluate(async ([svg, options, outlines]) => {
    const { flattenSvg, compare, picture, frameOf } = window.flat;
    const res = flattenSvg(svg, options);
    if (!res.ok) return res;
    const frame = frameOf(res.source) ?? [0, 0, 300, 150];
    const diff = await compare(picture(res.source, frame, '#000'), picture(res.svg, frame, '#000'), null, '#888', '#f00');
    let far = 0;
    if (outlines) {
      const read = (text) => {
        const host = document.createElement('div');
        host.innerHTML = text;
        document.body.appendChild(host);
        const out = [...host.querySelectorAll('[id^=s]')].map((el) => {
          const m = el.getCTM();
          const n = 400;
          const len = el.getTotalLength();
          return Array.from({ length: n + 1 }, (_, i) => { const p = el.getPointAtLength((len * i) / n).matrixTransform(m); return [p.x, p.y]; });
        });
        host.remove();
        return out;
      };
      const [a, b] = [read(res.source), read(res.svg)];
      const off = (p, line) => {
        let best = Infinity;
        for (let i = 1; i < line.length; i++) {
          const [q, w] = [line[i - 1], line[i]];
          const [dx, dy] = [w[0] - q[0], w[1] - q[1]];
          const t = Math.min(1, Math.max(0, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
          best = Math.min(best, Math.hypot(p[0] - q[0] - dx * t, p[1] - q[1] - dy * t));
        }
        return best;
      };
      a.forEach((line, k) => { for (let i = 0; i < line.length; i += 9) far = Math.max(far, off(line[i], b[k]), off(b[k][i], line)); });
    }
    return { ...res, diff, far };
  }, [svg, options, outlines]);

  // The transform reader against the browser's own.
  const lists = Array.from({ length: 200 }, (_, i) => chain(random(500 + i), Object.keys(TRANSFORMS)));
  const off = await page.evaluate((lists) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    return lists.filter((t) => {
      g.setAttribute('transform', t);
      const m = g.transform.baseVal.consolidate().matrix;
      return window.flat.parseTransform(t).some((v, i) => Math.abs(v - m['abcdef'[i]]) > 1e-3);
    });
  }, lists);
  check(off.length === 0, 'reads transforms as the browser does', off.join(' | '));

  // Sampled 401 times, a corner is cut by up to one step, hence the 1 unit of 600; the pictures below are stricter.
  // Random files: nested groups, every shape, filled or stroked.
  let worst = { far: 0, max: 0 };
  for (let seed = 1; seed <= 120; seed++) {
    const r = random(20000 + seed);
    const stroked = seed % 2 === 0;
    const kinds = stroked ? EVEN : Object.keys(TRANSFORMS);
    const n = (a = 5, b = 70) => f(between(r, a, b));
    const dash = stroked && seed % 4 === 0 ? ' stroke-dasharray="9 4" stroke-dashoffset="3"' : '';
    let id = 0;
    const attrs = () => ` id="s${id++}"${r() < 0.7 ? ` transform="${chain(r, kinds)}"` : ''}`;
    const shapes = () => [
      `<path d="${randomPath(r)}"${attrs()}/>`,
      `<rect x="${n()}" y="${n()}" width="${n(10)}" height="${n(10)}" rx="${n(0, 20)}"${attrs()}/>`,
      `<rect x="${n()}" y="${n()}" width="${n(10)}" height="${n(10)}"${attrs()}/>`,
      `<circle cx="${n()}" cy="${n()}" r="${n(5, 40)}"${attrs()}/>`,
      `<ellipse cx="${n()}" cy="${n()}" rx="${n(5, 40)}" ry="${n(5, 40)}"${attrs()}/>`,
      `<line x1="${n()}" y1="${n()}" x2="${n()}" y2="${n()}"${attrs()}/>`,
      `<polygon points="${n()},${n()} ${n()},${n()} ${n()},${n()}"${attrs()}/>`,
      `<polyline points="${n()},${n()} ${n()},${n()} ${n()},${n()}"${attrs()}/>`,
    ].filter(() => r() < 0.4).join('');
    const group = (depth) => `<g transform="${chain(r, kinds)}">${shapes()}${depth ? group(depth - 1) : ''}${shapes()}</g>`;
    const paint = stroked ? `fill="none" stroke="#000" stroke-width="${n(1, 4)}"${dash}` : 'fill="#000" fill-opacity="0.6"';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -300 600 600" width="600" height="600" ${paint}>${group(2)}<path d="M0 0H9" id="s-end"/></svg>`;
    const options = { places: pick(r, ['exact', 4, 3]), keepShapes: r() < 0.5 };
    const res = await run(svg, options, true);
    check(res.ok && res.left === 0, `file ${seed}: every transform gone`, JSON.stringify(res.rows?.filter((x) => x.status === 'kept') ?? res.error));
    check(res.far < 1, `file ${seed}: the browser puts every outline in the same place`, `off by ${res.far}`);
    // Filled, nothing may differ. Of a stroke, a few pixels at a sharp turn or a dash's end may.
    check(res.diff && res.diff.seen <= (stroked ? res.diff.inked * 0.002 : 0), `file ${seed}: the same picture`, `${JSON.stringify(res.diff)} ${JSON.stringify(options)}`);
    worst = { far: Math.max(worst.far, res.far), max: Math.max(worst.max, res.diff.max) };
  }

  // What has to stay, each with its reason, and the picture still the same.
  const wrap = (body, root = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" ${root}>${body}</svg>`;
  const inG = (body, root, t = 'translate(40 30) rotate(20) scale(1.5)') => wrap(`<g transform="${t}">${body}<path d="M0 0H20V9Z"/></g>`, root);
  const LEFT = [
    ['a stretched stroke', wrap('<circle cx="40" cy="40" r="20" fill="none" stroke="red" stroke-width="6" transform="scale(2 1)"/>'), /stretched/],
    ['text', inG('<text x="5" y="20">Hi</text>'), /Text/],
    ['an image', inG('<image width="30" height="30" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 9 9\'%3E%3Crect width=\'5\' height=\'9\'/%3E%3C/svg%3E"/>'), /image/],
    ['a use and its defs', inG('<defs><path id="p" d="M0 0H30V30" transform="scale(1.2)"/></defs><use href="#p" x="5"/>'), /<use>/, 2],
    ['a reused shape', inG('<path id="p" d="M0 0H30V30Z"/>').replace('</svg>', '<use href="#p" x="90" y="90"/></svg>'), /draws it too/, 1],
    ['a clip path', wrap('<clipPath id="c"><rect width="30" height="30"/></clipPath>') .replace('</svg>', '<rect width="60" height="60" clip-path="url(#c)" transform="translate(50 50)"/></svg>'), /clip path/],
    ['a clipped group', wrap('<clipPath id="c"><circle cx="20" cy="20" r="20"/></clipPath><g clip-path="url(#c)" transform="translate(50 50) scale(2)"><rect width="60" height="60" transform="rotate(9)"/></g>'), /clip path/],
    ['a mask', wrap('<mask id="m"><rect width="30" height="30" fill="#fff"/></mask><rect width="60" height="60" mask="url(#m)" transform="translate(50 50)"/>'), /mask/],
    ['a filter', wrap('<filter id="f"><feGaussianBlur stdDeviation="3"/></filter><rect width="60" height="60" filter="url(#f)" transform="translate(50 50) scale(1.5)"/>'), /filter/],
    ['a userSpaceOnUse gradient', wrap('<linearGradient id="a" gradientUnits="userSpaceOnUse" x2="60"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient><linearGradient id="b" href="#a"/><rect width="60" height="60" fill="url(#b)" transform="translate(50 50)"/>'), /userSpaceOnUse/],
    ['a box gradient, turned', wrap('<linearGradient id="a"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient><rect width="60" height="30" fill="url(#a)" transform="translate(90 50) rotate(60)"/>'), /fitted to its box/],
    ['a pattern', wrap('<pattern id="a" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="5" height="5"/></pattern><rect width="60" height="30" fill="url(#a)" transform="translate(93 51)"/>'), /pattern/],
    ['a marker', wrap('<marker id="a" markerWidth="5" markerHeight="5"><rect width="5" height="5"/></marker><path d="M0 0H60" stroke="#000" marker-end="url(#a)" transform="translate(50 50) rotate(45)"/>'), /markers/],
    ['a CSS transform', inG('<path style="transform:rotate(9deg)" d="M0 0H30V30Z"/>'), /CSS sets its transform/, 1],
    ['a CSS rule transform', inG('<path class="t" d="M0 0H30V30Z"/><style>.t{transform:translate(9px,9px)}</style>'), /CSS sets its transform/, 1],
    ['a transform that CSS turns off', wrap('<rect width="20" height="9" style="transform:none" transform="translate(50 50)"/>'), /CSS sets its transform/],
    ['a transform that a CSS rule turns off, in a group', inG('<g class="t" transform="translate(50 50)"><path d="M0 0H30V30Z"/></g><style>.t{transform:none}</style>'), /CSS sets its transform/, 2],
    ['a transform-origin', wrap('<rect x="60" y="60" width="20" height="9" transform-origin="50 50" transform="rotate(30)"/>'), /transform-origin/],
    ['a stretch around a stroked group', wrap('<g stroke="#000" stroke-width="5" fill="none"><g transform="scale(3 1)"><path d="M9 9H40V60"/></g></g>'), /stretched/],
    ['a drop shadow in CSS', wrap('<g style="filter:drop-shadow(4px 4px 0 red)" transform="translate(50 50) rotate(90)"><path d="M0 0H30V30Z"/></g>'), /filter/],
    ['a width set in a media query', wrap('<style>@media (min-width:1px){path{stroke-width:7px}}</style><path d="M9 9H60" stroke="#000" transform="scale(2)"/>'), /CSS condition/],
    ['a dash in a turned circle that CSS sizes', wrap('<style>circle{cx:30px}</style><circle r="20" cy="40" transform="rotate(20)"/>'), /CSS sets its cx/],
    ['a gradient inherited from a turned group', wrap('<linearGradient id="a"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient><g fill="url(#a)" transform="translate(90 50) rotate(60)"><path d="M0 0H60V30Z"/></g>'), /fitted to its box/],
    ['a gradient stroke on a skew', wrap('<linearGradient id="a" gradientUnits="userSpaceOnUse" x2="60"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient><path d="M9 9H60V50" fill="none" stroke="url(#a)" stroke-width="4" transform="translate(20 20)"/>'), /stroke is a gradient/],
    ['a text path', wrap('<path id="p" d="M9 40H150" transform="translate(9 9)"/><text><textPath href="#p">Hello</textPath></text>'), /draws it too/],
    ['a hover transform', inG('<path class="t" d="M0 0H30V30Z"/><style>.t:hover{transform:scale(2)}</style>'), /CSS sets its transform/, 1],
    ['animateTransform', inG('<path d="M0 0H30V30Z" transform="scale(2)"><animateTransform attributeName="transform" type="rotate" to="90" dur="1s"/></path>'), /animation moves it/, 2],
    ['a CSS animation that turns', inG('<path style="animation:spin 1s" d="M0 0H30V30Z"/><style>@keyframes spin{to{transform:rotate(1turn)}}</style>'), /animation moves it/, 1],
    ['an animated radius', inG('<circle r="9"><animate attributeName="r" to="20" dur="1s"/></circle>'), /changes its r/],
    ['a CSS size', inG('<circle r="9" style="r:20px"/>'), /CSS sets its r/],
    ['a nested svg', inG('<svg x="9" width="50" height="50"><path d="M0 0H30V30Z" transform="translate(9 9)"/></svg>'), /nested <svg>/, 1],
    ['a percentage', inG('<rect width="20%" height="9"/>'), /layout/],
    ['an unreadable transform', wrap('<rect width="20" height="9" transform="rotate(45deg)"/>'), /cannot be read/],
    ['a scale of 0', wrap('<rect width="20" height="9" transform="scale(0)"/><path d="M0 0H9V9Z"/>'), /scale is 0/],
    ['a broken path', wrap('<path d="M0 0 H30 V30 L 5 x" transform="translate(50 50)"/>'), /has an error/],
    ['rect named in CSS', wrap('<style>rect{fill:red}</style><rect width="20" height="9" transform="translate(50 50) rotate(30)"/>'), /element name/],
    ['blending in a group', wrap('<rect width="99" height="99" fill="red"/><g transform="translate(9 9)"><rect width="50" height="50" fill="#0f0" style="mix-blend-mode:difference"/></g>'), /mix-blend-mode/],
    ['a scaled animated dash', wrap('<path d="M0 0H30" stroke="#000" stroke-dasharray="30" style="animation:d 1s" transform="scale(2)"/><style>@keyframes d{from{stroke-dashoffset:30}}</style>'), /stroke-dashoffset/],
  ];
  for (const [name, svg, why, left = 1] of LEFT) {
    const res = await run(svg);
    if (!res.ok) { check(false, name, res.error); continue; }
    check(res.rows.some((x) => x.status === 'kept' && why.test(x.note)), `${name} is left with its reason`, JSON.stringify(res.rows));
    check(res.left === left, `${name}: ${left} left`, `${res.left}\n${res.output}`);
    check(res.diff?.seen === 0 && res.diff.inked > 0, `${name}: the same picture`, `${JSON.stringify(res.diff)}\n${res.output}`);
  }

  // What must be flattened, and how it is written.
  const DONE = [
    ['strokes and dashes scale', wrap('<g stroke="#000" stroke-width="3" stroke-dasharray="6 2" fill="none"><path d="M9 9H60V50" transform="scale(2)"/></g>'), /stroke-width="6" stroke-dasharray="12 4"/],
    ['the default stroke width scales', wrap('<path d="M9 9H60" stroke="#000" transform="scale(3)"/>'), /stroke-width="3"/],
    ['a CSS width is beaten in style', wrap('<style>.a{stroke-width:2px;stroke:#000}</style><path class="a" d="M9 9H60" transform="scale(2)"/>'), /style="stroke-width:4px"/],
    ['pathLength dashes are left alone', wrap('<path d="M9 9H60" stroke="#000" stroke-width="2" pathLength="10" stroke-dasharray="1" transform="scale(2)"/>'), /stroke-dasharray="1"/],
    ['a non-scaling stroke', wrap('<circle cx="30" cy="40" r="20" fill="none" stroke="#000" stroke-width="5" vector-effect="non-scaling-stroke" transform="scale(2 1.2) skewX(9)"/>'), /<path d="M[^>]*stroke-width="5"/],
    ['ids, classes, titles and comments stay', wrap('<!-- hi --><g id="g" class="k" transform="translate(9 9)"><title>T</title><rect id="r" class="c" width="9" height="9"><title>R</title></rect></g>'), /<!-- hi --><g id="g" class="k"><title>T<\/title><rect id="r" class="c" width="9" height="9" x="9" y="9"><title>R<\/title><\/rect><\/g>/],
    ['a box gradient that is moved and scaled', wrap('<linearGradient id="a"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient><rect width="60" height="30" fill="url(#a)" transform="translate(50 50) scale(1.5 2)"/>'), /<rect width="90" height="60"/],
    ['holes stay holes under a mirror', wrap('<path fill-rule="evenodd" d="M0 0h60v60h-60z m20 20h20v20h-20z" transform="translate(90 9) scale(-1 1)"/>'), /fill-rule="evenodd"/],
    ['arcs with their flags run together', wrap('<path d="M20 40a20 10 30 0120 0A9 9 0 1120 40z" transform="skewX(20) rotate(-15 40 40)"/>'), /<path d="M[^"]*[aA]/],
    ['a round dot of no length', wrap('<path d="M20 20h0" stroke="#000" stroke-width="9" stroke-linecap="round" transform="rotate(45 60 60) scale(2)"/>'), /stroke-width="18"/],
    ['H and V in groups that turn back', wrap('<g transform="rotate(30 50 50)"><g transform="rotate(-30 50 50)"><path d="M20 20H80V60h-30v-20z"/></g></g>'), /<path d="M20 20/],
    ['a width in px on the group', wrap('<g style="stroke:#000;stroke-width:3px" fill="none"><rect x="9" y="9" width="30" height="20" transform="rotate(20) scale(2)"/></g>'), /stroke-width="6px"/],
    ['a namespace left out', '<svg viewBox="0 0 99 99"><path d="M0 0H9V9Z" transform="translate(9 9)"/></svg>', /d="M9 9 H18 V18 Z"/],
    ['a shape on its own', '<path d="M0 0H9V9Z" transform="translate(9 9)"/>', /^<path d="M9 9 H18 V18 Z"\/>$/],
    ['a prolog, a doctype and entities', '<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY k "#f00">]><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 99 99"><path fill="&k;" d="M0 0H9V9Z" transform="translate(9 9)"/></svg>', /^<\?xml version="1.0"\?>[\s\S]*fill="#f00" d="M9 9 H18 V18 Z"/],
  ];
  for (const [name, svg, want] of DONE) {
    const res = await run(svg);
    if (!res.ok) { check(false, name, res.error); continue; }
    check(res.left === 0 && want.test(res.output), name, res.output);
    check(res.diff?.seen === 0 && res.diff.inked > 0, `${name}: the same picture`, JSON.stringify(res.diff));
  }

  // The comparison itself has to notice: a stroke left unscaled, a rect one unit off.
  const noticed = await page.evaluate(async () => {
    const { compare, picture } = window.flat;
    const svg = (body) => picture(`<svg xmlns="http://www.w3.org/2000/svg" stroke="#000">${body}</svg>`, [0, 0, 200, 200], '#000');
    const pair = async (a, b) => (await compare(svg(a), svg(b), null, '#888', '#f00')).seen;
    return [
      await pair('<path d="M9 9H60" stroke-width="2"/>', '<path d="M9 9H60" stroke-width="4"/>'),
      await pair('<rect x="9" y="9" width="20" height="20"/>', '<rect x="10" y="9" width="20" height="20"/>'),
      await pair('<path d="M9 9H60" stroke="#fff"/>', '<path d="M9 9H60" stroke="#ddd"/>'),
    ];
  });
  check(noticed.every((n) => n > 50), 'the comparison notices a real difference', noticed.join(' '));

  const sample = await run(await page.evaluate(() => window.flat.SAMPLE));
  check(sample.left === 1 && sample.diff.seen === 0, 'the sample', `${sample.left} left, ${JSON.stringify(sample.diff)}`);

  check(sample.rows.some((x) => x.label === '<path> #shadow' && x.was.includes('skewX(40)')), 'the list quotes each transform as pasted');

  // Hostile and broken input: nothing runs, nothing loads, and it is said plainly.
  const hostile = await run(wrap(`<script>alert(1)</script><style>@import url(https://evil.test/a.css);</style><image href="https://evil.test/a.png" width="9" height="9" onerror="alert(2)"/><foreignObject width="50" height="50"><img xmlns="http://www.w3.org/1999/xhtml" src="https://evil.test/b.png" onerror="alert(3)"/></foreignObject><path onload="alert(4)" d="M0 0H9V9Z" transform="scale(2)"/>`, 'onload="alert(5)"'));
  check(hostile.ok && hostile.warnings.length === 2, 'a script and an outside stylesheet are pointed out', JSON.stringify(hostile.warnings ?? hostile.error));
  for (const [text, want] of [
    ['', /Paste an SVG/], ['   ', /Paste an SVG/], ['hello', /not SVG markup/], ['<svg><g></svg>', /not well-formed.*Line 1, column 1[0-5]:/], ['<g>\n<path</g>', /not well-formed.*Line 2, column [5-9]:/], ['<path d="M0 0"', /not well-formed/], ['<html><body/></html>', /nothing drawn/],
    ['<svg xmlns="http://www.w3.org/2000/svg"/>', /nothing drawn/], ['<svg><path d="M0 0" d="M1 1"/></svg>', /not well-formed/], [`<svg>${' '.repeat(200001)}<g/></svg>`, /over 200,000/],
  ]) {
    const res = await run(text);
    check(!res.ok && want.test(res.error), 'a clear message', `${text.slice(0, 40)} → ${res.error}`);
  }
  await page.waitForTimeout(200);
  check(problems.length === 0, 'nothing pasted runs or loads', problems.join('; '));

  console.log(`  ${cut} of 1500 random paths had an arc cut to hold its place; random files: outlines within ${worst.far.toFixed(4)}, largest pixel difference ${worst.max}/255`);
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`✗ test-flatten: ${failures.length} of ${checks} checks failed\n`);
  for (const x of failures.slice(-40)) console.error(`  ${x}`);
  process.exit(1);
}
console.log(`✓ test-flatten: ${checks} checks passed (worst rounding ${worstShift.toFixed(2)} units of the last decimal)`);
