/**
 * What clouds are made of here: round lumps side by side, in outlines that are
 * always shut. Nothing behind one shows through it, no line hangs off it, and
 * it is the same heap from far off as from close by: all it does is grow. The
 * smaller ones that are heaped up on it come out as there is room for them, in
 * the places they have had all along.
 */

import { hash } from '../built';
import type { Ctx } from '../film';
import type { Item } from '../land';
import { clipped, DEG, lerp, part, poly, soft, spell, trace, type Ink, type P2, type P3 } from '../stage';

/* ── What is seen of a line ────────────────────────────────────────────── */

/**
 * The screen in columns two pixels wide, and in each of them what something
 * nearer is in front of. Heaps go down from the nearest on, and of every line
 * only what is seen is drawn: one white does for all of them then, and a whole
 * sea of them is a dozen shapes on the page and not some thousands. `floor` is
 * from where down there is nothing left to be seen; `by` has the rest, up in the
 * open.
 */
const WIDE = 2;
const cover = { cols: 0, rows: 0, by: new Uint16Array(0), floor: new Float32Array(0), now: 0 };
/** From where to where a heap goes in each column: one of these for it, one for what is on it, and so on. */
type Span = { lo: Float32Array; hi: Float32Array; from: number; to: number };
let spans: Span[] = [];
const DEEP = 4;
/** Nothing in front of anything, down to `low`. */
const wipe = (w: number, h: number, low: number) => {
  const [cols, rows] = [Math.ceil(w / WIDE) + 1, Math.ceil(h) + 1];
  if (cover.cols !== cols || cover.rows !== rows) {
    Object.assign(cover, { cols, rows, by: new Uint16Array(cols * rows), floor: new Float32Array(cols), now: 0 });
    spans = Array.from({ length: DEEP }, () => ({ lo: new Float32Array(cols), hi: new Float32Array(cols), from: 0, to: -1 }));
  }
  cover.floor.fill(low);
  if (++cover.now > 65e3) { cover.by.fill(0); cover.now = 1; }
};
/** A lump: the round it is a piece of, where on it that starts, seen from its middle, and how far it goes. */
type Arc = { x: number; y: number; r: number; dx: number; dy: number; by: number };
/** How large the round of a lump is by how far apart its ends are; and from that, how far off its middle is and how far round it goes. */
type Bow = [round: number, off: number, by: number];
const bow = (round: number): Bow => [round * 2, Math.sqrt(4 * round * round - 1), 2 * Math.asin(1 / (2 * round))];
/** From one corner to the next, by the clock or against it. */
const arc = (p: P2, q: P2, [round, off, by]: Bow, way: 1 | -1 = 1): Arc => {
  const [a, b] = [(p[0] - q[0]) / 2, (p[1] - q[1]) / 2];
  const [x, y] = [(p[0] + q[0]) / 2 + way * off * b, (p[1] + q[1]) / 2 - way * off * a];
  return { x, y, r: Math.sqrt(a * a + b * b) * round, dx: p[0] - x, dy: p[1] - y, by: way * by };
};
/** Where the lumps and what is between them go, column by column. */
const spread = (s: Span, arcs: Arc[], at: P2[], a: number, b: number) => {
  const { lo, hi } = s;
  const [from, to] = [Math.max(0, Math.floor(a / WIDE)), Math.min(cover.cols - 1, Math.ceil(b / WIDE))];
  s.from = from;
  s.to = to;
  for (let k = from; k <= to; k++) { lo[k] = 1e9; hi[k] = -1e9; }
  for (let i = 0; i < arcs.length; i++) {
    const p = at[i];
    const q = at[(i + 1) % at.length];
    const { x, y, r } = arcs[i];
    const [ex, ey] = [q[0] - p[0], q[1] - p[1]];
    const up = ey / (ex || 1);
    const [left, right] = [Math.min(p[0], q[0]), Math.max(p[0], q[0])];
    for (let k = Math.max(from, Math.ceil((x - r) / WIDE - 0.5)), end = Math.min(to, Math.floor((x + r) / WIDE - 0.5)); k <= end; k++) {
      const m = (k + 0.5) * WIDE;
      const e = Math.sqrt(Math.max(0, r * r - (m - x) * (m - x)));
      const [over, under] = [y - e, y + e];
      // Of its round only what is out past the straight line from corner to corner: the rest of it may well stand out over the next.
      if (over < lo[k] || over > hi[k]) if (ex * (over - p[1]) <= ey * (m - p[0])) { if (over < lo[k]) lo[k] = over; if (over > hi[k]) hi[k] = over; }
      if (under < lo[k] || under > hi[k]) if (ex * (under - p[1]) <= ey * (m - p[0])) { if (under < lo[k]) lo[k] = under; if (under > hi[k]) hi[k] = under; }
      if (m < left || m > right) continue;
      const line = p[1] + up * (m - p[0]);
      if (line < lo[k]) lo[k] = line;
      if (line > hi[k]) hi[k] = line;
    }
  }
};

/* ── A heap ────────────────────────────────────────────────────────────── */

const [OVER, UNDER] = [6, 5];
/** What is heaped up on a large one: across it and up it, from its middle, and how large. The highest first: it is the furthest back. */
const ON: [x: number, y: number, r: number][] = [[0.14, 0.32, 0.36], [-0.5, 0.06, 0.4], [0.5, -0.08, 0.42], [-0.08, -0.44, 0.48]];
/** Fifty of them, from the middle to the side of one: the corners between their lumps, by the clock from the left, how round each lump is, and what is on it. */
const HEAPS = Array.from({ length: 50 }, (_, n) => {
  const r = (k: number) => hash(n * 17.3 + k * 3.7 + 0.5);
  const half = (many: number, from: number, side: number): P2[] => Array.from({ length: many }, (_, i): P2 => {
    const a = (i + (i ? (r(i + from) - 0.5) * 0.36 : 0)) / many;
    const x = lerp(-1, 1, a);
    return [x * side, i ? side * (0.24 + 0.76 * Math.sqrt(1 - x * x)) * lerp(0.78, 1.1, r(i + from + 20)) : 0];
  });
  const flip = r(99) < 0.5 ? -1 : 1;
  return {
    rim: [...half(OVER, 1, 1), ...half(UNDER, 40, -1)], bows: Array.from({ length: OVER + UNDER }, (_, i) => bow(lerp(0.53, 0.62, r(i + 80)))),
    more: ON.map(([x, y, s], i) => ({ x: flip * x + (r(i + 60) - 0.5) * 0.16, y: y + (r(i + 65) - 0.5) * 0.12, r: s * lerp(0.88, 1.1, r(i + 70)), n: Math.floor(r(i + 75) * 50) })),
  };
});
export type Heap = {
  /** Which of them; where its middle is on the screen; and how many pixels it is from there to its side. */
  n: number; x: number; y: number; u: number;
  /** So much of that high, and so much deep. */
  up: number; down: number;
  /** How strong its line is. */
  line: number;
  /** There is white behind all of it already. */
  bare?: boolean;
};
/** So many strengths of line. */
const SHADES = 16;
/** What is still to be seen of one lump behind the next. */
const FOLD = bow(1.02);
/** Puts them down, the nearest first in the list: solid, their crests in a clear line and their feet in a faint one. `win` is the part of the screen they are seen in. */
export const heaps = (c: Ctx, all: Heap[], { ink = 'glass', solid = 1, win }: { ink?: Ink; solid?: number; win?: number[] } = {}) => {
  const { pen, w, h, v } = c;
  const [x0, y0, x1, y1] = win ? [Math.max(0, win[0]), Math.max(0, win[1]), Math.min(w, win[2]), Math.min(h, win[3])] : [0, 0, w, h];
  wipe(w, h, y1);
  const { by, floor, rows, now } = cover;
  const [cr, sr] = [Math.cos(v.shot.roll * DEG), Math.sin(v.shot.roll * DEG)];
  const lines = new Array<string>(SHADES + 1).fill('');
  const box = [1e9, 1e9, -1e9, -1e9];
  let [body, tx, ty, tk] = ['', 0, 0, 0];
  const free = (x: number, y: number, on: number) => {
    if (x < x0 || y < y0 || x > x1) return false;
    const k = (x / WIDE) | 0;
    if (y >= floor[k] || by[k * rows + (y | 0)] === now) return false;
    for (let i = 0; i < on; i++) { const s = spans[i]; if (k < s.from || k > s.to || y < s.lo[k] || y > s.hi[k]) return false; }
    return true;
  };
  /** What there is to be seen of a lump that is itself on `on` others. */
  const draw = (a: Arc, strong: number, on: number) => {
    const { x, y, r, dx, dy, by: turn } = a;
    const k = Math.round(strong * SHADES);
    if (k < 1 || x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1) return;
    const at = (q: number): P2 => { const [e, f] = [Math.cos(turn * q), Math.sin(turn * q)]; return [x + dx * e - dy * f, y + dx * f + dy * e]; };
    const put = (f: number, t: number) => {
      const p = at(f);
      // One that starts where the last one stopped goes on without lifting the pen.
      if (tk !== k || Math.abs(p[0] - tx) + Math.abs(p[1] - ty) > 0.12) lines[k] += `M${spell(p[0])} ${spell(p[1])}`;
      [tx, ty] = at(t);
      tk = k;
      lines[k] += `A${spell(r)} ${spell(r)} 0 0 ${turn > 0 ? 1 : 0} ${spell(tx)} ${spell(ty)}`;
    };
    const n = Math.max(2, Math.ceil((r * Math.abs(turn)) / 8));
    const [e, f] = [Math.cos(turn / n), Math.sin(turn / n)];
    let [px, py, open, from] = [dx, dy, free(x + dx, y + dy, on), 0];
    for (let i = 1; i <= n; i++) {
      const nx = px * e - py * f;
      py = px * f + py * e;
      px = nx;
      if (free(x + px, y + py, on) === open) continue;
      let [yes, no] = [(i - 1) / n, i / n];
      for (let m = 0; m < 4; m++) { const mid = (yes + no) / 2; const p = at(mid); if (free(p[0], p[1], on) === open) yes = mid; else no = mid; }
      // To the very edge of what it goes in behind.
      if (open) put(from, no); else from = yes;
      open = !open;
    }
    if (open) put(from, 1);
  };
  const lay = ({ n, x, y, u, up, down, line, bare }: Heap, on: number) => {
    const [wide, high, deep] = [u * 1.3, u * (up * 1.3 + 0.2), u * (down * 1.3 + 0.2)];
    if (u < 1.2 || x - wide > x1 || x + wide < x0 || y - high > y1 || y + deep < y0) return;
    // Behind the others altogether?
    let k = Math.max(0, Math.floor((x - wide) / WIDE));
    const end = Math.min(cover.cols - 1, Math.ceil((x + wide) / WIDE));
    while (k <= end && floor[k] <= y - high) k++;
    if (k > end) return;
    // Or its feet at least, as they mostly are?
    const base = y - Math.abs(sr) * u * 1.3;
    while (k <= end && floor[k] <= base) k++;
    const stands = k <= end || (!on && !bare);
    const { rim, bows, more } = HEAPS[((n % 50) + 50) % 50];
    const put = (a: number, b: number): P2 => { const e = b * (b > 0 ? up : down) * u; return [x + a * u * cr - e * sr, y - a * u * sr - e * cr]; };
    const at = rim.map(([a, b]) => put(a, b));
    const arcs: Arc[] = [];
    for (let i = 0; i < (stands ? OVER + UNDER : OVER); i++) arcs.push(arc(at[i], at[(i + 1) % at.length], bows[i]));
    const some = part(u, 34, 84);
    arcs.forEach((a, i) => draw(a, i < OVER ? line : line * 0.34 * some, on));
    // Near by there is more to it: each of those is a heap as well, and takes the place of the folds.
    const near = soft(part(u, 90, 210));
    // Where one lump goes in behind the next, a little of its edge is still to be seen.
    if (!on && some && near < 1) for (let i = 0; i < OVER - 1; i += 2) { const [q, { r }] = [at[i + 1], arcs[i]]; const s = q[0] < x ? 1 : -1; draw(arc(q, [q[0] + s * r * 0.4, q[1] + r * 0.58], FOLD, s > 0 ? -1 : 1), line * 0.34 * some * (1 - near), on); }
    const own = spans[on];
    spread(own, arcs, at, x - wide, x + wide);
    if (!stands) own.hi.fill(1e9, own.from, own.to + 1);
    if (near > 0.02 && on < DEEP - 1) for (let i = more.length - 1; i >= 0; i--) { const o = more[i]; const [a, b] = put(o.x, o.y); lay({ n: o.n, x: a, y: b, u: u * o.r, up, down, line: line * 0.74 * near }, on + 1); }
    const { lo, hi } = own;
    for (let k = own.from; k <= own.to; k++) {
      let a = lo[k];
      let b = hi[k];
      for (let i = 0; i < on; i++) { const s = spans[i]; if (k < s.from || k > s.to) b = -1e9; else { if (s.lo[k] > a) a = s.lo[k]; if (s.hi[k] < b) b = s.hi[k]; } }
      a += 0.6;
      const low = floor[k];
      if (b <= a || a >= low || b < 0) continue;
      if (b + 1 >= low) floor[k] = a;
      else by.fill(now, k * rows + Math.max(0, Math.ceil(a)), k * rows + Math.floor(b));
    }
    if (on) return;
    [box[0], box[1], box[2], box[3]] = [Math.min(box[0], x - wide), Math.min(box[1], y - high), Math.max(box[2], x + wide), Math.max(box[3], y + deep)];
    if (!bare) body += `M${spell(at[0][0])} ${spell(at[0][1])}${arcs.map((a, i) => { const q = at[(i + 1) % at.length]; return `A${spell(a.r)} ${spell(a.r)} 0 0 1 ${spell(q[0])} ${spell(q[1])}`; }).join('')}Z`;
  };
  for (const o of all) lay(o, 0);
  pen.path(body, ink, solid, box);
  const seen = all.length > 1 ? [x0, y0, x1, y1] : box;
  lines.forEach((d, k) => pen.path(d, 'detail', k / SHADES, seen));
};

/* ── A way through ─────────────────────────────────────────────────────── */

/** A gap in a cloud, on the plane of `a` and `b`: `r` metres to its edge, and lumps all round that stand into it. */
export type Gap = { o: P3; a: P3; b: P3; r: number; seed: number; lumps?: number; /** So much longer along `a`. */ long?: number };
/** Where the line from `a` to `b` crosses the one from `c` to `d`: how far along each of them. */
const cross = (a: P2, b: P2, c: P2, d: P2): P2 | null => {
  const [rx, ry, sx, sy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
  const m = rx * sy - ry * sx;
  if (Math.abs(m) < 1e-12) return null;
  const [t, u] = [((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / m, ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / m];
  return t < 0 || t > 1 || u < 0 || u > 1 ? null : [t, u];
};
/** Steps in half a lump, to find where two of them meet. */
const FINE = 24;
const EDGES = new Map<string, P2[]>();
/** The edge of a gap one metre wide, `jots` steps to a lump. Two lumps meet where they run into each other, and nothing of either is seen past that. */
const edged = (seed: number, lumps: number, jots: number): P2[] => {
  const key = `${seed} ${lumps} ${jots}`;
  const had = EDGES.get(key);
  if (had) return had;
  const corners = Array.from({ length: lumps }, (_, i): P2 => {
    // Large ones and small ones, side by side.
    const q = ((i + (hash(seed * 7.1 + i * 1.3) - 0.5) * 0.62) / lumps) * 2 * Math.PI;
    const e = 1.06 + 0.05 * Math.sin(q * 3 + seed) + 0.05 * (hash(seed * 3.3 + i * 1.7) - 0.5);
    return [e * Math.cos(q), e * Math.sin(q)];
  });
  const on = corners.map((p, i) => {
    const q = corners[(i + 1) % lumps];
    const [mx, my, cx, cy] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (q[0] - p[0]) / 2, (q[1] - p[1]) / 2];
    const m = (Math.hypot(cx, cy) * lerp(1, 1.24, hash(seed * 5.9 + i * 2.3))) / (Math.hypot(mx, my) || 1);
    return (f: number): P2 => [mx - cx * Math.cos(f) - mx * m * Math.sin(f), my - cy * Math.cos(f) - my * m * Math.sin(f)];
  });
  const f = (k: number) => (k / FINE) * (Math.PI / 2);
  /** How far round each of them goes, and from where on the next. */
  const meet = on.map((one, i): P2 => {
    const next = on[(i + 1) % lumps];
    for (let k = FINE; k < FINE * 2; k++) for (let l = FINE; l > 0; l--) { const x = cross(one(f(k)), one(f(k + 1)), next(f(l - 1)), next(f(l))); if (x && k + l < FINE * 2) return [f(k + x[0]), f(l - 1 + x[1])]; }
    return [Math.PI, 0];
  });
  const edge = on.flatMap((one, i) => { const [from, to] = [meet[(i + lumps - 1) % lumps][1], meet[i][0]]; return Array.from({ length: jots }, (_, k) => one(lerp(from, to, k / jots))); });
  EDGES.set(key, edge);
  return edge;
};
/** A round line through points on the screen and back to the first, two steps to a bend. */
const bends = (p: P2[]) => {
  let d = `M${spell(p[0][0])} ${spell(p[0][1])}`;
  for (let i = 0; i < p.length; i += 2) { const [a, m, b] = [p[i], p[i + 1], p[(i + 2) % p.length]]; d += `Q${spell(2 * m[0] - (a[0] + b[0]) / 2)} ${spell(2 * m[1] - (a[1] + b[1]) / 2)} ${spell(b[0])} ${spell(b[1])}`; }
  return `${d}Z`;
};
const boxOf = (p: P2[], more = 0): number[] => {
  const box = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of p) { if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y; }
  return [box[0] - more, box[1] - more, box[2] + more, box[3] + more];
};
/** Round by the clock, or against it: one inside the other the other way round is a hole. */
const wound = (pts: P2[], by: 1 | -1) => {
  let area = 0;
  for (let i = 0; i < pts.length; i++) { const [p, q] = [pts[i], pts[(i + 1) % pts.length]]; area += p[0] * q[1] - q[0] * p[1]; }
  return poly(area * by > 0 ? pts : [...pts].reverse());
};
export type Way = { /** A hole in whatever it is written after, if that goes round by the clock; and the part of the screen it is in. */ hole: string; box: number[]; /** Its edge, to go over that. */ draw: (line: number) => void };
export const gapIn = (c: Ctx, g: Gap): Way => {
  const { pen, v, w, h } = c;
  if (g.r < 0.4) return { hole: '', box: [1e9, 1e9, -1e9, -1e9], draw: () => {} };
  const mid = v.turn(g.o);
  const wide = mid[2] < v.near ? g.r * v.flat(mid)[2] : 1e4;
  const pt = ([x, y]: P2): P3 => [0, 1, 2].map((i) => g.o[i] + (g.a[i] * x * (g.long ?? 1) + g.b[i] * y) * g.r) as P3;
  // Which way round it goes is a matter of the side it is seen from. Not of what is left of it on the screen: right by the camera a crease of its edge is larger than all the rest.
  const [a, b, e] = [g.a, g.b, [0, 1, 2].map((i) => v.eye[i] - g.o[i])];
  const front = (a[1] * b[2] - a[2] * b[1]) * e[0] + (a[2] * b[0] - a[0] * b[2]) * e[1] + (a[0] * b[1] - a[1] * b[0]) * e[2] > 0;
  const round = (p: P2[]) => (front ? p : [p[0], ...p.slice(1).reverse()]);
  const all: P2[] = [];
  for (const p of edged(g.seed, g.lumps ?? 19, wide > 420 ? 6 : 4)) {
    const t = v.turn(pt(p));
    const [x, y] = t[2] > v.near ? [1e9, 0] : v.flat(t);
    if (Math.abs(x) > w * 4 || Math.abs(y) > h * 4) {
      // Going by the camera: in small steps, less what is behind it.
      const rim = edged(g.seed, g.lumps ?? 19, 22).map(pt);
      const pts = clipped(v, rim);
      return { hole: poly(round(pts)), box: boxOf(pts), draw: (line) => pen.path(trace(v, rim, true), 'detail', line) };
    }
    all.push([x, y]);
  }
  const [d, box] = [bends(round(all)), boxOf(all, wide * 0.06)];
  return { hole: d, box, draw: (line) => pen.path(d, 'detail', line, box) };
};
/** What is on the screen of a shape without dents, and a little past it: close by the camera it would be a hundred thousand pixels wide. */
const cut = (pts: P2[], w: number, h: number): P2[] => {
  for (const [axis, at, side] of [[0, -200, 1], [0, w + 200, -1], [1, -200, 1], [1, h + 200, -1]] as const) {
    const kept: P2[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const [a, b] = [(p[axis] - at) * side, (q[axis] - at) * side];
      if (a >= 0) kept.push(p);
      if (a >= 0 !== b >= 0) { const t = a / (a - b); const x: P2 = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; x[axis] = at; kept.push(x); }
    });
    pts = kept;
  }
  return pts;
};
/** The whole screen, or the part of it inside these corners, less the gap. */
export const around = (pts: P2[], hole: string) => wound(pts, 1) + hole;
/** A wall of cloud with a way through it, as far as `out` metres to every side; none once you are past it. */
export const bank = (c: Ctx, g: Gap, o: { out: number; line: number; ink?: Ink }): Item[] => {
  const { pen, v, w, h } = c;
  const depth = v.turn(g.o)[2];
  if (depth > v.near - 0.5) return [];
  return [{ depth, draw: () => {
    const far = cut(clipped(v, Array.from({ length: 24 }, (_, i): P3 => { const q = (i / 24) * 2 * Math.PI; return [0, 1, 2].map((k) => g.o[k] + (g.a[k] * Math.cos(q) + g.b[k] * Math.sin(q)) * o.out) as P3; })), w, h);
    if (far.length < 3) return;
    const way = gapIn(c, g);
    pen.path(around(far, way.hole), o.ink ?? 'glass', 1, boxOf(far));
    way.draw(o.line);
  } }];
};
