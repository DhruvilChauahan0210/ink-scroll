/* ── 4. Through a mountain, over the gorge behind it, and down to a dam ── */

import { fit, once, page } from '../aloft';
import { beam, box, type Built, facet, hash, lines, prism, thin, uprights, wire } from '../built';
import type { Ctx, Scene } from '../film';
import { drawBirds, drawClouds, drawRidges, drawSun, type Item, makeRoad, strides } from '../land';
import { range } from '../massif';
import { paint, plants, poseOf, stand, type Stand, surfaceOf } from '../props';
import { card, say } from '../posters';
import { type Brush, drawModel, model, type Model, placed, type Pose, type Solid, steps } from '../solid';
import { clamp, DEG, face, lerp, part, trace, type P2, type P3, type View } from '../stage';
import { between, shade } from './haul';
import { bars, deck, drawSea, flag, gull, LOW, piers, SAIL, sail } from './sea';
import { COACHES, LONG, NOSE, PITCH, RAIL, WIRE } from './seat';
import { ahead, drawTrack, nearest, overhead } from './track';
import { drawCoach, rake } from './train';

/** Where the line comes to land, goes into the mountain and out of it on the other side, and into the next one. */
const SHORE = 66;
const [IN, OUT, ON] = [185, 285, 685];
/** How far down the river is; and the arch: where its middle is, half of what it spans, and how far down its feet stand. */
const FLOOR = -150;
const [MID, HALF, FEET, CROWN] = [480, 139, -92, -13];

/* ── This side of the mountain ─────────────────────────────────────────── */

const ACROSS = [-900, -560, -380, -260, -180, -130, -96, -72, -54, -40, -28, -18, -9, 0, 9, 18, 28, 40, 54, 72, 96, 130, 180, 260, 380, 560, 900];
const coast = (z: number) => SHORE + 0.2 * Math.max(0, Math.abs(z) - 14) + (7 * Math.sin(z / 27 + 2) + 4 * Math.sin(z / 11)) * part(Math.abs(z), 8, 34);
const [RIM, EDGE] = [ACROSS.map((z): P3 => [coast(z), 0, z]), ACROSS.map((z): P3 => [coast(z) - 11 - 3 * Math.sin(z / 19), LOW, z])];
const drawCoast = ({ pen, v, t }: Ctx) => {
  pen.path(face(v, [...RIM, ...[...EDGE].reverse()]), 'ground');
  const foam = (o: number) => trace(v, EDGE.map(([x, y, z]): P3 => [x - o + 0.7 * Math.sin(z / 5 + o), y + 0.02, z]));
  pen.path(trace(v, EDGE), 'detail');
  pen.path(foam(1.6 + 0.8 * Math.sin(t * 0.7)) + foam(4.2 + 1.1 * Math.sin(t * 0.7 + 1.4)), 'thin', 0.8);
  pen.path(face(v, [...RIM, [1500, 0, 900], [1500, 0, -900]]), 'earth');
  pen.path(trace(v, RIM), 'detail', 0.7);
};
/** What the last girder lies on. */
const BANK = model(() => box(-1.2, 0, LOW, 0.4, -4.6, 4.6, { walls: (at, h) => [...lines(at, -h, h, LOW, 0.1, 9), ...uprights(at, -h, h, LOW, 0.1, 4)] }), 9, 2);
const FIRST = model(() => range([
  { at: [-6, 84, -112], wide: 124, spurs: 6, seed: 12, pines: 0.3 }, { at: [128, 70, -96], wide: 104, spurs: 5, seed: 31, pines: 0.3 }, { at: [-150, 112, -170], wide: 170, spurs: 6, seed: 7, pines: 0.2 },
  { at: [60, 138, -260], wide: 210, spurs: 6, seed: 44, pines: 0.1 },
]), 400, 140);

/* ── In it ─────────────────────────────────────────────────────────────── */

/** Half as wide as it is, and as high as its walls go straight up; over that it is round. */
const [BORE, SPRING] = [4.6, 4.5];
const mouth = (x: number, g = 1): P3[] => [[x, 0, -BORE * g], ...steps(180, 0, 14).map((a): P3 => [x, SPRING + BORE * g * Math.sin(a * DEG), BORE * g * Math.cos(a * DEG)]), [x, 0, BORE * g]];
/** The mouth of it: dressed stone, longer stones round the arch, a ledge on top, and walls that go down with the slope beside it; on a steep one, all of it on a foot of its own. */
const [PORTAL, HIGH] = [false, true].map((steep) => model(() => {
  const [w, top] = [10.4, 13.4];
  const arch = mouth(0).map(([, y, z]): P2 => [z, y]);
  const front = facet([[0, 0, -w], ...arch.map(([z, y]): P3 => [0, y, z]), [0, 0, w], [0, top, w], [0, top, -w]], [-20, 5, 0], 'side');
  const row = (y: number): P3[][] => {
    const gap = y < SPRING ? BORE + 1.3 : y < SPRING + BORE + 1.2 ? Math.sqrt(Math.max(0, (BORE + 1.3) ** 2 - (y - SPRING) ** 2)) : 0;
    return gap ? [[[0, y, -w], [0, y, -gap]], [[0, y, gap], [0, y, w]]] : [[[0, y, -w], [0, y, w]]];
  };
  const ring = (g: number) => [[0, 0, -BORE * g] as P3, ...steps(180, 0, 16).map((a): P3 => [0, SPRING + BORE * g * Math.sin(a * DEG), BORE * g * Math.cos(a * DEG)]), [0, 0, BORE * g] as P3];
  front.strokes = [
    { pts: ring(1), ink: 'line' }, { pts: ring(1.28), ink: 'line' }, { pts: [[0, 0, -w], [0, top, -w], [0, top, w], [0, 0, w]], ink: 'line' },
    ...steps(1.1, 12.2, 9).flatMap((y, i) => [...row(y).map((pts) => ({ pts, ink: 'thin' as const })), ...steps(-w, w, 9).filter((_, k) => k % 2 === i % 2).flatMap((z) => (Math.hypot(z, Math.max(0, y - SPRING)) < BORE * 1.32 && y < SPRING + BORE * 1.3 ? [] : [{ pts: [[0, y, z], [0, y + 1.2, z]] as P3[], ink: 'thin' as const }]))]),
    ...steps(180, 0, 16).map((a) => ({ pts: [1, 1.28].map((g): P3 => [0, SPRING + BORE * g * Math.sin(a * DEG), BORE * g * Math.cos(a * DEG)]), ink: 'thin' as const })),
    ...[-1, 1].flatMap((q) => [1.5, 3].map((y) => ({ pts: [1, 1.28].map((g): P3 => [0, y, q * BORE * g]), ink: 'thin' as const }))),
  ];
  return [
    // The walls beside it hold the slope: they stand back, and come down in steps.
    ...[-1, 1].flatMap((q) => [[w, 4.4, 9.6], [w + 4.4, 4.2, 6]].flatMap(([z, wide, high], i) => box(-9, -1 - i * 1.2, steep ? -13 - i * 7 : 0, high, Math.min(q * z, q * (z + wide)), Math.max(q * z, q * (z + wide)), { walls: (at, h) => lines(at, -h, h, steep ? -13 - i * 7 : 0, high, Math.round(high) + (steep ? 12 + i * 6 : 0)), tone: 'end' }))),
    ...(steep ? box(-0.25, 0, -13, 0, -w, w, { walls: (at, h) => [...lines(at, -h, h, -13, 0, 11), ...steps(0, 10, 10).flatMap((r) => uprights(at, -h + (r % 2 ? 1.6 : 0), h - (r % 2 ? 1.6 : 0), -13 + r * 1.18, -11.8 + r * 1.18, 6))] }) : []),
    { faces: [front, facet([[0, 0, w], [0, top, w], [-12, top, w], [-12, 0, w]], [-6, 5, 0], 'end'), facet([[0, 0, -w], [0, top, -w], [-12, top, -w], [-12, 0, -w]], [-6, 5, 0], 'end')] },
    ...box(-12, 0.5, top, top + 0.8, -w - 0.5, w + 0.5), ...box(-1.2, 0.2, top + 0.8, top + 2, -w + 1, w - 1, { walls: (at, h) => uprights(at, -h, h, top + 0.8, top + 2, Math.round(h * 1.3)), tone: 'end' }),
    ...prism([[-0.2, -0.8], [0.34, -0.7], [0.34, 0.7], [-0.2, 0.8]], SPRING + BORE - 0.1, SPRING + BORE * 1.28 + 0.6),
  ];
}, 28, 15, steep));
/** Its inside, from one place along it to another: rings of concrete, what is hung along its walls, and the lamps. `deep` is how far into it you can see. */
const tube = (c: Ctx, from: number, until: number, deep = Infinity) => {
  const { pen, v } = c;
  const a = Math.max(from, until - deep);
  if (until - a < 0.5) return;
  const along = (y: number, z: number) => trace(v, steps(a, until, 6).map((x): P3 => [x, y, z]));
  pen.path(face(v, [[a, 0.02, -BORE], [until, 0.02, -BORE], [until, 0.02, BORE], [a, 0.02, BORE]]), 'end');
  for (const q of [-1, 1]) pen.path(face(v, [[a, 0, q * 3.3], [until, 0, q * 3.3], [until, 0.75, q * 3.3], [a, 0.75, q * 3.3]]) + face(v, [[a, 0.75, q * 3.3], [until, 0.75, q * 3.3], [until, 0.75, q * BORE], [a, 0.75, q * BORE]]), 'side');
  let [fine, bold, lit, glow] = ['', '', '', ''];
  for (let k = Math.ceil(a / 4); k * 4 <= until; k++) {
    const r = trace(v, mouth(k * 4));
    if (k % 3) fine += r; else bold += r;
    if (k % 3 === 1) for (const q of [-1, 1]) {
      const at = (x: number, y: number, z: number): P3 => [k * 4 + x, y, q * z];
      lit += face(v, [at(-0.7, 4.1, 4.5), at(0.7, 4.1, 4.5), at(0.7, 4.42, 4.5), at(-0.7, 4.42, 4.5)]);
      glow += trace(v, [at(-0.7, 3.9, 4.52), at(-1.5, 2.2, 4.56)]) + trace(v, [at(0.7, 3.9, 4.52), at(1.5, 2.2, 4.56)]);
    }
  }
  pen.path(fine, 'thin', 0.55); pen.path(bold, 'thin', 0.95); pen.path(glow, 'thin', 0.7);
  pen.path([-1, 1].flatMap((q) => [[0.75, 3.3], [0.75, BORE], [2, BORE], [2.3, BORE], [2.6, BORE], [3.3, BORE]].map(([y, z]) => along(y, q * z))).join('') + along(SPRING + BORE, 0) + along(SPRING + 3.8, 2.6) + along(SPRING + 3.8, -2.6), 'thin', 0.85);
  pen.path(lit, 'lit');
};

/* ── The gorge ─────────────────────────────────────────────────────────── */

/** All of it stands on the river, and is told from there. */
const LAND: Pose = { at: [0, FLOOR, 0] };
/** The mountains the two ends of the bridge lie on, and the ones behind them; and what there is behind the dam. */
const WALLS = model(() => range([
  { at: [199, 330, -45], wide: 215, spurs: 7, seed: 8, pines: 0.3 }, { at: [776, 330, -45], wide: 215, spurs: 7, seed: 25, pines: 0.3 },
  { at: [196, 236, -262], wide: 236, spurs: 6, seed: 23, pines: 0.2 }, { at: [772, 250, -250], wide: 250, spurs: 6, seed: 14, pines: 0.2 },
]), 900, 330);
const BEHIND = model(() => range([
  { at: [250, 330, -640], wide: 330, spurs: 6, seed: 5 }, { at: [700, 380, -700], wide: 380, spurs: 6, seed: 18 }, { at: [470, 262, -820], wide: 300, spurs: 5, seed: 9 },
]), 1200, 380);

/* ── The bridge over it ────────────────────────────────────────────────── */

/** From how far off a thing still has its lines goes by its metres. What is as big as this is made so many times smaller, and stands there so many times larger. */
const BIG = 8;
const grand = (make: () => Solid[], long: number, tall: number) => model(() => {
  const less = (pts: P3[]) => pts.map(([x, y, z]): P3 => [x / BIG, y / BIG, z / BIG]);
  return make().map((o): Solid => ({ faces: o.faces.map((f) => ({
    ...f, d: f.d / BIG, pts: less(f.pts), fills: f.fills.map((m) => ({ pts: less(m.pts), tone: m.tone })),
    strokes: f.strokes.map((m) => ({ pts: less(m.pts), ink: m.ink, ...(m.edge ? { edge: { ...m.edge, d: m.edge.d / BIG } } : {}) })),
  })) }));
}, long / BIG, tall / BIG);

/** The arch is two ribs that lean on each other: closer together at the crown than at their feet. `u` goes from -1 to 1. */
const PANELS = 26;
const bow = (u: number) => lerp(CROWN, FEET, 0.92 * u * u + 0.08 * u ** 4);
const thick = (u: number) => lerp(6, 10.5, u * u);
const lean = (y: number) => lerp(4, 12.5, clamp((y - CROWN) / (FEET - CROWN)));
const rib = (q: number, u: number, low = false): P3 => { const y = bow(u) - (low ? thick(u) : 0); const slope = low ? thick(u) * 0.62 * u : 0; return [u * HALF - slope, y, q * lean(y)]; };
const US = steps(-1, 1, PANELS);
const RIB = [-1, 1].map((q) => grand(() => [
  ...bars([...US.slice(1).flatMap((u, i) => beam(rib(q, US[i], i < PANELS / 2), rib(q, u, i >= PANELS / 2), 0.55, 'end')), ...US.flatMap((u) => beam(rib(q, u), rib(q, u, true), 0.6, 'end'))]),
  ...bars([true, false].flatMap((low) => US.slice(1).flatMap((u, i) => beam(rib(q, US[i], low), rib(q, u, low), 1.6, low ? 'top' : 'side')))),
], HALF * 2, 90));
/** What holds the two apart. */
const BRACE = model(() => wire(-HALF, HALF, FEET - 10, CROWN, -13, 13, [
  ['detail', US.flatMap((u): P3[][] => [[rib(-1, u), rib(1, u)], [rib(-1, u, true), rib(1, u, true)]])],
  ['thin', US.slice(1).flatMap((u, i): P3[][] => [[rib(-1, US[i], true), rib(1, u, true)], [rib(1, US[i], true), rib(-1, u, true)]])],
], 0.4), HALF * 2, 90);
/** The girder: how wide and how deep. */
const [WIDE, DEEP] = [3.4, -3.2];
/** Pairs of legs under it, from the girder down to so far, wider apart the further down: the legs, and how they are laced. */
type Leg = [x: number, foot: number, spread: number, thick: number];
const at = ([x, foot, spread]: Leg, q: number, y: number): P3 => [x, y, q * lerp(2.6, spread, (DEEP - y) / (DEEP - foot))];
const legs = (list: Leg[], q: number) => grand(() => bars(list.flatMap((l) => beam(at(l, q, DEEP), at(l, q, l[1]), l[3], 'side'))), 400, 90);
const laces = (list: Leg[]) => model(() => wire(-200, 200, FEET, DEEP, -13, 13, [['thin', list.flatMap((l): P3[][] => {
  const ys = steps(DEEP, l[1], Math.max(1, Math.round((DEEP - l[1]) / 9)));
  return ys.slice(1).flatMap((y, i): P3[][] => [[at(l, -1, ys[i]), at(l, 1, y)], [at(l, 1, ys[i]), at(l, -1, y)], [at(l, -1, y), at(l, 1, y)]]);
})]], 0.8), 400, 90);
/** On the arch; and on the slopes on either side of it, as far down as those are there. */
const ON_ARCH = [0.98, 0.84, 0.69, 0.54, 0.39, 0.24].flatMap((u) => [-u, u]).map((u): Leg => [u * HALF, bow(u) + 0.6, lean(bow(u)), 1.4]);
const ON_ROCK: Leg[] = [[302 - MID, -30, 4, 2.2], [321 - MID, -66, 5.4, 2.4], [641 - MID, -66, 5.4, 2.4], [664 - MID, -30, 4, 2.2]];
const LEGS = [-1, 1].map((q) => legs([...ON_ARCH, ...ON_ROCK], q));
const LACES = laces([...ON_ARCH, ...ON_ROCK]);
/** What the arch stands on, and those that stand on the rock: no line below them, for there they go into it. */
const block = ([x, y, z]: P3, a: number, b: number, tall: number, n: number, off = 0): Solid[] =>
  prism([[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], y - tall, y, { to: [[x - a * 0.64 - off, z - b * 0.72], [x + a * 0.64 - off, z - b * 0.72], [x + a * 0.64 - off, z + b * 0.72], [x - a * 0.64 - off, z + b * 0.72]], tone: 'side', on: (o, h) => lines(o, -h, h, y - tall, y, n) })
    .map((o) => ({ ...o, faces: o.faces.map((m) => ({ ...m, strokes: m.strokes.filter((l) => l.pts.some((p) => p[1] > y - tall + 0.1)) })) }));
const SHOES = grand(() => [-1, 1].flatMap((q) => [...[-1, 1].flatMap((s) => block([q * (HALF + 1), FEET - 1.5, s * 12.6], 7, 5, 20.5, 4, q)), ...ON_ROCK.flatMap(([x, y, z]) => block([x, y + 1, q * z], 4.4, 3, 9, 2))]), HALF * 2, 90);
/** The way it goes over: a box of steel, stiffened every four metres. */
const girder = (c: Ctx) => {
  const { pen, v, road, s } = c;
  const mid = clamp(nearest(road, v.eye, s, 420), OUT, ON);
  const run = strides(road, OUT, ON, mid);
  const strip = (za: number, ya: number, zb: number, yb: number) => face(v, [...run.map((d) => road.side(d, za, ya)), ...run.map((d) => road.side(d, zb, yb)).reverse()]);
  const along = (z: number, h: number) => trace(v, run.map((d) => road.side(d, z, h)));
  const [, ey, ez] = v.eye;
  const near = ez > 0 ? WIDE : -WIDE;
  if (ey < DEEP) {
    pen.path(strip(-2.5, DEEP, 2.5, DEEP), 'dark');
    let cross = '';
    for (let k = Math.ceil(OUT / 8); k * 8 <= ON; k++) if (Math.abs(k * 8 - v.eye[0]) < 170) cross += trace(v, [road.side(k * 8, -2.5, DEEP), road.side(k * 8, 2.5, DEEP)]) + trace(v, [road.side(k * 8, -2.5, DEEP), road.side(k * 8 + 8, 2.5, DEEP)]);
    pen.path(cross, 'thin', 0.8);
  }
  if (ey > 0.4) pen.path(strip(-WIDE, 0.42, WIDE, 0.42), 'end');
  pen.path(strip(near * 0.74, DEEP, near * 0.74, 0), 'side');
  pen.path(strip(near, 0, near, 0.42), 'top');
  let ribs = '';
  for (let k = Math.ceil(OUT / 4); k * 4 <= ON; k++) if (Math.abs(k * 4 - mid) < 130 || k % 2) ribs += trace(v, [road.side(k * 4, near, 0), road.side(k * 4, near * 0.74, -0.8), road.side(k * 4, near * 0.74, DEEP)]);
  pen.path(ribs, 'thin', 0.8);
  pen.path(along(near, 0.42) + along(near, 0) + along(near * 0.74, DEEP) + (ey > 0.4 ? along(-near, 0.42) : ''), 'line');
  // Rails for whoever walks it.
  let posts = '';
  for (let k = Math.ceil(Math.max(OUT, mid - 90) / 3); k * 3 < Math.min(ON, mid + 90); k++) for (const q of [-1, 1]) posts += trace(v, [road.side(k * 3, q * WIDE, 0.42), road.side(k * 3, q * WIDE, 1.5)]);
  pen.path(posts + [-1, 1].map((q) => along(q * WIDE, 1.5) + along(q * WIDE, 0.96)).join(''), 'thin', 0.75);
};

/* ── The dam ───────────────────────────────────────────────────────────── */

/** What is written on its wall, how far the falling water is, and how much of the letters there is: told by whoever draws it. */
const wall = { high: 47.5, low: 11.9, t: 0 };
const damOf = (shape: number, big: boolean): Built & { body: () => Solid[] } => {
  // The one across the gorge; or a weir beside the line, with the same face.
  const g = big ? 1 : 0.17;
  const { wide, high } = big ? fit(90, shape, 44) : fit(15, shape, 8.5);
  const y = big ? 61 : 3.3 + high / 2;
  const s = { x: 0, y, z: (big ? 1 : 0.3), wide, high };
  const [half, top] = big ? [170, 113] : [wide / 2 + 4.6, y + high / 2 + 3.1];
  /** So many kilobytes, as metres over the river. */
  const level = (kb: number) => (big ? 6 + kb * 2 : lerp(y - high / 2 - 0.95, top - 0.5, (kb - 11.9) / 35.6));
  const near = (b: Brush, m: number) => b.k * g > m;
  const gauge = wide / 2 + 11 * g;
  const at = (x: number, h: number, z = 0.04): P3 => [x, h, z];
  const told = (b: Brush) => {
    const { pen, v, w, opacity } = b;
    if (b.eye[2] <= 0) return;
    const go = (pts: P3[]) => trace(v, pts.map(w.pt));
    for (const [kb, ink, line, text] of [[wall.high, 'word', 'line', 'GSAP + ScrollTrigger + DrawSVG'], [wall.low, 'word-red', 'red', 'svg-scroll-draw']] as const) {
      const h = level(kb);
      pen.path(go([at(-gauge - 5 * g, h), at(big ? wide / 2 + 14 : wide / 2 + 1, h)]), line, opacity);
      const to = kb === wall.high ? h - 6.4 * g : h - 6.6 * g;
      if (!near(b, 0.8)) continue;
      say(b, `${kb} KB`, at(0, to), 8 * g, ink);
      // On an upright page they go below one another.
      const tight = wide < 48 * g;
      if (near(b, 1.6)) (tight ? text.split(/ (?=\+ D)/) : [text]).forEach((l, i) => say(b, l, at(0, to - (tight ? 4.7 + 3.5 * i : 6.6) * g), (tight ? 2.9 : 3.7) * g, 'mono'));
    }
    // What the water left when it went down from there.
    if (near(b, 1.2)) pen.path(steps(-gauge - 4 * g, wide / 2 + 13 * g, 60).map((x, i) => go([at(x, level(wall.high) - 0.4 * g), at(x, level(wall.high) - lerp(1.5, 9, hash(i * 7)) * g)])).join(''), 'thin', opacity * 0.6);
    // The staff: a mark for every kilobyte, a long one for every ten.
    const staff = -gauge;
    const [lo, hi, w0] = [level(big ? 0 : 8), level(big ? 51 : 48.4), staff - 3.4 * g];
    pen.path(face(v, [at(w0, lo), at(staff, lo), at(staff, hi), at(w0, hi)].map(w.pt)), 'page', opacity);
    pen.path(go([at(w0, lo), at(staff, lo), at(staff, hi), at(w0, hi), at(w0, lo)]), 'detail', opacity);
    if (near(b, 0.9)) pen.path(Array.from({ length: 51 }, (_, i) => (level(i) > lo && level(i) < hi && (near(b, 2.6) || i % 5 === 0) ? go([at(staff, level(i)), at(staff - (i % 10 ? (i % 5 ? 1 : 1.7) : 3.4) * g, level(i))]) : '')).join(''), 'thin', opacity);
    if (near(b, 2)) for (const i of big ? [10, 20, 30, 40, 50] : [10, 20, 30, 40]) say(b, `${i}`, at(staff - 6.4 * g, level(i)), 3.6 * g, 'mono');
  };
  /** Water over it between its piers, from the gates to the pool. */
  const [w0, w1, bays] = [84, 136, 4];
  const falls = (b: Brush) => {
    const { pen, v, w, opacity } = b;
    if (b.eye[2] <= 0) return;
    const lit: string[] = [];
    let [body, foam] = ['', ''];
    for (let i = 0; i < bays; i++) {
      const [a, z] = [lerp(w0, w1, i / bays) + 1.6, lerp(w0, w1, (i + 1) / bays) - 1.6];
      body += face(v, [[a, 104, 0.6], [z, 104, 0.6], [z + 1, 2, 5], [a - 1, 2, 5]].map((p) => w.pt(p as P3)));
      for (let k = 0; k < 9; k++) {
        const [x, r] = [lerp(a, z, (k + 0.5) / 9), hash(i * 11 + k)];
        for (let n = 0; n < 3; n++) {
          const q = (wall.t * (0.16 + 0.05 * r) + r + n / 3) % 1;
          const [p, e] = [q ** 1.5, Math.min(1, (q + 0.16) ** 1.5)];
          lit.push(trace(v, [p, e].map((u): P3 => w.pt([x + (hash(k + n) - 0.5) * u, lerp(104, 3, u), lerp(0.7, 5.1, u)]))));
        }
      }
    }
    for (let k = 0; k < 16; k++) { const x = lerp(w0 - 6, w1 + 6, k / 15); const r = 3.4 + 2.2 * Math.sin(wall.t * 1.7 + k * 2.2) + 3 * hash(k); foam += face(v, steps(0, 180, 6).map((a) => w.pt([x + r * 1.2 * Math.cos(a * DEG), r * Math.sin(a * DEG), 7]))); }
    pen.path(body, 'top', opacity);
    pen.path(lit.join(''), 'detail', opacity * 0.8);
    pen.path(foam, 'end-line', opacity);
  };
  const lamp = (x: number): P3[][] => [[[x, top + 1, -2], [x, top + 8, -2], [x, top + 8.4, -4.6]]];
  const body = () => [
    ...box(-half, half, 0, top, -22 * g, 0, { front: big ? [
      // As it was poured: in blocks, one lift on the other.
      ...steps(-half, half, 22).map((x) => thin([x, 0, 0.01], [x, top, 0.01])), ...steps(0, top, 14).slice(1, -1).map((h) => thin([-half, h, 0.01], [half, h, 0.01])),
    ] : lines((u, h) => [u, h, 0.01], -half, half, 0, top, 7), tone: 'side' }),
    // Its crest: a ledge, the road behind a wall, lamps along it.
    ...box(-half, half, top, top + 1.6 * g, -23 * g, 1.6 * g, { tone: 'top' }), ...box(-half, half, top + 1.6 * g, top + 3.4 * g, 0.4 * g, 1.2 * g, { walls: (f, h) => uprights(f, -h, h, top + 1.6 * g, top + 3.4 * g, Math.round(h / (big ? 3 : 1.2))), tone: 'end' }),
    ...(big ? [
      ...Array.from({ length: bays + 1 }, (_, i) => lerp(w0, w1, i / bays)).flatMap((x) => box(x - 1.6, x + 1.6, 92, top + 11, -8, 4.4, { tone: 'end' })),
      ...box(w0 - 3, w1 + 3, top + 11, top + 13, -8, 4.8, { walls: (f, h) => uprights(f, -h, h, top + 11, top + 13, Math.round(h / 2)) }),
      ...Array.from({ length: bays }, (_, i) => (lerp(w0, w1, i / bays) + lerp(w0, w1, (i + 1) / bays)) / 2).flatMap((x) => box(x - 2.4, x + 2.4, top + 13, top + 17, -5, 2, { walls: () => [], tone: 'end' })),
      ...box(-half + 30, -half + 47, top + 1.6, top + 13, -14, -4, { walls: (f, h) => [...uprights(f, -h, h, top + 5, top + 10, 5), ...lines(f, -h, h, top + 5, top + 10, 1)], tone: 'end' }),
    ] : []),
  ];
  const signs = () => [
    ...box(-half, half, 0, top, 0.02, 0.06, { ghost: true, more: told }),
    ...(big ? [
      ...wire(-half, half, top + 1, top + 9, -5, 0, [['detail', steps(-half + 12, half - 12, 14).flatMap(lamp)]], 1.2),
      ...box(w0, w1, 0, 104, 0.02, 5, { ghost: true, more: falls }),
      ...flag([-half + 38, top + 22, -9], [-half + 38, top + 25, -9], [-half + 43, top + 23.4, -9]), ...wire(-half + 37.9, -half + 38.1, top + 13, top + 25, -9.1, -8.9, [['detail', [[[-half + 38, top + 13, -9], [-half + 38, top + 25, -9]]]]], 1),
    ] : []),
    ...box(-wide / 2 - 1.2 * g * 2, wide / 2 + 1.2 * g * 2, y - high / 2 - 2.4 * g, y + high / 2 + 2.4 * g, 0.02, s.z - 0.04, { tone: 'end' }), ...box(-wide / 2, wide / 2, y - high / 2, y + high / 2, s.z - 0.04, s.z, { more: page(s, card(s, 'A fifth', 'of the bytes')) }),
  ];
  return { face: s, model: model(() => (big ? signs() : [...body(), ...signs()]), half * 2, top), body };
};
const GREAT: Stand = { what: once((shape) => damOf(shape, true)), s: MID, z: -300, turn: 0, y: FLOOR };
const BODY = grand(() => damOf(2, true).body(), 340, 130);
/** For what comes after: a weir with the same wall round the page, small enough to stand beside a line. */
export const DAM: Stand = { what: once((shape) => damOf(shape, false)), s: 30, z: 16, turn: 154 };

/* ── The scene ─────────────────────────────────────────────────────────── */

/** The river: it shivers all the way from the dam to you, and is white where it falls in. */
const current = ({ pen, v, t }: Ctx) => {
  let [d, e] = ['', ''];
  for (let i = 0; i < 72; i++) {
    const [r, k] = [hash(i * 7), hash(i * 5)];
    // Closer together the further off it is.
    const z = lerp(-288, 60, (i / 72) ** 1.25) + 5 * k;
    const x = 477 + (r - 0.5) * lerp(110, 260, part(z, -260, 0)) + 3 * Math.sin(t * 0.3 + i);
    const long = lerp(4, 13, k) * (0.72 + 0.28 * Math.sin(t * 0.8 + i * 1.7));
    const l = trace(v, steps(-1, 1, 4).map((a): P3 => [x + a * long, FLOOR + 0.05, z + 0.7 * Math.sin(a * 4 + i)]));
    if (i % 3) d += l; else e += l;
  }
  pen.path(d, 'thin'); pen.path(e, 'detail', 0.62);
};
/** Down on the river: round boats of cane and hide, and whoever paddles them. */
const coracle = ({ pen, v, t }: Ctx, [x, y, z]: P3, i: number) => {
  const turn = t * 0.12 * (i % 2 ? 1 : -1) + i * 2;
  const [cx, cz] = [x + 9 * Math.sin(t * 0.05 + i * 2), z + 6 * Math.cos(t * 0.06 + i)];
  const ring = (r: number, h: number) => steps(0, 340, 17).map((a): P3 => [cx + r * Math.cos(a * DEG), y + h, cz + r * Math.sin(a * DEG)]);
  const at = (a: number, h: number): P3 => [cx + a * Math.cos(turn), y + h, cz + a * Math.sin(turn)];
  pen.path(trace(v, ring(4.6, 0.02)), 'thin', 0.7);
  pen.path(face(v, [at(-2.3, 1.1), at(-1.7, 0.02), at(1.7, 0.02), at(2.3, 1.1)]) , 'top');
  pen.path(face(v, ring(2.3, 1.1)), 'glass-line');
  pen.path(face(v, [at(-0.5, 0.8), at(-0.42, 2.3), at(0.42, 2.3), at(0.5, 0.8)]) + face(v, [at(-0.3, 2.35), at(-0.3, 2.95), at(0.3, 2.95), at(0.3, 2.35)]), 'end-line');
  pen.path(trace(v, [at(-0.5, 2.7), at(2.9, 0.1)]), 'line');
};

const SAIL_2: Stand = { ...SAIL, s: -36, z: 27 };
/** How far into the mountain you see past the edge of its mouth, for what is so far to your side of the middle of the line. */
const depthOf = ({ eye: [x, y, z] }: View, own = 1.66) => {
  const past = (o: number, edge: number, to: number) => (Math.abs(o) <= edge + 0.3 ? Infinity : ((x - OUT) * (edge - to)) / (Math.abs(o) - edge));
  return Math.max(0, Math.min(past(z, BORE, own), past(y, SPRING + BORE, 4.9)));
};
/** One side of a plane; and how far on it a place is. */
type Side = { n: P3; d: number };
const over = ({ n, d }: Side, p: P3) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d;
/** Where a line that goes from this side to the other gets there. */
const gate = (w: Side, a: P3, b: P3): P3 => { const [i, j] = [over(w, a), over(w, b)]; const t = i / (i - j); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
/** What there is of a line on this side of it, in pieces; and of a shape. */
const pieces = (w: Side, pts: P3[]) => {
  const out: P3[][] = [];
  pts.forEach((p, i) => {
    const [a, last] = [over(w, p) >= 0, i > 0 && over(w, pts[i - 1]) >= 0];
    if (a && !last) out.push(i ? [gate(w, p, pts[i - 1])] : []);
    if (a) out[out.length - 1].push(p); else if (last) out[out.length - 1].push(gate(w, pts[i - 1], p));
  });
  return out.filter((l) => l.length > 1);
};
const shaped = (w: Side, pts: P3[]) => pts.flatMap((p, i): P3[] => { const q = pts[(i + 1) % pts.length]; const [a, b] = [over(w, p) >= 0, over(w, q) >= 0]; return a ? (b ? [p] : [p, gate(w, p, q)]) : b ? [gate(w, q, p)] : []; });
const kept = (w: Side, o: Solid): Solid[] => {
  if (o.wheel) return over(w, o.wheel.hub) > 0 ? [o] : [];
  const on = o.faces.map((f) => f.pts.filter((p) => over(w, p) >= 0).length);
  if (!on.some(Boolean)) return [];
  if (o.ghost || on.every((n, i) => n === o.faces[i].pts.length)) return [o];
  return [{ ...o, faces: o.faces.flatMap((f) => {
    const pts = shaped(w, f.pts);
    return pts.length < 3 ? [] : [{ n: f.n, d: f.d, tone: f.tone, pts, strokes: f.strokes.flatMap((m) => pieces(w, m.pts).map((l) => ({ pts: l, ink: m.ink, edge: m.edge }))), fills: f.fills.map((m) => ({ pts: shaped(w, m.pts), tone: m.tone })).filter((m) => m.pts.length > 2) }];
  }) }];
};
const half = (m: Model, w: Side): Model => {
  const go = (t: Model['tree']): Model['tree'] => (Array.isArray(t) ? t.flatMap((o) => kept(w, o)) : { ...t, back: go(t.back), front: go(t.front) });
  return { long: m.long, tall: m.tall, ahead: m.ahead, tree: go(m.tree) };
};
/** The express while it comes out of the mountain: what of it is behind the edge of the mouth is not there. */
const emerge = (c: Ctx, items: Item[]) => {
  const { pen, v, road, s, car } = c;
  const [x, , z] = v.eye;
  if (car.size === 0 || Math.abs(z) <= BORE + 0.3 || OUT < s - COACHES * PITCH) { paint(c, items); return; }
  // Upright, through your eye and that edge, looking to the other one.
  const [ux, uz] = [OUT - x, Math.sign(z) * BORE - z];
  const n: P3 = [uz * Math.sign(z), 0, -ux * Math.sign(z)];
  const [there, l] = [n[2] * Math.sign(z) > 0 ? -1 : 1, Math.hypot(ux, uz)];
  const side: Side = { n: [(n[0] / l) * there, 0, (n[2] / l) * there], d: 0 };
  side.d = over(side, [OUT, 0, Math.sign(z) * BORE]);
  between(c, items, rake(road, s, { z: 0, rolled: (car.rolled ?? s) - s }).flatMap((t, i) => {
    const w = placed(t.pose);
    const [tail, nose] = [-LONG / 2 - 0.45, i ? LONG / 2 + 0.45 : NOSE];
    const ends = [tail, nose].flatMap((a) => [-1.7, 1.7].map((b) => over(side, w.pt([a, 0, b])) >= 0));
    if (!ends.some(Boolean)) return [];
    const o = w.inside([0, 0, 0]), a = w.inside([side.n[0], 0, side.n[2]]);
    const own: Side = { n: [a[0] - o[0], a[1] - o[1], a[2] - o[2]], d: 0 };
    own.d = over(own, w.inside([OUT, 0, Math.sign(z) * BORE]));
    return [{ pose: t.pose, nose: i ? undefined : NOSE, draw: () => drawCoach(pen, v, ends.every(Boolean) ? t : { ...t, m: half(t.m, own), far: half(t.far, own) }) }];
  }));
};

/** Before the mountain, and in it. */
const before = (c: Ctx) => {
  const { pen, v, w, h, road, s, t } = c;
  const [ex] = v.eye;
  const within = ex > IN;
  drawSun(pen, v, -66, 1.6, 0.085);
  drawClouds(pen, v, w, t, 5);
  drawBirds(pen, v, t, 200);
  drawSea(c, LOW, -66);
  const items: Item[] = [];
  const deep = ex - IN;
  if (deep < 60) drawRidges(pen, v, w, 6, 0.8);
  drawCoast(c);
  if (!within) {
    drawModel(pen, v, FIRST, { at: road.side(IN + 9, 0, 0), heading: 62 });
    drawModel(pen, v, PORTAL, { at: road.side(IN, 0, 0), heading: 180 });
    pen.path(face(v, mouth(IN - 0.05)), 'dark');
  }
  if (deep < 26) {
    items.push(sail(c, SAIL_2, 'from'), ...plants(c, [{ kinds: ['palm', 'round', 'palm'], every: 9, z: -26, wide: 30, tall: [6.5, 11], seed: 13, gaps: 0.25, herd: 3 }, { kinds: ['bush', 'grass', 'agave', 'round'], every: 6, z: 34, wide: 30, tall: [0.5, 3.4], seed: 17, gaps: 0.35, herd: 3 }], { from: SHORE + 12, until: 172 }));
    if (within) items.splice(0).sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
  }
  drawModel(pen, v, BANK, { at: road.side(SHORE - 1.2, 0, 0), heading: 180 });
  piers(c, -400, SHORE - 4);
  deck(c, -400, SHORE);
  const way = ahead(c);
  drawTrack(pen, v, road, s, { ...way, bare: true, until: SHORE });
  drawTrack(pen, v, road, s, { ...way, from: SHORE, until: IN });
  if (within) {
    c.lift('from');
    const hole = face(v, mouth(IN));
    pen.path(`M0 0H${w}V${h}H0Z${hole}`, 'dark');
    tube(c, IN, Math.min(OUT, ex + 2));
    pen.path(trace(v, mouth(IN)), 'detail');
    drawTrack(pen, v, road, s, { ...way, from: IN, until: OUT, behind: 400 });
  } else shade(c, part(s, SHORE + 60, SHORE + 110));
  paint(c, [
    ...items, ...overhead(c, { side: -1, until: 144 }), ...overhead(c, { side: 0, from: 144, until: 288 }),
  ]);
};
/** Behind it. */
const after = (c: Ctx) => {
  const { pen, v, w, road, s, t } = c;
  const [ex, ey, ez] = v.eye;
  c.lift('from');
  drawSun(pen, v, -101, 9, 0.085);
  drawClouds(pen, v, w, t, 21);
  drawBirds(pen, v, t, -70);
  drawRidges(pen, v, w, 31, 1.1);
  drawSea(c, FLOOR);
  if (ez > 60) current(c);
  drawModel(pen, v, BEHIND, LAND);
  drawModel(pen, v, BODY, { ...poseOf(road, GREAT), size: BIG });
  stand(c, GREAT, 'to').draw();
  drawModel(pen, v, WALLS, LAND);
  if (ez > 60) [[452, -104], [505, -132], [470, -186]].forEach(([x, z], i) => coracle(c, [x, FLOOR, z], i));
  // The air there is between them and the bridge.
  const air = lerp(0.26, 0.44, part(ez, 110, 300)) * (1 - part(c.q, 0.77, 0.86));
  if (air > 0.01) pen.path(`M0 0H${w}V${c.h}H0Z`, 'page', air);
  const mid: Pose = { at: road.side(MID, 0, 0) };
  const way = ahead(c);
  const over = ey > 0.6;
  // The way out of the mountain, and the way into the next.
  const deep = depthOf(v);
  drawModel(pen, v, HIGH, { at: road.side(ON, 0, 0), heading: 180 });
  pen.path(face(v, mouth(ON - 0.05)), 'dark');
  pen.path(face(v, mouth(OUT + 0.02, 1.02)), 'dark');
  const seen = depthOf(v, -BORE);
  if (ex < OUT + 90) tube(c, IN, OUT, Math.max(1, seen));
  // The wire comes out of it; and as long as you look right through it, there is day at its other end.
  const [wire0, wire1] = [Math.max(IN, OUT - depthOf(v, 0)), OUT + 3];
  const strung = (h: number) => trace(v, [[wire0, h, 0], [wire1, h, 0]]);
  if (ex < OUT + 90) { pen.path(strung(RAIL + WIRE), 'detail'); pen.path(strung(RAIL + WIRE + 1) + steps(OUT, IN, 12).filter((x) => x > wire0).map((x) => trace(v, [[x, RAIL + WIRE, 0], [x, RAIL + WIRE + 1, 0]])).join(''), 'thin'); }
  if (seen > OUT - IN) { pen.path(face(v, mouth(IN)), 'page'); pen.path(trace(v, mouth(IN)), 'detail'); }
  drawModel(pen, v, HIGH, { at: road.side(OUT, 0, 0) });
  const steel = () => {
    const there: Pose = { ...mid, size: BIG };
    const [back, front] = ez > 0 ? [0, 1] : [1, 0];
    drawModel(pen, v, SHOES, there);
    drawModel(pen, v, RIB[back], there); drawModel(pen, v, LEGS[back], there);
    drawModel(pen, v, BRACE, mid); drawModel(pen, v, LACES, mid);
    drawModel(pen, v, LEGS[front], there); drawModel(pen, v, RIB[front], there);
    girder(c);
    if (over) drawTrack(pen, v, road, s, { ...way, bare: true, from: OUT - Math.min(deep, 60), until: ON, ahead: 500, behind: 500 });
  };
  const birds: Item[] = Array.from({ length: 9 }, (_, i) => { const r = (k: number) => hash(i * 9 + k); const a = t * 0.16 * (i % 2 ? 1 : -1) + i * 1.9; return gull(c, [MID - 40 + 90 * (r(1) - 0.5) + 24 * Math.cos(a), lerp(-78, -34, r(2)), 70 + 90 * r(3) + 22 * Math.sin(a)], a / DEG + (i % 2 ? 90 : -90), i); });
  if (over) steel();
  emerge(c, [
    ...(over ? [] : [{ depth: 0, p: road.side(s, 0, -4), draw: steel }]), ...birds.map((b) => ({ ...b, p: undefined, depth: b.depth + 900 })),
    ...overhead(c, { side: -1, from: 288, until: 672, ahead: 420, behind: 420 }),
  ]);
};
export const GORGE_LINE: Scene = {
  id: 'pass', lane: () => 0, early: 0.2, run: [[0, 10], [0.2, 147], [0.33, 262], [0.6, 540], [0.74, 612], [1, 690]],
  road: makeRoad(900, () => 0),
  stops: [[0.62, 'The arch', 560], [1, 'The dam', 690]],
  keys: [
    { q: 0.07, at: [8, 4, 30], yaw: 62, pitch: 9, dist: 62, size: 20, cx: 0.5, cy: 0.6 },
    { q: 0.12, at: [10, 3, 8], yaw: 12, pitch: 7, dist: 60, size: 21, cx: 0.5, cy: 0.62 },
    { q: 0.165, at: [10, 3, 2], yaw: -46, pitch: 4, dist: 42, size: 31, cx: 0.5, cy: 0.6 },
    { q: 0.2, at: [12, 2.6, 0], yaw: -80, pitch: 3, dist: 19, size: 66, cx: 0.5, cy: 0.56 },
    { q: 0.335, at: [12, 2.6, 0], yaw: -80, pitch: 3, dist: 19, size: 66, cx: 0.5, cy: 0.56 },
    { q: 0.4, at: [2, 1, 0], yaw: -44, pitch: 3, dist: 58, size: 23.5, cx: 0.5, cy: 0.56 },
    { q: 0.48, at: [-20, -13, 0], yaw: -16, pitch: -3, dist: 170, size: 8, cx: 0.5, cy: 0.5 },
    { q: 0.6, at: [-80, -55, 0], yaw: 5, pitch: 1, dist: 356, size: 3.55, cx: 0.5, cy: 0.5 },
    { q: 0.74, at: [-118, -52, 0], yaw: -2, pitch: 1, dist: 300, size: 4.3, cx: 0.5, cy: 0.5 },
    { q: 0.87, pin: [MID, -74, -150], yaw: 0, pitch: -2, dist: 210, size: 6.3, cx: 0.5, cy: 0.5 },
  ],
  from: (r) => surfaceOf(GORGE_LINE.road, SAIL_2, r.shape),
  to: (r) => surfaceOf(GORGE_LINE.road, GREAT, r.shape),
  draw: (c) => {
    Object.assign(wall, { high: c.facts.gsapKb, low: c.facts.kb, t: c.t });
    // Right at its mouth you are still in the mountain: all of that is at your back.
    if (c.v.eye[0] < OUT + 2.4) before(c); else after(c);
  },
};
