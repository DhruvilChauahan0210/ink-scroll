/** Clouds from above, as far as there is anything to see: heaps on a grid that stays where it is, each one solid. */

import { hash } from '../built';
import type { Ctx } from '../film';
import { bearing } from '../land';
import { clamp, DEG, lerp, part, soft, type P2, type P3 } from '../stage';
import { around, heaps, type Heap, type Way } from './heaps';

/** A heap, and how near it is. */
export type Far = Heap & { depth: number };
export type Sea = {
  /** How high its tops are, in the world. */
  y: number; seed?: number;
  /** How far it has come up: from none of it to all, one heap after another. */
  up?: number;
  /** A way down through it: where a heap that belongs at a place has gone, and how much there is left of it; the hole in the white they stand on; and what else is heaped up round that. */
  clear?: (x: number, z: number) => [x: number, z: number, much: number]; gap?: Way; more?: Far[];
  /** The part of the screen it is seen in, where that is not all of it. */
  win?: number[];
};
/** Metres from heap to heap; and how far there are any, on a quick machine and on slower ones. */
const CELL = 70;
const FAR = [1350, 1080, 820];
/** From there on it is banks of them, as far as this, so that nothing at the back of the picture stands on a bare edge. */
const [BANK, END] = [230, 2500];
/** How far there are any now: another machine, or a slower moment, and it goes there bit by bit. */
let far = 0;

/** All of it at once: whatever flies over it is in front of it. */
export const sea = (c: Ctx, { y, seed = 0, up = 1, clear, gap, more = [], win }: Sea) => {
  const { pen, v, w, h, t } = c;
  const { eye, shot } = v;
  const over = eye[1] - y;
  if (over < 1 || up <= 0) return;
  far = far ? lerp(far, FAR[pen.lite], 0.04) : FAR[pen.lite];
  const a = bearing(v) * DEG;
  const rim = v.turn([eye[0] + 6e4 * Math.cos(a), y, eye[2] + 6e4 * Math.sin(a)]);
  const top = rim[2] < v.near ? clamp(v.flat(rim)[1], -h, h * 1.4) : -h;
  const roll = (Math.tan(shot.roll * DEG) * w) / 2;
  // The white they all stand on, from the horizon on. One that has nothing else behind it needs none of its own.
  const white = part(up, 0, 0.45);
  pen.path(around([[0, top + roll], [w, top - roll], [w, h * 2], [0, h * 2]] as P2[], gap?.hole ?? ''), 'glass', white);
  gap?.draw(1);
  const lies = (x: number, high: number, low: number, side: number) => white === 1 && high > top + roll * (1 - (2 * x) / w) + Math.abs(roll) * 0.2 + 2 && !(gap && x + side > gap.box[0] && x - side < gap.box[2] && low > gap.box[1] && high < gap.box[3]);
  const [x0, y0, x1, y1] = win ?? [0, 0, w, h];
  // They drift, all of them together.
  const [dx, dz] = [t * 1.6, t * 0.5];
  const [ex, ez] = [eye[0] - dx, eye[2] - dz];
  // From right above, a heap is as deep as it is wide.
  const steep = part(shot.pitch, 6, 74);
  const [tall, deep] = [lerp(0.3, 0.74, steep), lerp(0.2, 0.72, steep)];
  const out: Far[] = more.map((o) => ({ ...o, bare: false }));
  const lay = (cell: number, to: number, size: (off: number) => number, line: (off: number) => number) => {
    for (let i = Math.floor((ex - to) / cell); i * cell < ex + to; i++) for (let j = Math.floor((ez - to) / cell); j * cell < ez + to; j++) {
      const n = i * 31.7 + j * 17.3 + seed * 5.1 + (cell === CELL ? 0 : 3);
      const [x, z] = [(i + 0.5 + (hash(n) - 0.5) * 0.7) * cell, (j + 0.5 + (hash(n + 1) - 0.5) * 0.7) * cell];
      const off = Math.hypot(x - ex, z - ez);
      const share = off < to ? size(off) : 0;
      if (share <= 0) continue;
      const [px, pz, much] = clear ? clear(x + dx, z + dz) : [x + dx, z + dz, 1];
      const p: P3 = [px, y - 3, pz];
      const q = v.turn(p);
      if (q[2] > v.near) continue;
      const [sx, sy, k] = v.flat(q);
      const whole = cell * k * lerp(0.56, 0.94, hash(n + 2));
      const high = tall * lerp(0.76, 1.26, hash(n + 3)) * (cell === CELL ? 1 : 0.62);
      if (sx + whole * 1.3 < x0 || sx - whole * 1.3 > x1 || sy - whole * high * 1.4 > y1 || sy + whole < y0) continue;
      const u = whole * share * soft(clamp(up * 1.7 - hash(n + 5) * 0.7)) * much;
      if (u < 1.6) continue;
      out.push({ depth: q[2], n: Math.floor(hash(n + 4) * 50), x: sx, y: sy, u, up: high, down: deep, line: line(off), bare: lies(sx, sy - u * (high * 1.3 + 0.2), sy + u * (deep * 1.3 + 0.2), u * 1.3) });
    }
  };
  // Far out each comes up out of the white, and stays: nothing is ever there all at once.
  if (shot.pitch < 34) lay(BANK, END, (off) => soft(part(off, far * 0.66, far)) * soft(1 - part(off, END * 0.86, END)) * (1 - part(shot.pitch, 24, 34)), (off) => lerp(0.36, 0.24, part(off, far, END)));
  lay(CELL, far, (off) => soft(1 - part(off, far * 0.7, far)), (off) => lerp(0.98, 0.34, part(off, 150, far * 0.86)));
  // By how deep in the picture it is: for as long as you do not look round, that is one order, and none of them changes places with the next.
  heaps(c, out.sort((a, b) => b.depth - a.depth), { win });
};
