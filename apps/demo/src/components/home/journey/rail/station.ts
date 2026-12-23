/**
 * What stands along the line for the people who use it: name boards, platforms
 * with a roof on iron columns, benches, lamps, signals and buffers. Things are
 * in metres on the ground at the origin, along +x with the line; platforms and
 * whoever is on them follow the track.
 */

import { fit, once, page } from '../aloft';
import { box, hash, lines, pane, quad, thin, turned, wire } from '../built';
import { cluster } from '../city';
import type { Ctx } from '../film';
import { strides, type Item } from '../land';
import { card, say } from '../posters';
import { PLAIN, small, thing } from '../props';
import { disc, drawModel, model, type Brush, type Model, type Pose, type Solid } from '../solid';
import { clamp, DEG, face, lerp, trace, type P3 } from '../stage';
import { WALKERS } from '../street';
import { RAIL } from './seat';
import { nearest } from './track';

/** A thing of many small parts, drawn in a few strokes for as long as nobody is near. */
const few = (make: () => Solid[], long: number, tall: number) => model(() => cluster(make(), { loose: 58 }), long, tall);
/** How high a platform is, and how far its edge is from the middle of the track. */
export const [DECK, LIP] = [RAIL + 0.84, 1.92];

/* ── Name boards ───────────────────────────────────────────────────────── */

/**
 * The board with a station's name, as every station here has one at either end
 * of its platforms: a slab on two posts with caps on them, a plate over it, and
 * under it how high over the sea you are.
 */
export const nameBoard = once((shape) => {
  const { wide, high } = fit(15, shape, 9);
  const [x0, x1, y0] = [-wide / 2, wide / 2, 2.6];
  const s = { x: 0, y: y0 + high / 2, z: 0.24, wide, high };
  const top = y0 + high;
  return {
    face: s,
    model: model(() => [
      ...[x0 + wide * 0.13, x1 - wide * 0.13].flatMap((x) => [
        ...box(x - 0.8, x + 0.8, 0, 0.34, -1.1, 0.4, { tone: 'end' }),
        ...box(x - 0.3, x + 0.3, 0.34, top + 1.6, -0.64, -0.02, { walls: (at, h) => lines(at, -h, h, 0.34, top + 1.6, 10) }),
        ...box(x - 0.42, x + 0.42, top + 1.6, top + 1.8, -0.76, 0.1),
      ]),
      ...box(x0 - 0.34, x1 + 0.34, y0 - 0.34, top + 0.34, 0, 0.2, { back: lines((u, y) => [-u, y, 0], x0, x1, y0, top, 5) }),
      ...box(x0, x1, y0, top, 0.2, 0.24, { more: page(s, card(s, 'Linework', 'six ways to use it')) }),
      ...box(-wide * 0.2, wide * 0.2, top + 0.56, top + 1.44, -0.46, -0.2, { more: (b) => say(b, 'NEXT STATION', [0, top + 1.0, -0.19], 0.52) }),
      ...box(-1.9, 1.9, y0 - 1.1, y0 - 0.46, 0.02, 0.14, { more: (b) => say(b, 'MEAN SEA LEVEL 4 M', [0, y0 - 0.78, 0.15], 0.3, 'mono') }),
    ], wide, top + 1.8),
  };
});

/* ── Platforms ─────────────────────────────────────────────────────────── */

export type Deck = { from: number; until: number; /** The edge by the track, metres right of the middle of the road, and how far it goes on from there. */ z: number; deep: number; high?: number; /** Its ends go down to the ground. */ ramp?: number; y?: number };
/** A platform: along the track however that bends, with a line people stay behind. */
export function platform(c: Ctx, o: Deck): Item {
  const { pen, v, road, s } = c;
  const { z, deep, high = DECK, ramp = 9, y = 0 } = o;
  const way = Math.sign(deep);
  const [a, b] = [Math.max(o.from, s - 300), Math.min(o.until, s + 380)];
  const mid = clamp(nearest(road, v.eye, s), a, b);
  const at = (d: number) => y + high * Math.min(1, (d - o.from) / ramp, (o.until - d) / ramp);
  const p = (d: number, off: number, h = at(d)) => road.side(d, z + off * way, h);
  return {
    depth: v.turn(p(mid, 0.4, high))[2], p: p(mid, 0.4, high / 2),
    draw: () => {
      if (b - a < 1) return;
      const wide = Math.abs(deep);
      const run = strides(road, a, b, mid);
      for (const e of [ramp, o.until - o.from - ramp]) { const d = o.from + e; if (d > a && d < b) run.splice(run.findIndex((x) => x > d), 0, d); }
      const strip = (za: number, ha: (d: number) => number, zb: number, hb: (d: number) => number) => face(v, [...run.map((d) => p(d, za, ha(d))), ...run.map((d) => p(d, zb, hb(d))).reverse()]);
      const zero = () => y;
      // The wall you see is the one on your side of it.
      const eye = nearZ(c, mid);
      const front = (eye - z) * way < 0;
      const beyond = (eye - z) * way > wide;
      if (front) pen.path(strip(0, zero, 0, at), 'side');
      if (beyond) pen.path(strip(wide, zero, wide, at), 'side');
      if (v.eye[1] > high + y) pen.path(strip(0, at, wide, at), 'end');
      const along = (off: number, h = at) => trace(v, run.map((d) => p(d, off, h(d))));
      pen.path(along(0) + along(wide), 'line');
      if (v.eye[1] > high + y) pen.path(along(0.62) + along(0.86), 'detail', 0.8);
      pen.path(along(0, (d) => at(d) - 0.16) + (front ? along(0, zero) : beyond ? along(wide, zero) : ''), 'thin');
      let joints = '';
      for (let k = Math.ceil(Math.max(a, mid - 46) / 3); k * 3 < Math.min(b, mid + 46); k++) joints += trace(v, [p(k * 3, 0), p(k * 3, wide)]) + (front ? trace(v, [p(k * 3, 0), p(k * 3, 0, y)]) : '');
      pen.path(joints, 'thin', 0.55);
    },
  };
}
/** How far right of the middle of the road the camera is, by where it is nearest to it. */
export const nearZ = (c: Ctx, d = nearest(c.road, c.v.eye, c.s)) => { const { p, h } = c.road.at(d); return -(c.v.eye[0] - p[0]) * Math.sin(h * DEG) + (c.v.eye[2] - p[2]) * Math.cos(h * DEG); };

/** A roof over a platform, `long` metres of it with a column every eight: two slopes that fall to a gutter down the middle, and a fretted board along its edge. */
export const canopy = (long: number, deep: number, high = 4.6): Model => model(() => {
  const n = Math.max(1, Math.round(long / 8));
  const [x0, x1, h] = [-long / 2, long / 2, deep / 2];
  const xs = Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * long) / n);
  const fret = (z: number): P3[][] => Array.from({ length: Math.round(long / 0.8) }, (_, i): P3[] => { const x = x0 + (i + 0.5) * 0.8; return [[x - 0.34, high + 0.55, z], [x - 0.34, high + 0.28, z], [x, high + 0.12, z], [x + 0.34, high + 0.28, z], [x + 0.34, high + 0.55, z]]; });
  return [
    ...xs.flatMap((x) => cluster([
      ...turned(x, 0, [[0.26, 0], [0.26, 0.5], [0.12, 0.62], [0.1, high - 0.6], [0.2, high - 0.45], [0.2, high - 0.3]], { n: 8, rings: [1, 2, 4], tone: 'side' }),
      ...wire(x - 0.02, x + 0.02, high - 1.3, high + 0.6, -h, h, [['detail', [1, -1].flatMap((s): P3[][] => [[[x, high - 1.2, 0], [x, high - 0.55, s * h * 0.28], [x, high + 0.1, s * h * 0.66]], [[x, high - 0.1, 0], [x, high + 0.42, s * h]]])], ['thin', [1, -1].map((s): P3[] => Array.from({ length: 9 }, (_, i): P3 => { const a = i * 45 * DEG; return [x, high - 0.42 + 0.17 * Math.sin(a), s * h * 0.17 + 0.17 * Math.cos(a)]; }))]]),
    ], { loose: 58 })),
    // Its two slopes, as thick as a hand.
    ...[1, -1].flatMap((s) => slope(x0, x1, s, h, high)),
    ...[h, -h].flatMap((z) => wire(x0, x1, high + 0.1, high + 0.56, z - 0.01, z + 0.01, [['thin', fret(z)]], 14)),
  ];
}, long, high + 0.8);
const slope = (x0: number, x1: number, s: number, h: number, high: number): Solid[] => {
  const n = Math.round((x1 - x0) / 2.4);
  const [low, up] = [high - 0.02, high + 0.62];
  const at = (x: number, q: number, t = 0): P3 => [x, lerp(low, up, q) + t, s * h * q];
  const inside: P3 = [(x0 + x1) / 2, (low + up) / 2 + 0.05, (s * h) / 2];
  const make = (pts: P3[], tone: 'top' | 'end' | 'side', marks: P3[][] = []) => { const f = facetOf(pts, inside); f.tone = tone; f.strokes.push(...marks.map((m) => ({ pts: m, ink: 'thin' as const }))); return f; };
  const ribs = (t: number) => Array.from({ length: n - 1 }, (_, i): P3[] => { const x = lerp(x0, x1, (i + 1) / n); return [at(x, 0, t), at(x, 1, t)]; });
  return [{ faces: [
    make([at(x0, 0, 0.1), at(x1, 0, 0.1), at(x1, 1, 0.1), at(x0, 1, 0.1)], 'top', ribs(0.1)), make([at(x0, 0), at(x1, 0), at(x1, 1), at(x0, 1)], 'end', ribs(0)),
    make([at(x0, 1), at(x1, 1), at(x1, 1, 0.1), at(x0, 1, 0.1)], 'side'), make([at(x0, 0), at(x0, 1), at(x0, 1, 0.1), at(x0, 0, 0.1)], 'side'), make([at(x1, 0), at(x1, 1), at(x1, 1, 0.1), at(x1, 0, 0.1)], 'side'),
  ] }];
};
const facetOf = (pts: P3[], inside: P3) => {
  const plane = (q: P3[]) => { const [a, b, c] = q; const [u, w] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]]; const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; const m = n.map((x) => x / l) as P3; return { n: m, d: m[0] * a[0] + m[1] * a[1] + m[2] * a[2] }; };
  let q = pts;
  let f = plane(q);
  if (f.n[0] * inside[0] + f.n[1] * inside[1] + f.n[2] * inside[2] > f.d) { q = [...pts].reverse(); f = plane(q); }
  return { ...f, pts: q, tone: 'side' as 'top' | 'end' | 'side', strokes: [{ pts: [...q, q[0]], ink: 'line' as 'line' | 'thin' }], fills: [] } as Solid['faces'][number];
};

/* ── On them ───────────────────────────────────────────────────────────── */

/** A bench of slats on two iron ends, to sit on facing +z. */
export const BENCH = few(() => [
  ...[-0.85, 0.85].flatMap((x) => box(x - 0.05, x + 0.05, 0, 0.86, -0.3, 0.26, { ghost: true, more: ({ pen, v, w, opacity }) => pen.path(trace(v, ([[x, 0, 0.22], [x, 0.42, 0.2], [x, 0.42, -0.16], [x, 0.86, -0.3]] as P3[]).map(w.pt)) + trace(v, ([[x, 0, -0.26], [x, 0.42, -0.16]] as P3[]).map(w.pt)), 'line', opacity) })),
  ...box(-1, 1, 0.42, 0.47, -0.16, 0.26, { top: lines((u, y) => [u, 0.47, y], -1, 1, -0.16, 0.26, 4) }),
  ...box(-1, 1, 0.55, 0.88, -0.29, -0.24, { front: lines((u, y) => [u, y, -0.24], -1, 1, 0.55, 0.88, 3) }),
], 2, 0.9);
/** A round plinth of brick with a seat along it: there is always a tree in the middle of one. */
export const PLINTH = model(() => turned(0, 0, [[1.7, 0], [1.7, 0.5], [1.85, 0.5], [1.85, 0.62], [1.2, 0.62]], { n: 18, rings: [1, 2, 3, 4], on: (at, h, i) => [...lines(at, -h, h, 0, 0.5, 4), thin(at(i % 2 ? 0 : h * 0.6, 0.13), at(i % 2 ? 0 : h * 0.6, 0.25))] }), 3.7, 0.62);
/** A lamp with two arms, and a station clock on some. */
const lampOn = (hour: boolean) => few(() => [
  ...turned(0, 0, [[0.2, 0], [0.2, 0.4], [0.09, 0.55], [0.06, 4.1], [0.1, 4.16], [0.1, 4.3]], { n: 8, rings: [1, 2, 4] }),
  ...wire(-0.02, 0.02, 3.3, 4.8, -1.1, 1.1, [['detail', [1, -1].map((s): P3[] => [[0, 4.2, 0], [0, 4.55, s * 0.4], [0, 4.5, s * 0.85]])]]),
  ...[1, -1].flatMap((s) => box(-0.16, 0.16, 4.3, 4.44, s * 0.85 - 0.2, s * 0.85 + 0.2, { under: [{ pts: quad((u, y) => [y, 4.3, s * 0.85 + u], -0.2, 0.2, -0.16, 0.16), fill: 'lit' }] })),
  ...(hour ? box(-0.09, 0.09, 2.5, 3.36, 0.1, 0.96, { ghost: true, more: dialled }) : []),
], 1, 4.8);
/** A small round clock on an arm, read from both ends of the platform. */
const dialled = ({ pen, v, w, opacity, k, eye }: Brush) => {
  const [y, z, r] = [2.93, 0.53, 0.42];
  const x = eye[0] > 0 ? 0.09 : -0.09;
  const at = (a: number, q: number): P3 => w.pt([x, y + Math.cos(a * DEG) * r * q, z + Math.sin(a * DEG) * r * q * Math.sign(-x)]);
  const ring = Array.from({ length: 16 }, (_, i) => at(i * 22.5, 1));
  pen.path(face(v, ring), 'page', opacity);
  pen.path(trace(v, ring, true), 'line', opacity);
  if (k < 16) return;
  pen.path([0, 90, 180, 270].map((a) => trace(v, [at(a, 0.78), at(a, 0.95)])).join('') + trace(v, [at(0, 0), at(304, 0.5)]) + trace(v, [at(0, 0), at(48, 0.76)]), 'detail', opacity);
};
export const [LAMP, LAMP_CLOCK] = [lampOn(false), lampOn(true)];

/** Whoever waits there: they stand about, most of them facing the line. */
export const waiting = (c: Ctx, o: { from: number; until: number; z: number; deep: number; every?: number; seed?: number; y?: number; far?: number; clear?: [number, number][]; /** Smaller than so many pixels to the metre they are only outlines. */ under?: number }): Item[] => {
  const { road, s, v, pen } = c;
  const { every = 2.6, seed = 1, y = DECK, far = 90, under = 13 } = o;
  const mid = nearest(road, v.eye, s);
  const out: Item[] = [];
  for (let k = Math.ceil(Math.max(o.from, mid - far) / every); k * every < Math.min(o.until, mid + far); k++) {
    const h = hash(k * 7.7 + seed * 31);
    if (h > 0.72) continue;
    const d = k * every + hash(k + seed) * every;
    if (o.clear?.some(([a, b]) => d > a && d < b)) continue;
    const at = road.side(d, o.z + o.deep * hash(k * 3.3 + seed), y);
    const m = WALKERS[Math.floor(hash(k * 5.1 + seed) * WALKERS.length)];
    const pose: Pose = { at, heading: road.at(d).h + (o.deep > 0 ? -90 : 90) + (hash(k * 9.1 + seed) - 0.5) * 170 };
    out.push({ depth: v.turn(at)[2], p: at, draw: () => drawModel(pen, v, (small(c, at, under) && PLAIN.get(m)) || m, pose) });
  }
  return out;
};

/* ── Signals ───────────────────────────────────────────────────────────── */

/** A colour light on its post, to be read by whoever comes along +x: `clear`, or at danger, when its lowest lamp is red. */
const light = (go: boolean) => few(() => {
  const lamps = ({ pen, v, w, opacity, eye }: Brush) => {
    if (eye[0] > -0.26) return;
    [5.92, 5.6, 5.28, 4.62].forEach((y, i) => {
      const round = face(v, disc(-0.26, y, 0, 0.14, 'x', 12).map(w.pt));
      pen.path(round, i === 3 && !go ? 'red-fill' : i === 1 && go ? 'lit' : 'glass', opacity);
      pen.path(round, 'detail', opacity);
    });
  };
  return [
    ...box(-0.4, 0.4, 0, 0.5, -0.4, 0.4, { tone: 'end' }),
    ...turned(0, 0, [[0.09, 0.5], [0.09, 5.2]], { n: 6 }),
    ...box(-0.24, 0.1, 4.3, 6.2, -0.34, 0.34, { more: lamps }),
    ...wire(0.1, 0.62, 0.5, 5.4, -0.22, 0.22, [['detail', [[[0.6, 0.5, -0.2], [0.2, 5.2, -0.2]], [[0.6, 0.5, 0.2], [0.2, 5.2, 0.2]]]], ['thin', Array.from({ length: 12 }, (_, i): P3[] => { const [y, x] = [0.9 + i * 0.36, lerp(0.57, 0.24, i / 12)]; return [[x, y, -0.2], [x, y, 0.2]]; })]], 8),
    ...box(-0.05, 0.05, 2.1, 2.62, -0.24, 0.24, { left: [pane((u, y) => [-0.05, y, u], -0.17, 0.17, 2.18, 2.54, 'end', 'thin')] }),
  ];
}, 1, 6.2);
export const [CLEAR, DANGER] = [light(true), light(false)];
/** Signals beside the line, at danger until you are near and red again once you are past. */
export const signals = (c: Ctx, at: number[], z = -3.1): Item[] => at.map((d) => thing(c, c.s > d - 150 && c.s < d + 8 ? CLEAR : DANGER, d, z));

/** Where a track ends: two sleepers on a frame of old rails, with a red lamp between. */
export const BUFFERS = few(() => [
  ...[-0.838, 0.838].flatMap((z) => wire(0, 2.4, 0.4, 2, z - 0.05, z + 0.05, [['line', [[[0, 0.5, z], [0, 1.84, z]], [[0, 1.7, z], [2.3, 0.6, z]], [[0, 1.1, z], [1.1, 1.16, z]]]]], 3)),
  ...box(-0.28, 0, 1.3, 1.86, -1.5, 1.5, { walls: (_, h, n) => (n === 3 ? lines((u, y) => [-0.28, y, u], -h, h, 1.3, 1.86, 2) : []) }),
  ...[-0.95, 0.95].flatMap((z) => turnedX(z)),
  ...box(-0.3, -0.05, 1.9, 2.24, -0.16, 0.16, { more: ({ pen, v, w, opacity, eye }) => { if (eye[0] < -0.31) pen.path(face(v, disc(-0.31, 2.07, 0, 0.11, 'x', 12).map(w.pt)), 'red-fill', opacity); } }),
], 2.6, 2.3);
function turnedX(z: number): Solid[] { return box(-0.62, -0.28, 1.4, 1.76, z - 0.2, z + 0.2, { left: [thin(...disc(-0.62, 1.58, z, 0.14, 'x', 10))] }); }
