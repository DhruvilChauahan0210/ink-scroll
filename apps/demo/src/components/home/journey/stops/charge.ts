import { charger, ledTower } from '../built';
import { type Scene } from '../film';
import { drawRoad, EDGE, makeRoad } from '../land';
import { blocks, convoy, country, fixtures, inTheWay, keep, lamps, metro, oncoming, paint, plants, saplings, stand, type Stand, street, surfaceOf, TOWN, trail, walkers } from '../props';
import { part, soft } from '../stage';

/* ── 7. Round the block, to the charging station ───────────────────────── */

export const LEDS_2: Stand = { what: ledTower, s: 6, z: -34, turn: 8 };
export const PLUG: Stand = { what: charger, s: 150, z: 20, turn: 146 };
const STALLS = { seed: 4, clear: [[-20, 34], [118, 182]] as [number, number][] };
const TREES = saplings(STALLS, 81, [[[-30, 42], [58, 150]], [[-40, 40], [96, 200]]]);
export const CHARGE: Scene = {
  id: 'charge', lane: keep, run: [[0, -10], [1, 132]],
  road: makeRoad(240),
  stops: [[1, 'Same plug, less inside', 132]],
  keys: [
    { q: 0.26, at: [4, 4, -4], yaw: 40, pitch: 12, dist: 34, size: 34, cx: 0.5, cy: 0.66 },
    { q: 0.48, yaw: 88, pitch: 10, dist: 14, size: 72, cx: 0.5, cy: 0.7 },
    { q: 0.72, at: [8, 2, 3], yaw: 120, pitch: 9, dist: 24, size: 44, cx: 0.48, cy: 0.68 },
    { q: 0.85, at: [16, 4, 7], yaw: 114, pitch: 7, dist: 42, size: 27, cx: 0.52, cy: 0.54 },
  ],
  from: (r) => surfaceOf(CHARGE.road, LEDS_2, r.shape),
  to: (r) => surfaceOf(CHARGE.road, PLUG, r.shape),
  draw: (c) => {
    country(c, { seed: 8, fields: false, ridges: 0.9 });
    drawRoad(c.pen, c.v, c.road, c.s);
    street(c);
    trail(c);
    paint(c, [
      stand(c, LEDS_2, 'from'), stand(c, PLUG, 'to'),
      ...blocks(c, { from: -100, until: 330, seed: 3, skip: (d, z) => Math.abs(d - 216) < 11 || (z < 0 && Math.abs(d - 6) < 30) || (z > 0 && (Math.abs(d) < 34 || (d > 100 && d < 190))) }),
      metro(c, 216), ...fixtures(c, STALLS),
      ...lamps(c, 26, EDGE + 1.7), ...oncoming(c, { every: 19, seed: 9, pace: 9, fleet: TOWN }), ...convoy(c, { seed: 11, gone: 70 * soft(part(c.s, 40, 116)) }),
      ...walkers(c, { seed: 9, past: inTheWay(c, STALLS) }),
      ...plants(c, TREES),
    ]);
  },
};
