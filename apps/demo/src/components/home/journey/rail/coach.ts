/**
 * The inside of the express: one saloon after another from the last coach to
 * the first, a glass door at either end of each that slides apart as you come,
 * and over the door ahead a lit sign. Seats two and two, half of them facing
 * the other half as they do on the trains of its kind, people in some, racks
 * with luggage over them, and in the floor a red line that leads on.
 *
 * Everything is in the metres of its own coach, x to the front of the train,
 * y over the head of the rails, z to the right, and each coach sits on the
 * track by itself: where the line bends, the doors ahead bend away with it.
 */

import { beam, hash, turned } from '../built';
import type { Ctx } from '../film';
import type { Item } from '../land';
import { say } from '../posters';
import { across, block, brick, drawModel, line, model, patch, placed, rect, shift, type Brush, type Face, type Model, type Pose, type Solid } from '../solid';
import { face, lens, lerp, part, soft, trace, type P2, type P3, type Pen, type View } from '../stage';
import { between } from './haul';
import { COACHES, NOSE, PITCH, seat } from './seat';
import { drawCoach, FIRST, rake } from './train';

/* ── Its measures ──────────────────────────────────────────────────────── */

/** The floor, the foot and the top of the windows, the rack, the ceiling: over the rails. */
export const FLOOR = 1.16;
const [SILL, HEAD, RACK, TOP] = [1.98, 2.78, 2.96, 3.5];
/** Its lining from the floor to the ceiling: height, and half the width there. */
const LINING: P2[] = [[FLOOR, 1.5], [2.9, 1.5], [3.2, 1.42], [3.42, 1.18], [TOP, 0.82]];
/** Half a doorway, and how high it goes. */
const [WAY, LINTEL] = [0.46, 2.98];
const [END, GANG] = [12, 0.5];
/** The saloon of a coach: from bulkhead to bulkhead, and its band of windows. */
type Saloon = { x0: number; x1: number; from: number; panes: number; wide: number };
const MIDDLE: Saloon = { x0: -9.9, x1: 9.9, from: -9.6, panes: 10, wide: 1.92 };
const FRONT: Saloon = { x0: -9.9, x1: 4.9, from: -9.6, panes: 7, wide: 14.2 / 7 };
const TAIL: Saloon = { x0: -4.9, x1: 9.9, from: -4.6, panes: 7, wide: 14.2 / 7 };
export const saloonOf = (i: number) => (i === 0 ? FRONT : i === COACHES - 1 ? TAIL : MIDDLE);
/** Along the first coach, the middle of the window you leave by: right over the table between those who face each other. */
export const OUT = -2.5;
/** Behind the last saloon: where people get on, and from this wall on the cab nobody is in now. */
const CAB = -8.2;

/* ── Seats, and who is in them ─────────────────────────────────────────── */

/** Several as one, drawn in one go: for what does not stand before the rest of it. */
const one = (list: Solid[], more?: Solid['more']): Solid[] => [{ faces: list.flatMap((s) => s.faces), more }];
const to = (list: Solid[], x: number, y: number, z: number) => shift(list, (p) => [p[0] + x, p[1] + y, p[2] + z]);
/** Between the two seats of a pair, and to the middle of each from there. */
const [PAIR, HALF] = [0.86, 0.265];
const SEATS = [-PAIR - HALF, -PAIR + HALF, PAIR - HALF, PAIR + HALF];
/** A seat's back from the side, up to the shoulders, and the rest for the head on that. */
const [LOW, HIGH]: [P3[], P3[]] = [[[-0.06, 0.36, 0.53], [0.06, 0.45, 0.53], [-0.09, 0.93, 0.53], [-0.2, 0.93, 0.53]], [[-0.2, 0.93, 0.225], [-0.09, 0.93, 0.225], [-0.14, 1.2, 0.185], [-0.235, 1.2, 0.185]]];
const [FACE, REAR] = [across(LOW[1], LOW[2]), across(LOW[3], LOW[0])];
const [REST, CAP, NAPE] = [across(HIGH[1], HIGH[2]), across(HIGH[2], HIGH[3]), across(HIGH[3], HIGH[0])];
const TWO = [-HALF, HALF];
const ARM = () => block([[-0.1, 0.12, 0.02], [0.36, 0.12, 0.02], [0.42, 0.66, 0.02], [-0.12, 0.66, 0.02]], { tone: 'side', side: [line([[-0.115, 0.59, 0.02], [0.41, 0.59, 0.02]], 'thin')] });
/** A row of four, facing +x: seen from behind it, with a table folded up on each back; or from the front, with what you sit on. A cloth is over each headrest. */
const seats = (away: boolean): Model => model(() => one([-1, 1].flatMap((s) => [
  ...to([
    ...block(LOW, { tone: 'end', edge: away
      ? { 3: [line([REAR(0, 0), REAR(1, 0)]), ...TWO.flatMap((d) => [patch(rect(REAR, 0.14, 0.52, d - 0.19, d + 0.19), 'side', 'thin'), line([REAR(0.7, d - 0.17), REAR(0.7, d + 0.17)], 'thin'), line([REAR(0.86, d - 0.17), REAR(0.86, d + 0.17)], 'thin')])] }
      : { 1: [line([FACE(0, 0), FACE(1, 0)]), ...TWO.flatMap((d) => [-0.14, 0.14].map((e) => line([FACE(0.1, d + e), FACE(0.95, d + e)], 'thin')))] } }),
    ...TWO.flatMap((d) => to(block(HIGH, { tone: 'end', edge: away ? { 2: [patch(rect(CAP, 0, 1, -0.15, 0.15), 'top', 'thin')], 3: [patch(rect(NAPE, 0, 0.6, -0.15, 0.15), 'top')] } : { 1: [patch(rect(REST, 0.3, 1, -0.15, 0.15), 'top')], 2: [patch(rect(CAP, 0, 1, -0.15, 0.15), 'top', 'thin')] } }), 0, 0, d)),
    ...(away ? [] : [...brick(0.1, 0.4, 0, 0.3, -0.4, 0.4, { tone: 'glass' }), ...brick(-0.02, 0.5, 0.3, 0.45, -0.52, 0.52, { tone: 'end', edge: { 1: [line([[0.5, 0.3, 0], [0.5, 0.45, 0]])], 2: [line([[-0.02, 0.45, 0], [0.5, 0.45, 0]])] } })]),
  ], 0, 0, s * PAIR),
  // The end of the row, with its arm, on the aisle.
  ...to(ARM(), 0, 0, s * (PAIR - 0.55)),
])), 1, 1.2);
const [AWAY, TOWARDS] = [seats(true), seats(false)];

type Who = '' | 'read' | 'paper' | 'sleep' | 'phone' | 'lady' | 'old';
const WHO: Who[][] = [['', 'read', '', 'sleep'], ['paper', '', '', 'old'], ['', '', 'phone', ''], ['lady', '', '', 'read'], ['', 'sleep', '', ''], ['phone', '', 'paper', ''], ['', '', 'lady', 'phone'], ['', '', '', ''], ['old', '', 'read', '']];
/** Skin, as far as there is any to see, and over it hair that sits further back: what shows of a face is only that there is one. */
const SKULL: P2[] = [[0.046, 0], [0.046, 0.06], [0.07, 0.078], [0.086, 0.12], [0.088, 0.16], [0.08, 0.2], [0.058, 0.232], [0.02, 0.246]];
const HAIR: P2[] = [[0.06, 0.085], [0.092, 0.115], [0.107, 0.165], [0.106, 0.215], [0.088, 0.262], [0.052, 0.293], [0.012, 0.303]];
/** A turban, and how it is wound. */
const WOUND: P2[] = [[0.09, 0.15], [0.122, 0.17], [0.138, 0.215], [0.13, 0.268], [0.096, 0.31], [0.045, 0.332], [0.01, 0.336]];
/** A round thing with its middle at (x, z), and its heights told from `y`. */
const knob = (x: number, y: number, z: number, ring: P2[], tone: 'glass' | 'end' | 'top' | 'lit') => turned(x, z, ring.map(([r, h]): P2 => [r, y + h]), { n: 12, rings: [], tone });
const headAt = (who: Who, z: number): P3 => (who === 'sleep' ? [-0.03, 0.98, z + Math.sign(z) * (Math.abs(z) > PAIR ? 0.09 : -0.05)] : [0.02, 0.99, z]);
/** All the heads of a row: skin, hair, and what is tied round one. Each by itself, for which of them is over which goes by whether they face you. */
const headsOf = (list: Who[]) => {
  const all = list.flatMap((who, i) => (who ? [{ who, at: headAt(who, SEATS[i]), n: i }] : []));
  const [cloth, bare] = [all.filter((h) => h.who === 'old'), all.filter((h) => h.who !== 'old')];
  const on = (ring: P2[], q: number, a: number, [x, y, z]: P3): P3 => { const f = q * (ring.length - 1); const i = Math.min(ring.length - 2, Math.floor(f)); const [r, h] = [lerp(ring[i][0], ring[i + 1][0], f - i) + 0.002, lerp(ring[i][1], ring[i + 1][1], f - i)]; return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)]; };
  /** Lines on them, as far as they are on your side. */
  const lie = (runs: { at: P3; to: [q: number, a: number][]; ring: P2[] }[]) => ({ pen, v, w, eye, opacity, k }: Brush) => {
    if (k > 70) pen.path(runs.map(({ at, to, ring }) => trace(v, to.filter(([q, a]) => q > 0.86 || (eye[0] - at[0]) * Math.cos(a) + (eye[2] - at[2]) * Math.sin(a) > 0.02).map(([q, a]) => w.pt(on(ring, q, a, at))))).join(''), 'thin', opacity);
  };
  const only = (parts: Solid[], more?: Solid['more']) => (parts.length ? model(() => one(parts, more), 1, 1.3) : null);
  return {
    skin: only(all.flatMap(({ at: [x, y, z] }) => knob(x + 0.02, y, z, SKULL, 'end'))),
    hair: only(bare.flatMap(({ who, at: [x, y, z] }) => [
      ...(who === 'lady' ? knob(x - 0.14, y + 0.05, z, [[0.012, 0.07], [0.042, 0.085], [0.05, 0.115], [0.042, 0.145], [0.012, 0.16]], 'glass') : []),
      ...knob(x - 0.026, y, z, HAIR, who === 'paper' ? 'lit' : 'glass'),
    ]), lie(bare.filter(({ who }) => who !== 'paper').map(({ who, at: [x, y, z], n }) => {
      // A parting, to one side or down the middle; or how it is combed to the back of the head.
      const a = who === 'lady' ? 0 : n % 2 ? 0.5 : -0.5;
      return { at: [x - 0.026, y, z], ring: HAIR, to: [...[0.5, 0.62, 0.74, 0.86, 0.97].map((q): [number, number] => [q, a]), ...[0.97, 0.86, 0.74].map((q): [number, number] => [q, a + Math.PI - 2 * a * 0.7])] };
    }))),
    cloth: only(cloth.flatMap(({ at: [x, y, z] }) => knob(x, y, z, WOUND, 'top')), lie(cloth.flatMap(({ at }) => [-1, 1].flatMap((s) => [0, 1, 2].map((g) => ({ at, ring: WOUND, to: [0, 1, 2, 3, 4, 5, 6].map((j): [number, number] => [0.1 + g * 0.2 + j * 0.06, s * (1.7 - j * 0.33 - g * 0.12)]) })))))),
  };
};
/** What they have on. */
const COAT = (who: Who) => (who === 'lady' ? 'lit' : who === 'read' || who === 'old' ? 'top' : 'side');
/** All of them, from the front: body and legs; their arms; and what they hold up before those. */
const people = (list: Who[], what: 'body' | 'arms' | 'held'): Model => model(() => {
  const there = list.flatMap((who, i) => (who ? [{ who, z: SEATS[i] }] : []));
  if (!there.length) return [];
  const bodies = there.flatMap(({ who, z }) => {
    const legs = who === 'lady' ? 'lit' : 'end';
    const pair = who === 'lady' ? undefined : 0.02;
    return to([
      ...block([[0.4, 0.05, 0.14], [0.52, 0.05, 0.14], [0.5, 0.46, 0.15], [0.38, 0.46, 0.15]], { tone: legs }, pair),
      ...block([[0.02, 0.461, 0.17], [0.5, 0.461, 0.17], [0.5, 0.58, 0.16], [0.06, 0.6, 0.17]], { tone: legs }, pair),
      ...block([[-0.06, 0.601, 0.165], [0.13, 0.601, 0.165], [0.11, 0.82, 0.18], [0.05, 0.97, 0.17], [-0.03, 1.0, 0.1], [-0.08, 0.97, 0.17]], { tone: COAT(who), smooth: [2, 3, 4, 5] }),
    ], 0, 0, z);
  });
  const hands = there.flatMap(({ who, z }) => {
    const tone = COAT(who);
    const arms = (hand: P3) => [1, -1].flatMap((s) => [...beam([-0.02, 0.92, z + s * 0.21], [0.13, 0.67, z + s * 0.235], 0.085, tone), ...beam([0.12, 0.67, z + s * 0.23], [hand[0], hand[1], z + s * hand[2]], 0.07, tone)]);
    const sheet = (x: number, y: number, high: number, half: number, marks: (f: (u: number, z: number) => P3) => ReturnType<typeof line>[]) => {
      const p: P3[] = [[x, y, half], [x + 0.03, y, half], [x + 0.03 + high * 0.28, y + high, half], [x + high * 0.28, y + high, half]];
      return to(block(p, { tone: 'lit', edge: { 1: marks(across(p[1], p[2])) } }), 0, 0, z);
    };
    const [hand, held]: [P3, () => Solid[]] = who === 'sleep' ? [[0.19, 0.7, -0.08], () => []]
      : who === 'paper' ? [[0.32, 0.86, 0.26], () => sheet(0.33, 0.7, 0.44, 0.33, (f) => [line([f(0, 0), f(1, 0)]), ...[-0.3, 0.04].map((d) => line([f(0.88, d), f(0.88, d + 0.26)])), ...[0.14, 0.3, 0.46, 0.62].flatMap((u) => [-0.3, -0.16, 0.04, 0.18].map((d) => line([f(u, d), f(u, d + 0.11)], 'thin')))])]
      : who === 'phone' ? [[0.27, 0.78, 0.05], () => sheet(0.29, 0.76, 0.14, 0.036, () => [])]
      : who === 'old' ? [[0.4, 0.62, 0.12], () => []]
      : [[0.3, 0.76, 0.1], () => sheet(0.31, 0.72, 0.2, 0.14, (f) => [line([f(0, 0), f(1, 0)])])];
    return what === 'arms' ? arms(hand) : held();
  });
  return one(what === 'body' ? bodies : hands);
}, 1, 1.3);
/** For each way four seats are taken: who is in them, or nobody. */
const SAT = WHO.map((list) => (list.some(Boolean) ? { ...headsOf(list), body: people(list, 'body'), arms: people(list, 'arms'), held: people(list, 'held') } : null));
/** A row from two coaches off, and who is in it if they face you: from behind, they are heads as it is. */
const SAT_FAR = WHO.map((list) => model(() => one(list.flatMap((who, i) => { if (!who) return []; const [x, y, z] = headAt(who, SEATS[i]); return [...to(block([[-0.06, 0.5, 0.17], [0.2, 0.5, 0.17], [0.05, 0.97, 0.17], [-0.08, 0.97, 0.17]], { tone: COAT(who) }), 0, 0, SEATS[i]), ...(who === 'old' ? knob(x, y, z, WOUND, 'top') : knob(x - 0.02, y, z, HAIR, 'glass'))]; })), 1, 1.3));
const FAR = model(() => one([-PAIR, PAIR].flatMap((z) => [...to(block([[-0.06, 0.3, 0.53], [0.1, 0.3, 0.53], [-0.09, 0.93, 0.53], [-0.2, 0.93, 0.53]], { tone: 'end' }), 0, 0, z), ...TWO.flatMap((d) => to(block(HIGH, { tone: 'end' }), 0, 0, z + d)), ...to(ARM(), 0, 0, Math.sign(z) * (PAIR - 0.55))])), 1, 1.2);
/** Between those who face each other: a table on either side, and what people put on one. */
const TABLES = model(() => [
  ...one([-1, 1].flatMap((s) => [...to(brick(-0.05, 0.05, 0, 0.7, -0.05, 0.05, { tone: 'glass' }), 0, 0, s * 1.2), ...to(brick(-0.42, 0.42, 0.7, 0.74, -0.5, 0.5, { tone: 'top' }), 0, 0, s * 0.95)])),
  ...one([-1, 1].flatMap((s) => [
    ...turned(0.2 * s, s * 0.74, [[0.03, 0.741], [0.04, 0.84]], { n: 8, tone: 'lit' }), ...turned(-0.24, s * 0.66, [[0.03, 0.741], [0.04, 0.84]], { n: 8, tone: 'lit' }),
    ...to(brick(-0.12, 0.12, 0.741, 0.76, -0.16, 0.16, { tone: 'lit' }), -0.05, 0, s * 1.1), ...turned(0.28, s * 1.3, [[0.036, 0.741], [0.036, 0.9], [0.014, 0.93], [0.014, 0.97]], { n: 8, rings: [1], tone: 'glass' }),
  ])),
], 1, 1);

/* ── Over their heads ──────────────────────────────────────────────────── */

/** What lies on four metres of the racks: cases, a rucksack, a holdall, a tin trunk, a bundle. */
const LOADS = [0, 1, 2].map((k) => model(() => one([-1, 1].flatMap((s, side) => {
  const out: Solid[] = [];
  let x = -1.96 + hash(k * 7 + side) * 0.5;
  for (let i = 0; x < 1.5; i++) {
    const h = hash(k * 13 + side * 5 + i * 3.7);
    const long = lerp(0.42, 0.78, hash(k + side * 3 + i));
    const high = lerp(0.2, 0.33, h);
    if (h > 0.22 && x + long < 2) {
      const [a, b, m] = [x, x + long, x + long / 2];
      const near = 1.08 + hash(i + k) * 0.05;
      const f = (u: number, y: number): P3 => [u, y, s * near];
      const marks = h < 0.5 ? [line([f(a, high * 0.62), f(b, high * 0.62)], 'thin'), line([f(m - 0.09, high * 0.62), f(m - 0.07, high * 0.36), f(m + 0.07, high * 0.36), f(m + 0.09, high * 0.62)])]
        : h < 0.76 ? [a + long * 0.25, a + long * 0.75].map((u) => line([f(u, 0.02), f(u, high)], 'thin')).concat([line([f(m - 0.05, high * 0.5), f(m + 0.05, high * 0.5)])])
          : [line([f(a, high * 0.5), f(b, high * 0.5)], 'thin'), line([f(m, 0.02), f(m, high)], 'thin')];
      const [z0, z1] = s > 0 ? [near, 1.4] : [-1.4, -near];
      const [body] = brick(a, b, 0.02, high, z0, z1, { tone: h < 0.5 ? 'side' : h < 0.76 ? 'end' : 'top' });
      const wall = body.faces.find((q) => q.n[2] * s < -0.9)!;
      for (const mk of marks) wall.strokes.push({ pts: mk.pts, ink: mk.ink });
      out.push(body);
    }
    x += long + 0.12 + hash(i * 5 + k) * 0.5;
  }
  return out;
})), 4, 0.4));

/* ── A coach, from where you are in it ─────────────────────────────────── */

/** What the sign over a door says: the name, what it does, how many there are, and the small drawing beside them, on a square from -1 to 1. */
export type Says = { name: string; line: string; of: string; pale: P2[][]; red: P2[][]; text?: string };
type Room = { i: number; pen: Pen; v: View; pose: Pose; w: ReturnType<typeof placed>; eye: P3; /** Pixels to a metre that is one metre off. */ f: number } & Saloon;
/** How a coach leans at `s` metres along: each by itself, and never still. */
const sway = (s: number, i: number) => 0.5 * Math.sin(s / 13 - i * 0.9) + 0.22 * Math.sin(s / 4.7 - i * 2.1);
export const roomOf = (c: Ctx, i: number, still = 0): Room => {
  const at = c.s - i * PITCH;
  const p = seat(c.road, at, c.scene.lane(c.s));
  const pose: Pose = { ...p, roll: sway(at, i) * (1 - still) };
  const w = placed(pose);
  return { ...saloonOf(i), i, pen: c.pen, v: c.v, pose, w, eye: w.inside(c.v.eye), f: c.v.shot.scale * c.v.shot.dist };
};
const quad = (r: Room, pts: P3[]) => face(r.v, pts.map(r.w.pt));
const run = (r: Room, pts: P3[], shut = false) => trace(r.v, pts.map(r.w.pt), shut);
/** A flat piece across the coach, by half-width and height. */
const flatAt = (r: Room, x: number, pts: P2[]) => quad(r, pts.map(([z, y]): P3 => [x, y, z]));
/** The lining as an outline, from one height up. */
const ringFrom = (y: number): P2[] => { const i = LINING.findIndex(([h]) => h > y); const [a, b] = [LINING[i - 1], LINING[i]]; const right: P2[] = [[lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])), y], ...LINING.slice(i).map(([h, z]): P2 => [z, h])]; return [...right, ...right.map(([z, h]): P2 => [-z, h]).reverse()]; };
const [ROUND, OVER] = [ringFrom(FLOOR + 0.001), ringFrom(LINTEL)];

/** One wall between two places, with its windows left open. `all`: also what is behind you. */
type Lined = { windows?: boolean; dim?: boolean; all?: boolean; tone?: 'side' | 'end' };
const startOf = (r: Room, x0: number, x1: number, all?: boolean) => (all ? x0 : Math.max(x0, Math.min(x1, r.eye[0] - 3)));
function wall(r: Room, s: 1 | -1, x0: number, x1: number, o: Lined) {
  const { pen, eye } = r;
  const a = startOf(r, x0, x1, o.all);
  let [flats, frames, blinds, fine] = ['', '', '', ''];
  const strip = ([y0, z0]: P2, [y1, z1]: P2, u0 = a, u1 = x1) => quad(r, [[u0, y0, s * z0], [u1, y0, s * z0], [u1, y1, s * z1], [u0, y1, s * z1]]);
  if (!o.windows) flats += strip(LINING[0], LINING[1]);
  else {
    const end = r.from + r.panes * r.wide;
    flats += strip([FLOOR, 1.5], [SILL, 1.5]) + strip([HEAD, 1.5], [2.9, 1.5]);
    if (a < r.from) flats += strip([SILL, 1.5], [HEAD, 1.5], a, r.from);
    if (x1 > end) flats += strip([SILL, 1.5], [HEAD, 1.5], end, x1);
    for (let k = 0; k <= r.panes; k++) {
      const x = r.from + k * r.wide;
      if (x < a - r.wide) continue;
      flats += strip([SILL, 1.5], [HEAD, 1.5], x - 0.07, x + 0.07);
      if (k === r.panes) continue;
      const [p, q, z] = [x + 0.07, x + r.wide - 0.07, s * 1.5];
      const off = Math.abs((p + q) / 2 - eye[0]);
      if (off > 17) continue;
      const e = 0.09;
      frames += run(r, [[p + e, SILL, z], [q - e, SILL, z], [q, SILL + e, z], [q, HEAD - e, z], [q - e, HEAD, z], [p + e, HEAD, z], [p, HEAD - e, z], [p, SILL + e, z]], true);
      const h = hash(r.i * 17 + k * 3 + s);
      const way = r.i === 0 && Math.abs((p + q) / 2 - OUT) < 0.3;
      if (h > 0.7 && !way) { const y = lerp(HEAD, SILL, (h - 0.6) * 1.5); blinds += strip([y, 1.49], [HEAD, 1.49], p, q); fine += run(r, [[p, y, s * 1.49], [q, y, s * 1.49]]); }
      // The light on the glass.
      else if (off < 9 && !way) fine += run(r, [[p + 0.4, SILL + 0.12, z], [p + 0.75, HEAD - 0.1, z]]) + run(r, [[p + 0.52, SILL + 0.12, z], [p + 0.87, HEAD - 0.1, z]]);
    }
  }
  for (let j = 1; j < LINING.length - 1; j++) flats += strip(LINING[j], LINING[j + 1]);
  pen.path(flats, o.tone ?? (o.dim ? 'end' : 'side'));
  pen.path(blinds, 'top');
  pen.path(frames, 'detail');
  pen.path(fine + run(r, [[a, 3.2, s * 1.42], [x1, 3.2, s * 1.42]]) + run(r, [[a, FLOOR, s * 1.5], [x1, FLOOR, s * 1.5]]), 'thin');
}
/** Floor and ceiling between two places, and the walls: or only those asked for. */
function lined(r: Room, x0: number, x1: number, o: Lined, walls: (1 | -1)[] = [-1, 1]) {
  const { pen } = r;
  const a = startOf(r, x0, x1, o.all);
  pen.path(quad(r, [[a, FLOOR, -1.5], [x1, FLOOR, -1.5], [x1, FLOOR, 1.5], [a, FLOOR, 1.5]]), 'end');
  pen.path(quad(r, [[a, TOP, -0.82], [x1, TOP, -0.82], [x1, TOP, 0.82], [a, TOP, 0.82]]), o.dim ? 'side' : 'top');
  pen.path(run(r, [[a, TOP, -0.82], [x1, TOP, -0.82]]) + run(r, [[a, TOP, 0.82], [x1, TOP, 0.82]]), 'thin');
  for (const s of walls) wall(r, s, x0, x1, o);
}
/** The red line that leads on, so far along the floor. */
const lead = (r: Room, x0: number, x1: number, all = false) => {
  const a = all ? x0 : Math.max(x0, r.eye[0]);
  if (x1 <= a) return;
  r.pen.path(quad(r, [[a, FLOOR + 0.004, -0.03], [x1, FLOOR + 0.004, -0.03], [x1, FLOOR + 0.004, 0.03], [a, FLOOR + 0.004, 0.03]]), 'red-fill');
  r.pen.path(run(r, [[a, FLOOR + 0.004, 0], [x1, FLOOR + 0.004, 0]]), 'red');
};
/** Lamps in the ceiling, and the racks under it with one small lamp a row. */
function lit(r: Room, x0: number, x1: number, near: boolean, all = false) {
  const { pen } = r;
  let [lamps, spots, rail, under, fine] = ['', '', '', '', ''];
  const a = startOf(r, x0, x1, all);
  for (let k = 0; k < r.panes; k++) {
    const x = r.from + (k + 0.5) * r.wide;
    if (x < a) continue;
    for (const z of [-0.46, 0.46]) lamps += quad(r, [[x - 0.78, TOP - 0.006, z - 0.08], [x + 0.78, TOP - 0.006, z - 0.08], [x + 0.78, TOP - 0.006, z + 0.08], [x - 0.78, TOP - 0.006, z + 0.08]]);
    if (!near) continue;
    for (const s of [-1, 1]) {
      for (const d of [-0.48, 0.48]) spots += quad(r, [[x + d - 0.07, RACK - 0.004, s * 1.16], [x + d + 0.07, RACK - 0.004, s * 1.16], [x + d + 0.07, RACK - 0.004, s * 1.25], [x + d - 0.07, RACK - 0.004, s * 1.25]]);
      fine += run(r, [[x - r.wide / 2, RACK, s * 1.04], [x - r.wide / 2, RACK, s * 1.5]]);
    }
  }
  for (const s of [-1, 1]) {
    under += quad(r, [[a, RACK, s * 1.04], [x1, RACK, s * 1.04], [x1, RACK, s * 1.5], [a, RACK, s * 1.5]]);
    rail += quad(r, [[a, RACK, s * 1.04], [x1, RACK, s * 1.04], [x1, RACK + 0.06, s * 1.04], [a, RACK + 0.06, s * 1.04]]);
  }
  pen.path(lamps, 'lit');
  return () => {
    pen.path(under, 'end');
    pen.path(fine, 'thin');
    pen.path(spots, 'lit');
    pen.path(rail, 'top');
    pen.path([-1, 1].flatMap((s) => [0, 0.06].map((d) => run(r, [[a, RACK + d, s * 1.04], [x1, RACK + d, s * 1.04]]))).join(''), 'detail');
  };
}
/** A wall across the coach with a doorway in it, and in that two leaves of glass, `open` of the way apart: seen from behind it. */
function bulkhead(r: Room, x: number, open: number, tone: 'end' | 'side' = 'end') {
  const { pen } = r;
  const sill = FLOOR + 0.02;
  let [glass, frame, dots] = ['', '', ''];
  for (const s of [-1, 1]) {
    const [a, b] = [s * open * (WAY - 0.03), s * (WAY + open * (WAY - 0.03))];
    const inner = a + s * 0.035;
    glass += flatAt(r, x, [[a, sill], [b, sill], [b, LINTEL], [a, LINTEL]]);
    frame += run(r, [[x, sill, a], [x, LINTEL, a]]) + run(r, [[x, sill, inner], [x, LINTEL, inner]]) + run(r, [[x, 1.95, a + s * 0.07], [x, 2.35, a + s * 0.07]]);
    for (const y of [2.12, 2.18]) dots += run(r, [[x, y, a + s * 0.1], [x, y, b]]);
  }
  pen.path(glass, 'glass', 0.34);
  pen.path(dots, 'thin');
  pen.path(frame, 'detail');
  const side = (s: number): P2[] => [[s * WAY, FLOOR], [s * 1.5, FLOOR], [s * 1.5, 2.9], [s * 1.478, LINTEL], [s * WAY, LINTEL]];
  pen.path(flatAt(r, x, side(-1)) + flatAt(r, x, side(1)) + flatAt(r, x, OVER), tone);
  pen.path(run(r, ROUND.map(([z, y]): P3 => [x, y, z])) + run(r, ([[-WAY, FLOOR], [-WAY, LINTEL], [WAY, LINTEL], [WAY, FLOOR]] as P2[]).map(([z, y]): P3 => [x, y, z])), 'line');
  pen.path(run(r, ([[-WAY - 0.07, FLOOR], [-WAY - 0.07, LINTEL + 0.02], [WAY + 0.07, LINTEL + 0.02], [WAY + 0.07, FLOOR]] as P2[]).map(([z, y]): P3 => [x, y, z])), 'thin');
}
/** The lit sign over the door ahead. */
function sign(r: Room, x: number, says: Says) {
  const { pen, v, w, eye, f } = r;
  const off = x - eye[0];
  if (off < 0.3) return;
  const [y0, y1, half] = [3.015, 3.425, 1.16];
  const edge: P2[] = [[-half, y0], [half, y0], [half, y1], [-half, y1]];
  const b: Brush = { pen, v, w, l: lens(v, w.pt), eye, opacity: 1, k: f / off };
  pen.path(flatAt(r, x, edge), 'glass');
  pen.path(run(r, edge.map(([z, y]): P3 => [x, y, z]), true), 'line');
  const on = { right: [0, 0, 1] as P3 };
  say(b, says.name, [x, 3.17, -0.72], 0.235, 'word', { ...on, anchor: 'start' });
  say(b, says.line, [x, 3.065, -0.72], 0.08, 'note', { ...on, anchor: 'start' });
  say(b, says.of, [x, 3.065, 1.1], 0.08, 'mono', { ...on, anchor: 'end' });
  if (b.k * 0.14 < 5) return;
  const put = (runs: P2[][]) => runs.map((l) => run(r, l.map(([p, q]): P3 => [x, 3.22 + q * 0.145, -0.94 + p * 0.145]))).join('');
  pen.path(put(says.pale), 'detail', 0.8);
  pen.path(put(says.red), 'red');
  if (says.text) say(b, says.text, [x, 3.185, -0.94], 0.1, 'mono', on);
}
/** Who sits where: the back half faces on, the front half back. */
function seated(r: Room, plain: boolean, all = false) {
  const { eye, w, pose, v, pen } = r;
  const mid = (r.x0 + r.x1) / 2;
  const rows: { x: number; on: boolean; n: number }[] = [{ x: mid, on: true, n: -1 }];
  for (let j = 0, d = 1.25; mid - d > r.x0 + 0.6; j++, d += 1.02) rows.push({ x: mid - d, on: true, n: j }, { x: mid + d, on: false, n: j });
  rows.sort((a, b) => Math.abs(b.x - eye[0]) - Math.abs(a.x - eye[0]));
  for (const { x, on, n } of rows) {
    if (!all && x < eye[0] - 2.4) continue;
    const put: Pose = { at: w.pt([x, FLOOR, 0]), heading: (pose.heading ?? 0) + (on ? 0 : 180), pitch: (pose.pitch ?? 0) * (on ? 1 : -1), roll: (pose.roll ?? 0) * (on ? 1 : -1) };
    if (n < 0) { if (!plain) drawModel(pen, v, TABLES, put); continue; }
    // Beyond the first few rows there is no more of a seat than its outline.
    const small = plain || (!all && r.f / Math.max(0.1, x - eye[0]) < 190);
    const k = Math.floor(hash(r.i * 5.3 + n * 2.7 + (on ? 0 : 40)) * WHO.length * 0.999);
    const chairs = small ? FAR : on ? AWAY : TOWARDS;
    const who = SAT[k];
    const those = !who ? [chairs] : on ? [who.skin, who.hair, who.cloth, chairs] : small ? [chairs, SAT_FAR[k]] : [chairs, who.body, who.hair, who.skin, who.cloth, who.arms, who.held];
    for (const m of those) if (m) drawModel(pen, v, m, put);
  }
}
const loaded = (r: Room, all = false) => {
  const { eye, w, pose, pen, v } = r;
  for (let k = Math.floor((r.x1 - r.x0) / 4.1) - 1; k >= 0; k--) {
    const x = r.x0 + 2.05 + k * 4.1;
    if (all || x > eye[0] - 3) drawModel(pen, v, LOADS[(k + r.i) % 3], { at: w.pt([x, RACK + 0.02, 0]), heading: pose.heading, pitch: pose.pitch, roll: pose.roll });
  }
};
/** The doors people get on by, from inside: one on each side. */
const getOn = (r: Room, x: number, wide = 0.48) => {
  let [gap, edge] = ['', ''];
  for (const s of [-1, 1]) {
    const z = s * 1.495;
    const eyelet: P3[] = [[x - 0.17, SILL, z], [x + 0.17, SILL, z], [x + 0.17, HEAD, z], [x - 0.17, HEAD, z]];
    gap += quad(r, eyelet);
    edge += run(r, [[x - wide, FLOOR, z], [x - wide, 2.95, z], [x + wide, 2.95, z], [x + wide, FLOOR, z]]) + run(r, eyelet, true) + run(r, [[x + 0.3, 1.9, z], [x + 0.3, 2.3, z]]);
  }
  r.pen.path(gap, 'glass');
  r.pen.path(edge, 'detail');
};
/** Between two saloons: where people get on, and the bellows from one coach to the next. */
function joined(r: Room, next: Room) {
  const { pen } = r;
  lined(next, -END, next.x0, { dim: true });
  getOn(next, -10.62);
  lead(next, -END, next.x0);
  // The bellows: from this coach's end to where the next one begins.
  if (r.eye[0] < END + 0.7) {
    const [a, b]: [P3[], P3[]] = [0, 1].map((e) => ([[-GANG, FLOOR], [-GANG, 3.04], [GANG, 3.04], [GANG, FLOOR]] as P2[]).map(([z, y]): P3 => (e ? next.w.pt([-END, y, z]) : r.w.pt([END, y, z])))) as [P3[], P3[]];
    const mix = (q: number) => a.map((p, i): P3 => [0, 1, 2].map((k) => lerp(p[k], b[i][k], q)) as P3);
    pen.path([0, 1, 2].map((i) => face(r.v, [a[i], a[i + 1], b[i + 1], b[i]])).join(''), 'glass');
    pen.path(face(r.v, [a[0], a[3], b[3], b[0]]), 'end');
    pen.path([0.2, 0.4, 0.6, 0.8].map((q) => trace(r.v, mix(q))).join('') + trace(r.v, b), 'thin');
  }
  if (r.eye[0] < END) {
    const side = (s: number): P2[] => [[s * GANG, FLOOR], [s * 1.5, FLOOR], [s * 1.5, 2.9], [s * 1.478, LINTEL], [s * GANG, LINTEL]];
    lead(r, END - 0.02, END + 0.8);
    pen.path(flatAt(r, END, side(-1)) + flatAt(r, END, side(1)) + flatAt(r, END, ringFrom(LINTEL)), 'end');
    pen.path(run(r, ([[-GANG, FLOOR], [-GANG, LINTEL], [GANG, LINTEL], [GANG, FLOOR]] as P2[]).map(([z, y]): P3 => [END, y, z])), 'line');
    lined(r, r.x1, END, { dim: true });
    getOn(r, 10.62);
    lead(r, r.x1, END);
  }
}
/** How far apart the leaves of a door are for somebody so many metres before it. */
const slid = (off: number) => soft(1 - part(off, 1.7, 4.2));

/** All there is to see from the aisle, looking on: coach `i`, the ones ahead through its doors, and so on; `says` is for the sign at the front of each. */
export function aisle(c: Ctx, i: number, says: (i: number) => Says | null, deep = 0, still = 0) {
  const r = roomOf(c, i, still);
  const { eye } = r;
  const text = says(i);
  if (eye[0] < r.x1) {
    if (i > 0) {
      const next = roomOf(c, i - 1, still);
      if (deep < 2) aisle(c, i - 1, says, deep + 1, still);
      else r.pen.path(flatAt(next, next.x0, ROUND), 'dark');
      bulkhead(next, next.x0, slid(next.x0 - next.eye[0]));
      joined(r, next);
    } else r.pen.path(flatAt(r, r.x1 + 0.3, ROUND), 'dark');
    bulkhead(r, r.x1, i ? slid(r.x1 - eye[0]) : 0);
    if (text) sign(r, r.x1 - 0.05, text);
    lined(r, r.x0, r.x1, { windows: true });
    lead(r, r.x0, r.x1);
    const racks = lit(r, r.x0, r.x1, deep === 0);
    if (deep < 2) loaded(r);
    racks();
    if (deep < 2) seated(r, deep > 0 && r.f / Math.max(0.1, r.x0 - eye[0]) < 150);
    // Not in at its door yet: what is before that, from the end of the coach on.
    if (!deep && i < COACHES - 1 && eye[0] < r.x0) { bulkhead(r, r.x0, slid(r.x0 - eye[0])); joined(roomOf(c, i + 1, still), r); }
  } else if (i > 0) aisle(c, i - 1, says, deep, still);
}

/* ── In at the back ────────────────────────────────────────────────────── */

/** What is in the cab at the back, facing the way it came: two seats, and before them the desk. In the metres of the first coach, which this one is, turned round. */
const LEFT_BE = model(() => [
  ...one([-0.66, 0.66].flatMap((z) => to([
    ...turned(0, 0, [[0.2, 0], [0.2, 0.04], [0.06, 0.06], [0.06, 0.34]], { n: 10, rings: [1], tone: 'glass' }),
    ...block([[-0.24, 0.36, 0.25], [0.28, 0.36, 0.25], [0.3, 0.47, 0.25], [-0.22, 0.47, 0.25]], { tone: 'end' }),
    ...block([[-0.2, 0.471, 0.24], [-0.1, 0.471, 0.24], [-0.2, 1.06, 0.22], [-0.29, 1.06, 0.22]], { tone: 'side', edge: { 1: [-0.1, 0.1].map((d) => line([[-0.11, 0.52, d], [-0.19, 1.02, d]], 'thin')) } }),
    ...block([[-0.285, 1.061, 0.15], [-0.2, 1.061, 0.15], [-0.215, 1.29, 0.13], [-0.29, 1.29, 0.13]], { tone: 'side' }),
    ...[-0.3, 0.3].flatMap((d) => to(brick(-0.14, 0.24, 0.62, 0.67, -0.035, 0.035, { tone: 'end' }), 0, 0, d)),
  ], 9.2, FLOOR, z))),
  // The hood over its screens, as wide as the desk, and that behind it falling away to the foot of the glass.
  ...block([[10.55, 1.7, 1.24], [11.5, 1.7, 1.02], [11.5, 1.9, 1.02], [10.9, 2.13, 1.16], [10.62, 2.13, 1.2]], { tone: 'end', edge: { 3: [-0.5, 0, 0.5].map((z) => line([[10.72, 2.131, z], [10.86, 2.131, z]], 'thin')) } }),
], 1, 2.4);
/** From the glass at the back to the last saloon. */
function entry(r: Room) {
  const { eye, pen, pose, v, w } = r;
  if (eye[0] < r.x0) {
    bulkhead(r, r.x0, slid(r.x0 - eye[0]));
    lined(r, CAB, r.x0, { dim: true });
    getOn(r, -5.7);
    getOn(r, -7.55, 0.36);
    lead(r, CAB, r.x0);
  }
  if (eye[0] > CAB) return;
  bulkhead(r, CAB, slid(CAB - eye[0]), 'side');
  // Its floor, its walls up to the windows, and what is over them.
  const rib = (x: number): P2[] => { const q = part(-x, 8.2, 10.3); return [[FLOOR, lerp(1.46, 1.4, q)], [2.04, lerp(1.48, 1.42, q)], [2.98, lerp(1.46, 1.22, q)], [3.2, lerp(1.32, 1.0, q)], [lerp(3.42, 3.28, q), lerp(0.9, 0.66, q)]]; };
  const [a, b, m] = [rib(CAB), rib(-10.3), rib(-9.5)];
  // No more of the floor than there is to see over the desk.
  const foot = eye[0] < -10.8 ? eye[0] + ((eye[1] - FLOOR) * (-10.62 - eye[0])) / Math.max(0.05, eye[1] - 2.13) : -10.4;
  if (foot < CAB) {
    pen.path(quad(r, [[foot, FLOOR, -1.4], [CAB, FLOOR, -1.46], [CAB, FLOOR, 1.46], [foot, FLOOR, 1.4]]), 'glass');
    lead(r, foot, CAB, true);
  }
  let [walls, over, edge] = ['', '', ''];
  for (const s of [-1, 1]) {
    const at = (x: number, [y, z]: P2): P3 => [x, y, s * z];
    walls += quad(r, [at(CAB, a[0]), at(-10.4, b[0]), at(-10.4, b[1]), at(CAB, a[1])]) + quad(r, [at(CAB, a[1]), at(-8.6, a[1]), at(-8.6, a[2]), at(CAB, a[2])]) + quad(r, [at(-9.44, m[1]), at(-9.56, m[1]), at(-9.56, m[2]), at(-9.44, m[2])]);
    over += [2, 3].map((j) => quad(r, [at(CAB, a[j]), at(-10.3, b[j]), at(-10.3, b[j + 1]), at(CAB, a[j + 1])])).join('');
    edge += run(r, [at(CAB, a[1]), at(-10.4, b[1])]) + run(r, [at(-8.6, a[1]), at(-8.6, a[2]), at(-10.3, b[2])]) + run(r, [at(CAB, a[3]), at(-10.3, b[3])]);
  }
  pen.path(quad(r, [[CAB, a[4][0], -a[4][1]], [CAB, a[4][0], a[4][1]], [-10.3, b[4][0], b[4][1]], [-10.3, b[4][0], -b[4][1]]]), 'side');
  pen.path(over, 'end');
  pen.path(walls, 'end');
  pen.path(edge, 'detail');
  pen.path([-0.5, 0.5].map((z) => quad(r, [[-8.5, 3.395, z - 0.05], [-9.6, 3.32, z - 0.05], [-9.6, 3.32, z + 0.05], [-8.5, 3.395, z + 0.05]])).join(''), 'lit');
  // From the foot of the glass to the desk: dark, so that nothing shines in it.
  if (eye[0] < -11.5) pen.path(quad(r, [[-11.5, 1.86, 1.02], [-11.86, 1.95, 1.1], [-12.08, 1.9, 0.9], [-12.56, 1.86, 0], [-12.08, 1.9, -0.9], [-11.86, 1.95, -1.1], [-11.5, 1.86, -1.02]]), 'dark');
  drawModel(pen, v, LEFT_BE, { at: w.pt([0, 0, 0]), heading: (pose.heading ?? 0) + 180, pitch: -(pose.pitch ?? 0), roll: -(pose.roll ?? 0) });
}
/** Behind this you are in the train. */
const IN = -11.3;

/* ── Its glass, for looking through ────────────────────────────────────── */

type Pane = Pick<Face, 'n' | 'd' | 'pts'>;
const solidsOf = (t: Model['tree']): Solid[] => (Array.isArray(t) ? t : [...solidsOf(t.back), ...solidsOf(t.front)]);
/** What is left of a face round a hole in it, in pieces. */
const round = (all: P3[], n: P3, gap: P3[]): P3[][] => {
  const out: P3[][] = [];
  const mid = [0, 1, 2].map((i) => gap.reduce((m, p) => m + p[i], 0) / gap.length);
  let rest = all;
  gap.forEach((a, i) => {
    const b = gap[(i + 1) % gap.length];
    const e = [0, 1, 2].map((k) => b[k] - a[k]);
    if (Math.hypot(...e) < 1e-4) return;
    // Square to that edge, in the face, and away from the hole.
    let m = [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]];
    if ([0, 1, 2].reduce((t, k) => t + m[k] * (mid[k] - a[k]), 0) > 0) m = m.map((k) => -k);
    const off = (p: P3) => m[0] * (p[0] - a[0]) + m[1] * (p[1] - a[1]) + m[2] * (p[2] - a[2]);
    const half = (way: number) => rest.flatMap((p, j): P3[] => { const q = rest[(j + 1) % rest.length]; const [u, w] = [off(p) * way, off(q) * way]; return [...(u >= 0 ? [p] : []), ...(u * w < 0 ? [[0, 1, 2].map((k) => lerp(p[k], q[k], u / (u - w))) as P3] : [])]; });
    const piece = half(1);
    if (piece.length > 2) out.push(piece);
    rest = half(-1);
  });
  return out;
};
/** The first coach in two: its skin without some of its glass, and what is under it and on top of it; and that glass by itself, to be faded. */
const opened = (which: (x: number, y: number) => boolean) => {
  let made: { skin: Model; rest: Model; panes: Pane[] } | null = null;
  return () => {
    if (made) return made;
    const panes: Pane[] = [];
    const span = (l: P3[], k: 0 | 1 | 2) => { const t = l.map((p) => p[k]); return [Math.min(...t), Math.max(...t)]; };
    const [skin, rest]: Solid[][] = [[], []];
    for (const s of solidsOf(FIRST.tree)) {
      const [low, high] = span(s.faces.flatMap((f) => f.pts), 1);
      if (s.wheel || !s.faces.length || high < 1.01 || low > 3.8 || span(s.faces.flatMap((f) => f.pts), 0)[1] < -11.9) { rest.push(s); continue; }
      skin.push({ ...s, faces: s.faces.flatMap((f): Face[] => {
        // Where one piece of the skin ends and the next begins there is a wall across it, that nobody was to see.
        const [y0, y1] = span(f.pts, 1);
        if (Math.abs(f.n[0]) > 0.999 && y1 - y0 > 1.6) return [];
        const gone = f.fills.filter((q) => q.tone === 'glass' && which((span(q.pts, 0)[0] + span(q.pts, 0)[1]) / 2, (span(q.pts, 1)[0] + span(q.pts, 1)[1]) / 2));
        if (!gone.length) return [f];
        panes.push(...gone.map((q) => ({ n: f.n, d: f.d, pts: q.pts })));
        const [one, ...more] = gone.reduce((l, q) => l.flatMap((p) => round(p, f.n, q.pts)), [f.pts]).map((pts): Face => ({ ...f, pts, strokes: [], fills: [] }));
        return one ? [{ ...one, strokes: f.strokes, fills: f.fills.filter((q) => !gone.includes(q)) }, ...more] : [];
      }) });
    }
    return (made = { skin: model(() => skin, FIRST.long, FIRST.tall), rest: model(() => rest, FIRST.long, FIRST.tall), panes });
  };
};
const BACK_OPEN = opened((x, y) => x > 8.4 && y > 1.92);
const SIDE_OPEN = opened((x, y) => Math.abs(x + 2.5) < 1.5 && y > 1.92);
/** A coach with `glass` of its glass, and its inside behind that. */
const seenInto = (r: Room, { skin, rest, panes }: ReturnType<typeof BACK_OPEN>, pose: Pose, glass: number, inside: () => void) => {
  const { pen, v } = r;
  drawModel(pen, v, rest, pose);
  inside();
  drawModel(pen, v, skin, pose);
  if (glass <= 0) return;
  const w = placed(pose);
  const eye = w.inside(v.eye);
  pen.path(panes.filter(({ n, d }) => n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] > d).map(({ pts }) => face(v, pts.map(w.pt))).join(''), 'glass', glass);
};

/* ── Out at the side ───────────────────────────────────────────────────── */

/** The first coach for whoever leaves it by a window: all of it, wherever it is seen from. `says` is for the sign over its last door. */
function bay(r: Room, says: Says | null) {
  const { eye, pen } = r;
  const out = eye[2] > 1.5;
  bulkhead(r, r.x1, 0);
  if (says && !out) sign(r, r.x1 - 0.05, says);
  if (out) {
    pen.path(flatAt(r, r.x0, ROUND), 'end');
    pen.path(run(r, ([[-WAY, FLOOR], [-WAY, LINTEL], [WAY, LINTEL], [WAY, FLOOR]] as P2[]).map(([z, y]): P3 => [r.x0, y, z])), 'line');
  }
  lined(r, r.x0, r.x1, { windows: true, all: out }, out ? [-1] : [-1, 1]);
  lead(r, r.x0, r.x1, out);
  const racks = lit(r, r.x0, r.x1, true, out);
  loaded(r, out);
  racks();
  seated(r, false, out);
  if (out) wall(r, 1, r.x0, r.x1, { windows: true, all: true, tone: 'end' });
}

/* ── All of it ─────────────────────────────────────────────────────────── */

/** Whether a coach is all behind the last one, for whoever comes after the train. */
const covered = (r: Room, pose: Pose) => {
  const [w, [ex, ey, ez]] = [placed(pose), r.eye];
  return [-12.5, 12.5].every((x) => [-1.7, 1.7].every((z) => {
    const p = r.w.inside(w.pt([x, 5.4, z]));
    const t = (-8 - ex) / (p[0] - ex);
    return p[0] > -8 && Math.abs(ez + (p[2] - ez) * t) < 1.5 && ey + (p[1] - ey) * t < 3.9;
  }));
};
/** The express with you in it, on your way in or on your way out: what there is round it, and as much of its inside as can be seen from where you are. */
export function aboard(c: Ctx, items: Item[], says: (i: number) => Says | null) {
  const { pen, v, road, s, car } = c;
  const [last, first] = [roomOf(c, COACHES - 1, 1), roomOf(c, 0, 1)];
  const behind = last.eye[0] < IN;
  const beside = !behind && first.eye[2] > 1.56 && Math.abs(first.eye[0]) < 13;
  if (!behind && !beside) {
    items.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    const i = Math.max(0, Math.min(COACHES - 1, Math.round(-first.eye[0] / PITCH)));
    // It rocks while you walk, and holds still for you to get in and out.
    const still = Math.max(1 - part(last.eye[0], IN, IN + 9), part(-first.eye[0], -1, 2) * part(first.eye[0], -12, -6));
    if (i === 0 && still > 0) { bay(roomOf(c, 0, still), says(0)); return; }
    aisle(c, i, says, 0, still);
    if (i === COACHES - 1) entry(roomOf(c, i, still));
    return;
  }
  const train = rake(road, s, { z: c.scene.lane(s), rolled: (car.rolled ?? s) - s });
  between(c, items, train.map((t, i) => ({ pose: t.pose, nose: i ? undefined : NOSE, draw: () => {
    // How much of its glass there still is: it clears as you come near.
    const glass = behind && i === COACHES - 1 ? 1 - part(last.eye[0], -19.2, -15) : beside && !i ? part(first.eye[2], 3.2, 12) : 1;
    if (behind && i < COACHES - 1 && covered(last, t.pose)) return;
    if (glass >= 1) drawCoach(pen, v, t);
    else if (i) seenInto(last, BACK_OPEN(), t.pose, glass, () => { aisle(c, i, says, 1, 1); entry(last); });
    else seenInto(first, SIDE_OPEN(), t.pose, glass, () => bay(first, null));
  } })));
}
