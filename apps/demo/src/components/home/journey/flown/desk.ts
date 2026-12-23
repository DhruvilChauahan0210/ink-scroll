/** A draughtsman's desk, a hundred times as big as it is: or you have been a hundred times as small all the time. */

import { beam, box, mark, pane, prism, quad, thin, turned, wire, type Dab, type On } from '../built';
import { type Ctx } from '../film';
import { type Item } from '../land';
import { say } from '../posters';
import { drawModel, model, type Model, placed, type Pose, steps } from '../solid';
import { DEG, face, lerp, trace, type P2, type P3 } from '../stage';

/** The sheet the page is on is so high; the desk so wide and deep to either side of its middle. */
export const SHEET = 66;
const [WIDE, DEEP] = [168, 78];

/* ── What lies on it ───────────────────────────────────────────────────── */

/** Standing on its end, its point up: it is laid down by whoever puts it there. */
const pencil = (long: number, red: boolean): Model => model(() => [
  ...turned(0, 0, [[0.8, 0], [0.8, 1.7]], { n: 12, rings: [0, 1], tone: 'side' }),
  ...turned(0, 0, [[0.86, 1.7], [0.86, 3.1]], { n: 12, rings: [0, 1], tone: 'lit' }),
  ...turned(0, 0, [[0.84, 3.1], [0.84, long - 3.6]], { n: 6, rings: [0, 1], flat: true, on: (at, half, i) => [
    ...(i % 2 ? [{ pts: [at(half * 0.3, 3.4), at(half * 0.3, long - 3.9)], ink: red ? 'red' as const : 'thin' as const }] : []),
    ...(red ? [{ pts: [at(-half * 0.3, 3.4), at(-half * 0.3, long - 3.9)], ink: 'red' as const }] : []),
  ] }),
  ...turned(0, 0, [[0.84, long - 3.6], [0.26, long - 0.9]], { n: 6, rings: [0, 1], tone: 'lit' }),
  ...turned(0, 0, [[0.26, long - 0.9], [0.02, long]], { n: 6, rings: [0], tone: 'end', on: (at, half) => (red ? [{ pts: [at(-half, long - 0.9), at(half, long - 0.9)], ink: 'red' }] : []) }),
], 3, long, true);
const [PENCIL, RED] = [pencil(21, false), pencil(17, true)];
const RULE: Model = model(() => {
  const on: On = (u, y) => [u, 0.5, -y];
  return box(-33, 33, 0, 0.5, -2.2, 2.2, { tone: 'lit', top: [
    ...Array.from({ length: 121 }, (_, i): Dab => { const u = -31.5 + i * 0.525; return mark(on(u, 2.2), on(u, i % 10 ? (i % 5 ? 1.35 : 0.95) : 0.5)); }),
    thin(on(-33, -1.5), on(33, -1.5)),
  ], more: (b) => { if (b.k > 5) for (let i = 0; i <= 12; i++) say(b, `${i * 5}`, [-31.5 + i * 5.25, 0.52, 0.9], 1.1, 'mono', { up: [0, 0, -1] }); } });
}, 66, 1, true);
const SQUARE: Model = model(() => {
  const plan = (k: number): P2[] => { const [x, z] = [9.6, 7]; return [[lerp(x, 0, k), lerp(z, 24, k)], [lerp(x, 31, k), lerp(z, 24, k)], [lerp(x, 0, k), lerp(z, 0, k)]]; };
  const at = (p: P2): P3 => [p[0], 0.42, p[1]];
  const top = prism([[0, 24], [31, 24], [0, 0]], 0, 0.4, { tone: 'glass' });
  const inner = plan(0.36).map(([x, z]): P2 => [x + 0.4, z + 3.6]);
  return [...top, ...wire(0, 31, 0.4, 0.44, 0, 24, [
    ['line', [[...inner, inner[0]].map(at)]],
    ['thin', steps(1.4, 22.6, 21).map((z, i): P3[] => [at([0, z]), at([i % 5 ? 0.8 : 1.5, z])])],
    ['thin', steps(1.6, 29, 26).map((x, i): P3[] => [at([x, 24]), at([x, i % 5 ? 23.2 : 22.5])])],
  ])];
}, 31, 1, true);
const RUBBER: Model = model(() => [
  ...box(-5.4, 1.2, 0, 2.5, -2, 2, { tone: 'side', front: [mark([-4.6, 0, 2], [-4.6, 2.5, 2])], top: [mark([-4.6, 2.5, -2], [-4.6, 2.5, 2])] }),
  ...box(1.2, 4.6, 0.12, 2.38, -1.9, 1.9, { tone: 'lit' }),
], 10, 2.5, true);
const POT: Model = model(() => {
  const stick = (x: number, z: number, lean: P2, long: number, red = false) => { const [a, b]: [P3, P3] = [[x, 5, z], [x + lean[0], 5 + long, z + lean[1]]]; const m = (q: number): P3 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; return [...beam(a, m(0.88), 0.95, red ? 'lit' : 'side'), ...beam(m(0.88), b, 0.45, 'lit')]; };
  return [
    ...stick(-2, 1.6, [-3.6, 1], 14), ...stick(1.9, -2, [3.4, -1.6], 16), ...stick(0.4, 2, [0.8, 2.2], 13, true), ...stick(-1.2, -2.2, [-1.4, -2.4], 17),
    ...turned(0, 0, [[4.9, 0], [5.2, 0.5], [5.2, 10.6], [5, 11]], { n: 20, rings: [1, 2, 3] }),
    // The one it was made for: a cup.
    ...steps(-64, 64, 7).slice(1).flatMap((a, i, all) => { const p = (q: number): P3 => [5 + 3.5 * Math.cos(q * DEG), 5.6 + 3.7 * Math.sin(q * DEG), 0]; return beam(p(i ? all[i - 1] : -64), p(a), 0.95, 'side'); }),
  ];
}, 18, 24, true);
const ROLL: Model = model(() => [
  ...turned(0, 0, [[2.6, 0], [2.6, 21]], { n: 16, rings: [0, 1], tone: 'side' }), ...turned(0, 0, [[2.7, 21], [2.7, 23]], { n: 16, rings: [0, 1], tone: 'lit' }), ...turned(0, 0, [[2.6, 23], [2.6, 44]], { n: 16, rings: [0, 1], tone: 'side' }),
], 6, 44, true);

/* ── The lamp ──────────────────────────────────────────────────────────── */

const ELBOW: P3 = [24, 47, 5];
/** Where its light is, from its foot; which way it hangs; and how wide. */
export const HEAD = { at: [-27, 66, 16] as P3, r: 11.5 };
const ARM: Model = model(() => {
  const pair = (a: P3, b: P3) => [-1, 1].flatMap((q) => beam([a[0], a[1] + q * 0.4, a[2] + q * 1.1], [b[0], b[1] + q * 0.4, b[2] + q * 1.1], 0.75, 'lit'));
  const spring = (a: P3, b: P3): P3[] => Array.from({ length: 41 }, (_, i) => { const q = i / 40; const e = (i % 2 ? 1 : -1) * 0.75 * Math.sin(Math.PI * Math.min(1, q * 6, (1 - q) * 6) * 0.5); return [lerp(a[0], b[0], q) + e * 0.4, lerp(a[1], b[1], q) + e, lerp(a[2], b[2], q)]; });
  const neck: P3 = [HEAD.at[0] + 6, HEAD.at[1] + 14, HEAD.at[2] - 4];
  return [
    ...turned(0, 0, [[9.4, 0], [9.4, 1.6], [8, 2.6], [1.4, 3]], { n: 24, rings: [0, 1, 2] }), ...turned(0, 0, [[1.1, 3], [1.1, 7]], { n: 10, rings: [1] }),
    ...pair([0, 7, 0], ELBOW), ...pair(ELBOW, neck), ...box(ELBOW[0] - 1.7, ELBOW[0] + 1.7, ELBOW[1] - 1.7, ELBOW[1] + 1.7, ELBOW[2] - 1.8, ELBOW[2] + 1.8, { tone: 'top' }),
    ...wire(-1, 26, 6, 48, -1, 6, [['line', [spring([3, 11, 0.4], [14, 30, 2.6])]]], 1.4),
    ...beam(neck, [HEAD.at[0] + 1.4, HEAD.at[1] + 9.6, HEAD.at[2] - 1], 1.1, 'lit'),
  ];
}, 60, 82, true);
/** Its hood, mouth down: hung on the arm by a pose of its own. */
const HOOD: Model = model(() => [
  ...turned(0, 0, [[HEAD.r, 0], [HEAD.r, 1.1], [HEAD.r * 0.9, 4.2], [HEAD.r * 0.46, 8.6], [HEAD.r * 0.36, 9.2]], { n: 26, rings: [0, 1, 3, 4] }), ...turned(0, 0, [[3, 9.2], [3, 12.4], [2.2, 13]], { n: 14, rings: [0, 1, 2] }),
], 24, 13, true);

/* ── On the wall behind it: how all this was drawn ─────────────────────── */

const WALL: Model = model(() => {
  const plan = (x: number, y: number, k: number) => (p: P2[]): P3[] => p.map(([a, b]) => [x + a * k, y + b * k, 0.05]);
  const both = (p: P2[]) => [p, p.map(([a, b]): P2 => [-a, b])];
  const curve = (x: number, y: number, a: number, b: number, from = 0, to = 360, n = 16) => steps(from, to, n).map((q): P2 => [x + a * Math.cos(q * DEG), y + b * Math.sin(q * DEG)]);
  const sheet = (x: number, y: number, w: number, h: number, runs: P3[][], fine: P3[][], red: P3[][] = []) => [
    ...box(x - w, x + w, y - h, y + h, -0.4, 0, { tone: 'side', front: [{ pts: quad((u, q) => [u, q, 0], x - w + 1.6, x + w - 1.6, y - h + 1.6, y + h - 1.6), ink: 'thin', close: true }, ...[-1, 1].map((q): Dab => pane((u, r) => [u, r, 0], x + q * (w - 1) - 0.5, x + q * (w - 1) + 0.5, y + h - 1.4, y + h - 0.4, 'lit'))] }),
    ...wire(x - w, x + w, y - h, y + h, 0.02, 0.08, [['line', runs], ['thin', fine], ['red', red]], 0.7),
  ];
  // From above, from the front and from its side, as it came.
  const [a, b, c] = [plan(-98, 58, 3), plan(-98, 29, 3), plan(-58, 44, 3)];
  return [
    ...sheet(-82, 44, 47, 32, [
      ...both([[0, 2], [0.55, 1.75], [0.62, 0.6], [5.1, 0.5], [5.1, -0.95], [0.62, -0.95], [0.3, -4.2], [1.7, -4.3], [1.7, -5], [0, -5.1]]).map(a), a([[-0.9, 2.16], [0.9, 2.16]]),
      b(curve(0, 0, 0.62, 0.72)), ...both([[0.4, 0.72], [5.1, 0.86], [5.1, 0.98], [0, 0.98]]).map(b), ...both([[0.55, -0.3], [2.6, 0.78]]).map(b), ...both(curve(1.25, -0.98, 0.12, 0.24)).map(b), ...both([[0.5, -0.5], [1.2, -0.8]]).map(b), b([[0, 0.98], [0, 1.5]]),
      c([[2, 0], [1.7, 0.42], [0.95, 0.5], [0.4, 1.02], [-1.2, 1.02], [-1.9, 0.55], [-4.2, 0.3], [-4.6, 1.5], [-5.1, 1.5], [-5, 0], [-1.6, -0.45], [1.2, -0.5], [2, 0]]), c(curve(0.2, -0.95, 0.26, 0.26)), c(curve(1.6, -0.98, 0.22, 0.22)),
    ], [a([[0, 3], [0, -6]]), b([[0, 2.2], [0, -1.8]]), b([[-5.1, -1.7], [5.1, -1.7]]), c([[-5.4, -1.6], [2.3, -1.6]]), a([[-6, 2.5], [-6, -5.1]]), ...[-5.1, 5.1].map((x) => b([[x, -1.5], [x, -1.9]]))]),
    // And the way it went: one line.
    ...sheet(24, 46, 40, 26, [], [[[-10, 28, 0.05], [58, 28, 0.05]], [[-10, 64, 0.05], [58, 64, 0.05]]], [steps(0, 1, 70).map((q): P3 => [lerp(-10, 58, q), 46 + 14 * Math.sin(q * 13) * (1 - q * 0.5), 0.05])]),
    ...sheet(100, 40, 22, 29, [...steps(0, 5, 5).map((i) => steps(0, 360, 5 + i).map((q): P3 => [100 + (4 + i * 2.6) * Math.sin(q * DEG), 42 + (4 + i * 2.6) * Math.cos(q * DEG), 0.05]))], [[[82, 42, 0.05], [118, 42, 0.05]], [[100, 24, 0.05], [100, 60, 0.05]]]),
  ];
}, 330, 100, true);

/* ── All of it ─────────────────────────────────────────────────────────── */

/** Laid on its side with its point that way: so many degrees round from straight ahead of whoever sits here. */
export type Desk = { heading: number; at: (x: number, z: number, y?: number) => P3; head: P3; foot: P3 };
export const deskAt = (o: P3, heading: number): Desk => {
  const w = placed({ at: o, heading });
  const foot: P2 = [112, -32];
  const at = (x: number, z: number, y = 0) => w.pt([x, y, z]);
  return { heading, at, foot: at(...foot), head: at(foot[0] + HEAD.at[0], foot[1] + HEAD.at[2], HEAD.at[1]) };
};
/** The desk and its wall go down at once; what lies on it comes back, to be drawn with the plane over it. */
export const drawDesk = (c: Ctx, d: Desk): Item[] => {
  const { pen, v, w, h, shape } = c;
  const on = (pts: P2[], y = 0.02) => face(v, pts.map(([x, z]) => d.at(x, z, y)));
  const put = (m: Model, x: number, z: number, turn: number, more: Partial<Pose> = {}, y = 0): Item => { const at = d.at(x, z, y); return { depth: v.turn(at)[2], draw: () => drawModel(pen, v, m, { at, heading: d.heading + turn, ...more }) }; };
  const flat = (m: Model, r: number, x: number, z: number, turn: number) => put(m, x, z, turn, { pitch: -90 }, r);
  // The room is dark; the wall stands just behind the desk.
  pen.path(`M0 0H${w}V${h}H0Z`, 'dark');
  drawModel(pen, v, WALL, { at: d.at(0, -DEEP - 5, 16), heading: d.heading });
  pen.path(face(v, [d.at(-WIDE, DEEP, -9), d.at(WIDE, DEEP, -9), d.at(WIDE, DEEP), d.at(-WIDE, DEEP)]), 'end-line');
  pen.path(on([[-WIDE, -DEEP], [WIDE, -DEEP], [WIDE, DEEP], [-WIDE, DEEP]], 0), 'field');
  let grain = '';
  for (let i = 0; i < 26; i++) { const z = lerp(-DEEP + 2, DEEP - 2, i / 25); const a = -WIDE + ((i * 97) % 210); grain += trace(v, steps(a, Math.min(WIDE, a + 90 + ((i * 53) % 130)), 8).map((x) => d.at(x, z + 0.8 * Math.sin(x / 19 + i), 0.01))); }
  pen.path(grain, 'thin', 0.35);
  pen.path(trace(v, ([[-WIDE, -DEEP], [WIDE, -DEEP], [WIDE, DEEP], [-WIDE, DEEP]] as P2[]).map(([x, z]) => d.at(x, z)), true), 'line');
  // Its light, on the desk; and what falls out of it on the way there.
  const pool = (r: number): P2[] => steps(0, 360, 40).slice(1).map((a) => [8 + r * 1.36 * Math.cos(a * DEG), -2 + r * Math.sin(a * DEG)]);
  pen.path(on(pool(68).map(([x, z]): P2 => [Math.max(-WIDE, Math.min(WIDE, x)), Math.max(-DEEP, Math.min(DEEP, z))])), 'beam', 0.3);
  pen.path(on(pool(54)), 'beam', 0.35);
  // The sheet, its shadow under it, and taped at its corners.
  const [hx, hz] = [(SHEET * shape) / 2 + 3, SHEET / 2 + 3];
  const sheet = (e: number): P2[] => [[-hx + e, -hz + e], [hx + e, -hz + e], [hx + e, hz + e], [-hx + e, hz + e]];
  pen.path(on(sheet(1.1), 0.03), 'shade', 0.6);
  pen.path(on(sheet(0), 0.05), 'page');
  pen.path(trace(v, sheet(0).map(([x, z]) => d.at(x, z, 0.05)), true), 'line');
  c.lift('to');
  c.front();
  pen.path(([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]).map(([a, b]) => on([[a * hx - 4 * a - 1.4 * b, b * hz + 1.4 * a * 0 - 4 * b * 0], [a * hx + 2 * a, b * hz - 3 * b], [a * hx + 3 * a, b * hz + 0.6 * b], [a * hx - 2.4 * a, b * hz + 2.6 * b]], 0.08)).join(''), 'lit', 0.85);
  const side = Math.min(WIDE - 24, hx + 8);
  return [
    flat(PENCIL, 0.8, side + 5, 30, -104), flat(RED, 0.8, side + 13, 34, -118), put(RULE, 8, hz + 7, 1.6),
    put(SQUARE, -side - 35, 2, 14), put(RUBBER, side + 9, 40, 24), put(POT, -side - 18, -44, 24), flat(ROLL, 2.7, -52, -DEEP + 14, 3),
    put(ARM, 112, -32, 0), { depth: v.turn(d.head)[2], draw: () => drawModel(pen, v, HOOD, { at: d.head, heading: d.heading, roll: 24, pitch: 16 }) },
  ];
};
