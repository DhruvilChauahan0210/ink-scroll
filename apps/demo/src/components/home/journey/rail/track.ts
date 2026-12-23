/**
 * The line the express runs on: a bed of stone, concrete sleepers and two
 * rails, and over it the wire on its masts. The film's road is the middle of
 * the track; `y` 0 is the ground beside it, and the rails are `RAIL` over that.
 */

import type { Ctx } from '../film';
import { hash, strides, type Item, type Road } from '../land';
import { block, brick, drawModel, line, model, slab, type Brush, type Model, type Pose } from '../solid';
import { clamp, face, lerp, part, trace, type P3, type Pen, type View } from '../stage';
import { RAIL, WIRE } from './seat';

/** Half the gauge: the broad one. */
export const GAUGE = 0.838;
/** From the middle of one track to the middle of the next. */
export const NEXT = 5.2;
/** The top of the stone, and how far it goes on each side of a track. */
const [BED, HALF_BED] = [0.4, 1.8];
const SLEEPER = 0.62;

/** How far along the road the camera is, where it is nearest to it. */
export const nearest = (road: Road, eye: P3, s: number, reach = 260) => {
  let [best, at] = [Infinity, s];
  const look = (d: number) => { const { p } = road.at(d); const q = Math.hypot(p[0] - eye[0], p[2] - eye[2]); if (q < best) { best = q; at = d; } };
  for (let d = s - reach; d <= s + reach; d += 13) look(d);
  for (const step of [6.5, 3.2, 1.6, 0.8]) for (const d of [at - step, at + step]) look(d);
  return at;
};

export type Line = {
  /** Metres right of the middle of the road, and over the ground there. */
  z?: number; y?: number;
  ahead?: number; behind?: number; from?: number; until?: number; alpha?: number;
  /** The rails that are red, from so many metres along to so many: which of the two, left (-1) or right (1). */
  red?: [side: -1 | 1, from: number, until: number][];
  /** No bed of stone: on a bridge. No sleepers: in a street, or by a platform far below. */
  bare?: boolean; smooth?: boolean;
};
const span = (o: Line, s: number) => [Math.max(s - (o.behind ?? 280), o.from ?? -Infinity), Math.min(s + (o.ahead ?? 420), o.until ?? Infinity)] as const;

/** The stone, as wide as there are tracks on it: from the middle of the first to the middle of the last. */
export function drawBed(pen: Pen, v: View, road: Road, s: number, z0 = 0, z1 = z0, o: Line = {}) {
  const [a, b] = span(o, s);
  if (b - a < 1) return;
  const { y = 0, alpha = 1 } = o;
  const mid = clamp(nearest(road, v.eye, s), a, b);
  const run = strides(road, a, b, mid);
  const strip = (za: number, ya: number, zb: number, yb: number) => face(v, [...run.map((d) => road.side(d, za, y + ya)), ...run.map((d) => road.side(d, zb, y + yb)).reverse()]);
  const along = (z: number, h: number) => trace(v, run.map((d) => road.side(d, z, y + h)));
  const [l, r] = [z0 - HALF_BED, z1 + HALF_BED];
  pen.path(strip(l - 1.05, 0.01, l, BED), 'side', alpha);
  pen.path(strip(r, BED, r + 1.05, 0.01), 'side', alpha);
  pen.path(strip(l, BED, r, BED), 'end', alpha);
  pen.path(along(l, BED) + along(r, BED) + along(l - 1.05, 0) + along(r + 1.05, 0), 'thin', alpha);
  // Its stones, where they are near enough to be any.
  if (v.eye[1] > road.at(mid).p[1] + y + 14) return;
  let stones = '';
  for (let k = Math.ceil(Math.max(a, mid - 26) / 0.5); k * 0.5 < Math.min(b, mid + 26); k++) {
    const d = k * 0.5 + hash(k) * 0.4;
    for (const [i, side] of [l, r].entries()) {
      const q = hash(k * 3.1 + i * 57);
      if (q > 0.62 - Math.abs(d - mid) * 0.018) continue;
      const [z, h] = [side + (i ? 1 : -1) * q * 1.55, BED * (1 - q * 1.5)];
      stones += trace(v, [road.side(d, z, y + h), road.side(d + 0.09, z, y + h + 0.05), road.side(d + 0.17, z, y + h)]);
    }
  }
  pen.path(stones, 'thin', alpha * 0.8);
}

/** Sleepers and rails of one track. */
export function drawRails(pen: Pen, v: View, road: Road, s: number, o: Line = {}) {
  const [a, b] = span(o, s);
  if (b - a < 1) return;
  const { z = 0, y = 0, alpha = 1 } = o;
  const mid = clamp(nearest(road, v.eye, s), a, b);
  const at = (d: number, off: number, h: number) => road.side(d, z + off, y + h);
  // Close to, a sleeper is a slab; then a line; then every other one.
  const up = v.eye[1] - road.at(mid).p[1] - y;
  const near = 15 + up * 0.7;
  if (!o.smooth) {
    let [slabs, edges, lines, far] = ['', '', '', ''];
    const [ka, kb] = [Math.ceil(Math.max(a, mid - near * 9) / SLEEPER), Math.floor(Math.min(b, mid + near * 9) / SLEEPER)];
    for (let k = ka; k <= kb; k++) {
      const d = k * SLEEPER;
      const off = Math.abs(d - mid);
      if (off < near) {
        slabs += face(v, [at(d - 0.12, -1.35, 0.47), at(d + 0.12, -1.35, 0.47), at(d + 0.12, 1.35, 0.47), at(d - 0.12, 1.35, 0.47)]);
        edges += trace(v, [at(d - 0.12, -1.35, 0.47), at(d - 0.12, 1.35, 0.47)]) + trace(v, [at(d + 0.12, -1.35, 0.47), at(d + 0.12, 1.35, 0.47)]);
      } else if (off < near * 3 ? k % 2 === 0 : k % 6 === 0) {
        const t = trace(v, [at(d, -1.35, 0.47), at(d, 1.35, 0.47)]);
        if (off < near * 3) lines += t; else far += t;
      }
    }
    pen.path(slabs, 'top', alpha);
    pen.path(edges, 'thin', alpha * 0.85);
    pen.path(lines, 'thin', alpha * 0.7);
    pen.path(far, 'thin', alpha * 0.4);
  }
  const run = strides(road, a, b, mid);
  const [na, nb] = [clamp(mid - near * 1.2, a, b), clamp(mid + near * 1.2, a, b)];
  const close = strides(road, na, nb, mid);
  const [left, right] = [face(v, [...close.map((d) => at(d, -GAUGE - 0.036, RAIL)), ...close.map((d) => at(d, -GAUGE + 0.036, RAIL)).reverse()]), face(v, [...close.map((d) => at(d, GAUGE - 0.036, RAIL)), ...close.map((d) => at(d, GAUGE + 0.036, RAIL)).reverse()])];
  for (const side of [-1, 1] as const) {
    // Its web, on the side you see, under a head that shines.
    const c = side * GAUGE;
    const wall = (off: number) => face(v, [...close.map((d) => at(d, c + off, RAIL)), ...close.map((d) => at(d, c + off * 1.9, RAIL - 0.15)).reverse()]);
    pen.path(wall(-0.036) + wall(0.036), 'dark', alpha);
    pen.path(trace(v, close.map((d) => at(d, c - 0.068, RAIL - 0.15))) + trace(v, close.map((d) => at(d, c + 0.068, RAIL - 0.15))), 'thin', alpha);
    pen.path(trace(v, run.map((d) => at(d, c, RAIL))), 'line', alpha);
    pen.path(side < 0 ? left : right, 'lit', alpha);
  }
  for (const [side, f, u] of o.red ?? []) {
    const [ra, rb] = [Math.max(a, f), Math.min(b, u)];
    if (rb - ra < 0.5) continue;
    pen.path(trace(v, strides(road, ra, rb, clamp(mid, ra, rb)).map((d) => at(d, side * GAUGE, RAIL))), 'trail', alpha);
  }
}
/** One track, with its bed. */
export function drawTrack(pen: Pen, v: View, road: Road, s: number, o: Line = {}) {
  if (!o.bare) drawBed(pen, v, road, s, o.z ?? 0, o.z ?? 0, o);
  drawRails(pen, v, road, s, o);
}
/** The rail the express is about to roll over, red as far as its way is set: from its first wheels on. */
export const ahead = (c: Ctx, long = 180): Line => ({ red: [[-1, c.s - 260, c.s + 9 + long]] });

/* ── The wire ──────────────────────────────────────────────────────────── */

/** How far apart the masts are, how far beside the track they stand, and how high they are. */
export const [SPAN, OFF, MAST] = [48, 3.15, 7.75];
const [HOLD, CARRY] = [RAIL + WIRE, RAIL + WIRE + 1.3];
/** A mast to the right of the track, with the arm that carries the wire over the middle of it. */
const arm = ({ pen, v, w, opacity, k }: Brush) => {
  const go = (pts: P3[]) => trace(v, pts.map(w.pt));
  pen.path(go([[0, CARRY + 0.12, 0], [0, CARRY + 0.04, -OFF]]) + go([[0, HOLD + 0.25, 0], [0, CARRY + 0.05, -OFF + 0.3]]) + go([[0, HOLD + 0.42, -0.7], [0, HOLD + 0.42, -OFF - 0.45]]) + go([[0, HOLD + 0.42, -OFF - 0.3], [0, HOLD, -OFF]]), 'detail', opacity);
  // Its insulators.
  if (k > 14) pen.path([0.18, 0.28, 0.38].map((q) => go([[0, CARRY + 0.03, -q - 0.12], [0, CARRY + 0.21, -q - 0.12]]) + go([[0, HOLD + 0.17 + q * 0.3, -q], [0, HOLD + 0.34 + q * 0.3, -q]])).join(''), 'thin', opacity);
};
const MASTED = model(() => [
  ...brick(-0.36, 0.36, 0, 0.42, -0.36, 0.36, { tone: 'end' }),
  ...block(slab(-0.15, 0.15, 0.42, MAST, 0.13), { side: [line([[0, 0.42, 0.13], [0, MAST, 0.13]], 'thin')] }),
  ...brick(-0.2, 0.2, HOLD - 0.4, CARRY + 0.3, -OFF - 0.5, -0.14, { ghost: true, more: arm }),
], 1, MAST);
/** Two poles and a lattice between them, right over more tracks than one: from `z0` to `z1`, with a hanger over each of the tracks at `over`. */
export function portal(z0: number, z1: number, over: number[]): Model {
  const [foot, top] = [CARRY + 0.55, CARRY + 1.25];
  const n = Math.max(3, Math.round((z1 - z0) / 1.6));
  return model(() => [
    ...[z0, z1].flatMap((z) => [...brick(-0.4, 0.4, 0, 0.42, z - 0.4, z + 0.4, { tone: 'end' }), ...brick(-0.17, 0.17, 0.42, top, z - 0.17, z + 0.17)]),
    ...brick(-0.14, 0.14, HOLD, top, z0 + 0.18, z1 - 0.18, { ghost: true, more: ({ pen, v, w, opacity, k }) => {
      const go = (pts: P3[]) => trace(v, pts.map(w.pt));
      const at = (i: number) => lerp(z0 + 0.18, z1 - 0.18, i / n);
      pen.path(go([[0, foot, at(0)], [0, foot, at(n)]]) + go([[0, top, at(0)], [0, top, at(n)]]), 'detail', opacity);
      pen.path(Array.from({ length: n }, (_, i) => go([[0, i % 2 ? top : foot, at(i)], [0, i % 2 ? foot : top, at(i + 1)]])).join(''), 'thin', opacity);
      pen.path(over.map((z) => go([[0, foot, z - 0.5], [0, CARRY, z]]) + go([[0, foot, z + 0.5], [0, CARRY, z]]) + (k > 8 ? go([[0, HOLD + 0.42, z - 0.55], [0, foot, z - 0.55]]) + go([[0, HOLD + 0.42, z - 0.55], [0, HOLD + 0.42, z + 0.35]]) + go([[0, HOLD + 0.42, z + 0.3], [0, HOLD, z]]) : '')).join(''), 'detail', opacity);
    } }),
  ], z1 - z0, top);
}
export type Wire = { z?: number; y?: number; from?: number; until?: number; ahead?: number; behind?: number; /** Which side of the track its masts are on; or none, where something else holds the wire. */ side?: -1 | 1 | 0; /** Something of its own for the masts. */ mast?: Model; every?: number; start?: number; alpha?: number };
/** The masts, and from each to the next the wire it runs under and the one that carries that. */
export const overhead = (c: Ctx, o: Wire = {}): Item[] => {
  const { pen, v, road, s } = c;
  const { z = 0, y = 0, side = 1, every = SPAN, start = 0 } = o;
  const out: Item[] = [];
  const [a, b] = [Math.max(s - (o.behind ?? 250), o.from ?? -Infinity), Math.min(s + (o.ahead ?? 330), o.until ?? Infinity)];
  const mid = nearest(road, v.eye, s);
  for (let k = Math.ceil((a - start) / every); k * every + start <= b; k++) {
    const d = k * every + start;
    const off = Math.abs(d - mid);
    const alpha = (o.alpha ?? 1) * (1 - 0.55 * part(off, 90, 260));
    if (side || o.mast) {
      const pose: Pose = { at: road.side(d, o.mast ? z : z + side * OFF, y), heading: road.at(d).h + (!o.mast && side < 0 ? 180 : 0) };
      out.push({ depth: v.turn(pose.at)[2], p: o.mast ? undefined : pose.at, draw: () => drawModel(pen, v, o.mast ?? MASTED, pose, { opacity: alpha }) });
    }
    if (d + every > b + 1) continue;
    const at = (q: number, h: number) => road.side(d + every * q, z, y + h);
    const mean = at(0.5, HOLD + 0.6);
    const ends = [at(0, HOLD), at(1, HOLD)].map((p) => v.turn(p)[2]);
    out.push({ depth: Math.max(...ends) - 1, p: mean, draw: () => {
      const n = off < 130 ? 12 : 6;
      const low = (q: number) => lerp(CARRY, HOLD + 0.28, 4 * q * (1 - q));
      const along = Array.from({ length: n + 1 }, (_, i) => i / n);
      pen.path(trace(v, along.map((q) => at(q, HOLD))), 'detail', alpha);
      pen.path(trace(v, along.map((q) => at(q, low(q)))) + (off < 110 ? [1, 2, 3, 4, 5, 6, 7].map((i) => trace(v, [at(i / 8, HOLD), at(i / 8, low(i / 8))])).join('') : ''), 'thin', alpha);
    } });
  }
  return out;
};
