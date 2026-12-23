/**
 * The hall the express leaves from, after the great ones India's railways
 * built: a vault of iron and glass between two towers with kiosks on them, and
 * a clock in the middle of its fan. The stone is there as the page opens; the
 * iron is thirty-one lines, in the order the opening draws them. x is the way
 * out, and the mouth of the hall faces it.
 */

import { BAY, BAYS, CROWN, HALF, MOUTH, WALL } from '../../art/terminal';
import { arched, box, lines, mark, prism, thin, type On } from '../built';
import { chhatri, cluster, cusped } from '../city';
import type { Ctx } from '../film';
import type { Item } from '../land';
import { say } from '../posters';
import { drawModel, model, steps, type Model } from '../solid';
import { clamp, DEG, face, lerp, part, trace, type Ink, type P2, type P3, type Pen, type View } from '../stage';
import { STALL } from '../street';
import { BENCH, DECK, LAMP_CLOCK, LIP, platform, waiting } from './station';
import { drawTrack, overhead } from './track';

/* ── Its shape ─────────────────────────────────────────────────────────── */

const RISE = CROWN - WALL;
/** The far end of it, and the front of its face, a stone's width before the first rib. */
const [END, FACE] = [MOUTH - BAY * BAYS, MOUTH + 0.7];
/** The band of stone round the mouth. */
const BAND = 1.5;
/** A place on the vault: how far round, from its right foot over to its left, and how far outside of it. */
const bow = (x: number, a: number, out = 0): P3 => [x, WALL + (RISE + out) * Math.sin(a * DEG), (HALF + out) * Math.cos(a * DEG)];
/** From the ground on the left over to the ground on the right. */
const hoop = (x: number, out = 0, n = 30): P3[] => [[x, 0, -HALF - out], ...steps(180, 0, n).map((a) => bow(x, a, out)), [x, 0, HALF + out]];

/** The beam across the mouth, over the trains, and the fan that stands on it: a place in that, by the way from the middle of the beam and the share of the way to the stone. */
const BEAM = 6.5;
const ray = (a: number, q: number): P3 => {
  const [c, s, o] = [Math.cos(a * DEG) / HALF, Math.sin(a * DEG) / RISE, (BEAM - WALL) / RISE];
  const [A, B] = [c * c + s * s, o * s];
  const t = ((-B + Math.sqrt(B * B - A * (o * o - 1))) / A) * q;
  return [FACE - 0.1, BEAM + t * Math.sin(a * DEG), t * Math.cos(a * DEG)];
};
const [HUB, RING] = [0.36, 0.68];
/** Half as wide as the hall is at the beam. */
const SPREAD = ray(0, 1)[2];

/* ── Its thirty-one lines ──────────────────────────────────────────────── */

type Line = { ways: P3[][]; ink: Ink; long: number; /** How strong it is once it is up. */ much: number; /** How it is drawn: 1 evenly, more and it takes its time where you see it. */ rush: number };
const lengthOf = (w: P3[]) => w.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w[i][0], p[1] - w[i][1], p[2] - w[i][2]), 0);
const iron = (ways: P3[][], ink: Ink = 'line', much = 1, rush = 1): Line => ({ ways, ink, much, rush, long: ways.reduce((s, w) => s + lengthOf(w), 0) });
/** The first so much of it. */
const cut = ({ ways, long, rush }: Line, t: number): P3[][] => {
  let left = long * t ** rush;
  const out: P3[][] = [];
  for (const w of ways) {
    if (left <= 0) break;
    const done: P3[] = [w[0]];
    for (let i = 1; i < w.length && left > 0; i++) {
      const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1], w[i][2] - w[i - 1][2]) || 1e-6;
      const k = Math.min(1, left / l);
      done.push([0, 1, 2].map((n) => lerp(w[i - 1][n], w[i][n], k)) as P3);
      left -= l;
    }
    out.push(done);
  }
  return out;
};
/** How many of its ribs are lines of their own; those behind them come with the purlins. */
const RIBS = 10;
const purlin = (a: number) => iron([[...steps(0, BAYS, BAYS).map((k) => bow(MOUTH - BAY * k, a))]], 'detail', 0.8, 1.8);
const painted = (side: 1 | -1) => iron([[[-78.6, DECK + 0.02, side * (LIP + 0.75)], [END, DECK + 0.02, side * (LIP + 0.75)]]], 'line', 1, 1.8);
const IRON: Line[] = [
  iron([hoop(FACE)]),
  iron([[[FACE, BEAM, -SPREAD], [FACE, BEAM, SPREAD]], [[FACE, BEAM - 0.6, SPREAD + 0.08], [FACE, BEAM - 0.6, -SPREAD - 0.08]]]),
  ...[90, 72, 108, 54, 126, 36, 144, 18, 162].map((a) => iron([[ray(a, HUB), ray(a, 1)]])),
  iron([steps(180, 0, 30).map((a) => ray(a, HUB))]), iron([steps(180, 0, 36).map((a) => ray(a, RING))], 'detail'),
  iron([hoop(FACE, BAND)]),
  ...Array.from({ length: RIBS }, (_, i) => iron([hoop(MOUTH - BAY * (i + 1))], 'line', lerp(1, 0.6, i / RIBS))),
  ...[90, 61, 119, 33, 147].map(purlin), painted(1), painted(-1),
];

/* ── What is stone ─────────────────────────────────────────────────────── */

/** One of the two towers, its face to +z: three storeys, a balcony, and a kiosk over it with four little ones. */
const [THICK, HIGH] = [4.6, 15.6];
const TOWER = model(() => {
  const h = THICK / 2;
  const wall = (at: On, u: number) => [
    ...[4.9, 5.2, 10.1, 10.4].map((y) => mark(at(-u, y), at(u, y))),
    cusped(at, 0, 0.7, 2.1, 3.7), thin(at(-1.35, 0.7), at(-1.35, 4.7), at(1.35, 4.7), at(1.35, 0.7)),
    ...[-0.95, 0.95].flatMap((x) => [arched(at, x, 6, 1.1, 3.3, 'glass', 1.4), thin(at(x, 6), at(x, 8.7)), thin(at(x - 0.55, 7.2), at(x + 0.55, 7.2))]),
    arched(at, 0, 11.2, 1.7, 3.3, 'lit', 1.4), thin(at(0, 11.2), at(0, 14.1)), thin(at(-0.85, 12.4), at(0.85, 12.4)), ...[-1.55, 1.55].map((x) => thin(at(x, 11.2), at(x, 14.4))),
    ...lines(at, -u, -u + 0.5, 0, HIGH, 26), ...lines(at, u - 0.5, u, 0, HIGH, 26),
  ];
  return [
    ...box(-h - 0.25, h + 0.25, 0, 0.6, -h - 0.25, h + 0.25, { tone: 'end' }),
    ...box(-h, h, 0.6, HIGH, -h, h, { walls: wall }),
    ...prism([[-h - 0.7, -h - 0.7], [h + 0.7, -h - 0.7], [h + 0.7, h + 0.7], [-h - 0.7, h + 0.7]], HIGH, HIGH + 0.35),
    ...box(-h - 0.4, h + 0.4, HIGH + 0.35, HIGH + 1.25, -h - 0.4, h + 0.4, { walls: (at, u) => steps(-u + 0.3, u - 0.3, 9).map((x) => thin(at(x, HIGH + 0.45), at(x, HIGH + 1.15))) }),
    ...chhatri(0, 0, HIGH + 1.25, 1.75),
  ];
}, THICK, 24);
/** The low house on either side: an arcade, a row of windows, and kiosks on its roof. */
const [WINGS, WING_HIGH] = [40, 8.4];
const WING = model(() => {
  const [h, n] = [WINGS / 2, 9];
  const xs = steps(-h + WINGS / n / 2, h - WINGS / n / 2, n - 1);
  return [
    ...box(-h, h, 0, WING_HIGH, -8, 0, { front: [
      ...xs.flatMap((x) => [arched((u, y) => [u, y, 0.001], x, 0.3, 3, 3.7, 'glass', 1.2), ...[-0.8, 0.8].map((d) => arched((u, y) => [u, y, 0.001], x + d, 5.3, 0.9, 1.9, Math.round(x) % 3 ? 'glass' : 'lit', 1.3))]),
      mark([-h, 4.6, 0.001], [h, 4.6, 0.001]), thin([-h, 4.85, 0.001], [h, 4.85, 0.001]), ...xs.slice(1).map((x) => thin([x - WINGS / n / 2, 0, 0.001], [x - WINGS / n / 2, WING_HIGH, 0.001])),
    ] }),
    ...box(-h - 0.4, h + 0.4, WING_HIGH, WING_HIGH + 0.3, -8.4, 0.5),
    ...box(-h, h, WING_HIGH + 0.3, WING_HIGH + 1.1, -0.5, 0, { front: steps(-h + 0.4, h - 0.4, 44).map((x) => thin([x, WING_HIGH + 0.4, 0.001], [x, WING_HIGH + 1, 0.001])) }),
    ...[-h + 2.4, 0, h - 2.4].flatMap((x) => chhatri(x, -2.4, WING_HIGH + 0.3, x ? 0.95 : 1.2)),
  ];
}, WINGS, 12);
/** What stands before the mouth: towers and wings, their faces the way the train goes. */
const STONE: [m: Model, z: number, x: number][] = [[WING, 1, FACE - 1.4], [WING, -1, FACE - 1.4], [TOWER, 1, FACE - THICK / 2 + 0.6], [TOWER, -1, FACE - THICK / 2 + 0.6]];
/** Where the building ends, on the side the train looks to first. */
export const CORNER: P3 = [FACE - 1.4, 0, HALF + BAND + THICK - 0.25 + WINGS];
const besideIt = (m: Model) => HALF + BAND + (m === TOWER ? THICK / 2 - 0.25 : THICK - 0.25 + WINGS / 2);
/** Bags on the platform: whoever they belong to is somewhere near. */
const BAGS = model(() => cluster([
  ...box(-0.62, 0.42, 0, 0.42, -0.36, 0.36, { front: [mark([-0.35, 0, 0.361], [-0.35, 0.42, 0.361]), mark([0.16, 0, 0.361], [0.16, 0.42, 0.361])] }),
  ...box(-0.5, 0.3, 0.42, 0.74, -0.3, 0.3, { front: [mark([-0.1, 0.42, 0.301], [-0.1, 0.74, 0.301])], tone: 'side' }),
  ...box(0.55, 0.85, 0, 0.72, -0.28, 0.28, { left: [thin([0.549, 0.5, -0.12], [0.549, 0.5, 0.12])] }),
], { loose: 80 }), 1.5, 0.8);

/** The clock in its hub, the time on it that of whoever looks. */
const CLOCK: P2 = [BEAM + 1.95, 1.32];
function drawClock(pen: Pen, v: View, now: Date, alpha: number) {
  const [y, r] = CLOCK;
  const at = (a: number, q: number): P3 => [FACE + 0.12, y + Math.cos(a * DEG) * r * q, -Math.sin(a * DEG) * r * q];
  const ring = (q: number, n = 32) => Array.from({ length: n }, (_, i) => at((i * 360) / n, q));
  pen.path(face(v, ring(1.12)), 'side', alpha);
  pen.path(trace(v, ring(1.12), true), 'line', alpha);
  pen.path(face(v, ring(1)), 'page', alpha);
  pen.path(trace(v, ring(1), true) + Array.from({ length: 12 }, (_, i) => trace(v, [at(i * 30, i % 3 ? 0.84 : 0.74), at(i * 30, 0.93)])).join(''), 'detail', alpha);
  const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()];
  const hand = (a: number, long: number, wide: number) => face(v, [at(a - 90, wide), at(a, long), at(a + 90, wide), at(a + 180, 0.14)]);
  pen.path(hand(h * 30 + m / 2, 0.54, 0.075), 'lit', alpha);
  pen.path(hand(m * 6 + s / 10, 0.82, 0.055), 'lit', alpha);
  pen.path(trace(v, [at(s * 6 + 180, 0.2), at(s * 6, 0.86)]), 'red', alpha);
}

/* ── Drawn ─────────────────────────────────────────────────────────────── */

const run = (v: View, ways: P3[][]) => ways.map((w) => trace(v, w)).join('');
/** From the vault's far foot to its near one, along the hall. */
const strip = (v: View, a: number, b: number, n = 6) => face(v, [...steps(a, b, n).map((d) => bow(MOUTH, d)), ...steps(b, a, n).map((d) => bow(END, d))]);
/** An arch in one of its long walls: where light comes in. */
const ARCADE = Array.from({ length: BAYS }, (_, k): P2[] => { const x = MOUTH - BAY * (k + 0.5); return [[x - 3, DECK], [x + 3, DECK], ...steps(0, 180, 10).map((d): P2 => [x + 3 * Math.cos(d * DEG), 3.3 + 1.1 * Math.sin(d * DEG)])]; });

export type Hung = {
  /** So many of its lines are up; how strong those to come are pencilled in. */
  hung?: number; pencil?: number;
  now: Date;
  /** How much there is of the wire outside: it would go through the headline. */
  wire?: number;
  /** What goes between its two platforms. */
  train: () => void;
};
/** The hall, with whoever is in it. Drawn from outside, in front of its mouth. Says how many of its lines are up. */
export function drawHall(c: Ctx, { hung = Infinity, pencil = 0, now, train, wire = 1 }: Hung): number {
  const { pen, v, road } = c;
  // Lines, by where they belong: on the vault, on the face, on the platforms.
  const kinds = { vault: [1e9, 0], face: [0, 14], vaults: [14, 29], paint: [29, 31] } as const;
  let up = 0;
  const state = IRON.map((_, i) => { const t = clamp((hung - i) / 1.6); if (t >= 1) up += 1; return t; });
  const draw = ([from, until]: readonly [number, number]) => {
    const [faint, live] = [[] as P3[][], [] as P3[][]];
    const done = new Map<string, P3[][]>();
    for (let i = from; i < Math.min(until, IRON.length); i++) {
      const [l, t] = [IRON[i], state[i]];
      if (t < 1 && pencil) faint.push(...l.ways);
      if (t >= 1) { const key = `${l.ink} ${l.much.toFixed(1)}`; done.set(key, [...(done.get(key) ?? []), ...l.ways]); } else if (t > 0) live.push(...cut(l, t));
    }
    pen.path(run(v, faint), 'thin', pencil);
    done.forEach((w, key) => { const [ink, much] = key.split(' '); pen.path(run(v, w), ink as Ink, +much); });
    pen.path(run(v, live), 'red');
  };
  const stand = (i: Item) => i.draw();
  const inside = c.v.eye[0] < MOUTH + 200;

  // Under it all, the ground it is on.
  for (const s of [1, -1]) pen.path(face(v, [[FACE, 0.02, s * 3], [FACE + 11, 0.02, s * 3], [FACE + 11, 0.02, s * 64], [FACE, 0.02, s * 64]]), 'ground');
  // What is behind its mouth: the dark, daylight along the crown, the far end, and an arcade down each side.
  pen.path(face(v, hoop(MOUTH)), 'dark');
  if (inside) {
    pen.path(strip(v, 74, 106), 'end', 0.9);
    pen.path(face(v, hoop(END, 0, 16)), 'side');
    pen.path(face(v, [...steps(180, 0, 12).map((a): P3 => [END, 5.4 + 7.4 * Math.sin(a * DEG), 9 * Math.cos(a * DEG)])]), 'lit');
    pen.path([60, 90, 120].map((a) => trace(v, [[END, 5.4, 0], [END, 5.4 + 7.4 * Math.sin(a * DEG), 9 * Math.cos(a * DEG)]])).join(''), 'detail');
    for (const s of [1, -1]) {
      pen.path(ARCADE.map((a) => face(v, a.map(([x, y]): P3 => [x, y, s * HALF]))).join(''), 'end');
      pen.path(ARCADE.map((a) => trace(v, a.map(([x, y]): P3 => [x, y, s * HALF]))).join('') + trace(v, [[MOUTH, WALL, s * HALF], [END, WALL, s * HALF]]), 'thin');
    }
    // The ribs that have no number come as the purlins get to them.
    const far = part(hung, 24, 29);
    if (far) pen.path(Array.from({ length: Math.round((BAYS - RIBS) * far) }, (_, i) => trace(v, hoop(MOUTH - BAY * (RIBS + 1 + i), 0, 16))).join(''), 'thin', 0.8);
  }
  draw(kinds.vaults);

  const decks = [1, -1].map((s) => {
    const deck = platform(c, { from: END, until: -73.5, z: s * LIP, deep: s * (HALF - LIP), ramp: 5 });
    const on: Item[] = waiting(c, { from: END, until: -79.5, z: s * 3.4, deep: s * 7.4, seed: 11 + s, every: 2.5, far: 70, under: 26, clear: [[-83.6, -81]] });
    const put = (m: Model, x: number, z: number, heading: number) => { const at: P3 = [x, DECK, s * z]; on.push({ depth: v.turn(at)[2], draw: () => drawModel(pen, v, m, { at, heading }) }); };
    for (const x of [-94, -120, -150]) put(LAMP_CLOCK, x, 5.2, 0);
    for (const x of [-101, -112]) put(BENCH, x, 9.6, s > 0 ? 180 : 0);
    put(BAGS, -86.4, 6.3, 20 * s);
    put(BAGS, -106, 4.6, 70);
    if (s > 0) put(STALL, -90, 11, 180);
    return () => { stand(deck); pen.path('', 'thin'); on.sort((a, b) => a.depth - b.depth).forEach(stand); };
  });
  decks[0]();
  drawTrack(pen, v, road, c.s, { from: END + 2, until: FACE, behind: 400, red: [[-1, END + 2, FACE]] });

  // Its face: the stone round the mouth, as deep as it is; glass in the fan; and what stands on either side.
  pen.path(face(v, [...hoop(FACE), ...hoop(MOUTH - 0.7).reverse()]), 'end');
  pen.path(trace(v, hoop(MOUTH - 0.7)), 'thin');
  STONE.map(([m, s, x]) => ({ m, at: [x, 0, s * besideIt(m)] as P3 })).sort((a, b) => v.turn(a.at)[2] - v.turn(b.at)[2])
    .forEach(({ m, at }) => drawModel(pen, v, m, { at, heading: -90 }));
  pen.path(face(v, [...hoop(FACE, BAND), ...hoop(FACE).reverse()]), 'side');
  pen.path(steps(180, 0, 40).map((a) => trace(v, [bow(FACE, a, 0.02), bow(FACE, a, 0.95)])).join('') + trace(v, hoop(FACE, 0.95)) + [1.2, 2.4, 3.6].flatMap((y) => [1, -1].map((s) => trace(v, [[FACE, y, s * HALF], [FACE, y, s * (HALF + 0.95)]]))).join(''), 'thin', 0.8);
  pen.path(face(v, steps(180, 0, 30).map((a) => ray(a, 1))), 'glass', 0.62);
  const beam = part(hung, 2.6, 3.4);
  if (beam) pen.path(face(v, [[FACE, BEAM, -SPREAD], [FACE, BEAM, SPREAD], [FACE, BEAM - 0.6, SPREAD], [FACE, BEAM - 0.6, -SPREAD]]), 'side', beam);
  draw(kinds.face);
  drawClock(pen, v, now, 1);
  if (beam) drawModel(pen, v, PLATE, { at: [FACE + 0.02, 0, 0], heading: -90 }, { opacity: beam });

  train();
  decks[1]();
  draw(kinds.paint);
  // The wire, as far as the film's own first mast.
  if (wire) overhead(c, { from: -96, until: 0, behind: 400, side: 0, alpha: wire }).sort((a, b) => a.depth - b.depth).forEach(stand);
  return up;
}
/** The number of the platform, on the beam: as many as there are lines. */
const PLATE = model(() => box(-1.7, 1.7, BEAM - 0.66, BEAM + 0.06, 0, 0.12, { tone: 'glass', more: (b) => say(b, 'PLATFORM 32', [0, BEAM - 0.3, 0.13], 0.42) }), 3.4, 8);
