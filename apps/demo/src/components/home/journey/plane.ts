/**
 * The small plane: a two-seater with its wing on top, traced from a drawing
 * with three views. It has no badge and no letters on it. Metres from the
 * middle of its body, on the propeller's axis, facing +x, so that it banks and
 * rolls about itself.
 */

import { area, box, draw, hole, outline, round, shell, stroke, type Drawn, type Shell, type Station } from './cars/shell';
import { around, brick, drawModel, model, over, placed, planeOf, type Brush, type Face, type Pose, type Skin, type Solid } from './solid';
import { DEG, face, hull, lerp, part, spell, trace, type Ink, type P2, type P3, type Pen, type View } from './stage';

/* ── What it is made with ──────────────────────────────────────────────── */

/** One side of a section, from under it to the top: from so low to so high, and half as wide as that. `soft` is 1 for an oval and less for a box. */
const oval = (x: number, low: number, top: number, wide: number, soft = 1, n = 6): Station => [x, ...Array.from({ length: n }, (_, i): [number, number] => {
  const a = lerp(-90, 90, (i + 0.5) / n) * DEG;
  const to = (v: number) => Math.sign(v) * Math.abs(v) ** soft;
  return [lerp(low, top, (1 + to(Math.sin(a)) / to(Math.cos((90 / n) * DEG))) / 2), wide * to(Math.cos(a))];
})];
/** A body in one piece: it bulges everywhere, so that no part of it is before another. */
const body = (at: Station[], o: Omit<Shell, 'at'> = {}): Solid[] => {
  const all = shell({ at, lines: [], ...o });
  return [{ faces: all.flatMap((s) => s.faces) }];
};
type Loft = {
  /** Corners that are an edge; the others show only where they are the outline. */
  hard?: number[];
  tone?: (n: P3) => Skin;
  /** Whether there is a line round the first ring, round those between, and round the last. */
  rings?: [boolean, boolean, boolean];
  /** Lines from ring to ring on the side after a corner: how far across it each is. */
  along?: Record<number, number[]>;
};
/** From one ring of corners to the next, and shut at both ends. */
const loft = (rings: P3[][], { hard = [], tone, rings: rim = [true, false, true], along = {} }: Loft = {}): Solid => {
  const n = rings[0].length;
  const mids = rings.slice(1).map((b, r) => [0, 1, 2].map((i) => [...rings[r], ...b].reduce((s, p) => s + p[i], 0) / (2 * n)) as P3);
  /** Turned away from the middle of its stretch. */
  const out = (pts: P3[], r: number) => { const f = planeOf(pts); return over(mids[r], f) > 0 ? { ...planeOf([...pts].reverse()), pts: [...pts].reverse() } : { ...f, pts }; };
  const skin = tone ?? ((m: P3): Skin => (m[1] > 0.62 ? 'top' : m[1] < -0.62 || Math.abs(m[0]) > Math.abs(m[2]) ? 'end' : 'side'));
  const sides = rings.slice(1).map((b, r) => rings[r].map((p, i) => out([p, rings[r][(i + 1) % n], b[(i + 1) % n], b[i]], r)));
  const faces = sides.flatMap((row, r) => row.map((q, i): Face => {
    const [a, b, j] = [rings[r], rings[r + 1], (i + 1) % n];
    const strokes: Face['strokes'] = ([[i, (i + n - 1) % n], [j, j]] as const).map(([c, by]) => ({ pts: [a[c], b[c]], ink: 'line', edge: hard.includes(c) ? undefined : { n: row[by].n, d: row[by].d } }));
    const ring = (at: P3[], line: boolean, next?: typeof row) => { if (line) strokes.push({ pts: [at[i], at[j]], ink: 'line' }); else if (next) strokes.push({ pts: [at[i], at[j]], ink: 'line', edge: { n: next[i].n, d: next[i].d } }); };
    ring(a, r ? rim[1] : rim[0], sides[r - 1]);
    ring(b, r < sides.length - 1 ? rim[1] : rim[2], sides[r + 1]);
    for (const u of along[i] ?? []) strokes.push({ pts: [mixed(a[i], a[j], u), mixed(b[i], b[j], u)], ink: 'thin' });
    return { ...q, tone: skin(q.n), strokes, fills: [] };
  }));
  const ends = [rings[0], rings[rings.length - 1]].map((l, k): Face => { const q = out(l, k * (mids.length - 1)); return { ...q, tone: skin(q.n), strokes: rim[k * 2] ? l.map((p, i) => ({ pts: [p, l[(i + 1) % n]], ink: 'line' as const })) : [], fills: [] }; });
  return { faces: [...faces, ...ends] };
};
const mixed = (a: P3, b: P3, u: number): P3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const flip = ([x, y, z]: P3): P3 => [x, y, -z];
/** The same on both sides. */
const both = (rings: P3[][], o?: Loft): Solid[] => [loft(rings, o), loft(rings.map((r) => r.map(flip)), o)];
/** A flat bar on both sides, from one place to another: so long along the plane, and so thick. */
const strut = (a: P3, b: P3, long: number, thick: number, tone: Skin): Solid[] => {
  const [y, z] = [b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(y, z);
  const ring = (p: P3): P3[] => ([[-1, -0.6], [1, -0.6], [1, 0.6], [-1, 0.6]] as const).map(([u, w]) => [p[0] + (u * long) / 2, p[1] + (w * z * thick) / l, p[2] - (w * y * thick) / l]);
  return both([ring(a), ring(b)], { hard: [0, 1, 2, 3], tone: () => tone });
};

/** Round things: all there is to see of one is the outline round its points. In the order of things it takes up its box. */
const lump = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, more: (b: Brush) => void): Solid => ({ ...brick(x0, x1, y0, y1, z0, z1, { ghost: true })[0], more });
/** That outline, on the screen. */
const rim = ({ v, w }: Brush, pts: P3[]): string => {
  const q = pts.map((p) => v.turn(w.pt(p)));
  return q.some((p) => p[2] > v.near) ? '' : around(hull(q.map((p): P2 => { const [x, y] = v.flat(p); return [x, y]; })));
};
const turned = (n: number, f: (c: number, s: number) => P3): P3[] => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * 2 * Math.PI), Math.sin((i / n) * 2 * Math.PI)));

/* ── Its sections, read off the drawing ────────────────────────────────── */

/** The cabin's roof, which the wing lies on; and what is under the plane: only its wheels are lower than its belly. */
const [ROOF, BELLY] = [0.476, -0.638];
/** The wing in the middle, from its nose over the top to the back and along the flat underside: along it, and up. */
const RIB: P2[] = [[0.515, 0.55], [0.44, 0.615], [0.12, 0.672], [-0.5, 0.63], [-1.15, 0.52], [-1.15, 0.488], [0.38, 0.48]];
const TIP: P2[] = [[0.372, 0.672], [0.325, 0.706], [0.1, 0.735], [-0.32, 0.712], [-0.765, 0.655], [-0.765, 0.632], [0.27, 0.62]];
/** At its end it has a cap, a little longer and as round. */
const CAPS: [z: number, rib: P2[]][] = [
  [4.895, [[0.455, 0.652], [0.435, 0.688], [0.36, 0.716], [0.1, 0.742], [-0.4, 0.732], [-0.8, 0.698], [-0.858, 0.664], [-0.82, 0.628], [0.38, 0.606], [0.438, 0.62]]],
  [5.03, [[0.435, 0.65], [0.41, 0.68], [0.34, 0.702], [0.1, 0.725], [-0.4, 0.716], [-0.78, 0.686], [-0.838, 0.66], [-0.8, 0.632], [0.36, 0.612], [0.415, 0.624]]],
  [5.083, [[0.36, 0.648], [0.34, 0.662], [0.28, 0.676], [0.1, 0.69], [-0.4, 0.684], [-0.7, 0.664], [-0.76, 0.654], [-0.73, 0.642], [0.3, 0.628], [0.34, 0.636]]],
];
/** How far out it is straight, and where that cap begins. */
const [BEND, CAP] = [2.16, 4.895];
const at = (rib: P2[], z: number) => rib.map(([x, y]): P3 => [x, y, z]);

const COWL: Station[] = [
  [0.889, [-0.612, 0.17], [-0.535, 0.36], [-0.37, 0.463], [-0.03, 0.463], [0.125, 0.37], [0.213, 0.17]], oval(1.11, -0.576, 0.213, 0.458, 0.76), oval(1.333, -0.522, 0.21, 0.44, 0.8), oval(1.574, -0.463, 0.2, 0.42, 0.85),
  oval(1.71, -0.385, 0.185, 0.37, 0.9), oval(1.79, -0.27, 0.165, 0.31, 0.95), oval(1.826, -0.17, 0.148, 0.25),
];
export const CABIN: Station[] = [
  [-1.38, [-0.577, 0.14], [-0.53, 0.3], [-0.39, 0.4], [-0.2, 0.4], [-0.02, 0.4], [0.07, 0.32], [0.102, 0.14]],
  [-0.824, [-0.612, 0.17], [-0.557, 0.345], [-0.4, 0.45], [-0.1, 0.49], [0.3, 0.485], [0.43, 0.465], [ROOF, 0.42]],
  [-0.2, [-0.638, 0.18], [-0.576, 0.355], [-0.42, 0.465], [-0.1, 0.503], [0.3, 0.5], [0.43, 0.482], [ROOF, 0.44]],
  [0.472, [-0.638, 0.18], [-0.576, 0.355], [-0.42, 0.465], [-0.1, 0.503], [0.27, 0.49], [0.42, 0.45], [ROOF, 0.38]],
  [0.889, [-0.612, 0.17], [-0.535, 0.36], [-0.37, 0.463], [-0.2, 0.463], [-0.03, 0.463], [0.125, 0.37], [0.213, 0.17]],
];
const BOOM: Station[] = [
  oval(-4.46, -0.16, 0.1, 0.028, 0.6), oval(-4.38, -0.275, 0.135, 0.044, 0.6), oval(-4.17, -0.37, 0.157, 0.07, 0.6), oval(-3.4, -0.43, 0.157, 0.166, 0.66),
  [-1.38, [-0.577, 0.14], [-0.53, 0.3], [-0.39, 0.4], [-0.02, 0.4], [0.07, 0.32], [0.102, 0.14]],
];
/** The tailplane from above, from its nose at the body outwards and round: along it and out. It climbs a little. */
const PLAN: P2[] = [[-3.5, 0.155], [-3.76, 1.4], [-3.8, 1.49], [-3.88, 1.525], [-4.44, 1.525], [-4.54, 1.47], [-4.73, 0.27], [-4.3, 0.062]];
const tail = (up: number, thin: number) => PLAN.map(([x, z]): P3 => [x, -0.11 + z * 0.13 + up * (1 + ((x + 3.5) / 1.3) * thin), z]);

/** What holds the wing: from the foot of the door to under it. */
const STRUT: [P3, P3] = [[0.417, -0.43, 0.49], [-0.02, 0.455, 2.0]];
/** The fin and its rudder: the foot runs into the back, the top is a cap with a light at its front. */
const FIN: P2[] = [[-4.583, 0.157], [-4.935, 1.05], [-5.02, 1.05], [-5.045, 1.09], [-5.02, 1.13], [-4.61, 1.195], [-4.575, 1.262], [-4.53, 1.262], [-3.66, 0.3], [-3.55, 0.215], [-3.407, 0.157]];
const wide = (y: number) => 0.042 - 0.018 * y;

/* ── What is on it ─────────────────────────────────────────────────────── */

const thin = { ink: 'thin' } as const;
/** The windscreen, from the front and round the side; the door with its window, and the window behind that comes down to the back. In them, what there is to see of the inside: the panel, two sticks, and two seats. */
export const GLASS: Drawn[] = [
  hole('front', [[-0.7, 0.473], [-0.7, 0], [-0.456, 0.15], [-0.15, 0.222], [0.15, 0.222], [0.456, 0.15], [0.7, 0], [0.7, 0.473]], { one: true }),
  hole('side', [[0.873, 0.222], [0.74, 0.15], [0.62, 0.098], [0.56, 0.1], [0.48, 0.17], [0.225, 0.473], [0.476, 0.473]]),
  hole('side', [[0.095, 0.458], [0.29, 0.16], [0.262, 0.102], [-0.574, 0.102], [-0.574, 0.458]]),
  hole('side', [[-0.69, 0.472], [-0.74, 0.278], [-0.806, 0.13], [-0.9, 0.02], [-1.204, 0.046], [-1.345, 0.09], [-0.85, 0.46], [-0.83, 0.472]]),
  hole('top', [[-0.855, 0.025], [-0.855, 0.31], [-1.12, 0.39], [-1.28, 0.24], [-1.355, 0.025]]),
];
export const INSIDE: Drawn[] = [
  area('front', [[-0.42, 0.27], [-0.25, 0.315], [0.25, 0.315], [0.42, 0.27], [0.42, 0.158], [0.15, 0.222], [-0.15, 0.222], [-0.42, 0.158]], 'end', { one: true, ...thin }),
  area('front', [[0.12, 0.315], [0.13, 0.42], [0.17, 0.445], [0.27, 0.445], [0.31, 0.42], [0.32, 0.297]], 'side', thin),
  stroke('front', [[0, 0.222], [0, 0.472]], { one: true }),
  area('side', [[-0.22, 0.102], [-0.27, 0.26], [-0.3, 0.33], [-0.35, 0.36], [-0.44, 0.355], [-0.475, 0.31], [-0.46, 0.2], [-0.4, 0.102]], 'side', thin),
  area('side', [[0.6, 0.1], [0.52, 0.23], [0.6, 0.27], [0.79, 0.215], [0.74, 0.15], [0.62, 0.098]], 'end', thin),
];
export const DOOR: Drawn[] = [
  stroke('side', [[0.17, 0.473], [0.463, 0.04], [0.463, -0.287], [0.389, -0.306], [-0.481, -0.306], [-0.565, -0.26], [-0.62, -0.14], [-0.64, 0.05], [-0.64, 0.473]]),
  outline('side', box(-0.519, -0.324, -0.019, 0.052), thin), outline('side', round(0.417, -0.48, 0.15, 0.083, 14), thin),
  stroke('side', [[-0.685, 0.46], [-0.72, 0.05], [-0.68, -0.6]], thin), stroke('side', [[-0.64, -0.29], [-1.4, -0.284]], thin),
];
const SEAMS: Drawn[] = [
  stroke('side', [[1.611, -0.148], [0.46, -0.27]], thin), stroke('side', [[-1.38, -0.284], [-1.85, -0.268], [-3.38, -0.157]], thin),
  stroke('side', [[1.63, 0.19], [1.6, -0.1], [1.65, -0.42]], thin), stroke('side', [[1.6, 0.05], [0.7, 0.05]], thin), stroke('side', [[0.965, 0.2], [0.93, -0.22], [1.0, -0.58]], thin),
  stroke('side', [[-1.835, 0.11], [-1.925, -0.13], [-1.835, -0.53]], thin), stroke('side', [[-3.07, 0.15], [-3.14, -0.17]], thin),
  stroke('side', [[-3.417, 0.15], [-3.556, 0.03], [-3.74, -0.055]]), outline('side', round(-3.47, -0.29, 0.085, 0.085, 10), thin), stroke('side', [[-3.385, -0.29], [-4.38, -0.225]], thin),
  stroke('top', [[1.7, 0], [1.03, 0]], { one: true, ...thin }), stroke('top', [[1.66, 0.18], [1.25, 0.185], [1.19, 0.24], [1.15, 0.4]], thin), stroke('top', [[0.96, 0.47], [1.03, 0.25], [1.04, 0]]), stroke('top', [[-1.53, 0.4], [-1.55, 0]], thin), stroke('top', [[-2.3, 0.31], [-2.32, 0]], thin),
  hole('front', [[0.19, 0.075], [0.3, 0.07], [0.335, 0.02], [0.32, -0.06], [0.2, -0.075]]),
];
/** On top of the wing: where its flaps and ailerons are, where it is filled up, and where you may step. */
const FLAPS: Drawn[] = [
  stroke('top', [[-0.668, 0.47], [-0.668, BEND], [-0.35, 4.73], [-0.75, 4.73]]), stroke('top', [[-0.836, 0.47], [-0.836, BEND], [-0.525, 4.73]]),
  stroke('top', [[0.281, 0.47], [0.281, BEND], [0.25, CAP]], thin), stroke('top', [[0.47, 0.47], [-0.82, 0.47], [-1.12, 0.43]]), stroke('top', [[0.51, BEND], [-0.836, BEND]]),
  outline('top', round(-0.018, 1.293, 0.12, 0.12, 12), thin), stroke('top', [[0.28, 1.0], [0, 1.0], [-0.43, 1.2], [-0.45, BEND]], thin), stroke('top', [[-0.08, BEND], [-0.08, 2.38], [-0.62, 2.71]], thin),
  hole('top', [[0.5, 3.14], [0.36, 3.14], [0.36, 3.5], [0.48, 3.5]], thin),
];
/** On the side of the fin: its hinge, the line under its cap, and its own seams. */
const RUDDER: { pts: P2[]; ink: 'line' | 'thin' }[] = [
  { pts: [[-4.61, 1.195], [-3.804, 0.157]], ink: 'line' }, { pts: [[-4.528, 1.12], [-4.935, 1.05]], ink: 'line' },
  { pts: [[-4.926, 0.963], [-4.611, 1.018], [-4.194, 0.38], [-4.593, 0.259]], ink: 'thin' }, { pts: [[-4.37, 1.0], [-3.75, 0.26]], ink: 'thin' },
];

/* ── Its round parts ───────────────────────────────────────────────────── */

/** The fairing over a wheel, from its nose to its tail: along it, its middle's height, half its height, and half its width. */
const POD = Array.from({ length: 13 }, (_, i): [x: number, y: number, h: number, w: number] => {
  const u = (1 - Math.cos((i / 12) * Math.PI)) / 2;
  const round = (1 - Math.abs(2 * u ** 0.88 - 1) ** 2.7) ** 0.52;
  return [0.37 - 0.74 * u, 0.02 * u, 0.15 * round, 0.122 * round * (1 - 0.3 * u)];
});
type Wheel = { shape: P3[]; tyre: P3[]; rod: P3[]; seams: Record<1 | -1, P3[]>; hub: P3; sill: number; foot: P3; up: P3 };
/** A wheel, what covers it, and the leg it is on, that goes up from the place `foot` to `top`. */
const wheel = ([x, y, z]: P3, size: number, foot: P3, top: P3, leg: number): Wheel => {
  // As much of the tyre as hangs out of it.
  const sill = y - 0.13;
  const up: P3 = [top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]];
  const long = Math.hypot(up[1], up[2]);
  const seam = (s: number) => POD.map(([a, c, , w]): P3 => [x + a * size, y + c, z + s * w]);
  return {
    shape: POD.flatMap(([a, b, h, w]) => turned(12, (c, s): P3 => [x + a * size, y + b + s * h, z + c * w])),
    tyre: [-0.055, 0.055].flatMap((d) => [0, 30, 60, 90, 120, 150, 180].map((t): P3 => [x + 0.02 - 0.155 * Math.cos(t * DEG), sill - 0.115 * Math.sin(t * DEG), z + d * (t % 180 ? 1 : 0.8)])),
    rod: [foot, top].flatMap((p) => [-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [p[0] + a * leg, p[1] + (b * 0.022 * up[2]) / long, p[2] - (b * 0.022 * up[1]) / long]))),
    seams: { 1: seam(1), [-1]: seam(-1) }, hub: [x, y, z], sill, foot, up,
  };
};
const WHEELS: Wheel[] = [
  ...[1, -1].map((s) => wheel([-0.42, -0.879, 1.128 * s], 1, [-0.415, -0.8, 1.03 * s], [-0.33, -0.6, 0.35 * s], 0.055)),
  wheel([1.195, -0.905, 0], 0.9, [1.2, -0.77, 0], [1.21, -0.555, 0], 0.05),
];
const ORDER: Ink[] = ['end-line', 'glass-line', 'side-line', 'thin', 'glass-line', 'end-line'];
/** All three of them, under the belly. */
const gear = (): Solid => lump(-0.79, 1.53, -1.16, BELLY, -1.25, 1.25, (b) => {
  const { pen, eye, opacity } = b;
  const [far, boxes] = [(w: Wheel) => Math.hypot(eye[0] - w.hub[0], eye[1] - w.hub[1], eye[2] - w.hub[2]), [] as number[][]];
  const drawn = [...WHEELS].sort((p, q) => far(q) - far(p)).map((w) => {
    const under = eye[1] < w.sill;
    const above = (eye[0] - w.foot[0]) * w.up[0] + (eye[1] - w.foot[1]) * w.up[1] + (eye[2] - w.foot[2]) * w.up[2] > 0;
    const [rod, tyre, shape] = [rim(b, w.rod), rim(b, w.tyre), rim(b, w.shape)];
    // The seam along it, on the side you see.
    const seam = b.k < 16 ? '' : trace(b.v, w.seams[eye[2] > w.hub[2] ? 1 : -1].map(b.w.pt));
    const [x, y, k] = b.v.flat(b.v.turn(b.w.pt(w.hub)));
    boxes.push([x, y, Math.abs(k) * (b.k ? 0.62 : 0)]);
    return [above ? '' : rod, under ? '' : tyre, shape, seam, under ? tyre : '', above ? rod : ''];
  });
  // Apart from one another they are drawn as one; else the far one first.
  const apart = boxes.every((p, i) => boxes.every((q, j) => j <= i || Math.hypot(p[0] - q[0], p[1] - q[1]) > (p[2] + q[2]) * 0.9));
  for (const list of apart ? [ORDER.map((_, i) => drawn.map((d) => d[i]).join(''))] : drawn) list.forEach((d, i) => pen.path(d, ORDER[i], opacity));
});
/** Where the propeller turns, and how far out it reaches. */
const [PROP, REACH] = [1.935, 0.95];
/** How far it has turned, in degrees. Set for as long as one plane is drawn. */
let spin = 0;
/** Turns it to where it is `t` seconds into the flight. */
export const turnTo = (t: number) => { spin = (t * 860) % 360; };
const [DISC, ROUND] = [28, 72].map((n) => turned(n, (c, s): P3 => [PROP, s * REACH, c * REACH]));
const CONE = [[2.157, 0, 0] as P3, ...turned(14, (c, s): P3 => [1.985, s * 0.14, c * 0.14]), ...turned(14, (c, s): P3 => [1.875, s * 0.18, c * 0.18])];
const BLADE: P2[] = [[0.13, -0.035], [0.3, -0.07], [0.6, -0.075], [0.86, -0.055], [REACH, 0], [0.86, 0.045], [0.6, 0.055], [0.3, 0.05], [0.13, 0.035]];
const propeller = (): Solid => lump(1.87, 2.16, -REACH, REACH, -REACH, REACH, (b) => {
  const { pen, opacity, eye } = b;
  const front = eye[0] > PROP;
  /** How much you are in the cabin: from there it is a blur, or it would flicker before you all the way. */
  const inside = front ? 0 : part(eye[0], -2.6, -1.2) * (1 - part(Math.abs(eye[2]), 0.5, 1)) * (1 - part(Math.abs(eye[1]), 0.6, 1.2));
  const pair = (lag: number) => [0, 180].map((t) => { const [c, s] = [Math.cos((spin + t - lag) * DEG), Math.sin((spin + t - lag) * DEG)]; return rim(b, BLADE.map(([r, q]): P3 => [PROP + q * 0.3, r * s + q * c, r * c - q * s])); }).join('');
  const blades = () => {
    // Too fast to see: a disc, and in it what the eye keeps of the two blades.
    const disc = rim(b, inside ? ROUND : DISC);
    pen.path(disc, 'beam', opacity * lerp(0.26, 0.14, inside));
    pen.path(disc, 'thin', opacity * 0.6);
    if (inside < 1) pen.path(pair(0), 'top-line', opacity * 0.9 * (1 - inside));
    if (inside) [0.3, 0.2, 0.13, 0.07].forEach((o, i) => pen.path(pair(i * 9), 'top', opacity * o * inside));
  };
  if (front) blades();
  pen.path(rim(b, CONE), 'end-line', opacity);
  if (!front) blades();
});
/** On top of the fin. */
const LIGHT = turned(12, (c, s): P3 => [-4.55 + c * 0.05, 1.3 + s * 0.05, 0]).concat(turned(12, (c, s): P3 => [-4.55 + c * 0.05, 1.3, s * 0.05]));
const beacon = () => lump(-4.6, -4.5, 1.263, 1.35, -0.05, 0.05, (b) => b.pen.path(rim(b, LIGHT), 'red-fill', b.opacity));

/* ── Put together ──────────────────────────────────────────────────────── */

/** The wing in one piece, and a cap at either end. */
const wing = (): Solid[] => {
  const skin = (m: P3): Skin => (m[1] > 0.4 ? 'top' : 'end');
  const whole = loft([at(TIP, -CAP), at(RIB, -BEND), at(RIB, BEND), at(TIP, CAP)], { hard: [0, 4, 5], rings: [true, false, true], tone: skin, along: { 5: [0.206, 0.31] } });
  draw([whole], FLAPS);
  const caps = [1, -1].map((s): Solid => {
    const pts = CAPS.flatMap(([z, rib]) => at(rib, z * s));
    return lump(-0.86, 0.46, 0.6, 0.745, Math.min(s * CAP, s * 5.083), Math.max(s * CAP, s * 5.083), (b) => b.pen.path(rim(b, pts), 'side-line', b.opacity));
  });
  return [whole, ...caps];
};
const tailplane = (): Solid[] => both([tail(-0.03, 0.55), tail(0.03, 0.55)], { hard: [0, 5, 6, 7], tone: (m) => (m[1] > 0.4 ? 'top' : m[1] < -0.4 ? 'end' : 'side') }).map((s, i) => {
  const [side, top] = [i ? -1 : 1, s.faces[s.faces.length - 1]];
  // Where the elevator hangs, and where its end cap begins.
  const on = ([x, z]: P2): P3 => [x, (top.d - top.n[0] * x - top.n[2] * z * side) / top.n[1], z * side];
  top.strokes.push({ pts: ([[-4.29, 0.075], [-4.24, 1.4]] as P2[]).map(on), ink: 'line' }, { pts: ([[-3.76, 1.4], [-4.555, 1.4]] as P2[]).map(on), ink: 'line' }, { pts: ([[-3.62, 0.15], [-3.86, 1.4]] as P2[]).map(on), ink: 'thin' });
  return s;
});
const fin = (): Solid => {
  const s = loft([FIN.map(([x, y]): P3 => [x, y, -wide(y)]), FIN.map(([x, y]): P3 => [x, y, wide(y)])], { hard: FIN.map((_, i) => i), tone: (m) => (Math.abs(m[2]) > 0.5 ? 'side' : m[1] > 0.5 ? 'top' : 'end') });
  for (const [q, z] of [[s.faces[s.faces.length - 2], -1], [s.faces[s.faces.length - 1], 1]] as const) for (const { pts, ink } of RUDDER) q.strokes.push({ pts: pts.map(([x, y]): P3 => [x, y, z * wide(y)]), ink });
  return s;
};
const SHUT = () => draw(body(CABIN, { ends: ['seam', 'seam'] }), [...GLASS, ...INSIDE, ...DOOR]);
/** All of it, round a cabin that is shut or one to look into. */
export const partsRound = (cabin: Solid[]): Solid[] => [
  ...draw(body(COWL, { ends: ['seam', 'line'] }), SEAMS),
  ...cabin,
  ...draw(body(BOOM, { ends: ['line', 'seam'] }), SEAMS),
  ...wing(),
  ...strut(...STRUT, 0.12, 0.05, 'side'),
  ...tailplane(), fin(),
  beacon(),
  gear(),
  propeller(),
];
export const NEAR = model(() => partsRound(SHUT()), 7.3, 0.2);

/* ── And far off ───────────────────────────────────────────────────────── */

const cloud = (at: Station[]): P3[] => at.flatMap(([x, ...ring]) => ring.flatMap(([y, z]): P3[] => [[x, y, z], [x, y, -z]]));
/** The front of its body and the back of it, which meet where the cabin ends: there they have no line. */
const JOINT = cloud([CABIN[0]]);
const BODY = [cloud([...COWL.slice(1), CABIN[1], CABIN[2], CABIN[3]]), cloud([BOOM[0], BOOM[2], BOOM[3]])];
const WHOLE_WING = [-1, 1].flatMap((s) => [...at(RIB, s * BEND), ...at(TIP, s * 4.95), ...at(CAPS[1][1], s * 5.03)]);
const WHOLE_TAIL = [1, -1].flatMap((s) => tail(0, 0).map(([x, y, z]): P3 => [x, y, z * s]));
const BLANK_FIN = FIN.map(([x, y]): P3 => [x, y, 0]);
/** Round things that go on into one another at some of their points: all of their shape, and the line round it but for there. */
const open = ({ v, w }: Brush, pts: P3[], joint: P3[]): [fill: string, line: string] => {
  const spots = [...joint, ...pts].map((p) => v.turn(w.pt(p)));
  if (spots.some((p) => p[2] > v.near)) return ['', ''];
  const flat = spots.map((p): P2 => { const [x, y] = v.flat(p); return [x, y]; });
  const inner = new Set(flat.slice(0, joint.length));
  const edge = hull(flat);
  const f = (p: P2) => `${spell(p[0])} ${spell(p[1])}`;
  let [line, down] = ['', false];
  edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; if (inner.has(p) && inner.has(q)) { down = false; return; } line += `${down ? '' : `M${f(p)}`}L${f(q)}`; down = true; });
  return [around(edge), line];
};
/** Its windows, on the side you see and in front. */
const PANES = {
  side: [[[0.095, 0.458], [0.29, 0.16], [0.262, 0.102], [-0.574, 0.102], [-0.574, 0.458]], [[-0.69, 0.472], [-0.806, 0.13], [-0.9, 0.02], [-1.345, 0.09], [-0.83, 0.472]], [[0.8, 0.19], [0.6, 0.1], [0.48, 0.17], [0.225, 0.473], [0.476, 0.473]]] as P2[][],
  front: [[0.47, 0.473, -0.38], [0.47, 0.473, 0.38], [0.56, 0.3, 0.44], [0.87, 0.22, 0.15], [0.87, 0.22, -0.15], [0.56, 0.3, -0.44]] as P3[],
};
/** A flat shape in it, as it is on the screen. */
const flatly = ({ v, w }: Brush, pts: P3[]) => face(v, pts.map(w.pt));
/** For the distance: the same outlines, each a shape of its own in one tone. */
const FEW = (): Solid[] => [
  lump(-3.4, 1.86, BELLY, ROOF, -0.5, 0.5, (b) => {
    const { pen, v, w, eye, opacity } = b;
    const s = eye[2] > 0 ? 1 : -1;
    const [front, back, cone] = [open(b, BODY[0], JOINT), open(b, BODY[1], JOINT), open(b, CONE, [])];
    pen.path(back[0] + front[0] + cone[0], 'side', opacity);
    pen.path((Math.abs(eye[2]) > 0.5 ? PANES.side.map((q) => flatly(b, q.map(([x, y]): P3 => [x, y, s * 0.48]))).join('') : '') + (eye[0] * 0.53 + eye[1] * 0.85 > 0.6 ? flatly(b, PANES.front) : ''), 'glass', opacity);
    // The strut on the far side is behind the cabin when you see that from the side.
    const seen = Math.abs(eye[2]) > Math.hypot(eye[0], eye[1]) ? [s] : [1, -1];
    pen.path(back[1] + front[1] + cone[1] + seen.map((q) => trace(v, STRUT.map(([x, y, z]) => w.pt([x, y, z * q])))).join(''), 'detail', opacity);
  }),
  lump(-5.05, -3.4, -0.58, 1.35, -1.53, 1.53, (b) => {
    b.pen.path(rim(b, WHOLE_TAIL) + rim(b, BLANK_FIN), 'side-line', b.opacity);
    b.pen.path(rim(b, LIGHT), 'red-fill', b.opacity);
  }),
  lump(-1.16, 0.52, ROOF, 0.75, -5.09, 5.09, (b) => b.pen.path(rim(b, WHOLE_WING), b.eye[1] > 0.6 ? 'top-line' : 'end-line', b.opacity)),
  lump(-0.79, 1.53, -1.16, BELLY, -1.25, 1.25, (b) => b.pen.path(WHEELS.map((q) => rim(b, q.rod) + rim(b, q.shape)).join(''), 'side-line', b.opacity)),
  lump(1.87, 2.16, -REACH, REACH, -REACH, REACH, (b) => b.pen.path(rim(b, DISC), 'thin', b.opacity * 0.7)),
];
export const FAR = model(FEW, 7.3, 0.2, true);
/** Pixels to the metre between which the one for the distance turns into the other. */
const [LEAST, MOST] = [10, 14];

/** The plane, `t` seconds into its flight. */
export function drawPlane(pen: Pen, v: View, pose: Pose, t: number, opacity = 1) {
  turnTo(t);
  const c = v.turn(pose.at);
  const near = c[2] > v.near ? 1 : part(v.flat(c)[2] * (pose.size ?? 1), LEAST, MOST);
  if (near < 1) drawModel(pen, v, FAR, pose, { opacity });
  if (near > 0) drawModel(pen, v, NEAR, pose, { opacity: opacity * near });
}

/** Its wing, its body and its tail, as the ground under it has them. */
const SHADE: P3[][] = [[[0.35, 0, -5], [0.35, 0, 5], [-0.9, 0, 5], [-0.9, 0, -5]], [[1.9, 0, -0.35], [1.9, 0, 0.35], [-4.7, 0, 0.12], [-4.7, 0, -0.12]], [[-3.6, 0, -1.5], [-3.6, 0, 1.5], [-4.6, 0, 1.5], [-4.6, 0, -1.5]]];
/** Its shadow, on what lies `y` metres high. */
export function drawShade(pen: Pen, v: View, pose: Pose, y: number, opacity: number) {
  const w = placed(pose);
  pen.path(SHADE.map((q) => face(v, q.map((p) => { const [a, , c] = w.pt(p); return [a, y + 0.01, c]; }))).join(''), 'shade', opacity);
}
