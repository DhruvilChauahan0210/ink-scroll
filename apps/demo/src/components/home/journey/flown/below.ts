/**
 * The country as it is from the air: plots edge to edge with their banks and
 * furrows, a river, hamlets, a road with somebody on it, and clouds to go
 * between. Simple on purpose. It is a long way down, and what there is to see
 * is how far it goes.
 */

import { box, hash, mark, pane, quad, turned, type Dab, type On } from '../built';
import type { Ctx } from '../film';
import { drawBirds, drawClouds, drawEarth, drawRidges, drawRoad, drawSun, type Item, type Road, type Surface } from '../land';
import { type Peak, range } from '../massif';
import { plant, type Plant } from '../plants';
import { FLEET, oncoming, thing } from '../props';
import { model, type Model, type Solid } from '../solid';
import { heaps } from './heaps';
import { clamp, DEG, face, lerp, part, trace, type P2, type P3, type Pen, type View } from '../stage';

/* ── Plots ─────────────────────────────────────────────────────────────── */

/** One plot: across, and along. */
const CELL: P2 = [88, 134];
const TREES: Plant[] = ['round', 'round', 'mango', 'neem', 'round', 'palm', 'banyan'];
export type Plots = { seed: number; turn?: number; /** Where nothing grows or is ploughed. */ bare?: (p: P3) => boolean; /** How many of the corners have a tree. */ trees?: number };
/** The plots there are to see, on a grid nobody has drawn quite straight. The trees at their corners come back with how near they are. */
export function plots(c: Ctx, { seed, turn = 17, bare, trees = 0.4 }: Plots): Item[] {
  const { pen, v, w, h } = c;
  const [a, b] = [Math.cos(turn * DEG), Math.sin(turn * DEG)];
  const high = Math.max(10, v.eye[1]);
  const reach = clamp(high * 17, 520, 1900) * (1 - pen.lite * 0.16);
  const at = (x: number, z: number): P3 => [x * a - z * b, 0, x * b + z * a];
  const node = (i: number, j: number): P3 => at((i + (hash(i * 31 + j * 57 + seed) - 0.5) * 0.36) * CELL[0], (j + (hash(i * 17 + j * 83 + seed + 5) - 0.5) * 0.36) * CELL[1]);
  const [ex, ez] = [v.eye[0] * a + v.eye[2] * b, v.eye[2] * a - v.eye[0] * b];
  /** Near, further, and where the haze begins. */
  const [fields, dark, woods, bunds] = [['', '', ''], ['', '', ''], ['', '', ''], ['', '', '']];
  let rows = '';
  // A wood is a flat top on its own shade: that is one from the air only, and from the ground a slab in the sky.
  const over = part(v.eye[1], 15, 34);
  const out: Item[] = [];
  for (let i = Math.floor((ex - reach) / CELL[0]); i * CELL[0] < ex + reach; i++) for (let j = Math.floor((ez - reach) / CELL[1]); j * CELL[1] < ez + reach; j++) {
    const m = at((i + 0.5) * CELL[0], (j + 0.5) * CELL[1]);
    const off = Math.hypot(m[0] - v.eye[0], m[2] - v.eye[2]);
    if (off > reach || bare?.(m)) continue;
    const t = v.turn(m);
    if (t[2] > v.near + 88) continue;
    let k = 40;
    if (t[2] < v.near - 88) { const [x, y, q] = v.flat(t); const r = 96 * q; if (x < -r || x > w + r || y < -r || y > h + r) continue; k = q; }
    /** How deep it is on the screen: far off a plot is a sliver. */
    const deep = k * CELL[0] * (high / Math.hypot(off, high));
    const ring = off < reach * 0.42 ? 0 : off < reach * 0.74 ? 1 : 2;
    const q = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)];
    const id = hash(i * 7.3 + j * 13.1 + seed * 3.7);
    if (id < 0.3) fields[ring] += face(v, q);
    else if (id < 0.44) dark[ring] += face(v, q);
    else if (id < 0.5 && deep > 3 && over > 0) {
      // A wood: its edge goes in and out, and it stands as high as it is.
      const edge = q.flatMap((p, e) => { const n = q[(e + 1) % 4]; return Array.from({ length: 6 }, (_, s): P3 => { const u = s / 6; const o = (hash(id * 99 + e * 7 + s) - 0.3) * 9; return [lerp(p[0], n[0], u) + (m[0] - p[0]) * 0.02 * o, 7 + 4 * hash(id * 51 + e * 5 + s), lerp(p[2], n[2], u) + (m[2] - p[2]) * 0.02 * o]; }); });
      woods[ring] += face(v, edge.map(([x, , z]): P3 => [x, 0, z])) + face(v, edge);
    }
    if (deep > 2.4) bunds[ring] += trace(v, [q[0], q[1]]) + trace(v, [q[0], q[3]]);
    if (!ring && deep > 30 && id > 0.5 && pen.lite < 2) {
      const mix = (p: P3, n: P3, u: number): P3 => [lerp(p[0], n[0], u), 0, lerp(p[2], n[2], u)];
      const n = deep > 90 ? 11 : 6;
      for (let r = 1; r < n; r++) rows += id > 0.74 ? trace(v, [mix(q[0], q[3], r / n), mix(q[1], q[2], r / n)]) : trace(v, [mix(q[0], q[1], r / n), mix(q[3], q[2], r / n)]);
    }
    if (off < 560 && hash(i * 5.1 + j * 9.7 + seed) < trees) {
      const n = Math.abs(i * 7 + j * 13 + seed);
      const it = plant(pen, v, w, TREES[n % TREES.length], n, q[0], lerp(8, 13.5, hash(n + 3)));
      if (it) out.push(it);
    }
  }
  const FADE = [1, 0.7, 0.36];
  for (const r of [2, 1, 0]) { pen.path(fields[r], 'field', FADE[r]); pen.path(dark[r], 'ground', FADE[r] * 0.8); }
  pen.path(rows, 'thin', 0.26);
  for (const r of [2, 1, 0]) { pen.path(bunds[r], 'thin', FADE[r] * 0.5); pen.path(woods[r], 'leaf-far', FADE[r] * over); }
  return out;
}

/* ── Water ─────────────────────────────────────────────────────────────── */

/** Where it goes under the road, how far to either side of square, and how wide it is. */
export type River = { s: number; turn?: number; wide?: number; seed?: number };
function drawRiver(pen: Pen, v: View, road: Road, t: number, { s, turn = 20, wide = 46, seed = 0 }: River) {
  const { p, h } = road.at(s);
  const [c, n] = [Math.cos((h + 90 + turn) * DEG), Math.sin((h + 90 + turn) * DEG)];
  const at = (d: number, z: number): P3 => { const o = 46 * Math.sin(d / 190 + seed) + 18 * Math.sin(d / 71 + seed * 3) - 46 * Math.sin(seed) - 18 * Math.sin(seed * 3) + z * wide * (1 + 0.24 * Math.sin(d / 120 + seed)) * 0.5; return [p[0] + c * d - n * o, 0.02, p[2] + n * d + c * o]; };
  const run = [-1500, -1100, -800, -600, ...Array.from({ length: 31 }, (_, i) => -450 + i * 30), 600, 800, 1100, 1500];
  const banks = [-1, 1].map((z) => run.map((d) => at(d, z)));
  pen.path(face(v, [...banks[0], ...[...banks[1]].reverse()]), 'glass');
  pen.path(banks.map((l) => trace(v, l)).join(''), 'detail', 0.7);
  // What runs down it.
  let lines = '';
  for (let i = 0; i < 46; i++) {
    const d = ((((i * 61 + t * 5 * (0.7 + 0.6 * hash(i))) % 1500) + 1500) % 1500) - 750;
    const z = (hash(i * 3 + 1) - 0.5) * 1.7;
    lines += trace(v, [0, 9, 18, 27].map((o) => at(d + o * (0.6 + hash(i + 9)), z)));
  }
  pen.path(lines, 'thin', 0.42);
}

/* ── Hamlets ───────────────────────────────────────────────────────────── */

/** Houses with flat roofs round a yard or two, a tank on some of them, and a small temple. */
const hamlet = (seed: number): Model => model(() => {
  const r = (n: number) => hash(seed * 41.3 + n * 7.7);
  const yard = Math.floor(r(1) * 4) * 3 + 1;
  return Array.from({ length: 12 }).flatMap((_, n): Solid[] => {
    const [x, z] = [(Math.floor(n / 3) - 1.5) * 15 + (r(n + 20) - 0.5) * 4, ((n % 3) - 1) * 15 + (r(n + 40) - 0.5) * 4];
    if (n === yard) return [...box(x - 4.4, x + 4.4, 0, 0.8, z - 4.4, z + 4.4), ...turned(x, z, [[4, 0.8], [3.9, 3.4], [3.2, 6], [2.1, 8.4], [0.9, 10.2], [0.1, 11.4]], { n: 4, flat: true, from: 45, tone: 'end' })];
    if (r(n + 5) < 0.16) return [];
    const [l, d, y] = [lerp(4, 6, r(n + 60)), lerp(3.4, 5, r(n + 80)), r(n + 100) > 0.62 ? 6.3 : 3.3];
    const front: On = (u, up) => [x + u, up, z + d];
    const side: On = (u, up) => [x + l, up, z - u];
    const holes = (on: On, half: number): Dab[] => [pane(on, -0.5, 0.5, 0, 2.1, 'lit'), ...[-1, 1].map((q) => pane(on, q * half * 0.62 - 0.55, q * half * 0.62 + 0.55, 1, 2.1)), ...(y > 4 ? [-0.6, 0, 0.6].map((q) => pane(on, q * half - 0.55, q * half + 0.55, 4, 5.2)) : [])];
    return [
      ...box(x - l, x + l, 0, y, z - d, z + d, { front: [...holes(front, l), mark(front(-l, y - 0.45), front(l, y - 0.45))], right: [...holes(side, d), mark(side(-d, y - 0.45), side(d, y - 0.45))], top: [{ pts: quad((u, o) => [x + u, y, z - o], 0.35 - l, l - 0.35, 0.35 - d, d - 0.35), fill: 'side', ink: 'line', close: true }] }),
      ...(r(n + 120) > 0.5 ? box(x - l + 0.8, x - l + 3.4, y, y + 2.3, z - d + 0.6, z - d + 3) : []),
      ...(r(n + 140) > 0.45 ? turned(x + l - 1.5, z + d * 0.2, [[0.75, y], [0.75, y + 1.3], [0.3, y + 1.6]], { n: 8, tone: 'top' }) : []),
    ];
  });
}, 64, 12);
export const HAMLETS = [1, 2, 3].map(hamlet);
/** Hamlets by the road: how far along, how far from it, which, and how it is turned. */
export type Place = [s: number, z: number, which: number, turn: number];
export const places = (c: Ctx, list: Place[]): Item[] => list.filter(([s]) => s > c.s - 420 && s < c.s + 1100).map(([s, z, which, turn]) => thing(c, HAMLETS[which], s, z, turn));

/* ── Clouds ────────────────────────────────────────────────────────────── */

/** One cloud, a heap like all of them, and always broadside on. `r` is half its width, in metres. */
export const cloud = (c: Ctx, p: P3, r: number, seed: number, alpha = 1): Item => {
  const { v, w, h } = c;
  const t = v.turn(p);
  return { depth: t[2], draw: () => {
    const [x, y, k] = v.flat(t);
    const u = r * k;
    // Gone before you would be in it; and one that would be over your head goes up out of the picture, and does not hang into it from above.
    const [rise, span] = [Math.atan2(p[1] - v.eye[1], Math.hypot(p[0] - v.eye[0], p[2] - v.eye[2])) / DEG, Math.max(w, h * 1.2)];
    const there = alpha * part(v.near - t[2], r * 0.4, r * 1.5);
    const off = part(u, span * 0.07, span * 0.2) * part(rise, 4, 16);
    if (there > 0.02 && u > 5) heaps(c, [{ n: seed, x, y: y - u * 1.3 * off, u, up: 0.5, down: 0.24, line: there }], { solid: part(there, 0.3, 1) });
  } };
};
/** Clouds along the way, now on one side of it and now on the other. */
export const clouds = (c: Ctx, o: { every: number; seed: number; y: P2; z: P2; r: P2; from?: number; until?: number; ahead?: number }): Item[] => {
  const { every, seed, y, z, r, from = -Infinity, until = Infinity, ahead = 1000 } = o;
  const out: Item[] = [];
  for (let k = Math.ceil((c.s - 260) / every); k * every < c.s + ahead; k++) {
    const n = Math.abs(k * 7 + seed * 131);
    const s = k * every + (hash(n) - 0.5) * every * 0.6;
    if (s < from || s > until) continue;
    out.push(cloud(c, c.road.side(s, (k % 2 ? 1 : -1) * lerp(...z, hash(n + 1)), lerp(...y, hash(n + 2))), lerp(...r, hash(n + 3)), n % 97, 1 - part(s - c.s, ahead * 0.7, ahead)));
  }
  return out;
};
/* ── All of it ─────────────────────────────────────────────────────────── */

export type Sky = Plots & { ridges?: number; /** The way a valley goes through the hills. */ valley?: number; sun?: P2; /** How large the sun is, to the length of the lens. */ disc?: number; birds?: boolean; far?: number; river?: River; road?: Surface | false; dim?: number };
/** Sky, hills, plots, water and the road, with what is on it: everything under you. */
export const land = (c: Ctx, o: Sky): Item[] => {
  const { pen, v, w, h, t, road, s } = c;
  const sky = c.sky ?? 1;
  if (o.sun) drawSun(pen, v, o.sun[0], o.sun[1], o.disc ?? 0.075);
  if (o.far !== 0) drawClouds(pen, v, w, t, o.seed, (o.far ?? 0.8) * sky);
  if (o.birds) drawBirds(pen, v, t, road.at(s).h + 14, sky);
  // They stand as far over the horizon from up here as they do from the road.
  drawRidges(pen, v, w, o.seed * 7 + 3, ((o.ridges ?? 1) * 1.7 + v.eye[1] / 130) * lerp(0.42, 1, sky), o.valley);
  drawEarth(pen, v, w, h);
  const trees = plots(c, o);
  if (o.river) drawRiver(pen, v, road, t, o.river);
  if (o.road !== false) drawRoad(pen, v, road, s, { ahead: 1100, behind: 320, ...o.road });
  return trees;
};
/** Whoever is down there on the road, in both directions. */
export const traffic = (c: Ctx, o: { seed: number; every?: number; from?: number; until?: number; fleet?: Model[] }): Item[] => {
  const { seed, every = 74, from, until, fleet = FLEET } = o;
  const both = { every, from, until, fleet, ahead: 520 * (1 - c.pen.lite * 0.2), behind: 240 };
  return [...oncoming(c, { ...both, seed }), ...oncoming(c, { ...both, seed: seed + 5, z: -1.9, away: true, pace: 12, every: every * 1.4 })];
};

/* ── Mountains to fly between ──────────────────────────────────────────── */

/** Peaks, their faces to +z: a wall of them on the left; turned round, on the right. */
const chain = (list: Omit<Peak, 'at'>[], at: P3[]): Model => model(() => range(list.map((p, i) => ({ ...p, at: at[i] }))), 700, 230);
export const RANGES = [
  chain([{ wide: 128, spurs: 6, seed: 3, pines: 0.5 }, { wide: 170, spurs: 8, seed: 11, pines: 0.4 }, { wide: 140, spurs: 7, seed: 23, pines: 0.45 }, { wide: 190, spurs: 8, seed: 31, pines: 0.3 }], [[-250, 128, -40], [-60, 196, -120], [120, 150, -50], [290, 212, -140]]),
  chain([{ wide: 150, spurs: 7, seed: 47, pines: 0.45 }, { wide: 180, spurs: 8, seed: 59, pines: 0.35 }, { wide: 130, spurs: 6, seed: 71, pines: 0.5 }], [[-220, 158, -70], [-10, 206, -130], [200, 140, -50]]),
];
