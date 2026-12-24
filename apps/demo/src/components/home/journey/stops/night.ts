import { drawBore } from '../bore';
import { portal } from '../built';
import { drawCar, garage } from '../garage';
import { handover } from '../link';
import { type Ctx, type Scene } from '../film';
import { drawEarth, drawRoad, EDGE, type Item, LANE, shadow } from '../land';
import { type Row } from '../plants';
import { AVENUE, beams, comers, country, lamps, oncoming, paint, plants, smaller, stand, type Stand, surfaceOf, trail, TWO, VERGE } from '../props';
import { drawMark, drawStars, markRoad, widened } from '../sky';
import { drawModel } from '../solid';
import { drawFall } from '../star';
import { clamp, lerp, type P3, part, soft } from '../stage';
import { BIKE, MILKMAN, SCOOTER } from '../street';
import { AUTO, HATCH, SALOON } from '../traffic';
import { GATE } from './toll';

/* ── 9. The night: the road is the mark, the sky is a page, and home ───── */

export const GATE_2: Stand = { ...GATE, s: 34 };
export const MARK = markRoad(17);
export const END = MARK.length;
export const LAST: Stand = { what: (shape) => portal(shape), s: END + 520, z: 0, turn: 90 };
/** Straight down the road, once the mark is drawn. */
export const END_YAW = MARK.at(END + 520).h + 90;
export const GATEWAY = MARK.at(END + 520).p;
const middle: P3 = [204, 0, 204];
/** Where the mark comes lowest on the sheet, seen from straight above: the words go under it. */
const lowest = Array.from({ length: Math.floor(END / 6) }, (_, i) => MARK.at(i * 6).p).reduce((a, b) => (b[2] > a[2] ? b : a));
/** From high up the car would be a dot: it is let grow, so that it is never shorter than this many pixels. */
const least = (w: number, h: number) => clamp(Math.min(w, h * 1.6) * 0.04, 36, 60);
const LONG = 3.9;
/** Whoever else is out this late: nothing tall enough to come up over the open sky. */
const LATE = { every: 96, seed: 14, fleet: [HATCH, AUTO, SALOON, BIKE, HATCH, SCOOTER, SALOON, MILKMAN] };
/** How far on the road is seen on the way up: into the far woods, and on past them as they go. */
const onward = ({ v, road, s }: Ctx) => {
  const most = lerp(600, 3000, part(v.shot.pitch, 30, 44));
  let d = 60;
  for (; d < 3000; d += 12) { const { p } = road.at(s + d); if (Math.hypot(p[0] - v.eye[0], p[2] - v.eye[2]) > most) break; }
  return d;
};
/** From the toll, up until the road is the mark, and down behind the car again. */
const climb = (c: Ctx, high: number, sky: number) => {
  const { pen, v, road, s, w, h, car } = c;
  const k = v.flat(v.turn(car.at))[2];
  const size = (1 + (least(w, h) / (LONG * k)) ** 4) ** 0.25;
  // The road is let out with it, and it keeps its lane.
  const wide = 1 + (size - 1) * 0.55;
  const lane = c.scene.lane(s) * wide;
  // What stands or drives by the road is gone by the time it would be a speck: nothing fades, nothing pops.
  const rise = 1 - soft(part(high, 0, 0.5));
  const by = widened(road, wide, rise);
  const near = { ...c, road: by };
  const ahead = c.q < 0.6 ? onward(c) : LAST.s - s;
  if (high > 0) drawMark(pen, v, w, h, road, s, s + ahead, { wide, posts: rise, red: { from: Math.min(6, s - 160), to: s - garage.ride.tail * size, z: lane, fat: 3 + least(w, h) * 0.1 * high } });
  else { drawRoad(pen, v, road, s, { edges: 'posts', ahead }); trail(c); }
  if (rise > 0) beams(near, rise);
  const all: Item[] = [{ depth: v.turn([car.at[0], 0.8, car.at[2]])[2], draw: () => {
    shadow(pen, v, road, s, lane, garage.ride.long * size, garage.ride.wide * size);
    const pose = { ...car, at: road.side(s, lane), size };
    if (LONG * k * size > 86) drawCar(pen, v, pose);
    else drawModel(pen, v, garage.ride.small, pose);
  } }];
  if (s < 40 && high < 0.6) all.push(stand(c, GATE_2, 'from'));
  // On the way down the mountains come into sight with the horizon: they never turn up out of nothing.
  if (c.q > 0.76 && high < 1) all.push(stand(c, LAST, 'to'));
  if (rise > 0.02) {
    if (rise === 1) all.push(...oncoming(c, { ...LATE, from: 60 }));
    else for (const { s: d, model: m } of comers(c.t, s, LATE)) if (d > 60) {
      const it = smaller(near, m, d, -LANE, 180, { rolled: 13 * c.t, size: rise });
      all.push({ depth: it.depth, draw: () => { shadow(pen, v, by, d, -LANE, m.long * 1.06 * rise, (TWO.has(m) ? 0.9 : 2.1) * rise); it.draw(); } });
    }
    all.push(...lamps(near, 34, EDGE + 2, { until: 100 }), ...plants(near, GREEN(rise * lerp(1, 0.4, sky), rise)));
  }
  paint(c, all, true);
};
/** What grows by the road, as tall as asked. */
const GREEN = (tall: number, low = 1): Row[] => [
  ...VERGE(10).map((r): Row => ({ ...r, tall: [r.tall[0] * low, r.tall[1] * low] })),
  ...AVENUE(10).map((r): Row => ({ ...r, tall: [r.tall[0] * tall, r.tall[1] * tall], clear: Math.abs(r.z) < 30 ? [[-60, 62]] : [] })),
];
export const NIGHT: Scene = {
  id: 'night', lane: () => LANE * 0.98, road: MARK,
  run: [[0, -22], [0.16, 8], [0.36, 150], [0.62, END * 0.94], [0.7, END], [1, END + 70], [2, END + 330], [2.7, END + 508], [2.86, END + 548], [3, END + 566]],
  stops: [[0.8, 'The open sky', END], [2, 'The last tunnel', END + 520], [3, 'The last tunnel', END + 520]],
  keys: [
    { q: 0.13, at: [10, 4, 0], yaw: 90, pitch: 8, dist: 40, size: 30, cx: 0.5, cy: 0.62 },
    { q: 0.28, yaw: 84, pitch: 9, dist: 14, size: 70, cx: 0.5, cy: 0.74 },
    { q: 0.56, world: middle, yaw: 0, fixed: true, pitch: 78, dist: 800, size: 1.9, cx: 0.5, cy: 0.48 },
    { q: 0.64, world: middle, yaw: 0, fixed: true, pitch: 90, dist: 900, size: 2, cx: 0.5, cy: 0.47 },
    { q: 0.76, world: middle, yaw: 0, fixed: true, pitch: 90, dist: 900, size: 2.05, cx: 0.5, cy: 0.47 },
    { q: 1, yaw: 90, pitch: 1.5, dist: 19, size: 44, cx: 0.5, cy: 0.905 },
    { q: 1.5, yaw: 86, pitch: 1.5, dist: 19, size: 44, cx: 0.5, cy: 0.905 },
    { q: 2, yaw: 90, pitch: 1.5, dist: 19, size: 44, cx: 0.5, cy: 0.905 },
    { q: 2.26, yaw: 84, pitch: 7, dist: 15, size: 68, cx: 0.5, cy: 0.75 },
    { q: 2.5, at: [2, 1.6, 0], yaw: 90, pitch: 8, dist: 24, size: 47, cx: 0.5, cy: 0.75 },
    { q: 2.63, at: [9, 4.6, 0], yaw: 90, pitch: 8, dist: 41, size: 28, cx: 0.5, cy: 0.62 },
    { q: 2.78, pin: [GATEWAY[0], 11, GATEWAY[2]], fixed: true, yaw: END_YAW, pitch: 5, dist: 44, size: 24, cx: 0.5, cy: 0.56 },
  ],
  from: (r) => surfaceOf(NIGHT.road, GATE_2, r.shape),
  to: (r) => surfaceOf(NIGHT.road, LAST, r.shape),
  draw: (c) => {
    const { pen, v, road, s, q, w, h, t } = c;
    const high = q < 1 ? part(v.shot.pitch, 34, 66) : 0;
    const sky = part(q, 0.86, 1) * (1 - part(q, 2.1, 2.4));
    drawStars(pen, v, w, t, lerp(0.8, 0.55, sky), q < 0.5 ? part(q, 0.14, 0.26) : 0, road.at(60).h, sky);
    // Behind all there is on the ground, the mountains first.
    if (q > 1 && handover.star) drawFall(pen, handover.star, v.flat(v.turn([GATEWAY[0], 24, GATEWAY[2]])), t);
    if (high < 1) country(c, { seed: 10, clouds: 0, fields: false, ridges: lerp(0.9, 0.6, sky), woods: lerp(1, 0.6, sky) });
    else drawEarth(pen, v, w, h);
    if (q < 1) {
      climb(c, high, sky);
      // Under the mark, and gone before the mark comes down over it.
      const say = part(q, 0.6, 0.64) * (1 - part(q, 0.755, 0.775));
      if (say > 0) {
        const [, y, k] = v.flat(v.turn(lowest));
        const m = clamp(Math.min(w * 0.00042, h * 0.0007), 0.24, 0.52);
        pen.word('The whole road was one line', [m, 0, 0, m, w / 2, y + EDGE * 3 * k + Math.min(w, h) * 0.05 + m * 72], 'word', say);
      }
      return;
    }
    drawRoad(pen, v, road, s, { edges: 'posts', until: LAST.s });
    if (s > LAST.s - 210) drawBore(pen, v, road, s, LAST.s, LAST.s + 260, []);
    trail(c);
    beams(c);
    const all: Item[] = [...oncoming(c, { ...LATE, from: 60, until: LAST.s - 4 }), ...plants(c, GREEN(lerp(1, 0.4, sky)), { until: LAST.s - 26 })];
    all.push(stand(c, LAST, 'to'));
    if (s > LAST.s) {
      // Gone in: the mountain is in front of it now.
      paint(c, []);
      all.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    } else paint(c, all);
  },
};
