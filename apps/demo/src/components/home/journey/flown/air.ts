/** What the scenes of the flight share: the clock all that hangs in the air goes by, and the page lying flat on something far below. */

import { wind } from '../aloft';
import type { Ctx, Room } from '../film';
import type { Road } from '../land';
import { posters, type Sheet } from '../posters';
import { smoke } from '../props';
import { placed, type Pose } from '../solid';
import { DEG, type P2, type P3, type Surface } from '../stage';

/** For what waves and turns by itself: once a frame, before any of it is drawn. */
export const airs = (c: Ctx, much = 1) => { posters.time = wind.t = c.t; wind.much = much; smoke.much = 1; smoke.gap = null; };

/** A place on the ground, or so high over it: along the road and beside it; its top is the way the road goes, or turned from that. */
export type Spot = { s: number; z: number; y?: number; turn?: number };
/** Its own axes there: `u` metres to its right and `v` up the page. */
export const spotted = (road: Road, { s, z, y = 0, turn = 0 }: Spot) => {
  const a = (road.at(s).h + 90 + turn) * DEG;
  const [c, n, o] = [Math.cos(a), Math.sin(a), road.side(s, z, y)];
  return {
    right: [c, 0, n] as P3, up: [n, 0, -c] as P3, o, heading: a / DEG,
    at: (u: number, v: number, y = 0): P3 => [o[0] + c * u + n * v, o[1] + y, o[2] + n * u - c * v],
    /** And back: where on it a place in the world is. */
    on: ([x, , z]: P3): P2 => [(x - o[0]) * c + (z - o[2]) * n, (x - o[0]) * n - (z - o[2]) * c],
  };
};
/** The page on something that leans, by the thing's own pose. */
export const hung = (pose: Pose, f: Sheet): Surface => {
  const w = placed(pose);
  return { at: w.pt([f.x, f.y, f.z]), right: w.dir([1, 0, 0]), up: w.dir([0, 1, 0]), wide: f.wide, high: f.high };
};
/** The page, flat on its back. */
export const lying = (road: Road, spot: Spot, shape: number, high: number): Surface => {
  const { o, right, up } = spotted(road, spot);
  return { at: o, right, up, wide: high * shape, high };
};
/** The page with the watch on it, laid so that the watch is `r` metres across from its middle, and its middle here. */
export const dialed = (road: Road, spot: Spot, room: Room, r: number): Surface => {
  const { at, right, up, o } = spotted(road, spot);
  if (room.slides) return { at: o, right, up, wide: r * 2, high: r * 2 };
  const d = room.dial ?? { x: room.w * 0.66, y: room.h * 0.5, r: room.h * 0.3 };
  const k = r / d.r;
  return { at: at((room.w / 2 - d.x) * k, (d.y - room.h / 2) * k), right, up, wide: room.w * k, high: room.h * k };
};
