import { billboard, clock, clockTower } from '../built';
import { type Scene } from '../film';
import { drawRoad, EDGE, makeRoad } from '../land';
import { posters } from '../posters';
import { AVENUE, BAZAAR, building, country, dialOf, HAVELI, keep, lamps, oncoming, paint, plants, stand, type Stand, surfaceOf, thing, trail, VERGE, wires } from '../props';
import { part } from '../stage';
import { CINEMA } from './shore';

/* ── 2. Past the site's own billboards, to the clock ───────────────────── */

export const CINEMA_2: Stand = { ...CINEMA, s: 6 };
export const TOWER: Stand = { what: clockTower, s: 306, z: -25, turn: 24 };
export const HOARDINGS: [s: number, turn: number][] = [[92, 12], [134, 10], [176, 12], [218, 10]];
export const BOARDS: Scene = {
  id: 'boards', lane: keep, run: [[0, -8], [0.12, 14], [0.86, 262], [1, 292]],
  road: makeRoad(330, (s) => 0.05 * Math.sin(s / 70)),
  stops: [[1, 'The clock tower', 292]],
  keys: [
    { q: 0.16, at: [2, 1.4, -3], yaw: 46, pitch: 9, dist: 26, size: 44, cx: 0.44, cy: 0.7 },
    { q: 0.28, yaw: 16, pitch: 4, dist: 18, size: 74, cx: 0.36, cy: 0.8 },
    { q: 0.72, yaw: 10, pitch: 3, dist: 18, size: 74, cx: 0.4, cy: 0.8 },
    { q: 0.82, at: [10, 3, -4], yaw: 52, pitch: 5, dist: 28, size: 37, cx: 0.44, cy: 0.59 },
    { q: 0.89, at: [18, 6, -9], yaw: 54, pitch: 4, dist: 44, size: 25, cx: 0.44, cy: 0.52 },
  ],
  from: (r) => surfaceOf(BOARDS.road, CINEMA_2, r.shape),
  to: (r) => dialOf(BOARDS.road, TOWER, r),
  draw: (c) => {
    country(c, { seed: 2, birds: true });
    drawRoad(c.pen, c.v, c.road, c.s, { edges: 'posts' });
    trail(c);
    clock.time = posters.time = c.t;
    clock.alpha = c.slides ? 1 : 1 - part(c.q, 0.9, 0.97);
    const clear: [number, number][] = [[-40, 40], ...HOARDINGS.map(([s]): [number, number] => [s - 17, s + 13]), [232, 340]];
    paint(c, [
      stand(c, CINEMA_2, 'from'), stand(c, TOWER, 'to'),
      ...HOARDINGS.map(([s, turn], i) => thing(c, billboard(i as 0 | 1 | 2 | 3, c.facts).model, s, -19, turn)),
      ...(c.s > 120 ? [BAZAAR, HAVELI].map((m, i) => building(c, m, 252 + i * 92, -27 - i * 6, 0)) : []),
      ...oncoming(c, { every: 150, seed: 2 }), ...wires(c, -8.6, { until: 262 }), ...lamps(c, 26, EDGE + 2, { from: 270 }),
      ...plants(c, [...VERGE(2), ...AVENUE(2).filter((r) => r.z < 0).map((r) => ({ ...r, clear: r.z > -40 ? clear : [[-60, 60]] as [number, number][], z: r.z < -40 ? -44 : -15 })), { kinds: ['round', 'palm', 'banyan'], every: 12, z: -31, wide: 9, tall: [6, 10], seed: 77, gaps: 0.4, herd: 3, clear: [[-60, 60], [236, 268], [286, 366]] }]),
    ]);
  },
};
