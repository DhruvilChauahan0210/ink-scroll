import { clock, mural } from '../built';
import { type Scene } from '../film';
import { drawRoad, makeRoad } from '../land';
import { BAZAAR, type Block, building, country, dialOf, HAVELI, keep, lamps, MANDIR, oncoming, paint, plants, smaller, stand, type Stand, surfaceOf, trail, vehicle, VERGE, walkers, wires } from '../props';
import { type Model } from '../solid';
import { BIKE, CART, COW, CYCLE, MILKMAN, SCOOTER, STALL, STOP } from '../street';
import { AUTO, HATCH, SALOON, VAN } from '../traffic';
import { TOWER } from './boards';

/* ── 3. Through the village, to the painted wall ───────────────────────── */

export const TOWER_2: Stand = { ...TOWER, s: 14 };
export const WALL: Stand = { what: mural, s: 148, z: 21, turn: 142 };
/** What is parked along the road, and what stands or lies beside it. */
const PARKED: [number, Model, number][] = [[38, AUTO, 7.4], [62, AUTO, -7.2], [68, AUTO, -7.4], [91, VAN, -7.3], [84, HATCH, 7.4]];
const BESIDE: [Model, number, number, number][] = [[STALL, 98, -9.4, 0], [CART, 34, -8.2, 0], [COW, 75, 6.3, 200], [CART, 70, 8.6, 180], [STOP, 116, -8.6, 0], [CYCLE, 47, -6.4, 0]];
const ROUND: Block[] = [...PARKED.map(([s, m, z]): Block => [s, z, m.long / 2, 0.9]), ...BESIDE.map(([m, s, z]): Block => [s, z, m.long / 2, 1.1])];
export const VILLAGE: Scene = {
  id: 'village', lane: keep, run: [[0, 2], [1, 132]],
  road: makeRoad(220, (s) => 0.12 * Math.sin(s / 50)),
  stops: [[1, 'The painted wall', 132]],
  keys: [
    { q: 0.24, at: [0, 3.5, -4], yaw: 52, pitch: 5, dist: 28, size: 38, cx: 0.5, cy: 0.66 },
    { q: 0.46, yaw: 90, pitch: 10, dist: 13, size: 74, cx: 0.5, cy: 0.68 },
    { q: 0.7, at: [6, 1.6, 2], yaw: 118, pitch: 8, dist: 18, size: 56, cx: 0.46, cy: 0.68 },
    { q: 0.84, at: [15, 3, 6], yaw: 114, pitch: 7, dist: 40, size: 28, cx: 0.52, cy: 0.54 },
  ],
  from: (r) => dialOf(VILLAGE.road, TOWER_2, r),
  to: (r) => surfaceOf(VILLAGE.road, WALL, r.shape),
  draw: (c) => {
    country(c, { seed: 3, birds: true });
    drawRoad(c.pen, c.v, c.road, c.s);
    trail(c);
    clock.time = c.t;
    clock.alpha = c.slides ? 1 : 0;
    const shops = [BAZAAR, HAVELI, MANDIR, BAZAAR, HAVELI];
    paint(c, [
      stand(c, TOWER_2, 'from'), stand(c, WALL, 'to'),
      ...shops.map((m, i) => building(c, m, 44 + i * 25, -24 - (i % 2) * 3, 0)),
      ...[HAVELI, BAZAAR].map((m, i) => building(c, m, 52 + i * 27, 25 + i * 3, 180)),
      ...PARKED.map(([s, m, z]) => vehicle(c, m, s, z, z < 0, 0)),
      ...BESIDE.map(([m, d, z, turn]) => smaller(c, m, d, z, turn)),
      ...oncoming(c, { every: 30, seed: 3, pace: 9, fleet: [AUTO, SCOOTER, HATCH, BIKE, SALOON, AUTO, MILKMAN, VAN] }), ...walkers(c, { seed: 3, from: 26, until: 172, near: 6.6, wide: 4.5, every: 13, past: ROUND }), ...lamps(c), ...wires(c, -9.5, { from: 20 }),
      ...plants(c, [...VERGE(3, -9.6, 9.4), { kinds: ['round', 'ashoka', 'palm'], every: 19, z: 11, wide: 2, tall: [5, 7.5], seed: 31, clear: [[-60, 36], [82, 200]] }, { kinds: ['banyan', 'round', 'palm'], every: 17, z: 46, wide: 18, tall: [7, 12], seed: 32 }, { kinds: ['banyan', 'round', 'palm'], every: 17, z: -48, wide: 14, tall: [7, 12], seed: 33 }, { kinds: ['round', 'palm'], every: 15, z: 24, wide: 8, tall: [7, 11], seed: 34, clear: [[-60, 6], [36, 230]] }]),
    ]);
  },
};
