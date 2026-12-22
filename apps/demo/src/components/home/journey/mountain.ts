/**
 * A road cut into a mountain: the rock over it on the left, the valley under it
 * on the right. All of it is one surface, laid out once in columns along the
 * road, that starts and ends flat on the ground. A frame paints it from the far
 * column to the near one, and each column from its far side to its near one, with
 * the road and whatever stands on it in their turn: so nothing is seen through.
 */

import { drawRoad, EDGE, hash, type Item, type Road } from './land';
import { plant, type Plant } from './plants';
import { brick, letter, line, model, patch } from './solid';
import { clamp, DEG, face, lens, lerp, part, reach, ruled, soft, trace, unreach, type Ink, type Lens, type P3, type Pen, type View } from './stage';
import { prism } from './traffic';

/** Metres to a column: a dash of the road starts on each, and three painted stones stand on it. */
const LONG = 9;
/** Where the ground beside the road starts, right and left. */
const [LIP, FOOT] = [EDGE + 1.5, -5.7];

type Plane = { n: P3; d: number };
type Facet = Plane & {
  pts: P3[]; ink: Ink;
  /** Its edges towards the start of the road and the end of it, and the one along its top or its foot. */
  a?: P3[]; b?: P3[]; along?: P3[];
  /** Beds and joints in the rock, courses in a wall: for close to. */
  fine: P3[][];
  /** Its edges are a change of slope, not a corner: a faint line. */
  soft?: boolean;
  /** The same of its two ends alone: the next face runs nearly the same way. */
  even?: [a: boolean, b: boolean];
};
type Tree = { kind: Plant; id: number; p: P3; tall: number };
/** Half a column: the bands of the hill from the road up, and of the valley from the road down. */
type Slice = { hill: Facet[][]; vale: Facet[][]; /** What of the hill can hide things, from its foot up. */ solid: Facet[] };
type Column = {
  mid: P3; out: P3; grown: { hill: Tree[][]; vale: Tree[][] }; stones: P3[][]; road: P3[];
  /** The rock at its two ends and its middle, foot to brow; and the corners of the slope above, trees and all, and of the one below. */
  ribs: P3[][]; crown: P3[]; bank: P3[];
  balls: { hill: [P3, number]; vale: [P3, number] };
};
export type Hill = { from: number; until: number; seed?: number; /** Stretches where the foot of the rock is held by a wall. */ held?: [number, number][] };
type Laid = { from: number; columns: Column[]; slices: Slice[] };

const over = (p: P3, { n, d }: Plane) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d;
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const less = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** The flat a four-cornered face lies nearest to, turned towards `side`. */
const flatOf = (p: P3[], side: P3): Plane => {
  const [u, w] = [less(p[2], p[0]), less(p[3], p[1])];
  let n: P3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const l = (Math.hypot(...n) || 1) * (dot(n, side) < 0 ? -1 : 1);
  n = [n[0] / l, n[1] / l, n[2] / l];
  return { n, d: (dot(n, p[0]) + dot(n, p[1]) + dot(n, p[2]) + dot(n, p[3])) / 4 };
};
/** The light: from behind the car, over its right shoulder. */
const LIGHT: P3 = [-0.62, 0.42, 0.66];
/** Slow noise, 0 … 1. */
const wave = (x: number, seed: number) => { const k = Math.floor(x); return lerp(hash(k + seed * 57), hash(k + 1 + seed * 57), soft(x - k)); };

function lay(road: Road, { from, until, seed = 0, held = [] }: Hill): Laid {
  const N = Math.round((until - from) / LONG);
  const step = LONG / 2;
  const r = (i: number, n: number) => hash(i * 41 + n * 13 + seed * 997);
  const rise = (s: number) => soft(part(s, from + 2, from + 40)) * (1 - soft(part(s, until - 44, until - 3)));
  const fall = (s: number) => 34 * part(s, from, from + 74) ** 0.8 * (1 - part(s, until - 70, until)) ** 0.8;
  /** Metres right of the road and up from it, at each level: noses of rock and the notches between them, by turns. */
  const hills = Array.from({ length: 2 * N + 1 }, (_, i): [number, number, number][] => {
    const up = rise(from + i * step);
    const rough = lerp(0.3, 1, up);
    const o = (n: number) => rough * (i % 2 ? 0.6 + 0.8 * r(i, n) : 0.42 * r(i, n));
    const j = (n: number, m = 2.6) => (r(i, n) - 0.5) * m * rough;
    const a = lerp(3.8, 6.8, wave(i / 3.7, seed + 1)) * up;
    const b = lerp(6, 11.5, wave(i / 4.6, seed + 2)) * up;
    const z1 = 6.1 + 1.1 * o(1), z2 = z1 + 0.35 + 0.9 * o(2), z3 = z2 + 1.3 + 2 * r(i, 3), z4 = z3 + 0.4 + 1.7 * o(4), z5 = z4 + 0.6 + 1.6 * o(5);
    return [
      [0, -5.85 - 0.3 * o(0), 0], [j(6), -z1, a * lerp(0.36, 0.62, r(i, 7))], [j(6) + j(16, 1.4), -z2, a], [j(6), -z3, a + 0.4 * up], [j(8), -z4, a + b * lerp(0.36, 0.64, r(i, 9))], [j(8) + j(18, 1.8), -z5, a + b],
      [0, -z5 - lerp(7, 13, wave(i / 3.1, seed + 4)), a + b + lerp(4, 8, wave(i / 2.6, seed + 5)) * up], [0, -41 - 7 * wave(i / 3.4, seed + 6), a + b + lerp(11, 20, wave(i / 3, seed + 3)) * up], [0, -84, 0],
    ];
  });
  const vales = Array.from({ length: 2 * N + 1 }, (_, i): [number, number, number][] => {
    const d = fall(from + i * step);
    const low = (y: number) => -Math.min(y, d);
    return [[0, LIP, 0], [0, 6.1, low(4.4)], [0, 11.5 + 3 * r(i, 20), low(9.5 + 2.5 * r(i, 21))], [0, 25 + 6 * r(i, 22), low(19 + 5 * r(i, 23))], [0, 48 + 10 * r(i, 24), -d]];
  });
  const at = (list: [number, number, number][][], i: number, l: number) => { const [ds, z, y] = list[i][l]; return road.side(from + i * step + ds, z, y); };
  /** How high the ground is beside the road: what grows there stands on it. */
  const ground = (list: [number, number, number][][], s: number, z: number) => {
    const x = clamp((s - from) / step, 0, 2 * N - 0.001);
    const i = Math.floor(x);
    const y = [i, i + 1].map((n) => {
      const p = list[n];
      for (let l = 1; l < p.length; l++) if (Math.abs(p[l][1]) >= Math.abs(z)) return lerp(p[l - 1][2], p[l][2], part(Math.abs(z), Math.abs(p[l - 1][1]), Math.abs(p[l][1])));
      return p[p.length - 1][2];
    });
    return lerp(y[0], y[1], x - i);
  };
  const sideOf = (h: number, x: number, y: number): P3 => { const a = road.at(from + (h + 0.5) * step).h * DEG; return [-Math.sin(a) * x, y, Math.cos(a) * x]; };
  const facet = (pts: P3[], side: P3, ink: Ink | 'soil' | null, o: Partial<Facet> = {}): Facet => {
    const f = flatOf(pts, side);
    const lit = dot(f.n, LIGHT);
    return { ...f, pts, ink: ink === 'soil' ? (lit > 0.86 ? 'side' : lit > 0.62 ? 'end' : 'field') : ink ?? (lit > 0.79 ? 'side' : lit > 0.6 ? 'end' : 'dark'), fine: [], ...o };
  };
  /** Beds of rock run through it from face to face, dipping a little: here is where they cross this one. */
  const beds = (h: number, l: number, i: number) => {
    const out: P3[][] = [];
    const [p, q] = [hills[h], hills[h + 1]];
    for (let n = 0; n < 16; n++) {
      if (r(h * 3 + l, 30 + n) < 0.3) continue;
      const cut = (k: number, e: [number, number, number][]) => { const y = n * 1.25 + 0.7 + 0.11 * k + 0.5 * wave(k / 2.3 + n * 9, 5); return (y - e[l][2]) / (e[l + 1][2] - e[l][2]); };
      const [u, w] = [cut(h, p), cut(h + 1, q)];
      if (!(u > 0.04 && u < 0.96 && w > 0.04 && w < 0.96)) continue;
      const [a, b] = [mix(at(hills, h, l), at(hills, h, l + 1), u), mix(at(hills, h + 1, l), at(hills, h + 1, l + 1), w)];
      const t = r(h * 5 + n, 60 + i);
      out.push(t < 0.35 ? [a, mix(a, b, 0.3 + t)] : t > 0.75 ? [mix(a, b, t - 0.45), b] : [a, b]);
    }
    // A joint or two down it.
    if (r(h, 70 + l) > 0.4) { const t = lerp(0.3, 0.7, r(h, 80 + l)); const p2 = (u: number, w: number) => mix(mix(at(hills, h, l), at(hills, h + 1, l), t + w), mix(at(hills, h, l + 1), at(hills, h + 1, l + 1), t + w), u); out.push([p2(1, 0), p2(0.6, 0.07), p2(0.25, -0.04)]); }
    return out;
  };
  const walled = (h: number) => held.some(([a, b]) => from + h * step >= a - 0.01 && from + (h + 1) * step <= b + 0.01);
  const slice = (h: number): Omit<Slice, 'solid'> => {
    const [P, V] = [(l: number, k = 0) => at(hills, h + k, l), (l: number, k = 0) => at(vales, h + k, l)];
    const [s0, s1] = [from + h * step, from + (h + 1) * step];
    const [right, back] = [sideOf(h, 1, 0.5), sideOf(h, -0.4, 1)];
    const quad = (f: (l: number, k?: number) => P3, l: number) => [f(l), f(l, 1), f(l + 1, 1), f(l + 1)];
    const rock = (l: number, along: boolean) => { const q = quad(P, l); return facet(q, right, null, { a: [q[0], q[3]], b: [q[1], q[2]], fine: beds(h, l, l), along: along ? [q[3], q[2]] : undefined }); };
    const slope = (l: number, ink: Ink | 'soil', more: Partial<Facet>, side = right) => { const q = quad(P, l); return facet(q, side, ink, { along: [q[3], q[2]], ...more }); };
    const wall: Facet[] = [];
    if (walled(h)) {
      const W = (s: number, z: number, y: number) => road.side(s, z, y);
      const [f, b, t] = [-5.5, -6.1, 1.7];
      const fine = [0.45, 0.9, 1.35].map((y): P3[] => [W(s0, f, y), W(s1, f, y)]);
      for (let c = 0; c < 4; c++) for (let n = 0; n < 3; n++) { const s = s0 + (n + (c % 2 ? 0.75 : 0.25)) * 1.5; fine.push([W(s, f, c * 0.45), W(s, f, Math.min(t, (c + 1) * 0.45))]); }
      wall.push(
        facet([W(s0, f, t), W(s1, f, t), W(s1, b, t), W(s0, b, t)], [0, 1, 0], 'top'),
        ...(walled(h - 1) ? [] : [facet([W(s0, f, 0), W(s0, b, 0), W(s0, b, t), W(s0, f, t)], less(W(s0, 0, 0), W(s1, 0, 0)), 'end')]),
        ...(walled(h + 1) ? [] : [facet([W(s1, f, 0), W(s1, b, 0), W(s1, b, t), W(s1, f, t)], less(W(s1, 0, 0), W(s0, 0, 0)), 'dark')]),
        facet([W(s0, f, 0), W(s1, f, 0), W(s1, f, t), W(s0, f, t)], right, 'side', { along: [W(s0, f, t), W(s1, f, t)], fine }),
      );
    }
    const stones: P3[][] = [0.27, 0.52, 0.77].map((u) => [mix(V(0), V(1), u), mix(V(0, 1), V(1, 1), u)]);
    for (let c = 0; c < 4; c++) for (let n = 0; n < 3; n++) { const t = (n + (c % 2 ? 0.75 : 0.25)) / 3; stones.push([mix(mix(V(0), V(0, 1), t), mix(V(1), V(1, 1), t), c * 0.25), mix(mix(V(0), V(0, 1), t), mix(V(1), V(1, 1), t), (c + 1) * 0.25)]); }
    const down = (l: number, ink: Ink, more: Partial<Facet>) => { const q = quad(V, l); return facet(q, right, ink, { along: [q[3], q[2]], ...more }); };
    const scree = (l: number): P3[][] => [0, 1].flatMap((n) => { if (r(h * 2 + n, 90 + l) < 0.35) return []; const q = (u: number, w: number) => mix(mix(V(l), V(l, 1), u), mix(V(l + 1), V(l + 1, 1), u), w); const [u, w] = [0.1 + 0.55 * r(h + n * 9, 91 + l), 0.1 + 0.6 * r(h + n * 9, 92 + l)]; return [[q(u, w), q(u + 0.09, w + 0.08), q(u + 0.26, w + 0.05), q(u + 0.32, w + 0.16)]]; });
    return {
      hill: [wall, [rock(1, true), rock(0, false)], [slope(2, 'top', { soft: true }, [0, 1, 0])], [rock(4, true), rock(3, false)], [slope(5, 'soil', { soft: true })], [slope(6, 'soil', {})], [slope(7, 'dark', { along: undefined }, back)]],
      vale: [[down(0, 'side', { fine: stones })], [down(1, 'end', { soft: true, fine: scree(1) })], [down(2, 'field', { soft: true, fine: scree(2) })], [down(3, 'field', { soft: true })], []],
    };
  };
  const tree = (list: [number, number, number][][], s: number, z: number, kind: Plant, tall: number, id: number): Tree => ({ kind, id, tall, p: road.side(s, z, ground(list, s, z)) });
  /** Two pines of every three: room between them, and the same ones whatever the machine can do. */
  const thin = (list: Tree[]) => list.filter((t) => t.kind !== 'pine' || t.id % 3 > 0);
  const columns = Array.from({ length: N }, (_, k): Column => {
    const [s0, s] = [from + k * LONG, from + (k + 0.5) * LONG];
    const h = road.at(s).h * DEG;
    const grown = { hill: Array.from({ length: 7 }, (): Tree[] => []), vale: Array.from({ length: 5 }, (): Tree[] => []) };
    const spot = (n: number) => s0 + r(k * 9 + n, 100) * LONG;
    const [up, deep] = [rise(s), fall(s)];
    if (!walled(k * 2) && r(k, 104) > 0.25) { const x = spot(8); const q = r(k, 105); grown.hill[0].push(tree(hills, x, -5.6, q > 0.45 ? 'rock' : 'grass', 0.35 + 0.45 * q, k + seed)); }
    for (let n = 0; n < 9; n++) {
      const [x, id, q] = [spot(n), k * 9 + n + seed, r(k * 9 + n, 101)];
      const i = clamp(Math.round((x - from) / step), 0, 2 * N);
      const [u, w] = [hills[i], vales[i]];
      // On the ledge, what finds room; on the slope over the rock, pines; one or two right at the brink.
      if (n < 3 && up > 0.3) grown.hill[2].push(tree(hills, x, lerp(u[2][1], u[3][1], 0.35 + 0.5 * q), n === 0 && q > 0.55 ? 'pine' : q > 0.5 ? 'bush' : 'grass', n === 0 && q > 0.55 ? 2.4 + 1.8 * q : 0.5 + 0.5 * q, id));
      else if (n < 5 && up > 0.12) grown.hill[4].push(tree(hills, x, lerp(u[5][1], u[6][1], n < 4 ? 0.12 + 0.2 * q : 0.35 + 0.6 * q), 'pine', lerp(5, 9, r(id, 102)), id));
      else if (n < 7 && up > 0.12) grown.hill[5].push(tree(hills, x, lerp(u[6][1], u[7][1], 0.1 + 0.8 * q), 'pine', lerp(6, 10, r(id, 102)), id));
      if (n < 2) grown.vale[1].push(tree(vales, x, lerp(w[1][1], w[2][1], 0.3 + 0.6 * q), q > 0.6 ? 'rock' : 'bush', 0.6 + 0.8 * q, id + 3));
      else if (n < 4) grown.vale[2].push(tree(vales, x, lerp(w[2][1], w[3][1], 0.15 + 0.75 * q), 'pine', lerp(5.5, 8.5, r(id, 103)), id + 3));
      else if (n < 6) grown.vale[3].push(tree(vales, x, lerp(w[3][1], w[4][1], 0.1 + 0.8 * q), 'pine', lerp(6, 10, r(id, 103)), id + 3));
      else if (n < 8 && deep > 6) grown.vale[4].push(tree(vales, x, 58 + 40 * q, q > 0.7 ? 'round' : 'pine', lerp(7, 11, r(id, 103)), id + 3));
    }
    const [z0, z1, tall] = [4.7, 5.15, 0.62];
    const stones = deep < 0.05 ? [] : [0, 1, 2].map((n) => { const a = s0 + 0.6 + n * 3; return [[a, z0, 0], [a + 1.9, z0, 0], [a + 1.9, z1, 0], [a, z1, 0], [a, z0, tall], [a + 1.9, z0, tall], [a + 1.9, z1, tall], [a, z1, tall], [a + 0.63, 0, 0], [a + 1.27, 0, 0]].map(([d, z, y]) => road.side(d, z, y)); });
    return {
      mid: road.side(s, 0), out: [-Math.sin(h), 0, Math.cos(h)], grown: { hill: grown.hill.map(thin), vale: grown.vale.map(thin) }, stones, road: [road.side(s0, -6.2), road.side(s0 + LONG, -6.2), road.side(s0 + LONG, LIP), road.side(s0, LIP)],
      ribs: [0, 1, 2].map((n) => [0, 1, 2, 3, 4, 5].map((l) => at(hills, k * 2 + n, l))),
      crown: [0, 1, 2].flatMap((n) => { const [a, b, c] = [5, 6, 7].map((l) => at(hills, k * 2 + n, l)); return [a, b, c, [b[0], b[1] + 10, b[2]] as P3, [c[0], c[1] + 11, c[2]] as P3]; }),
      bank: [0, 2].flatMap((n) => [0, 1, 2, 3, 4].map((l) => at(vales, k * 2 + n, l))),
      balls: { hill: [road.side(s, -26, 14), 30], vale: [road.side(s, 40, -14), 46] },
    };
  });
  const slices = Array.from({ length: 2 * N }, (_, h): Slice => { const q = slice(h); return { ...q, solid: [1, 2, 3, 4, 5, 6].flatMap((b) => [...q.hill[b]].reverse()) }; });
  slices.forEach((q, h) => q.hill.forEach((band, b) => band.forEach((f, n) => { const g = slices[h + 1]?.hill[b][n]; if (b === 1 || b === 3) { const even = !!g && dot(f.n, g.n) > 0.94; f.even = [f.even?.[0] ?? false, even]; if (g) g.even = [even, false]; } })));
  return { from, columns, slices };
}

/* ── Painting it ───────────────────────────────────────────────────────── */

/** Something on the road, from its tail to its nose, `z` right of the middle. */
export type Ride = { from: number; until: number; z: number; draw: () => void };
/** Something small at the side of it. */
export type Post = { s: number; z: number; draw: () => void };
/** The level country before the mountain or after it: its ground, and what stands on that. */
export type Flat = { ground: () => void; items: Item[] };

type Sheet = { pen: Pen; v: View; w: number; h: number; road: Road; s: number };
/** Columns next to one another, their road painted in one go: `under` it what it hides, `over` it what stands on it or hangs below. */
type Part = { near: number; kind: number; ks: number[]; under: Key[]; over: Key[] };
type Key = { key: number; draw: () => void };

const known = new Map<Road, Laid>();
/** How far out each band of the valley starts. */
const BANDS = [LIP, 6.1, 13, 28, 53];
/** Pixels between those lines, and how high and how low the rock reaches on each. */
const STRIP = 12;
let [brow, foot] = [new Float32Array(0), new Float32Array(0)];
const [QX, QY] = [new Float32Array(4), new Float32Array(4)];

/** The hills on the other side of the valley, woods along their foot: in world metres, for they do not follow the road. */
const ACROSS: [x: number, z: number, y: number][] = [[-90, 96, 0], [-40, 128, 9], [20, 158, 17], [70, 170, 13], [130, 182, 25], [185, 176, 20], [240, 170, 31], [300, 150, 24], [350, 140, 33], [410, 126, 21], [470, 96, 27], [530, 60, 16], [600, 20, 0]];
const WOODS = Array.from({ length: 190 }, (_, i): P3 => {
  // Spires, now close together and now apart, and lower towards both ends.
  const u = clamp((i + 0.8 * hash(i * 3)) / 190, 0, 0.999) * (ACROSS.length - 1);
  const [a, b] = [ACROSS[Math.floor(u)], ACROSS[Math.floor(u) + 1]];
  const [x, z, y] = [0, 1, 2].map((n) => lerp(a[n], b[n], u % 1));
  return [x, y * lerp(0.3, 0.5, wave(i / 17, 7)) + (i % 2 ? 2 + 8 * hash(i) * wave(i / 9, 3) : -1) * Math.min(1, y / 8), z - 9];
});
export function across(pen: Pen, v: View) {
  const hill = ACROSS.map(([x, z, y]): P3 => [x, y, z]);
  for (const [top, ink, o] of [[hill, 'end', 0.5], [WOODS, 'field', 0.34]] as [P3[], Ink, number][]) {
    pen.path(face(v, [...top, ...top.map(([x, , z]): P3 => [x, -40, z]).reverse()]), ink);
    pen.path(trace(v, top), 'detail', o);
  }
}

/** The whole pass, from its far end to its near one. */
export function mountain({ pen, v, w, h, road, s }: Sheet, hill: Hill, o: { rides: Ride[]; posts: Post[]; flat: [Flat, Flat] }) {
  let laid = known.get(road);
  if (!laid) known.set(road, (laid = lay(road, hill)));
  const { from, columns, slices } = laid;
  const N = columns.length;
  const l = lens(v, (p) => p);
  const { eye } = v;
  // The column the camera is beside: -1 is the country before the mountain, N the country after it.
  let ke = N;
  for (let k = 0; k <= N; k++) {
    const { p, h: a } = road.at(from + k * LONG);
    if ((eye[0] - p[0]) * Math.cos(a * DEG) + (eye[2] - p[2]) * Math.sin(a * DEG) < 0) { ke = k - 1; break; }
  }
  const columnOf = (d: number) => clamp(Math.floor((d - from) / LONG), -1, N);
  const rank = (k: number) => Math.abs(k - ke);
  /** How far right of the road the camera is, measured where column k is. */
  const aside = columns.map((c) => dot(less(eye, c.mid), c.out));

  const parts: Part[] = [];
  const home = new Map<number, Part>();
  for (const way of [1, -1]) {
    let run: Part | null = null;
    for (let k = way > 0 ? ke : ke - 1; k >= -1 && k <= N; k += way) {
      const near = rank(k);
      const kind = k < 0 || k === N ? 2 : aside[k] > LIP ? 1 : 0;
      if (!run || kind > 1 || kind !== run.kind || near - run.near > Math.max(1, run.near * 0.6)) parts.push((run = { near, kind, ks: [], under: [], over: [] }));
      run.ks.push(k);
      home.set(k, run);
    }
  }
  /** What is further to the side goes first, seen from where the camera is. */
  const stand = (k: number, z: number) => 40 - Math.min(15, Math.abs(z - (aside[k] ?? 0)) * 0.4);
  const rides = o.rides.map((r) => {
    const [a, b] = [columnOf(r.from), columnOf(r.until)];
    const k = clamp(ke, a, b);
    return { ...r, a, b, k, slot: stand(clamp(k, 0, N - 1), r.z) };
  });
  // Side by side, the one on the camera's side of the other is painted last; one behind the other, the nearer.
  rides.sort((p, q) => {
    if (p.until < q.from || q.until < p.from) { const [front, back] = p.from > q.until ? [p, q] : [q, p]; const m = road.at((front.from + back.until) / 2); const nose = (eye[0] - m.p[0]) * Math.cos(m.h * DEG) + (eye[2] - m.p[2]) * Math.sin(m.h * DEG) > 0; return (p === front) === nose ? 1 : -1; }
    return p.slot - q.slot;
  });
  rides.forEach((r, i) => { const p = rides[i - 1]; if (p && (rank(r.k) > rank(p.k) || (rank(r.k) === rank(p.k) && r.slot <= p.slot))) { r.k = p.k; r.slot = p.slot + 0.05; } });
  /** A thing between the camera and something long is painted after all of it, wherever along it that is. */
  const put = (k: number, slot: number, draw: () => void) => {
    let [to, by] = [k, slot];
    for (const r of rides) if (k >= r.a && k <= r.b && slot > r.slot && rank(r.k) < rank(to)) { to = r.k; by = slot; }
    home.get(to)!.over.push({ key: -rank(to) * 100 + by - (rank(k) - rank(to)) * 0.01, draw });
  };

  const { dist, scale, cx, cy } = v.shot;
  const sees = ([p, r]: [P3, number]) => {
    const [x, y, z] = v.turn(p);
    const d = dist - z;
    if (d < -r) return false;
    const past = (across: number, edge: number) => { const t = edge / (dist * scale); return across - t * d > r * Math.sqrt(1 + t * t); };
    return !(past(-x, cx) || past(x, w - cx) || past(y, cy) || past(-y, h - cy));
  };
  // What the near rock hides, along upright lines a few pixels apart: what is wholly behind it is left out.
  const lines = Math.ceil(w / STRIP) + 1;
  if (brow.length < lines) { brow = new Float32Array(lines); foot = new Float32Array(lines); }
  brow.fill(1e9);
  foot.fill(-1e9);
  const hidden = (x0: number, y0: number, x1: number, y1: number) => {
    const [a, b] = [Math.max(0, Math.floor(x0 / STRIP)), Math.min(lines - 1, Math.ceil(x1 / STRIP))];
    for (let i = a; i <= b; i++) if (brow[i] > y0 || foot[i] < y1) return false;
    return a <= b;
  };
  const gone = (pts: P3[], skirt = 0) => {
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (const p of pts) {
      const q = v.turn(p);
      if (q[2] > v.near) return false;
      const [x, y] = v.flat(q);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return hidden(x0 - skirt, y0 - skirt, x1 + skirt, y1 + skirt);
  };
  /** A four-cornered face goes into that, if none of it is behind the camera. */
  const mask = (pts: P3[]) => {
    let [x0, x1] = [1e9, -1e9];
    for (let i = 0; i < 4; i++) {
      const c = v.turn(pts[i]);
      if (c[2] > v.near) return;
      const [x, y] = v.flat(c);
      QX[i] = x; QY[i] = y;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
    }
    for (let e = Math.max(0, Math.ceil(x0 / STRIP)); e <= Math.min(lines - 1, Math.floor(x1 / STRIP)); e++) {
      let [top, low] = [1e9, -1e9];
      for (let i = 0; i < 4; i++) {
        const m = (i + 1) % 4;
        const [a, b, x] = [QX[i], QX[m], e * STRIP];
        if (a <= x === b <= x) continue;
        const y = lerp(QY[i], QY[m], (x - a) / (b - a));
        if (y < top) top = y;
        if (y > low) low = y;
      }
      if (low <= top) continue;
      if (top <= foot[e] + 1.5 && low >= brow[e] - 1.5) { brow[e] = Math.min(brow[e], top); foot[e] = Math.max(foot[e], low); } else if (low - top > foot[e] - brow[e]) { brow[e] = top; foot[e] = low; }
    }
  };

  /** Whether the further half of a column is the one past the middle of it. */
  const onward = (k: number) => { if (k !== ke) return k > ke; const { p, h: a } = road.at(from + (k + 0.5) * LONG); return (eye[0] - p[0]) * Math.cos(a * DEG) + (eye[2] - p[2]) * Math.sin(a * DEG) < 0; };
  /** Some bands of a column, in this order, the further half of each first; every line after them. */
  const bands = (k: number, side: 'hill' | 'vale', list: number[], far: number, halves = [0, 1]) => {
    const ahead = onward(k);
    let [d, ink, strong, faint] = ['', '' as Ink | '', '', ''];
    const all = [1e9, 1e9, -1e9, -1e9];
    const lay = () => {
      if (!d || !ink) return;
      pen.path(d, ink, 1, [...reach]);
      all[0] = Math.min(all[0], reach[0]); all[1] = Math.min(all[1], reach[1]); all[2] = Math.max(all[2], reach[2]); all[3] = Math.max(all[3], reach[3]);
      d = '';
    };
    for (const b of list) for (const n of ahead ? [...halves].reverse() : halves) {
      const i = k * 2 + n;
      // An edge between two faces belongs to the nearer one that you can see.
      const beside = slices[i + (ahead ? -1 : 1)]?.[side][b];
      slices[i][side][b].forEach((f, j) => {
        if (over(eye, f) <= 0) return;
        if (f.ink !== ink) { lay(); ink = f.ink; unreach(); }
        d += ruled(l, f.pts, true);
        const draw = (q: P3[], even?: boolean) => { if (f.soft || even) faint += ruled(l, q, false); else strong += ruled(l, q, false); };
        if (f.along) draw(f.along);
        const [a, c, ea, ec] = ahead ? [f.b, f.a, f.even?.[1], f.even?.[0]] : [f.a, f.b, f.even?.[0], f.even?.[1]];
        if (a) draw(a, ea);
        if (c && !(beside?.[j] && over(eye, beside[j]) > 0)) draw(c, ec);
        f.fine.forEach((m, n) => { if (far < 48 + ((i * 7 + n * 13) % 11) * 5) faint += ruled(l, m, false); });
      });
    }
    lay();
    if (all[0] > all[2]) return;
    pen.path(faint, 'detail', 0.36, all);
    pen.path(strong, 'detail', Math.round(lerp(0.72, 0.45, part(far, 40, 180)) * 20) / 20, all);
  };
  /** The trees of a band that are to be seen, worked out before what hides them from the next column does. */
  const grow = (list: Tree[], k: number, below = false) => {
    const { mid, out } = columns[k];
    const a = aside[k];
    const near: Item[] = [];
    for (const t of list) {
      if (below) {
        // Under the edge of the road, as seen from over it: not there at all.
        const q = (LIP - a) / (dot(less(t.p, mid), out) - a);
        if (lerp(eye[1], t.p[1] + t.tall, q) < mid[1] - 1.5) continue;
      }
      if (gone([t.p, [t.p[0], t.p[1] + t.tall, t.p[2]]], 4)) continue;
      const it = plant(pen, v, w, t.kind, t.id, t.p, t.tall, 1, false);
      if (it) near.push(it);
    }
    near.sort((p, q) => p.depth - q.depth);
    return () => near.forEach((i) => i.draw());
  };

  /** Rides wholly behind the rock. */
  const lost = new Set<Ride>();
  // The level ground before the valley hides what is down in it.
  if (ke < 0) for (const [a, b] of [[15, 0], [35, 15], [60, 35]]) for (const [y, z] of [[-60, -LIP], [-LIP, LIP], [LIP, 134]]) mask([road.side(from - a, y), road.side(from - b, y), road.side(from - b, z), road.side(from - a, z)]);
  for (const k of Array.from({ length: N }, (_, i) => i).sort((p, q) => rank(p) - rank(q))) {
    const c = columns[k];
    const a = aside[k];
    const far = Math.hypot(eye[0] - c.mid[0], eye[2] - c.mid[2]);
    for (const r of rides) if (r.k === k && gone([r.from, r.until].flatMap((d) => [-1.4, 1.4].flatMap((z) => [0, 4.4].map((y) => road.side(d, r.z + z, y)))))) lost.add(r);
    const tuck = (slot: number, draw: () => void) => home.get(k)!.under.push({ key: -rank(k) * 100 + slot, draw });
    if (sees(c.balls.hill)) {
      const lone = a > FOOT;
      const set = (slot: number, draw: () => void) => { if (lone) tuck(10 - slot, draw); else put(k, 60 + slot, draw); };
      if (!gone(c.crown)) {
        const slopes = lone ? [6, 5, 4] : [4, 5, 6];
        const [high, low] = [grow(c.grown.hill[5], k), grow(c.grown.hill[4], k)];
        set(5, () => { bands(k, 'hill', slopes, far); high(); low(); });
      }
      if (!gone(c.ribs.flat())) {
        // Along the face of it one nose stands before the next: half a column at a time.
        const along = far < 46 && Math.abs(a - FOOT) < far * 0.5;
        const halves = along ? (onward(k) ? [[1], [0]] : [[0], [1]]) : [[0, 1]];
        const [shelf, verge] = [grow(c.grown.hill[2], k), grow(c.grown.hill[0], k)];
        if (far > 60) set(2, () => { bands(k, 'hill', lone ? [3, 2, 1, 0] : [0, 1, 2, 3], far); shelf(); verge(); });
        else {
          set(3, () => { halves.forEach((n) => bands(k, 'hill', lone ? [3, 2] : [2, 3], far, n)); shelf(); });
          set(2, () => halves.forEach((n) => bands(k, 'hill', [1], far, n)));
          set(1, () => { bands(k, 'hill', [0], far); verge(); });
        }
      }
    }
    if (sees(c.balls.vale)) {
      const down = !gone(c.bank);
      if (far > 72 && (a < LIP || a > BANDS[4])) {
        const trees = c.grown.vale.map((q) => grow(q, k, a < LIP));
        const list = a < LIP ? [3, 2, 1, 0] : [0, 1, 2, 3];
        const draw = () => { if (down) bands(k, 'vale', list, far); [...list, 4].forEach((b) => trees[a < LIP ? 4 - b : b]()); };
        if (a > LIP) put(k, 60, draw); else tuck(17, draw);
      } else for (let b = 0; b < 5; b++) {
        const trees = grow(c.grown.vale[b], k, a < LIP);
        const draw = () => { if (down) bands(k, 'vale', [b], far); trees(); };
        if (a > BANDS[b]) put(k, 60 + b, draw); else tuck(17 - b, draw);
      }
    }
    if (c.stones.length && sees([c.mid, 9]) && !gone(c.stones.flat())) put(k, stand(k, 5), () => parapet(pen, l, eye, c.stones, k >= ke, far));
    for (const n of [0, 1]) for (const f of slices[k * 2 + n].solid) if (over(eye, f) > 0) mask(f.pts);
    mask(c.road);
  }
  for (const p of o.posts) { const k = columnOf(p.s); if (k >= 0 && k < N && sees([columns[k].mid, 9])) put(k, stand(k, p.z), p.draw); }
  for (const r of rides) {
    if (lost.has(r)) continue;
    const flat = r.k < 0 || r.k === N;
    home.get(r.k)!.over.push({ key: flat ? v.turn(road.side((r.from + r.until) / 2, r.z))[2] : -rank(r.k) * 100 + r.slot, draw: r.draw });
  }
  const order = (list: Key[]) => list.sort((p, q) => p.key - q.key).forEach((i) => i.draw());
  parts.sort((p, q) => q.near - p.near).forEach((p) => {
    const first = Math.min(...p.ks);
    order(p.under);
    if (p.kind > 1) {
      const f = o.flat[first < 0 ? 0 : 1];
      f.ground();
      f.items.forEach((i) => p.over.push({ key: i.depth, draw: i.draw }));
    }
    drawRoad(pen, v, road, s, { from: first < 0 ? undefined : from + first * LONG, until: first === N ? undefined : from + (Math.max(...p.ks) + 1) * LONG, ahead: 260, behind: first < 0 ? 70 : 400 });
    order(p.over);
  });
}

/** Three of the painted stones that keep you on the road, each a solid of its own; further off, all three at once. */
function parapet(pen: Pen, l: Lens, eye: P3, stones: P3[][], ahead: boolean, far: number) {
  const row = ahead ? [...stones].reverse() : stones;
  for (const some of far > 34 ? [row] : row.map((q) => [q])) {
    let [end, side, top, white, edge] = ['', '', '', '', ''];
    unreach();
    for (const p of some) {
      const sees = (a: P3, b: P3) => dot(less(eye, a), less(a, b)) > 0;
      const flat = (i: number[]) => { const q = i.map((n) => p[n]); edge += ruled(l, [...q, q[0]], false); return ruled(l, q, true); };
      if (sees(p[0], p[1])) end += flat([0, 3, 7, 4]);
      if (sees(p[1], p[0])) end += flat([1, 2, 6, 5]);
      for (const [a, b, c, d, back] of [[0, 1, 5, 4, 3], [3, 2, 6, 7, 0]]) if (sees(p[a], p[back])) {
        side += flat([a, b, c, d]);
        // Black and white, as the hill roads paint them.
        if (far < 70) white += ruled(l, [mix(p[a], p[b], 0.33), mix(p[a], p[b], 0.67), mix(p[d], p[c], 0.67), mix(p[d], p[c], 0.33)], true);
      }
      if (sees(p[4], p[0])) top += flat([4, 5, 6, 7]);
    }
    const box = [...reach];
    if (far > 70) { pen.path(end + side + top, 'rock', 1, box); continue; }
    pen.path(end, 'end', 1, box);
    pen.path(side, 'side', 1, box);
    pen.path(white, 'lit', 0.85, box);
    pen.path(top, 'top', 1, box);
    pen.path(edge, 'detail', 1, box);
  }
}

/* ── Its signs ─────────────────────────────────────────────────────────── */

/** One of the boards that stand round the outside of a bend, light on dark, pointing the way it goes: 1 right, -1 left. */
const chevron = (way: 1 | -1) => model(() => [
  ...brick(0, 0.05, 0, 0.7, -0.025, 0.025),
  ...brick(-0.03, 0, 0.62, 1.5, -0.34, 0.34, { tone: 'glass', edge: { 3: [-0.15, 0.13].map((z) => patch([[0, 0.68], [0.15, 0.68], [0.27, 1.06], [0.15, 1.44], [0, 1.44], [0.12, 1.06]].map(([a, y]): P3 => [-0.031, y, way * (z + a - 0.13)]), 'lit', 'thin')) } }),
], 0.7, 1.5);
export const [CHEVRON_LEFT, CHEVRON_RIGHT] = [chevron(-1), chevron(1)];

/** A red-edged triangle: bends ahead, first to the left. */
export const BENDS = model(() => {
  const x = -0.041;
  const tri = (r: number): [number, number][] => [[-r, 1.95 - r * 0.58], [r, 1.95 - r * 0.58], [0, 1.95 + r * 1.16]];
  return [
    ...brick(0, 0.07, 0, 1.55, -0.035, 0.035),
    ...prism(tri(0.62), -0.04, 0, { tone: 'side', back: [line(tri(0.52).map(([z, y]): P3 => [x, y, z]), 'red', true), line([[x, 1.72, 0.1], [x, 1.9, 0.1], [x, 2.02, -0.09], [x, 2.24, -0.09]]), line([[x, 2.15, -0.16], [x, 2.25, -0.09], [x, 2.15, -0.02]])] }),
  ];
}, 1.2, 2.7);

/** A painted board, as the people who built the road leave them all along it. */
export const ADVICE = model(() => [
  ...brick(0, 0.1, 0, 2.3, -1.25, -1.13), ...brick(0, 0.1, 0, 2.3, 1.13, 1.25),
  ...brick(-0.08, 0, 1.0, 2.5, -1.6, 1.6, {
    tone: 'end', edge: { 3: [line([[-0.081, 1.08, -1.52], [-0.081, 1.08, 1.52], [-0.081, 2.42, 1.52], [-0.081, 2.42, -1.52]], 'line', true)] },
    more: (q) => { letter(q, 'GO EASY', [-0.09, 1.86, 0], [0, 0, 1], 0.5); letter(q, 'ON THE CURVES', [-0.09, 1.34, 0], [0, 0, 1], 0.4); },
  }),
], 3.2, 2.5);
