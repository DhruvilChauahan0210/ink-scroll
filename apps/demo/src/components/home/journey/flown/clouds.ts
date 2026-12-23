import { airship, lcd } from '../aloft';
import { hash } from '../built';
import { COCKPIT } from '../cars/cockpit';
import { type Ctx, type Key, type Scene } from '../film';
import { type Item, makeRoad } from '../land';
import { posters } from '../posters';
import { dash, paint } from '../props';
import { drawModel, type Pose } from '../solid';
import { clipped, DEG, lerp, part, soft, type Ink, type P3 } from '../stage';
import { airs, hung } from './air';
import { clouds, land } from './below';
import { bank, heaps, type Gap } from './heaps';
import { ring, ringFor } from './rings';
import { sea } from './sea';

/* ── 5. Into a cloud, through eight rings, and out over all of them ────── */

/** Where the airship is that you leave, and how high you are. */
const UP = 120;
const shipAt = (t: number): Pose => ({ at: road.side(-4, -70, UP + 2 + 0.6 * Math.sin(t * 0.22)), heading: road.at(-4).h });
const road = makeRoad(2000, (s) => (s > 1420 ? 0.05 * Math.sin((s - 1420) / 90) : 0));
/** The rings: where the first is, and how far it is from one to the next. */
const [FIRST, APART] = [338, 54];
const spin = (s: number) => soft(part(s, 230, 330)) * (1 - soft(part(s, FIRST + 7 * APART, FIRST + 7 * APART + 90)));
/** Round and round through them, as if down a screw. */
const lane = (s: number) => 9.5 * Math.sin(((s - FIRST) / (APART * 4)) * 2 * Math.PI) * spin(s);
const high = (s: number) => UP + 4.4 * (1 - Math.cos(((s - FIRST) / (APART * 4)) * 2 * Math.PI)) * spin(s);
/** Side on: the plane along the bottom of the screen, with the plates hanging over it. */
const RAIL: Omit<Key, 'q'> = { yaw: 0, pitch: 4, dist: 46, size: 27, cx: 0.3, cy: 0.87 };
const LAST = FIRST + 7 * APART;
/** Behind it, and near enough for each ring to go by all round you. */
const CHASE: Omit<Key, 'q'> = { at: [6, 1.4, 0], yaw: 90, pitch: 4, dist: 33, size: 34, cx: 0.5, cy: 0.63 };

/* ── The cloud, and the way through it ─────────────────────────────────── */

/** Where you go in, and where you are out; and the ways through it: two before each ring, the wider one first, and two at the end. How far along, how wide, and how many lumps to its edge. */
const [MOUTH, EXIT] = [300, LAST + 58];
const WAYS: [d: number, r: number, lumps: number][] = [
  [MOUTH, 31, 22], [MOUTH + 17, 27, 19],
  ...Array.from({ length: 7 }, (_, i): [number, number, number][] => { const d = FIRST + (i + 0.5) * APART; return [[d - 8, 35, 23 - (i % 2)], [d + 7, 27 + (i % 2), 18 + (i % 3)]]; }).flat(),
  [EXIT - 17, 28, 19], [EXIT, 33, 22],
];
/** Each lies across the way you fly, its middle where you will be. It is there before you are: all it does is come nearer. */
const GAPS = WAYS.map(([d, r, lumps], i): Gap => {
  const [o, p] = [road.side(d, lane(d) * 0.8, high(d) + 1.6), road.side(d, lane(d) * 0.8 + 1, high(d) + 1.6)];
  return { o, a: [0, 1, 2].map((k) => p[k] - o[k]) as P3, b: [0, 1, 0], r, seed: i * 3 + 4, lumps };
});
/** Metres past which there is no telling one from the next. */
const DIM = 380;
/** The part of the screen a gap takes up; none once you are through it. */
const seenIn = (c: Ctx, { o, a, b, r }: Gap): number[] | undefined => {
  const pts = clipped(c.v, Array.from({ length: 12 }, (_, i): P3 => { const [m, n] = [r * 1.2 * Math.cos(i * 30 * DEG), r * 1.2 * Math.sin(i * 30 * DEG)]; return [0, 1, 2].map((k) => o[k] + a[k] * m + b[k] * n) as P3; }));
  if (!pts.length) return undefined;
  const [x, y] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};
/**
 * What it is heaped up from: how far before its face, how far across and up from
 * the way in, its size, which, how strong its line is, and its tone. What towers
 * behind it, then what it leans on, then what stands round the way in, and last
 * what it all rests on.
 */
const [BODY, HUG] = [46, 12];
type Puff = [d: number, z: number, y: number, r: number, n: number, line: number, ink?: Ink];
const HEAPED: Puff[] = [
  [-52, 2, 128, 40, 21, 0.4, 'earth'], [-46, -58, 104, 42, 9, 0.42, 'earth'], [-48, 66, 98, 44, 30, 0.42, 'earth'], [-44, -122, 50, 52, 17, 0.42, 'earth'], [-46, 126, 40, 54, 41, 0.42, 'earth'],
  [-40, -178, -8, 48, 33, 0.4, 'earth'], [-40, 186, -18, 50, 5, 0.4, 'earth'], [-36, -112, -52, 58, 12, 0.45, 'earth'], [-36, 118, -58, 60, 28, 0.45, 'earth'],
  [-8, -38, 88, 34, 14, 0.6, 'dark'], [-6, 34, 92, 36, 38, 0.6, 'dark'], [-4, -92, 46, 36, 6, 0.62, 'dark'], [-4, 94, 40, 38, 46, 0.62, 'dark'], [0, -112, -14, 38, 22, 0.66, 'dark'], [0, 114, -20, 40, 3, 0.66, 'dark'],
  ...Array.from({ length: HUG }, (_, i): Puff => {
    const [a, r] = [(((i + 0.36 * (hash(i + 2.7) - 0.5)) / HUG) * 360 + 14) * DEG, lerp(20, 27, hash(i * 3 + 1.2))];
    // Clear of the way in, whichever side it stands on.
    const e = 34 + r * lerp(0.74, 1.04, Math.abs(Math.cos(a)));
    return [5 + 8 * hash(i * 5 + 3.1), e * Math.cos(a), e * Math.sin(a), r, i * 7 + 3, 0.86];
  }),
  [17, -84, -52, 33, 25, 0.9], [18, 86, -56, 35, 11, 0.9], [22, -44, -82, 34, 36, 0.95], [24, 40, -86, 36, 44, 0.95], [20, -130, -74, 36, 27, 0.85], [21, 134, -80, 38, 49, 0.85], [30, -2, -108, 38, 8, 1], [31, -84, -112, 38, 19, 1], [32, 82, -116, 40, 31, 1],
];
/** Each tone of it is one lot, all of it behind the next. */
const cumulus = (c: Ctx): Item[] => (['earth', 'dark', 'glass'] as const).flatMap((tone) => {
  const all = HEAPED.flatMap(([d, z, y, r, n, line, ink = 'glass']) => {
    const q = c.v.turn(road.side(MOUTH - d, z, UP + y));
    if (ink !== tone || q[2] > c.v.near - 0.5) return [];
    const [x, yy, k] = c.v.flat(q);
    return [{ depth: q[2], n, x, y: yy, u: r * k, up: 0.72, down: 0.64, line }];
  }).sort((a, b) => b.depth - a.depth);
  return all.length ? [{ depth: all[0].depth, draw: () => heaps(c, all, { ink: tone }) }] : [];
});

export const CLOUDS: Scene = {
  id: 'under', road, lane, high, lean: 40, shade: (s) => 1 - part(s, 60, 130),
  run: [[0, -30], [0.09, 22], [0.2, 130], [0.31, 232], [0.745, LAST + 20], [0.85, LAST + 104], [0.97, 940], [1, 962], [2, 1190], [2.06, 1230], [2.14, 1290], [3, 1830]],
  stops: [[0.32, 'Into the white', 236], [0.9, 'Eight APIs, one import', LAST], [2, 'Eight plates, in the air', 956], [3, 'The panel in front of you', 1830]],
  cabin: [[2.2, 3.01]], sway: [0.8, 0.45],
  keys: [
    { q: 0.09, at: [3, 1, 0], yaw: 78, pitch: 9, dist: 40, size: 29, cx: 0.5, cy: 0.58 },
    { q: 0.155, yaw: 90, pitch: 6, dist: 24, size: 44, cx: 0.5, cy: 0.58 },
    { q: 0.3, ...CHASE }, { q: 0.74, ...CHASE },
    { q: 0.84, at: [2, 0, 0], yaw: 104, pitch: 9, dist: 40, size: 29, cx: 0.5, cy: 0.56 },
    { q: 0.92, at: [2, 0, 0], yaw: 58, pitch: 11, dist: 36, size: 32, cx: 0.46, cy: 0.64 },
    { q: 0.97, ...RAIL }, { q: 1, ...RAIL }, { q: 1.5, ...RAIL, cx: 0.4 }, { q: 2, ...RAIL, cx: 0.5 }, { q: 2.05, ...RAIL, cx: 0.5 },
    { q: 2.17, at: [2, 0, 0], yaw: 56, pitch: 12, dist: 36, size: 32, cx: 0.5, cy: 0.62 },
    { q: 2.28, yaw: 90, pitch: 6, dist: 24, size: 44, cx: 0.5, cy: 0.58 },
    ...COCKPIT.keys.map((k, i): Key => ({ ...k, q: 2.38 + i * 0.058, inside: true })),
  ],
  from: (r) => hung(shipAt(posters.time), airship(r.shape).face),
  to: dash,
  draw: (c) => {
    const { pen, v, s, q, w, h, facts } = c;
    airs(c);
    lcd.big = `${facts.gsapKb} KB`;
    lcd.small = 'GSAP + SCROLLTRIGGER + DRAWSVG';
    lcd.on = part(q, 0.12, 0.2);
    /** Where the camera is, along the road: the walls behind it are behind you. */
    const back = s - v.shot.dist;
    const dusk = part(q, 1.9, 2.3);
    const all: Item[] = [];
    const [before, light] = [back < MOUTH + 6, 1 - part(EXIT - s, 150, 270)];
    const full = `M0 0H${w}V${h}H0Z`;
    // What is under you: the country before the cloud, and nothing but clouds after. In between there is only what you see of that through the last gap, once you are near enough.
    if (before) all.push(...land(c, { seed: 5, turn: 12, road: false, birds: true, sun: [34, 16] }), ...clouds(c, { every: 96, seed: 6, y: [UP - 40, UP + 26], z: [150, 300], r: [26, 50], from: 30, until: 190 }), ...cumulus(c));
    else if (light > 0) {
      land(c, { seed: 5, bare: () => true, road: false, sun: [road.at(s).h + lerp(-52, 5, dusk), lerp(8, 3.4, dusk)], ridges: 0.45, birds: q > 2 });
      sea(c, { y: UP - 34, seed: 2, win: back < EXIT ? seenIn(c, GAPS[GAPS.length - 1]) : undefined });
      pen.path(full, 'glass', 1 - light);
    } else pen.path(full, 'glass');
    if (back < EXIT && q < 1) {
      const out = lerp(62, 104, part(back, 90, 250));
      // Past the last one there is to be made out, it is only dark.
      if (s + DIM < EXIT) all.push(...bank(c, { ...GAPS[1], o: road.side(s + DIM, 0, high(s + DIM)), r: 0 }, { out, line: 0 }));
      // The first is only as large as what stands round it.
      WAYS.forEach(([d], i) => { if (d < s + DIM) all.push(...bank(c, GAPS[i], { out: i ? out : BODY, line: lerp(1, 0.42, part(d - s, 20, 230)) * (i ? 1 - part(d - s, 220, DIM) : 1) })); });
    }
    if (s < 170) { const ship = airship(c.shape); const pose = shipAt(c.t); all.push({ depth: v.turn(pose.at)[2], draw: () => { drawModel(pen, v, ship.model, pose); c.lift('from'); } }); }
    if (q < 1) facts.apis.forEach((name, i) => {
      const d = FIRST + i * APART;
      if (d < back - 2 || d > s + APART * 3.6 || s < 120) return;
      const at = road.side(d, lane(d), high(d));
      const m = ringFor(name);
      all.push({ depth: v.turn(at)[2], draw: () => {
        ring.t = c.t;
        ring.p = 1 - part(d - s, 15, APART * 1.12);
        ring.near = 1 - part(d - s, APART * 1.9, APART * 3.4);
        if (ring.near > 0.02) drawModel(pen, v, m, { at, heading: road.at(d).h + 90 });
      } });
    });
    // The page's own plates hang between you and the far clouds; two drones have each of them.
    if (c.plates) all.push({ depth: v.turn(road.side(s, -26, UP))[2], draw: () => { c.plates?.(0, 1, 96); c.front(); } });
    paint(c, all);
  },
};
