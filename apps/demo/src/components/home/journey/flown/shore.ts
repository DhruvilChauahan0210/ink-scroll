import { LIFT, UNTIL } from '../../art/runway';
import { sheetOf } from '../aloft';
import { FEET, type Ctx, type Scene } from '../film';
import { drawRoad, lay, makeRoad } from '../land';
import { oncoming, paint, stand, type Stand, surfaceOf } from '../props';
import { steps } from '../solid';
import { DEG, lerp, part, soft, type P3 } from '../stage';
import { besides, drawStrip } from '../strip';
import { airs } from './air';
import { clouds, land, places } from './below';

/* ── 1. Off the runway and up, to the page between two balloons ── */

export const SHEET: Stand = { what: sheetOf, s: 404, z: -62, turn: 30, y: 62 };
const HOMES: Parameters<typeof places>[1] = [[128, 88, 0, 14], [216, -104, 1, 40], [322, 96, 2, -22], [470, -168, 0, 8], [520, 60, 1, 30], [700, -60, 2, 12], [780, 150, 0, 60]];
/** Where nothing is ploughed: the airfield, and round the houses. */
const kept = (p: P3) => p[0] < 30 || (p[0] < UNTIL + 260 && Math.abs(p[2]) < 90) || HOMES.some(([s, z]) => { const [x, , y] = SHORE_AIR.road.side(s, z); return Math.hypot(p[0] - x, p[2] - y) < 66; });

const WAY = makeRoad(460, (s) => (s < 96 ? 0 : 0.13 * Math.sin((s - 96) / 52)));
/** The road goes by the airfield, and past the end of the runway it comes under the way you fly. */
const ROAD = (() => {
  const at = (s: number): P3 => WAY.side(s, 36 * (1 - soft(part(s, 170, 400))));
  const all = steps(-240, 1800, 680).map((s) => { const [a, b] = [at(s - 1), at(s + 1)]; return { p: at(s), h: Math.atan2(b[2] - a[2], b[0] - a[0]) / DEG }; });
  return lay(all, 80, 460);
})();
/** Who is on it, both ways. */
const traffic = (c: Ctx) => { const o = { ...c, road: ROAD }; return [...oncoming(o, { ahead: 520, behind: 240 }), ...oncoming(o, { ahead: 520, behind: 240, seed: 5, z: -1.9, away: true, pace: 12, every: 96 })]; };
/** They go up while you do, and with the wind. */
const risen = (s: number): Stand => { const t = soft(part(s, -60, 210)); return { ...SHEET, y: lerp(14, SHEET.y!, t), z: lerp(-106, SHEET.z, t) }; };

export const SHORE_AIR: Scene = {
  id: 'shore', run: [[0, 40], [1, 376]],
  // Down the middle of the runway, and off to one side of the road from there.
  lane: (s) => -30 * soft(part(s, 62, 330)),
  road: WAY,
  high: (s) => lerp(FEET, 64, soft(part(s, LIFT, 300))),
  // It is pulled off the ground: the nose first.
  nose: (s) => 8 * soft(part(s, LIFT - 24, LIFT - 2)) * (1 - soft(part(s, LIFT + 12, LIFT + 74))),
  stops: [[1, 'The page in the sky', 376]],
  keys: [
    { q: 0.3, at: [2, -1, 0], yaw: 66, pitch: 12, dist: 30, size: 40, cx: 0.5, cy: 0.56 },
    { q: 0.54, at: [10, -2, -6], yaw: 50, pitch: 11, dist: 42, size: 29, cx: 0.52, cy: 0.58 },
    { q: 0.76, at: [48, 7, -14], yaw: 42, pitch: 5, dist: 100, size: 13, cx: 0.52, cy: 0.6 },
  ],
  to: (r) => surfaceOf(SHORE_AIR.road, SHEET, r.shape),
  draw: (c) => {
    airs(c);
    const trees = land(c, { seed: 1, birds: true, bare: kept, road: false, valley: 0, sun: [0, 2.2], disc: 0.082 });
    drawRoad(c.pen, c.v, ROAD, c.s, { ahead: 1100, behind: 320 });
    // Seen from the opening, the runway is the opening's own.
    const own = c.sky === undefined;
    if (own) drawStrip(c.pen, c.v);
    paint(c, [
      ...trees, ...places(c, HOMES), stand(c, risen(c.s), 'to'), ...traffic(c), ...(own ? besides(c.pen, c.v) : []),
      ...clouds(c, { every: 150, seed: 1, y: [70, 118], z: [70, 260], r: [26, 58], from: 380 }),
    ]);
  },
};
