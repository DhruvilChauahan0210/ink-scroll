import { toll } from '../built';
import { type Scene } from '../film';
import { drawRoad, EDGE, LANE, makeRoad } from '../land';
import { type Row } from '../plants';
import { AVENUE, country, lamps, oncoming, paint, plants, stand, type Stand, surfaceOf, trail, VERGE } from '../props';
import { BUS, SALOON, VAN } from '../traffic';
import { RIGID } from '../truck';
import { PLUG } from './charge';

/* ── 8. The motorway, to the toll ──────────────────────────────────────── */

export const PLUG_2: Stand = { ...PLUG, s: 10, z: 24 };
export const GATE: Stand = { what: toll, s: 214, z: 0, turn: 90 };
export const FAST = LANE - EDGE;
export const HIGHWAY: Scene = {
  id: 'toll', lane: () => FAST, run: [[0, -8], [0.86, 168], [1, 204]],
  road: makeRoad(330, (s) => (s < 130 ? 0.07 * Math.sin(s / 41) : 0)),
  stops: [[1, 'The toll, counted live', 204]],
  keys: [
    { q: 0.24, at: [4, 2, 2], yaw: 120, pitch: 10, dist: 26, size: 42, cx: 0.5, cy: 0.68 },
    { q: 0.48, yaw: 88, pitch: 9, dist: 15, size: 68, cx: 0.5, cy: 0.7 },
    { q: 0.76, at: [10, 3.5, -3], yaw: 90, pitch: 9, dist: 34, size: 33, cx: 0.5, cy: 0.64 },
  ],
  from: (r) => surfaceOf(HIGHWAY.road, PLUG_2, r.shape),
  to: (r) => surfaceOf(HIGHWAY.road, GATE, r.shape),
  draw: (c) => {
    country(c, { seed: 9, birds: true });
    drawRoad(c.pen, c.v, c.road, c.s, { lanes: 2, edges: 'rail' });
    trail(c);
    paint(c, [
      stand(c, PLUG_2, 'from'), stand(c, GATE, 'to'),
      ...oncoming(c, { z: -LANE, every: 58, seed: 11, pace: 17 }), ...oncoming(c, { z: -FAST, every: 76, seed: 12, pace: 12, fleet: [BUS, RIGID, VAN, SALOON] }),
      ...oncoming(c, { z: LANE, away: true, every: 70, pace: 15, seed: 13 }),
      ...lamps(c, 32, EDGE * 2 + 1.8, { until: 196 }),
      ...plants(c, [...VERGE(9, -11, 11.4), ...AVENUE(9, ['round', 'ashoka', 'palm']).map((r): Row => ({ ...r, z: r.z + Math.sign(r.z) * 5, clear: r.z > 0 && r.z < 30 ? [[-60, 60]] : [] }))]),
    ]);
  },
};
