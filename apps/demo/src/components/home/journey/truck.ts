/**
 * The lorries: an articulated one as they are painted between Ludhiana and
 * Chennai, borders, lotuses, tassels and all, and its shorter cousin with a
 * tarpaulin over the load. No make's badge on either. Metres, on the ground,
 * facing +x.
 */

import { across, block, brick, disc, glazed, letter, line, model, patch, rect, shift, slab, steps, wheels, type Brush, type Corner, type Mark, type Model, type Solid, type Wheel } from './solid';
import { DEG, face, lerp, trace, type P3 } from './stage';
import { bunting, discs, feet, pair, prism } from './traffic';

const R = 0.52;
const both = (f: (s: number) => Mark[]) => [1, -1].flatMap(f);
/** An axle: single tyres, twins, or twins you never see between, drawn as one wide one. */
const axle = (x: number, tyres: 'one' | 'two' | 'wide'): Wheel[] => [1, -1].flatMap((s): Wheel[] => {
  const tyre = (z: number, width: number, kind: Wheel['kind']): Wheel => ({ hub: [x, R, s * z], r: R, width, axis: 'z', side: s, turns: true, kind });
  return tyres === 'one' ? [tyre(1.02, 0.28, 'lorry')] : tyres === 'wide' ? [tyre(0.935, 0.53, 'lorry')] : [tyre(0.79, 0.24, 'road'), tyre(1.07, 0.26, 'lorry')];
});
const beam = (x: number) => brick(x - 0.07, x + 0.07, R - 0.08, R + 0.08, -0.64, 0.64, { tone: 'glass' });
/** A rubber flap with a painted eye on it. */
const flap = (x: number) => [1, -1].flatMap((s) => brick(x, x + 0.03, 0.2, 1.0, s > 0 ? 0.68 : -1.22, s > 0 ? 1.22 : -0.68, { tone: 'glass', edge: { 3: [line(disc(x - 0.001, 0.5, 0, 0.13, 'x', 16), 'line', true), line(disc(x - 0.001, 0.5, 0, 0.05, 'x', 10), 'line', true), line([[x - 0.001, 0.88, -0.24], [x - 0.001, 0.88, 0.24]], 'thin')] } }));

/* ── The paint ─────────────────────────────────────────────────────────── */

type Put = (x: number, y: number) => P3;
/** A border of triangles, two rows meeting point to point. */
const teeth = (at: Put, x0: number, x1: number, y0: number, y1: number, n: number): Mark[] => {
  const w = (x1 - x0) / n;
  return [
    ...steps(x0, x1 - w, n - 1).map((x) => patch([at(x, y0), at(x + w, y0), at(x + w / 2, y1)], 'lit', 'thin')),
    line([at(x0, y0), at(x1, y0)]), line([at(x0, y1), at(x1, y1)]),
  ];
};
/** A lotus in a ring: seven petals over a double line. */
const lotus = (at: Put, x: number, y: number, r: number): Mark[] => {
  const petal = (a: number, long: number, wide: number) => {
    const [c, s] = [Math.cos(a * DEG), Math.sin(a * DEG)];
    return ([[0.12, 0], [0.55, wide], [1, 0], [0.55, -wide]] as const).map(([u, q]) => at(x + (u * c * long - q * s) * r, y + (u * s * long + q * c) * r - r * 0.22));
  };
  const circle = (q: number, n = 28) => steps(0, 360, n).map((a) => at(x + q * Math.cos(a * DEG), y + q * Math.sin(a * DEG)));
  return [
    patch(circle(r).slice(1), 'end'), line(circle(r * 1.1), 'thin'),
    ...[8, 172, 34, 146, 60, 120].map((a, i) => patch(petal(a, 0.86 - (i >> 1) * 0.04, 0.15), i > 3 ? 'top' : 'side')), patch(petal(90, 0.9, 0.17), 'lit'),
    line([at(x - r * 0.62, y - r * 0.36), at(x + r * 0.62, y - r * 0.36)]), line([at(x - r * 0.42, y - r * 0.5), at(x + r * 0.42, y - r * 0.5)], 'thin'),
  ];
};
/** A diamond with another in it. */
const gem = (at: Put, x: number, y: number, a: number, b: number): Mark[] => [
  patch([at(x - a, y), at(x, y - b), at(x + a, y), at(x, y + b)], 'top'), patch([at(x - a * 0.5, y), at(x, y - b * 0.5), at(x + a * 0.5, y), at(x, y + b * 0.5)], 'lit', 'thin'),
];

/* ── The cab ───────────────────────────────────────────────────────────── */

/** Tassels along an edge: threads, each with a knot. */
const tassels = (y: number, x: number, half: number, count: number, long: number): Solid['more'] => ({ pen, v, w, opacity, k }: Brush) => {
  if (k < 14) return;
  let [threads, knots] = ['', ''];
  for (const z of steps(-half, half, count)) {
    const at = (d: number, q: number): P3 => w.pt([x, y - d, z + q]);
    threads += trace(v, [at(0, 0), at(long * 0.45, 0)]);
    knots += face(v, [at(long * 0.4, -0.012), at(long * 0.4, 0.012), at(long, 0.024), at(long, -0.024)]);
  }
  pen.path(threads, 'thin', opacity);
  pen.path(knots, 'lit', opacity);
};

/** A flat-nosed cab, 2.2 m long, its back at `X`; its wheel is `X + 1.2`. */
const cab = (X: number): Solid[] => {
  const W = 1.2;
  const z = (y: number) => lerp(1.2, 1.12, (y - 1.92) / 1.08);
  const s = (pts: [number, number][], out = W): P3[] => pts.map(([x, y]) => [X + x, y, out]);
  const g = (pts: [number, number][]): P3[] => pts.map(([x, y]) => [X + x, y, z(y)]);
  const door: Put = (x, y) => [X + x, y, W];
  const front = across([X + 2.2, 1.06, 0], [X + 2.2, 1.92, 0]);
  const screen = across([X + 2.2, 1.92, 0], [X + 2.04, 2.8, 0]);
  return [
    // Below the glass: a door with a painted panel; a barred mouth between two names.
    ...block([[X, 1.06, W], [X + 2.2, 1.06, W], [X + 2.2, 1.92, W], [X, 1.92, W]], {
      seam: [2],
      side: [
        line(s([[0.62, 1.09], [1.94, 1.09], [1.98, 1.92]])), line(s([[0.62, 1.09], [0.62, 1.92]])), patch(s([[0.72, 1.74], [0.94, 1.74], [0.94, 1.8], [0.72, 1.8]]), 'lit', 'thin'),
        line(s([[0.74, 1.18], [1.84, 1.18], [1.84, 1.64], [0.74, 1.64]]), 'thin', true), ...lotus(door, 1.29, 1.41, 0.2), ...gem(door, 0.9, 1.41, 0.09, 0.14), ...gem(door, 1.68, 1.41, 0.09, 0.14),
        ...teeth(door, 0.04, 0.56, 1.1, 1.24, 4), line(s([[0.04, 1.5], [0.58, 1.5]]), 'thin'), line(s([[0.04, 1.6], [0.58, 1.6]]), 'thin'),
        line(s([[2.02, 1.14], [2.02, 1.86]]), 'thin'), patch(s([[2.06, 1.5], [2.15, 1.5], [2.15, 1.64], [2.06, 1.64]]), 'lit', 'thin'),
      ],
      edge: { 1: [
        glazed(rect(front, 0.1, 0.66, -0.72, 0.72)), ...[0.2, 0.31, 0.42, 0.53].map((u) => line([front(u, -0.7), front(u, 0.7)])), ...[-0.36, 0, 0.36].map((q) => line([front(0.1, q), front(0.66, q)], 'thin')),
        patch(rect(front, 0.74, 0.93, -0.98, 0.98), 'top', 'thin'),
        ...both((q) => [patch(rect(front, 0.2, 0.52, q * 0.8, q * 1.12), 'end'), ...gem((a, b) => [X + 2.2, b, a], q * 0.96, 1.37, 0.1, 0.1)]),
      ] },
      more: (q) => letter(q, 'PATH EXPRESS', [X + 2.21, 1.725, 0], [0, 0, -1], 0.17),
    }),
    ...block([[X, 1.92, W], [X + 2.2, 1.92, W], [X + 2.04, 2.8, z(2.8)], [X + 1.92, 2.96, z(2.96)], [X + 0.12, 3.0, z(3.0)], [X, 2.88, z(2.88)]], {
      seam: [0], smooth: [3, 4, 5],
      side: [
        glazed(g([[0.7, 1.98], [1.98, 1.98], [1.86, 2.68], [0.7, 2.68]])), line(g([[1.56, 1.98], [1.56, 2.68]])), line(g([[0.62, 1.92], [0.62, 2.78], [1.92, 2.78], [2.06, 1.94]])),
        glazed(g([[0.12, 2.06], [0.5, 2.06], [0.5, 2.6], [0.12, 2.6]])), ...[2.2, 2.33, 2.46].map((y) => line(g([[0.12, y], [0.5, y]]), 'thin')),
        line(g([[0.74, 2.05], [1.52, 2.62]]), 'thin'),
      ],
      edge: {
        1: [...both((q) => [glazed([screen(0.1, q * 0.03), screen(0.1, q * 1.08), screen(0.94, q * 1.02), screen(0.94, q * 0.03)])]), ...[0.78, -0.2].map((q) => line([screen(0.11, q), screen(0.5, q - 0.42)], 'thin')), ...both((q) => [line([screen(0.9, q * 0.3), screen(0.62, q * 0.36), screen(0.9, q * 0.42)], 'thin')])],
        5: [glazed([[X, 2.1, 0.5], [X, 2.1, -0.5], [X, 2.6, -0.5], [X, 2.6, 0.5]])],
      },
    }),
    // A peak over the glass, tasselled; the crown above it.
    ...block([[X + 2.075, 2.72, 1.14], [X + 2.52, 2.62, 1.14], [X + 2.52, 2.68, 1.14], [X + 2.06, 2.83, 1.14]], { side: [], edge: { 2: [-0.76, -0.38, 0, 0.38, 0.76].map((q) => line([[X + 2.5, 2.687, q], [X + 2.08, 2.823, q]], 'thin')), 1: teeth((a, b) => [X + 2.52, b, a], -1.1, 1.1, 2.62, 2.68, 22) } }),
    { ...brick(X + 2.49, X + 2.52, 2.4, 2.615, -1.12, 1.12, { ghost: true })[0], more: tassels(2.62, X + 2.505, 1.1, 26, 0.17) },
    ...shift(prism([[-1.04, 0], [1.04, 0], [1.04, 0.36], [0.72, 0.46], [0.3, 0.6], [0, 0.64], [-0.3, 0.6], [-0.72, 0.46], [-1.04, 0.36]], 0, 0.1, {
      smooth: false,
      front: [
        line([[0.1, 0.05, -0.98], [0.1, 0.05, 0.98], [0.1, 0.33, 0.98], [0.1, 0.33, -0.98]], 'line', true),
        ...lotus((a, b) => [0.1, b, a], 0, 0.47, 0.1), ...both((q) => [...gem((a, b) => [0.1, b, a], q * 0.46, 0.43, 0.09, 0.055), line(disc(0.1, 0.4, q * 0.8, 0.04, 'x', 10), 'line', true)]),
      ],
    }), (p) => [p[0] + X + 1.7, p[1] + 3.0, p[2]]).map((q) => ({ ...q, more: (b: Brush) => letter(b, 'GOODS CARRIER', [X + 1.81, 3.125, 0], [0, 0, -1], 0.2) })),
    // The rail behind it, a rolled sheet and a can on the roof.
    ...pair(X + 0.2, X + 1.7, 3.16, 3.2, 0.94, 0.98, 'side'), ...brick(X + 0.16, X + 0.2, 3.02, 3.2, -0.98, 0.98, { edge: { 3: [glazed([[X + 0.16, 3.05, 0.92], [X + 0.16, 3.05, -0.92], [X + 0.16, 3.16, -0.92], [X + 0.16, 3.16, 0.92]])] } }),
    ...block(steps(0, 330, 11).map((a): Corner => [X + 0.62 + 0.17 * Math.cos(a * DEG), 3.18 + 0.17 * Math.sin(a * DEG), 0.86]), { tone: 'top', smooth: Array.from({ length: 12 }, (_, i) => i), side: [line(steps(0, 720, 26).map((a) => [X + 0.62 + (0.02 + a * 0.00019) * Math.cos(a * DEG), 3.18 + (0.02 + a * 0.00019) * Math.sin(a * DEG), 0.86]), 'thin')] }),
    // The bumper: slanted stripes, a lamp each side in its own ring, the plate.
    ...brick(X + 2.0, X + 2.36, 0.52, 0.98, -1.22, 1.22, { edge: { 1: [
      ...both((q) => [patch(disc(X + 2.361, 0.78, q * 0.98, 0.135, 'x', 24), 'lit'), line(disc(X + 2.362, 0.78, q * 0.98, 0.165, 'x', 24), 'line', true), line(disc(X + 2.362, 0.78, q * 0.98, 0.07, 'x', 12), 'thin', true)]),
      ...steps(-0.76, 0.66, 9).map((q) => patch([[X + 2.36, 0.53, q], [X + 2.36, 0.53, q + 0.08], [X + 2.36, 0.67, q + 0.16], [X + 2.36, 0.67, q + 0.08]], 'lit', 'thin')),
      patch([[X + 2.361, 0.73, 0.3], [X + 2.361, 0.73, -0.3], [X + 2.361, 0.89, -0.3], [X + 2.361, 0.89, 0.3]], 'lit'), line([[X + 2.36, 0.7, 0.78], [X + 2.36, 0.7, -0.78]]),
    ] } }),
    { ...brick(X + 2.3, X + 2.36, 0.3, 0.515, -1.0, 1.0, { ghost: true })[0], more: tassels(0.52, X + 2.34, 0.96, 16, 0.2) },
    // Steps behind the wheel, a guard over it, a big mirror on two arms.
    ...block(slab(X, X + 0.56, 0.46, 1.055, 1.2), { side: [glazed(s([[0.06, 0.52], [0.5, 0.52], [0.5, 0.7], [0.06, 0.7]], 1.2)), glazed(s([[0.06, 0.78], [0.5, 0.78], [0.5, 0.98], [0.06, 0.98]], 1.2))] }, 0.7),
    ...block([[X + 1.86, 0.72, 1.2], [X + 1.99, 0.72, 1.2], [X + 1.99, 1.055, 1.2], [X + 1.74, 1.055, 1.2]], {}, 0.86),
    ...pair(X + 2.02, X + 2.12, 1.98, 2.52, 1.3, 1.52, 'side'), ...pair(X + 2.05, X + 2.08, 2.52, 2.55, 1.13, 1.5, 'end'), ...pair(X + 2.05, X + 2.08, 1.945, 1.98, 1.21, 1.5, 'end'),
  ];
};

/* ── The articulated one ───────────────────────────────────────────────── */

const TAIL = -7.2;
const HEAD = 2.75;
const SIDE = 1.26;
const [FLOOR, TOP] = [1.34, 3.62];

/** The trailer's side: ten bays of paint, the big one left for what it carries. */
const flank = (): Mark[] => {
  const at: Put = (x, y) => [x, y, SIDE];
  const box = (x0: number, x1: number, y0: number, y1: number): P3[] => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  const [l, r] = [-5.55, 1.1];
  const posts = [-7.12, -6.35, l, r, 1.88, 2.67];
  return [
    ...teeth(at, TAIL + 0.04, HEAD - 0.04, FLOOR + 0.03, FLOOR + 0.27, 34),
    ...teeth(at, TAIL + 0.04, HEAD - 0.04, TOP - 0.03, TOP - 0.25, 34),
    // The field the lettering is on, and a scalloped frame round it.
    patch(box(l + 0.12, r - 0.12, 1.7, 3.28), 'end'), line(box(l + 0.2, r - 0.2, 1.78, 3.2), 'thin', true),
    ...steps(l + 0.42, r - 0.42, 20).map((x) => line(steps(0, 180, 6).map((a) => at(x + 0.14 * Math.cos(a * DEG), 3.2 - 0.09 * Math.sin(a * DEG))), 'thin')),
    ...posts.flatMap((x) => [patch(box(x - 0.045, x + 0.045, FLOOR + 0.27, TOP - 0.25), 'top', 'line')]),
    // A lotus in each of the bays either side, over a pair of diamonds.
    ...[-6.735, -5.95, 1.49, 2.275].flatMap((x) => [
      line(box(x - 0.31, x + 0.31, 1.7, 3.28), 'thin', true), ...lotus(at, x, 2.72, 0.27), ...gem(at, x, 2.08, 0.2, 0.26),
    ]),
  ];
};

const cached = new Map<string, Model>();
export function truck(big: string, small: string): Model {
  const key = `${big}|${small}`;
  const had = cached.get(key);
  if (had) return had;
  const back = (x: number) => (y: number, z: number): P3 => [x, y, z];
  const b = back(TAIL);
  const u = back(TAIL - 0.06);
  // Tied down over the load: a soft top, roped to the rail.
  const tarp: [number, number][] = [[1.22, TOP + 0.061], [1.24, 3.8], [1.1, 3.94], [0.6, 4.02], [0, 4.05], [-0.6, 4.02], [-1.1, 3.94], [-1.24, 3.8], [-1.22, TOP + 0.061]];
  const ropes = steps(TAIL + 0.5, HEAD - 0.5, 11);
  const made = model(() => [
    ...cab(3.35),
    // Its frame, and what is bolted to it: tanks, a battery box, an exhaust, the hoses.
    ...pair(-0.5, 3.34, 0.74, 0.98, 0.34, 0.46, 'side'), ...brick(-0.5, -0.42, 0.74, 0.98, -0.339, 0.339, { tone: 'end' }),
    ...[1, -1].flatMap((s) => {
      const tank = ([[0.62, 0.46], [1.1, 0.46], [1.2, 0.56], [1.2, 0.9], [1.1, 1.0], [0.62, 1.0]] as const).map(([q, y]): [number, number] => [s * q, y]);
      return prism(s > 0 ? tank : tank.reverse(), 2.24, 3.3, { skin: { 2: [2.42, 3.1].map((x) => line([[x, 0.56, s * 1.2], [x, 0.9, s * 1.2]])) } });
    }),
    ...brick(3.12, 3.26, 1.0, 3.3, 0.74, 0.88, { side: steps(1.4, 2.6, 8).map((y) => line([[3.14, y, 0.07], [3.24, y, 0.07]], 'thin')) }), ...brick(3.13, 3.25, 3.3, 3.42, 0.75, 0.87, { tone: 'glass' }),
    { ...brick(2.77, 3.1, 1.2, 1.7, -0.4, 0.4, { ghost: true })[0], more: ({ pen, v, w, opacity, k }) => { if (k > 14) pen.path([-0.24, 0, 0.24].map((q) => trace(v, steps(0, 1, 26).map((t) => w.pt([lerp(3.1, 2.77, t), 1.62 - 0.9 * t * (1 - t) + 0.035 * Math.sin(t * 60), q + 0.035 * Math.cos(t * 60)])))).join(''), 'thin', opacity); } },
    ...brick(0.5, 1.5, 0.99, 1.1, -0.5, 0.5, { tone: 'glass' }),
    ...[1.62, 0.42].flatMap(beam),
    ...[1, -1].flatMap((s) => brick(1.02 - 1.22, 1.02 + 1.22, 1.06, 1.1, s > 0 ? 0.66 : -1.22, s > 0 ? 1.22 : -0.66, { tone: 'side' })),
    ...flap(-0.26),
    // The trailer: a deck on two rails, legs, a guard along the side, a spare, a water tank.
    ...brick(TAIL, HEAD, 1.12, FLOOR - 0.04, -1.24, 1.24, { side: [...steps(TAIL + 0.6, HEAD - 0.4, 8).map((x) => patch([[x, 1.17, 1.24], [x + 0.12, 1.17, 1.24], [x + 0.12, 1.24, 1.24], [x, 1.24, 1.24]], 'lit', 'thin')), line([[TAIL, 1.26, 1.24], [HEAD, 1.26, 1.24]], 'thin')] }),
    ...pair(-6.95, -0.6, 0.84, 1.119, 0.36, 0.48, 'side'),
    ...pair(-0.98, -0.84, 0.3, 1.119, 0.86, 1.0, 'side'), ...pair(-1.04, -0.78, 0.24, 0.3, 0.8, 1.06, 'side'),
    ...pair(-3.0, -1.2, 0.56, 0.66, 1.14, 1.19, 'top'), ...pair(-3.0, -1.2, 0.82, 0.92, 1.14, 1.19, 'top'), ...[-2.9, -1.36].flatMap((x) => pair(x, x + 0.06, 0.5, 1.119, 1.08, 1.139, 'side')),
    ...pair(-2.6, -1.8, 0.56, 1.06, 0.56, 1.02, 'end'),
    ...[-6.15, -4.98, -3.81].flatMap(beam), ...flap(-6.86),
    // The body, and the boards along its foot and its head.
    ...brick(TAIL, HEAD, FLOOR, TOP, -SIDE, SIDE, {
      side: flank(),
      edge: {
        3: [
          line([b(FLOOR, 0), b(2.24, 0)]), line([b(3.0, 0), b(TOP, 0)]),
          ...both((s) => [
            line([b(2.24, s * 0.07), b(FLOOR + 0.06, s * 0.07), b(FLOOR + 0.06, s * 1.17), b(TOP - 0.1, s * 1.17), b(TOP - 0.1, s * 0.07), b(3.0, s * 0.07)], 'thin'),
            // Lock rods, behind the painted band, with their handles.
            ...[0.17, 1.08].flatMap((q) => [line([b(FLOOR, s * q), b(2.24, s * q)]), line([b(3.0, s * q), b(TOP, s * q)]), patch([b(2.0, s * q - 0.045), b(2.0, s * q + 0.045), b(2.1, s * q + 0.045), b(2.1, s * q - 0.045)], 'lit', 'thin')]),
            ...[1.62, 2.1, 2.9, 3.34].map((y) => patch([b(y, s * 1.18), b(y, s * 1.26), b(y + 0.1, s * 1.26), b(y + 0.1, s * 1.18)], 'lit', 'thin')),
          ]),
          // A plain band for its weight, and borders under and over.
          patch([b(2.24, -1.12), b(2.24, 1.12), b(3.0, 1.12), b(3.0, -1.12)], 'end'), line([b(2.3, -1.06), b(2.3, 1.06), b(2.94, 1.06), b(2.94, -1.06)], 'thin', true),
          ...teeth((x, y) => b(y, x), -1.12, 1.12, 3.24, 3.44, 14), ...teeth((x, y) => b(y, x), -1.12, 1.12, 1.44, 1.62, 14),
        ],
        1: [...teeth((x, y) => [HEAD, y, x], -1.2, 1.2, 3.3, 3.56, 12), line([[HEAD, 1.5, 1.1], [HEAD, 1.5, -1.1], [HEAD, 3.2, -1.1], [HEAD, 3.2, 1.1]], 'thin', true)],
      },
      more: (q) => {
        const abeam = Math.abs(q.eye[2]) > SIDE && Math.abs(q.eye[2]) > (TAIL - q.eye[0]) * 0.2;
        for (const s of [1, -1]) if (q.eye[2] * s > SIDE) {
          letter(q, big, [-2.22, 2.16, s * (SIDE + 0.01)], [s, 0, 0], 1.36);
          letter(q, small, [-2.22, 1.87, s * (SIDE + 0.01)], [s, 0, 0], 0.235, 'mono');
        }
        letter(q, big, [TAIL - 0.01, 2.42, 0], [0, 0, 1], 0.56, 'word', abeam ? 0.9 : 1);
        letter(q, 'BLOW', [TAIL - 0.01, 3.05, -0.72], [0, 0, 1], 0.17); letter(q, 'HORN', [TAIL - 0.01, 3.05, 0.72], [0, 0, 1], 0.17);
        letter(q, 'USE DIPPER', [TAIL - 0.01, 1.72, -0.72], [0, 0, 1], 0.13, 'mono'); letter(q, 'AT NIGHT', [TAIL - 0.01, 1.72, 0.72], [0, 0, 1], 0.13, 'mono');
      },
    }),
    ...pair(TAIL - 0.001, HEAD + 0.001, TOP + 0.001, TOP + 0.06, 1.14, 1.31, 'top'), ...[1, -1].flatMap((s) => brick(TAIL, HEAD, FLOOR - 0.039, FLOOR - 0.001, s > 0 ? 1.2 : -1.3, s > 0 ? 1.3 : -1.2, { tone: 'top' })),
    ...prism(tarp, TAIL + 0.05, HEAD - 0.05, {
      tone: undefined,
      skin: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, ropes.map((x) => line([[x, tarp[i][1], tarp[i][0]], [x + (i % 2 ? 0.05 : -0.05), tarp[i + 1][1], tarp[i + 1][0]]], 'thin'))])),
      back: [line([[TAIL + 0.05, 3.7, -0.8], [TAIL + 0.05, 3.94, 0], [TAIL + 0.05, 3.7, 0.8]], 'thin')],
    }),
    // The last word: HORN OK PLEASE, between the lamps.
    ...brick(TAIL - 0.06, TAIL - 0.001, 0.74, 1.3, -1.24, 1.24, {
      edge: { 3: [
        ...both((s) => [0.86, 1.08].flatMap((z) => [line(disc(TAIL - 0.061, 1.14, s * z, 0.075, 'x', 14), 'red', true)])),
        ...both((s) => [patch(disc(TAIL - 0.061, 0.9, s * 1.08, 0.06, 'x', 12), 'lit', 'thin')]),
        line([u(1.02, -0.74), u(1.02, 0.74), u(1.26, 0.74), u(1.26, -0.74)], 'line', true), patch([u(0.78, -0.3), u(0.78, 0.3), u(0.96, 0.3), u(0.96, -0.3)], 'lit'),
        ...both((s) => steps(0.4, 0.86, 3).map((z) => patch([u(0.78, s * z), u(0.78, s * (z + 0.07)), u(0.96, s * (z + 0.13)), u(0.96, s * (z + 0.06))], 'top', 'thin'))),
      ] },
      more: (q) => letter(q, 'HORN OK PLEASE', [TAIL - 0.07, 1.075, 0], [0, 0, 1], 0.185),
    }),
    ...brick(TAIL - 0.05, TAIL + 0.02, 0.42, 0.54, -1.2, 1.2, { edge: { 3: steps(-1.12, 1.0, 9).map((z) => patch([[TAIL - 0.05, 0.43, z], [TAIL - 0.05, 0.43, z + 0.1], [TAIL - 0.05, 0.53, z + 0.17], [TAIL - 0.05, 0.53, z + 0.07]], 'lit', 'thin')) } }),
    ...pair(TAIL + 0.021, TAIL + 0.09, 0.42, 1.119, 0.62, 0.7, 'side'),
    // Little flags from post to post, both sides.
    ...[1, -1].map((s) => ({ ...brick(-6.9, 2.4, 1.0, 1.115, s > 0 ? 1.241 : -1.27, s > 0 ? 1.27 : -1.241, { ghost: true })[0], more: bunting([-7.1, 1.11, s * 1.255], [2.6, 1.11, s * 1.255], 48, 0.09) })),
    ...wheels([...axle(4.55, 'one'), ...axle(1.62, 'wide'), ...axle(0.42, 'two'), ...axle(-3.81, 'wide'), ...axle(-4.98, 'wide'), ...axle(-6.15, 'two')]),
  ], 12.9, 4.05);
  cached.set(key, made);
  return made;
}

/* ── The short one ─────────────────────────────────────────────────────── */

export const RIGID = model(() => {
  const [A, B, S, F, T] = [-3.6, 1.28, 1.2, 1.3, 2.7];
  const at: Put = (x, y) => [x, y, S];
  const b = (y: number, z: number): P3 => [A, y, z];
  // The load is higher than the sides: a hump of sacks under a sheet.
  const hump: [number, number][] = [[1.14, T + 0.05], [1.2, 3.0], [0.96, 3.4], [0.4, 3.58], [-0.4, 3.58], [-0.96, 3.4], [-1.2, 3.0], [-1.14, T + 0.05]];
  return [
    ...cab(1.4),
    ...pair(-3.4, 1.39, 0.8, 1.04, 0.34, 0.46, 'side'), ...beam(-1.9), ...flap(-2.62),
    ...pair(-0.6, 1.0, 0.56, 1.0, 0.7, 1.12, 'end'),
    ...brick(A, B, 1.1, F - 0.001, -1.18, 1.18),
    ...brick(A, B, F, T, -S, S, {
      side: [
        ...teeth(at, A + 0.04, B - 0.04, F + 0.03, F + 0.22, 18), ...teeth(at, A + 0.04, B - 0.04, T - 0.03, T - 0.21, 18),
        ...[A + 0.05, -2.4, 0.08, B - 0.05].map((x) => patch([at(x - 0.04, F + 0.22), at(x + 0.04, F + 0.22), at(x + 0.04, T - 0.21), at(x - 0.04, T - 0.21)], 'top', 'line')),
        ...lotus(at, -2.98, 2.0, 0.3), ...lotus(at, 0.66, 2.0, 0.3), line([at(-2.26, 1.62), at(-0.06, 1.62), at(-0.06, 2.38), at(-2.26, 2.38)], 'line', true),
      ],
      edge: { 3: [
        ...teeth((x, y) => b(y, x), -1.12, 1.12, 2.44, 2.62, 12), line([b(1.62, -S), b(1.62, S)]), line([b(1.62, 0), b(2.44, 0)]), ...both((s) => [line([b(1.68, s * 0.08), b(1.68, s * 1.1), b(2.38, s * 1.1), b(2.38, s * 0.08)], 'thin', true), ...lotus((x, y) => b(y, x), s * 0.6, 2.05, 0.25)]),
      ] },
      more: (q) => {
        for (const s of [1, -1]) if (q.eye[2] * s > S) letter(q, 'INK CARRIERS', [-1.16, 1.9, s * (S + 0.01)], [s, 0, 0], 0.32);
        letter(q, 'PHIR MILENGE', [A - 0.01, 1.4, 0], [0, 0, 1], 0.2);
      },
    }),
    ...pair(A, B, T + 0.001, T + 0.049, 1.1, 1.24, 'top'),
    ...prism(hump, A + 0.1, B - 0.1, { skin: Object.fromEntries(Array.from({ length: 7 }, (_, i) => [i, steps(A + 0.6, B - 0.6, 5).flatMap((x) => [line([[x, hump[i][1], hump[i][0]], [x + 0.3, hump[i + 1][1], hump[i + 1][0]]], i % 2 ? 'line' : 'thin'), line([[x + 0.3, hump[i][1], hump[i][0]], [x, hump[i + 1][1], hump[i + 1][0]]], 'thin')])])) }),
    ...brick(A - 0.05, A - 0.001, 0.7, 1.28, -1.18, 1.18, {
      edge: { 3: [...both((s) => [line(disc(A - 0.051, 1.12, s * 0.98, 0.075, 'x', 14), 'red', true)]), patch([[A - 0.05, 0.76, -0.28], [A - 0.05, 0.76, 0.28], [A - 0.05, 0.93, 0.28], [A - 0.05, 0.93, -0.28]], 'lit')] },
      more: (q) => letter(q, 'HORN PLEASE', [A - 0.06, 1.04, 0], [0, 0, 1], 0.2),
    }),
    ...wheels([...axle(2.6, 'one'), ...axle(-1.9, 'two')]),
  ];
}, 7.5, 3.64);

/** The short one from far off, under ten pixels to the metre: a cab, a painted body, a load higher than its sides. */
export const RIGID_FAR = model(() => {
  const at = (pts: [number, number][], z = 1.2): P3[] => pts.map(([x, y]) => [x, y, z]);
  const f = (y: number, z: number): P3 => [3.6, y, z];
  const b = (y: number, z: number): P3 => [-3.6, y, z];
  return [
    ...brick(-3.4, 1.39, 0.62, 1.1, -0.9, 0.9, { tone: 'glass' }),
    ...block([[1.4, 0.7, 1.2], [3.6, 0.55, 1.2], [3.6, 1.92, 1.2], [3.44, 2.8, 1.13], [3.3, 2.97, 1.12], [1.4, 2.97, 1.12]], {
      smooth: [3, 4], side: [...discs([2.6], R, 1.2), glazed(at([[2.1, 1.98], [3.38, 1.98], [3.26, 2.68], [2.1, 2.68]], 1.18)), line(at([[2.02, 0.9], [2.02, 2.9]], 1.19))],
      edge: {
        1: [glazed([f(1.16, 0.74), f(1.16, -0.74), f(1.62, -0.74), f(1.62, 0.74)]), line([f(1.39, 0.74), f(1.39, -0.74)]), line([f(0.98, 1.2), f(0.98, -1.2)]), ...both((s) => [patch(disc(3.6, 0.76, s * 0.96, 0.17, 'x', 8), 'lit', 'thin')]), ...feet(2.9, 1.16, 0.55, 0.28)],
        2: [glazed([[3.58, 2.0, 1.08], [3.58, 2.0, -1.08], [3.45, 2.74, -1.02], [3.45, 2.74, 1.02]]), line([[3.58, 2.0, 0], [3.45, 2.74, 0]])],
      },
    }),
    ...block([[3.0, 2.98, 1.02], [3.16, 2.98, 1.02], [3.16, 3.4, 0.98], [3.0, 3.4, 0.98]], { edge: { 1: [patch([[3.16, 3.06, 0.9], [3.16, 3.06, -0.9], [3.16, 3.3, -0.88], [3.16, 3.3, 0.88]], 'end')] } }),
    ...pair(3.42, 3.52, 1.98, 2.52, 1.3, 1.5, 'side'),
    ...brick(-3.6, 1.28, 1.105, 2.7, -1.2, 1.2, {
      side: [...discs([-1.9], R, 1.2), line(at([[-3.6, 1.52], [1.28, 1.52]])), line(at([[-3.6, 2.48], [1.28, 2.48]])), line(at([[-2.26, 1.64], [-0.06, 1.64], [-0.06, 2.36], [-2.26, 2.36]]), 'line', true), patch(disc(-2.98, 2.0, 1.2, 0.28, 'z', 8), 'top'), patch(disc(0.66, 2.0, 1.2, 0.28, 'z', 8), 'top')],
      edge: { 3: [line([b(1.6, 1.2), b(1.6, -1.2)]), line([b(2.46, 1.2), b(2.46, -1.2)]), ...both((s) => [patch(disc(-3.6, 2.04, s * 0.6, 0.25, 'x', 8).reverse(), 'top')]), line([b(1.6, 0), b(2.46, 0)]), ...both((s) => [line([b(1.12, s * 0.9), b(1.12, s * 1.06)], 'red')]), ...feet(-2.2, 1.18, 1.0, 0.44)] },
    }),
    ...prism([[1.14, 2.705], [1.2, 3.0], [0.7, 3.5], [-0.7, 3.5], [-1.2, 3.0], [-1.14, 2.705]], -3.5, 1.18, { skin: { 2: steps(-2.4, 0.1, 3).map((x) => line([[x, 3.5, 0.7], [x + 0.4, 3.5, -0.7]])) } }),
  ];
}, 7.5, 3.64, true);
