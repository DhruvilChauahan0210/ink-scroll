/**
 * Inside the supercar: one line that rises at the driver's door, goes over the
 * dials and comes down beside the knee, so that the wheel, cut flat at the
 * bottom, has a place of its own; and a lever that clicks through a gate.
 */

import { block, brick, line, patch, type Mark, type Solid } from '../../solid';
import { DEG, type P2, type P3 } from '../../stage';
import { bar, bow, cushion, DASH_X, dial, display, doors, footOf, knob, lug, NIB, on, overhead, pipe, polar, readings, round, seam, sheet, soft, steering, sweep, vanes } from '../cabin';

const FACE = DASH_X - 0.045;

/** Two round dials in drops of bright metal, a small one in the tip of each, and two more between them. */
const PODS: [z: number, to: number][] = [[0.292, -1], [0.42, 1]];
const Y = 1.072;
const drop = (z: number, to: number, r: number): P2[] => [...sweep(z, Y, r, to > 0 ? 62 : 118, to > 0 ? 298 : -118, 18), [z + to * (r * 1.42), Y - r * 0.44], [z + to * (r * 1.5), Y - r * 0.12], [z + to * (r * 1.32), Y + r * 0.22]];
const dials: Solid['more'] = (b) => {
  const s = sheet(b, FACE - 0.001);
  const { page, pace, percent, speed } = readings();
  s.fills(PODS.map(([z, to]) => drop(z, to, 0.0635)), 'glass');
  s.lines(PODS.map(([z, to]) => drop(z, to, 0.0635)), 'line', true);
  dial(s, PODS[0][0], Y, 0.058, page, { full: 100, says: percent, unit: '% of page', ring: true });
  dial(s, PODS[1][0], Y, 0.058, pace, { full: 240, says: speed, unit: 'km/h', ring: true });
  const little = (z: number, y: number, r: number, a: number) => {
    s.fills([round(z, y, r, 12)], 'glass');
    s.lines([round(z, y, r, 12)], 'detail', true);
    s.lines([200, 160, 120, 80, 40, 0, -20].map((t) => [polar(z, y, r * 0.7, t), polar(z, y, r * 0.92, t)]), 'thin');
    s.lines([[[z, y], polar(z, y, r * 0.75, a)]], 'red');
  };
  PODS.forEach(([z, to], i) => little(z + to * 0.077, Y - 0.012, 0.0125, i ? 130 : 60));
  little(0.34, Y + 0.063, 0.0125, 110);
  little(0.372, Y + 0.063, 0.0125, 40);
};

/** The line round the driver, from the sill of the door to the console, and the leather under it. */
const ARC: P2[] = [[0.592, 0.79], [0.604, 0.9], [0.604, 1.02], [0.588, 1.11], [0.548, 1.18], [0.488, 1.225], [0.41, 1.246], [0.33, 1.243], [0.268, 1.218], [0.229, 1.168], [0.214, 1.09], [0.214, 1.0], [0.226, 0.9], [0.25, 0.79]];
const widen = (l: P2[], by: number): P2[] => l.map(([z, y], i) => {
  const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
  const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [z + ((b[1] - a[1]) / m) * by, y - ((b[0] - a[0]) / m) * by];
});

const GRIP = steering({
  r: 0.188, tube: 0.845, flat: 0.78, behind: 'levers', tone: 'side',
  spokes: [
    { pts: [[0.05, 0.026], [0.164, 0.03], [0.166, -0.016], [0.05, -0.028]], tone: 'lit', both: true },
    { pts: [[-0.036, -0.05], [0.036, -0.05], [0.05, -0.136], [-0.05, -0.136]], tone: 'lit' },
  ],
  pad: sweep(0, 0, 0.07, 0, 345, 23),
  dress: (d) => {
    for (const q of [-1, 1]) {
      const m = (l: P2[]): P2[] => l.map(([z, u]) => [z * q, u]);
      d.fills([m([[0.088, 0.02], [0.15, 0.022], [0.151, -0.01], [0.088, -0.015]])], 0.001, 'end-line');
      d.fills([m([[0.106, 0.012], [0.12, 0.012], [0.12, -0.006], [0.106, -0.006]])], 0.002, 'lit');
      d.lines([m([[0.13, 0.02], [0.13, -0.011]])], 0.002);
    }
    d.fills([[[-0.02, -0.078], [0.02, -0.078], [0.028, -0.122], [-0.028, -0.122]]], 0.001, 'end-line');
    d.lines([sweep(0, 0, 0.045, 0, 360, 24)], 0.027);
    d.lines([sweep(0, 0, 0.041, 0, 360, 24)], 0.027, 'thin');
    NIB(d, 0.8);
  },
});

/** A seat in one piece, head and all, with an opening under the head. */
const seat = (z: number): Solid[] => {
  const half: P2[] = [[0.195, 0.74], [0.222, 0.96], [0.226, 1.1], [0.196, 1.22], [0.13, 1.31], [0.112, 1.42], [0.105, 1.47], [0.07, 1.5]];
  const shape = [...half, ...half.map(([a, b]): P2 => [-a, b]).reverse()].map(([a, b]): P2 => [z + a, b]).reverse();
  const X = -1.0;
  return [
    ...lug(X, -0.89, shape, { marks: [
      patch(on(X, [[z - 0.062, 1.335], [z + 0.062, 1.335], [z + 0.075, 1.3], [z + 0.05, 1.285], [z - 0.05, 1.285], [z - 0.075, 1.3]]), 'glass'),
      line(on(X, [[z - 0.15, 0.76], [z - 0.17, 0.98], [z - 0.165, 1.1], [z - 0.125, 1.2], [z, 1.235], [z + 0.125, 1.2], [z + 0.165, 1.1], [z + 0.17, 0.98], [z + 0.15, 0.76]])),
      patch(on(X, soft(z - 0.12, z + 0.12, 0.79, 0.94, 0.02)), 'end'),
      ...seam([X, 1.445, z - 0.09], [X, 1.445, z + 0.09], 8),
    ] }),
    ...cushion(z, 0.205),
  ];
};

export const superCabin = (shape: number, lid: number): Solid[] => {
  const foot = footOf(shape);
  const low = Math.min(0.945, foot - 0.02);
  const S = DASH_X - 0.012;
  /** The frame round all that is in the middle: over the vents, round them, and in under the screen. */
  const frame = (d: number): P2[] => [[0.205 - d, 1.252 - d], [-0.17, 1.252 - d], [-0.262 + d * 0.4, 1.226 - d], [-0.325 + d, 1.165 - d * 0.5], [-0.35 + d, 1.08], [-0.34 + d, 1.0], [-0.3 + d * 0.8, low + 0.025 + d * 0.5], [-0.235, low + d], [0.205 - d, low + d]];
  // What a vent has to fit in: right of the frame's own line.
  const left = (y: number) => { const f = frame(0.03).slice(2, 7); const i = Math.max(1, f.findIndex((p) => p[1] <= y)); const [a, b] = [f[i - 1], f[i]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1); };
  const [v0, v1] = [Math.max(1.02, low + 0.06), 1.19];
  const vent: P2[] = [[-0.212, v1], ...[1.19, 1.15, 1.1, 1.05, v0].map((y): P2 => [left(Math.min(y, 1.195)), y]), [-0.212, v0]];
  const gate = (x: number, z: number): P3 => [x, 0.7715, z];
  return [
    ...doors(), ...overhead(lid),
    // The dash: one long curve to the far door, a vent let into its end, a bright line under it.
    ...block([[DASH_X + 0.012, 0.985, 0.69], [0.5, 0.985, 0.69], [0.5, 1.21, 0.69], [0.33, 1.205, 0.69], [0.245, 1.18, 0.69], [0.198, 1.125, 0.69], [DASH_X + 0.012, 1.05, 0.69]], { smooth: [3, 4, 5, 6], edge: { 6: [
      line(on(DASH_X + 0.011, [[-0.69, 1.0], [-0.33, 1.0]])), ...vanes(DASH_X + 0.011, soft(-0.665, -0.555, 1.006, 1.046, 0.008), 1.006, 1.046, 2, () => [-0.66, -0.56]),
    ] } }),
    ...block([[DASH_X + 0.055, 0.77, 0.69], [0.5, 0.77, 0.69], [0.5, 0.985, 0.69], [DASH_X + 0.016, 0.985, 0.69]], { tone: 'end', edge: { 3: [line([[DASH_X + 0.053, 0.79, -0.64], [DASH_X + 0.053, 0.79, -0.24]]), line([[DASH_X + 0.022, 0.955, -0.66], [DASH_X + 0.022, 0.955, -0.36]], 'thin')] } }),
    // In the middle: the frame, its vents beside the screen.
    ...lug(S, DASH_X + 0.012, frame(0).reverse(), { tone: 'lit', marks: [patch(on(S, frame(0.011)), 'end'), ...vanes(S, vent, v0, v1, 6, (y) => [left(Math.min(y, 1.195)), -0.212]), line(on(S, [[-0.255, v0 + 0.01], [-0.255, v1 - 0.012]]))] }),
    ...display(shape, S - 0.001),
    // Round the driver.
    // Round the driver: one hood, well clear of the wheel, stitched along the top.
    ...bow(DASH_X - 0.1, DASH_X + 0.004, ARC, widen(ARC, -0.022), { tone: 'top', wall: 'side', marks: (i) => { if (i < 3 || i > 8) return []; const p = (t: number): P3 => { const l = widen(ARC, -0.012); const [a, b] = [l[i], l[i + 1]]; return [DASH_X - 0.101, a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t]; }; return seam(p(0.08), p(0.92), 6); } }),
    ...lug(FACE, DASH_X + 0.002, [[0.236, 0.968], [0.576, 0.968], [0.584, 1.02], [0.582, 1.09], [0.552, 1.16], [0.49, 1.204], [0.41, 1.222], [0.332, 1.219], [0.28, 1.198], [0.246, 1.158], [0.234, 1.09], [0.232, 1.0]], { tone: 'end', hard: true, more: dials }),
    ...brick(DASH_X - 0.02, DASH_X + 0.012, 0.79, 0.968, 0.262, 0.584, { edge: { 3: [line(on(DASH_X - 0.021, [[0.28, 0.83], [0.57, 0.83]]))] } }),
    ...knob(DASH_X - 0.021, 0.915, 0.545, 0.026, 0, 'red', true, 0.018),
    // Outside of it, a tall vent by the door.
    ...lug(DASH_X - 0.03, DASH_X + 0.011, soft(0.622, 0.69, 0.92, 1.13, 0.012), { marks: vanes(DASH_X - 0.03, soft(0.631, 0.682, 0.932, 1.118, 0.008), 0.932, 1.118, 8, () => [0.633, 0.68]) }),
    // Three knobs for warm and cold, and keys under them.
    ...(shape < 1 ? [] : [
      ...lug(DASH_X - 0.022, DASH_X + 0.03, soft(-0.16, 0.16, 0.775, low - 0.008, 0.016), { hard: true, tone: 'end', marks: [-0.125, -0.075, -0.025, 0.025, 0.075, 0.125].map((z, i): Mark => patch(on(DASH_X - 0.023, soft(z - 0.021, z + 0.021, low - 0.118, low - 0.097, 0.004)), 'side', i === 1 ? 'red' : 'line')) }),
      ...[-0.1, 0, 0.1].flatMap((z, i) => knob(DASH_X - 0.022, low - 0.054, z, 0.034, [-40, 0, 55][i], i === 1 ? 'red' : 'line', true)),
    ]),
    ...GRIP,
    ...seat(-0.36), ...seat(0.36),
    // The console: a gate of bright metal with its slots, the lever, the brake beside it.
    ...brick(-0.95, DASH_X + 0.055, 0.58, 0.77, -0.125, 0.125, { edge: { 2: [
      patch(Array.from({ length: 24 }, (_, i) => gate(-0.17 + 0.108 * Math.cos(i * 15 * DEG), 0.108 * Math.sin(i * 15 * DEG))).reverse(), 'glass'),
      patch(Array.from({ length: 24 }, (_, i) => gate(-0.17 + 0.09 * Math.cos(i * 15 * DEG), 0.09 * Math.sin(i * 15 * DEG))).reverse(), 'lit'),
      ...[-0.045, 0, 0.045].map((z) => line([gate(-0.115, z), gate(-0.225, z)])), line([gate(-0.17, -0.045), gate(-0.17, 0.045)]),
    ] } }),
    ...bar([-0.17, 0.772, 0], [-0.188, 0.87, 0], 0.009, 'lit'), ...bar([-0.187, 0.866, 0], [-0.198, 0.935, 0], 0.021, 'lit'), ...bar([-0.198, 0.935, 0], [-0.2, 0.948, 0], 0.019, 'end', 'red'),
    ...pipe([[-0.7, 0.79, -0.06], [-0.44, 0.835, -0.06]], 0.019, 'side'), ...bar([-0.44, 0.835, -0.06], [-0.42, 0.8385, -0.06], 0.014, 'lit'),
    ...block([[-0.95, 0.77, 0.115], [-0.72, 0.77, 0.115], [-0.75, 0.83, 0.105], [-0.95, 0.84, 0.105]]),
  ];
};
