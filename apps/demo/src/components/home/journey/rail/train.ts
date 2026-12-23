/**
 * The express: eight coaches in one piece from nose to nose, after the trains
 * of its kind that go between India's cities by day. A raked nose with one dark
 * window wrapped round it, one band of glass down each side, and a red line
 * under that from end to end. It has no badge and no letters on it. Each coach
 * is in metres from the middle between its two bogies, on the head of the
 * rails, facing +x; how they follow one another along a track is in here too.
 */

import { area, box, draw, hole, outline, shell, stroke, type Drawn, type Station } from '../cars/shell';
import type { Road } from '../land';
import { AXLE, BOGIE, COACHES, LONG, PITCH, RAIL, seat, TALL, WHEEL, WIRE } from './seat';
import { block, brick, drawModel, line, model, slab, steps, wheels, type Model, type Pose, type Solid, type Wheel } from '../solid';
import { DEG, face, lerp, trace, type P2, type P3, type Pen, type View } from '../stage';

/* ── The body ──────────────────────────────────────────────────────────── */

/** Its section from the sill up: heights and half-widths. */
const RING: P2[] = [[1.0, 1.55], [1.32, 1.62], [1.86, 1.62], [2.9, 1.565], [3.4, 1.36], [3.7, 1.06], [3.84, 0.74]];
const at = (x: number, ring: P2[]): Station => [x, ...ring];
/** The nose, from where it starts to come down: its section every so far. */
const FRONT: Station[] = [
  at(7.2, RING),
  at(8.6, [[1.0, 1.55], [1.32, 1.62], [1.86, 1.62], [2.86, 1.56], [3.34, 1.35], [3.64, 1.04], [3.77, 0.72]]),
  at(9.9, [[1.0, 1.52], [1.3, 1.585], [1.82, 1.585], [2.68, 1.5], [3.1, 1.28], [3.37, 0.98], [3.49, 0.68]]),
];
const TIP: Station[] = [
  at(9.9, [[0.34, 1.36], [0.9, 1.5], [1.82, 1.585], [2.68, 1.5], [3.1, 1.28], [3.37, 0.98], [3.49, 0.68]]),
  at(10.9, [[0.32, 1.32], [0.88, 1.46], [1.74, 1.5], [2.36, 1.38], [2.72, 1.16], [2.94, 0.9], [3.03, 0.62]]),
  at(11.8, [[0.32, 1.2], [0.86, 1.34], [1.6, 1.32], [1.98, 1.18], [2.24, 0.98], [2.4, 0.78], [2.46, 0.54]]),
  at(12.55, [[0.34, 1.0], [0.84, 1.12], [1.38, 1.08], [1.62, 0.94], [1.78, 0.78], [1.88, 0.62], [1.92, 0.44]]),
  at(13.05, [[0.42, 0.72], [0.8, 0.82], [1.14, 0.78], [1.28, 0.68], [1.36, 0.56], [1.42, 0.44], [1.44, 0.32]]),
  at(13.3, [[0.6, 0.44], [0.78, 0.5], [0.94, 0.48], [1.0, 0.42], [1.04, 0.34], [1.06, 0.28], [1.07, 0.2]]),
];

/* ── What is on it ─────────────────────────────────────────────────────── */

/** A long opening with round ends. */
const slot = (x0: number, x1: number, y0: number, y1: number, r = 0.12): P2[] => [[x0 + r, y0], [x1 - r, y0], [x1 - r * 0.3, y0 + r * 0.3], [x1, y0 + r], [x1, y1 - r], [x1 - r * 0.3, y1 - r * 0.3], [x1 - r, y1], [x0 + r, y1], [x0 + r * 0.3, y1 - r * 0.3], [x0, y1 - r], [x0, y0 + r], [x0 + r * 0.3, y0 + r * 0.3]];
const [LOW, HIGH] = [1.98, 2.76];
/** The band of glass, with where one pane meets the next. */
const band = (x0: number, x1: number): Drawn[] => {
  const n = Math.round((x1 - x0) / 1.9);
  return [hole('side', slot(x0, x1, LOW, HIGH, 0.16)), ...steps(x0, x1, n).slice(1, n).map((x) => stroke('side', [[x, LOW + 0.03], [x, HIGH - 0.03]], { ink: 'thin' }))];
};
/** A plug door with its narrow window, and the step under it. */
const door = (x: number, w = 0.48): Drawn[] => [outline('side', slot(x - w, x + w, 1.14, 3.06, 0.08)), hole('side', slot(x - 0.17, x + 0.17, LOW, HIGH, 0.1)), stroke('side', [[x + w * 0.55, 1.62], [x + w * 0.55, 1.86]], { ink: 'thin' })];
/** The red line, and the pale one under it. */
const LINE = 1.56;
const stripes = (x0: number, x1: number): Drawn[] => [stroke('side', [[x0, LINE], [x1, LINE]], { ink: 'red' }), stroke('side', [[x0, LINE - 0.2], [x1, LINE - 0.2]], { ink: 'thin' })];
const seams = (xs: number[]): Drawn[] => xs.map((x) => stroke('side', [[x, 1.0], [x, 1.3]], { ink: 'thin' }));
/** Down the roof, where its sheets meet. */
const roofs = (x0: number, x1: number): Drawn[] => steps(x0, x1, Math.round((x1 - x0) / 4)).slice(1, -1).map((x) => stroke('top', [[x, -1.05], [x, 1.05]], { ink: 'thin', one: true }));

const COACH: Drawn[] = [...band(-9.6, 9.6), ...door(-10.62), ...door(10.62), ...stripes(-12, 12), ...seams([-9.8, 9.8]), ...roofs(-12, 12)];
/** The first one: its band is shorter, and there is a door for whoever drives. */
const DRIVER: Drawn[] = [
  ...band(-9.6, 4.6), ...door(-10.62), ...door(5.7), ...stripes(-12, 7.2), ...seams([-9.8]), ...roofs(-12, 7.2),
];
/** Along its cheeks the red line comes down, until the two of them meet at the tip. */
const CHEEK: P2[] = [[7.2, LINE], [8.4, 1.55], [9.9, 1.5], [10.9, 1.42], [11.8, 1.3], [12.55, 1.18], [13.05, 1.07], [13.3, 1.0]];
const dark = (from: Drawn['from'], pts: P2[], one = false): Drawn => ({ ...hole(from, pts, { one }), bare: true });
const NOSED: Drawn[] = [
  // The one dark window, as far as it is seen from the side: over and under it a line, and none where it goes round to the front.
  dark('side', [[8.46, 2.14], [8.56, 2.06], [10.7, 2.0], [11.5, 1.95], [12.2, 1.9], [12.0, 2.5], [10.9, 3.0], [10.2, 3.0], [9.4, 3.17], [8.66, 3.22], [8.46, 3.07]]),
  stroke('side', [[11.62, 1.945], [10.7, 2.0], [8.56, 2.06], [8.46, 2.14], [8.46, 3.07], [8.66, 3.22], [9.4, 3.17], [10.2, 3.0]]),
  stroke('side', [[9.62, 2.05], [9.62, 3.1]], { ink: 'thin' }), stroke('side', [[10.72, 2.02], [10.42, 2.9]], { ink: 'thin' }),
  outline('side', slot(7.28, 8.06, 1.14, 3.02, 0.08)), hole('side', slot(7.5, 7.84, LOW, HIGH, 0.1)),
  stroke('side', CHEEK, { ink: 'red' }), stroke('side', CHEEK.map(([x, y]): P2 => [x, y - 0.2]), { ink: 'thin' }),
  stroke('side', [[9.95, 0.9], [11.8, 0.86], [12.55, 0.84], [13.05, 0.8]], { ink: 'thin' }),
];
const [BROW, CHIN]: [P2[], P2[]] = [[[0, 3.36], [0.6, 3.33], [0.86, 3.16], [1.0, 3.04], [1.24, 2.99]], [[1.28, 1.97], [1.1, 1.97], [0.9, 1.91], [0, 1.87]]];
const mirrored = (half: P2[]): P2[] => half.map(([z, y]): P2 => [-z, y]);
const FACED: Drawn[] = [
  // And from the front.
  dark('front', [...BROW, [1.5, 2.6], ...CHIN, ...mirrored([...CHIN].reverse()), [-1.5, 2.6], ...mirrored([...BROW].reverse())], true),
  stroke('front', [...mirrored([...BROW].reverse()), ...BROW], { one: true }), stroke('front', [...CHIN, ...mirrored([...CHIN].reverse())], { one: true }),
  stroke('front', [[0.93, 1.95], [0.74, 3.22]], { ink: 'thin' }),
  // Where it is going, behind the top of the glass; the wipers, at rest.
  area('front', box(-0.34, 0.34, 3.02, 3.16), 'lit', { one: true, ink: 'thin' }), stroke('front', [[0.1, 1.97], [0.78, 2.12]], { ink: 'thin' }),
  // Lamps as slits, over a dark cheek; and the hatch its coupler is behind.
  hole('front', [[0.56, 1.55], [0.94, 1.69], [1.24, 1.88], [1.24, 1.66], [1.08, 1.45], [0.66, 1.33]]), area('front', [[0.62, 1.52], [0.96, 1.64], [1.04, 1.54], [0.7, 1.4]], 'lit', { ink: 'thin' }), stroke('front', [[1.05, 1.68], [1.18, 1.77]], { ink: 'red' }),
  outline('front', slot(-0.3, 0.3, 0.62, 1.0, 0.1), { one: true, ink: 'thin' }), hole('front', slot(-0.98, -0.5, 0.52, 0.66, 0.05)),
];

/* ── What is under it, on it and between it and the next ───────────────── */

const wheel = (x: number, s: number): Wheel => ({ hub: [x, WHEEL, s * 0.92], r: WHEEL, width: 0.13, axis: 'z', side: s, turns: true, kind: 'rail' });
const bogie = (x: number): Solid[] => [
  ...wheels([-AXLE, AXLE].flatMap((d) => [1, -1].map((s) => wheel(x + d, s)))),
  ...brick(x - 1.7, x + 1.7, 0.34, 0.99, -0.8, 0.8, { tone: 'glass' }),
  // Its frame, outside the wheels, with a box at the end of each axle and the springs in the middle.
  ...block([[x - 1.95, 0.56, 1.24], [x + 1.95, 0.56, 1.24], [x + 1.66, 0.82, 1.24], [x - 1.66, 0.82, 1.24]], { tone: 'end' }, 1.04),
  ...[-AXLE, AXLE].flatMap((d) => block(slab(x + d - 0.2, x + d + 0.2, 0.3, 0.55, 1.22), { tone: 'side' }, 1.04)),
  ...block(slab(x - 0.42, x + 0.42, 0.24, 0.55, 1.26), { tone: 'side', side: [-0.2, 0, 0.2].map((d) => line([[x + d, 0.26, 1.26], [x + d, 0.53, 1.26]], 'thin')) }, 1.04),
];
/** The panels that hang between the bogies, in front of all that is under the floor. */
const skirt = (x0: number, x1: number): Solid[] => {
  const n = Math.max(1, Math.round((x1 - x0) / 1.9));
  const f = (x: number, y: number): P3 => [x, y, lerp(1.46, 1.54, (y - 0.4) / 0.59)];
  return block([[x0, 0.4, 1.46], [x1, 0.4, 1.46], [x1, 0.99, 1.54], [x0, 0.99, 1.54]], { side: [...steps(x0, x1, n).slice(1, n).map((x) => line([f(x, 0.42), f(x, 0.97)], 'thin')), ...(n > 2 ? [0.3, 0.7].flatMap((q) => [0.6, 0.7, 0.8].map((y) => line([f(lerp(x0, x1, q) - 0.4, y), f(lerp(x0, x1, q) + 0.4, y)], 'thin'))) : [])] });
};
/** A long flat box of air conditioning, let into the roof. */
const cooler = (x0: number, x1: number): Solid[] => block([[x0, 3.845, 0.68], [x1, 3.845, 0.68], [x1 - 0.3, 4.06, 0.6], [x0 + 0.3, 4.06, 0.6]], { edge: { 2: [0.25, 0.75].map((q) => line([-0.4, 0, 0.4].map((z): P3 => [lerp(x1 - 0.5, x0 + 0.5, q), 4.061, z]), 'thin')) } });
/** Half of the bellows people walk through from one coach to the next. */
const bellows = (s: 1 | -1): Solid[] => { const [a, b] = s > 0 ? [12.01, 12.44] : [-12.44, -12.01]; return block(slab(a, b, 1.12, 3.42, 1.24), { tone: 'glass', side: [0.33, 0.66].map((q) => line([[lerp(a, b, q), 1.14, 1.24], [lerp(a, b, q), 3.4, 1.24]], 'thin')) }); };
/** The arm that takes the current off the wire: two feet, an elbow, and a bow on top. */
const pantograph = (x: number): Solid[] => {
  const [foot, elbow, top]: [P2, P2, P2] = [[x - 0.7, 4.0], [x + 0.95, 4.72], [x - 0.25, WIRE - 0.06]];
  const p = ([a, b]: P2, z: number): P3 => [a, b, z];
  return [
    ...brick(x - 1.1, x + 0.9, 3.845, 3.93, -0.62, 0.62, { tone: 'end' }),
    ...brick(x - 1.1, x + 1.1, 3.94, WIRE, -0.9, 0.9, { ghost: true, more: ({ pen, v, w, opacity, k }) => {
      if (k < 3) return;
      const go = (pts: P3[]) => trace(v, pts.map(w.pt));
      pen.path([-0.4, 0.4].map((z) => go([p(foot, z), p(elbow, z * 0.4)])).join('') + go([p(elbow, 0), p(top, 0)]) + go([[top[0], top[1] - 0.1, -0.86], [top[0], top[1], -0.6], [top[0], top[1], 0.6], [top[0], top[1] - 0.1, 0.86]]) + go([[top[0] + 0.24, top[1], -0.6], [top[0] + 0.24, top[1], 0.6]]), 'detail', opacity);
      pen.path([-0.5, 0.5].flatMap((z) => [-0.9, 0.7].map((d) => go([[x + d, 3.93, z], [x + d, 4.02, z]]))).join('') + go([[foot[0] + 0.3, 3.98, 0], [elbow[0] - 0.1, elbow[1] - 0.16, 0]]), 'thin', opacity);
    } }),
  ];
};

/* ── Put together ──────────────────────────────────────────────────────── */

const body = (x0: number, x1: number) => shell({ at: [at(x0, RING), at(x1, RING)], ends: ['line', 'line'] });
const under = (x0: number, x1: number): Solid[] => [...bogie(-BOGIE), ...bogie(BOGIE), ...skirt(-5.5, 5.5), ...(x0 < -11 ? skirt(-11.9, -9.72) : []), ...(x1 > 11.9 ? skirt(9.72, 11.9) : [])];
const coach = (arm = false) => () => [...draw(body(-12, 12), COACH), ...under(-12, 12), ...bellows(1), ...bellows(-1), ...(arm ? [...cooler(-10.6, -5.2), ...cooler(5.4, 10.6), ...pantograph(-1.5)] : [...cooler(-10.6, -5.2), ...cooler(-2.7, 2.7), ...cooler(5.2, 10.6)])];
const nose = () => [
  ...draw(shell({ at: FRONT, ends: ['seam', 'seam'] }), [...NOSED, ...FACED]),
  ...draw(shell({ at: TIP, ends: ['seam', 'line'] }), [...NOSED, ...FACED]),
];
const DRIVING = () => [...draw(shell({ at: [at(-12, RING), at(7.2, RING)], ends: ['line', 'seam'] }), DRIVER), ...nose(), ...under(-12, 9), ...bellows(-1), ...cooler(-10.6, -5.2), ...cooler(-2.7, 2.7)];
/** The first and the last, and those between: with an arm up to the wire, and without. */
export const FIRST = model(DRIVING, LONG, TALL);
export const MIDDLE = model(coach(), LONG, TALL);
export const POWER = model(coach(true), LONG, TALL);

/** The same as they are from far off: a body, its glass, its line, and the dark under it. `bare` keeps its outline however small it is. */
const plain = (front: boolean, bare = false): Model => model(() => {
  const marks: Drawn[] = [hole('side', box(-9.6, front ? 4.6 : 9.6, LOW, HIGH), { ink: 'thin' }), stroke('side', [[-12, LINE], [front ? 7.2 : 12, LINE]], { ink: 'red' }), ...(front ? [NOSED[0], NOSED[1], stroke('side', CHEEK, { ink: 'red' }), ...FACED.slice(0, 3)] : [])];
  return [
    ...(front ? [...draw(shell({ at: [at(-12, RING), ...FRONT], ends: ['line', 'seam'] }), marks), ...draw(shell({ at: TIP, ends: ['seam', 'line'] }), marks)] : draw(body(-12, 12), marks)),
    ...block(slab(-11.9, front ? 9.7 : 11.9, 0.36, 0.99, 1.44), { tone: 'glass' }),
    ...block(slab(-10.4, front ? 5 : 10.4, 3.845, 4.05, 0.6)),
  ];
}, LONG, TALL, bare);
const [FIRST_FAR, MIDDLE_FAR] = [plain(true), plain(false)];
/** The first one, on a button. */
export const SMALL = plain(true, true);

/* ── On its way ────────────────────────────────────────────────────────── */

/** The coaches of a train whose first one is at `s`, from its front to its back. The last is the first one over again, the other way round. On a map it is drawn larger than it is: `size` times as long, and `broad` times that across. */
export const rake = (road: Road, s: number, { z = 0, y = RAIL, n = COACHES, rolled = 0, size, broad }: { z?: number; y?: number; n?: number; rolled?: number; size?: number; broad?: number } = {}): { m: Model; far: Model; pose: Pose; s: number }[] =>
  Array.from({ length: n }, (_, i) => {
    const at = s - i * PITCH * (size ?? 1);
    const p: Pose = { ...seat(road, at, z, y), size, broad };
    const last = i === n - 1 && n > 1;
    const pose: Pose = last ? { ...p, heading: (p.heading ?? 0) + 180, pitch: -(p.pitch ?? 0), rolled: -at - rolled } : { ...p, rolled: at + rolled };
    return { m: i === 0 || last ? FIRST : i % 3 === 1 ? POWER : MIDDLE, far: i === 0 || last ? FIRST_FAR : MIDDLE_FAR, pose, s: at };
  });
/** One coach: near enough to look at, or its likeness. */
export function drawCoach(pen: Pen, v: View, { m, far, pose }: { m: Model; far: Model; pose: Pose }, opacity = 1) {
  const p = v.turn([pose.at[0], pose.at[1] + 2, pose.at[2]]);
  // By whichever end of it is nearer.
  const [c, n] = [Math.cos((pose.heading ?? 0) * DEG) * 11, Math.sin((pose.heading ?? 0) * DEG) * 11];
  const near = Math.max(p[2], ...[1, -1].map((e) => v.turn([pose.at[0] + c * e, pose.at[1] + 2, pose.at[2] + n * e])[2]));
  const px = near > v.near ? 1e3 : v.flat([0, 0, near])[2];
  drawModel(pen, v, px < 9 * [1, 1.4, 2][pen.lite] ? far : m, pose, { opacity });
}
/** What it takes the light from, on the ground beside the rails. */
export function shadeOf(pen: Pen, v: View, road: Road, s: number, n = COACHES, alpha = 1, z = 0, y = 0.03) {
  const [a, b] = [s + 12.4, s - (n - 1) * PITCH - 12.4];
  const at = steps(a, b, Math.ceil((a - b) / 12));
  pen.path(face(v, [...at.map((d) => road.side(d, z - 2.7, y)), ...at.reverse().map((d) => road.side(d, z + 2.7, y))]), 'shade', alpha);
}
