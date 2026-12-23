/* ── 2. Past a goods train, to the big wheel of the engine at its head ── */

import { once } from '../aloft';
import { box, clock, type Face, facet, hash, lines, mark, pane, thin, turned, uprights, wire } from '../built';
import { cluster } from '../city';
import type { Ctx, Scene } from '../film';
import { type Item, makeRoad, strides } from '../land';
import { say } from '../posters';
import { country, dialOf, paint, plants, poseOf, small, smaller, stand, type Stand, surfaceOf, thing } from '../props';
import { block, drawModel, line, model, steps, type Brush, type Model, type Pose, type Skin, type Solid } from '../solid';
import { clamp, DEG, face, lerp, part, trace, type P2, type P3 } from '../stage';
import { BIKE, CART, CYCLE, MILKMAN, WALKERS } from '../street';
import { NAME } from './coast';
import { shade } from './haul';
import { RAIL } from './seat';
import { signals } from './station';
import { ahead, drawTrack, nearest, overhead } from './track';

/* ── Making round things that lie down ─────────────────────────────────── */

/** From one outline to the next along x: `[x, outline as (z, y)]`. Corners softer than a right angle show only where they are the edge of it; `rings` are the outlines that are drawn. */
const loft = (at: [x: number, ring: P2[]][], o: { rings?: number[]; hard?: boolean; tone?: Skin; under?: Skin } = {}): Solid[] => {
  const { rings = [0, at.length - 1], hard = false } = o;
  const n = at[0][1].length;
  const p = (j: number, i: number): P3 => { const [x, r] = at[j]; const [z, y] = r[(i + n) % n]; return [x, y, z]; };
  const mid = (j: number): P3 => { const r = at[j][1]; return [at[j][0], r.reduce((a, q) => a + q[1], 0) / n, r.reduce((a, q) => a + q[0], 0) / n]; };
  const faces: Face[] = [];
  const rows: Face[][] = [];
  for (let j = 0; j + 1 < at.length; j++) {
    const [a, b] = [mid(j), mid(j + 1)];
    const inside: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const tip = at[j + 1][1].every((q) => Math.hypot(q[0] - b[2], q[1] - b[1]) < 1e-3);
    const butt = at[j][1].every((q) => Math.hypot(q[0] - a[2], q[1] - a[1]) < 1e-3);
    const row = Array.from({ length: n }, (_, i) => { const f = facet(butt ? [p(j, i), p(j + 1, i + 1), p(j + 1, i)] : tip ? [p(j, i), p(j, i + 1), p(j + 1, i)] : [p(j, i), p(j, i + 1), p(j + 1, i + 1), p(j + 1, i)], inside, o.tone); if (o.under && f.n[1] < -0.3) f.tone = o.under; return f; });
    row.forEach((f, i) => {
      const seam = (m: number, beside: Face) => ({ pts: [p(j, m), p(j + 1, m)], ink: 'line' as const, edge: hard ? undefined : { n: beside.n, d: beside.d } });
      f.strokes = [seam(i, row[(i + n - 1) % n]), seam(i + 1, row[(i + 1) % n])];
      if (rings.includes(j)) f.strokes.push({ pts: [p(j, i), p(j, i + 1)], ink: 'line' });
      if (rings.includes(j + 1)) f.strokes.push({ pts: [p(j + 1, i), p(j + 1, i + 1)], ink: 'line' });
    });
    faces.push(...row);
    rows.push(row);
  }
  // Where it only gets narrower, it has an edge no more than where it turns away from you.
  for (let j = 1; j < rows.length; j++) if (!rings.includes(j)) rows[j].forEach((f, i) => {
    const g = rows[j - 1][i];
    const pts = [p(j, i), p(j, i + 1)];
    f.strokes.push({ pts, ink: 'line', edge: { n: g.n, d: g.d } });
    g.strokes.push({ pts, ink: 'line', edge: { n: f.n, d: f.d } });
  });
  for (const j of [0, at.length - 1]) {
    const pts = at[j][1].map((_, i) => p(j, i));
    const m = mid(j);
    if (pts.every((q) => Math.hypot(q[1] - m[1], q[2] - m[2]) < 1e-3)) continue;
    const cap = facet(pts, mid(j ? j - 1 : 1), o.tone);
    cap.strokes = rings.includes(j) ? [{ pts: [...cap.pts, cap.pts[0]], ink: 'line' }] : [];
    faces.push(cap);
  }
  return [{ faces }];
};
const round = (r: number, y: number, z = 0, n = 18): P2[] => steps(0, 360, n).slice(0, n).map((a) => [z + r * Math.cos((a + 180 / n) * DEG), y + r * Math.sin((a + 180 / n) * DEG)]);
/** Turned on an axis along x from `[x, radius]`. */
const lathe = (y: number, z: number, line: P2[], o: Parameters<typeof loft>[1] & { n?: number } = {}) => loft(line.map(([x, r]) => [x, round(r, y, z, o.n)]), o);
/** A thing of many small parts, drawn in a few strokes for as long as nobody is near. */
const few = (list: Solid[], loose = 58) => cluster(list, { loose });

/** What only draws itself, in the space it takes. */
const ghost = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, more: (b: Brush) => void): Solid[] => box(x0, x1, y0, y1, z0, z1, { ghost: true, more });
/** How far the train has gone, for all that turns on it. */
const steam = { gone: 0 };
/** Small wheels on the rails, however many: steel discs with three holes through each, by which you see them turn; and the dark between them. */
const discs = (list: [x: number, r: number][]) => ({ pen, v, w, eye, k, opacity }: Brush) => {
  for (const s of [1, -1]) {
    if (eye[2] * s < 1) continue;
    const loop = (x: number, y: number, r: number, m: number) => face(v, steps(0, 360, m).slice(0, m).map((a) => w.pt([x + r * Math.cos(a * DEG), y + r * Math.sin(a * DEG), s * 0.94])));
    const m = k > 120 ? 40 : k > 30 ? 22 : 14;
    pen.path(list.map(([x, r], i) => (i && x - list[i - 1][0] < 2.6 ? face(v, ([[list[i - 1][0], RAIL + r * 0.6], [x, RAIL + r * 0.6], [x, RAIL + r * 1.7], [list[i - 1][0], RAIL + r * 1.7]] as P2[]).map(([a, y]) => w.pt([a, y, s * 0.74]))) : '')).join(''), 'glass', opacity);
    pen.path(list.map(([x, r]) => loop(x, RAIL + r, r, m)).join(''), 'glass-line', opacity);
    if (k < 9) continue;
    pen.path(list.map(([x, r]) => loop(x, RAIL + r, r * 0.84, m)).join(''), 'top-line', opacity);
    if (k > 14) pen.path(list.map(([x, r]) => [0, 1, 2].map((i) => { const a = i * 120 * DEG + steam.gone / r; return loop(x + r * 0.54 * Math.cos(a), RAIL + r + r * 0.54 * Math.sin(a), r * 0.13, m >> 1); }).join('') + loop(x, RAIL + r, r * 0.22, m >> 1)).join(''), 'glass-line', opacity);
  }
};
/** The same as something in the engine: the space they take on either side of it. */
const rolling = (list: [x: number, r: number][]): Solid[] => {
  const most = Math.max(...list.map(([, r]) => r));
  return ghost(Math.min(...list.map(([x]) => x)) - most, Math.max(...list.map(([x]) => x)) + most, RAIL - 0.02, RAIL + most * 2, -0.95, 0.95, discs(list));
};

/* ── Wagons ────────────────────────────────────────────────────────────── */

/** From the middle of one to the middle of the next; what they run on; and how high their floors are. */
const [STEP, R, FLOOR] = [14.3, 0.46, 1.5];
/** The frame of a truck, outside its wheels. */
const truck = (x: number): Solid[] => [
  ...block([[x - 1.36, 0.98, 1.2], [x - 0.5, 0.78, 1.2], [x + 0.5, 0.78, 1.2], [x + 1.36, 0.98, 1.2], [x + 1.36, 1.2, 1.2], [x - 1.36, 1.2, 1.2]], { tone: 'end', side: [-0.24, 0, 0.24].map((d) => line([[x + d, 0.84, 1.2], [x + d, 1.16, 1.2]], 'thin')) }, 1.02),
];
const pair = (x: number): [number, number][] => [[x - 1, R], [x + 1, R]];
/** A thing in layers, each in a few strokes and over the one before. */
const layered = (layers: Solid[][], first?: (b: Brush) => void, last?: (b: Brush) => void): Solid[] => {
  const each = layers.map((l) => few(l, Infinity)[0]);
  return [{ ...few(layers.flat())[0], more: (b) => { first?.(b); for (const l of each) l.more?.(b); last?.(b); } }];
};
/** One of them, with a truck under each end: its wheels, what is over those, layer by layer, and what is painted on it. */
const wagon = (half: number, make: () => Solid[][], tall: number, more?: (b: Brush) => void) => model(() => layered([[...truck(-half + 2), ...truck(half - 2)], ...make()], discs([...pair(-half + 2), ...pair(half - 2)]), more), 13.6, tall);
/** The floor of one with its side sills, and what couples it to the next. */
const under = (half: number, y = FLOOR): Solid[] => [
  ...block([[-half, y - 0.3, 1.24], [-half + 3.4, y - 0.3, 1.24], [-half + 4.2, y - 0.62, 1.24], [half - 4.2, y - 0.62, 1.24], [half - 3.4, y - 0.3, 1.24], [half, y - 0.3, 1.24], [half, y, 1.24], [-half, y, 1.24]], { side: steps(-half, half, 12).slice(1, 12).map((x) => line([[x, y - 0.28, 1.24], [x, y - 0.04, 1.24]], 'thin')) }),
  ...[-1, 1].flatMap((q) => box(Math.min(q * half, q * (half + 0.42)), Math.max(q * half, q * (half + 0.42)), y - 0.36, y - 0.12, -0.14, 0.14, { tone: 'end' })),
];
/** A steel box forty feet long: ribbed all the way, with bars down its doors. */
const crate = (y: number): Solid[] => box(-6.1, 6.1, y, y + 2.58, -1.22, 1.22, {
  walls: (at, h, n) => (n % 2 ? [mark(at(0, y), at(0, y + 2.58)), ...[-0.8, -0.35, 0.35, 0.8].map((u) => thin(at(u, y + 0.1), at(u, y + 2.48)))] : [...uprights(at, -h, h, y + 0.16, y + 2.42, 40), thin(at(-h, y + 0.16), at(h, y + 0.16)), thin(at(-h, y + 2.42), at(h, y + 2.42))]),
});
/** Two of them, one on the other, and painted across both how many there are of something. */
const stacked = (count: string, what: string): Model => wagon(6.7, () => [under(6.7), crate(FLOOR + 0.02), crate(FLOOR + 2.62)], 6.7, (b) => {
  if (b.eye[2] < 1.24) return;
  say(b, count, [0, FLOOR + 3.08, 1.23], 2.6);
  say(b, what, [0, FLOOR + 0.94, 1.23], 1.44);
});
const TANK = wagon(6.2, () => [
  under(6.2, 1.42),
  lathe(2.84, 0, [[-5.86, 0.5], [-5.72, 1.0], [-5.4, 1.36], [-1.8, 1.4], [1.8, 1.4], [5.4, 1.36], [5.72, 1.0], [5.86, 0.5]], { rings: [2, 3, 4, 5], under: 'end' }),
  turned(0, 0, [[0.52, 4.18], [0.52, 4.6], [0.4, 4.7]], { n: 12, rings: [1, 2] }),
  // The ladder up to it, and the walk along the top.
  [...wire(-2.4, 2.4, 4.3, 5.1, -0.75, 0.75, [['thin', [0.72, -0.72].flatMap((z): P3[][] => [[[-2.2, 4.96, z], [2.2, 4.96, z]], ...[-2.2, -1.1, 1.1, 2.2].map((x): P3[] => [[x, 4.06, z], [x, 4.96, z]])])]]),
  ...wire(0.7, 1.2, 1.4, 4.4, 1.0, 1.6, [['thin', [...[0.75, 1.15].map((x): P3[] => [[x, 1.44, 1.52], [x, 3.0, 1.52], [x, 4.0, 1.02], [x, 4.36, 0.7]]), ...steps(1.7, 3.0, 5).map((y): P3[] => [[0.75, y, 1.52], [1.15, y, 1.52]])]]])],
], 4.7);
/** One with high sides, and a heap of something in it. */
const open = (seed: number): Model => wagon(6.2, () => {
  const [half, brim] = [5.7, 3.45];
  const top = (x: number, z: number) => brim + part(half - Math.abs(x), 0, 1.5) * ((1 - (z / 1.4) ** 2) * (0.4 + 0.5 * Math.sin((x + seed) * 0.8) ** 2) + 0.16 * hash(x * 3 + z * 7 + seed));
  return [
    under(6.2),
    box(-half, half, FLOOR, brim, -1.36, 1.36, { walls: (at, h, n) => [thin(at(-h, 3.24), at(h, 3.24)), ...(n % 2 ? [] : steps(-h, h, 9).slice(1, 9).flatMap((u) => [mark(at(u - 0.08, FLOOR), at(u - 0.08, 3.24)), thin(at(u + 0.08, FLOOR), at(u + 0.08, 3.24))]))] }),
    loft(steps(-half + 0.1, half - 0.1, 11).map((x) => [x, [[1.26, brim], [0.8, top(x, 0.8)], [0.2, top(x, 0.2)], [-0.5, top(x, -0.5)], [-1.26, brim]]]), { rings: [], tone: 'top' }).map((q) => ({ ...q, faces: q.faces.map((g, i) => ({ ...g, strokes: [...g.strokes.filter((m) => m.edge), ...(hash(i * 3.1 + seed) > 0.4 ? [{ pts: [g.pts[0], g.pts[2]], ink: 'thin' as const }] : [])] })) })),
  ];
}, 4.4);
const [HEAP, HEAP_2] = [open(1), open(5)];
/** The guard rides behind all of it, in a hut with a balcony at either end. */
const VAN = wagon(5.2, () => {
  const rail = (q: number) => wire(Math.min(q * 3.2, q * 5.2), Math.max(q * 3.2, q * 5.2), FLOOR, 4, -1.36, 1.36, [
    ['detail', [...[1.32, -1.32].flatMap((z): P3[][] => [[[q * 5.1, FLOOR, z], [q * 5.1, 4, z]], [[q * 5.1, 2.5, z], [q * 3.2, 2.5, z]]]), [[q * 5.1, 2.5, -1.32], [q * 5.1, 2.5, 1.32]]]],
    ['thin', [...steps(-1.32, 1.32, 9).map((z): P3[] => [[q * 5.1, FLOOR, z], [q * 5.1, 2.5, z]]), ...[1.32, -1.32].flatMap((z) => steps(3.4, 5, 6).map((x): P3[] => [[q * x, FLOOR, z], [q * x, 2.5, z]]))]],
  ]);
  const eaves: P2[] = [[1.5, 3.98], [1.5, 4.08], [0.8, 4.34], [-0.8, 4.34], [-1.5, 4.08], [-1.5, 3.98]];
  return [
    under(5.2), rail(-1),
    box(-3.2, 3.2, FLOOR, 4.0, -1.4, 1.4, { walls: (at, h, m) => (m % 2 ? [pane(at, -0.42, 0.42, FLOOR + 0.05, 3.5, 'end')] : [...[-2.1, 0, 2.1].map((u) => pane(at, u - 0.46, u + 0.46, 2.6, 3.4)), ...lines(at, -h, h, FLOOR, 2.4, 5), thin(at(-h, 2.45), at(h, 2.45))]) }),
    rail(1), loft([[-5.3, eaves], [5.3, eaves]], { hard: true }),
  ];
}, 4.4);

/* ── The engine ────────────────────────────────────────────────────────── */

/* Its own metres are from the middle one of its six great wheels, and it goes towards -x. */
/** The great wheels: how large, how high their middles are, where they are; how far out the pins sit on them, and the round place on the middle one. */
const BIG = 0.95;
const AXIS = RAIL + BIG;
const GREAT = [-2.06, 0, 2.06];
const [CRANK, PLACE] = [0.31, 0.6];
/** A wheel cast in one piece: its tyre, sixteen spokes, and across from the pin the weight that balances it. */
const great = (b: Brush, x: number, s: number) => {
  if (b.eye[2] * s < 1) return;
  const a0 = steam.gone / BIG + (s > 0 ? 0 : 90 * DEG);
  const at = (q: number, a: number, z = 0.94): P3 => [x + q * Math.cos(a0 + a), AXIS + q * Math.sin(a0 + a), s * z];
  const fine = b.k > 20;
  const ring = (q: number, n = b.k > 90 ? 48 : 28, z?: number): P3[] => steps(0, 2 * Math.PI, n).slice(0, n).map((a) => at(q, a, z));
  const flat = (pts: P3[]) => face(b.v, pts.map(b.w.pt));
  const { pen, opacity: o } = b;
  pen.path(flat(ring(BIG + 0.03, undefined, 0.8)), 'glass-line', o);
  pen.path(flat(ring(BIG)), 'top-line', o);
  pen.path(flat(ring(BIG * 0.875)), 'glass-line', o);
  if (b.k > 7) pen.path(steps(0, 2 * Math.PI, 16).slice(0, 16).map((a) => { const p = (q: number, w: number) => at(q, a + w / q); return flat([p(0.18, -0.046), p(BIG * 0.875, -0.034), p(BIG * 0.875, 0.034), p(0.18, 0.046)]); }).join(''), fine ? 'top-line' : 'top', o);
  // The weight; and the boss with the pin.
  const w = 50 * DEG;
  pen.path(flat([...steps(Math.PI - w, Math.PI + w, 14).map((a) => at(BIG * 0.875, a)), ...steps(Math.PI + w * 0.94, Math.PI - w * 0.94, 10).map((a) => at(lerp(0.44, 0.76, Math.abs(a - Math.PI) / w), a))]), 'end-line', o);
  if (fine) pen.path(trace(b.v, ring(BIG * 0.965).map(b.w.pt), true) + trace(b.v, steps(Math.PI - w * 0.8, Math.PI + w * 0.8, 10).map((a) => b.w.pt(at(BIG * 0.82, a)))), 'thin', o);
  pen.path(flat(ring(0.21, 20)), 'end-line', o);
  if (fine) pen.path(flat(ring(0.1, 14)), 'glass-line', o);
};
/** The rods: one that ties the six together, and the one that drives them. */
const rods = (b: Brush, s: number) => {
  if (b.eye[2] * s < 1 || b.k < 5) return;
  const a = steam.gone / BIG + (s > 0 ? 0 : 90 * DEG);
  const { pen, opacity: o, k } = b;
  const flat = (pts: P3[]) => face(b.v, pts.map(b.w.pt));
  const open = (pts: P3[]) => trace(b.v, pts.map(b.w.pt));
  const [px, py] = [CRANK * Math.cos(a), AXIS + CRANK * Math.sin(a)];
  const disc = (x: number, y: number, r: number, z: number, n = 18): P3[] => steps(0, 360, n).slice(0, n).map((q) => [x + r * Math.cos(q * DEG), y + r * Math.sin(q * DEG), z * s]);
  const bar = (x0: number, y0: number, h0: number, x1: number, y1: number, h1: number, z: number): P3[] => { const l = Math.hypot(x1 - x0, y1 - y0); const [nx, ny] = [-(y1 - y0) / l, (x1 - x0) / l]; return [[x0 + nx * h0, y0 + ny * h0, z * s], [x1 + nx * h1, y1 + ny * h1, z * s], [x1 - nx * h1, y1 - ny * h1, z * s], [x0 - nx * h0, y0 - ny * h0, z * s]]; };
  const [l, r] = [GREAT[0] + px, GREAT[2] + px];
  // What guides the piston: two bars, and the block that slides between them.
  const long = 3.55;
  const slide = px - Math.sqrt(long ** 2 - (py - AXIS) ** 2);
  pen.path([0.2, -0.2].map((d) => flat([[-4.66, AXIS + d - 0.035, 1.2 * s], [-2.98, AXIS + d - 0.035, 1.2 * s], [-2.98, AXIS + d + 0.035, 1.2 * s], [-4.66, AXIS + d + 0.035, 1.2 * s]])).join(''), 'end-line', o);
  pen.path(flat(bar(-4.6, AXIS, 0.035, slide, AXIS, 0.035, 1.17)), 'lit', o);
  pen.path(flat(bar(l, py, 0.062, r, py, 0.062, 1.02)), 'side-line', o);
  if (k > 26) pen.path([0, 1].map((i) => flat(bar(GREAT[i] + px + 0.26, py, 0.026, GREAT[i + 1] + px - 0.26, py, 0.026, 1.02))).join(''), 'glass-line', o);
  pen.path(GREAT.map((x) => flat(disc(x + px, py, 0.135, 1.03))).join(''), 'side-line', o);
  pen.path(flat([[slide - 0.17, AXIS - 0.165, 1.2 * s], [slide + 0.17, AXIS - 0.165, 1.2 * s], [slide + 0.17, AXIS + 0.165, 1.2 * s], [slide - 0.17, AXIS + 0.165, 1.2 * s]]), 'side-line', o);
  pen.path(flat(bar(slide, AXIS, 0.06, px, py, 0.085, 1.12)), 'top-line', o);
  if (k > 26) { const u = (q: number): P2 => [lerp(slide, px, q), lerp(AXIS, py, q)]; const [c, d] = [u(0.08), u(0.93)]; pen.path(flat(bar(c[0], c[1], 0.028, d[0], d[1], 0.04, 1.125)), 'glass-line', o); }
  pen.path(flat(disc(px, py, 0.16, 1.13)) + flat(disc(slide, AXIS, 0.095, 1.13, 12)), 'top-line', o);
  // From the end of the pin, the gear that lets the steam in.
  if (k > 12) {
    const [ex, ey] = [px * 0.52 - (py - AXIS) * 0.5, AXIS + (py - AXIS) * 0.52 + px * 0.5];
    const swing = 0.16 * Math.sin(a + 1.2);
    pen.path(flat(bar(px, py, 0.05, ex, ey, 0.05, 1.18)) + flat(bar(ex, ey, 0.032, -2.02 + swing, AXIS + 0.62, 0.032, 1.2)), 'end-line', o);
    pen.path(flat([[-2.1 + swing, AXIS + 0.56, 1.16 * s], [-1.98 + swing, AXIS + 0.56, 1.16 * s], [-1.96 - swing, AXIS + 1.18, 1.16 * s], [-2.08 - swing, AXIS + 1.18, 1.16 * s]]) + flat(bar(-2.0, AXIS + 0.88 + 0.1 * swing, 0.03, -4.5, AXIS + 0.5, 0.03, 1.17)), 'side-line', o);
    pen.path(open([[slide, AXIS + 0.16, 1.21 * s], [slide - 0.06, AXIS + 0.02, 1.21 * s]]), 'thin', o);
  }
};
/** The watch, on the middle wheel's end: it stays upright while that goes round behind it. */
const Z = 1.32;
const dial = (b: Brush) => {
  if (b.eye[2] <= Z) return;
  const at = (a: number, q: number): P3 => [q * PLACE * Math.sin(a * DEG), AXIS + q * PLACE * Math.cos(a * DEG), Z];
  const flat = (pts: P3[]) => face(b.v, pts.map(b.w.pt));
  const loop = (q: number, n = 48) => steps(0, 360, n).slice(0, n).map((a) => at(a, q));
  const { pen, opacity } = b;
  pen.path(flat(loop(1.09)), 'top-line', opacity);
  pen.path(flat(loop(1)), 'page', opacity);
  pen.path(trace(b.v, loop(1).map(b.w.pt), true), 'line', opacity);
  const o = opacity * clock.alpha;
  if (o <= 0.01) return;
  const open = (pts: P3[]) => trace(b.v, pts.map(b.w.pt));
  pen.path(steps(0, 354, 59).map((a) => open([at(a, 0.9), at(a, 0.95)])).join('') + open(steps(0, 360, 30).map((a) => at(a, 0.55))), 'thin', o);
  pen.path(steps(0, 330, 11).map((a) => (a % 90 ? [0] : [-3, 3]).map((s) => flat([at(a + s - 1.2, 0.68), at(a + s + 1.2, 0.68), at(a + s + 1.5, 0.87), at(a + s - 1.5, 0.87)])).join('')).join(''), 'lit', o);
  const h = clock.time % 12;
  const hand = (a: number, long: number, fat: number) => flat([at(a + 180, 0.12), at(a - 90, fat), at(a, long), at(a + 90, fat)]);
  pen.path(hand(h * 30, 0.52, 0.055) + hand((h % 1) * 360, 0.82, 0.04), 'top-line', o);
  pen.path(flat(steps(0, 330, 11).map((a) => at(a, 0.05))), 'red-fill', o);
};
const BARREL = 3.36;

/** All of it, from what is behind to what is before that, with what is on both sides of it on as many as you say. */
const parts = (sides: number[]): Solid[][] => [
  // What it runs on.
  [...box(-6.9, 5.2, 0.98, 2.3, -0.74, 0.74, { tone: 'glass' }), ...few([...truck(9.4), ...truck(13)])],
  [
    ...rolling([[-6.2, 0.48], [-4.2, 0.48]]), ...rolling([[4.05, 0.56]]), ...rolling([...pair(9.4), ...pair(13)]),
    ...sides.flatMap((s) => GREAT.flatMap((x) => ghost(x - BIG - 0.03, x + BIG + 0.03, RAIL, RAIL + BIG * 2 + 0.02, s > 0 ? 0.78 : -0.96, s > 0 ? 0.96 : -0.78, (b) => great(b, x, s)))),
    ...sides.flatMap((s) => ghost(-4.7, 2.6, AXIS - 0.5, AXIS + 0.94, s > 0 ? 1.0 : -1.22, s > 0 ? 1.22 : -1.0, (b) => rods(b, s))),
    ...ghost(-PLACE * 1.1, PLACE * 1.1, AXIS - PLACE * 1.1, AXIS + PLACE * 1.1, 1.26, Z, dial),
  ],
  // The cylinders, with their valve chests.
  sides.flatMap((s) => [
    ...lathe(AXIS, s * 1.24, [[-5.98, 0.24], [-5.9, 0.37], [-4.76, 0.37], [-4.68, 0.24]], { n: 20, rings: [0, 1, 2, 3] }),
    ...lathe(AXIS + 0.62, s * 1.14, [[-5.98, 0.2], [-4.6, 0.2]], { n: 14 }),
  ]),
  // The boiler: a bullet in front, a lamp in the middle of that, bands round it to where the fire is.
  [
    ...lathe(BARREL, 0, [[-8.28, 0.2], [-8.2, 0.34], [-7.86, 0.66], [-7.36, 0.88], [-6.86, 0.97], [-5.1, 0.97]], { rings: [0, 1, 4, 5], n: 28 }),
    ...lathe(BARREL, 0, [[-5.1, 0.93], [-3.4, 0.95], [-1.7, 0.98], [0, 1.01], [1.8, 1.04]], { rings: [1, 2, 3, 4], n: 28 }),
    ...loft([1.8, 4.6].map((x): [number, P2[]] => [x, round(1.06, BARREL, 0, 28).map(([z, y]): P2 => [z * 1.03, Math.max(y, 2.4)])])),
  ],
  [
    ...turned(-6.1, 0, [[0.36, 4.2], [0.28, 4.4], [0.26, 4.72], [0.36, 4.84], [0.34, 4.94]], { n: 14, rings: [1, 3, 4] }),
    ...turned(-3.9, 0, [[0.4, 4.2], [0.4, 4.5], [0.26, 4.66], [0, 4.7]], { n: 12, rings: [1] }),
    ...turned(-1.4, 0, [[0.5, 4.2], [0.5, 4.52], [0.34, 4.74], [0, 4.8]], { n: 14, rings: [1] }),
    ...few([...turned(2.5, 0.2, [[0.09, 4.36], [0.09, 4.74]], { n: 6 }), ...turned(2.5, -0.2, [[0.09, 4.36], [0.09, 4.74]], { n: 6 }), ...turned(3.5, 0, [[0.05, 4.36], [0.05, 4.8], [0.1, 4.82], [0.1, 4.94]], { n: 6 })]),
  ],
  // The boards along both sides, with their edge turned down, the steps and the rail over them.
  sides.flatMap((s) => [
    ...box(-7.1, 4.6, 2.62, 2.74, s > 0 ? 0.9 : -1.52, s > 0 ? 1.52 : -0.9),
    ...box(-7.1, 4.6, 2.36, 2.62, s > 0 ? 1.46 : -1.52, s > 0 ? 1.52 : -1.46, { [s > 0 ? 'front' : 'back']: [thin([-7.1, 2.42, s * 1.521], [4.6, 2.42, s * 1.521]), ...steps(-7, 4.5, 23).map((x) => thin([x, 2.46, s * 1.521], [x, 2.58, s * 1.521]))] }),
    ...few(wire(-6.6, 4.4, 2.74, 3.86, s * 1.1 - 0.02, s * 1.1 + 0.02, [['detail', [[[-6.6, 3.72, s * 1.06], [4.4, 3.84, s * 1.12]]]], ['thin', [-5.4, -2.9, -0.4, 2.1].map((x): P3[] => [[x, 3.74, s * 1.06], [x, 3.62, s * 0.98]])]])),
    ...box(-3.1, -1.7, 2.74, 3.2, s > 0 ? 1.0 : -1.36, s > 0 ? 1.36 : -1.0, { tone: 'end' }),
  ]),
  // The beam in front, its buffers, and the bars that push a cow out of the way.
  [
    ...box(-7.75, -7.5, 1.5, 2.1, -1.55, 1.55, { tone: 'end' }), ...box(-7.5, -6.9, 1.7, 2.62, -1.3, 1.3, { tone: 'side' }),
    ...sides.flatMap((s) => lathe(1.78, s * 0.98, [[-8.24, 0.24], [-8.16, 0.24], [-8.15, 0.1], [-7.75, 0.13]], { n: 12, rings: [0, 1] })),
    ...block([[-8.3, 0.78, 0.5], [-7.6, 0.78, 1.3], [-7.6, 1.5, 1.3]], { tone: 'end', side: steps(0, 1, 6).map((q) => line([[lerp(-8.3, -7.6, q), 0.78, lerp(0.5, 1.3, q)], [-7.6, lerp(0.78, 1.5, q), 1.3]], 'thin')) }),
  ],
  // The tender behind it: water, and coal heaped on that.
  [
    ...box(7.5, 14.7, 1.3, 1.6, -1.4, 1.4, { tone: 'end' }),
    ...loft([7.6, 14.6].map((x): [number, P2[]] => [x, [[1.5, 1.6], [1.5, 3.3], [1.34, 3.62], [-1.34, 3.62], [-1.5, 3.3], [-1.5, 1.6]]]), { rings: [0, 1], hard: true }).map((q) => ({ ...q, faces: q.faces.map((g) => {
      if (Math.abs(g.n[2]) < 0.95) return g;
      const z = 1.5 * Math.sign(g.n[2]);
      return { ...g, strokes: [...g.strokes, { pts: [[7.8, 1.9, z], [14.4, 1.9, z], [14.4, 3, z], [7.8, 3, z], [7.8, 1.9, z]] as P3[], ink: 'thin' as const }] };
    }) })),
  ],
  loft(steps(7.9, 13.4, 7).map((x, i): [number, P2[]] => { const y = 3.62 + 0.75 * Math.sin(Math.PI * clamp((i + 0.6) / 7.6)) + 0.12 * hash(i); return [x, [[1.2, 3.6], [0.8, lerp(3.62, y, 0.7)], [0.2, y], [-0.5, y - 0.06], [-1.2, 3.6]]]; }), { rings: [1, 2, 3, 4, 5, 6], hard: true, tone: 'end' }).map((q) => ({ ...q, faces: q.faces.map((g, i) => ({ ...g, strokes: g.strokes.map((m) => ({ ...m, ink: 'thin' as const })).filter((_, j) => hash(i * 7 + j) > 0.35) })) })),
  // The cab, open at the sides, and its roof.
  box(4.6, 7.0, 1.9, 4.2, -1.52, 1.52, { walls: (at, h, m) => (m % 2 ? [...[-0.9, 0.9].map((u) => pane(at, u - 0.4, u + 0.4, 3.3, 4.0))] : [pane(at, -0.95, -0.12, 3.1, 4.0, 'glass'), pane(at, 0.08, 0.86, 2.0, 4.0, 'glass'), thin(at(-h, 2.86), at(-0.02, 2.86)), mark(at(0.2, 2.0), at(0.2, 3.0)), mark(at(0.74, 2.0), at(0.74, 3.0))]) }),
  loft([4.3, 7.5].map((x): [number, P2[]] => [x, [[1.62, 4.14], [1.62, 4.24], [1.1, 4.56], [0.4, 4.7], [-0.4, 4.7], [-1.1, 4.56], [-1.62, 4.24], [-1.62, 4.14]]]), { rings: [0, 1] }),
];
export const steamer = once(() => ({ face: { x: 0, y: AXIS, z: Z, wide: PLACE * 2, high: PLACE * 2 }, model: model(() => parts([1, -1]).flat(), 23, 5) }));
/** The same from far off, in a few strokes. */
const STEAMER_FAR = model(() => layered(parts([1])), 23, 5);

/* ── The scene ─────────────────────────────────────────────────────────── */

/** The other track, and where on it the engine ends up: seen from between the two. */
const LINE = 15.5;
export const WHEEL: Stand = { what: steamer, s: 430, z: LINE, turn: 180 };
const NAME_2: Stand = { ...NAME, s: 54, z: -13, turn: 96 };
/** Where the engine is while we are at s: under way at two fifths of our pace, until it stops for water. */
const [SLOW, HALT] = [0.4, 540];
const engineAt = (s: number) => { const q = part(s, 400, HALT); return WHEEL.s - SLOW * (s < 400 ? 400 - s + (HALT - 400) / 2 : ((HALT - 400) / 2) * (1 - q) ** 2); };
/** What it pulls, from the tender back, and what that says. */
type Load = 'heap' | 'heap2' | 'tank' | 'van' | 0 | 1 | 2 | 3;
const LOAD: Load[] = [3, 'tank', 'heap', 2, 'tank', 'tank', 1, 'heap2', 0, 'heap', 'van'];
const boxes = new Map<string, Model>();
const loadOf = (c: Ctx, l: Load): Model => {
  if (l === 'heap') return HEAP;
  if (l === 'heap2') return HEAP_2;
  if (l === 'tank') return TANK;
  if (l === 'van') return VAN;
  const { examples, tools, morphs, icons } = c.facts;
  const [count, what] = ([[examples, 'live examples'], [tools, 'free tools'], [morphs, 'icon morphs'], [icons, 'icons']] as const)[l];
  const key = `${count} ${what}`;
  let m = boxes.get(key);
  if (!m) boxes.set(key, (m = stacked(count.toLocaleString('en-US'), what)));
  return m;
};
/** All of it, from the engine to the guard's van. */
const goods = (c: Ctx): Item[] => {
  const { pen, v, road, s } = c;
  const e = engineAt(s);
  const gone = e - WHEEL.s;
  const at = (d: number): Pose => ({ ...poseOf(road, { s: d, z: LINE, turn: 180 }), rolled: -gone });
  const front = at(e);
  return [
    { depth: v.turn(front.at)[2], p: front.at, draw: () => { steam.gone = gone; drawModel(pen, v, small(c, front.at, 15) ? STEAMER_FAR : WHEEL.what(c.shape).model, front); steam.gone = 0; c.lift('to'); } },
    ...LOAD.map((l, i): Item => { const pose = at(e - 14.7 - 7.6 - i * STEP); return { depth: v.turn(pose.at)[2], p: pose.at, draw: () => { steam.gone = gone; drawModel(pen, v, loadOf(c, l), pose); steam.gone = 0; } }; }),
  ];
};
/** Its smoke: puff after puff, wider and thinner as it goes up, and left behind by whoever makes it. */
const PUFFS = 24;
/** The outline of a few round heads grown into one: how far out it is, in each direction. */
const cloud = (id: number, turn: number, points = 38): P2[] => {
  const heads = Array.from({ length: 6 }, (_, j) => ({ a: ((j + 0.55 * (hash(id * 7 + j) - 0.5)) / 6) * 2 * Math.PI + turn, r: 0.42 + 0.24 * hash(id * 5 + j * 3 + 1) }));
  return Array.from({ length: points }, (_, i) => {
    const a = (i / points) * 2 * Math.PI;
    const far = heads.reduce((m, h) => { const [c, q] = [Math.cos(a - h.a), Math.sin(a - h.a)]; const in2 = h.r ** 2 - (0.56 * q) ** 2; return c > 0 && in2 > 0 ? Math.max(m, 0.56 * c + Math.sqrt(in2)) : m; }, 0.5);
    return [far * Math.cos(a), far * Math.sin(a)];
  });
};
const smoke = (c: Ctx): Item[] => {
  const { pen, v, road, s, t } = c;
  const from = engineAt(s) + 6.1;
  const pull = SLOW * Math.min(26, Math.abs(c.speed)) * (1 - part(s, 400, HALT));
  return Array.from({ length: PUFFS }, (_, i): Item => {
    const age = t * 0.13 + i / PUFFS;
    const [u, id] = [age % 1, i + PUFFS * Math.floor(age)];
    const p = road.side(from - (1.8 + pull * 5.6) * u ** 1.3, LINE + (hash(id) - 0.5) * 2.2 * u, 5.2 + 10.5 * u ** 0.74);
    const r = lerp(0.34, 3.1, u ** 0.56);
    return { depth: v.turn(p)[2] - 1 - u, p, draw: () => {
      const q = v.turn(p);
      if (q[2] > v.near - 2) return;
      const [x, y, k] = v.flat(q);
      if (r * k < 1.5 || x < -r * k || x > c.w + r * k || y < -r * k) return;
      pen.path(`M${cloud(id, u * (hash(id + 0.5) - 0.5) * 2).map(([a, b]) => `${(x + a * r * k).toFixed(1)} ${(y - b * r * k * 0.88).toFixed(1)}`).join('L')}Z`, 'top-line', Math.min(1, u * 14) * (1 - part(u, 0.3, 1)) ** 0.8);
    } };
  });
};
/** Where it stops for water: an iron tank on legs, and the crane that swings over to it. */
const CISTERN = model(() => few([
  ...[-1.9, 1.9].flatMap((x) => [-1.3, 1.3].flatMap((z) => box(x - 0.12, x + 0.12, 0, 5.5, z - 0.12, z + 0.12))),
  ...wire(-1.9, 1.9, 0, 5.5, -1.3, 1.3, [['detail', [1.3, -1.3].flatMap((z): P3[][] => [0, 2.75].flatMap((y): P3[][] => [[[-1.9, y, z], [1.9, y + 2.75, z]], [[1.9, y, z], [-1.9, y + 2.75, z]]]).concat([[[-1.9, 2.75, z], [1.9, 2.75, z]]]))]]),
  ...box(-2.8, 2.8, 5.5, 5.75, -2, 2, { tone: 'end' }),
  ...box(-2.6, 2.6, 5.75, 8.2, -1.8, 1.8, { walls: (at, h) => [...steps(-h, h, Math.round((h * 2) / 1.2)).slice(1, -1).map((u) => thin(at(u, 5.75), at(u, 8.2))), thin(at(-h, 6.97), at(h, 6.97))], top: [pane((u, y) => [u, 8.2, y], -2.48, 2.48, -1.68, 1.68, 'glass', 'thin')] }),
  ...wire(2.6, 2.95, 0, 8.6, -0.2, 0.2, [['thin', [...[-0.2, 0.2].map((z): P3[] => [[2.9, 0, z], [2.9, 8.5, z]]), ...steps(0.4, 8.2, 20).map((y): P3[] => [[2.9, y, -0.2], [2.9, y, 0.2]])]]]),
]), 5.6, 8.4);
const CRANE = model(() => few([
  ...turned(0, 0, [[0.34, 0], [0.34, 0.3], [0.15, 0.42], [0.13, 4.7], [0.21, 4.78], [0.21, 5.1], [0, 5.3]], { n: 10, rings: [1, 2, 4, 5] }),
  ...box(-0.11, 0.11, 4.8, 5.02, -2.9, -0.1), ...box(-0.15, 0.15, 4.1, 4.86, -3.05, -2.75, { tone: 'end' }),
]), 1, 5.3);

/** Whoever rides at the end of it, out on the balcony. */
const guard = (c: Ctx): Item => { const it = thing(c, WALKERS[1], 0, 0, 150, { at: c.road.side(engineAt(c.s) - 22.3 - 10 * STEP - 4.3, LINE - 0.5, FLOOR + 0.02) }); return { ...it, depth: it.depth + 1.5 }; };
/** Along the track beside the line: they get on as we do, only slower. */
const LANE: [m: Model, s: number, z: number, way: 1 | -1][] = [[CART, 132, -6.4, 1], [CYCLE, 171, -6, 1], [WALKERS[2], 206, -5.6, -1], [WALKERS[1], 207.6, -6.3, -1], [MILKMAN, 250, -6.4, -1], [CART, 284, -6.4, 1], [BIKE, 338, -6.2, -1], [CYCLE, 356, -6, 1]];
const lane = (c: Ctx): Item[] => LANE.map(([m, d, z, way]) => { const gone = way * c.s * 0.07; return smaller(c, m, d + gone, z, way > 0 ? 0 : 180, { rolled: Math.abs(gone) }); });
const ROAD = makeRoad(720, (s) => 0.045 * Math.sin((s - 40) / 90) * part(s, 60, 140) * (1 - part(s, 310, 390)));

export const GOODS: Scene = {
  id: 'boards', lane: () => 0, run: [[0, 40], [1, 540]], road: ROAD,
  stops: [[1, 'The steam engine', 540]],
  keys: [
    // As high as puts our own wire on the seam between two boxes, and not across the words.
    { q: 0.1, at: [4, 2.6, 3], yaw: 142, pitch: 12, dist: 48, size: 25, cx: 0.5, cy: 0.64 },
    { q: 0.22, at: [7, 3, 4], yaw: 154, pitch: 10.6, dist: 45, size: 27, cx: 0.46, cy: 0.64 },
    { q: 0.42, at: [8, 3, 5], yaw: 172, pitch: 11.4, dist: 41, size: 30, cx: 0.44, cy: 0.62 },
    { q: 0.6, at: [6, 3, 5], yaw: 157, pitch: 10.8, dist: 44, size: 28, cx: 0.46, cy: 0.62 },
    { q: 0.73, at: [-10, 3, 10], yaw: 143, pitch: 20, dist: 42, size: 29, cx: 0.5, cy: 0.56 },
    // Over the roof of our own, and down between the two.
    { q: 0.83, pin: ROAD.side(418.6, LINE - 0.4, 2.2), yaw: 155, pitch: 38, dist: 19, size: 64, cx: 0.5, cy: 0.52 },
    { q: 0.91, pin: ROAD.side(427, LINE - 1.3, 1.6), yaw: 171, pitch: 12, dist: 9.4, size: 126, cx: 0.54, cy: 0.54 },
  ],
  from: (r) => surfaceOf(ROAD, NAME_2, r.shape),
  to: (r, _car, s) => dialOf(ROAD, { ...WHEEL, s: engineAt(s) }, r),
  draw: (c) => {
    const { pen, v, road, s } = c;
    country(c, { seed: 22, birds: true });
    clock.time = c.t;
    clock.alpha = c.slides ? 1 : 1 - part(c.q, 0.92, 0.98);
    // A cart track, for whoever is in less of a hurry.
    pen.path([-5.4, -7].map((z) => trace(v, strides(road, s - 90, s + 260, nearest(road, v.eye, s)).map((d) => road.side(d, z + 0.3 * Math.sin(d / 9), 0.02)))).join(''), 'thin', 0.8);
    drawTrack(pen, v, road, s, { z: LINE });
    drawTrack(pen, v, road, s, ahead(c));
    shade(c);
    paint(c, [
      // Nothing comes between you and the page you leave.
      { ...stand(c, NAME_2, 'from'), p: undefined, depth: 1e6 },
      ...goods(c), thing(c, CISTERN, 425, LINE + 8.5), thing(c, CRANE, WHEEL.s - 11.4, LINE + 3, 90), guard(c), ...smoke(c), ...signals(c, [150], 3.1), ...overhead(c, { side: 1, start: 22 }), ...lane(c),
      ...plants(c, [
        { kinds: ['round', 'palm', 'gulmohar', 'palm'], every: 15, z: 40, wide: 22, tall: [7, 12], seed: 22, gaps: 0.3, clear: [[414, 440]] },
        { kinds: ['grass', 'bush', 'grass'], every: 3, z: 7.4, wide: 3.4, tall: [0.4, 0.9], seed: 23, gaps: 0.35, herd: 4, clear: [[414, 442]] },
        { kinds: ['grass', 'bush', 'grass'], every: 3, z: -4.1, wide: 0.8, tall: [0.3, 0.7], seed: 24, gaps: 0.4, herd: 3 },
        { kinds: ['grass', 'bush', 'grass', 'rock'], every: 3.4, z: -10.4, wide: 5, tall: [0.4, 1], seed: 26, gaps: 0.3, herd: 4, clear: [[-100, 78]] },
      ]),
    ]);
  },
};
