/**
 * The express among all that stands beside its line. It is far longer than
 * whatever it goes past, so how near a thing is does not say which of the two
 * is in front: what does is which side of the coach next to it a thing is on,
 * and which side the camera.
 */

import { legOf } from '../cars/cabin';
import { type Ctx, shown } from '../film';
import { drawOpenCar, garage } from '../garage';
import type { Item, Road } from '../land';
import { placed, type Pose } from '../solid';
import { part, type P3 } from '../stage';
import { COACHES, HALF, LONG, NOSE, PITCH, TALL } from './seat';
import { drawCoach, rake, shadeOf } from './train';

const [WIDE, END] = [HALF + 0.08, LONG / 2 + 0.2];
/** Whether a thing is before a coach, both it and the eye in the coach's own metres: there is always a wall of the coach with the thing on the other side of it. */
const before = (eye: P3, p: P3, nose: number) => {
  if (p[1] > TALL) return eye[1] > TALL;
  if (p[1] < -1) return eye[1] < 0;
  if (Math.abs(p[2]) > WIDE) return Math.sign(p[2]) * eye[2] > WIDE;
  if (p[0] > nose) return eye[0] > nose;
  return p[0] < -END ? eye[0] < -END : true;
};
/** How far a place is from a coach. */
const off = (p: P3) => Math.hypot(Math.max(0, Math.abs(p[0]) - END), Math.max(0, Math.abs(p[2]) - WIDE), Math.max(0, p[1] - TALL, -p[1]));

/** A train and what there is round it, from the far end to the near one. `last` is drawn over all of it but what stands before it. */
export function between(c: Ctx, items: Item[], coaches: { pose: Pose; nose?: number; draw: () => void }[]) {
  const { v } = c;
  const at = coaches.map((q) => { const w = placed(q.pose); return { ...q, w, eye: w.inside(v.eye), nose: q.nose ?? END, depth: v.turn([q.pose.at[0], q.pose.at[1] + 2, q.pose.at[2]])[2] }; });
  // From both ends of it to the coach you are beside.
  let k = 0;
  at.forEach((q, i) => { if (off(q.eye) < off(at[k].eye)) k = i; });
  const [one, other] = [at.slice(0, k), at.slice(k + 1).reverse()];
  const order: typeof at = [];
  while (one.length || other.length) order.push((!other.length || (one.length && one[0].depth < other[0].depth) ? one : other).shift()!);
  order.push(at[k]);
  const slots: Item[][] = Array.from({ length: order.length + 1 }, () => []);
  for (const i of items) {
    if (!i.p) { slots[order.filter((q) => q.depth < i.depth).length].push(i); continue; }
    let [after, until, best, there] = [0, order.length, Infinity, 0];
    order.forEach((q, j) => {
      const p = q.w.inside(i.p!);
      const f = before(q.eye, p, q.nose);
      if (f) after = j + 1; else if (until === order.length) until = j;
      const d = off(p);
      if (d < best) { best = d; there = f ? j + 1 : j; }
    });
    slots[after <= until ? after : there].push(i);
  }
  slots.forEach((slot, j) => { slot.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw()); order[j]?.draw(); });
}

/** The express, with the camera outside of it or on its way into the cab. */
export const haul = (c: Ctx, items: Item[], eye: P3) => {
  const { pen, v, road, s, car, q } = c;
  // How much of its roof is left over whoever drives.
  const lid = part(garage.ride.window - eye[0], 1.5, 6);
  const near = !!c.scene.cabin?.some(([a, b]) => q > a && q < b) && lid < 1;
  const train = rake(road, s, { z: c.scene.lane(s), rolled: (car.rolled ?? s) - s });
  if (near && eye[0] > garage.ride.window) { items.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw()); open(c, 0); return; }
  between(c, items, train.map((t, i) => ({ pose: t.pose, nose: i ? undefined : NOSE, draw: () => (near && !i ? open(c, lid) : drawCoach(pen, v, t)) })));
};
const open = (c: Ctx, lid: number) => drawOpenCar(c.pen, c.v, c.car, {
  speed: shown(c.speed), page: c.page, steer: 0, t: c.t, stop: c.stop, far: c.far, leg: legOf(c.scene, c.q, c.s), shape: c.shape,
  map: c.scene.to && c.q > 2.5 ? 1 - part(c.q, 2.84, 2.95) : c.scene.from && c.q < 0.3 ? part(c.q, 0.05, 0.16) : 1,
}, lid);
/** The dark under it, on the ground beside the rails: to be drawn with the ground, before whatever stands on that. */
export const shade = (c: Ctx, alpha = 1) => shadeOf(c.pen, c.v, c.road, c.s, COACHES, alpha, c.scene.lane(c.s));
/** Another train on another track: its coaches as things that stand there. `s` is where the middle of its first one is; `away`, it goes our way. */
export const other = (c: Ctx, road: Road, s: number, o: { z?: number; n?: number; y?: number; rolled?: number } = {}): Item[] =>
  rake(road, s, o).map((t) => ({ depth: c.v.turn([t.pose.at[0], t.pose.at[1] + 1, t.pose.at[2]])[2], p: t.pose.at, draw: () => drawCoach(c.pen, c.v, t) }));
export { PITCH };
