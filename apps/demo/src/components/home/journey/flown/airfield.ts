import { banner, BEACON, drawRunway, fit, lump, once, page, vault, wind, WINDSOCK } from '../aloft';
import { box, mark, pane, quad, thin, uprights, wire, type Dab, type On } from '../built';
import { FEET, type Ctx, type Scene } from '../film';
import { type Item, makeRoad, type Road } from '../land';
import { drawPlane } from '../plane';
import { card, say, type Sheet } from '../posters';
import { paint, smoke, thing } from '../props';
import { drawModel, model, type Model, placed, type Pose, type Solid, steps } from '../solid';
import { DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { airs, hung } from './air';
import { clouds, land } from './below';
import { board, CHIP_AT, chipOf, laidAt } from './board';

/* ── The hangar ────────────────────────────────────────────────────────── */

/** Two doors as wide as what they close, on rails before it, and all the light there is inside. */
const shed = once((shape) => {
  const { wide, high } = fit(25, shape, 13);
  const s: Sheet = { x: 0, y: high / 2 + 0.3, z: 0.02, wide, high };
  const [w, top] = gap(s);
  const half = w * 2 + 2.4;
  const [eave, rise, deep] = [top + 2, half * 0.24, 46];
  const arch = steps(180, 0, 18).map((a): P2 => [half * Math.cos(a * DEG), eave + rise * Math.sin(a * DEG)]);
  const roof = (x: number) => eave + rise * Math.sqrt(Math.max(0, 1 - (x / half) ** 2));
  const on: On = (u, y) => [u, y, 0];
  const r = rise * 0.62;
  const sun = (a: number, q = 1): P3 => on(q * r * 1.7 * Math.cos(a * DEG), eave + 0.6 + q * r * Math.sin(a * DEG));
  return { face: s, model: model(() => [
    ...vault([[-half, 0], ...arch, [half, 0]], -deep, 0, [pane((u, y) => [-u, y, -deep], -3, 3, 0, 4.6, 'end')], [
      ...steps(-half + 1.4, half - 1.4, Math.round(half * 1.1)).map((x) => thin(on(x, Math.abs(x) < r * 1.72 ? eave + 0.6 + r * Math.sqrt(Math.max(0, 1 - (x / (r * 1.72)) ** 2)) : top + 0.7), on(x, roof(x) - 0.16))),
      // What it is dark behind, and over it a window like half a wheel.
      { pts: quad(on, -w, w, 0, top), fill: 'glass', ink: 'line', close: true },
      { pts: steps(180, 0, 14).map((a) => sun(a)), fill: 'lit', ink: 'line', close: true }, { pts: steps(180, 0, 12).map((a) => sun(a, 0.5)), ink: 'line' },
      ...[30, 60, 90, 120, 150].map((a) => mark(sun(a, 0.5), sun(a))),
    ] as Dab[], steps(-deep, 0, 11).slice(1, 11)),
    { ...lump(-wide / 2, wide / 2, 0.3, high + 0.3, 0.01, 0.03, page(s, card(s, 'New engine', 'same plane'))) },
    // The rail the doors hang on, and lamps along it.
    ...box(-half + 0.6, half - 0.6, top, top + 0.55, 0.02, 1.0),
    ...steps(-half + 3, half - 3, 5).flatMap((x) => [...box(x - 0.42, x + 0.42, top + 1.1, top + 1.34, 0.9, 1.7, { under: [{ pts: [[x - 0.34, top + 1.1, 1], [x + 0.34, top + 1.1, 1], [x + 0.34, top + 1.1, 1.62], [x - 0.34, top + 1.1, 1.62]], fill: 'lit' }] }), ...wire(x - 0.05, x + 0.05, top + 1.2, top + 1.9, 0, 1.3, [['detail', [[[x, top + 1.9, 0], [x, top + 1.9, 0.9], [x, top + 1.34, 1.2]]]]])]),
  ], half * 2, eave + rise) };
});
/** Half as wide as the way in is, and its top. */
function gap(s: Sheet): P2 { return [Math.max(s.wide, 14) / 2 + 0.7, s.high + 0.9]; }
const LEAVES = new Map<string, [left: Model, right: Model]>();
const leaves = (s: Sheet) => {
  const key = s.wide.toFixed(2);
  let l = LEAVES.get(key);
  if (!l) {
    const [w, top] = gap(s);
    const leaf = (word: string, q: number) => model((): Solid[] => {
      const [y1, z] = [top - 0.05, 0.74];
      const on: On = (u, y) => [u, y, z];
      const n = Math.max(2, Math.round(w / 3.4));
      const size = Math.min(3.8, (w - 1.6) / (word.length * 0.6));
      return box(-w / 2, w / 2, 0.08, y1, 0.3, z, { tone: 'side', front: [
        ...uprights(on, -w / 2, w / 2, 0.08, y1, n).map((m) => ({ ...m, ink: 'line' as const })), ...uprights(on, -w / 2, w / 2, 1.5, y1 * 0.62, n * 5),
        mark(on(-w / 2, 1.5), on(w / 2, 1.5)), mark(on(-w / 2, y1 * 0.62), on(w / 2, y1 * 0.62)),
        // Panes along the top, and stripes along the foot of it.
        ...Array.from({ length: n * 2 }, (_, i) => { const u = lerp(-w / 2, w / 2, (i + 0.5) / (n * 2)); const d = (w / (n * 2)) * 0.36; return [pane(on, u - d, u + d, y1 * 0.68, y1 * 0.92, 'lit'), thin(on(u, y1 * 0.68), on(u, y1 * 0.92)), thin(on(u - d, y1 * 0.8), on(u + d, y1 * 0.8))]; }).flat(),
        ...steps(-w / 2, w / 2 - 1, Math.round(w)).filter((_, i) => i % 2 === 0).map((u): Dab => ({ pts: [on(u, 0.2), on(u + 0.7, 0.2), on(Math.min(w / 2, u + 1.5), 1.3), on(Math.min(w / 2, u + 0.8), 1.3)], fill: 'lit' })),
      ], more: (b) => { if (b.eye[2] > z) say(b, word, [q * (w / 2 - 0.8), y1 * 0.27, z + 0.01], size, 'word', { anchor: q > 0 ? 'end' : 'start' }); } });
    }, w, top);
    LEAVES.set(key, l = [leaf('ENGINE', 1), leaf('SHOP', -1)]);
  }
  return l;
};
/** The hangar, and its doors `open` so far; the page is inside, so they go by before it. */
const drawShed = (c: Ctx, pose: Pose, open: number, side: 'from' | 'to'): Item => ({ depth: c.v.turn(placed(pose).pt([0, 6, -8]))[2], draw: () => {
  const k = shed(c.shape);
  drawModel(c.pen, c.v, k.model, pose);
  c.lift(side);
  if (open > 0.998) return;
  const [w] = gap(k.face);
  const [left, right] = leaves(k.face);
  const o = placed(pose);
  const slid = w / 2 + open * (w + 0.5);
  drawModel(c.pen, c.v, left, { ...pose, at: o.pt([-slid, 0, 0]) });
  drawModel(c.pen, c.v, right, { ...pose, at: o.pt([slid, 0, 0]) });
} });

/* ── The field by night ────────────────────────────────────────────────── */

const WIDE = 12.4;
/** Its lamps: along both edges, across both ends, and out before it a light that runs to it. */
const lampsOf = (c: Ctx, from: number, until: number) => {
  const { pen, v, road, t, w, h } = c;
  let [pale, red, run] = ['', '', ''];
  const dot = (s: number, z: number, y = 0.4) => { const q = v.turn(road.side(s, z, y)); if (q[2] > v.near) return ''; const [x, yy] = v.flat(q); return x < 0 || x > w || yy < 0 || yy > h ? '' : `M${x.toFixed(1)} ${yy.toFixed(1)}h.01`; };
  for (let s = from; s <= until; s += 15) for (const z of [-WIDE, WIDE]) if (!(z > 0 && s > from + 296 && s < from + 344)) pale += dot(s, z);
  for (let z = -WIDE; z <= WIDE; z += 2.2) { pale += dot(from - 1, z); red += dot(until + 1, z); }
  for (let i = 0; i < 9; i++) {
    const s = from - 14 - i * 12;
    const lit = Math.floor(t * 12) % 14 === 8 - i;
    for (const z of i % 3 === 0 ? [-6, -4, -2, 0, 2, 4, 6] : [-1.4, 0, 1.4]) if (lit) run += dot(s, z, 0.8); else pale += dot(s, z, 0.8);
  }
  // Two and two beside where you come down: white over red, and you are right.
  for (const z of [-20, -18, -16, -14]) if (z < -17) pale += dot(from + 62, z, 0.7); else red += dot(from + 62, z, 0.7);
  pen.path(pale, 'star-big');
  pen.path(red, 'glow');
  pen.path(run, 'heavy');
};
/** Its light goes round: a long wedge, flat over the ground. */
const sweep = (c: Ctx, s: number, z: number): Item => {
  const { pen, v, road, t } = c;
  const o = road.side(s, z, 11.4);
  return { depth: v.turn(o)[2] + 0.5, draw: () => {
    const a = t * 0.55;
    for (const turn of [0, Math.PI]) {
      const p = (d: number, q: number): P3 => [o[0] + d * Math.cos(a + turn + q), o[1] - d * 0.02, o[2] + d * Math.sin(a + turn + q)];
      pen.path(face(v, [o, p(150, -0.075), p(168, 0), p(150, 0.075)]), 'beam', 0.5);
    }
  } };
};
const parked = (c: Ctx, s: number, z: number, turn: number): Item => { const at = c.road.side(s, z, FEET); return { depth: c.v.turn(at)[2], draw: () => drawPlane(c.pen, c.v, { at, heading: c.road.at(s).h + turn }, 0) }; };
/** What stands beside the runway wherever that starts. */
const field = (c: Ctx, from: number, night: boolean): Item[] => [
  thing(c, WINDSOCK, from + 96, -27), thing(c, BEACON, from + 214, -48, 90), ...(night ? [sweep(c, from + 214, -48)] : []),
  parked(c, from + 292, 41, 244), parked(c, from + 354, 41.5, 262),
];

/* ── 7. Down to it, and up to the doors ────────────────────────────────── */

const down = makeRoad(1100);
/** The chip you leave stands at nought; the runway starts here, and the hangar is where the way off it ends. */
const [FIELD, SHED] = [236, 674];
const shedAt = (road: Road, s: number, z: number): Pose => ({ at: road.side(s, z), heading: road.at(s).h + 90 });
export const AIRFIELD: Scene = {
  id: 'charge', road: down, lean: 26,
  lane: (s) => 34 * soft(part(s, FIELD + 268, FIELD + 346)),
  // The camera does not turn with it on the ground.
  sway: [1, 0.2],
  run: [[0, -58], [0.2, 60], [0.5, 336], [0.78, 548], [1, 622]],
  high: (s) => lerp(FEET, 97, 1 - soft(part(s, -60, FIELD + 92)) ** 0.82),
  stops: [[0.49, 'Clear to land', FIELD + 92], [1, 'New engine, same plane', SHED]],
  keys: [
    { q: 0.17, at: [14, -26, 0], yaw: 86, pitch: 40, dist: 96, size: 13, cx: 0.5, cy: 0.52 },
    { q: 0.35, at: [16, -4, 0], yaw: 84, pitch: 15, dist: 50, size: 25, cx: 0.5, cy: 0.58 },
    { q: 0.52, at: [3, 0, 0], yaw: 58, pitch: 6, dist: 30, size: 40, cx: 0.5, cy: 0.66 },
    { q: 0.7, at: [4, 1, 0], yaw: 70, pitch: 8, dist: 33, size: 36, cx: 0.48, cy: 0.68 },
    { q: 0.83, at: [22, 5, 0], yaw: 88, pitch: 5, dist: 62, size: 21, cx: 0.5, cy: 0.6 },
  ],
  from: (r) => hung(laidAt(down, 0, 0), chipOf(r.shape).face),
  to: (r) => hung(shedAt(down, SHED, 34), shed(r.shape).face),
  late: 0.3,
  draw: (c) => {
    const { s, q, pen, v } = c;
    airs(c);
    land(c, { seed: 7, bare: () => true, road: false, ridges: 0.8, far: 0.5 });
    const all: Item[] = s < 330 ? board(c, CHIP_AT, 'from') : [];
    drawRunway(pen, v, down, FIELD, FIELD + 640);
    // On from the apron to the doors.
    pen.path(face(v, ([[FIELD + 372, 24], [SHED + 2, 8], [SHED + 2, 60], [FIELD + 372, 44]] as P2[]).map(([d, z]) => down.side(d, z, 0.01))), 'ground');
    pen.path(trace(v, [down.side(FIELD + 372, 34, 0.02), down.side(SHED, 34, 0.02)]), 'detail');
    lampsOf(c, FIELD, FIELD + 640);
    paint(c, [...all, ...field(c, FIELD, true), drawShed(c, shedAt(down, SHED, 34), soft(part(q, 0.68, 0.9)), 'to')]);
  },
};

/* ── 8. Off again, with a cloth in tow ─────────────────────────────────── */

const up = makeRoad(1200, (s) => (s > 330 ? 0.075 * Math.sin((s - 330) / 96) : 0));
/** Where the runway starts, and where the rope waits between two poles. */
const [AGAIN, PICK] = [-250, 214];
const SHED_2 = { s: -16, z: -46 };
const shed2 = (): Pose => ({ at: up.side(SHED_2.s, SHED_2.z), heading: up.at(SHED_2.s).h - 6 });
/** The cloth: on the grass until the rope goes, up off it behind the plane, and then where the plane was a moment ago. */
const clothAt = (car: Pose, s: number): Pose => {
  const lies = up.side(PICK - 4, 21, 0.2);
  const tail = placed(car).pt([-5.05, 0.2, 0]);
  const u = part(s, PICK, PICK + 34);
  const stands = soft(part(s, PICK + 6, PICK + 96));
  return { at: [0, 1, 2].map((i) => lerp(lies[i], tail[i], i === 1 ? u : soft(u))) as P3, heading: up.at(s < PICK ? PICK : lerp(PICK, s - 14, u)).h, roll: -88 * (1 - stands), pitch: 11 * Math.sin(Math.PI * part(s, PICK, PICK + 130)) };
};
/** Two poles and what hangs between them. */
const POLES = model(() => [
  ...[-3.4, 3.4].flatMap((x) => box(x - 0.09, x + 0.09, 0, 5.6, -0.09, 0.09, { tone: 'lit' })),
  ...wire(-3.4, 3.4, 4.6, 5.6, -0.05, 0.05, [['red', [steps(-1, 1, 10).map((u): P3 => [3.4 * u, 5.5 - 0.7 * (1 - u * u), 0])]]]),
  ...[-3.4, 3.4].flatMap((x) => wire(x - 0.05, x + 1.1, 4.4, 5.6, -0.02, 0.02, [['red', [[[x, 5.6, 0], [x + 0.95, 5.3, 0], [x, 5.0, 0]]]]])),
], 8, 5.6);
export const TOW: Scene = {
  id: 'toll', road: up, lane: (s) => 21 * soft(part(s, 70, PICK - 14)) * (1 - soft(part(s, PICK + 40, 380))), lean: 34,
  run: [[0, -40], [0.16, 24], [0.5, 262], [0.86, 610], [1, 704]],
  high: (s) => lerp(lerp(FEET, 8.2, soft(part(s, 62, 150))), 78, soft(part(s, PICK + 4, 520))),
  stops: [[0.42, 'A rope between two poles', PICK], [1, 'In tow, counted live', 704]],
  keys: [
    { q: 0.17, at: [6, 1, 3], yaw: 112, pitch: 9, dist: 36, size: 32, cx: 0.5, cy: 0.66 },
    { q: 0.36, at: [6, 1, 0], yaw: 74, pitch: 8, dist: 36, size: 32, cx: 0.48, cy: 0.62 },
    { q: 0.52, at: [-4, -2, 0], yaw: 60, pitch: 12, dist: 48, size: 24, cx: 0.52, cy: 0.5 },
    { q: 0.74, at: [-14, 0, 0], yaw: 18, pitch: 5, dist: 56, size: 20, cx: 0.54, cy: 0.5 },
  ],
  from: (r) => hung(shed2(), shed(r.shape).face),
  to: (r, car, s) => hung(clothAt(car, s), banner(r.shape).face),
  draw: (c) => {
    const { s, q, pen, v, car } = c;
    airs(c, lerp(1, 0, soft(part(q, 0.74, 0.94))));
    const trees = land(c, { seed: 8, turn: 9, birds: true, road: false, river: { s: 560, turn: -16, wide: 60, seed: 2 }, bare: ([x, , z]) => x < 470 && Math.abs(z) < 118 && x > -330 });
    drawRunway(pen, v, up, AGAIN, AGAIN + 580);
    pen.path(face(v, ([[-66, -12], [40, -12], [26, SHED_2.z + 6], [-52, SHED_2.z + 2]] as P2[]).map(([d, z]) => up.side(d, z, 0.01))), 'ground');
    lampsOf(c, AGAIN, AGAIN + 580);
    const cloth = banner(c.shape);
    const pose = clothAt(car, s);
    // It flaps hardest while it is being pulled up.
    if (s < PICK) wind.much = 0.12;
    // One thing at a time behind it: the smoke stops when the rope goes.
    smoke.much = 1 - part(s, PICK - 6, PICK + 26);
    const mid = placed(pose).pt([cloth.face.x, 0, 0]);
    paint(c, [
      ...trees, ...(s < 260 ? [drawShed(c, shed2(), 1, 'from')] : []), ...field(c, AGAIN, false),
      ...(s < PICK + 60 ? [thing(c, POLES, PICK, 21, 90)] : []),
      { depth: v.turn(mid)[2], draw: () => { drawModel(pen, v, cloth.model, pose); c.lift('to'); } },
      ...clouds(c, { every: 120, seed: 8, y: [86, 132], z: [90, 300], r: [28, 60], from: 180 }),
    ]);
  },
};
