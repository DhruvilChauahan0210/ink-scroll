/**
 * What the bridge is made of, in the journey's own solids: a deck on its edge
 * beams, piers in the river with bearings on them, a mast whose legs go down
 * beside the road into footings of their own, and the ghat it lands on. Nothing
 * floats: each part touches what carries it, from wherever you look.
 */

import { DECK, edgeLine, type Mast, ROAD, type Side, TAPER } from '../art/bridge';
import { facet } from './built';
import { hash } from './land';
import { block, brick, drawModel, line, model as solid, type Corner, type Mark, type Model, type Solid } from './solid';
import { face, lerp, trace, type P3, type Pen, type View } from './stage';

export const WATER = -5;
/** The deck's underside, and the top of what its bearings stand on. */
export const UNDER = -1.3;
const SEAT = UNDER - 0.32;
/** Where the far bank's top is, and its foot in the water. */
export const BANK = 6;
const FOOT = 1.2;
/** The deck runs a little way onto it. */
const END = BANK + 0.2;
/** The river's other side, and how far along it you can see. */
const [OVER, LONG] = [-126, 600];

/** A closed shape between two rings of corners, one over the other. */
const hexa = ([a, b]: [P3[], P3[]], marks: Record<number, Mark[]> = {}): Solid => {
  const all = [...a, ...b];
  const mid = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length) as P3;
  const faces = [a, b, ...a.map((_, i) => [a[i], a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]])].map((pts) => facet(pts, mid));
  for (const [i, list] of Object.entries(marks)) faces[+i + 2].strokes.push(...list);
  return { faces };
};
/** Its lines are never let go: on a phone the whole bridge is as small as a car far off. */
const model = (make: () => Solid[], long: number, tall: number) => solid(make, long, tall, true);
const flat = (x: number, z: number, y0: number, y1: number, a: number, b: number, marks: Mark[] = []) => brick(x - a, x + a, y0, y1, z - b, z + b, { side: marks });
/** Rubber and steel between a beam and what carries it. */
const bearings = (x: number, at: number[]) => at.flatMap((z) => flat(x, z, SEAT, UNDER, 0.34, 0.42));

/** A pier: a cap at the waterline, two columns, a crosshead, and four bearings. */
export const PIER = model(() => {
  const head: Corner[] = [[-0.85, SEAT - 1, 4.2], [0.85, SEAT - 1, 4.2], [1.05, SEAT - 0.42, 6.7], [1.05, SEAT, 6.7], [-1.05, SEAT, 6.7], [-1.05, SEAT - 0.42, 6.7]];
  return [
    ...block(head), ...bearings(0, [-5.6, -2, 2, 5.6]),
    ...[-2.9, 2.9].flatMap((z) => flat(0, z, WATER + 0.8, SEAT - 1, 0.75, 0.95, [line([[-0.32, WATER + 0.8, 0.95], [-0.32, SEAT - 1, 0.95]], 'thin'), line([[0.32, WATER + 0.8, 0.95], [0.32, SEAT - 1, 0.95]], 'thin')])),
    ...flat(0, 0, WATER - 0.7, WATER + 0.8, 1.9, 4.9, [line([[-1.9, WATER + 0.36, 4.9], [1.9, WATER + 0.36, 4.9]], 'thin')]),
  ];
}, 4, 1);
/** Piers go under the road every half span, from the river's near side to the last one before the mast. */
export const piersAt = (span: number) => [-2.5, -2, -1.5, -1, -0.5].map((k) => k * (span + 1.5));

/** The deck: one slab on two edge beams, with a stiffener under each cable. */
export const deckOf = (landings: number[]) => model(() => brick(-114, END, UNDER, 0, -DECK, DECK, { side: [
  line([[-114, -0.42, DECK], [END, -0.42, DECK]]),
  ...landings.map((x) => line([[x, -0.42, DECK], [x, UNDER, DECK]])),
] }), 10, 2);
/** Along each edge a kerb to hang the cables from, and a post where the bridge ends; that stands on the bank. */
const POST = BANK - 0.7;
const edgeOf = (side: Side) => model(() => [
  ...flat(-55, side * (DECK - 0.25), 0, 0.3, 59.5, 0.25),
  ...flat(POST, side * (DECK + 0.7), 0, 1.3, 0.8, 0.68),
  ...flat(POST, side * (DECK + 0.7), 1.3, 1.56, 1, 0.88),
], 10, 2);
const EDGES: Record<Side, Model> = { 1: edgeOf(1), [-1]: edgeOf(-1) };
const STAND = model(() => flat(POST, DECK + 0.7, -2.4, 0, 0.8, 0.68), 2, 1);

/** The mast in its parts, its legs as far up as `rise`. */
export const mastOf = (m: Mast, rise = 1) => {
  const leg = (side: Side) => model(() => {
    const [flank, front] = [0, 1].map((k) => m.joints(side).filter((_, i) => i % 2 === k).map((s) => line(s, 'thin')));
    return [hexa(m.leg(side, rise), rise < 1 ? {} : { 0: flank, 3: front })];
  }, 4, 12);
  const cap = (side: Side) => {
    const [a, b] = [m.foot(WATER + 0.8, 0, side, 1), m.foot(WATER + 0.8, 1, side, 0)];
    return model(() => flat((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, WATER - 0.7, WATER + 0.8, (b[0] - a[0]) / 2 + 0.7, Math.abs(b[2] - a[2]) / 2 + 0.7), 4, 1);
  };
  /** Under the road from leg to leg: what the deck rests on there. */
  const [y0, y1] = [SEAT - 1.35, SEAT];
  const [low, high] = [y0, y1].map((y) => [m.foot(y, 0, 1, 1), m.foot(y, 1, 1, 1), m.foot(y, 1, -1, 1), m.foot(y, 0, -1, 1)]);
  const x = (high[0][0] + high[1][0]) / 2;
  return {
    legs: { 1: leg(1), [-1]: leg(-1) },
    caps: { 1: cap(1), [-1]: cap(-1) },
    beam: model(() => [hexa([low, high]), ...bearings(x, [-5.6, -2, 2, 5.6])], 4, 1),
    tie: model(() => [hexa(m.tie)], 4, 20),
    head: model(() => [hexa(m.head)], 4, 40),
  };
};
export type MastSolids = ReturnType<typeof mastOf>;

const HERE = { at: [0, 0, 0] as P3 };
export const put = (pen: Pen, v: View, m: Model, x = 0, opacity = 1) => drawModel(pen, v, m, x ? { at: [x, 0, 0] } : HERE, { opacity });

/** The river, from one bank to the other: calm, with the light on it here and there. */
export function drawWater(pen: Pen, v: View, t: number, near: number) {
  pen.path(face(v, [[OVER + 5, WATER, -LONG], [FOOT, WATER, -LONG], [FOOT, WATER, 160], [OVER + 5, WATER, 160]]), 'page');
  // Where the road came from.
  const [a, b]: P3[][] = [[[OVER, 0, -LONG], [OVER, 0, 60]], [[OVER + 5, WATER, 60], [OVER + 5, WATER, -LONG]]];
  pen.path(face(v, [...a, ...b]), 'end');
  pen.path(trace(v, a), 'detail', 0.6);
  let [calm, fine] = ['', ''];
  for (let i = 0; i < 84; i++) {
    const z = lerp(-110, near, hash(i + 40));
    const x = lerp(-104, FOOT - 6, hash(i)) + Math.sin(t * 0.35 + i * 2.1) * 0.5;
    const long = lerp(1.2, 6.5, hash(i + 90) ** 2);
    const d = trace(v, [[x, WATER, z], [x + long, WATER, z]]);
    if (i % 3) fine += d; else calm += d;
  }
  pen.path(fine, 'thin', 0.55);
  pen.path(calm, 'detail', 0.3);
}
/** The water's own line round what stands in it. */
export const wake = (v: View, x: number, z: number, a: number, b: number) =>
  trace(v, [[x - a, WATER + 0.02, z + b], [x + a, WATER + 0.02, z + b]]) + trace(v, [[x - a - 0.9, WATER, z + b + 0.7], [x + a * 0.4, WATER, z + b + 0.7]]) + trace(v, [[x - a * 0.2, WATER, z + b + 1.5], [x + a + 1.1, WATER, z + b + 1.5]]);

/** The far bank: steps down to the water beside the bridge, and grass past them. */
const [GHAT0, GHAT1, STEPS] = [-26, 38, 6];
export function drawBank(pen: Pen, v: View) {
  const slope = (z0: number, z1: number) => face(v, [[FOOT, WATER, z0], [BANK, 0, z0], [BANK, 0, z1], [FOOT, WATER, z1]]);
  pen.path(slope(-LONG, GHAT0) + slope(GHAT1, 160), 'field');
  pen.path(trace(v, [[BANK, 0, -LONG], [BANK, 0, GHAT0], [FOOT, WATER, GHAT0], [FOOT, WATER, -LONG]]) + trace(v, [[BANK, 0, 160], [BANK, 0, GHAT1], [FOOT, WATER, GHAT1], [FOOT, WATER, 160]]), 'detail', 0.7);
  let [treads, risers, lines] = ['', '', ''];
  const [run, rise] = [(BANK - FOOT) / STEPS, -WATER / STEPS];
  for (let i = STEPS - 1; i >= 0; i--) {
    const [x, y] = [FOOT + i * run, WATER + i * rise];
    treads += face(v, [[x, y + rise, GHAT0], [x + run, y + rise, GHAT0], [x + run, y + rise, GHAT1], [x, y + rise, GHAT1]]);
    risers += face(v, [[x, y, GHAT0], [x, y + rise, GHAT0], [x, y + rise, GHAT1], [x, y, GHAT1]]);
    lines += trace(v, [[x, y + rise, GHAT0], [x, y + rise, GHAT1]]);
  }
  pen.path(treads, 'side');
  pen.path(risers, 'end');
  pen.path(lines + trace(v, [[FOOT, WATER, GHAT0], [FOOT, WATER, GHAT1]]), 'detail', 0.6);
}

/** The road on the deck: its lanes, and the outer one coming in before the mast. `x` is where you are looking. */
export function drawLanes(pen: Pen, v: View, x: number) {
  pen.path(face(v, [[-114, 0, 0.5 - DECK], [END, 0, 0.5 - DECK], [END, 0, DECK - 0.5], [-114, 0, DECK - 0.5]]), 'ground');
  const bend = [-114, ...TAPER, END];
  let [edge, hatch, near, far] = ['', '', '', ''];
  for (const side of [-1, 1]) {
    edge += trace(v, bend.map((d): P3 => [d, 0, side * edgeLine(d)]));
    // Painted out, where nobody drives any more.
    for (let d = -8; d < END - 1; d += 1.8) hatch += trace(v, [[d, 0, side * (edgeLine(d) + 0.3)], [d - (ROAD - edgeLine(d)) * 0.7, 0, side * (ROAD - 0.1)]]);
  }
  for (const z of [-1, 0, 1]) for (let k = -12; k < 1; k++) {
    const d = k * 9;
    if (z && d > -18) continue;
    const at = z * 3.45;
    if (Math.abs(d - x) < 46) near += face(v, [[d, 0, at - 0.075], [d + 3.4, 0, at - 0.075], [d + 3.4, 0, at + 0.075], [d, 0, at + 0.075]]);
    else far += trace(v, [[d, 0, at], [d + 3.4, 0, at]]);
  }
  pen.path(edge, 'line');
  pen.path(hatch, 'detail', 0.45);
  pen.path(near, 'lit');
  pen.path(far, 'thin');
}

/** One edge of the deck: its kerb, the rail on it, and the post it ends in, seen from the river down to the bank. */
export function drawEdge(pen: Pen, v: View, side: Side, outside = false) {
  if (outside) put(pen, v, STAND);
  put(pen, v, EDGES[side]);
  const z = side * (DECK - 0.25);
  const [from, to] = [-108, BANK - 1.5];
  let posts = '';
  for (let x = to - 0.4; x > from; x -= 2.8) posts += trace(v, [[x, 0.3, z], [x, 1.05, z]]);
  pen.path(posts, 'thin', 0.8);
  pen.path(trace(v, [[from, 1.05, z], [to, 1.05, z]]), 'detail', 0.75);
}

/** The whole bridge as one screen has it: worked out once, and again when the screen changes. */
export const builtOf = (m: Mast) => ({ mast: m, solids: mastOf(m), deck: deckOf(m.landings), piers: piersAt(-m.landings[m.landings.length - 1]) });
export type Bridged = ReturnType<typeof builtOf>;
/** Whoever is on the deck: how far from the middle, how near the camera. */
export type Rider = { z: number; depth: number; draw: () => void };
/** Whoever is in the air by it, `x` along it: past all of it, under the deck, or this side of everything. */
export type Flyer = { x: number; draw: (where: 'past' | 'under' | 'over') => void };
/** Whether you are out over the river; else you are on the road. */
export const afloat = (v: View) => v.eye[2] > DECK - 0.3;

/**
 * All of it, from the far end to the near one. The camera is always over the
 * road, on the river's side of it or behind the car, never past the mast's far
 * leg: that leg, and what is under the deck, come first; the near leg last, or
 * with them once you are on the road yourself.
 */
export function drawBridge(pen: Pen, v: View, b: Bridged, o: {
  t: number;
  /** What the mast is while it still goes up. */
  solids?: MastSolids;
  /** Where on the road you are looking. */
  x: number;
  /** The nearest water there is any use in drawing on. */
  near: number;
  /** On the road's surface; and the cables of one side. */
  floor: () => void;
  cables: (side: Side) => void;
  riders: Rider[];
  flyer?: Flyer;
}) {
  const { legs, caps, beam, tie, head } = o.solids ?? b.solids;
  const whole = !o.solids;
  const outside = afloat(v);
  const { flyer } = o;
  drawWater(pen, v, o.t, o.near);
  drawBank(pen, v);
  flyer?.draw('past');
  const foot = (side: Side) => { put(pen, v, caps[side]); put(pen, v, legs[side]); };
  const stands = [
    { x: 0, draw: () => { if (whole) put(pen, v, head); foot(-1); if (!outside) foot(1); put(pen, v, beam); } },
    ...b.piers.map((x) => ({ x, draw: () => { put(pen, v, PIER, x); pen.path(wake(v, x, 0, 2.4, 4.9), 'detail', 0.4); } })),
    ...(flyer ? [{ x: flyer.x, draw: () => flyer.draw('under') }] : []),
  ];
  stands.map((s) => ({ ...s, depth: v.turn([s.x, -3, 0])[2] })).sort((p, q) => p.depth - q.depth).forEach((s) => s.draw());
  put(pen, v, b.deck);
  drawLanes(pen, v, o.x);
  o.floor();
  drawEdge(pen, v, -1);
  if (!outside) drawEdge(pen, v, 1);
  if (whole) put(pen, v, tie);
  o.cables(-1);
  if (!outside) o.cables(1);
  // Lanes do not cross: the one further from you is behind, however far along it anyone is.
  const off = (r: Rider) => Math.abs(r.z - v.eye[2]);
  o.riders.sort((p, q) => (Math.abs(p.z - q.z) > 2 ? off(q) - off(p) : p.depth - q.depth)).forEach((r) => r.draw());
  if (!outside) return;
  drawEdge(pen, v, 1, true);
  foot(1);
  o.cables(1);
  flyer?.draw('over');
}
