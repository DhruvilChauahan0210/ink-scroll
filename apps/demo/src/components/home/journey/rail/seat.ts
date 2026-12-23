/** The express's measures, and how one of its coaches sits on a track. In a file of its own, for the film asks for it before there is a train. */

import type { Road } from '../land';
import type { Pose } from '../solid';
import { DEG } from '../stage';

/** How long a coach is and how far it is to the next one; where its bogies are, and their axles; and how large its wheels are. */
export const [LONG, GAP, BOGIE, AXLE, WHEEL] = [24, 0.8, 7.6, 1.28, 0.46];
/** From the middle of one coach to the middle of the next. */
export const PITCH = LONG + GAP;
export const COACHES = 8;
/** Half its width; its height; how far its nose is before the middle of the first coach. */
export const [HALF, TALL, NOSE] = [1.62, 4.06, 13.3];
/** How high the head of the rails is over the ground. */
export const RAIL = 0.62;
/** How high the wire over it is, over the rails. */
export const WIRE = 5.55;

/** A coach on a track, its middle `s` metres along it and `z` beside it: on its two bogies, so that it cuts the corners a little. */
export function seat(road: Road, s: number, z = 0, y = RAIL): Pose {
  const [a, b] = [road.side(s - BOGIE, z, y), road.side(s + BOGIE, z, y)];
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], heading: Math.atan2(dz, dx) / DEG, pitch: Math.atan2(dy, Math.hypot(dx, dz)) / DEG, rolled: s };
}
