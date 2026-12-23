/**
 * The race coupe, traced from a drawing with three views: a two-door on a wide
 * track, with arches bolted over its wheels, its exhausts out of the sill and a
 * wing on its boot. It has no badge. Metres from the middle between its axles,
 * facing +x.
 */

import { across, block, brick, glazed, line, model, type Solid } from '../solid';
import type { P2 } from '../stage';
import { sink } from './cabin';
import { coupeCabin } from './inside/coupe';
import type { Ride } from './ride';
import { arc, arch, area, box, cutOut, draw, hole, outline, pair, pane, rolling, round, roundel, shell, small, stroke, tub, well, type Drawn, type Shell, type Station } from './shell';

const [R, SILL] = [0.325, 0.2];
const AXLES = [1.365, -1.365];
const LOW = 0.34;

/* ── Its sections, from the tail to the nose ───────────────────────────── */

const [TAIL, REAR, DOORS, FRONT]: Station[][] = [
  [
    [-2.27, [0.58, 0.67], [0.72, 0.675], [0.85, 0.655], [0.945, 0.58]],
    [-2.16, [0.58, 0.765], [0.7, 0.77], [0.835, 0.745], [0.957, 0.665]],
    [-1.8, [0.58, 0.85], [0.68, 0.85], [0.79, 0.835], [0.965, 0.74]],
  ],
  [
    [-1.8, [SILL, 0.845], [0.5, 0.865], [0.79, 0.835], [0.965, 0.74]],
    [-1.08, [SILL, 0.85], [0.5, 0.87], [0.785, 0.85], [0.932, 0.785]],
  ],
  [
    [-1.08, [SILL, 0.85], [0.5, 0.87], [0.785, 0.85], [0.932, 0.785]],
    [-0.3, [SILL, 0.85], [0.5, 0.87], [0.78, 0.85], [0.905, 0.79]],
    [0.62, [SILL, 0.85], [0.5, 0.87], [0.775, 0.85], [0.888, 0.785]],
  ],
  [
    [0.62, [SILL, 0.85], [0.5, 0.87], [0.775, 0.85], [0.888, 0.785]],
    [0.98, [SILL, 0.85], [0.5, 0.87], [0.77, 0.845], [0.868, 0.76]],
    [1.42, [SILL, 0.85], [0.5, 0.865], [0.745, 0.825], [0.805, 0.7]],
    [1.78, [SILL, 0.84], [0.5, 0.85], [0.7, 0.79], [0.755, 0.63]],
  ],
];
const NOSE: Station[] = [
  [1.78, [0.47, 0.8], [0.56, 0.8], [0.69, 0.785], [0.755, 0.63]],
  [1.9, [0.47, 0.62], [0.56, 0.62], [0.67, 0.605], [0.725, 0.5]],
  [2.03, [0.47, 0.36], [0.56, 0.36], [0.645, 0.35], [0.685, 0.3]],
  [2.075, [0.47, 0.27], [0.56, 0.27], [0.62, 0.265], [0.645, 0.24]],
];
const BUMPER: Station[] = [
  [1.78, [0.16, 0.91], [0.3, 0.93], [0.4, 0.93], [0.47, 0.925]],
  [1.92, [0.16, 0.79], [0.3, 0.82], [0.4, 0.82], [0.47, 0.81]],
  [2.06, [0.16, 0.6], [0.3, 0.63], [0.4, 0.63], [0.47, 0.62]],
  [2.16, [0.17, 0.4], [0.3, 0.42], [0.4, 0.42], [0.465, 0.41]],
  [2.2, [0.18, 0.26], [0.3, 0.28], [0.4, 0.28], [0.46, 0.27]],
];
const SKIRT: Station[] = [
  [-2.36, [0.3, 0.56], [0.41, 0.63], [0.52, 0.63], [0.57, 0.6]],
  [-2.29, [0.24, 0.72], [0.41, 0.79], [0.52, 0.79], [0.575, 0.77]],
  [-2.1, [0.2, 0.8], [0.41, 0.85], [0.52, 0.85], [0.58, 0.84]],
  [-1.8, [0.2, 0.84], [0.4, 0.865], [0.52, 0.865], [0.58, 0.85]],
];
const LIP: Station[] = BUMPER.map(([x, , [, z]]) => [x + 0.02, [0.105, z + 0.012], [0.15, z + 0.02]]);
const HOUSE: Station[] = [
  [-1.87, [0.966, 0.42], [0.968, 0.38], [0.97, 0.3]],
  [-1.74, [0.962, 0.71], [0.99, 0.66], [1.01, 0.55]],
  [-1.5, [0.95, 0.755], [1.05, 0.67], [1.1, 0.55]],
  [-1.16, [0.935, 0.78], [1.165, 0.59], [1.24, 0.47]],
  [-0.9, [0.925, 0.785], [1.225, 0.57], [1.295, 0.43]],
  [-0.4, [0.908, 0.79], [1.25, 0.565], [1.32, 0.42]],
  [0.13, [0.896, 0.79], [1.2, 0.6], [1.262, 0.49]],
  [0.45, [0.891, 0.785], [1.055, 0.675], [1.112, 0.53]],
  [0.74, [0.884, 0.75], [0.935, 0.68], [0.975, 0.5]],
  [0.9, [0.874, 0.52], [0.888, 0.46], [0.903, 0.32]],
  [0.985, [0.868, 0.16], [0.869, 0.13], [0.87, 0.08]],
];

/* ── What is on it ─────────────────────────────────────────────────────── */

const SCREEN = hole('front', [[-0.5, 1.235], [0.5, 1.235], [0.6, 1.1], [0.71, 0.92], [0.7, 0.9], [0.4, 0.89], [-0.4, 0.89], [-0.7, 0.9], [-0.71, 0.92], [-0.6, 1.1]], { one: true });
const BACK = hole('back', [[-0.49, 1.215], [0.49, 1.215], [0.57, 1.13], [0.65, 1.01], [0.62, 0.995], [0.3, 0.985], [-0.3, 0.985], [-0.62, 0.995], [-0.65, 1.01], [-0.57, 1.13]], { one: true });
const WINDOWS = [
  hole('side', [[-0.6, 0.945], [0.46, 0.93], [0.36, 1.0], [0.12, 1.135], [-0.05, 1.185], [-0.22, 1.21], [-0.62, 1.215]]),
  hole('side', [[-1.25, 0.955], [-0.7, 0.947], [-0.7, 1.205], [-0.94, 1.17], [-1.14, 1.09], [-1.29, 1.0]]),
];
const BODY: Drawn[] = [
  ...AXLES.map((x) => well(x, R, 0.41, SILL)),
  // Its door, the two lines along it, a handle, and the step in the front wing.
  stroke('side', [[0.7, 0.84], [0.735, 0.72], [0.735, 0.45], [0.7, 0.25]]), stroke('side', [[-0.6, 0.93], [-0.575, 0.78], [-0.575, 0.6], [-0.53, 0.42], [-0.45, 0.25]]), stroke('side', [[-0.45, 0.25], [0.7, 0.25]]),
  stroke('side', [[-0.83, 0.52], [0.75, 0.49]]), stroke('side', [[-0.86, 0.485], [0.75, 0.455]], { ink: 'thin' }), stroke('side', [[-2.05, 0.79], [1.0, 0.78], [1.7, 0.7]], { ink: 'thin' }),
  area('side', box(-0.48, -0.31, 0.745, 0.78), 'top', { ink: 'thin' }),
  outline('side', round(-1.62, 0.87, 0.045, 0.04, 12), { ink: 'thin' }),
];
const BONNET: Drawn[] = [
  stroke('top', [[0.98, 0.64], [1.4, 0.56], [1.78, 0.42], [2.03, 0.3]]),
  hole('top', [[1.42, 0.5], [1.44, 0.31], [1.7, 0.29], [1.7, 0.4], [1.6, 0.46]]), stroke('top', [[1.52, 0.47], [1.54, 0.31]]), stroke('top', [[1.61, 0.44], [1.62, 0.3]]),
  hole('top', [[1.05, 0.29], [1.05, -0.29], [1.11, -0.28], [1.13, -0.2], [1.13, 0.2], [1.11, 0.28]], { one: true }),
];
/** Two openings side by side, bars in each, and four round lamps. */
const FACE: Drawn[] = [
  hole('front', [[0.03, 0.495], [0.22, 0.495], [0.255, 0.53], [0.255, 0.6], [0.225, 0.632], [0.03, 0.632], [0.018, 0.61], [0.018, 0.51]]),
  ...[0.075, 0.125, 0.175].map((z) => stroke('front', [[z, 0.5], [z, 0.628]], { ink: 'thin' })),
  area('front', [[0.35, 0.5], [0.72, 0.51], [0.76, 0.58], [0.72, 0.655], [0.38, 0.65]], 'glass'),
  ...[0.445, 0.585].flatMap((z) => [area('front', round(z, 0.577, 0.058, 0.062, 16), 'lit'), outline('front', round(z, 0.577, 0.034, 0.036, 12), { ink: 'thin' })]),
  stroke('front', [[0.66, 0.51], [0.66, 0.653]], { ink: 'thin' }),
];
const MOUTH: Drawn[] = [
  hole('front', [[0.39, 0.385], [0.39, 0.36], [0.33, 0.265], [-0.33, 0.265], [-0.39, 0.36], [-0.39, 0.385]], { one: true }), stroke('front', [[-0.375, 0.325], [0.375, 0.325]], { one: true, ink: 'thin' }),
  ...[-0.2, 0, 0.2].map((z) => stroke('front', [[z, 0.27], [z, 0.383]], { one: true, ink: 'thin' })),
  hole('front', [[0.45, 0.345], [0.7, 0.345], [0.7, 0.262], [0.47, 0.262]]),
  stroke('front', [[-0.95, 0.4], [0.95, 0.4]], { one: true }),
];
const STERN: Drawn[] = [
  // The boot's lid, the plate in it, and lamps that go round the corner.
  stroke('back', [[0.55, 0.95], [0.5, 0.8], [0.41, 0.61]]),
  outline('back', [[0.32, 0.62], [0.32, 0.8], [-0.32, 0.8], [-0.32, 0.62]], { one: true }), area('back', box(-0.24, 0.24, 0.645, 0.755), 'lit', { one: true }),
  outline('back', [[0.47, 0.8], [0.455, 0.645], [0.78, 0.645], [0.78, 0.7], [0.72, 0.8], [0.66, 0.845], [0.56, 0.845]], { ink: 'red' }),
  stroke('back', [[0.5, 0.735], [0.75, 0.735]], { ink: 'red' }), outline('back', [[0.375, 0.79], [0.37, 0.655], [0.43, 0.655], [0.445, 0.79]], { ink: 'red' }),
  outline('side', [[-2.24, 0.645], [-2.04, 0.645], [-2.07, 0.72], [-2.17, 0.835], [-2.24, 0.845]], { ink: 'red' }),
];
const LID: Drawn[] = [stroke('top', [[-1.88, 0.6], [-2.24, 0.52]], { ink: 'thin' })];
const HEEL: Drawn[] = [
  stroke('back', [[-0.9, 0.43], [0.9, 0.43]], { one: true }), stroke('back', [[-0.9, 0.51], [0.9, 0.51]], { one: true, ink: 'thin' }),
  hole('back', [[0.4, 0.275], [0.66, 0.275], [0.62, 0.35], [0.41, 0.35]]),
];

/* ── Put together ──────────────────────────────────────────────────────── */

const wing = across([-2.455, 1.21, 0], [-2.155, 1.24, 0]);
const over = (q: number, from: number, to: number, x: number, n = 7): P2[] => arc(x, R, q, from, to, n);
/** Whatever is bolted on. */
const PARTS = (): Solid[] => [
  ...draw(shell({ at: SKIRT, lines: [0, 3], ends: ['line', 'seam'] }), HEEL),
  ...brick(-2.3, -1.8, 0.1, 0.2, -0.62, 0.62, { tone: 'glass' }),
  ...draw(shell({ at: BUMPER, lines: [0, 3], ends: ['seam', 'line'] }), MOUTH),
  ...shell({ at: LIP, lines: [0, 1], ends: ['line', 'line'] }),
  ...draw(shell({ at: NOSE, lines: [0], ends: ['seam', 'line'] }), [...FACE, ...BONNET]),
  ...arch(over(0.41, 21, 198, AXLES[0]), over(0.5, 17, 200, AXLES[0]).map(([x, y], i): P2 => [x - (i > 4 ? (i - 4) * 0.03 : 0), Math.min(y, 0.77)]), 0.871, 0.94),
  ...arch(over(0.41, -18, 192, AXLES[1], 8), over(0.51, -14, 188, AXLES[1], 8), 0.871, 0.94),
  // The sill between the wheels, with two pipes out of it on each side.
  ...block([[-0.84, 0.09, 0.935], [0.8, 0.09, 0.935], [0.8, 0.25, 0.915], [-0.84, 0.25, 0.915]], { side: [-0.4, -0.28].flatMap((x) => [glazed(round(x, 0.17, 0.052, 0.052, 14).map(([a, b]) => [a, b, 0.928])), line(round(x, 0.17, 0.036, 0.036, 12).map(([a, b]) => [a, b, 0.928]), 'thin', true)]) }, 0.856),
  ...block([[0.62, 0.25, 0.9], [0.8, 0.25, 0.93], [0.8, 0.36, 0.92]], {}, 0.862),
  // Mirrors; the wing on its two blades; a scoop on the roof and the wire behind it.
  ...block([[0.35, 0.93, 0.955], [0.45, 0.93, 0.965], [0.53, 0.955, 0.94], [0.52, 1.0, 0.94], [0.44, 1.02, 0.965], [0.35, 1.01, 0.955]], { smooth: [1, 2, 3, 4] }, 0.79),
  ...block([[-2.455, 1.185, 0.8], [-2.155, 1.215, 0.8], [-2.155, 1.24, 0.8], [-2.455, 1.21, 0.8]], { edge: { 2: [line([wing(0.7, 0.8), wing(0.7, -0.8)], 'thin')], 3: [line([[-2.456, 1.198, 0.26], [-2.456, 1.198, -0.26]], 'red')] } }),
  ...pair(-2.47, -2.14, 1.075, 1.25, 0.8, 0.818),
  ...block([[-2.0, 0.962, 0.215], [-1.9, 0.966, 0.215], [-2.15, 1.21, 0.215], [-2.24, 1.2, 0.215]], {}, 0.195),
  ...block([[-0.93, 1.292, 0.05], [-0.8, 1.302, 0.065], [-0.8, 1.35, 0.05], [-0.93, 1.312, 0.035]]),
  ...block([[-1.0, 1.28, 0.004], [-0.985, 1.28, 0.004], [-1.035, 1.5, 0.003], [-1.045, 1.5, 0.003]]),
  ...roundel(0.08, 0.63, 0.155, 0.872),
  ...rolling(AXLES, R, 0.89, SILL, 0.27, 'race'),
];
const lower = (at: Station[], back: 'line' | 'seam', front: 'line' | 'seam'): Shell => ({ at, lines: [0, 3], ends: [back, front] });
const FIXED = () => [
  ...draw(shell(lower(TAIL, 'line', 'seam')), [...STERN, ...LID, ...BODY]),
  ...draw(shell(lower(FRONT, 'seam', 'seam')), [...BODY, ...BONNET]),
  ...PARTS(),
];
const house = () => shell({ at: HOUSE, lines: [0] });
const SEAMS = [stroke('top', [[-1.45, 0.55], [-1.45, -0.55]], { one: true, ink: 'thin' }), stroke('top', [[0.45, 0.6], [0.45, -0.6]], { one: true, ink: 'thin' })];
const SHUT = () => [
  ...FIXED(), ...draw(shell(lower(REAR, 'seam', 'seam')), BODY),
  ...draw(shell(lower(DOORS, 'seam', 'seam')), BODY),
  ...draw(house(), [SCREEN, BACK, ...WINDOWS, ...SEAMS]),
];
const OPEN = (shape: number) => [
  ...FIXED(),
  // Nothing between its tail and its dash but a floor.
  ...draw([...shell(lower(REAR, 'seam', 'seam'), 0.7), ...shell(lower(DOORS, 'seam', 'seam'), 0.7)], BODY),
  ...tub(-1.8, 0.62, SILL, 0.7, 0.8, 0.8),
  ...draw(cutOut(house(), [SCREEN, BACK, ...WINDOWS]), SEAMS), ...pane(house(), BACK),
  ...sink(coupeCabin(shape, 1.25 + LOW), LOW),
];
const SMALL = () => [
  ...draw(shell({ at: [...TAIL.slice(0, 2), ...REAR.slice(0, 1), ...DOORS, ...FRONT.slice(1), ...NOSE.slice(1)], lines: [0, 3] }), BONNET.slice(0, 1)),
  ...draw(house(), [SCREEN, BACK, ...WINDOWS]),
  ...AXLES.flatMap((x) => pair(x - 0.46, x + 0.46, 0.5, 0.74, 0.8, 0.94, 'side')),
  ...brick(-2.47, -2.14, 1.19, 1.24, -0.81, 0.81, { tone: 'lit', edge: { 2: [line([[-2.42, 1.241, 0.76], [-2.42, 1.241, -0.76]], 'red')] } }),
  ...rolling(AXLES, R, 0.89, SILL, 0.27, 'race'),
];

export const COUPE: Ride = {
  id: 'coupe', name: 'Race coupe', says: 'Wide arches, big wing',
  car: model(SHUT, 4.7, 1.38), open: OPEN, small: small(SMALL, 4.7, 1.32),
  low: LOW, way: [[-4.4, -0.3], [-2.4, -0.27], [-2.1, -0.34], [-1.5, -0.52], [-1.05, -0.42], [-0.74, -LOW]], window: -1.5,
  tail: 2.36, long: 4.8, wide: 2.0, tall: 1.38, lamps: [[1.64, 0.6, 0.8], [-2.14, 0.73, 0.8]],
};
