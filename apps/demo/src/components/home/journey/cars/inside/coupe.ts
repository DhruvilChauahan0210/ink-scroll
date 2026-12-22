/**
 * Inside the race coupe: a bare shell with a cage of tubes in it, one seat with
 * belts, a bank of switches, and a lever as high as the wheel. Nothing in it is
 * there to be comfortable.
 */

import { block, brick, line, patch, type Mark, type Solid } from '../../solid';
import { lerp, type P2, type P3 } from '../../stage';
import { bar, bow, cushion, DASH_X, display, footOf, knob, lug, on, overhead, pipe, readings, round, seam, sheet, soft, steering } from '../cabin';

const FACE = DASH_X - 0.04;

/** One small screen under the hood: lamps that say when to change up, bars for how far, a number for how fast. */
const dials: Solid['more'] = (b) => {
  const s = sheet(b, FACE - 0.001);
  const { page, percent, speed } = readings();
  s.fills([soft(0.248, 0.464, 1.0, 1.118, 0.008)], 'glass');
  s.lines([soft(0.248, 0.464, 1.0, 1.118, 0.008)], 'detail', true);
  const n = 12;
  const lamps = Array.from({ length: n }, (_, i) => round(0.262 + (i * 0.188) / (n - 1), 1.132, 0.0052, 8));
  const lit = Math.round(page * n);
  s.fills(lamps.slice(lit), 'glass');
  s.fills(lamps.slice(0, lit), 'red-fill');
  s.lines(lamps, 'detail', true);
  // The bars climb to the right.
  const bars = Array.from({ length: 24 }, (_, i): P2[] => { const z = 0.257 + i * 0.0083; const top = 1.085 + 0.022 * Math.min(1, i / 12); return [[z, 1.078], [z + 0.0056, 1.078], [z + 0.0056, top], [z, top]]; });
  const on = Math.round(page * bars.length);
  s.fills(bars.slice(0, on), 'red-fill');
  s.lines(bars.slice(on), 'thin', true);
  s.say(speed, [0.325, 1.021], 0.052);
  s.say('km/h', [0.325, 1.008], 0.0085, 'mono');
  s.lines([[[0.388, 1.07], [0.388, 1.006]], [[0.388, 1.038], [0.458, 1.038]]], 'thin');
  s.say(percent, [0.423, 1.054], 0.018);
  s.say('% of page', [0.423, 1.0425], 0.0068, 'mono');
  s.say('6', [0.423, 1.013], 0.024, 'word-red');
};

/** Three arms on a plate, and on the plate more buttons than fingers. */
const BUTTONS: [z: number, u: number, r: number, ink: 'red-fill' | 'lit' | 'glass' | 'top'][] = [
  [-0.058, 0.034, 0.0085, 'red-fill'], [-0.034, 0.042, 0.0072, 'lit'], [0.034, 0.042, 0.0072, 'top'], [0.058, 0.034, 0.0085, 'lit'], [-0.062, 0.01, 0.0072, 'top'], [0.062, 0.01, 0.0072, 'red-fill'], [-0.05, -0.014, 0.0085, 'lit'], [0.05, -0.014, 0.0085, 'top'],
];
const GRIP = steering({
  r: 0.178, tube: 0.845, behind: 'paddles', tone: 'side', mark: 2.6,
  spokes: [{ pts: [[0.03, 0.03], [0.158, 0.018], [0.158, -0.022], [0.03, -0.024]], both: true }, { pts: [[-0.034, -0.03], [0.034, -0.03], [0.024, -0.156], [-0.024, -0.156]] }],
  pad: [[-0.06, 0.056], [0.06, 0.056], [0.078, 0.034], [0.072, -0.018], [0.034, -0.05], [-0.034, -0.05], [-0.072, -0.018], [-0.078, 0.034]],
  dress: (d) => {
    d.fills([[0.096, 0.004], [0.118, 0.002], [0.14, 0]].flatMap(([z, u]) => [1, -1].map((q): P2[] => round(z * q, u, 0.0065, 10))), 0.001, 'glass-line');
    d.fills([-0.075, -0.1, -0.125].map((u) => round(0, u, 0.0065, 10)), 0.001, 'glass-line');
    // It comes off: a ring in the middle to pull, six bolts round it.
    d.knob(0, 0.006, 0.026, 0.026, 0.04, 'lit');
    d.fills([round(0, 0.006, 0.016, 12)], 0.041, 'glass-line');
    d.lines([0, 60, 120, 180, 240, 300].map((a) => { const [z, u] = [0.021 * Math.cos((a * Math.PI) / 180), 0.006 + 0.021 * Math.sin((a * Math.PI) / 180)]; return round(z, u, 0.002, 6); }), 0.041, 'detail', true);
    for (const [z, u, r, ink] of BUTTONS) d.knob(z, u, r, 0.026, 0.034, ink);
  },
});

/** Tubes: a hoop behind the seat, one over each door, down beside the screen, and crosses between them. */
const CAGE = (): Solid[] => {
  const r = 0.021;
  const side = (s: number): Solid[] => {
    const z = (q: number) => q * s;
    const pillar: [P3, P3] = [[0.1, 1.515, z(0.5)], [0.6, 1.275, z(0.645)]];
    const plate = (u: number, d: number): P3 => { const p = [0, 1, 2].map((i) => lerp(pillar[0][i], pillar[1][i], u)); return [p[0] - d * 0.3, p[1] - d * 0.85, p[2] - z(d * 0.6)]; };
    // Beside the screen it is a plate with holes in it.
    const holes = [0.16, 0.32, 0.48, 0.64, 0.8].map((u): Mark => patch(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return plate(u + 0.024 * Math.cos(a), 0.05 + 0.0165 * Math.sin(a)); }), 'glass'));
    const strip = [plate(0.04, 0.02), plate(0.96, 0.02), plate(0.96, 0.08), plate(0.04, 0.08)];
    return [
      ...pipe([[-1.03, 0.6, z(0.63)], [-1.03, 1.25, z(0.62)], [-1.03, 1.5, z(0.5)], [-1.03, 1.565, z(0.38)]], r),
      ...pipe([[-1.03, 1.52, z(0.47)], [0.1, 1.515, z(0.5)], [0.6, 1.275, z(0.645)]], r),
      ...bar([0.1, 1.515, z(0.475)], [0.1, 1.515, z(0.528)], r * 1.3),
      ...pipe([[-1.03, 1.5, z(0.46)], [-1.72, 1.2, z(0.56)]], r),
      ...pipe([[-1.0, 1.17, z(0.655)], [0.5, 0.74, z(0.655)]], r * 0.9), ...pipe([[-1.0, 0.7, z(0.61)], [0.5, 1.12, z(0.61)]], r * 0.9),
      { faces: [{ ...both(strip, s > 0), tone: 'top', strokes: [{ pts: [...strip, strip[0]], ink: 'line' }, ...holes.map((h) => ({ pts: [...h.pts, h.pts[0]], ink: 'line' as const }))], fills: holes.map((h) => ({ pts: h.pts, tone: 'glass' as const })) }] },
    ];
  };
  return [
    ...side(1), ...side(-1), ...bar([-1.03, 1.565, -0.38], [-1.03, 1.565, 0.38], r), ...bar([0.1, 1.515, -0.475], [0.1, 1.515, 0.475], r * 0.8),
    // Low behind the seat, what the belts are held by.
    ...bar([-1.03, 1.1, -0.61], [-1.03, 1.1, 0.61], r), ...bar([-1.06, 0.68, -0.6], [-1.06, 1.06, 0.55], r * 0.85),
  ];
};
/** A plate's plane, facing into the car. */
const both = (pts: P3[], right: boolean) => {
  const n = [0, 0, 0];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); });
  const s = (n[2] > 0) === right ? -1 : 1;
  const l = Math.hypot(...n) * s;
  const u: P3 = [n[0] / l, n[1] / l, n[2] / l];
  return { n: u, d: u[0] * pts[0][0] + u[1] * pts[0][1] + u[2] * pts[0][2], pts: s > 0 ? pts : [...pts].reverse() };
};

/** A shell to be held by, with holes for the belts. */
const seat = (z: number): Solid[] => {
  const half: P2[] = [[0.2, 0.74], [0.232, 0.95], [0.236, 1.1], [0.205, 1.21], [0.135, 1.29], [0.125, 1.44], [0.09, 1.49]];
  const shape = [...half, ...half.map(([a, b]): P2 => [-a, b]).reverse()].map(([a, b]): P2 => [z + a, b]).reverse();
  const slot = (q: number): Mark => patch(on(-1.0, soft(z + q - 0.032, z + q + 0.032, 1.2, 1.236, 0.008)), 'glass');
  return [
    ...lug(-1.0, -0.9, shape, { tone: 'side', marks: [
      line(on(-1.0, [[z - 0.18, 0.78], [z - 0.205, 0.96], [z - 0.205, 1.09], [z - 0.17, 1.18]])), line(on(-1.0, [[z + 0.18, 0.78], [z + 0.205, 0.96], [z + 0.205, 1.09], [z + 0.17, 1.18]])),
      slot(-0.075), slot(0.075), line(on(-1.0, soft(z - 0.085, z + 0.085, 1.33, 1.46, 0.02)), 'thin', true),
      // The belts, from the bar behind up into the slots.
      ...[-0.075, 0.075].flatMap((q) => [patch(on(-1.001, [[z + q * 0.6 - 0.022, 1.1], [z + q * 0.6 + 0.022, 1.1], [z + q + 0.022, 1.214], [z + q - 0.022, 1.214]]), 'end', 'red')]),
    ] }),
    ...cushion(z, 0.2),
  ];
};

export const coupeCabin = (shape: number, lid: number): Solid[] => {
  const foot = footOf(shape);
  const P = DASH_X - 0.022;
  const rows = Math.max(0, Math.min(3, Math.floor((foot - 0.8) / 0.05)));
  /** A switch: its nut, and the lever of it up or down. */
  const toggle = (z: number, y: number, i: number): Mark[] => [
    patch(on(P - 1e-3, round(z, y, 0.0078, 10)), 'glass'), line([[P - 2e-3, y, z], [P - 0.012, y + (i % 3 ? 0.0135 : -0.0135), z]], i % 7 === 2 ? 'red' : 'line'), ...(i % 4 === 1 ? [patch(on(P - 1e-3, round(z, y + 0.021, 0.0035, 6)), 'lit')] : []),
  ];
  const hood: P2[] = [[0.196, 1.05], [0.204, 1.12], [0.236, 1.17], [0.29, 1.198], [0.356, 1.206], [0.422, 1.198], [0.476, 1.17], [0.508, 1.12], [0.516, 1.05]];
  const grow = (l: P2[], by: number): P2[] => l.map(([z, y]) => { const [a, b] = [z - 0.356, y - 1.05]; const m = Math.hypot(a, b) || 1; return [z + (a / m) * by, y + (b / m) * by]; });
  return [
    ...block([[-0.42, 0.88, 0.7], [0.3, 0.88, 0.7], [0.3, 0.9, 0.7], [-0.42, 0.9, 0.7]], {}, 0.66), ...overhead(lid, { wide: 0.21 }), ...CAGE(),
    // A shell of a dash, with nothing on it on the far side but rivets.
    ...block([[DASH_X, 0.95, 0.69], [0.5, 0.95, 0.69], [0.5, 1.2, 0.69], [0.29, 1.19, 0.69], [0.205, 1.155, 0.69], [DASH_X, 1.09, 0.69]], { smooth: [3, 4, 5], edge: { 5: [
      ...seam([DASH_X - 1e-3, 0.968, -0.68], [DASH_X - 1e-3, 0.968, -0.22], 16), ...[-0.65, -0.52, -0.39, -0.26].map((z) => patch(on(DASH_X - 1e-3, round(z, 1.07, 0.005, 8)), 'glass')),
    ] } }),
    // The hood over the dials, and the bank of switches beside the wheel.
    ...bow(DASH_X - 0.11, DASH_X - 0.002, hood, grow(hood, 0.02), { tone: 'end', wall: 'side' }),
    ...lug(FACE, DASH_X - 0.002, [[0.212, 0.985], [0.5, 0.985], [0.508, 1.05], [0.5, 1.118], [0.47, 1.16], [0.42, 1.186], [0.292, 1.186], [0.242, 1.16], [0.212, 1.118], [0.204, 1.05]], { tone: 'end', hard: true, more: dials }),
    ...display(shape, P - 0.001),
    ...lug(P, DASH_X + 0.03, soft(-0.2, 0.2, Math.min(0.775, foot - 0.1), foot + 0.05, 0.01), { hard: true, tone: 'end', marks: [
      ...Array.from({ length: rows }, (_, j) => Array.from({ length: 6 }, (_, i) => toggle(-0.168 + i * 0.043, foot - 0.034 - j * 0.052, i + j * 5))).flat(2),
      ...[-0.188, 0.188].map((z) => patch(on(P - 1e-3, round(z, foot - 0.014, 0.0042, 6)), 'glass')),
    ] }),
    // To pull when it burns, and to turn when it will not stop.
    ...(rows > 1 ? [...lug(P - 0.03, P, round(0.13, foot - 0.044, 0.026, 14), { tone: 'top', ink: 'red', marks: [line(on(P - 0.03, round(0.13, foot - 0.044, 0.016, 12)), 'red', true)] }), ...knob(P, foot - 0.112, 0.13, 0.022, 20, 'red', true, 0.024)] : []),
    ...GRIP,
    // The lever, on its rods.
    ...brick(-0.95, DASH_X, 0.58, 0.7, -0.12, 0.12, { edge: { 2: [line([[-0.9, 0.701, 0.07], [0.1, 0.701, 0.07]]), line([[-0.9, 0.701, -0.07], [0.1, 0.701, -0.07]])] } }),
    ...block([[-0.27, 0.7, 0.045], [-0.05, 0.7, 0.045], [-0.09, 0.745, 0.035], [-0.23, 0.745, 0.035]]),
    ...bar([-0.16, 0.745, 0.0], [-0.185, 0.955, 0.02], 0.0085, 'lit'), ...bar([-0.184, 0.95, 0.02], [-0.19, 1.02, 0.022], 0.019, 'end', 'red'), ...bar([-0.13, 0.765, 0.03], [0.14, 0.775, 0.045], 0.007, 'lit'),
    ...seat(0.36),
    // Where the other seat was: a box of wires, and a bottle for the fire.
    ...brick(-0.62, -0.28, 0.58, 0.72, -0.56, -0.24, { edge: { 2: [line([[-0.58, 0.721, -0.52], [-0.32, 0.721, -0.52], [-0.32, 0.721, -0.28], [-0.58, 0.721, -0.28]], 'thin', true)] } }),
    ...pipe([[-0.45, 0.73, -0.26], [-0.3, 0.79, -0.2], [0.0, 0.83, -0.24], [0.2, 0.93, -0.3]], 0.009, 'side'), ...pipe([[-0.4, 0.73, -0.3], [-0.2, 0.77, -0.3], [0.05, 0.86, -0.4], [0.2, 0.94, -0.42]], 0.007, 'side'),
    ...bar([-0.8, 0.66, -0.56], [-0.8, 0.66, -0.24], 0.06, 'top', 'red', 8), ...bar([-0.8, 0.66, -0.24], [-0.8, 0.66, -0.2], 0.025, 'lit'),
    ...pipe([[0.26, 0.9, -0.66], [0.26, 0.9, 0.66]], 0.021),
  ];
};
