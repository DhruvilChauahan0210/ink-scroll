import { sheetOf } from '../aloft';
import type { Scene } from '../film';
import { makeRoad } from '../land';
import { oncoming, paint, stand, type Stand, surfaceOf } from '../props';
import { lerp, part, soft } from '../stage';
import { airs } from './air';
import { clouds, land, places } from './below';

/* ── 1. Off the bridge and up, to the page between two balloons ────────── */

/** How high it goes over the deck of the bridge, whose mast it has to go through: the bridge says. */
export const deck = { y: 5.2 };
export const SHEET: Stand = { what: sheetOf, s: 404, z: -62, turn: 30, y: 62 };
const HOMES: Parameters<typeof places>[1] = [[128, 78, 0, 14], [216, -104, 1, 40], [322, 96, 2, -22], [470, -168, 0, 8], [520, 60, 1, 30], [700, -60, 2, 12], [780, 150, 0, 60]];
/** Where nothing is ploughed: the river, the road, and round the houses. */
const kept = (p: [number, number, number]) => p[0] < 30 || HOMES.some(([s, z]) => { const [x, , y] = SHORE_AIR.road.side(s, z); return Math.hypot(p[0] - x, p[2] - y) < 66; });

export const SHORE_AIR: Scene = {
  id: 'shore', run: [[0, 40], [1, 376]],
  // Over the middle of the road as far as the bank, and off to one side of it from there.
  lane: (s) => -30 * soft(part(s, 30, 300)),
  road: makeRoad(460, (s) => (s < 96 ? 0 : 0.13 * Math.sin((s - 96) / 52))),
  high: (s) => lerp(deck.y, 64, soft(part(s, -4, 292))),
  // As low as that over a road, the smoke comes down on it.
  wake: (s) => lerp(0.05, SHORE_AIR.high!(s) + 0.24, soft(part(s, 24, 110))),
  stops: [[1, 'The page in the sky', 376]],
  keys: [
    { q: 0.3, at: [2, -1, 0], yaw: 66, pitch: 12, dist: 30, size: 40, cx: 0.5, cy: 0.56 },
    { q: 0.54, at: [10, -2, -6], yaw: 50, pitch: 11, dist: 42, size: 29, cx: 0.52, cy: 0.58 },
    { q: 0.76, at: [48, 7, -14], yaw: 42, pitch: 5, dist: 100, size: 13, cx: 0.52, cy: 0.6 },
  ],
  to: (r) => surfaceOf(SHORE_AIR.road, SHEET, r.shape),
  draw: (c) => {
    airs(c);
    const trees = land(c, { seed: 1, birds: true, bare: kept, road: { from: 6 } });
    paint(c, [
      ...trees, ...places(c, HOMES), stand(c, SHEET, 'to'),
      ...oncoming(c, { from: 6, ahead: 520, behind: 240 }),
      ...clouds(c, { every: 150, seed: 1, y: [70, 118], z: [70, 260], r: [26, 58], from: 150 }),
    ]);
  },
};
