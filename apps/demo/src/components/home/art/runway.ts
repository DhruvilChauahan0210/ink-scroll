/**
 * The plane's opening: a runway, in metres. At first it is a plan of one, seen
 * from straight above: the way in from the left, thirty-two lines, and the plane
 * at the head of the first. Then the same drawing is tipped over, and is a place:
 * from behind the plane, with a horizon at the end of it. x is forward, down the
 * runway and on into the film, whose first metre is a little past the middle of
 * it; y up, z to the right.
 */

import { clamp, DEG, lerp, part, soft, type P2, type P3, type Shot } from '../journey/stage';
import { glide, LEAVE } from './acts';

/** Where the plane stands; where its wheels leave the ground, and where the film has it. */
export const [STAND, LIFT, OUT] = [-72, -14, 40];
/** From where to where the runway goes, and from its middle to the line along its edge. */
export const [FROM, UNTIL, HALF] = [-140, 240, 9.5];
/** The way in from the left: how far along the runway its middle is, how wide that is to one side, and how tight it turns in. */
export const [IN, SIDE, ROUND] = [STAND - 7.8, 3.6, 6.6];

/** Metres along the first line from where it has turned in; the rest is straight on to where the plane stands. */
const ARC = (Math.PI / 2) * ROUND;
export const STRAIGHT = IN + ROUND;
/** How long that line is when it starts `far` metres to the left. */
export const length = (far: number) => far - ROUND + ARC + STAND - STRAIGHT;
/** A place on it, `d` metres before where the plane stands, and which way it goes there. */
export function lead(d: number): { p: P2; heading: number } {
  const on = STAND - STRAIGHT;
  if (d <= on) return { p: [STAND - d, 0], heading: 0 };
  if (d >= on + ARC) return { p: [IN, -ROUND - (d - on - ARC)], heading: 90 };
  const a = (d - on) / ROUND;
  return { p: [IN + ROUND - ROUND * Math.sin(a), -ROUND + ROUND * Math.cos(a)], heading: a / DEG };
}

/** How far along the plane is: it stands until you are behind it, and is as fast as the film by the time that has it. */
export const planeAt = (scrolled: number) => glide(part(scrolled, LEAVE, 1), STAND, OUT, 0, 340 * (1 - LEAVE));

/* ── The camera ────────────────────────────────────────────────────────── */

/** What the screen has room for: pixels to the metre and where the plane is, on the plan; the same from behind it, and as it leaves. `under`: the plan is under the headline and not beside it. */
export type Field = { w: number; h: number; metre: number; cx: number; cy: number; under: boolean; behind: number; end: number; upright: boolean };
/** What has to show of the plan: metres before the plane's middle, up to the top of the number, and behind it, down to its wing as it comes in. */
const [AHEAD, AFTER] = [9.9, 13.2];
/** The way in: so far behind it. */
const LOW = STAND - IN;
/** From how high the plan is seen; from how far behind the plane, how steeply, and as it leaves. */
const [HIGH, BACK, CHASE] = [62, 24, 22];
const DOWN = 9.5;

/** From the room there is: right of the headline, or under it, and over the page's own row. */
export function fieldOf(r: { w: number; h: number; nav: number; /** The headline's lines. */ type: { x: number; y: number; w: number; h: number }[]; row: number; upright: boolean }): Field {
  const { w, h, nav, type, row, upright } = r;
  const [right, foot] = [Math.max(...type.map((l) => l.x + l.w)), Math.max(...type.map((l) => l.y + l.h))];
  const [top, floor] = [nav + h * 0.035, row - 8];
  /** From the middle of the runway to the end of what there is beside it. */
  const half = HALF + 2.2;
  const beside = Math.min((floor - top) / (AHEAD + AFTER), (w - right - 24) / (half * 2));
  // Under the headline it is as large as it can be with its nose, or a wing, beside the last word; and there is no room there for what is behind it.
  let below = Math.min(30, (w * 0.98) / ((HALF + 1) * 2));
  const at = (m: number): P2 => [Math.min(w * 0.72, w - (HALF + 1) * m), floor - (LOW + 1.7) * m];
  const free = (m: number) => { const [x, y] = at(m); return y + (LOW - 5.1) * m > foot + 2 && type.every((l) => l.x > x + 5.5 * m || l.x + l.w < x - 5.5 * m || l.y > y + 5.3 * m || l.y + l.h * 0.94 < y - 3 * m); };
  while (below > 5 && !free(below)) below -= 0.1;
  const under = upright || below > beside * 1.15;
  const metre = under ? below : beside;
  const [cx, cy] = under ? at(metre) : [clamp(w * 0.7, right + 24 + half * metre, w - half * metre), top + AHEAD * metre];
  const rear = (share: number, tall: number) => Math.min((w * share) / 10.2, (h * tall) / 8.4);
  return {
    w, h, metre, under, upright, cx, cy,
    behind: rear(upright ? 0.66 : 0.38, 0.72), end: rear(upright ? 0.7 : 0.42, 0.78),
  };
}

/** `turn` is the way down from the plan to behind the plane, `going` the way after it, `p` where it is. `lean` is what the cursor asks. */
export function look(f: Field, turn: number, going: number, p: P3, lean: P2 = [0, 0]): Shot {
  const run = soft(part(going, 0, 0.4));
  // It draws away from you as it gets going, and you catch up with it in the air.
  const dist = 1 / lerp(1 / HIGH, 1 / lerp(BACK, CHASE, soft(part(going, 0.5, 1))), turn) + 9 * soft(part(going, 0, 0.36)) * (1 - soft(part(going, 0.42, 0.95)));
  const lens = Math.exp(lerp(lerp(Math.log(f.metre * HIGH), Math.log(f.behind * BACK), turn), Math.log(f.end * CHASE), soft(going)));
  /** How high you are over it, or under it: down to the runway as it rolls, there still as it lifts off, and then up after it. */
  const over = lerp(lerp(BACK * Math.sin(DOWN * DEG), 0.95 - p[1], run), 1.3, soft(part(going, 0.6, 1)));
  const pitch = turn < 1 ? lerp(90, DOWN, turn) : Math.asin(clamp(over / dist, -0.9, 0.9)) / DEG;
  const scale = lens / dist;
  // On the plan the cursor moves you and not the paper: what is on the ground stays, and what stands on it does not.
  const flat = (1 - turn) ** 3;
  const [dx, dz] = [lean[1] * 11 * flat, lean[0] * 2.2 * flat];
  return {
    at: [p[0] + dx, lerp(0, p[1], turn) + lean[1] * turn, p[2] + dz],
    // Round its left on the way down, where the way in is.
    yaw: 90 + 30 * Math.sin(Math.PI * turn) + lean[0] * turn, pitch, roll: 0, dist, scale,
    cx: lerp(f.cx, f.w / 2, soft(turn)) + dz * scale, cy: lerp(lerp(f.cy, f.h * (f.upright ? 0.62 : 0.73), turn), f.h * (f.upright ? 0.56 : 0.58), soft(part(going, 0, 0.7))) - dx * scale,
  };
}
