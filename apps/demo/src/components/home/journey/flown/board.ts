import { once, page } from '../aloft';
import { box, floors, hash, lines, pane, quad, thin, turned, uprights, type Dab, type On } from '../built';
import { COCKPIT } from '../cars/cockpit';
import type { Ctx, Key, Scene } from '../film';
import { type Item, makeRoad, type Road } from '../land';
import { card, say, type Sheet } from '../posters';
import { dash, paint } from '../props';
import { drawModel, model, type Model, type Pose, type Solid, steps } from '../solid';
import { DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { airs, hung, type Spot } from './air';
import { land } from './below';

/* ── 6. A city by night that is a circuit board from above ─────────────── */

const road = makeRoad(1300);
/** What lies flat is made standing up, its face to you, and laid down by this: up is on along the way, and its face is its roof. */
export const laidAt = (on: Road, s: number, z: number): Pose => ({ at: on.side(s, z), heading: on.at(s).h + 90, roll: -90 });

/* ── The buildings ─────────────────────────────────────────────────────── */

/** Legs along both long sides of a chip: the way in to a house, sixteen times. */
const pins = (half: number, deep: number, n: number, long = 2.6): Solid[] => [-1, 1].flatMap((q) => steps(-half + 2, half - 2, n - 1).flatMap((u) => box(u - 0.55, u + 0.55, q > 0 ? deep : -deep - long, q > 0 ? deep + long : -deep, 0.1, 1.5, { tone: 'lit' })));
/** One with a name on its roof, in lamps, for whoever comes over. */
const named = (name: string, i: number): Model => model(() => {
  const [w, d, h] = [27, 14.5, 13 + (i * 5) % 11];
  const roof: On = (u, y) => [u, y, h];
  const size = Math.min(9.6, (w * 2 - 8) / (name.length * 0.56));
  const wall = (seed: number) => ({ storey: 3.4, panes: 14, seed: seed + i * 5, lit: 0.34 });
  return [
    ...pins(w, d, 14),
    ...box(-w, w, -d, d, 0, h, {
      front: [
        { pts: quad(roof, 1.3 - w, w - 1.3, 1.3 - d, d - 1.3), ink: 'line', close: true },
        { pts: steps(0, 360, 14).slice(1).map((a) => roof(3.6 - w + 0.9 * Math.cos(a * DEG), d - 3.6 + 0.9 * Math.sin(a * DEG))), fill: 'glass', ink: 'thin', close: true },
        ...steps(4 - w, w - 4, 12).flatMap((u) => [-1, 1].map((q): Dab => ({ pts: quad(roof, u - 0.22, u + 0.22, q * (d - 0.65) - 0.22, q * (d - 0.65) + 0.22), fill: 'lit' }))),
      ],
      under: floors((u, y) => [u, -d, y], -w + 1, w - 1, 0.6, h - 0.8, wall(1)), top: floors((u, y) => [-u, d, y], -w + 1, w - 1, 0.6, h - 0.8, wall(2)),
      right: floors((u, y) => [w, u, y], -d + 1, d - 1, 0.6, h - 0.8, { ...wall(3), panes: 7 }), left: floors((u, y) => [-w, -u, y], -d + 1, d - 1, 0.6, h - 0.8, { ...wall(4), panes: 7 }),
      more: (b) => {
        if (b.eye[2] < h) return;
        say(b, name, [0, -size * 0.36, h + 0.02], size, 'word');
      },
    }),
  ];
}, 60, 34);
/** Smaller things, that stand as houses do. */
const cap = (r: number, h: number, seed: number): Model => model(() => [
  ...turned(0, 0, [[r * 1.12, 0], [r * 1.12, 1.2]], { n: 14, rings: [1], tone: 'end' }),
  ...turned(0, 0, [[r, 1.2], [r, h]], { n: 14, rings: [1], on: (at, half, i) => (i < 3 ? [{ pts: quad(at, -half, half, 1.4, h - 0.6), fill: 'lit' }] : floors(at, -half * 0.9, half * 0.9, 1.6, h - 0.6, { storey: 3.2, panes: 2, seed: seed + i, lit: 0.2 })) }),
  ...turned(0, 0, [[r, h], [r * 0.82, h + 0.7], [0.1, h + 0.75]], { n: 14, rings: [0, 1], tone: 'top', flat: true }),
], r * 2.4, h);
const block = (l: number, d: number, h: number, seed: number, legs: number): Model => model(() => {
  const o = { storey: 3.3, seed, lit: 0.26 };
  const top: On = (u, q) => [u, h, -q];
  return [
    ...(legs ? [-1, 1].flatMap((q) => steps(-l + 1.4, l - 1.4, legs - 1).flatMap((u) => box(u - 0.45, u + 0.45, 0.1, 1.3, q > 0 ? d : -d - 1.9, q > 0 ? d + 1.9 : -d, { tone: 'lit' }))) : []),
    ...box(-l, l, 0, h, -d, d, {
      front: floors((u, y) => [u, y, d], -l + 0.6, l - 0.6, 0.5, h - 0.5, { ...o, panes: Math.round(l) }), back: floors((u, y) => [-u, y, -d], -l + 0.6, l - 0.6, 0.5, h - 0.5, { ...o, panes: Math.round(l) }),
      right: floors((u, y) => [l, y, -u], -d + 0.6, d - 0.6, 0.5, h - 0.5, { ...o, panes: Math.round(d) }), left: floors((u, y) => [-l, y, u], -d + 0.6, d - 0.6, 0.5, h - 0.5, { ...o, panes: Math.round(d) }),
      top: [{ pts: quad(top, 0.7 - l, l - 0.7, 0.7 - d, d - 0.7), ink: 'thin', close: true }, ...(legs ? [{ pts: steps(0, 360, 10).slice(1).map((a) => top(2.4 - l + 0.55 * Math.cos(a * DEG), d - 2.4 + 0.55 * Math.sin(a * DEG))), fill: 'glass' as const, ink: 'thin' as const, close: true }, thin(top(-l * 0.3, 0), top(l * 0.6, 0))] : [])],
    }),
  ];
}, l * 2 + 4, h);
/** Bands round its middle, and bright at both ends. */
const RESISTOR = model(() => [
  ...box(-6.4, -4.6, 0, 4.4, -2.7, 2.7, { tone: 'lit' }), ...box(4.6, 6.4, 0, 4.4, -2.7, 2.7, { tone: 'lit' }),
  ...box(-4.6, 4.6, 0, 4.2, -2.6, 2.6, { top: [-2.6, -0.4, 1.8].map((u) => pane((x, q) => [u + x, 4.2, -q], 0, 0.9, -2.6, 2.6, 'lit', 'thin')), front: [-2.6, -0.4, 1.8].map((u) => pane((x, y) => [u + x, y, 2.6], 0, 0.9, 0, 4.2, 'lit', 'thin')), back: [-2.6, -0.4, 1.8].map((u) => pane((x, y) => [u + x, y, -2.6], 0, 0.9, 0, 4.2, 'lit', 'thin')) }),
], 14, 5);
/** A row of slabs, to keep something cool: or six towers, wall to wall. */
const SINK = model(() => [
  ...box(-10, 10, 0, 3, -8, 8, { front: uprights((u, y) => [u, y, 8], -10, 10, 0, 3, 14) }),
  ...steps(-8.6, 8.6, 6).flatMap((x, i) => box(x - 0.85, x + 0.85, 3, 25 + (i % 2) * 3, -7.6, 7.6, { front: lines((u, y) => [x + u, y, 7.6], -0.85, 0.85, 3, 25, 8), right: floors((u, y) => [x + 0.85, y, -u], -7.2, 7.2, 3.4, 25, { storey: 3.4, panes: 6, seed: i * 7, lit: 0.2 }), left: floors((u, y) => [x - 0.85, y, u], -7.2, 7.2, 3.4, 25, { storey: 3.4, panes: 6, seed: i * 9, lit: 0.2 }) })),
], 22, 28);
const PARTS: Model[] = [cap(4.6, 15, 3), block(8, 5.4, 9, 5, 6), RESISTOR, block(11, 7, 6.5, 9, 9), cap(3, 22, 8), RESISTOR, block(5.6, 5.6, 19, 13, 0), SINK, block(9, 4.4, 12, 21, 7), cap(6, 9, 12)];

/** The roof you go down on: as wide as the page is, legs all round it. */
export const chipOf = once((shape) => {
  const high = 58;
  const wide = high * shape;
  const h = 17;
  const s: Sheet = { x: 0, y: 0, z: h, wide, high };
  const [l, d] = [wide / 2 + 5, high / 2 + 5];
  const roof: On = (u, y) => [u, y, h - 0.02];
  const foot = (n: number, at: (q: number) => [number, number, number, number]): Solid[] => steps(-1, 1, n - 1).flatMap((q) => { const [x0, x1, y0, y1] = at(q); return box(x0, x1, y0, y1, 0.1, 1.8, { tone: 'lit' }); });
  const wall = (n: number, seed: number) => ({ storey: 3.4, panes: n, seed, lit: 0.42 });
  const [nx, ny] = [Math.round(l / 2.6), Math.round(d / 2.6)];
  return { face: s, model: model(() => [
    ...foot(nx, (q) => [q * (l - 3) - 0.7, q * (l - 3) + 0.7, -d - 4, -d]), ...foot(nx, (q) => [q * (l - 3) - 0.7, q * (l - 3) + 0.7, d, d + 4]),
    ...foot(ny, (q) => [-l - 4, -l, q * (d - 3) - 0.7, q * (d - 3) + 0.7]), ...foot(ny, (q) => [l, l + 4, q * (d - 3) - 0.7, q * (d - 3) + 0.7]),
    ...box(-l, l, -d, d, 0, h, {
      front: [
        { pts: quad(roof, 1.6 - l, l - 1.6, 1.6 - d, d - 1.6), ink: 'line', close: true },
        { pts: steps(0, 360, 16).slice(1).map((a) => roof(3.3 - l + 0.85 * Math.cos(a * DEG), d - 3.3 + 0.85 * Math.sin(a * DEG))), fill: 'lit', ink: 'line', close: true },
      ],
      under: floors((u, y) => [u, -d, y], -l + 1, l - 1, 0.8, h - 1, wall(nx, 2)), top: floors((u, y) => [-u, d, y], -l + 1, l - 1, 0.8, h - 1, wall(nx, 4)), right: floors((u, y) => [l, u, y], -d + 1, d - 1, 0.8, h - 1, wall(ny, 6)), left: floors((u, y) => [-l, -u, y], -d + 1, d - 1, 0.8, h - 1, wall(ny, 8)),
      more: page(s, card(s, 'One core', 'eight frameworks')),
    }),
  ], wide + 20, high + 20) };
});

/* ── What runs between them ────────────────────────────────────────────── */

const CHIP: Spot = { s: 902, z: 0 };
const NAMES = (i: number): [s: number, z: number] => [190 + i * 82, i % 2 ? 47 : -47];
/** Streets, each a line on a board: out from a leg, a corner cut off, and along with all the others. */
type Way = { pts: P2[]; long: number; at: number[] };
const way = (pts: P2[]): Way => { const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, at, long: at[at.length - 1] }; };
/** The eleven down the middle, that everything comes to. */
const BUS = steps(-15, 15, 10).map((z) => way([[-300, z], [CHIP.s - 38, z]]));
const STREETS: Way[] = Array.from({ length: 8 }).flatMap((_, i) => {
  const [s, z] = NAMES(i);
  const q = Math.sign(z);
  return Array.from({ length: 14 }, (_, k): Way => {
    const x = z + lerp(-25, 25, k / 13);
    const near = k % 2 === 0;
    const [from, dir] = [s + (near ? -17 : 17), near ? -1 : 1];
    const out = 6 + 1.9 * (q > 0 ? k : 13 - k);
    // Some go to the middle, the others to the outside, each on its own line.
    const inner = q > 0 ? k < 7 : k > 6;
    const end = inner ? q * (17 + (q > 0 ? k : 13 - k) * 1.6) : q * (78 + (q > 0 ? k : 13 - k) * 2.4);
    const bend = Math.abs(end - x);
    return way([[from, x], [from + dir * out, x], [from + dir * (out + bend), end], [from + dir * (out + bend + 34 + 40 * hash(i * 14 + k)), end]]);
  });
});
/** Out there it goes on: long lines with a step in them. */
const OUTER: Way[] = [-1, 1].flatMap((q) => Array.from({ length: 26 }, (_, k): Way => {
  const [a, z0, d] = [-260 + 58 * k + 30 * hash(k + q), q * (112 + 30 * (k % 5)), (hash(k * 3 + q) > 0.5 ? 1 : -1) * 15];
  return way([[a, z0], [a + 60, z0], [a + 60 + Math.abs(d), z0 + d], [a + 170 + 60 * hash(k * 7), z0 + d]]);
}));
/** Off all four sides of the great one. */
const ROUND: Way[] = [-1, 1].flatMap((q) => [
  ...Array.from({ length: 13 }, (_, k): Way => { const [a, r] = [CHIP.s - 30 + k * 5, 56 + 5 * k]; return way([[a, q * 62], [a, q * (62 + r * 0.5)], [a + (k - 6) * 9, q * (62 + r * 0.5 + Math.abs(k - 6) * 9)], [a + (k - 6) * 9, q * (150 + 5 * k)]]); }),
  ...Array.from({ length: 9 }, (_, k): Way => { const z = q * (22 + 3.6 * k); return way([[CHIP.s - 38, z], [CHIP.s - 44 - 3 * k, z], [CHIP.s - 44 - 3 * k - 22, z + q * 22], [CHIP.s - 96 - 5 * k, z + q * 22]]); }),
  ...Array.from({ length: 12 }, (_, k): Way => { const z = q * (4 + 4.4 * k); return way([[CHIP.s + 38, z], [CHIP.s + 46 + 2 * k, z], [CHIP.s + 46 + 2 * k + 16, z + q * 16], [CHIP.s + 120 + 9 * k, z + q * 16]]); }),
]);
const WAYS = [...BUS, ...STREETS, ...OUTER, ...ROUND];
const along = (w: Way, d: number): P2 => { let i = 1; while (i < w.at.length - 1 && w.at[i] < d) i++; const q = (d - w.at[i - 1]) / (w.at[i] - w.at[i - 1]); return [lerp(w.pts[i - 1][0], w.pts[i][0], q), lerp(w.pts[i - 1][1], w.pts[i][1], q)]; };
const drawWays = (c: Ctx, by: number) => {
  const { pen, v, t, w, h, road } = c;
  const s = c.s + by;
  const g = (p: P2): P3 => road.side(p[0] - by, p[1], 0.04);
  const seen = (y: Way) => { const [a, b] = [y.pts[0][0], y.pts[y.pts.length - 1][0]]; return Math.max(a, b) > s - 130 && Math.min(a, b) < s + 620; };
  let [main, fine, dots, reds, holes, rims] = ['', '', '', '', '', ''];
  WAYS.forEach((y, n) => {
    if (!seen(y)) return;
    const line = trace(v, y.pts.map(g));
    if (n < BUS.length || n % 3 === 0) main += line; else fine += line;
    // Where one ends, a hole goes through the board: a roundabout, if you are down there.
    if (n >= BUS.length) for (const p of [y.pts[y.pts.length - 1], ...(n >= BUS.length + STREETS.length && n < BUS.length + STREETS.length + OUTER.length ? [y.pts[0]] : [])]) { const o = g(p); const round = (r: number) => steps(0, 360, 12).slice(1).map((a): P3 => [o[0] + r * Math.cos(a * DEG), 0.05, o[2] + r * Math.sin(a * DEG)]); rims += face(v, round(1.9)); holes += face(v, round(0.85)); }
    // And what goes along it, one light after another.
    const [gap, pace] = [n < BUS.length ? 46 : 38, (n % 2 ? 1 : -1) * (9 + 7 * hash(n))];
    for (let d = (((t * pace + 40 * hash(n + 3)) % gap) + gap) % gap; d < y.long; d += gap) {
      const p = along(y, d);
      if (p[0] < s - 110 || p[0] > s + 460) continue;
      const q = v.turn(g(p));
      if (q[2] > v.near) continue;
      const [x, yy] = v.flat(q);
      if (x < 0 || x > w || yy < 0 || yy > h) continue;
      const dot = `M${x.toFixed(1)} ${yy.toFixed(1)}h.01`;
      if ((n * 7 + Math.floor((d - t * pace) / gap)) % 4 === 0) reds += dot; else dots += dot;
    }
  });
  pen.path(fine, 'thin', 0.75);
  pen.path(main, 'detail', 0.7);
  pen.path(rims, 'lit');
  pen.path(holes, 'glass');
  pen.path(dots, 'star-big');
  pen.path(reds, 'glow');
};
/** Where a thing may stand: clear of the names, of the middle, and of the great one. */
const HOUSES: [s: number, z: number, which: number, turn: number][] = [];
for (let s = -220; s < 1330; s += 31) for (const q of [-1, 1]) for (const [k, z0] of [27, 58, 89, 122, 156, 190, 226].entries()) {
  const n = s * 1.3 + q * 7 + k * 17;
  const [a, z] = [s + (hash(n) - 0.5) * 7, q * (z0 + (hash(n + 1) - 0.5) * 6)];
  if (hash(n + 2) < 0.2) continue;
  if (Array.from({ length: 8 }).some((_, i) => { const [d, e] = NAMES(i); return Math.abs(a - d) < 34 && Math.abs(z - e) < 41; })) continue;
  if (Math.abs(a - CHIP.s) < 62 && Math.abs(z) < 92) continue;
  // The ones next to the middle are low: nothing stands between you and a name.
  const which = k === 0 ? [2, 5, 3][Math.floor(hash(n + 3) * 3)] : Math.floor(hash(n + 3) * PARTS.length);
  HOUSES.push([a, z, which, hash(n + 4) > 0.5 ? 90 : 0]);
}
const NAMED = new Map<string, Model>();
/** All of it, with the great chip standing `by` metres nearer to where the way starts than it does here. */
export const board = (c: Ctx, by = 0, side: 'from' | 'to' = 'to'): Item[] => {
  const { pen, v, facts, road } = c;
  const s = c.s + by;
  const at = (d: number, z: number, y = 0) => road.side(d - by, z, y);
  // The board itself: as far as the lights go.
  pen.path(face(v, ([[-420, -260], [CHIP.s + 230, -260], [CHIP.s + 230, 260], [-420, 260]] as P2[]).map(([d, z]) => at(d, z, 0.01))), 'ground');
  drawWays(c, by);
  const chip = chipOf(c.shape);
  const lay = laidAt(road, CHIP.s - by, CHIP.z);
  const far = 640 * (1 - pen.lite * 0.2);
  return [
    { depth: v.turn(lay.at)[2], draw: () => { drawModel(pen, v, chip.model, lay); c.lift(side); } },
    ...facts.frameworks.flatMap((name, i): Item[] => {
      const [d, z] = NAMES(i);
      if (d < s - 130 || d > s + far + 200) return [];
      const m = NAMED.get(name) ?? NAMED.set(name, named(name, i)).get(name)!;
      const pose = laidAt(road, d - by, z);
      return [{ depth: v.turn(pose.at)[2], draw: () => drawModel(pen, v, m, pose) }];
    }),
    ...HOUSES.filter(([d]) => d > s - 120 && d < s + far && d < CHIP.s + 200).map(([d, z, which, turn]): Item => { const p = at(d, z); return { depth: v.turn(p)[2], draw: () => drawModel(pen, v, PARTS[which], { at: p, heading: road.at(d - by).h + turn }) }; }),
  ];
};
/** Where that chip is in its own city. */
export const CHIP_AT = CHIP.s;

/* ── The scene ─────────────────────────────────────────────────────────── */

export const BOARD: Scene = {
  id: 'city', road, lane: (s) => 5 * Math.sin(s / 105) * soft(part(s, 60, 200)) * (1 - soft(part(s, 700, 820))), lean: 34,
  run: [[0, 0], [0.24, 120], [0.84, 742], [1, 866]],
  high: (s) => lerp(lerp(96, 74, soft(part(s, 60, 260))), 96, soft(part(s, 640, 840))),
  stops: [[0.86, 'Your framework, in lights', 764], [1, 'One core under all of them', CHIP.s]],
  cabin: [[-0.01, 0.24]],
  keys: [
    ...[...COCKPIT.keys].reverse().map((k, i): Key => ({ ...k, q: 0.055 + i * 0.03, inside: true })),
    { q: 0.33, at: [2, 0, 0], yaw: 78, pitch: 17, dist: 38, size: 31, cx: 0.5, cy: 0.52 },
    { q: 0.45, at: [34, -30, 0], yaw: 88, pitch: 36, dist: 124, size: 9.8, cx: 0.5, cy: 0.54 },
    { q: 0.76, at: [40, -40, 0], yaw: 91, pitch: 45, dist: 138, size: 8.6, cx: 0.5, cy: 0.54 },
    { q: 0.88, at: [44, -50, 0], yaw: 90, pitch: 66, dist: 132, size: 8.8, cx: 0.5, cy: 0.5 },
  ],
  late: 0.12,
  from: dash,
  to: (r) => { const k = chipOf(r.shape); return hung(laidAt(road, CHIP.s, CHIP.z), k.face); },
  draw: (c) => {
    airs(c);
    land(c, { seed: 6, bare: () => true, road: false, sun: [road.at(0).h + 16, 1.6], ridges: 0.7, far: 0.5 });
    paint(c, board(c));
  },
};
