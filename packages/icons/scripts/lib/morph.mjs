/**
 * Morph pairs, worked out at build time on svg-scroll-draw's morph engine
 * (packages/svg-scroll-draw/src/morph/geometry.ts: its path reader, its rings
 * measured by arc length, its alignment and its matching), so the runtime
 * only mixes numbers.
 *
 * A pair is a list of tracks, written in data/morphs.mjs. Each track turns one
 * stroke of icon A into one stroke of icon B:
 *
 *   { a: 0, b: 1 }                     A's element 0 becomes B's element 1
 *   { a: [0, 'auto'], b: 2 }           the part of A's element 0 that B's element 2 lies along
 *   { a: [0, 0, 'v1'], b: 0 }          A's element 0 from its start to its first corner
 *   { a: 1, b: null, at: [12, 12] }    A's element 1 shrinks to a point, fading out
 *   { a: null, b: 3, at: [2, 2] }      B's element 3 grows from a point, fading in
 *   { a: null, b: 1, draw: true }      B's element 1 draws itself in from its start
 *   { a: 2, b: null, draw: true }      A's element 2 draws itself out, back to its start
 *   { …, draw: true, reverse: true }   the same from the stroke's end
 *   { a: 1, b: 0, turn: 90 }           turning 90° clockwise about the centre on the way
 *
 * A slice is `[element, from, to]`: fractions of the stroke's length, or
 * 'v<k>' for its k-th corner (v0 its start, 'end' its end). `[element, 'auto']`
 * breaks the element into the strokes on the other side that lie along it, as
 * eye-off's outline is eye's with gaps where the slash crosses: every 'auto'
 * slice of one element is worked out together, each running from the middle
 * of the gap before its stroke to the middle of the gap after, so together
 * they are the whole element when the morph starts.
 * Options per track: `points` (extra cuts spaced along the stroke, default the
 * pair's, else 0: only corners), `keep` (run both strokes the way they are
 * written; by default the engine turns and reverses for the least travel),
 * `fade: false`, `center` for `turn` (default [12, 12]).
 *
 * Every element of both icons must be in a track: a stroke left out would
 * vanish the moment the morph starts. A pair with `auto: true` gets tracks
 * for the elements its own tracks leave out (resolveTracks, below): most
 * pairs are one icon plus or minus a slash, a check or a few strokes.
 *
 * The output per track is `[from, to?, opts?]`: both strokes as the same number
 * of cubics (start point, then three points per cubic), `to` left out when it
 * equals `from`; opts `{ r: turn, c: centre, f: 1 fade out | 2 fade in,
 * w: 1 draws out | 2 draws in, l: the stroke's length for the dash }`.
 * With a turn, `to` is stored turned back by it, so the runtime mixes the two
 * and turns the result: at the end it lands on B's stroke exactly.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const GEOMETRY = resolve(root, '../svg-scroll-draw/src/morph/geometry.ts');

/**
 * The engine's geometry module, from the library's source (its published entry
 * exports only interpolatePaths, which hides the matched cubics this needs).
 * Compiled with TypeScript (not esbuild, which refuses to load under the unit
 * tests' jsdom) into a cache file, then imported. The test files run at once in
 * several processes: the file is named by its contents and moved into place
 * whole, so none imports one that another is still writing.
 */
async function loadEngine() {
  const js = ts.transpileModule(readFileSync(GEOMETRY, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const dir = join(root, 'node_modules/.cache/svg-scroll-draw-icons');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `morph-geometry-${createHash('sha256').update(js).digest('hex').slice(0, 12)}.mjs`);
  if (!existsSync(file)) {
    const temp = `${file}.${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    writeFileSync(temp, js);
    try {
      renameSync(temp, file);
    } catch (e) {
      // Windows refuses to replace a file another process has open: that one is the same file.
      rmSync(temp, { force: true });
      if (!existsSync(file)) throw e;
    }
  }
  return import(pathToFileURL(file).href);
}
const { parsePath, pairRings, matchPair } = await loadEngine();

const EPS = 1e-7;
const round = (v) => Math.round(v * 100) / 100 + 0; // + 0 turns -0 into 0

// ── Elements as path data ─────────────────────────────────────────────────────

/** An element's outline as path data, as svg-scroll-draw/morph's shapeToPath writes it. */
export function elementPath(tag, a) {
  const n = (k) => parseFloat(a[k] ?? '') || 0;
  if (tag === 'path') return a.d;
  if (tag === 'rect') {
    const [x, y, w, h] = [n('x'), n('y'), n('width'), n('height')];
    const has = (k) => a[k] != null && a[k] !== 'auto';
    let rx = has('rx') ? n('rx') : has('ry') ? n('ry') : 0;
    let ry = has('ry') ? n('ry') : rx;
    rx = Math.min(Math.abs(rx), w / 2);
    ry = Math.min(Math.abs(ry), h / 2);
    if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
    const arc = (ex, ey) => `A${rx} ${ry} 0 0 1 ${ex} ${ey}`;
    return `M${x + rx} ${y}H${x + w - rx}${arc(x + w, y + ry)}V${y + h - ry}${arc(x + w - rx, y + h)}` +
      `H${x + rx}${arc(x, y + h - ry)}V${y + ry}${arc(x + rx, y)}Z`;
  }
  if (tag === 'circle' || tag === 'ellipse') {
    const [cx, cy] = [n('cx'), n('cy')];
    const rx = tag === 'circle' ? n('r') : n('rx');
    const ry = tag === 'circle' ? rx : n('ry');
    const arc = (ex) => `A${rx} ${ry} 0 0 1 ${ex} ${cy}`;
    return `M${cx + rx} ${cy}${arc(cx - rx)}${arc(cx + rx)}Z`;
  }
  if (tag === 'line') return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
  if (tag === 'polyline' || tag === 'polygon') {
    const v = String(a.points).trim().split(/[\s,]+/).map(Number);
    let d = '';
    for (let i = 0; i + 1 < v.length; i += 2) d += `${i ? 'L' : 'M'}${v[i]} ${v[i + 1]}`;
    return tag === 'polygon' ? `${d}Z` : d;
  }
  throw new Error(`morph: no outline for <${tag}>`);
}

// ── Rings: measured, cut, sliced (the engine's own measuring) ─────────────────

/** One ring measured by the engine. */
const measured = (ring) => pairRings([ring], [])[0][0];

const bez = (c, u) => {
  const v = 1 - u;
  const a = v * v * v, b = 3 * v * v * u, e = 3 * v * u * u, f = u * u * u;
  return [a * c[0] + b * c[2] + e * c[4] + f * c[6], a * c[1] + b * c[3] + e * c[5] + f * c[7]];
};

/** Which segment of measured ring `m` holds fraction `f`, and the cubic's parameter there. */
function locate(m, f, seg) {
  const steps = m.luts[0].length - 1;
  let j = seg ?? 0;
  if (seg == null) while (j < m.segs.length - 1 && m.at[j + 1] <= f) j++;
  const lut = m.luts[j];
  const len = Math.min(lut[steps], Math.max(0, (f - m.at[j]) * m.total));
  let k = 1;
  while (k < steps && lut[k] < len) k++;
  const span = lut[k] - lut[k - 1];
  return [j, (k - 1 + (span ? (len - lut[k - 1]) / span : 0)) / steps];
}

const pointAt = (m, f) => {
  const [j, u] = locate(m, Math.min(1, Math.max(0, f)));
  return bez(m.segs[j], u);
};

/** The part of cubic `c` between parameters u0 and u1 (de Casteljau). */
function part(c, u0, u1) {
  const split = (c, u) => {
    const l = (a, b) => a + (b - a) * u;
    const ab = [l(c[0], c[2]), l(c[1], c[3])];
    const bc = [l(c[2], c[4]), l(c[3], c[5])];
    const cd = [l(c[4], c[6]), l(c[5], c[7])];
    const abc = [l(ab[0], bc[0]), l(ab[1], bc[1])];
    const bcd = [l(bc[0], cd[0]), l(bc[1], cd[1])];
    const p = [l(abc[0], bcd[0]), l(abc[1], bcd[1])];
    return [[c[0], c[1], ...ab, ...abc, ...p], [...p, ...bcd, ...cd, c[6], c[7]]];
  };
  if (u1 <= u0) {
    const [x, y] = bez(c, u0);
    return [x, y, x, y, x, y, x, y];
  }
  let out = u1 < 1 ? split(c, u1)[0] : c;
  if (u0 > 0) out = split(out, u0 / u1)[1];
  return out;
}

/** The cubic covering [p, q] of the ring, inside one segment. */
function piece(m, p, q) {
  const [j] = locate(m, (p + q) / 2);
  const u0 = Math.abs(p - m.at[j]) < EPS ? 0 : locate(m, p, j)[1];
  const u1 = Math.abs(q - m.at[j + 1]) < EPS ? 1 : locate(m, q, j)[1];
  return part(m.segs[j], u0, u1);
}

const reverseRing = (r) => ({ segs: r.segs.map((c) => [c[6], c[7], c[4], c[5], c[2], c[3], c[0], c[1]]).reverse(), closed: r.closed });

/**
 * Fractions [f0, f1] of a ring as an open ring of its own. On a closed ring
 * f1 < f0 runs through its start, and f1 = f0 + 1 is the whole ring from f0.
 */
function slice(r, f0, f1) {
  const m = measured(r);
  const span = f1 >= f0 ? f1 - f0 : 1 - f0 + f1;
  const cuts = [0];
  for (const a of m.at.slice(1, -1)) {
    const rel = a - f0 - Math.floor(a - f0);
    if (rel > EPS && rel < span - EPS) cuts.push(rel);
  }
  // The ring's own start is a cut too, when the slice runs through it.
  if (r.closed && 1 - f0 > EPS && 1 - f0 < span - EPS) cuts.push(1 - f0);
  cuts.sort((x, y) => x - y);
  cuts.push(span);
  const segs = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    let p = f0 + cuts[k];
    let q = f0 + cuts[k + 1];
    if (p >= 1 - EPS) { p -= 1; q -= 1; }
    if (q - p > EPS) segs.push(piece(m, p, Math.min(1, q)));
  }
  return { segs, closed: false };
}

/** Where the ring turns a corner: fractions of its length, after its start. */
function corners(r) {
  const m = measured(r);
  const out = [];
  const dir = (dx, dy) => Math.atan2(dy, dx);
  const tangent = (c, end) => {
    // The first control point that differs from the end point gives the direction.
    const pts = end ? [[c[4], c[5]], [c[2], c[3]], [c[0], c[1]]] : [[c[2], c[3]], [c[4], c[5]], [c[6], c[7]]];
    const [x, y] = end ? [c[6], c[7]] : [c[0], c[1]];
    for (const [px, py] of pts) if (Math.hypot(px - x, py - y) > 1e-6) return end ? dir(x - px, y - py) : dir(px - x, py - y);
    return 0;
  };
  for (let j = 1; j < m.segs.length; j++) {
    let turn = Math.abs(tangent(m.segs[j - 1], true) - tangent(m.segs[j], false));
    if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (turn > (15 * Math.PI) / 180) out.push(m.at[j]);
  }
  return out;
}

function fraction(r, v) {
  if (typeof v === 'number') return v;
  if (v === 'end') return 1;
  const k = /^v(\d+)$/.exec(v)?.[1];
  if (k == null) throw new Error(`morph: bad slice point ${v}`);
  if (+k === 0) return 0;
  const c = corners(r)[+k - 1];
  if (c == null) throw new Error(`morph: no corner ${v}`);
  return c;
}

/** The fraction of measured ring `m` nearest point (x, y). */
function nearest(m, x, y) {
  let best = 0;
  let low = Infinity;
  for (let k = 0; k <= 1024; k++) {
    const [px, py] = pointAt(m, k / 1024);
    const d = (px - x) ** 2 + (py - y) ** 2;
    if (d < low) [low, best] = [d, k / 1024];
  }
  return best;
}

/** A ring that ends where it starts is closed for slicing, `Z` or not (Lucide's eye and bell are). */
function closedish(r) {
  if (r.closed) return r;
  const first = r.segs[0];
  const last = r.segs[r.segs.length - 1];
  return Math.hypot(first[0] - last[6], first[1] - last[7]) < 0.01 ? { ...r, closed: true } : r;
}

/**
 * Where `other` lies along ring `r`: its span as fractions of `r` [lo, hi]
 * (hi < lo runs through the start of a closed ring), and whether `other` runs
 * the other way.
 */
function span(r, other) {
  const m = measured(r);
  const o = measured(other);
  const [sx, sy] = pointAt(o, 0);
  const [ex, ey] = pointAt(o, 1);
  const [mx, my] = pointAt(o, 0.5);
  const fs = nearest(m, sx, sy);
  const fe = nearest(m, ex, ey);
  const mid = (lo, hi) => (hi >= lo ? (lo + hi) / 2 : ((lo + hi + 1) / 2) % 1);
  const candidates = r.closed
    ? [{ lo: fs, hi: fe, back: false }, { lo: fe, hi: fs, back: true }]
    : [fs <= fe ? { lo: fs, hi: fe, back: false } : { lo: fe, hi: fs, back: true }];
  const miss = (c) => {
    const [px, py] = pointAt(m, mid(c.lo, c.hi));
    return (px - mx) ** 2 + (py - my) ** 2;
  };
  return candidates.sort((p, q) => miss(p) - miss(q))[0];
}

/**
 * One stroke of A broken into the strokes of B that lie along it: B's eye-off
 * outline is A's eye outline with gaps where the slash crosses. Each piece of
 * A runs from the middle of the gap before its B stroke to the middle of the
 * gap after, so the pieces cover all of A: at the start of the morph it is A
 * whole, and the gaps open as it runs. Returns one ring per B stroke, in order.
 */
function partition(ring, others) {
  const r = closedish(ring);
  const spans = others.map((o, k) => ({ ...span(r, o), k }));
  const order = [...spans].sort((p, q) => p.lo - q.lo);
  const gap = (from, to) => {
    // The middle of the gap from fraction `from` on to `to` (wrapping on a closed ring).
    const len = to >= from ? to - from : to + 1 - from;
    return (from + len / 2) % 1;
  };
  const out = [];
  order.forEach((s, i) => {
    const prev = order[(i + order.length - 1) % order.length];
    const next = order[(i + 1) % order.length];
    const lo = !r.closed && i === 0 ? 0 : gap(prev.hi, s.lo);
    let hi = !r.closed && i === order.length - 1 ? 1 : gap(s.hi, next.lo);
    // One piece of a closed ring: all of it, from the middle of its one gap.
    if (r.closed && order.length === 1) hi = lo + 1;
    const piece = slice(r, lo, hi);
    out[s.k] = s.back ? reverseRing(piece) : piece;
  });
  return out;
}

function rotateRing(r, deg, [cx, cy]) {
  const th = (deg * Math.PI) / 180;
  const c = Math.cos(th), s = Math.sin(th);
  const t = (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  return { segs: r.segs.map((seg) => [...t(seg[0], seg[1]), ...t(seg[2], seg[3]), ...t(seg[4], seg[5]), ...t(seg[6], seg[7])]), closed: r.closed };
}

/** Two measured rings as the same cubics, cut at every corner of both and `points` even cuts, run as written. */
function cutAsWritten(ma, mb, points) {
  const set = [0];
  for (let k = 1; k < points; k++) set.push(k / points);
  for (const f of [...ma.at.slice(1, -1), ...mb.at.slice(1, -1)]) set.push(f);
  set.sort((p, q) => p - q);
  const fracs = set.filter((f, k) => f < 1 - EPS && (k === 0 || f - set[k - 1] > EPS));
  const flat = (m) => {
    const cs = fracs.map((f, k) => piece(m, f, k + 1 < fracs.length ? fracs[k + 1] : 1));
    return cs.reduce((out, c) => out.concat(c.slice(2)), cs[0].slice(0, 2));
  };
  return [flat(ma), flat(mb)];
}

// ── Pairs ─────────────────────────────────────────────────────────────────────

function elementRing(icon, i) {
  const el = icon.node[i];
  if (!el) throw new Error(`morph ${icon.name}: no element ${i}`);
  const rings = parsePath(elementPath(el[0], el[1]));
  if (rings.length !== 1) throw new Error(`morph ${icon.name}[${i}]: ${rings.length} subpaths; split it with slices`);
  return rings[0];
}

/** A side of a track as a ring: an element, or a slice of one ('auto' slices are resolved by the pair, together). */
function sideRing(icon, ref) {
  if (ref == null) return null;
  if (typeof ref === 'number') return elementRing(icon, ref);
  const [i, f0, f1] = ref;
  const r = elementRing(icon, i);
  return slice(r, fraction(r, f0), fraction(r, f1 ?? 'end'));
}

const refIndex = (ref) => (ref == null ? null : typeof ref === 'number' ? ref : ref[0]);
const isAuto = (ref) => Array.isArray(ref) && ref[1] === 'auto';

// ── Automatic tracks (`auto: true`) ───────────────────────────────────────────
//
// Most pairs are one icon plus or minus a few strokes: bell and bell-ring,
// square and square-check, eye and eye-off (the outline with gaps where the
// slash crosses it), user-plus and user-check (the person moved over). With
// `auto: true` the tracks no explicit track takes are worked out here:
//
//   1. a stroke drawn the same in both stays where it is;
//   2. a stroke drawn the same but moved (user's head and shoulders) slides over;
//   3. strokes that lie along one stroke of the other icon share it out
//      (the 'auto' slices above): eye-off's two outline pieces, eye's outline;
//   4. every stroke left draws itself in (or out, the other way): the slash, the
//      check, the bell's rings; a dot or a tiny circle grows from its centre.
//
// Explicit tracks come first and keep their elements, so a pair can say how
// its few moving strokes go and leave the rest to these rules.

/** An element as points spaced evenly along it, its length and its centre (the middle of its box). */
function shape(icon, i, n = 64) {
  const m = measured(elementRing(icon, i));
  const pts = Array.from({ length: n + 1 }, (_, k) => pointAt(m, k / n));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  return { pts, len: m.total, c };
}

/** How far (x, y) is from the polyline `pts`. */
function distance(pts, x, y) {
  let best = Infinity;
  for (let k = 1; k < pts.length; k++) {
    const [ax, ay] = pts[k - 1];
    const [bx, by] = pts[k];
    const dx = bx - ax, dy = by - ay;
    const u = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
    best = Math.min(best, Math.hypot(ax + u * dx - x, ay + u * dy - y));
  }
  if (pts.length === 1) best = Math.hypot(pts[0][0] - x, pts[0][1] - y);
  return best;
}

/** The farthest any point of `p` is from `q` (moved by `dx`, `dy`). */
const off = (p, q, dx = 0, dy = 0) => Math.max(...p.pts.map(([x, y]) => distance(q.pts, x - dx, y - dy)));

/** A dot (Lucide's `h.01` paths) or a circle this small grows from its centre instead of drawing itself in. */
const isDot = ([tag, attrs], s) => s.len < 1 || (tag === 'circle' && +attrs.r <= 2);

/**
 * The pair's tracks in data/morphs.mjs's form: its explicit tracks, then,
 * with `auto: true`, tracks for every element they leave out (see above).
 * A track `{ a: null, b: 3, draw: true }` draws B's element 3 in from its
 * start; `{ a: 2, b: null, draw: true }` draws A's element 2 out to its start.
 */
export function resolveTracks(a, b, spec) {
  const tracks = [...(spec.tracks ?? [])];
  if (!spec.auto) return tracks;
  const taken = { a: new Set(), b: new Set() };
  for (const t of tracks) {
    if (t.a != null) taken.a.add(refIndex(t.a));
    if (t.b != null) taken.b.add(refIndex(t.b));
  }
  const restA = a.node.map((_, i) => i).filter((i) => !taken.a.has(i));
  let restB = b.node.map((_, i) => i).filter((i) => !taken.b.has(i));
  const sa = new Map(restA.map((i) => [i, shape(a, i)]));
  const sb = new Map(restB.map((i) => [i, shape(b, i)]));
  const freeA = new Set(restA);
  const pick = (j, test) => {
    let best = null;
    let low = Infinity;
    for (const i of freeA) {
      const d = test(sa.get(i), sb.get(j));
      if (d < low) [low, best] = [d, i];
    }
    return best;
  };
  const sameLength = (p, q) => Math.abs(p.len - q.len) <= 0.02 * Math.max(p.len, q.len) + 0.02;
  // 1 and 2: the same stroke, in place or moved.
  for (const [test, tol] of [
    [(p, q) => (sameLength(p, q) ? Math.max(off(p, q), off(q, p)) : Infinity), 0.05],
    [(p, q) => (sameLength(p, q) ? Math.max(off(q, p, q.c[0] - p.c[0], q.c[1] - p.c[1]), off(p, q, p.c[0] - q.c[0], p.c[1] - q.c[1])) : Infinity), 0.05],
  ]) {
    restB = restB.filter((j) => {
      const i = pick(j, (p, q) => (test(p, q) <= tol ? Math.hypot(p.c[0] - q.c[0], p.c[1] - q.c[1]) : Infinity));
      if (i == null) return true;
      tracks.push({ a: i, b: j });
      freeA.delete(i);
      return false;
    });
  }
  // 3: strokes of B along one of A's, and strokes of A along one of B's.
  const ALONG = 0.6;
  const along = new Map();
  restB = restB.filter((j) => {
    const i = pick(j, (p, q) => (q.len <= p.len + 0.5 && off(q, p) <= ALONG ? off(q, p) : Infinity));
    if (i == null) return true;
    along.set(i, [...(along.get(i) ?? []), j]);
    return false;
  });
  for (const [i, js] of along) {
    freeA.delete(i);
    for (const j of js) tracks.push({ a: [i, 'auto'], b: j });
  }
  const freeB = new Set(restB);
  for (const i of [...freeA]) {
    let best = null;
    let low = Infinity;
    for (const j of freeB) {
      const d = sa.get(i).len <= sb.get(j).len + 0.5 ? off(sa.get(i), sb.get(j)) : Infinity;
      if (d <= ALONG && d < low) [low, best] = [d, j];
    }
    if (best == null) continue;
    freeA.delete(i);
    tracks.push({ a: i, b: [best, 'auto'], _along: best });
  }
  for (const t of tracks) {
    if (t._along == null) continue;
    freeB.delete(t._along);
    delete t._along;
  }
  // 4: the rest draw in or out (dots grow from their centre).
  const appear = (icon, i, s) => {
    if (isDot(icon.node[i], s)) return { at: s.c.map(round) };
    // A stroke with corners draws from its shorter end, as a hand writes a check: short arm first.
    const cs = corners(elementRing(icon, i));
    return cs.length && 1 - cs[cs.length - 1] < cs[0] ? { draw: true, reverse: true } : { draw: true };
  };
  for (const j of freeB) tracks.push({ a: null, b: j, ...appear(b, j, sb.get(j)) });
  for (const i of freeA) tracks.push({ a: i, b: null, ...appear(a, i, sa.get(i)) });
  return tracks;
}

/** A stroke's length along its cubics, for the runtime's draw-in dash: rounded up, so the dash never falls short. */
function cubicsLength(pts) {
  let len = 0;
  for (let k = 0; k + 7 < pts.length + 0; k += 6) {
    const c = pts.slice(k, k + 8);
    let [px, py] = bez(c, 0);
    for (let s = 1; s <= 32; s++) {
      const [x, y] = bez(c, s / 32);
      len += Math.hypot(x - px, y - py);
      [px, py] = [x, y];
    }
  }
  return Math.ceil(len * 100 + 2) / 100;
}

/**
 * One pair's tracks, for the runtime. `a` and `b` are the two icons' data
 * (name and node); `spec` is the pair's entry in data/morphs.mjs.
 */
export function buildPair(a, b, input) {
  const spec = { ...input, tracks: resolveTracks(a, b, input) };
  const used = { a: new Set(), b: new Set() };

  // Each side's rings. 'auto' slices of one element are worked out together,
  // so that they share the element out between them.
  const rings = spec.tracks.map((t) => ({ a: isAuto(t.a) ? null : sideRing(a, t.a), b: isAuto(t.b) ? null : sideRing(b, t.b) }));
  for (const [side, far, icon] of [['a', 'b', a], ['b', 'a', b]]) {
    const groups = new Map();
    spec.tracks.forEach((t, k) => {
      if (!isAuto(t[side])) return;
      if (!rings[k][far]) throw new Error(`morph ${a.name}↔${b.name} track ${k}: 'auto' needs a stroke on the other side`);
      const i = t[side][0];
      groups.set(i, [...(groups.get(i) ?? []), k]);
    });
    for (const [i, ks] of groups) {
      const pieces = partition(elementRing(icon, i), ks.map((k) => rings[k][far]));
      ks.forEach((k, n) => (rings[k][side] = pieces[n]));
    }
  }

  const tracks = spec.tracks.map((t, k) => {
    const where = `morph ${a.name}↔${b.name} track ${k}`;
    if (t.a == null && t.b == null) throw new Error(`${where}: both sides empty`);
    const ia = refIndex(t.a);
    const ib = refIndex(t.b);
    if (ia != null) used.a.add(ia);
    if (ib != null) used.b.add(ib);
    const turn = t.turn ?? spec.turn ?? 0;
    const center = t.center ?? [12, 12];
    const points = t.points ?? spec.points ?? 0;
    const ra = rings[k].a;
    let rb = rings[k].b;
    // B's stroke turned back by the turn: mixed in A's frame, then turned.
    if (rb && turn) rb = rotateRing(rb, -turn, center);

    let from;
    let to;
    if (ra && rb) {
      const [ma, mb] = pairRings([ra], [rb])[0];
      [from, to] = t.keep ? cutAsWritten(ma, mb, points) : matchPair(ma, mb, points);
    } else if (t.draw) {
      // One side has no stroke: it draws itself in from its start (or out, back to it); `reverse`: from its end.
      const m = measured(t.reverse ? reverseRing(ra ?? rb) : ra ?? rb);
      const [own] = matchPair(m, m, points);
      [from, to] = [own, own];
    } else {
      // One side is a point: the stroke grows from it or shrinks into it.
      const m = measured(ra ?? rb);
      const [own] = matchPair(m, m, points);
      let [px, py] = t.at ?? pointAt(m, 0.5);
      // `at` is where the point is when it shows: at the start for a stroke that grows, at the end (turned) for one that shrinks.
      if (!rb && turn && t.at) [px, py] = rotateRing({ segs: [[px, py, px, py, px, py, px, py]] }, -turn, center).segs[0];
      const dot = own.map((_, k) => (k % 2 ? py : px));
      [from, to] = ra ? [own, dot] : [dot, own];
    }
    from = from.map(round);
    to = to.map(round);
    const opts = {};
    if (turn) opts.r = turn;
    if (turn && (center[0] !== 12 || center[1] !== 12)) opts.c = center;
    if (t.draw && (!ra || !rb)) {
      opts.w = ra ? 1 : 2;
      opts.l = cubicsLength(from);
    } else if (t.fade !== false && (!ra || !rb)) opts.f = ra ? 1 : 2;
    const same = from.length === to.length && from.every((v, k) => v === to[k]);
    const out = [from];
    if (!same || Object.keys(opts).length) out.push(same ? 0 : to);
    if (Object.keys(opts).length) out.push(opts);
    return out;
  });
  for (const [icon, side] of [[a, 'a'], [b, 'b']]) {
    icon.node.forEach((_, i) => {
      if (!used[side].has(i)) throw new Error(`morph ${a.name}↔${b.name}: ${icon.name}'s element ${i} is in no track`);
    });
  }
  return tracks;
}

/** The pair's frame at t (0–1) as path data per track, the way the runtime writes it: for tests and review sheets. */
export function trackPaths(tracks, t) {
  return tracks.map(([from, to, opts]) => {
    const b = to || from;
    const th = (((opts?.r ?? 0) * t) * Math.PI) / 180;
    const [cx, cy] = opts?.c ?? [12, 12];
    const c = Math.cos(th), s = Math.sin(th);
    let d = '';
    for (let k = 0; k < from.length; k += 2) {
      let x = from[k] + (b[k] - from[k]) * t;
      let y = from[k + 1] + (b[k + 1] - from[k + 1]) * t;
      if (th) [x, y] = [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
      d += `${k ? (k === 2 ? 'C' : ' ') : 'M'}${round(x)} ${round(y)}`;
    }
    return d;
  });
}
