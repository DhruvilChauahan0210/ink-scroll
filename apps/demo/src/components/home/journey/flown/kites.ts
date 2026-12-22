import { fit, flat, ink, kites, lump, once, page, strung, tiny } from '../aloft';
import { box, hash, lines, mark, pane, quad, thin, turned, wire, type Dab, type On } from '../built';
import type { Ctx, Scene } from '../film';
import { type Item, makeRoad } from '../land';
import { card, posters, type Sheet } from '../posters';
import { paint, smoke } from '../props';
import { drawModel, model, type Model, placed, type Pose, type Solid, steps } from '../solid';
import { DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { airs, dialed, hung, type Spot } from './air';
import { clouds, land } from './below';
import { crop, DIAL, drawCrop } from './race';

/* ── 3. Over the old town, on the day of the kites ─────────────────────── */

/** Somebody on a roof: which way they face, and how far up their arms are. */
const folk = (x: number, y: number, z: number, a = 0, up = 1): Solid[] => {
  const [c, s] = [Math.cos(a * DEG), Math.sin(a * DEG)];
  const hand = (q: number): P3 => [x + c * 0.42 - s * q * 0.2, y + 1.32 + up * 0.66, z + s * 0.42 + c * q * 0.2];
  const neck = (q: number): P3 => [x - s * q * 0.2, y + 1.34, z + c * q * 0.2];
  return [
    ...turned(x, z, [[0.17, y], [0.22, y + 0.7], [0.25, y + 1.3], [0.1, y + 1.44]], { n: 6, rings: [], tone: 'lit' }),
    ...turned(x, z, [[0.12, y + 1.48], [0.15, y + 1.62], [0.05, y + 1.76]], { n: 6, rings: [], tone: 'top' }),
    ...wire(x - 0.5, x + 0.5, y + 1.2, y + 2.1, z - 0.5, z + 0.5, [['detail', [[neck(-1), hand(-1)], [neck(1), hand(1)]]]]),
  ];
};
/** A spire of the old kind: straight to begin with, then in and in, a wheel of stone on top and a flag on that. */
const spire = (x: number, z: number, r: number, y: number, tall: number): Solid[] => [
  ...turned(x, z, [[r, y], [r * 0.98, y + tall * 0.3], [r * 0.86, y + tall * 0.55], [r * 0.62, y + tall * 0.76], [r * 0.32, y + tall * 0.92]], { n: 4, flat: true, from: 45, tone: 'side', on: (at, half) => [
    ...lines(at, -half * 0.5, half * 0.5, y + tall * 0.06, y + tall * 0.5, 7), thin(at(-half * 0.36, y), at(-half * 0.3, y + tall * 0.52)), thin(at(half * 0.36, y), at(half * 0.3, y + tall * 0.52)),
  ] }),
  ...turned(x, z, [[r * 0.4, y + tall * 0.92], [r * 0.46, y + tall * 0.95], [r * 0.38, y + tall * 0.985], [r * 0.12, y + tall]], { n: 9, rings: [0, 1], tone: 'top' }),
];
const FLAG = (x: number, y: number, z: number, long: number): Solid => lump(x - long, x + 0.05, y - 1, y + 2.6, z - 0.4, z + 0.4, (b) => {
  const f = (u: number, v: number): P3 => [x - u * long, y + 1.6 + v * 0.62 * (1 - u) - u * 0.24, z + 0.22 * u * Math.sin(posters.time * 5 - u * 5)];
  ink(b, 'detail', () => strung(b, [[[x, y - 1, z], [x, y + 2.4, z]]]));
  if (!tiny(b)) ink(b, 'red-fill', () => flat(b, [...steps(0, 1, 5).map((u) => f(u, 1)), ...steps(0.8, 0, 4).map((u) => f(u, -1))]));
});
/** A block of it: houses wall to wall, flat roofs at three heights, and everybody up on them. */
const quarter = (seed: number, temple = false): Model => model(() => {
  const r = (n: number) => hash(seed * 53.1 + n * 9.7);
  return Array.from({ length: 12 }).flatMap((_, n): Solid[] => {
    const [i, j] = [Math.floor(n / 3), n % 3];
    if (temple && (i === 1 || i === 2) && j < 2) {
      if (n !== 3) return [];
      // Four houses' worth of ground for the temple: its yard, a hall, the great spire with small ones at its feet.
      return [
        ...box(-13.5, 13.5, 0, 1.3, -20, 4.5, { tone: 'top', top: [{ pts: quad((u, q) => [u, 1.3, q], -12.6, 12.6, -19, 3.6), ink: 'thin', close: true }] }),
        ...box(-6.4, 6.4, 1.3, 6.2, -6.6, 2, { front: [-4, 0, 4].flatMap((u) => [pane((a, y) => [a, y, 2], u - 1, u + 1, 1.3, 4.6, 'glass')]), right: [pane((a, y) => [6.4, y, -2.3 - a], -2.6, 2.6, 1.3, 4.6, 'glass')], left: [pane((a, y) => [-6.4, y, -2.3 + a], -2.6, 2.6, 1.3, 4.6, 'glass')] }),
        ...turned(0, -2.3, [[6.4, 6.2], [4.6, 8.2], [2.2, 9.8], [0.4, 10.4]], { n: 4, flat: true, from: 45, tone: 'end' }),
        ...[[-8, -17], [8, -17], [-8, -8], [8, -8]].flatMap(([x, z]) => spire(x, z, 2.2, 1.3, 9)),
        ...spire(0, -12.6, 6, 1.3, 23), FLAG(0, 25.6, -12.6, 3.4),
        ...[[-3, 3.1], [2, 3.3], [9, 0]].flatMap(([x, z], k) => folk(x, 1.3, z, k * 90, 0.2)),
      ];
    }
    const [x, z] = [(i - 1.5) * 15.2 + (r(n + 20) - 0.5) * 1.6, (j - 1) * 13.4 + (r(n + 40) - 0.5) * 1.4];
    const [l, d] = [lerp(5.6, 7.2, r(n + 60)), lerp(5, 6.2, r(n + 80))];
    const storeys = 1 + Math.floor(r(n + 100) * 2.99);
    const y = storeys * 3.2 + 0.5;
    const walls = (on: On, half: number, door: boolean): Dab[] => [
      ...(door ? [pane(on, -0.7, 0.7, 0, 2.3, 'end')] : []),
      ...Array.from({ length: storeys }).flatMap((_, f) => [-0.62, 0, 0.62].filter((q) => f || !door || q).map((q) => pane(on, q * half - 0.6, q * half + 0.6, f * 3.2 + 1.1, f * 3.2 + 2.5, hash(seed + n * 3 + f * 5 + q * 7) > 0.86 ? 'lit' : 'glass'))),
      mark(on(-half, y - 0.75), on(half, y - 0.75)),
    ];
    const roof = (u: number, q: number): P3 => [x + u, y, z - q];
    const people = Math.floor(r(n + 160) * 3.4);
    return [
      ...box(x - l, x + l, 0, y, z - d, z + d, {
        front: walls((u, h) => [x + u, h, z + d], l, true), right: walls((u, h) => [x + l, h, z - u], d, false), left: walls((u, h) => [x - l, h, z + u], d, false), back: walls((u, h) => [x - u, h, z - d], l, false),
        top: [{ pts: quad(roof, 0.4 - l, l - 0.4, 0.4 - d, d - 0.4), fill: 'side', ink: 'line', close: true }],
      }),
      ...(storeys > 1 && r(n + 110) > 0.4 ? box(x - 1.7, x + 1.7, 3.5, 4.5, z + d, z + d + 0.9, { front: [...lines((u, h) => [x + u, h, z + d + 0.9], -1.7, 1.7, 3.5, 4.5, 3)] }) : []),
      ...(r(n + 120) > 0.35 ? box(x - l + 0.6, x - l + 3.3, y, y + 2.3, z - d + 0.6, z - d + 3.2, { front: [pane((u, h) => [x - l + 1.95 + u, h, z - d + 3.2], -0.5, 0.5, y, y + 1.9)] }) : []),
      ...(r(n + 140) > 0.4 ? turned(x + l - 1.6, z - d + 1.7, [[0.85, y + 0.5], [0.85, y + 1.8], [0.3, y + 2.15]], { n: 9, rings: [0, 1], tone: 'top' }) : []),
      ...Array.from({ length: people }).flatMap((_, k) => folk(x - l * 0.2 + (k - 1) * 2.1 + r(n + k * 9 + 180), y, z + d * lerp(-0.2, 0.65, r(n + k * 7 + 200)), r(n + k + 220) * 360, 0.4 + 0.6 * r(n + k + 240))),
    ];
  });
}, 62, 13);
const QUARTERS = [quarter(1), quarter(2, true), quarter(3), quarter(4)];
/** Where they stand: a street between every two, and a wide one where the plane goes. */
const TOWN: [s: number, z: number, which: number, turn: number][] = Array.from({ length: 5 }, (_, i) => [-122, -73, -24, 25, 74, 123].map((z, j): [number, number, number, number] => [124 + i * 70 + (hash(i * 7 + j) - 0.5) * 5, z + (hash(i + j * 5) - 0.5) * 3, (i * 3 + j * 2 + (i === 2 && j === 1 ? 1 : 0)) % 4, j % 2 ? 180 : 0])).flat();

/* ── The great kite ────────────────────────────────────────────────────── */

/** Its paper in triangles all round, two tails, and the lines it hangs on. How far it sways is up to whoever flies it. */
const HEM = 0.9;
/** Where its lines come together. */
const knot = (s: Sheet): P3 => [0, -s.high / 2 - 7.5, 5];
export const greatKite = once((shape) => {
  const { wide, high } = fit(23, shape, 15);
  const s: Sheet = { x: 0, y: 0, z: 0, wide, high };
  const [r, t] = [wide / 2 + HEM, high / 2 + HEM];
  /** Teeth along one side of it, point inwards and point outwards in turn. */
  const teeth = (n: number, at: (u: number, v: number) => P2, z: number, odd: number): Dab[] => Array.from({ length: n }, (_, i): Dab => ({ pts: [at(i / n, 0), at((i + 1) / n, 0), at((i + 0.5) / n, 1)].map(([x, y]): P3 => [x, y, z]), fill: (i + odd) % 2 ? 'lit' : 'glass', ink: 'thin', close: true }));
  const [nx, ny] = [Math.max(4, Math.round(wide / 1.5)), Math.max(4, Math.round(high / 1.5))];
  const hem = (z: number): Dab[] => [
    ...teeth(nx, (u, v) => [lerp(-r, r, u), t - v * HEM], z, 0), ...teeth(nx, (u, v) => [lerp(-r, r, u), -t + v * HEM], z, 1),
    ...teeth(ny, (u, v) => [-r + v * HEM, lerp(-t, t, u)], z, 1), ...teeth(ny, (u, v) => [r - v * HEM, lerp(-t, t, u)], z, 0),
  ];
  const back: On = (u, y) => [-u, y, -0.05];
  const bow = steps(-1, 1, 12).map((q): P3 => [q * r, t * 0.1 + t * 0.72 * (1 - q * q), -0.12]);
  const k = knot(s);
  return { face: s, model: model(() => [
    ...box(-r, r, -t, t, -0.05, -0.01, { tone: 'end', front: hem(-0.009), back: [pane(back, -r, 0, -t, 0, 'side', 'thin'), pane(back, 0, r, 0, t, 'side', 'thin'), { pts: [back(-r, -t), back(r, t)], ink: 'line' }, { pts: [back(-r, t), back(r, -t)], ink: 'line' }, { pts: [back(0, -t), back(0, t)], ink: 'line' }, { pts: bow, ink: 'line' }] }),
    { ...lump(-wide / 2, wide / 2, -high / 2, high / 2, -0.009, 0, page(s, card(s, 'Notes', 'drawn as you read'))) },
    // Its sticks, out past the corners, with a tassel on each.
    ...[-1, 1].flatMap((q) => [...box(-r - 0.5, r + 0.5, q * t - 0.07, q * t + 0.07, -0.02, 0.08), ...box(q * r - 0.07, q * r + 0.07, -t - 0.5, t + 0.5, -0.02, 0.08)]),
    ...[-1, 1].map((q) => lump(q * r - 1, q * r + 1, t - 2.4, t + 0.6, -0.2, 0.9, (b) => {
      const a = posters.time * 2 + q;
      ink(b, 'detail', () => strung(b, steps(-1, 1, 4).map((u): P3[] => steps(0, 1, 4).map((v): P3 => [q * (r + 0.5) + u * 0.24 * v + 0.2 * Math.sin(a + v * 2) * v, t + 0.1 - v * 1.7, 0.12]))));
    })),
    // Two tails: a line, a bow at every so far, and the wind going down it.
    ...[-1, 1].map((q) => lump(q * r - 6, q * r + 6, -t - 25, -t, -7, 3, (b) => {
      const w = posters.time;
      const p = (v: number): P3 => [q * r + q * 2.6 * v + (0.5 + 2.4 * v) * Math.sin(w * 1.5 - v * 6 + q) * v, -t - 23 * v + 3 * v * v, -5 * v + 1.3 * Math.sin(w * 1.1 - v * 5) * v];
      ink(b, 'detail', () => strung(b, [steps(0, 1, 22).map(p)]));
      for (let i = 1; i <= 9; i++) {
        const [o, n] = [p(i / 9), p(i / 9 - 0.02)];
        const a = Math.atan2(n[1] - o[1], n[0] - o[0]) + 0.3 * Math.sin(w * 3 + i);
        const f = (u: number, v: number): P3 => [o[0] + u * Math.sin(a) + v * Math.cos(a), o[1] - u * Math.cos(a) + v * Math.sin(a), o[2]];
        const tie = ink(b, i % 3 ? 'lit' : 'red-fill', () => flat(b, [f(0, 0), f(0.95, 0.4), f(0.95, -0.4)]) + flat(b, [f(0, 0), f(-0.95, -0.4), f(-0.95, 0.4)]));
        if (i % 3 && tie.d && b.k > 9) b.pen.path(tie.d, 'thin', b.opacity, tie.over);
      }
    })),
    // And what holds it: from its foot and its sides to one knot.
    ...wire(-r, r, k[1], -t, 0, k[2] + 0.2, [['detail', steps(-1, 1, 6).map((u): P3[] => [[u * r, -t, 0.02], k])]]),
  ], wide + 8, high) };
});
/** Where it is: over the last roofs, leaning on the wind, and quite still by the time you are there. */
export const kiteAt = (road: Scene['road'], spot: Spot, t: number, still: number): Pose => {
  const much = 1 - still;
  const { p, h } = { p: road.side(spot.s, spot.z, spot.y ?? 0), h: road.at(spot.s).h };
  return { at: [p[0], p[1] + 1.1 * Math.sin(t * 0.8) * much, p[2] + 1.6 * Math.sin(t * 0.55) * much], heading: h + (spot.turn ?? 0) + 2.2 * Math.sin(t * 0.5 + 1) * much, roll: 21 + 2 * Math.sin(t * 0.7) * much, pitch: 1.8 * Math.sin(t * 0.62) * much };
};
/** The kite and the line down from it, to whoever has the end of that. */
export const flyKite = (c: Ctx, pose: Pose, side: 'from' | 'to', end: P3 | null): Item[] => {
  const { pen, v } = c;
  const k = greatKite(c.shape);
  const o = placed(pose).pt(knot(k.face));
  const rope = end && steps(0, 1, 24).map((q): P3 => [lerp(end[0], o[0], q), lerp(end[1], o[1], q) - 26 * q * (1 - q), lerp(end[2], o[2], q)]);
  return [
    { depth: v.turn(pose.at)[2], draw: () => { drawModel(pen, v, k.model, pose); c.lift(side); if (rope) pen.path(trace(v, rope.slice(16)), 'detail'); } },
    ...(rope ? [{ depth: v.turn(rope[8])[2], draw: () => pen.path(trace(v, rope.slice(0, 17)), 'detail') }] : []),
  ];
};
/** Eight on one roof, one behind the other, leaning back on the line. */
const CREW = model(() => {
  const y = 5.2;
  return [
    ...box(-9, 9, 0, y, -6, 6, { front: [...lines((u, h) => [u, h, 6], -9, 9, 0, y, 3), ...[-6, -2, 2, 6].map((u) => pane((a, h) => [a, h, 6], u - 0.9, u + 0.9, 1, 3))], right: [...lines((u, h) => [9, h, -u], -6, 6, 0, y, 3)], top: [{ pts: quad((u, q) => [u, y, -q], -8.6, 8.6, -5.6, 5.6), fill: 'side', ink: 'line', close: true }] }),
    ...steps(-6.4, 4.8, 7).flatMap((x, i) => folk(x, y, (i % 2 ? 0.3 : -0.3), 0, 0.35)),
    ...turned(-7.4, 3.4, [[1.1, y], [1.1, y + 1]], { n: 12, rings: [0, 1], tone: 'top' }),
    ...wire(-6.4, 9, y + 1.3, y + 1.9, -0.1, 0.1, [['line', [[[-6.4, y + 1.4, 0], [5.4, y + 1.75, 0], [9, y + 2.3, 0]]]]]),
  ];
}, 18, 7);

/* ── The scene ─────────────────────────────────────────────────────────── */

const FIELD_2: Spot = { s: 0, z: 0 };
const KITE: Spot = { s: 470, z: -22, y: 60, turn: 74 };
const ROOF: Spot = { s: 408, z: -6 };
const still = (s: number) => part(s, 330, 404);
const road = makeRoad(600);
/** Where nothing is ploughed: the field with the watch, and the town. */
const kept = ([x, , z]: P3) => {
  const { p, h } = road.at(0);
  const [a, b] = [Math.cos(h * DEG), Math.sin(h * DEG)];
  const [s, o] = [(x - p[0]) * a + (z - p[2]) * b, (z - p[2]) * a - (x - p[0]) * b];
  return Math.max(Math.abs(s), Math.abs(o)) < DIAL * 2.4 || (s > 60 && s < 470 && Math.abs(o) < 176);
};
const FLOCKS = [[132, -30, 36], [176, 30, 34], [214, -40, 38], [252, 26, 36], [300, -44, 52], [342, 62, 52], [396, 30, 70], [420, -96, 58], [540, 40, 74]] as const;
export const KITES: Scene = {
  id: 'village', road, lane: () => 0, lean: 30,
  run: [[0, -34], [0.18, 48], [0.84, 340], [1, 404]],
  high: (s) => lerp(lerp(58, 31, soft(part(s, -20, 150))), 43, soft(part(s, 250, 400))),
  stops: [[1, 'The day of the kites', 404]],
  keys: [
    { q: 0.16, at: [6, -6, 0], yaw: 74, pitch: 42, dist: 60, size: 20, cx: 0.5, cy: 0.52 },
    { q: 0.36, at: [6, 0, -2], yaw: 62, pitch: 21, dist: 34, size: 36, cx: 0.46, cy: 0.6 },
    { q: 0.58, at: [2, 1, 0], yaw: 96, pitch: 14, dist: 30, size: 40, cx: 0.5, cy: 0.62 },
    { q: 0.78, at: [22, 3, -4], yaw: 84, pitch: 3, dist: 58, size: 22, cx: 0.5, cy: 0.62 },
  ],
  from: (r) => dialed(road, FIELD_2, r, DIAL),
  to: (r, _, s) => hung(kiteAt(road, KITE, posters.time, still(s)), greatKite(r.shape).face),
  early: 0.12,
  draw: (c) => {
    const { s, q, pen, v } = c;
    airs(c);
    crop.alpha = 1;
    if (!c.slides) smoke.much = part(q, 0.03, 0.12);
    const trees = land(c, { seed: 3, turn: 5, birds: true, bare: kept, road: false, trees: 0.3, sun: [-34, 13] });
    // The ground of the town, trodden, and its lanes.
    const at = (d: number, z: number): P3 => road.side(d, z, 0.02);
    pen.path(face(v, [at(78, -160), at(446, -166), at(462, 20), at(440, 158), at(84, 164), at(70, 30)]), 'ground');
    if (pen.lite < 2) pen.path([-97.5, -48.5, 0.5, 49.5, 98.5].map((z) => trace(v, [at(84, z), at(440, z)])).join('') + [89, 159, 229, 299, 369, 439].map((d) => trace(v, [at(d, -150), at(d, 150)])).join(''), 'thin', 0.4);
    if (s < 240) { drawCrop(c, FIELD_2); c.lift('from'); }
    const pose = kiteAt(road, KITE, c.t, still(s));
    const crew = road.side(ROOF.s, ROOF.z);
    paint(c, [
      ...trees, ...flyKite(c, pose, 'to', [crew[0] + 9, 7.5, crew[2]]),
      { depth: v.turn(crew)[2], draw: () => drawModel(pen, v, CREW, { at: crew, heading: road.at(ROOF.s).h }) },
      ...TOWN.filter(([d]) => d > s - 90).map(([d, z, which, turn]): Item => { const p = road.side(d, z); return { depth: v.turn(p)[2], draw: () => drawModel(pen, v, QUARTERS[which], { at: p, heading: turn }) }; }),
      ...FLOCKS.filter(([d]) => d > s - 60).flatMap(([d, z, y], i) => kites(c, { s: d, z, y, n: pen.lite > 1 ? 4 : 7, seed: i + 1, wide: 74 })),
      ...clouds(c, { every: 190, seed: 3, y: [110, 150], z: [150, 340], r: [36, 62], from: 90 }),
    ]);
  },
};
