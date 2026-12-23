/**
 * The SUV, traced from a drawing with three views: upright, five doors,
 * its spare wheel on the back door. It has no badge and no name on its bonnet.
 * Metres from the middle between its axles, facing +x; put together, it stands
 * a little further back, so that its screen is over the dash.
 */

import { block, brick, line, model, patch, type Solid, type Wheel, wheels } from '../solid';
import type { P2 } from '../stage';
import { sink } from './cabin';
import { suvCabin } from './inside/suv';
import type { Ride } from './ride';
import { arch, area, box, cutOut, draw, hole, moved, outline, pair, pane, rolling, round, shell, small, stroke, tub, type Drawn, type Shell, type Station } from './shell';

const [R, SILL] = [0.41, 0.39];
const AXLES = [1.512, -1.512];
const [BACKED, LOW] = [-0.3, -0.12];

/* ── Its sections, from the tail to the nose ───────────────────────────── */

const [REAR, DOORS, FRONT]: Station[][] = [
  [
    [-2.27, [0.5, 0.77], [0.7, 0.8], [1.0, 0.8], [1.23, 0.765], [1.335, 0.715]],
    [-2.13, [0.45, 0.84], [0.7, 0.895], [1.0, 0.89], [1.225, 0.845], [1.335, 0.78]],
    [-1.3, [SILL, 0.86], [0.67, 0.91], [1.0, 0.905], [1.225, 0.855], [1.335, 0.785]],
  ],
  [
    [-1.3, [SILL, 0.86], [0.67, 0.91], [1.0, 0.905], [1.225, 0.855], [1.335, 0.785]],
    [0.92, [SILL, 0.86], [0.63, 0.91], [1.0, 0.905], [1.215, 0.86], [1.305, 0.785]],
  ],
  [
    [0.92, [SILL, 0.86], [0.63, 0.91], [1.0, 0.905], [1.215, 0.86], [1.305, 0.785]],
    [1.12, [SILL, 0.86], [0.63, 0.91], [1.0, 0.905], [1.205, 0.865], [1.262, 0.72]],
    [1.78, [0.36, 0.85], [0.63, 0.905], [0.98, 0.905], [1.16, 0.86], [1.225, 0.68]],
    [2.07, [0.35, 0.77], [0.62, 0.815], [0.98, 0.815], [1.12, 0.785], [1.185, 0.62]],
    [2.29, [0.42, 0.52], [0.62, 0.54], [0.93, 0.54], [1.05, 0.53], [1.1, 0.47]],
    [2.365, [0.5, 0.44], [0.62, 0.46], [0.9, 0.46], [0.93, 0.455], [0.95, 0.42]],
  ],
];
/** The middle of the bonnet stands up from the wings. */
const POWER: Station[] = [
  [1.02, [1.26, 0.56], [1.295, 0.53], [1.302, 0.5]],
  [1.12, [1.25, 0.57], [1.31, 0.53], [1.318, 0.48]],
  [1.55, [1.236, 0.56], [1.285, 0.52], [1.292, 0.46]],
  [1.95, [1.2, 0.54], [1.245, 0.5], [1.25, 0.44]],
  [2.2, [1.12, 0.5], [1.18, 0.46], [1.19, 0.4]],
  [2.29, [1.075, 0.46], [1.095, 0.42], [1.105, 0.38]],
];
const HOUSE: Station[] = [
  [-2.27, [1.335, 0.73], [1.345, 0.725], [1.35, 0.715]],
  [-2.175, [1.335, 0.77], [1.785, 0.655], [1.865, 0.55]],
  [-1.3, [1.335, 0.785], [1.79, 0.675], [1.893, 0.565]],
  [-0.1, [1.32, 0.785], [1.79, 0.675], [1.9, 0.565]],
  [0.37, [1.314, 0.785], [1.785, 0.665], [1.83, 0.575]],
  [0.76, [1.309, 0.78], [1.455, 0.73], [1.505, 0.61]],
  [0.92, [1.306, 0.75], [1.325, 0.735], [1.365, 0.6]],
  [1.0, [1.295, 0.6], [1.302, 0.55], [1.312, 0.42]],
];

/* ── What is on it ─────────────────────────────────────────────────────── */

const SCREEN = hole('front', [[-0.6, 1.765], [0.6, 1.765], [0.635, 1.73], [0.72, 1.37], [0.7, 1.345], [-0.7, 1.345], [-0.72, 1.37], [-0.635, 1.73]], { one: true });
const BACK = hole('back', [[-0.4, 1.79], [0.4, 1.79], [0.46, 1.75], [0.53, 1.39], [0.5, 1.365], [-0.5, 1.365], [-0.53, 1.39], [-0.46, 1.75]], { one: true });
const WINDOWS = [
  hole('side', [[-0.19, 1.365], [0.7, 1.35], [0.27, 1.74], [-0.27, 1.745]]),
  hole('side', [[-1.2, 1.375], [-0.44, 1.37], [-0.44, 1.745], [-1.2, 1.75]]),
  hole('side', [[-1.94, 1.41], [-1.66, 1.41], [-1.66, 1.75], [-1.9, 1.75], [-1.94, 1.71]]),
];
/** The arch as it is on the drawing: straight over the top, with cut corners. */
const DARK: P2[] = [[0.49, 0.36], [0.44, 0.62], [0.36, 0.78], [0.23, 0.9], [0.14, 0.935], [-0.14, 0.94], [-0.27, 0.9], [-0.36, 0.8], [-0.44, 0.62], [-0.49, 0.37]];
const TRIM: P2[] = [[0.58, 0.36], [0.52, 0.64], [0.44, 0.82], [0.28, 0.95], [0.16, 0.985], [-0.16, 0.99], [-0.31, 0.95], [-0.43, 0.83], [-0.53, 0.64], [-0.58, 0.37]];
const by = (x: number, pts: P2[]): P2[] => pts.map(([a, b]) => [a + x, b]);
const BODY: Drawn[] = [
  ...AXLES.map((x) => hole('side', by(x, DARK), { ink: 'thin' })),
  // The lower body is of another stuff, from the bumper to the bumper.
  ...[[-2.3, -1.95, 0.77], [-1.0, 1.05, 0.655], [2.0, 2.2, 0.63]].map(([a, c, y]) => area('side', [[a, 0.3], [c, 0.3], [c, y - 0.02], [a, y]], 'end')),
  outline('side', [[-0.92, 0.54], [-0.88, 0.57], [0.85, 0.54], [0.95, 0.51]], { ink: 'thin' }),
  // Doors and their handles; the vent behind the front wheel; the filler; the belt.
  stroke('side', [[-0.35, 1.33], [-0.34, 1.26], [-0.29, 1.17], [-0.29, 0.7], [-0.31, SILL]]), stroke('side', [[-1.385, 1.335], [-1.395, 1.2], [-1.33, 1.06], [-1.27, 0.94]]), stroke('side', [[0.84, 1.3], [0.84, 0.75], [0.815, SILL]]),
  ...[-0.08, -1.04].flatMap((x) => [area('side', round(x, 1.14, 0.065, 0.05, 12), 'top', { ink: 'thin' }), stroke('side', [[x - 0.13, 1.145], [x + 0.13, 1.143]])]),
  hole('side', [[0.85, 1.205], [0.97, 1.205], [0.99, 1.18], [0.98, 0.87], [0.85, 0.82]]), stroke('side', [[0.88, 1.17], [0.95, 1.17], [0.955, 0.93], [0.88, 0.88]], { ink: 'thin' }),
  outline('side', [[-1.84, 1.07], [-1.79, 1.05], [-1.66, 1.05], [-1.61, 1.08], [-1.61, 1.18], [-1.65, 1.21], [-1.8, 1.21], [-1.84, 1.18]], { ink: 'thin' }),
  stroke('side', [[-2.25, 1.235], [0.84, 1.225], [2.0, 1.12]], { ink: 'thin' }),
];
const FACE: Drawn[] = [
  // Square lamps with a round one in them, a slot across the middle, another, and the mouth.
  hole('front', [[0.505, 0.865], [0.81, 0.885], [0.815, 1.075], [0.505, 1.055]]),
  area('front', round(0.622, 0.985, 0.098, 0.082, 18), 'lit'), hole('front', round(0.622, 0.985, 0.062, 0.05, 14), { ink: 'thin' }), ...[0.945, 1.0].map((y) => area('front', box(0.75, 0.79, y, y + 0.035), 'lit', { ink: 'thin' })),
  hole('front', box(-0.395, 0.395, 0.955, 1.035), { one: true }), area('front', box(-0.365, 0.365, 0.982, 1.01), 'top', { one: true, ink: 'thin' }),
  hole('front', box(-0.4, 0.4, 0.815, 0.855), { one: true }), hole('front', [[-0.395, 0.725], [0.395, 0.725], [0.395, 0.64], [0.36, 0.61], [-0.36, 0.61], [-0.395, 0.64]], { one: true }),
  stroke('front', [[-0.39, 0.67], [0.39, 0.67]], { one: true, ink: 'thin' }), stroke('front', [[0.42, 0.3], [0.42, 0.9], [0.47, 0.93]]),
  hole('front', [[0.5, 0.73], [0.775, 0.73], [0.775, 0.6], [0.7, 0.505], [0.5, 0.5]]), area('front', box(0.54, 0.69, 0.6, 0.65), 'lit'),
];
const STERN: Drawn[] = [
  // A pair of square lamps on each side, the door between them with its handle.
  ...[1.135, 0.94].map((y) => outline('back', box(0.6, 0.68, y, y + 0.095), { ink: 'red' })), stroke('back', [[0.58, 1.33], [0.58, 0.78]]),
  stroke('back', [[-0.41, 1.2], [-0.41, 0.98]], { one: true }), stroke('back', [[-0.9, 0.785], [0.9, 0.785]], { one: true }),
];
const TOP: Drawn[] = [
  area('top', box(-0.45, 0.0, -0.45, 0.45), 'glass', { one: true, ink: 'thin' }), ...[0.13, 0.32].map((z) => outline('top', box(-2.05, -1.5, z - 0.03, z + 0.03), { ink: 'thin' })),
];
/** The third of its brake lights, over the back window. */
const THIRD = stroke('back', [[-0.24, 1.835], [0.24, 1.835]], { one: true, ink: 'red' });

/* ── Put together ──────────────────────────────────────────────────────── */

const SPARE: Wheel = { hub: [-2.42, 1.175, 0], r: R, width: 0.24, axis: 'x', side: -1, turns: false, kind: 'five' };
const PARTS = (): Solid[] => [
  ...draw(shell({ at: POWER, lines: [0], ends: ['line', 'line'] }), [stroke('top', [[1.15, 0.36], [1.95, 0.34], [2.18, 0.3]], { ink: 'thin' })]),
  ...AXLES.flatMap((x) => arch(by(x, DARK), by(x, TRIM), 0.911, 0.965, 'end')),
  // The back bumper with a plate; a step under the doors; a plate under the nose.
  ...block([[-2.35, 0.55, 0.78], [-2.27, 0.49, 0.79], [-2.27, 0.78, 0.82], [-2.35, 0.77, 0.8]], { tone: 'end', edge: { 3: [patch([[-2.351, 0.56, 0.155], [-2.351, 0.56, -0.155], [-2.351, 0.7, -0.155], [-2.351, 0.7, 0.155]], 'lit')] } }),
  ...block([[2.365, 0.4, 0.4], [2.39, 0.45, 0.4], [2.39, 0.59, 0.4], [2.365, 0.6, 0.4]], { edge: { 1: [0.44, 0.49, 0.54].map((y) => line([[2.391, y, 0.35], [2.391, y, -0.35]], 'thin')) } }),
  ...block([[0.33, 1.335, 0.97], [0.45, 1.335, 0.985], [0.5, 1.36, 0.96], [0.5, 1.47, 0.955], [0.44, 1.51, 0.98], [0.33, 1.5, 0.965]], { smooth: [1, 2, 4] }, 0.825), ...pair(0.4, 0.48, 1.35, 1.39, 0.775, 0.824),
  // The spare, on its post.
  ...brick(-2.31, -2.27, 1.08, 1.27, -0.1, 0.1), ...wheels([SPARE]),
  ...block([[-1.86, 1.885, 0.012], [-1.72, 1.89, 0.012], [-1.8, 1.945, 0.008], [-1.86, 1.945, 0.008]]),
  ...rolling(AXLES, R, 0.93, 0.355, 0.26, 'five'),
];
const part = (at: Station[], back: 'line' | 'seam', front: 'line' | 'seam'): Shell => ({ at, lines: [0, 4], ends: [back, front] });
const FIXED = () => [...draw(shell(part(REAR, 'line', 'seam')), [...BODY, ...STERN]), ...draw(shell(part(FRONT, 'seam', 'line')), [...BODY, ...FACE]), ...PARTS()];
const house = () => shell({ at: HOUSE, lines: [0, 1] });
const placed = (list: Solid[]) => moved(list, [BACKED, 0, 0]);
const SHUT = () => placed([
  ...FIXED(), ...draw(shell(part(DOORS, 'seam', 'seam')), BODY),
  ...draw(house(), [SCREEN, BACK, ...WINDOWS, ...TOP, stroke('side', [[-0.96, 1.373], [-0.96, 1.748]]), outline('side', [[-1.64, 1.41], [-1.24, 1.4], [-1.24, 1.75], [-1.64, 1.75]], { ink: 'thin' }), THIRD]),
]);
const OPEN = (shape: number) => [
  ...placed([
    ...FIXED(), ...draw(shell(part(DOORS, 'seam', 'seam'), 0.72), BODY), ...tub(-1.3, 0.92, SILL, 0.72, 1.1, 1.1),
    ...draw(cutOut(house(), [SCREEN, BACK, ...WINDOWS]), [...TOP, THIRD]), ...pane(house(), BACK),
  ]),
  ...sink(suvCabin(shape, 1.86 + LOW), LOW),
];
const SMALL = () => placed([
  ...shell({ at: [...REAR, ...DOORS.slice(1), ...FRONT.slice(1)], lines: [0, 4] }), ...shell({ at: POWER, lines: [0] }),
  ...draw(house(), [SCREEN, BACK, ...WINDOWS, ...TOP]), ...AXLES.flatMap((x) => arch(by(x, DARK), by(x, TRIM), 0.911, 0.965)), ...wheels([SPARE]), ...rolling(AXLES, R, 0.93, 0.355, 0.26, 'five'),
]);

export const SUV: Ride = {
  id: 'suv', name: 'SUV', says: 'Tall, square, goes anywhere',
  car: model(SHUT, 4.9, 1.95), open: OPEN, small: small(SMALL, 4.9, 1.95),
  low: LOW, way: [[-4.4, -0.02], [-2.9, 0.0], [-2.5, 0.03], [-1.5, 0.09], [-0.74, -LOW]], window: -2.5,
  tail: 2.8, long: 5.0, wide: 2.05, tall: 1.95, lamps: [[1.8, 0.985, 0.79], [-2.54, 1.02, 0.78]],
};
