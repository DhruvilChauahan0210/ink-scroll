import { box, hash, lines, prism, quad, thin, turned, wire } from '../built';
import type { Ctx, Facts, Scene } from '../film';
import { type Item, makeRoad } from '../land';
import { plant, type Plant } from '../plants';
import { say } from '../posters';
import { paint, smoke, stand, type Stand, surfaceOf } from '../props';
import { drawModel, model, type Model, placed, type Solid, steps } from '../solid';
import { DEG, face, lerp, type P2, type P3, part, soft, trace } from '../stage';
import { airs, dialed, type Spot, spotted } from './air';
import { clouds, land, places } from './below';
import { SHEET } from './shore';

/* ── 2. An air race over a lake, to a watch cut into a field ───────────── */

export const SHEET_2: Stand = { ...SHEET, s: 4, z: -40 };
/** Where the gates stand: at the outside of each bend, so that you go through them on your side. */
const GATES = [150, 246, 342, 438];
const WIDE = 14;
const lane = (s: number) => -WIDE * Math.sin(((s - GATES[0] + 48) / 96) * Math.PI) * soft(part(s, 40, 120)) * (1 - soft(part(s, 462, 530)));

/* ── The gates ─────────────────────────────────────────────────────────── */

/** One of a pair: a cone full of air on a float, in bands. */
const PYLON: P2[] = [[3, 0.7], [2.62, 6.2], [2.22, 12], [1.82, 17.6], [1.42, 23], [1.02, 27.6], [0.8, 29], [0.38, 29.9], [0.02, 30.2]];
const cone = (x: number): Solid[] => [
  ...turned(x, 0, [[4.1, -0.2], [4.1, 0.5], [3.6, 0.7]], { n: 18, rings: [1, 2], tone: 'end' }),
  ...PYLON.slice(1, 6).flatMap((p, i) => turned(x, 0, [PYLON[i], p], { n: 16, rings: [0, 1], tone: i % 2 ? 'side' : 'lit' })),
  ...turned(x, 0, PYLON.slice(5), { n: 16, rings: [0], tone: 'side' }),
];
/** Half the way from one cone to the other. */
const HALF = 13;
/** What there is to say, and how much of it: the number is as large as the cloth lets it be. */
const gate = (count: string, what: string): Model => model(() => {
  const [x, y0, y1] = [HALF - 1.3, 21, 27];
  const [n, gap, m] = [count.length * 0.56, 0.3, what.length * 0.25];
  const size = Math.min(4.7, (x * 2 - 2.6) / (n + gap + m));
  const all = size * (n + gap + m);
  const base = (y0 + y1) / 2 - size * 0.35;
  const front = (u: number, y: number): P3 => [u, y, 0.05];
  return [
    ...cone(-HALF), ...cone(HALF),
    ...box(-x + 0.4, x - 0.4, y0, y1, -0.05, 0.05, { tone: 'end', front: [
      { pts: quad(front, 0.75 - x, x - 0.75, y0 + 0.35, y1 - 0.35), ink: 'thin', close: true },
      ...steps(1 - x, x - 1, 9).flatMap((u) => [y0 + 0.17, y1 - 0.17].map((y) => ({ pts: quad(front, u - 0.07, u + 0.07, y - 0.07, y + 0.07), fill: 'lit' as const }))),
    ], back: [...lines((u, y) => [-u, y, -0.05], -x, x, y0, y1, 5)], more: (b) => {
      if (b.eye[2] < 0.06) return;
      say(b, count, [-all / 2, base, 0.06], size, 'word', { anchor: 'start' });
      say(b, what, [size * (n + gap) - all / 2, base, 0.06], size * 0.5, 'word', { anchor: 'start' });
    } }),
    ...wire(-HALF, HALF, y0, y1, -0.04, 0.04, [['detail', [-1, 1].flatMap((q) => [y0 + 0.2, y1 - 0.2].map((y): P3[] => [[q * (x - 0.4), y, 0], [q * (HALF - 1.2), y + (y > 24 ? 0.5 : -0.4), 0]]))]]),
  ];
}, 34, 30);
const GATE = new Map<string, Model>();
const gates = (f: Facts): [count: string, what: string][] => [[`${f.examples}`, 'examples'], [`${f.tools}`, 'free tools'], [`${f.morphs}`, 'icon morphs'], [`${f.icons}`, 'icons']];

/* ── The lake ──────────────────────────────────────────────────────────── */

/** Its shore, along the way and beside it: in and out, no two bays the same. */
const SHORE: P2[] = Array.from({ length: 110 }, (_, i): P2 => {
  const a = (i / 110) * 2 * Math.PI;
  const r = (1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2.4) + 0.025 * Math.sin(a * 9)) / (Math.abs(Math.cos(a)) ** 2.6 + Math.abs(Math.sin(a)) ** 2.6) ** (1 / 2.6);
  return [296 + 262 * r * Math.cos(a), 10 + 156 * r * Math.sin(a)];
});
const wet = ([s, z]: P2) => {
  let inside = false;
  for (let i = 0, j = SHORE.length - 1; i < SHORE.length; j = i++) { const [a, b] = [SHORE[i], SHORE[j]]; if (a[1] > z !== b[1] > z && s < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside; }
  return inside;
};
const REEDS: Plant[] = ['round', 'palm', 'bush', 'round', 'mango', 'grass', 'palm', 'round'];
const drawLake = (c: Ctx): Item[] => {
  const { pen, v, road, t, w } = c;
  const at = (k: number) => SHORE.map(([s, z]) => road.side(296 + (s - 296) * k, 10 + (z - 10) * k, 0.02));
  pen.path(face(v, at(1.028)), 'end');
  pen.path(face(v, at(1)), 'glass');
  pen.path(trace(v, at(1), true), 'detail');
  pen.path(trace(v, at(0.975), true), 'thin', 0.55);
  pen.path(trace(v, at(0.93), true), 'thin', 0.28);
  // The wind on it, in patches that wander.
  let [near, far] = ['', ''];
  const wind = t * 1.7;
  for (let i = 0; i < 150; i++) {
    const [s, z] = [296 + (hash(i) - 0.5) * 520, 10 + (((hash(i + 300) * 300 + wind * (0.6 + 0.6 * hash(i + 7))) % 300) - 150)];
    if (!wet([s, z]) || !wet([s, z + 9])) continue;
    const long = lerp(3, 13, hash(i + 90) ** 2);
    const run = trace(v, [road.side(s, z, 0.03), road.side(s + long * 0.4, z + 0.6, 0.03), road.side(s + long, z + 0.1, 0.03)]);
    if (i % 3) near += run; else far += run;
  }
  pen.path(near, 'thin', 0.5);
  pen.path(far, 'detail', 0.34);
  const out: Item[] = [];
  SHORE.forEach(([s, z], n) => {
    if (hash(n + 60) < 0.3) return;
    const [a, b] = [s + (hash(n) - 0.5) * 18, z + Math.sign(z) * (5 + 11 * hash(n + 11))];
    if (wet([a, b])) return;
    const kind = REEDS[n % REEDS.length];
    const it = plant(pen, v, w, kind, n + 400, road.side(a, b), kind === 'grass' ? 1.6 : kind === 'bush' ? 2.4 : lerp(7, 12, hash(n + 21)));
    if (it) out.push(it);
  });
  return out;
};
/** A long boat with an awning, somebody sitting in it, and one who rows at the back. */
const BOAT = model(() => {
  const plan: P2[] = [[-4.6, 0], [-3.2, 0.72], [0, 0.92], [3.2, 0.7], [5, 0], [3.2, -0.7], [0, -0.92], [-3.2, -0.72]];
  const roof = (u: number, z: number): P3 => [u, 2.25, z];
  return [
    ...prism(plan.map(([x, z]): P2 => [x * 0.86, z * 0.7]), -0.1, 0.62, { to: plan, tone: 'side' }),
    ...box(-1.7, 1.9, 0.63, 0.95, -0.55, 0.55, { tone: 'top' }),
    ...[-1.6, 1.8].flatMap((x) => [-0.6, 0.6].flatMap((z) => box(x - 0.04, x + 0.04, 0.63, 2.1, z - 0.04, z + 0.04, { tone: 'lit' }))),
    ...box(-2, 2.2, 2.1, 2.24, -0.86, 0.86, { tone: 'end', top: steps(-1.5, 1.7, 6).map((u) => thin(roof(u, -0.86), roof(u, 0.86))) }),
    ...turned(-3.5, 0, [[0.2, 0.6], [0.26, 1.2], [0.22, 1.62], [0.1, 1.7]], { n: 7, rings: [], tone: 'lit' }), ...turned(-3.5, 0, [[0.13, 1.72], [0.15, 1.9], [0.06, 2.04]], { n: 7, rings: [], tone: 'top' }),
    ...wire(-5.2, -3.4, 0, 1.6, 0.2, 1.4, [['detail', [[[-3.45, 1.35, 0.2], [-5.2, 0.05, 1.4]]]]]),
  ];
}, 10, 2.2);
const BOATS: [s: number, z: number, turn: number][] = [[118, -62, 24], [204, 58, -160], [300, -74, 200], [396, 66, 12], [470, -48, 70]];

/* ── The watch in the field ────────────────────────────────────────────── */

/** Metres from its middle to the edge of its dial. */
export const DIAL = 46;
export const FIELD: Spot = { s: 716, z: 4, turn: 0 };
/** How much of its own dial there is: none once the section's is on it. */
export const crop = { alpha: 1 };
/** A round of small ones outside it, smaller and smaller, as they are always found. */
const SATELLITES = Array.from({ length: 4 }, (_, q) => Array.from({ length: 5 }, (_, i): [a: number, d: number, r: number] => [q * 90 + 45 + (i - 2) * 13.5, 1.27 + 0.075 * Math.abs(i - 2) ** 1.5, [0.052, 0.075, 0.105, 0.075, 0.052][i]])).flat();
/** Corn, trodden flat along lines somebody has thought about. */
export function drawCrop(c: Ctx, spot: Spot) {
  const { pen, v, road } = c;
  const { at } = spotted(road, spot);
  const p = (a: number, r: number): P3 => at(r * DIAL * Math.sin(a * DEG), r * DIAL * Math.cos(a * DEG), 0.03);
  const round = (r: number, n = 60, a0 = 0, r0 = 0) => steps(0, 360, n).slice(0, n).map((a): P3 => { const o = p(a0, r0); const q = p(a, r); const z = p(0, 0); return [o[0] + q[0] - z[0], 0.03, o[2] + q[2] - z[2]]; });
  const ring = (a: number, b: number) => face(v, round(a)) + face(v, round(b).reverse());
  // The field it is in: rows, and a hedge round it.
  const half = DIAL * 1.95;
  const edge = [[-1, -0.94], [1, -1], [0.97, 1], [-1.03, 0.96]].map(([x, y]) => at(x * half, y * half, 0.02));
  pen.path(face(v, edge), 'ground');
  let rows = '';
  if (pen.lite < 2) for (let i = 1; i < 44; i++) { const q = i / 44; const mix = (a: P3, b: P3): P3 => [lerp(a[0], b[0], q), 0.02, lerp(a[2], b[2], q)]; rows += trace(v, [mix(edge[0], edge[1]), mix(edge[3], edge[2])]); }
  pen.path(rows, 'thin', 0.3);
  pen.path(trace(v, edge, true), 'detail', 0.8);
  // Lanes, as the tractor left them.
  pen.path([-0.5, 0.46].map((x) => trace(v, [at(x * half * 1.42, -half * 0.97, 0.02), at(x * half * 1.4, half * 0.97, 0.02)]) + trace(v, [at(x * half * 1.42 + 2, -half * 0.97, 0.02), at(x * half * 1.4 + 2, half * 0.97, 0.02)])).join(''), 'thin', 0.6);
  for (const [a, d, r] of SATELLITES) { pen.path(face(v, round(r, 22, a, d)), 'top'); pen.path(trace(v, round(r, 22, a, d), true), 'detail'); pen.path(trace(v, round(r * 0.5, 14, a, d), true), 'thin'); }
  pen.path(ring(1.13, 1.0), 'top');
  pen.path(trace(v, round(1.13), true) + trace(v, round(1.0), true), 'line');
  pen.path(trace(v, round(1.09), true) + trace(v, round(1.045), true), 'thin', 0.8);
  pen.path(face(v, round(1)), 'field');
  const o = crop.alpha;
  if (o <= 0.01) return;
  pen.path(steps(0, 360, 60).slice(0, 60).map((a) => trace(v, [p(a, 0.95), p(a, a % 30 ? 0.915 : 0.89)])).join(''), 'thin', o);
  const wedges = steps(0, 330, 11).flatMap((a) => (a % 90 ? [0] : [-3.4, 3.4]).map((q) => [p(a + q - 1.7, 0.66), p(a + q + 1.7, 0.66), p(a + q + 2, 0.86), p(a + q - 2, 0.86)]));
  pen.path(wedges.map((q) => face(v, q)).join(''), 'lit', o);
  pen.path(wedges.map((q) => trace(v, q, true)).join(''), 'detail', o);
  // Wheels within it, their teeth in one another.
  for (const [a, d, r, n] of [[214, 0.3, 0.24, 18], [82, 0.33, 0.17, 13], [338, 0.36, 0.13, 10]] as const) {
    const m = p(a, d);
    const turn = (n === 18 ? 1 : -1.38) * c.t * 6 + a;
    const g = (b: number, q: number): P3 => [m[0] + q * r * DIAL * Math.cos((b + turn) * DEG), 0.03, m[2] + q * r * DIAL * Math.sin((b + turn) * DEG)];
    const teeth = steps(0, 360, n).slice(0, n).flatMap((b) => { const s = 360 / n; return [g(b, 0.86), g(b + s * 0.12, 1), g(b + s * 0.42, 1), g(b + s * 0.54, 0.86)]; });
    pen.path(face(v, teeth), 'end', o);
    pen.path(trace(v, teeth, true) + trace(v, steps(0, 360, 20).map((b) => g(b, 0.2))), 'detail', o);
    pen.path([0, 72, 144, 216, 288].map((b) => trace(v, [g(b, 0.2), g(b, 0.86)])).join('') + trace(v, steps(0, 360, 26).map((b) => g(b, 0.72))), 'thin', o);
  }
  const time = 10.15 + c.t / 3600;
  const hand = (a: number, long: number, fat: number) => [p(a + 180, 0.12), p(a - 90, fat), p(a, long), p(a + 90, fat)];
  for (const [a, l, f] of [[time * 30, 0.52, 0.05], [(time % 1) * 360, 0.82, 0.036]]) { const q = hand(a, l, f); pen.path(face(v, q), 'side', o); pen.path(trace(v, q, true), 'line', o); }
  // From the lake it is only a streak on the ground: its hand goes round for whoever looks down on it.
  const over = o * part(v.shot.pitch, 14, 30);
  pen.path(trace(v, [p(c.t * 6 + 180, 0.2), p(c.t * 6, 0.88)]), 'red', over);
  pen.path(face(v, steps(0, 360, 14).map((a) => p(a, 0.035))), 'red-fill', over);
}

/* ── The scene ─────────────────────────────────────────────────────────── */

const HOMES: Parameters<typeof places>[1] = [[34, 128, 1, 12], [250, -238, 0, 30], [430, 226, 2, -14], [610, -96, 1, 24], [820, 150, 0, 10], [900, -130, 2, -30]];
const kept = (p: P3) => {
  const { at } = RACE.road;
  // The way is as good as straight: near enough along it, and beside it.
  const h = at(300).h * DEG;
  const o = at(300).p;
  const [s, z] = [300 + (p[0] - o[0]) * Math.cos(h) + (p[2] - o[2]) * Math.sin(h), (p[2] - o[2]) * Math.cos(h) - (p[0] - o[0]) * Math.sin(h)];
  return wet([296 + (s - 296) * 0.86, 10 + (z - 10) * 0.76]) || Math.max(Math.abs(s - FIELD.s), Math.abs(z - FIELD.z)) < DIAL * 2.3 || HOMES.some(([a, b]) => Math.hypot(s - a, z - b) < 64);
};
export const RACE: Scene = {
  id: 'boards', run: [[0, -26], [0.13, 26], [0.74, 470], [0.9, 676], [1, 812]], lane, lean: 66, sway: [0.74, 0.3],
  road: makeRoad(860),
  high: (s) => lerp(lerp(64, 12.6, soft(part(s, -10, 124))), 58, soft(part(s, 446, 660))),
  stops: [[1, 'A watch in a field', 716]],
  keys: [
    { q: 0.12, at: [2, 0, -4], yaw: 50, pitch: 12, dist: 34, size: 36, cx: 0.48, cy: 0.52 },
    { q: 0.23, at: [6, 1, 0], yaw: 88, pitch: 9, dist: 27, size: 40, cx: 0.5, cy: 0.58 },
    // Low until the last gate is behind you too: any higher and you would go through its cloth.
    { q: 0.732, at: [6, 1, 0], yaw: 92, pitch: 8, dist: 27, size: 40, cx: 0.5, cy: 0.58 },
    { q: 0.79, at: [20, -5, 0], yaw: 90, pitch: 24, dist: 58, size: 21, cx: 0.5, cy: 0.6 },
    { q: 0.86, at: [30, -14, 0], yaw: 90, pitch: 52, dist: 120, size: 10.5, cx: 0.5, cy: 0.54 },
  ],
  late: 0.09,
  from: (r) => surfaceOf(RACE.road, SHEET_2, r.shape),
  to: (r) => dialed(RACE.road, FIELD, r, DIAL),
  draw: (c) => {
    const { road, s, q } = c;
    airs(c);
    crop.alpha = 1;
    if (!c.slides) smoke.much = 1 - part(q, 0.93, 0.985);
    const trees = land(c, { seed: 2, turn: 8, birds: true, bare: kept, road: false, trees: 0.34 });
    const all: Item[] = [...trees];
    if (s < 660) all.push(...drawLake(c));
    if (s > 200) { drawCrop(c, FIELD); c.lift('to'); }
    paint(c, [
      ...all, ...places(c, HOMES), ...(s < 60 ? [stand(c, SHEET_2, 'from')] : []),
      ...gates(c.facts).flatMap(([count, what], i): Item[] => {
        const d = GATES[i];
        if (s > d + 60 || s < d - 520) return [];
        const key = `${count} ${what}`;
        const m = GATE.get(key) ?? GATE.set(key, gate(count, what)).get(key)!;
        const at = road.side(d, lane(d), 0.1 * Math.sin(c.t + i));
        return [{ depth: c.v.turn(at)[2], draw: () => drawModel(c.pen, c.v, m, { at, heading: road.at(d).h + 90 }) }];
      }),
      ...BOATS.filter(([d]) => s < d + 90).map(([d, z, turn], i): Item => {
        const at = road.side(d + 5 * Math.sin(c.t * 0.05 + i), z, 0.08 * Math.sin(c.t * 0.9 + i * 2));
        return { depth: c.v.turn(at)[2], draw: () => { c.pen.path(trace(c.v, [-1, 0, 1].map((k) => placed({ at, heading: turn }).pt([-6 - Math.abs(k) * 5, 0, k * 2.4]))), 'thin', 0.7); drawModel(c.pen, c.v, BOAT, { at, heading: road.at(d).h + turn }); } };
      }),
      ...clouds(c, { every: 170, seed: 2, y: [84, 128], z: [120, 330], r: [30, 60], from: 40, until: 560 }),
    ]);
  },
};
