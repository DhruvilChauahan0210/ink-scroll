import { ledTower } from '../built';
import { type Scene } from '../film';
import { drawRoad, EDGE, makeRoad } from '../land';
import { beams, blocks, convoy, country, dash, eyes, fixtures, inTheWay, keep, lamps, metro, names, oncoming, paint, plants, saplings, type Stand, street, surfaceOf, thing, TOWN, trail, walkers } from '../props';
import { drawModel, type Pose } from '../solid';
import { part, soft } from '../stage';
import { BARRICADE } from '../street';

/* ── 6. The city, to the lights on the tower ───────────────────────────── */

const STALLS = { from: -60, until: 250, seed: 1, clear: [[90, 106]] as [number, number][] };
/** The boards with the names stand 24 metres apart, left and right in turn. */
const SIGNS = [0, 1].map((side) => [0, 1, 2, 3].map((i): [number, number] => { const at = 62 + (i * 2 + side) * 24; return [at - 0.4, at + 0.4]; })) as [[number, number][], [number, number][]];
const TREES = saplings(STALLS, 71, SIGNS);
/** Straight at it down the avenue; the road goes round its foot. */
export const LEDS: Stand = { what: ledTower, s: 330, z: 0, turn: 90 };
export const DOWNTOWN: Scene = {
  id: 'city', lane: keep, run: [[0, 0], [1, 262]],
  // Into the turn, round it and out of it, a little at a time.
  road: makeRoad(420, (s) => 3.6 * soft(part(s, 262, 274)) * (1 - soft(part(s, 286, 298)))),
  stops: [[1, 'Your framework, in lights', 262]],
  cabin: [[-0.01, 0.4]],
  keys: [
    eyes(0.1, [-0.74, 1.4, 0.05], [0.25, 1.2, 0.03], 760),
    eyes(0.2, [-1.5, 1.6, 0.04], [0.3, 1.36, 0.02], 760),
    eyes(0.3, [-4.4, 1.78, 0], [-0.6, 1.4, 0], 860),
    { q: 0.42, yaw: 90, pitch: 9, dist: 13, size: 74, cx: 0.5, cy: 0.7 },
    { q: 0.62, at: [6, 3, 0], yaw: 78, pitch: 25, dist: 40, size: 31, cx: 0.5, cy: 0.64 },
    { q: 0.8, at: [22, 9, -2], yaw: 88, pitch: 13, dist: 46, size: 25, cx: 0.5, cy: 0.58 },
  ],
  to: (r) => surfaceOf(STRAIGHT, LEDS, r.shape),
  draw: (c) => {
    const { s } = c;
    country(c, { seed: 7, fields: false, ridges: 0.9 });
    drawRoad(c.pen, c.v, c.road, s);
    street(c, -200);
    trail(c);
    beams(c, 0.6);
    const tower: Pose = { at: [LEDS.s, 0, 0], heading: 90 };
    paint(c, [
      { depth: c.v.turn(tower.at)[2], draw: () => { drawModel(c.pen, c.v, LEDS.what(c.shape).model, tower); c.lift('to'); } },
      ...blocks({ ...c, road: STRAIGHT }, { from: -96, until: 262, seed: 5, skip: (d) => Math.abs(d - CROSSING) < 11 }),
      metro(c, CROSSING), ...fixtures(c, STALLS), thing(c, BARRICADE, 66, -5.4, 82), thing(c, BARRICADE, 69, -5.4, 98),
      ...blocks({ ...c, road: STRAIGHT }, { from: 288, until: 400, seed: 9, skip: (d, z) => (Math.abs(z) < 30 && d < 360) || (z > 0 && d < 310) }),
      ...names(c, 62, 256), ...lamps(c, 26, EDGE + 1.7, { until: 262 }),
      // Nobody follows us: that is where you are looking from.
      ...oncoming(c, { every: 17, seed: 7, pace: 9, fleet: TOWN }), ...convoy(c, { seed: 8, gone: 80 * soft(part(s, 140, 240)) }),
      ...walkers(c, { seed: 7, from: -90, until: 256, past: inTheWay(c, STALLS) }),
      ...plants(c, TREES, { until: 258, from: -60 }),
    ]);
  },
};
DOWNTOWN.from = dash;
export const STRAIGHT = makeRoad(420);
/** Where the metro crosses the avenue. */
export const CROSSING = 98;
