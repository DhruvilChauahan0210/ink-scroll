/* ── 3. Over the sea on a low bridge, through the span that lifts, to a sail ── */

import { fit, once, page } from '../aloft';
import { beam, box, clock, type Face, facet, hash, lines, pane, prism, thin, turned, uprights, wire } from '../built';
import type { Ctx, Scene } from '../film';
import { bearing, drawBirds, drawClouds, drawSun, type Item, makeRoad, strides } from '../land';
import { card, type Sheet } from '../posters';
import { dialOf, paint, PLAIN, plants, poseOf, sight, small, stand, type Stand, surfaceOf, thing } from '../props';
import { drawModel, model, placed, type Model, type Pose, type Solid, steps } from '../solid';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { WALKERS } from '../street';
import { WHEEL } from './goods';
import { shade } from './haul';
import { nearZ, signals } from './station';
import { ahead, drawTrack, nearest, overhead, SPAN } from './track';

/** How far down the water is from the ground the line comes on, and where that ground ends. */
export const LOW = -5.4;
const SHORE = 92;
/** From pier to pier; and the span that lifts, from its one tower to the other. */
const BAY = 12;
const [A, B] = [6 * SPAN, 7 * SPAN];
/** Where the bridge comes to land again. */
const OVER = 860;
/** Where the sun is, in degrees round from the way the line goes. */
const SUN = -66;

/* ── Water ─────────────────────────────────────────────────────────────── */

/** The sea, as far as there is anything to see: its waves stay where they are and only rise and fall; and the light of a low sun lies over it to you. */
export const drawSea = (c: Ctx, y: number, sun?: number) => {
  const { pen, v, w, h, t } = c;
  const [ex, ey, ez] = v.eye;
  const a = bearing(v) * DEG;
  const out = v.turn([ex + 4e4 * Math.cos(a), y, ez + 4e4 * Math.sin(a)]);
  const top = out[2] > v.near ? 0 : clamp(v.flat(out)[1], 0, h);
  if (top >= h || ey < y) return;
  pen.path(`M0 ${top.toFixed(1)}H${w}V${h}H0Z`, 'ridge-1');
  pen.path(`M0 ${top.toFixed(1)}H${w}`, 'detail', 0.55);
  const fine = 1 + pen.lite * 0.3;
  for (const [cell, from, to, long, ink] of [[7.5 * fine, 0, 58, 2.5, 0.75], [19 * fine, 46, 205, 6.4, 0.7], [56 * fine, 165, 900, 19, 0.6]] as const) {
    let d = '';
    const [i0, j0, n] = [Math.round(ex / cell), Math.round(ez / cell), Math.ceil(to / cell)];
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
      const k = i * 31 + j * 57;
      const [x, z] = [(i + hash(k)) * cell, (j + hash(k + 11)) * cell];
      const off = Math.hypot(x - ex, z - ez);
      if (off < from || off > to) continue;
      const p = v.turn([x, y, z]);
      if (p[2] > v.near) continue;
      const [sx, sy] = v.flat(p);
      if (sx < -60 || sx > w + 60 || sy > h + 30) continue;
      // Where one size gives way to the next they grow and go, so that none is there all at once.
      const swell = 0.62 + 0.38 * Math.sin(t * 0.9 + k * 1.7);
      const r = long * 0.5 * swell * (from ? part(off, from, from * 1.3) : 1) * (1 - part(off, to * 0.78, to)) * lerp(0.6, 1.3, hash(k + 5));
      if (r < 0.12) continue;
      const q = 1.02 + (hash(k + 7) - 0.5) * 0.5;
      const [cx, cz] = [Math.sin(q) * r, Math.cos(q) * r];
      // One that comes at you end on is no peak.
      const up = r * 0.15 * Math.abs(Math.sin(q) * Math.cos(v.shot.yaw * DEG) + Math.cos(q) * Math.sin(v.shot.yaw * DEG));
      d += trace(v, [[x - cx, y, z - cz], [x - cx * 0.45, y + up, z - cz * 0.45], [x + cx * 0.2, y + up * 0.8, z + cz * 0.2], [x + cx, y, z + cz]]);
    }
    pen.path(d, 'thin', ink);
  }
  if (sun === undefined) return;
  const [cs, sn] = [Math.cos(sun * DEG), Math.sin(sun * DEG)];
  let d = '';
  for (let i = 0; i < 74; i++) {
    const R = 14 * 1.078 ** i;
    const [r, q] = [hash(i * 3 + 1), hash(i * 5 + 2) - 0.5];
    const long = R * lerp(0.008, 0.034, r) * (0.55 + 0.45 * Math.sin(t * (1.2 + r) + i * 2.3));
    const off = R * 0.13 * q;
    const at = (o: number): P3 => [ex + R * cs - sn * (off + o), y + 0.02, ez + R * sn + cs * (off + o)];
    d += trace(v, [at(-long), at(long)]);
  }
  pen.path(d, 'line', 0.62);
};
/** Rings on the water round something that stands in it, or lies on it: `long` and `wide` are half of what it takes up. */
const rings = (c: Ctx, [x, y, z]: P3, long: number, wide: number, turn: number, n = 2) => {
  const [cs, sn] = [Math.cos(turn * DEG), Math.sin(turn * DEG)];
  let d = '';
  for (let i = 0; i < n; i++) {
    const q = 0.5 + i * 0.85 + 0.22 * Math.sin(c.t * 1.1 + x + i * 2);
    for (const [a, b] of [[14, 74], [104, 166], [196, 250], [286, 348]]) {
      const [f, g] = [a + 18 * hash(x + a + i), b - 16 * hash(z + b + i)];
      d += trace(c.v, steps(f, g, 5).map((o): P3 => { const [u, m] = [(long + q) * Math.cos(o * DEG), (wide + q) * Math.sin(o * DEG)]; return [x + u * cs - m * sn, y + 0.02, z + u * sn + m * cs]; }));
    }
  }
  return d;
};

/* ── The two shores ────────────────────────────────────────────────────── */

/** Where the land ends, so many metres beside the line: a cape, and the line goes out at its tip. */
const coast = (z: number) => SHORE - 0.36 * Math.max(0, Math.abs(z) - 16) + (9 * Math.sin(z / 31 + 1) + 5 * Math.sin(z / 13)) * part(Math.abs(z), 8, 40);
const beach = (z: number) => 12 + 4 * Math.sin(z / 23 + 2);
/** Half as wide as the wall the line leaves the land by: the ground on either side of that is a piece of its own. */
const WALL = 4.4;
const HALVES = [-1, 1].map((q) => {
  const across = [WALL, 10, 16, 23, 31, 40, 50, 62, 78, 98, 124, 160, 215, 300, 430, 620, 900].map((z) => z * q);
  return { q, rim: across.map((z): P3 => [coast(z), 0, z]), edge: across.map((z): P3 => [coast(z) + beach(z), LOW, z]) };
});
const drawShore = (c: Ctx, half: 0 | 1) => {
  const { pen, v, t } = c;
  const { q, rim: RIM, edge: EDGE } = HALVES[half];
  const up = v.eye[1] > 0.1;
  pen.path(face(v, [...RIM, ...[...EDGE].reverse()]), 'ground');
  // What the last wave left on the sand, and the next one coming.
  const foam = (o: number) => trace(v, EDGE.map(([x, y, z]): P3 => [x + o + 0.7 * Math.sin(z / 5 + o), y + 0.02, z]));
  pen.path(trace(v, EDGE), 'detail');
  pen.path(foam(1.6 + 0.8 * Math.sin(t * 0.7)) + foam(4.2 + 1.1 * Math.sin(t * 0.7 + 1.4)) + trace(v, RIM.map(([x, , z]): P3 => [x + beach(z) * 0.6, LOW * 0.6, z])), 'thin', 0.8);
  if (up) pen.path(face(v, [...RIM, [-1800, 0, 900 * q], [-1800, 0, WALL * q]]), 'earth');
  pen.path(trace(v, RIM), 'detail', 0.7);
};
/** A fisher's hut: walls of mud, and a roof of palm leaves down over them. */
const HUT = model(() => [
  ...box(-2.6, 2.6, 0, 2, -1.7, 1.7, { walls: (at, h, n) => (n === 0 ? [pane(at, -0.5, 0.45, 0, 1.75), pane(at, 1.2, 1.9, 0.9, 1.5)] : []), tone: 'end' }),
  ...prism([[-3.3, -2.5], [3.3, -2.5], [3.3, 2.5], [-3.3, 2.5]], 1.75, 3.9, { to: [[-2.3, -0.06], [2.3, -0.06], [2.3, 0.06], [-2.3, 0.06]], on: (at, h) => uprights((u, y) => { const [p, q] = [at(u, 1.75), (y - 1.75) / 2.15]; return [p[0] * lerp(1, 0.7, q), y, p[2] * (1 - q * 0.976)]; }, -h, h, 1.75, 3.9, Math.round(h * 4)) }),
], 6.6, 3.9);
/** Nets hung up to dry between poles. */
const DRYING = model(() => {
  const n = 5;
  const x = (i: number) => -5 + (10 * i) / n;
  const at = (i: number, u: number, q: number): P3 => [lerp(x(i), x(i + 1), u), lerp(2.2 - 2.2 * u * (1 - u), 0.35 + 0.15 * Math.sin(i + u * 6), q), 0.16 * Math.sin(i * 2 + u * 5)];
  const each = Array.from({ length: n }, (_, i) => i);
  return wire(-5, 5, 0, 2.5, -0.2, 0.2, [
    ['detail', [...Array.from({ length: n + 1 }, (_, i): P3[] => [[x(i), 0, 0], [x(i) + 0.05, 2.45, 0]]), ...each.map((i) => steps(0, 1, 6).map((u) => at(i, u, 0)))]],
    ['thin', each.flatMap((i): P3[][] => [...steps(0, 1, 7).map((u) => [at(i, u, 0), at(i, u, 0.5), at(i, u, 1)]), ...[0.33, 0.66, 1].map((q) => steps(0, 1, 5).map((u) => at(i, u, q)))])],
  ], 4);
}, 10, 2.5);
/** The island on the other side: palms, and the tower of its temple over them. */
const GOPURAM = model(() => {
  const n = 8;
  const at = (i: number) => { const q = i / n; return [lerp(12.5, 5.6, q ** 0.86), lerp(8.4, 3.2, q ** 0.86), 8 + 30 * q ** 0.94]; };
  const tiers = Array.from({ length: n }, (_, i): Solid[] => {
    const [[a, b, y0], [a1, b1, y1]] = [at(i), at(i + 1)];
    const plan = (x: number, z: number): P2[] => [[-x, -z], [x, -z], [x, z], [-x, z]];
    return prism(plan(a, b), y0, y1 - 0.4, { to: plan(a1 + 0.5, b1 + 0.4), on: (o, h) => [pane(o, -h * 0.14, h * 0.14, y0 + 0.4, y1 - 1, 'glass', 'thin'), ...[0.4, 0.66, 0.88].flatMap((u) => [-1, 1].map((q) => thin(o(q * h * u, y0 + 0.2), o(q * h * (u - 0.03), y1 - 0.6))))] });
  }).flat();
  return [
    ...box(-13.5, 13.5, 0, 8, -9, 9, { walls: (o, h, i) => [...(i % 2 ? [] : [pane(o, -2.4, 2.4, 0, 6, 'glass')]), ...uprights(o, -h, h, 0.8, 7.2, 9)] }),
    { faces: tiers.flatMap((s) => s.faces) },
    ...prism([[-6.2, -2.6], [6.2, -2.6], [6.2, 2.6], [-6.2, 2.6]], 38, 41.4, { to: [[-5.4, -0.9], [5.4, -0.9], [5.4, 0.9], [-5.4, 0.9]] }),
    ...wire(-5, 5, 41.4, 43.4, -0.05, 0.05, [['line', steps(-4.6, 4.6, 6).map((x): P3[] => [[x, 41.4, 0], [x, 43.2, 0]])]], 0.6),
  ];
}, 27, 43);
const ISLAND = (() => {
  const [front, tops]: P3[][] = [[], []];
  for (let k = -64; k <= 64; k++) {
    const z = k * 9;
    const x = OVER + 26 + Math.abs(z) * 0.32 + 10 * Math.sin(z / 40);
    front.push([x, LOW, z]);
    const open = (Math.abs(z) < 12 ? 0 : 1) * (1 - part(Math.abs(k), 40, 64));
    const r = (i: number) => hash(k * 7 + i);
    const low = LOW + 2 * (1 - part(Math.abs(k), 52, 64));
    tops.push([x + 5, low + open * (3 + 7 * r(1)), z - 2], [x + 5, low + open * (6 + 9 * r(2)), z + 1.5], [x + 5, low + open * (4 + 8 * r(3)), z + 5]);
  }
  return { front, tops };
})();
const drawIsland = (c: Ctx) => {
  const { pen, v, road } = c;
  const { h } = road.at(OVER);
  const o = road.at(OVER).p;
  const [cs, sn] = [Math.cos(h * DEG), Math.sin(h * DEG)];
  const at = ([x, y, z]: P3): P3 => [o[0] + (x - OVER) * cs - z * sn, y, o[2] + (x - OVER) * sn + z * cs];
  drawModel(pen, v, GOPURAM, { at: at([OVER + 130, LOW + 2, -74]), heading: h + 90 });
  pen.path(face(v, [...ISLAND.tops.map(at), ...ISLAND.front.map(at).reverse()]), 'leaf-far');
};

/* ── The bridge ────────────────────────────────────────────────────────── */

/** How wide its deck is to the left and the right of the track: on the left there is a walkway; and how deep its girders are. */
const [LEFT, RIGHT, DEEP] = [-3.6, 2.1, -1.35];
/** A stretch of it: two girders with their ribs, and planks on them. `y` is how far up it is. */
export const deck = (c: Ctx, from: number, until: number, y = 0) => {
  const { pen, v, road, s } = c;
  const [a, b] = [Math.max(from, s - 420), Math.min(until, s + 900)];
  if (b - a < 1) return;
  const mid = clamp(nearest(road, v.eye, s), a, b);
  const run = strides(road, a, b, mid);
  const p = (d: number, z: number, h: number) => road.side(d, z, y + h);
  const strip = (za: number, ya: number, zb: number, yb: number) => face(v, [...run.map((d) => p(d, za, ya)), ...run.map((d) => p(d, zb, yb)).reverse()]);
  const along = (z: number, h: number) => trace(v, run.map((d) => p(d, z, h)));
  const eye = v.eye[1] - road.at(mid).p[1] - y;
  const right = nearZ(c, mid) > 0;
  const [near, far] = right ? [RIGHT, LEFT] : [LEFT, RIGHT];
  if (eye < DEEP) pen.path(strip(-1.5, DEEP, 1.5, DEEP), 'dark');
  // The far girder, where you look under the near one.
  if (eye < 0) pen.path(strip(far, 0.12, far, 0.42) + strip(far > 0 ? 1.35 : -1.35, DEEP, far > 0 ? 1.35 : -1.35, 0.12), 'end');
  if (eye > 0.4) pen.path(strip(LEFT, 0.42, RIGHT, 0.42), 'end');
  const web = right ? 1.35 : -1.35;
  pen.path(strip(web, DEEP, web, 0.12), 'side');
  pen.path(strip(near, 0.12, near, 0.42), 'top');
  pen.path(along(near, 0.42) + along(near, 0.12) + along(web, DEEP), 'line');
  pen.path((eye > 0.4 ? along(far, 0.42) : '') + along(web, DEEP + 0.22), 'thin');
  // Ribs on the near one; and over all of it the brackets that hold the edge.
  const [k0, k1] = [Math.ceil(Math.max(a, mid - 150) / 1.5), Math.floor(Math.min(b, mid + 190) / 1.5)];
  let [ribs, planks] = ['', ''];
  for (let k = k0; k <= k1; k++) {
    const [d, off] = [k * 1.5, Math.abs(k * 1.5 - mid)];
    if (off < 55 || k % 2 === 0) ribs += trace(v, [p(d, near, 0.12), p(d, web, -0.32), p(d, web, DEEP)]);
    if (eye > 0.4 && off < 60) planks += trace(v, [p(d, LEFT, 0.43), p(d, -1.5, 0.43)]) + trace(v, [p(d, 1.5, 0.43), p(d, RIGHT, 0.43)]);
  }
  pen.path(ribs, 'thin', 0.8);
  pen.path(planks, 'thin', 0.6);
  // The rail along the walkway.
  let posts = '';
  for (let k = Math.ceil(Math.max(a, mid - 90) / 3); k * 3 < Math.min(b, mid + 110); k++) posts += trace(v, [p(k * 3, LEFT + 0.1, 0.42), p(k * 3, LEFT + 0.1, 1.5)]);
  pen.path(posts + along(LEFT + 0.1, 1.5) + along(LEFT + 0.1, 0.98), 'thin', 0.8);
};
/** A pier: courses of stone, sharp towards the water both ways, and a cap the girders lie on. */
const PLAN: P2[] = [[-1.15, 2.7], [0, 3.9], [1.15, 2.7], [1.15, -2.7], [0, -3.9], [-1.15, -2.7]];
/** From the far ones to the near ones; one that does not stand before the last goes into the same lines with it. */
export const piers = (c: Ctx, from: number, until: number) => {
  const { pen, v, road, s, w } = c;
  const mid = nearest(road, v.eye, s, 420);
  const [k0, k1] = [Math.ceil(Math.max(from, s - 300) / BAY), Math.floor(Math.min(until, s + sight(c, 640)) / BAY)];
  const list = Array.from({ length: Math.max(0, k1 - k0 + 1) }, (_, i) => (k0 + i) * BAY).filter((d) => d < A - 6 || d > B + 6).sort((p, q) => Math.abs(q - mid) - Math.abs(p - mid));
  let [side, end, top, line, fine, x0, x1] = ['', '', '', '', '', 1e9, -1e9];
  const flush = () => {
    pen.path(side, 'side'); pen.path(end, 'end'); pen.path(top, 'top'); pen.path(fine, 'thin', 0.8); pen.path(line, 'detail');
    [side, end, top, line, fine, x0, x1] = ['', '', '', '', '', 1e9, -1e9];
  };
  for (const d of list) {
    const { p: o, h } = road.at(d);
    const [cs, sn] = [Math.cos(h * DEG), Math.sin(h * DEG)];
    const at = (x: number, y: number, z: number): P3 => [o[0] + x * cs - z * sn, o[1] + y, o[2] + x * sn + z * cs];
    const m = v.turn(at(0, LOW, 0));
    if (m[2] > v.near - 3) continue;
    const [sx, , k] = v.flat(m);
    const half = 4.6 * k;
    if (sx + half < -20 || sx - half > w + 20) continue;
    // Far off they are so small that it does not matter which of two is in front.
    if (k > 4.5 && sx + half > x0 && sx - half < x1) flush();
    [x0, x1] = [Math.min(x0, sx - half), Math.max(x1, sx + half)];
    const e = [v.eye[0] - o[0], v.eye[2] - o[2]];
    const [ex, ez] = [e[0] * cs + e[1] * sn, -e[0] * sn + e[1] * cs];
    const ring = (y: number, g: number) => PLAN.map(([x, z]) => at(x * g, y, z * g));
    const [low, high] = [ring(LOW, 1.14), ring(DEEP - 0.55, 1)];
    PLAN.forEach(([x, z], i) => {
      const j = (i + 1) % 6;
      const [nx, nz] = [z - PLAN[j][1], PLAN[j][0] - x];
      if (nx * (ex - x) + nz * (ez - z) >= 0) return;
      const f = face(v, [low[i], low[j], high[j], high[i]]);
      // Its long sides, and the two of each edge that the water parts at.
      if (Math.abs(nz) < 0.1 || k <= 4.5) end += f; else side += f;
      line += trace(v, k > 4.5 ? [high[i], low[i], low[j], high[j]] : [low[i], low[j]]);
      if (k > 7) for (const q of [0.2, 0.4, 0.6, 0.8]) fine += trace(v, [low[i], low[j]].map((r, n): P3 => { const u = n ? high[j] : high[i]; return [lerp(r[0], u[0], q), lerp(r[1], u[1], q), lerp(r[2], u[2], q)]; }));
    });
    const cap: P2[] = [[-1.5, -3.5], [1.5, -3.5], [1.5, 3.5], [-1.5, 3.5]];
    if (k > 4.5) cap.forEach(([x, z], i) => {
      const [x2, z2] = cap[(i + 1) % 4];
      const [nx, nz] = [z2 - z, x - x2];
      if (nx * (ex - x) + nz * (ez - z) <= 0) return;
      const pts = [at(x, DEEP - 0.55, z), at(x2, DEEP - 0.55, z2), at(x2, DEEP, z2), at(x, DEEP, z)];
      top += face(v, pts);
      line += trace(v, pts, true);
    });
    // What the tide does round its foot.
    if (k > 5 && d > SHORE + 14) fine += rings(c, at(0, LOW, 0), 1.6, 4.2, h, k > 12 ? 3 : 2);
  }
  flush();
};
/** Where the line leaves the land: a wall of stone, with wings that hold the ground beside it. */
const ABUTMENT = model(() => [
  ...box(-9, 0, LOW, 0.42, -WALL, WALL, { walls: (at, h) => [...lines(at, -h, h, LOW, 0.1, 9), ...uprights(at, -h, h, LOW, 0.1, 4)], right: [] }),
  ...[-1, 1].flatMap((s) => box(-1.2, 0.5, LOW, 1.25, s * WALL - (s > 0 ? 0 : 1.5), s * WALL + (s > 0 ? 1.5 : 0), { walls: (at, h) => lines(at, -h, h, LOW, 1.1, 10) })),
], 9, 2);

/* ── The span that lifts ───────────────────────────────────────────────── */

/** How far up it goes for a ship; and how far up it is when the train is there: all the way down long before it comes. */
const UP = 11.5;
const lifted = (s: number) => UP * (1 - soft(part(s, 150, 238)));
const [LEG, HIGH] = [4.9, 27];
/** Many bars in one plane, or nearly: one after the other they would be as many drawings. */
export const bars = (list: Solid[]): Solid[] => [{ faces: list.flatMap((s): Face[] => s.faces) }];
/** One side of it: a girder as high as two trains at its middle. */
const TRUSS = model(() => {
  const [half, n] = [SPAN / 2 - 0.8, 8];
  const x = (i: number) => lerp(-half, half, i / n);
  const top = (i: number) => 8.3 + 3.1 * (1 - (2 * i / n - 1) ** 2);
  const at = (i: number, up: boolean): P3 => [x(i), up ? top(i) : 0.7, 0];
  return [
    ...bars(Array.from({ length: n }, (_, i) => beam(at(i, i >= n / 2), at(i + 1, i < n / 2), 0.26, 'end')).flat()),
    ...bars(Array.from({ length: n + 1 }, (_, i) => box(x(i) - 0.17, x(i) + 0.17, 0.6, top(i), -0.2, 0.2)).flat()),
    ...bars([...Array.from({ length: n }, (_, i) => beam(at(i, true), at(i + 1, true), 0.52, 'top')).flat(), ...box(-half - 0.3, half + 0.3, 0.42, 0.84, -0.24, 0.24)]),
  ];
}, SPAN, 12);
/** From one side to the other over the wire, and that wire. */
const CROWN = model(() => {
  const [half, n] = [SPAN / 2 - 0.8, 8];
  const x = (i: number) => lerp(-half, half, i / n);
  const top = (i: number) => 8.3 + 3.1 * (1 - (2 * i / n - 1) ** 2);
  return wire(-half, half, 6, 12, -2.8, 2.8, [
    ['detail', Array.from({ length: n + 1 }, (_, i): P3[][] => [[[x(i), top(i), -2.8], [x(i), top(i), 2.8]], [[x(i), top(i) - 0.5, -2.8], [x(i), top(i) - 0.5, 2.8]]]).flat()],
    ['thin', [...Array.from({ length: n }, (_, i): P3[][] => [[[x(i), top(i), -2.8], [x(i + 1), top(i + 1), 2.8]], [[x(i), top(i), 2.8], [x(i + 1), top(i + 1), -2.8]]]).flat(), ...Array.from({ length: n + 1 }, (_, i): P3[] => [[x(i), top(i) - 0.5, 0], [x(i), 6.5, 0]])]],
    ['detail', [[[-half - 0.8, 6.17, 0], [half + 0.8, 6.17, 0]], [[-half - 0.8, 6.6, 0], [half + 0.8, 6.6, 0]]]],
  ], 1.2);
}, SPAN, 12);
/** What a tower stands on. */
const BASE = model(() => [
  ...prism([[-3.4, -7.4], [0, -9.6], [3.4, -7.4], [3.4, 7.4], [0, 9.6], [-3.4, 7.4]], LOW, -1.9, { on: (at, h) => [...lines(at, -h, h, LOW, -1.9, 4), thin(at(-h, LOW + 0.9), at(h, LOW + 0.9))] }),
  ...box(-3.1, 3.1, -1.9, -1.2, -7.2, 7.2),
], 7, 4);
const foot = (n: number, far = false) => model(() => {
  const [half, y0, y1, leg] = [1.5, 0.3, HIGH - 2.2, 0.26];
  const y = (i: number) => lerp(y0, y1, i / n);
  const sides: ((u: number, h: number) => P3)[] = [(u, h) => [u, h, half], (u, h) => [u, h, -half], (u, h) => [half, h, u], (u, h) => [-half, h, u]];
  return [
    ...box(-2.2, 2.2, -1.2, y0, -2, 2, { tone: 'end' }),
    ...bars([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => box(a * half - leg, a * half + leg, y0, y1, b * half - leg, b * half + leg))),
    ...wire(-half, half, y0, y1, -half, half, [...(far ? [['detail', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P3[] => [[a * half, y0, b * half], [a * half, y1, b * half]])] as ['detail', P3[][]]] : []), ['thin', Array.from({ length: n }, (_, i) => sides.flatMap((f): P3[][] => [[f(-half, y(i)), f(half, y(i + 1))], [f(half, y(i)), f(-half, y(i + 1))]])).flat()], ['detail', Array.from({ length: n }, (_, i) => sides.map((f): P3[] => [f(-half, y(i + 1)), f(half, y(i + 1))])).flat()]], 1),
  ];
}, 4.4, HIGH);
const [FOOT, FOOT_FAR] = [foot(9), foot(6, true)];
/** Its head: the house with the wheels the ropes go over. */
const HEAD = model(() => [
  ...box(-2, 2, HIGH - 2.2, HIGH - 1.5, -LEG - 1.9, LEG + 1.9, { walls: (at, h) => uprights(at, -h, h, HIGH - 2.2, HIGH - 1.5, Math.round(h * 2)) }),
  ...box(-1.6, 1.6, HIGH - 1.5, HIGH + 1.1, -LEG - 1, LEG + 1, { walls: (at, h, n) => (n % 2 ? [-3.9, -1.3, 1.3, 3.9].map((u) => pane(at, u - 0.8, u + 0.8, HIGH - 0.7, HIGH + 0.5)) : [pane(at, -0.9, 0.9, HIGH - 0.7, HIGH + 0.5)]) }),
  ...box(-2, 2, HIGH + 1.1, HIGH + 1.4, -LEG - 1.4, LEG + 1.4),
  ...wire(-0.1, 0.1, HIGH + 1.4, HIGH + 4, -0.1, 0.1, [['detail', [[[0, HIGH + 1.4, 0], [0, HIGH + 3.8, 0]]]]], 1),
  ...box(-0.16, 0.16, HIGH + 3.8, HIGH + 4.1, -0.16, 0.16, { ghost: true, more: ({ pen, v, w, opacity }) => { const p = v.turn(w.pt([0, HIGH + 3.95, 0])); if (p[2] > v.near) return; const [x, y, k] = v.flat(p); const r = Math.max(1.6, 0.24 * k); pen.path(`M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`, 'red-fill', opacity); } }),
], 4, HIGH + 4);
const WEIGHT = model(() => box(-0.9, 0.9, 0, 3.4, -3.1, 3.1, { walls: (at, h) => lines(at, -h, h, 0, 3.4, 4), tone: 'top' }), 2, 3.4);
/** All of it that is over the rails, piece by piece, so that the train goes through. */
const lift = (c: Ctx): Item[] => {
  const { pen, v, road, s } = c;
  const y = lifted(s);
  const put = (m: Model, d: number, z: number, h = 0, turn = 0, up = 1): Item => { const pose: Pose = { at: road.side(d, z, h), heading: road.at(d).h + turn }; return { depth: v.turn(pose.at)[2], p: road.side(d, z, h + up), draw: () => drawModel(pen, v, m === FOOT && small(c, pose.at, 6) ? FOOT_FAR : m, pose) }; };
  const mid = (A + B) / 2;
  const ropes = [A, B].flatMap((d, i) => [-1, 1].map((q): Item => {
    const [o, z] = [i ? -1 : 1, q * 2.9];
    const foot = road.side(d + o * 1, z, 8.2 + y);
    return { depth: v.turn(foot)[2] + 0.4, p: road.side(d, z, 9), draw: () => pen.path([0, 0.24, 0.48].map((e) => trace(v, [road.side(d + o * (0.7 + e), z, HIGH - 2.2), road.side(d + o * (0.7 + e), z, 8.2 + y)])).join(''), 'detail') };
  }));
  return [
    ...[-1, 1].map((q) => put(TRUSS, mid, q * 2.9, y, 0, 2)), put(CROWN, mid, 0, y, 0, 9), ...ropes,
    ...[A - 2.6, B + 2.6].flatMap((d, i) => [...[-1, 1].map((q) => put(FOOT, d, q * LEG, 0, 0, 2)), put(HEAD, d, 0, 0, 0, HIGH), put(WEIGHT, d + (i ? 0.2 : -0.2), 0, lerp(20.4, 9.4, y / UP), 0, 1)]),
  ];
};

/* ── Boats ─────────────────────────────────────────────────────────────── */

/** A bit of red cloth. */
export const flag = (...pts: P3[]): Solid[] => box(Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1])), pts[0][2] - 0.01, pts[0][2] + 0.01, { ghost: true, more: ({ pen, v, w, opacity, k }) => { if (k > 1) pen.path(face(v, pts.map(w.pt)), 'red-fill', opacity); } });
type Craft = { long: number; wide: number; low: number; bow: number; stern: number; rake: number; planks?: number };
/** Its side: `u` from the stern to the stem, `q` from the water to the rail. */
const sideOf = ({ long, wide, low, bow, stern, rake }: Craft) => {
  const high = (u: number) => low + (bow - low) * Math.max(0, (u - 0.35) / 0.65) ** 2.6 + (stern - low) * Math.max(0, 1 - u / 0.4) ** 2;
  const out = (u: number) => (wide / 2) * (u < 0.42 ? lerp(0.6, 1, soft(u / 0.42)) : (1 - ((u - 0.42) / 0.58) ** 2.3) ** 0.9);
  return { high, out, at: (u: number, q: number, s: number, slim = 1): P3 => [-long / 2 + long * u - rake * (1 - q) * Math.max(0, u) ** 5 + rake * 0.4 * (1 - q) * (1 - u) ** 6, high(u) * q, s * out(u) * lerp(0.7, 1, q ** 0.8) * slim] };
};
/** A hull of planks, painted in two bands, with an eye on either side of its bow to see the way by. */
const hull = (o: Craft, n = 13): Solid[] => {
  const { at, high } = sideOf(o);
  const us = steps(0, 1, n).map((u) => u ** 0.86);
  const outer: Face[] = [];
  const inner: Face[] = [];
  const mid: P3 = [0, o.low * 0.4, 0];
  for (const s of [-1, 1]) {
    const mine: Face[] = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = [us[i], us[i + 1]];
      for (const [q0, q1, tone] of [[0, 0.56, 'top'], [0.56, 1, 'side']] as const) {
        const f = facet([at(a, q0, s), at(b, q0, s), at(b, q1, s), at(a, q1, s)], [(at(a, 0, s)[0] + at(b, 0, s)[0]) / 2, mid[1], 0], tone);
        f.strokes = [{ pts: [at(a, q1, s), at(b, q1, s)], ink: q1 === 1 ? 'line' : 'thin' }, ...(q0 ? [] : [{ pts: [at(a, 0, s), at(b, 0, s)], ink: 'line' as const }])];
        if (!i) f.strokes.push({ pts: [at(a, q0, s), at(a, q1, s)], ink: 'line' });
        for (const q of steps(q0, q1, o.planks ?? 2).slice(1, -1)) f.strokes.push({ pts: [at(a, q, s), at(b, q, s)], ink: 'thin' });
        mine.push(f);
      }
      const inside = facet([at(a, 1, s), at(b, 1, s), at(b, 0.72, s, 0.94), at(a, 0.72, s, 0.94)], [0, 0, s * 400], 'glass');
      inside.strokes = [{ pts: [at(a, 1, s), at(b, 1, s)], ink: 'line' }];
      inner.push(inside);
    }
    // The eye: it lies over some planks, and goes with the one in its middle.
    const eye = (r: number, tall: number, off = 0) => steps(0, 330, 11).map((a) => at(0.86 + off + r * Math.cos(a * DEG) * (0.9 / 1), 0.7 + tall * Math.sin(a * DEG) * (1 - 0.3 * Math.abs(Math.cos(a * DEG))), s * 1.004));
    const f = mine[2 * us.findIndex((u) => u > 0.86) - 1];
    const [white, ball] = [eye(0.046, 0.15), eye(0.017, 0.105, 0.004)];
    f.fills.push({ pts: white, tone: 'lit' }, { pts: ball, tone: 'glass' });
    f.strokes.push({ pts: [...white, white[0]], ink: 'line' }, { pts: steps(200, -20, 8).map((a) => at(0.86 + 0.058 * Math.cos(a * DEG), 0.74 + 0.19 * Math.sin(a * DEG), s * 1.004)), ink: 'line' });
    outer.push(...mine);
  }
  // Its flat stern, and the boards it is decked with.
  const back = facet([at(0, 0, 1), at(0, 1, 1), at(0, 1, -1), at(0, 0, -1)], mid, 'end');
  back.strokes = [{ pts: [at(0, 0, 1), at(0, 1, 1)], ink: 'line' }, { pts: [at(0, 1, 1), at(0, 1, -1)], ink: 'line' }, { pts: [at(0, 1, -1), at(0, 0, -1)], ink: 'line' }, { pts: [at(0, 0, -1), at(0, 0, 1)], ink: 'line' }];
  const floor = facet([...us.map((u) => at(u, 0.72, 1, 0.94)), ...us.map((u) => at(u, 0.72, -1, 0.94)).reverse()], [0, -50, 0], 'glass');
  floor.strokes = [0.14, 0.3, 0.46, 0.62, 0.76].map((u) => ({ pts: [at(u, 0.74, 1, 0.94), at(u, 0.74, -1, 0.94)], ink: 'thin' }));
  return [{ faces: [floor, ...inner, back, ...outer] }, ...(n > 6 ? beam(at(1, 0.35, 0), [o.long / 2 + o.rake * 0.12, high(1) * 1.16, 0], 0.035 * o.wide + 0.07, 'end') : [])];
};
/** The boat they go out in for a night: an oar over the stern, two poles, and between them the net. */
const VALLAM: Craft = { long: 9.4, wide: 2.3, low: 0.86, bow: 2.5, stern: 1.35, rake: 1.7 };
const skiff = (net: boolean) => model(() => {
  const mesh: P3[][] = [];
  const [x0, x1] = [-2.6, 1.5];
  const sag = (u: number, q: number): P3 => { const x = lerp(x0, x1, u); const top = 2.95 - 1.5 * u * (1 - u); return [x, lerp(top, 1.05 + 0.2 * Math.sin(u * 9), q), 0.1 * Math.sin(u * 7 + q * 3)]; };
  for (let i = 0; i <= 12; i++) mesh.push(steps(0, 1, 4).map((q) => sag(i / 12, q)));
  for (let j = 1; j <= 5; j++) mesh.push(steps(0, 1, 9).map((u) => sag(u, j / 5)));
  return [
    ...hull(VALLAM),
    ...wire(-3.4, 2.4, 0.6, 3.7, -0.2, 0.2, [
      ['line', [[[x0, 0.6, 0], [x0 - 0.1, 3.2, 0]], [[x1, 0.6, 0], [x1 + 0.08, 3.05, 0]]]],
      ...(net ? [['detail', [steps(0, 1, 9).map((u) => sag(u, 0))]], ['thin', mesh]] as [('detail' | 'thin'), P3[][]][] : [['detail', [[[x0 - 0.1, 3.05, 0], [x1 + 0.08, 2.9, 0]]]]] as ['detail', P3[][]][]),
    ], 3),
    ...flag([x0 - 0.1, 3.2, 0], [x0 - 0.1, 3.62, 0], [x0 - 0.8, 3.44, 0]),
  ];
}, 9.4, 4.6);
const [NETTED, BARE] = [skiff(true), skiff(false)];
/** The other kind, that is out for a week: a house over its engine, and booms. */
const TRAWLER_HULL: Craft = { long: 14.5, wide: 4.2, low: 1.35, bow: 3.5, stern: 1.7, rake: 2.1 };
const TRAWLER = model(() => [
  ...hull(TRAWLER_HULL),
  ...box(-5.4, -1.8, 1.05, 3.3, -1.25, 1.25, { walls: (at, h, n) => [...(n % 2 ? [pane(at, -h + 0.25, -0.1, 2.2, 3), pane(at, 0.1, h - 0.25, 2.2, 3)] : [-1.2, 0, 1.2].map((u) => pane(at, u - 0.42, u + 0.42, 2.2, 3))), thin(at(-h, 1.9), at(h, 1.9))] }),
  ...box(-5.8, -1.4, 3.3, 3.5, -1.5, 1.5),
  ...wire(-7.4, 5.4, 1, 9.4, -5, 5, [
    ['line', [[[-0.6, 1, 0], [-0.6, 9, 0]]]],
    ['detail', [[[-0.6, 2.4, 0], [3.8, 6.4, 0]], [[-0.6, 3, 0.2], [-1.4, 6.8, 4.6]], [[-0.6, 3, -0.2], [-1.4, 6.8, -4.6]]]],
    ['thin', [[[-0.6, 8.9, 0], [7, 3.4, 0]], [[-0.6, 8.9, 0], [-7, 1.7, 0]], [[-0.6, 8.6, 0], [-1.4, 6.8, 4.6]], [[-0.6, 8.6, 0], [-1.4, 6.8, -4.6]], [[-0.6, 8.6, 0], [3.8, 6.4, 0]], ...[1, 2, 3, 4, 5].map((i): P3[] => { const u = i / 6; const p: P3 = [lerp(-0.6, 7, u), lerp(8.9, 3.4, u), 0]; return [p, [p[0] - 0.42, p[1] - 0.5, 0], [p[0] - 0.62, p[1] + 0.05, 0]]; })]],
  ], 2.2),
  ...flag([-0.6, 8.95, 0], [-0.6, 9.45, 0], [-1.7, 9.2, 0]),
], 14.5, 9.4);
/** Each from far off: its hull, and what sticks out of it. */
const SPARE = new Map<Model, Model>([
  ...[NETTED, BARE].map((m): [Model, Model] => [m, model(() => [...hull(VALLAM, 5), ...wire(-3.4, 2.4, 0.6, 3.5, -0.2, 0.2, [['detail', [[[-2.6, 0.6, 0], [-2.7, 3.2, 0]], [[1.5, 0.6, 0], [1.6, 3, 0]]]]], 1)], 9.4, 3.5)]),
  [TRAWLER, model(() => [...hull(TRAWLER_HULL, 5), ...box(-5.4, -1.8, 1.05, 3.4, -1.25, 1.25), ...wire(-7.4, 5.4, 1, 9.4, -5, 5, [['detail', [[[-0.6, 1, 0], [-0.6, 9, 0]], [[-0.6, 3, 0], [-1.4, 6.8, 4.6]], [[-0.6, 3, 0], [-1.4, 6.8, -4.6]], [[-0.6, 8.9, 0], [7, 3.4, 0]]]]], 1)], 14.5, 9.4)],
]);
type Boat = { m: Model; s: number; z: number; turn: number; hands?: [x: number, y: number, z: number, who: number][]; long: number; wide: number };
const skipper = (m: Model, s: number, z: number, turn: number, hands: Boat['hands'] = [[-3.4, 1.05, 0, 0]]): Boat => ({ m, s, z, turn, hands, long: m === TRAWLER ? 7.4 : 4.8, wide: m === TRAWLER ? 2.1 : 1.15 });
/** Boats on the water, each going up and down on it. */
const boats = (c: Ctx, list: Boat[]): Item[] => list.flatMap((b, i) => {
  const { pen, v, road, t } = c;
  const lie = Math.sin(t * 0.8 + i * 2);
  const pose: Pose = { at: road.side(b.s, b.z, LOW - 0.12 + 0.12 * lie), heading: road.at(b.s).h + b.turn, roll: 1.6 * Math.sin(t * 0.6 + i), pitch: 0.9 * Math.sin(t * 0.7 + i * 3) };
  const q = v.turn(pose.at);
  if (q[2] > v.near + 6) return [];
  const k = q[2] < v.near ? v.flat(q)[2] : 99;
  return [{ depth: q[2], p: road.side(b.s, b.z, 1), draw: () => {
    if (k > 2.4) pen.path(rings(c, [pose.at[0], LOW, pose.at[2]], b.long, b.wide, pose.heading!), 'thin', 0.85);
    drawModel(pen, v, (k < 6.5 && SPARE.get(b.m)) || b.m, pose);
    if (k < 3.6) return;
    const w = placed(pose);
    for (const [x, y, z, who] of b.hands ?? []) drawModel(pen, v, (k < 17 && PLAIN.get(WALKERS[who])) || WALKERS[who], { at: w.pt([x, y, z]), heading: pose.heading! + (who === 1 ? 170 : 20) });
  } }];
});

/* ── The great sail ────────────────────────────────────────────────────── */

/** The boat whose sail is the page: it stands beside the bridge, its sail stretched between two yards and laced to them, and all its people on deck to see the train. */
const words = (s: Sheet) => card(s, 'Side notes', 'inked while you read');
const greatBoat = once((shape) => {
  const { wide, high } = fit(27, shape, 17);
  const long = Math.max(17, wide * 1.28);
  const o: Craft = { long, wide: Math.min(8, long * 0.24), low: 2.5, bow: Math.min(7.2, long * 0.22), stern: Math.min(5, long * 0.16), rake: long * 0.14, planks: 3 };
  const [l, r, y0] = [-wide / 2, wide / 2, 4.9];
  const top = y0 + high;
  const s = { x: 0, y: y0 + high / 2, z: 0.5, wide, high };
  const hem = 0.42;
  const { at } = sideOf(o);
  const lace = (y: number, to: number) => steps(l + 0.3, r - 0.3, Math.round(wide / 0.9)).map((x): P3[] => [[x - 0.14, y, 0.42], [x + 0.14, to, 0.42]]);
  const [bow, tail] = [at(0.97, 1, 0), at(0.03, 1, 0)];
  const house = Math.min(6.4, long * 0.19);
  const hx = -long / 2 + house * 0.5 + long * 0.05;
  return { face: s, model: model(() => [
    ...hull(o),
    // The rail along its side, on turned posts; and in the stern a house with a roof of leaves.
    ...[-1, 1].flatMap((q) => wire(-long * 0.46, long * 0.36, 1.6, 4.2, q > 0 ? 0.6 : -o.wide / 2 - 0.1, q > 0 ? o.wide / 2 + 0.1 : -0.6, [
      ['detail', [steps(0.24, 0.8, 12).map((u): P3 => { const p = at(u, 1, q); return [p[0], p[1] + 0.8, p[2]]; })]],
      ['thin', steps(0.24, 0.8, Math.round(long * 0.8)).map((u): P3[] => { const p = at(u, 1, q); return [p, [p[0], p[1] + 0.8, p[2]]]; })],
    ])),
    ...box(hx - house / 2, hx + house / 2, 2, 4.5, -o.wide * 0.24, o.wide * 0.24, { walls: (f, h, n) => (n % 2 ? [pane(f, -0.55, 0.55, 2, 4)] : [...steps(-h * 0.7, h * 0.7, 2).map((u) => pane(f, u - 0.5, u + 0.5, 3, 4)), ...uprights(f, -h, h, 2, 2.9, 12)]) }),
    ...prism([[hx - house * 0.62, -o.wide * 0.36], [hx + house * 0.62, -o.wide * 0.36], [hx + house * 0.62, o.wide * 0.36], [hx - house * 0.62, o.wide * 0.36]], 4.5, 6, { to: [[hx - house * 0.5, -0.06], [hx + house * 0.5, -0.06], [hx + house * 0.5, 0.06], [hx - house * 0.5, 0.06]], tone: 'end', on: (f, h) => uprights((u, y) => { const p = f(u, 4.5); const k = (y - 4.5) / 1.5; return [p[0], y, p[2] * (1 - k)]; }, -h, h, 4.5, 6, Math.round(h * 3)) }),
    // Mast, yards, and the cloth between them.
    ...turned(0, -0.1, [[0.34, 1.9], [0.3, y0], [0.2, top + 3.4]], { n: 8, rings: [1] }),
    ...[y0 - 0.62, top + 0.62].flatMap((y) => beam([l - 1.6, y, 0.36], [r + 1.6, y, 0.36], 0.34, 'end')),
    ...box(l - hem, r + hem, y0 - hem * 0.6, top + hem * 0.6, 0.4, 0.46, { front: [thin([l - hem * 0.5, y0 - hem * 0.3, 0.461], [r + hem * 0.5, y0 - hem * 0.3, 0.461], [r + hem * 0.5, top + hem * 0.3, 0.461], [l - hem * 0.5, top + hem * 0.3, 0.461], [l - hem * 0.5, y0 - hem * 0.3, 0.461])], back: uprights((u, y) => [-u, y, 0.4], l, r, y0, top, Math.round(wide / 1.6)), tone: 'side' }),
    ...box(l, r, y0, top, 0.46, 0.5, { more: page(s, words(s)) }),
    ...wire(l, r, y0 - 0.8, top + 0.8, 0.52, 0.56, [['detail', [...lace(y0 - 0.12, y0 - 0.5), ...lace(top + 0.12, top + 0.5)]]], 6),
    // What holds it all up: from the head of the mast to the yards, and down to the bow and the stern.
    ...wire(-long / 2 - 1, long / 2 + 1, 1.6, top + 4.2, -0.12, 0.3, [
      ['detail', [[[0, top + 3.2, 0], [l - 1.4, top + 0.7, 0.2]], [[0, top + 3.2, 0], [r + 1.4, top + 0.7, 0.2]], [[0, top + 3.2, 0], bow], [[0, top + 3.2, 0], tail]]],
      ['thin', [[[l - 1.5, y0 - 0.7, 0.2], at(0.1, 1, 0)], [[r + 1.5, y0 - 0.7, 0.2], at(0.9, 1, 0)], [[l - 1.5, y0 - 0.7, 0.2], [l - 1.5, top + 0.6, 0.2]], [[r + 1.5, y0 - 0.7, 0.2], [r + 1.5, top + 0.6, 0.2]]]],
    ], 1.4),
    ...flag([0, top + 3.42, 0], [0, top + 4.2, 0], [-1.6, top + 4.05, 0], [-3.1, top + 3.65, 0], [-1.5, top + 3.7, 0]),
  ], long, top + 4) };
});
const greatFar = once((shape) => {
  const { model: m, face: s } = greatBoat(shape);
  const o: Craft = { long: m.long, wide: Math.min(8, m.long * 0.24), low: 2.5, bow: Math.min(7.2, m.long * 0.22), stern: Math.min(5, m.long * 0.16), rake: m.long * 0.14 };
  const [w, h, t] = [s.wide / 2, s.high / 2, s.y + s.high / 2];
  return { face: s, model: model(() => [
    ...hull(o, 6), ...box(-m.long * 0.45, -m.long * 0.28, 2, 5.6, -1.6, 1.6, { tone: 'end' }),
    ...box(-w - 1.4, w + 1.4, s.y - h - 0.5, t + 0.6, 0.3, 0.46), ...box(-w, w, s.y - h, t, 0.46, 0.5, { more: page(s, words(s)) }),
    ...wire(-m.long / 2, m.long / 2, 1.6, t + 4.2, -0.12, 0.3, [['detail', [[[0, 2, 0], [0, t + 3.4, 0]], [[0, t + 3.2, 0], [-w - 1.4, t + 0.6, 0]], [[0, t + 3.2, 0], [w + 1.4, t + 0.6, 0]]]]], 0.5), ...flag([0, t + 3.42, 0], [0, t + 4.2, 0], [-3.1, t + 3.65, 0]),
  ], m.long, m.tall, true) };
});
/** Its people. */
const crew = (c: Ctx, st: Stand): Item[] => {
  const { model: m } = st.what(c.shape);
  const w = placed(poseOf(c.road, st));
  const big = m.long > 24;
  return ([[0.18, 2, 1], [-0.12, 1, 0], [-0.2, 0, 2], [0.27, 0, 0]] as const).slice(0, big ? 4 : 2).map(([u, , who], i) => {
    const p = w.pt([m.long * u, 2.3, m.long * 0.24 * 0.36]);
    return { depth: c.v.turn(p)[2], p, draw: () => drawModel(c.pen, c.v, WALKERS[who], { at: p, heading: poseOf(c.road, st).heading! + (i % 2 ? 200 : 160) }) };
  });
};
/** Somewhere in the scenes on either side of it: beside the bridge, its foot on the water. */
export const SAIL: Stand = { what: greatBoat, s: 474, z: 27, turn: 60, y: LOW };
export const sail = (c: Ctx, st: Stand, side: 'from' | 'to'): Item => {
  const far = small(c, c.road.side(st.s, st.z), side === 'from' ? 9 : 5);
  const it = stand(c, far ? { ...st, what: greatFar } : st, side);
  const { pen } = c;
  const { at, heading = 0 } = poseOf(c.road, st);
  const long = st.what(c.shape).model.long;
  const hands = far ? [] : crew(c, st);
  // Nothing is between you and it.
  return { ...it, depth: it.depth + 60, p: c.road.side(st.s, st.z, 1), draw: () => { pen.path(rings(c, at, long * 0.48, long * 0.12, heading, 3), 'thin', 0.9); it.draw(); hands.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw()); } };
};

/* ── What else there is ────────────────────────────────────────────────── */

/** A light for ships on a rock of its own, painted in bands. */
const LIGHTHOUSE = model(() => {
  const [foot, band, n] = [5, 5.2, 5];
  const r = (y: number) => lerp(3.5, 2.1, y / (band * n));
  const top = foot + band * n;
  const rock = (k: number, y: number): P2[] => Array.from({ length: 9 }, (_, i): P2 => { const a = (i * 40 + 10) * DEG; const m = k * lerp(0.82, 1.16, hash(i * 3 + y)); return [m * Math.cos(a), m * 0.8 * Math.sin(a)]; });
  return [
    ...prism(rock(14, 1), 0, 2.6, { to: rock(11, 2) }), ...prism(rock(9.6, 3), 2.6, foot, { to: rock(7.6, 4) }),
    ...Array.from({ length: n }, (_, i) => turned(0, 0, [[r(i * band), foot + i * band], [r((i + 1) * band), foot + (i + 1) * band]], { n: 16, tone: i % 2 ? 'lit' : 'side', on: i % 2 ? undefined : (at, h, k) => (k % 8 === 3 ? [pane(at, -h * 0.5, h * 0.5, foot + i * band + 1.6, foot + i * band + 3)] : []) })).flat(),
    ...turned(0, 0, [[2.1, top], [3, top + 0.6], [3, top + 0.9]], { n: 16, rings: [0, 1, 2] }),
    ...turned(0, 0, [[1.5, top + 0.9], [1.5, top + 3.4]], { n: 10, tone: 'glass', on: (at, h) => uprights(at, -h, h, top + 0.9, top + 3.4, 2) }),
    ...turned(0, 0, [[2, top + 3.4], [1.5, top + 4.4], [0.5, top + 5.1], [0.01, top + 5.5]], { n: 12, rings: [0] }),
    ...wire(-3, 3, top + 0.9, top + 1.95, -3, 3, [['detail', [steps(0, 360, 16).map((a): P3 => [2.95 * Math.cos(a * DEG), top + 1.9, 2.95 * Math.sin(a * DEG)])]], ['thin', steps(0, 360, 16).map((a): P3[] => [[2.95 * Math.cos(a * DEG), top + 0.9, 2.95 * Math.sin(a * DEG)], [2.95 * Math.cos(a * DEG), top + 1.9, 2.95 * Math.sin(a * DEG)]])]], 3),
    ...box(4, 8.4, foot, foot + 2.6, -2, 2, { walls: (at, h) => [pane(at, -h * 0.5, -h * 0.1, foot + 1, foot + 2), pane(at, h * 0.1, h * 0.4, foot, foot + 2)] }),
    ...prism([[3.7, -2.3], [8.7, -2.3], [8.7, 2.3], [3.7, 2.3]], foot + 2.6, foot + 4, { to: [[4.6, -0.05], [7.8, -0.05], [7.8, 0.05], [4.6, 0.05]] }),
  ];
}, 26, 37);
/** Gulls: near enough to have bodies. `at` is where one is; it goes the way it looks, now on its wings and now beating them. */
export const gull = (c: Ctx, at: P3, heading: number, n: number): Item => {
  const { pen, v, t } = c;
  const w = placed({ at, heading, roll: 9 * Math.sin(t * 0.5 + n * 2) });
  const q = v.turn(at);
  const beat = Math.sin(t * 0.31 + n) > 0.1 ? Math.sin(t * 7 + n * 2) : 0.35 + 0.1 * Math.sin(t + n);
  return { depth: q[2], p: at, draw: () => {
    if (q[2] > v.near - 2) return;
    const k = v.flat(q)[2];
    if (k < 2) return;
    const p = (x: number, y: number, z: number) => w.pt([x, y, z]);
    const wing = (s: number): P3[] => [p(0.2, 0.05, s * 0.09), p(0.2, 0.05 + beat * 0.24, s * 0.52), p(-0.02, beat * 0.16, s * 1.12), p(-0.12, 0.03 + beat * 0.2, s * 0.5), p(-0.18, 0.03, s * 0.08)];
    const body: P3[] = [p(0.46, 0.02, 0), p(0.3, 0.1, 0), p(-0.1, 0.09, 0), p(-0.5, 0.02, 0), p(-0.1, -0.1, 0), p(0.28, -0.07, 0)];
    pen.path([wing(-1), wing(1), body].map((f) => face(v, f)).join(''), 'lit');
    if (k > 14) pen.path([wing(-1), wing(1)].map((f) => trace(v, f.slice(0, 3))).join('') + trace(v, body, true), 'detail');
  } };
};
const gulls = (c: Ctx): Item[] => Array.from({ length: 11 }, (_, i) => {
  const { road, s, t } = c;
  const r = (k: number) => hash(i * 9 + k);
  // Some come along with the train; others are about the great boat.
  if (i < 5) return gull(c, road.side(s - 6 + i * 11 + 4 * Math.sin(t * 0.3 + i), lerp(10, 24, r(1)), lerp(6.5, 13, r(2)) + 0.8 * Math.sin(t * 0.6 + i)), road.at(s).h + 8 * Math.sin(t * 0.4 + i), i);
  const a = t * 0.22 * (i % 2 ? 1 : -1) + i * 1.3;
  return gull(c, road.side(SAIL.s + 16 * Math.cos(a), SAIL.z + 4 + 15 * Math.sin(a), 16 + 5 * r(3)), road.at(SAIL.s).h + a / DEG + (i % 2 ? 90 : -90), i);
});

/* ── The scene ─────────────────────────────────────────────────────────── */

const WHEEL_2: Stand = { ...WHEEL, s: 30, z: 16 };
const FLEET: Boat[] = [
  skipper(NETTED, 199, 42, 24, [[-3.3, 1.02, 0, 0], [2.6, 0.95, 0, 1]]), skipper(BARE, 244, 26, 198, [[-3.2, 1.02, 0, 1], [0.4, 0.86, 0, 0]]), skipper(TRAWLER, 172, -44, 12, [[2, 1.2, 0.6, 0]]),
  skipper(NETTED, 262, -62, 160), skipper(BARE, 150, -46, 40), skipper(TRAWLER, 350, -70, 172, [[1.6, 1.2, 0, 1]]), skipper(NETTED, 420, -30, 14), skipper(NETTED, 556, 64, 206), skipper(BARE, 604, -26, 20), skipper(TRAWLER, 660, 40, 150),
  skipper(BARE, 158, 74, 330),
];
/** The end of a track: a beam on two bent rails. */
const STOP = model(() => [
  ...bars([-0.84, 0.84].flatMap((z) => [...beam([-0.1, 1.9, z], [0.9, 0.5, z], 0.12, 'end'), ...beam([0, 0.5, z], [0, 1.95, z], 0.14, 'end')])),
  ...box(-0.32, -0.08, 1.18, 1.66, -1.4, 1.4, { tone: 'top' }),
], 2, 2);
const ROAD = makeRoad(640, (s) => (s > 380 ? 0.03 * soft(part(s, 380, 460)) * (1 - soft(part(s, 700, 780))) : 0));
export const SEA: Scene = {
  id: 'village', lane: () => 0, run: [[0, 10], [0.77, 364], [1, 520]],
  road: ROAD,
  stops: [[0.62, 'The span that lifts', A], [1, 'The great sail', 520]],
  keys: [
    // Up from between the engine and the train, and over the engine.
    { q: 0.06, at: [4, 3, 18], yaw: 118, pitch: 4, dist: 20, size: 62, cx: 0.5, cy: 0.58 },
    { q: 0.115, at: [9, 3.4, 10], yaw: 90, pitch: 9, dist: 40, size: 31, cx: 0.5, cy: 0.58 },
    { q: 0.18, at: [8, 2, 1], yaw: 72, pitch: 10, dist: 58, size: 21, cx: 0.44, cy: 0.6 },
    { q: 0.31, at: [6, 1, 0], yaw: 54, pitch: 7, dist: 68, size: 19, cx: 0.5, cy: 0.62 },
    { q: 0.44, at: [38, 1, 0], yaw: 31, pitch: -2, dist: 96, size: 11.6, fit: 86, cx: 0.5, cy: 0.62 },
    { q: 0.6, at: [8, 3, 0], yaw: -26, pitch: 1, dist: 58, size: 21, cx: 0.5, cy: 0.62 },
    { q: 0.76, at: [16, 3, 4], yaw: 48, pitch: 5, dist: 64, size: 18.5, fit: 50, cx: 0.48, cy: 0.62 },
    { q: 0.87, at: [22, 4, 8], yaw: 53, pitch: 4, dist: 62, size: 18.5, fit: 58, cx: 0.5, cy: 0.6 },
    // It stays with the sail, and lets the train go on behind that.
    { q: 0.94, pin: ROAD.side(SAIL.s, SAIL.z, 10), yaw: 57, pitch: 3, dist: 60, size: 22, fit: 44, cx: 0.5, cy: 0.56 },
  ],
  from: (r) => dialOf(SEA.road, WHEEL_2, r),
  to: (r) => surfaceOf(SEA.road, SAIL, r.shape),
  draw: (c) => {
    const { pen, v, w, road, s, t } = c;
    const y = lifted(s);
    // The watch on the engine's wheel, as long as no page is there to show it.
    clock.time = t;
    clock.alpha = c.slides ? 1 : 0;
    drawSun(pen, v, SUN, 1.6, 0.085);
    drawClouds(pen, v, w, t, 5);
    drawBirds(pen, v, t, road.at(s).h - 54);
    drawSea(c, LOW, SUN);
    drawIsland(c);
    const side = nearZ(c) > 0 ? 1 : -1;
    // The wall between the two halves of the shore: the one before it hides what of it is in the ground.
    drawShore(c, side > 0 ? 0 : 1);
    if (s < 420) drawModel(pen, v, ABUTMENT, { at: road.side(SHORE + 6, 0, 0), heading: road.at(SHORE).h });
    drawShore(c, side > 0 ? 1 : 0);
    const sand = (z: number, down: number) => ({ at: road.side(coast(z) + beach(z) * down, z, LOW * down) });
    const others: Item[] = [...(s > 190 ? [] : [thing(c, HUT, 52, -27, 30), thing(c, HUT, 40, -44, 80), thing(c, HUT, 66, -52, -14), thing(c, HUT, 62, 33, -28), thing(c, HUT, 74, 45, 12), thing(c, DRYING, 80, 15, 100), thing(c, DRYING, 74, -20, 66), thing(c, DRYING, 70, 46, 118), thing(c, BARE, 0, 0, -36, { ...sand(24, 0.5), roll: -7, pitch: 6 }), thing(c, NETTED, 0, 0, -48, { ...sand(37, 0.36), roll: 6, pitch: 5 }), thing(c, BARE, 0, 0, 40, { ...sand(-30, 0.5), roll: 7, pitch: 6 })]), ...boats(c, FLEET), thing(c, LIGHTHOUSE, 380, -190, 200, { at: road.side(380, -190, LOW - 0.6) })];
    const beyond = (z: number) => z * side < 0;
    // What is on the water on the other side goes behind the bridge.
    const zOf = (p: P3) => { const d = nearest(road, p, s, 520); const { p: o, h } = road.at(d); return -(p[0] - o[0]) * Math.sin(h * DEG) + (p[2] - o[2]) * Math.cos(h * DEG); };
    const [back, front]: Item[][] = [[], []];
    for (const i of others) (beyond(zOf(i.p!)) ? back : front).push(i);
    back.push(...plants(c, [{ kinds: ['palm', 'palm', 'round', 'palm'], every: 8, z: -34, wide: 34, tall: [7, 11.5], seed: 3, gaps: 0.25, herd: 4 }], { until: 62 }));
    back.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    piers(c, SHORE + 8, OVER);
    for (const d of [A - 2.6, B + 2.6]) drawModel(pen, v, BASE, { at: road.side(d, 0, 0), heading: road.at(d).h });
    deck(c, SHORE + 6, A);
    deck(c, A + 0.4, B - 0.4, y);
    deck(c, B, OVER);
    // The way is set as far as the span that is up; when that lies, beyond it as well.
    const way = ahead(c);
    const end = y > 0.02 ? Math.min(A, s + 189) : lerp(A, s + 189, soft(part(s, 238, 262)));
    way.red = [[-1, s - 260, end]];
    drawTrack(pen, v, road, s, { ...way, until: SHORE + 2 });
    drawTrack(pen, v, road, s, { ...way, bare: true, from: SHORE + 2, until: A });
    drawTrack(pen, v, road, s, { ...way, bare: true, from: A, until: B, y });
    drawTrack(pen, v, road, s, { ...way, bare: true, from: B, ahead: 640 });
    // The engine's own piece of track, and where that ends.
    if (s < 230) {
      drawTrack(pen, v, road, s, { z: 16, from: -120, until: 44, behind: 260 });
      drawModel(pen, v, STOP, { at: road.side(43.6, 16, 0) });
    }
    if (s < SHORE + 200) shade(c, 1 - part(s, SHORE - 40, SHORE));
    paint(c, [
      ...front, ...lift(c), ...gulls(c), stand(c, WHEEL_2, 'from'), sail(c, SAIL, 'to'), ...signals(c, [A - 40]),
      ...overhead(c, { side: -1, until: A - SPAN }), ...overhead(c, { side: 0, from: A - SPAN, until: A }), ...overhead(c, { side: 0, from: B, until: B + SPAN }), ...overhead(c, { side: -1, from: B + SPAN, ahead: 520 }),
      ...plants(c, [{ kinds: ['palm', 'palm', 'round'], every: 9, z: 58, wide: 26, tall: [7, 11], seed: 8, gaps: 0.3, herd: 3 }], { until: 44 }), ...plants(c, [{ kinds: ['bush', 'grass', 'grass', 'agave', 'grass'], every: 3, z: 30, wide: 20, tall: [0.4, 1.3], seed: 5, gaps: 0.4, herd: 4 }, { kinds: ['grass', 'bush', 'agave'], every: 3, z: -13, wide: 12, tall: [0.4, 1.2], seed: 6, gaps: 0.4, herd: 4 }], { until: 82 }),
    ]);
  },
};
