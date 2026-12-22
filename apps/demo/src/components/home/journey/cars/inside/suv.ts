/**
 * Inside the SUV: an open beam from door to door between two padded rails, with
 * a bright handle at each end to pull yourself in by; a tray that hangs under
 * the screen with the lever on it; and room for five.
 */

import { across, block, brick, line, patch, rect, type Mark, type Solid } from '../../solid';
import { bow, cushion, DASH_X, display, doors, footOf, knob, lug, NIB, on, overhead, polar, readings, round, seam, sheet, soft, steering, sweep } from '../cabin';
import { DEG, type P2, type P3 } from '../../stage';

const RAIL = DASH_X - 0.05;
const DIALS = DASH_X - 0.012;
/** The car itself, small, for its own dials. */
const SHAPE: P2[] = [[-0.5, 0.02], [-0.5, 0.34], [-0.42, 0.62], [0.02, 0.62], [0.18, 0.4], [0.44, 0.34], [0.5, 0.2], [0.5, 0.02]];

/** One wide panel of glass behind the wheel: how far, how fast, and the car between them. */
const dials: Solid['more'] = (b) => {
  const s = sheet(b, DIALS - 0.001);
  const { page, pace, percent, speed } = readings();
  s.fills([soft(0.242, 0.47, 1.002, 1.112, 0.012)], 'glass');
  s.lines([soft(0.242, 0.47, 1.002, 1.112, 0.012)], 'detail', true);
  for (const [z, share, says, unit, to] of [[0.292, page, percent, '% of page', 1], [0.42, pace, speed, 'km/h', -1]] as const) {
    const a = (t: number) => 90 + to * (130 - 260 * t);
    s.lines([sweep(z, 1.059, 0.041, a(0), a(1), 24)], 'line');
    s.lines(Array.from({ length: 14 }, (_, i) => [polar(z, 1.059, 0.034, a(i / 13)), polar(z, 1.059, 0.038, a(i / 13))]), 'thin');
    if (share > 0.004) s.lines([sweep(z, 1.059, 0.041, a(0), a(share), 20)], 'red');
    s.say(says, [z, 1.051], 0.028);
    s.say(unit, [z, 1.022], 0.0085, 'mono');
  }
  const at = ([x, y]: P2): P2 => [0.356 + x * 0.046, 1.046 + y * 0.036];
  s.lines([SHAPE.map(at)], 'detail', true);
  s.lines([-0.29, 0.29].map((x) => { const [z, y] = at([x, 0.04]); return round(z, y, 0.0052, 10); }), 'red', true);
};

/** The top rail beside the screen, seen from behind: up and over the dials, then level to the door. */
const TOP: P2[] = [[0.2, 1.116], [0.222, 1.136], [0.262, 1.17], [0.45, 1.17], [0.492, 1.136], [0.535, 1.102], [0.66, 1.102]];
const rail = (list: P2[], by: number): P2[] => list.map(([z, y]) => [z, y + by]);
/** The handle at the end of it: from the top rail down past the lower one, and in under it. */
const handle = (side: number): Solid[] => {
  const out: P2[] = [[0.662, 1.14], [0.69, 1.11], [0.69, 0.975], [0.66, 0.875], [0.585, 0.79]];
  const inner: P2[] = [[0.642, 1.118], [0.662, 1.098], [0.662, 0.98], [0.634, 0.89], [0.562, 0.806]];
  const to = (l: P2[]): P2[] => l.map(([z, y]) => [z * side, y]);
  return bow(RAIL - 0.022, RAIL + 0.012, to(inner), to(out), { tone: 'lit' });
};

const GRIP = steering({
  r: 0.19, tube: 0.87, behind: 'levers', tone: 'side',
  // Two broad arms, and below them two that are open in the middle.
  spokes: [
    { pts: [[0.05, 0.034], [0.17, 0.026], [0.17, -0.026], [0.05, -0.034]], tone: 'lit', both: true },
    { pts: [[0.03, -0.045], [0.066, -0.032], [0.122, -0.118], [0.094, -0.14]], tone: 'lit', both: true },
  ],
  pad: [[-0.056, 0.05], [0.056, 0.05], [0.078, 0.03], [0.07, -0.032], [0.04, -0.062], [-0.04, -0.062], [-0.07, -0.032], [-0.078, 0.03]],
  dress: (d) => {
    for (const q of [-1, 1]) {
      const m = (l: P2[]): P2[] => l.map(([z, u]) => [z * q, u]);
      d.fills([m([[0.092, 0.024], [0.148, 0.02], [0.148, -0.02], [0.092, -0.024]]), m([[0.062, -0.062], [0.076, -0.057], [0.104, -0.1], [0.092, -0.11]])], 0.001, 'glass-line');
      d.lines([m([[0.12, 0.02], [0.12, -0.02]]), m([[0.1, 0], [0.112, 0]])], 0.002);
      d.fills([m([[0.13, 0.007], [0.14, 0.006], [0.14, -0.006], [0.13, -0.007]])], 0.002, 'lit');
    }
    d.lines([[[-0.05, 0.043], [0.05, 0.043], [0.068, 0.026], [0.061, -0.029], [0.036, -0.054], [-0.036, -0.054], [-0.061, -0.029], [-0.068, 0.026]]], 0.027, 'thin', true);
    NIB(d, 0.9);
  },
});

/** A broad, square seat: stitched across, its head on two posts. */
const seat = (z: number, x = 0): Solid[] => {
  const X = -1.0 + x;
  const box = lug(X, -0.87 + x, [[z - 0.21, 0.76], [z + 0.21, 0.76], [z + 0.222, 1.05], [z + 0.19, 1.3], [z + 0.165, 1.33], [z - 0.165, 1.33], [z - 0.19, 1.3], [z - 0.222, 1.05]], { hard: true, marks: [
    patch(on(X, [[z - 0.165, 0.8], [z + 0.165, 0.8], [z + 0.18, 1.0], [z - 0.18, 1.0]]), 'end'),
    line(on(X, [[z - 0.17, 1.04], [z - 0.15, 1.27], [z + 0.15, 1.27], [z + 0.17, 1.04]])),
    line(on(X, [[z - 0.05, 1.235], [z + 0.05, 1.235]])),
  ] });
  return [
    ...box,
    ...[-0.05, 0.05].flatMap((q) => brick(-0.955 + x, -0.935 + x, 1.332, 1.4, z + q - 0.008, z + q + 0.008)),
    ...lug(-0.99 + x, -0.9 + x, soft(z - 0.125, z + 0.125, 1.4, 1.54, 0.022), { hard: true, marks: [line(on(-0.99 + x, soft(z - 0.105, z + 0.105, 1.418, 1.522, 0.014)), 'thin', true)] }),
  ];
};
/** Behind them, for three: low enough to look over. */
const bench = (): Solid[] => [
  ...lug(-1.52, -1.42, [[-0.6, 0.66], [0.6, 0.66], [0.62, 1.08], [0.59, 1.16], [-0.59, 1.16], [-0.62, 1.08]], { hard: true, marks: [-0.2, 0.2].map((z) => line(on(-1.52, [[z, 0.7], [z, 1.15]]))) }),
  ...[-0.4, 0.4].flatMap((z) => [...brick(-1.49, -1.47, 1.162, 1.2, z - 0.03, z + 0.03), ...lug(-1.51, -1.44, soft(z - 0.115, z + 0.115, 1.2, 1.31, 0.02), { hard: true })]),
];

export const suvCabin = (shape: number, lid: number): Solid[] => {
  const foot = footOf(shape);
  // The tray hangs under the lower rail, or on a tall screen under that.
  const tray = Math.min(0.925, foot - 0.008);
  const deck = across([0.215, 1.165, 0], [0.5, 1.19, 0]);
  const slope = across([RAIL + 0.055, 1.128, 0], [0.215, 1.165, 0]);
  const grille = (z0: number, z1: number): Mark[] => [patch(rect(slope, 0.18, 0.86, z0, z1), 'glass'), ...[0.36, 0.52, 0.68].map((u) => line([slope(u, z0 + 0.004), slope(u, z1 - 0.004)]))];
  return [
    ...doors(), ...overhead(lid, { visors: true, nib: true, wide: 0.14 }),
    // Glass in the roof, and a small box of lamps over the mirror.
    ...brick(-0.8, -0.22, lid + 0.012, lid + 0.02, -0.46, 0.46, { tone: 'glass', edge: { 0: [line([[-0.77, lid + 0.0115, -0.43], [-0.25, lid + 0.0115, -0.43], [-0.25, lid + 0.0115, 0.43], [-0.77, lid + 0.0115, 0.43]], 'thin', true), line([[-0.5, lid + 0.0115, -0.43], [-0.5, lid + 0.0115, 0.43]], 'thin')] } }),
    ...lug(-0.03, 0.085, soft(-0.135, 0.135, lid - 0.045, lid - 0.002, 0.014), { hard: true, tone: 'top', marks: [-0.085, 0.085].map((z) => patch(on(-0.031, soft(z - 0.032, z + 0.032, lid - 0.035, lid - 0.013, 0.006)), 'lit')) }),
    // The top of the dash with a net over its middle, and the vents where it slopes to the rail.
    ...block([[DASH_X + 0.005, 1.09, 0.69], [0.5, 1.09, 0.69], [0.5, 1.19, 0.69], [0.215, 1.165, 0.69], [RAIL + 0.055, 1.128, 0.69]], { edge: {
      2: [line(rect(deck, 0.12, 0.8, -0.16, 0.16), 'line', true), ...[0.28, 0.44, 0.6].map((u) => line([deck(u, -0.15), deck(u, 0.15)], 'thin')), line([deck(0.0, -0.2), deck(1, -0.2)]), line([deck(0.0, 0.2), deck(1, 0.2)])],
      3: [...grille(-0.34, -0.205), ...grille(-0.63, -0.52), ...grille(0.55, 0.63)],
    } }),
    // The rail along it, up and over the dials, sewn on its top edge.
    ...bow(RAIL, DASH_X + 0.004, TOP, rail(TOP, 0.036), { marks: (i) => (i === 2 ? seam([RAIL - 1e-3, 1.198, 0.265], [RAIL - 1e-3, 1.198, 0.447], 10) : []) }),
    ...lug(RAIL, DASH_X + 0.004, [[-0.66, 1.102], [-0.2, 1.102], [-0.2, 1.138], [-0.66, 1.138]], { hard: true, marks: seam([RAIL - 1e-3, 1.13, -0.65], [RAIL - 1e-3, 1.13, -0.205], 26) }),
    // Set back between the two, the beam itself: a bare plate held by bolts, and the dials in the dark.
    ...brick(DASH_X, 0.5, 0.985, 1.09, -0.69, 0.69, { edge: { 3: [
      patch(on(DASH_X - 1e-3, soft(-0.615, -0.205, 0.996, 1.082, 0.01)), 'top'), ...[-0.6, -0.22].flatMap((z) => [1.01, 1.068].map((y) => patch(on(DASH_X - 2e-3, round(z, y, 0.0055, 8)), 'glass'))),
      patch(on(DASH_X - 1e-3, soft(0.548, 0.64, 1.0, 1.08, 0.01)), 'top'),
    ] } }),
    ...lug(DIALS, DASH_X + 0.003, [[0.218, 0.992], [0.5, 0.992], [0.515, 1.098], [0.49, 1.134], [0.45, 1.168], [0.262, 1.168], [0.222, 1.134], [0.2, 1.098]], { tone: 'end', hard: true, more: dials }),
    ...[-1, 1].flatMap((s) => lug(RAIL + 0.004, DASH_X + 0.02, [[0.2 * s, 0.93], [0.646 * s, 0.93], [0.66 * s, 0.944], [0.66 * s, 0.971], [0.646 * s, 0.985], [0.2 * s, 0.985]], { hard: true, marks: seam([RAIL + 0.003, 0.971, 0.205 * s], [RAIL + 0.003, 0.971, 0.645 * s], 25) })),
    ...(foot > 0.94 ? lug(RAIL + 0.004, DASH_X + 0.02, [[-0.2, 0.93], [0.2, 0.93], [0.2, Math.min(0.985, foot - 0.002)], [-0.2, Math.min(0.985, foot - 0.002)]], { hard: true, seam: [1, 3] }) : []),
    ...handle(1), ...handle(-1),
    ...brick(DASH_X + 0.05, 0.5, 0.76, 0.985, -0.69, 0.69, { tone: 'end', edge: { 3: [line(on(DASH_X + 0.049, soft(-0.6, -0.23, 0.78, 0.915, 0.014)), 'line', true), patch(on(DASH_X + 0.049, soft(-0.445, -0.375, 0.872, 0.896, 0.006)), 'glass')] } }),
    ...display(shape),
    // The tray: two dials with bright rims, the lever, and a button at either end, on a bright keel.
    ...(shape < 1 ? [] : [
      ...lug(DASH_X - 0.07, DASH_X + 0.045, [[-0.19, tray], [-0.19, tray - 0.07], [-0.14, tray - 0.132], [0.14, tray - 0.132], [0.19, tray - 0.07], [0.19, tray]], { hard: true, tone: 'end', marks: [
        patch(on(DASH_X - 0.071, [[-0.19, tray - 0.07], [-0.14, tray - 0.132], [0.14, tray - 0.132], [0.19, tray - 0.07], [0.172, tray - 0.068], [0.13, tray - 0.117], [-0.13, tray - 0.117], [-0.172, tray - 0.068]]), 'lit'),
        patch(on(DASH_X - 0.071, soft(-0.122, 0.122, tray - 0.1, tray - 0.01, 0.008)), 'glass'),
        ...[-0.155, 0.155].map((z) => patch(on(DASH_X - 0.071, round(z, tray - 0.03, 0.0125, 12)), z > 0 ? 'top' : 'glass', z > 0 ? 'red' : 'line')),
        ...[tray - 0.034, tray - 0.055, tray - 0.076].map((y) => line(on(DASH_X - 0.071, [[0.036, y], [0.046, y]]), 'thin')),
      ] }),
      ...knob(DASH_X - 0.071, tray - 0.055, -0.08, 0.031, -50, 'line', true, 0.02), ...knob(DASH_X - 0.071, tray - 0.055, -0.005, 0.031, 35, 'red', true, 0.02),
      ...lug(DASH_X - 0.105, DASH_X - 0.071, soft(0.062, 0.105, tray - 0.092, tray + 0.022, 0.012), { tone: 'top', marks: [line(on(DASH_X - 0.105, [[0.075, tray + 0.006], [0.092, tray + 0.006]]), 'red'), ...[0.012, 0.026, 0.04].map((d) => line(on(DASH_X - 0.105, [[0.078, tray - d], [0.089, tray - d]]), 'thin'))] }),
    ]),
    ...GRIP,
    ...seat(-0.36), ...seat(0.36), ...cushion(-0.36), ...cushion(0.36), ...bench(),
    // Between the seats: a tray with two cups' room, and a box to lean on.
    ...brick(-0.9, DASH_X + 0.05, 0.58, 0.7, -0.115, 0.115, { edge: { 2: [patch([[-0.36, 0.701, -0.085], [0.06, 0.701, -0.085], [0.06, 0.701, 0.085], [-0.36, 0.701, 0.085]], 'end'), ...[-0.1, -0.24].map((x) => patch(Array.from({ length: 16 }, (_, i): P3 => [x + 0.045 * Math.cos(i * 22.5 * DEG), 0.702, 0.045 * Math.sin(i * 22.5 * DEG)]).reverse(), 'glass'))] } }),
    ...block([[-0.9, 0.7, 0.115], [-0.44, 0.7, 0.115], [-0.42, 0.82, 0.11], [-0.9, 0.83, 0.11]], { edge: { 2: [...seam([-0.44, 0.8215, 0.09], [-0.88, 0.8315, 0.09], 14), ...seam([-0.44, 0.8215, -0.09], [-0.88, 0.8315, -0.09], 14)] } }),
  ];
};
