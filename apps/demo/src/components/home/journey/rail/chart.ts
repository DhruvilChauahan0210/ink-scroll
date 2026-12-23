/**
 * The railway as a map has it. From high enough up it is a ladder with rings on
 * it, and what the express leaves behind is one line through all of them: out
 * of the city, down, up and round over itself, down, and up to the water.
 */

import type { Ctx } from '../film';
import { lay, type Road, STEP } from '../land';
import { placed, steps, type Pose } from '../solid';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3, type View } from '../stage';
import { RAIL } from './seat';
import { GAUGE } from './track';
import { drawCoach, rake } from './train';

/* ── The way it goes ───────────────────────────────────────────────────── */

/** So far straight on, and then round so many degrees on such a radius; less than 0 is to the left. */
const WAY: [on: number, turn: number, radius: number][] = [[0, 45, 60], [205, -45, 60], [140, -45, 60], [201.5, -270, 85], [201.5, -45, 60], [140, -45, 60], [205, 45, 60]];
const bow = (i: number) => Math.abs(WAY[i][1]) * DEG * WAY[i][2];
const LONG = WAY.reduce((a, [on], i) => a + on + bow(i), 0);
/** Metres along it, which are 0 where it comes to the water: so much of the way through a straight, or through the bend after that. */
const on = (i: number, q: number) => WAY.slice(0, i).reduce((a, [l], k) => a + l + bow(k), -LONG) + q * WAY[i][0];
const bend = (i: number, q: number) => on(i, 1) + q * bow(i);
/** Where the express is as it leaves the city. */
export const CITY = -LONG - 84;
/** The loop: how wide it is; its highest point, from where on the line is on top of itself; and where it goes under that, and over it. */
const [LOOP, SUMMIT] = [WAY[3][2], bend(3, 0.5)];
const [UNDER, OVER] = [bend(3, 0) - LOOP, bend(3, 1) + LOOP];
/** A road, and before it all of that. */
export function mapped(road: Road): Road {
  const bends = WAY.flatMap(([l, turn], i): [number, number][] => [[l, 0], [bow(i), turn / bow(i)]]).reverse();
  /** Which way it goes, so far before the water. */
  const heads = (d: number) => { let h = 0; for (const [l, turn] of bends) { const u = Math.min(d, l); h -= turn * u; d -= u; if (d <= 0) break; } return h; };
  const pts: { p: P3; h: number }[] = [];
  let [x, z] = [0, 0];
  const fine = STEP / 6;
  for (let n = 1; n <= (LONG + 1200) / fine; n++) {
    const h = heads((n - 0.5) * fine) * DEG;
    x -= Math.cos(h) * fine;
    z -= Math.sin(h) * fine;
    if (n % 6 === 0) pts.push({ p: [x, 0, z], h: heads(n * fine) });
  }
  return lay([...pts.reverse(), ...Array.from({ length: Math.floor((road.length + 1400) / STEP) }, (_, i) => road.at(i * STEP))], pts.length, road.length);
}

/** How much of a map it all is, by how steeply you look down on it. */
export const asMap = (v: View) => part(v.shot.pitch, 34, 66);

/* ── What is on it ─────────────────────────────────────────────────────── */

/** Its stops are the library's: where each is, and to which side of it there is room for its name, as the map is held. */
const STOPS: [name: string, s: number, aside: P2][] = [
  ['scrollDraw', -LONG - 62, [0, -1]], ['scrollAnimate', on(1, 0.5), [1, -1]], ['scrollText', on(2, 0.5), [0, 1]], ['scrollPin', bend(3, 1 / 6), [1, 0]],
  ['scrollParallax', bend(3, 5 / 6), [-1, 0]], ['scrollVideo', on(5, 0.5), [0, 1]], ['scrollCounter', on(6, 0.5), [-1, -1]], ['scrollSnap', 34, [0, -1]],
];
/** From one sleeper to the next. */
const SLEEPER = 0.62;

export function chart(road: Road) {
  const { p: o, h } = road.at(0);
  const [cs, sn] = [Math.cos(h * DEG), Math.sin(h * DEG)];
  /** A place on the map: metres right and down of where it comes to the water. */
  const place = (x: number, z: number, y = 0): P3 => [o[0] + x * cs - z * sn, y, o[2] + x * sn + z * cs];
  const onMap = (s: number): P2 => { const { p } = road.at(s); return [(p[0] - o[0]) * cs + (p[2] - o[2]) * sn, (p[2] - o[2]) * cs - (p[0] - o[0]) * sn]; };
  // It crosses itself in the middle of the map, under the loop; what is lowest are the two straights beside that.
  const [mx, mz] = onMap(UNDER);
  const low = onMap(on(2, 0.5))[1];
  /** Halfway between its highest and its lowest, so far to the right of the middle. */
  const from = (x: number) => place(mx + x, (mz - LOOP * (1 + Math.SQRT2) + low) / 2);
  /** Where it has points: many in a bend, few where it is straight. */
  const points: number[] = [];
  for (let s = -LONG - 1170, l = NaN, a = NaN; s < 1100; s += STEP) { const g = road.at(s).h; if (Math.abs(g - l) < 2.6 && s - a < 90 && Math.abs(road.at(s + STEP).h - l) < 2.6) continue; points.push(s); [l, a] = [g, s]; }
  const run = (a: number, b: number) => [a, ...points.filter((s) => s > a + 0.5 && s < b - 0.5), b];
  /** The hill it goes round, as a map draws one. */
  const hill = [15, 32, 49, 67, 112, 146, 186, 232].map((r, i) => steps(0, 360, 60).map((d): P3 => {
    const a = d * DEG;
    const e = r * (1 + (r > LOOP ? 0.11 : 0.06) * Math.sin(a * 2 + i * 0.5) + 0.05 * Math.sin(a * 3 + 1 + i * 0.7) + 0.025 * Math.sin(a * 5 + i));
    return place(mx + e * 1.06 * Math.cos(a), mz - LOOP * Math.SQRT2 + e * Math.sin(a));
  }));

  /** How broad a coach is drawn, and with it the track: never less than so many pixels, or neither could be told from a hair. */
  const grown = ({ v, w, h: high, car }: Ctx) => {
    const k = v.flat(v.turn(car.at))[2];
    const least = clamp(Math.min(w, high * 1.6) * 0.0096, 8, 13);
    const broad = 1 + ((1 + (least / (3.24 * k)) ** 4) ** 0.25 - 1) * part(v.shot.pitch, 26, 56);
    return { k, broad, size: broad ** 0.3 };
  };

  /** The sheet it is on: marks every hundred metres, and the hill. None of them is in the way of what is said: how much of that there is, and how wide, from where, to where. */
  const sheet = (c: Ctx, high: number, [say, wide, top, foot]: number[]) => {
    const { pen, v, w, h: tall } = c;
    if (high <= 0) return;
    pen.path(hill.map((p) => trace(v, p)).join(''), 'thin', high * 0.34);
    let [marks, under] = ['', ''];
    for (let i = -12; i <= 6; i++) for (let j = -6; j <= 7; j++) {
      const q = v.turn(place(mx + (i + 3) * 100, mz + j * 100));
      if (q[2] > v.near) continue;
      const [x, y] = v.flat(q);
      if (x < -9 || x > w + 9 || y < -9 || y > tall + 9) continue;
      const mark = `M${(x - 5).toFixed(1)} ${y.toFixed(1)}h10M${x.toFixed(1)} ${(y - 5).toFixed(1)}v10`;
      if (Math.abs(x - w / 2) < wide && y > top && y < foot) under += mark; else marks += mark;
    }
    pen.path(marks, 'thin', high * 0.55);
    pen.path(under, 'thin', high * 0.55 * (1 - say));
  };

  /** From here to there: its bed, its sleepers, its rails, and as far as the express has come the ink between them. */
  const ladder = (c: Ctx, a: number, b: number, tail: number, high: number, { k, broad }: { k: number; broad: number }) => {
    const { pen, v, w, h: tall } = c;
    const all = run(a, b);
    const side = (list: number[], z: number, y = RAIL) => list.map((s) => road.side(s, z, y));
    const strip = (list: number[], z0: number, z1: number, y?: number) => face(v, [...side(list, z0, y), ...side(list, z1, y).reverse()]);
    pen.path(strip(all, -1.95 * broad, 1.95 * broad, 0.4), 'end');
    // As it gets smaller every other sleeper goes, and then every other one of those.
    const level = Math.max(0, Math.log2(6.2 / (SLEEPER * k)));
    const [many, few] = [2 ** Math.floor(level), 2 ** Math.ceil(level)];
    let [stay, go] = ['', ''];
    for (let n = Math.ceil(a / (SLEEPER * many)); n * many * SLEEPER < b; n++) {
      const d = n * many * SLEEPER;
      const q = v.turn(road.side(d, 0, RAIL));
      if (q[2] > v.near - 3) continue;
      const [x, y] = v.flat(q);
      if (x < -20 || x > w + 20 || y < -20 || y > tall + 20) continue;
      const tie = trace(v, [road.side(d, -1.38 * broad, 0.47), road.side(d, 1.38 * broad, 0.47)]);
      if ((n * many) % few) go += tie; else stay += tie;
    }
    pen.path(stay, 'thin', 0.85);
    pen.path(go, 'thin', 0.85 * (Math.ceil(level) - level));
    const g = GAUGE * broad;
    pen.path(trace(v, side(all, -g)) + trace(v, side(all, g)), 'detail', 0.9);
    const to = Math.min(b, tail);
    if (to - a < 1) return;
    // One rail of it at first; from higher up all that is between the two. It starts on what was there before, and there is no seam.
    const red = run(a - 1.5, to);
    const thick = 1.5 / k;
    pen.path(strip(red, -g - thick, lerp(-g + thick, g + thick * 0.6, soft(high))), 'red-fill');
  };

  /** Round a stop, so many pixels off the middle of it. */
  const round = ({ v }: Ctx, s: number, px: number) => {
    const p = road.side(s, 0, RAIL);
    const m = px / v.flat(v.turn(p))[2];
    return steps(0, 345, 23).map((d): P3 => [p[0] + m * Math.cos(d * DEG), RAIL, p[2] + m * Math.sin(d * DEG)]);
  };
  /** A ring for each stop, and its name once the express has been there. */
  const stops = (c: Ctx, nose: number, high: number, over: boolean) => {
    const { pen, v, w, h: tall } = c;
    const m = clamp(Math.min(w * 0.000092, tall * 0.0002), 0.104, 0.158);
    for (const [name, s, [ax, az]] of STOPS) {
      if (s > SUMMIT !== over) continue;
      const q = v.turn(road.side(s, 0, RAIL));
      if (q[2] > v.near - 4) continue;
      const [x, y] = v.flat(q);
      if (x < -60 || x > w + 60 || y < -60 || y > tall + 60) continue;
      const there = part(nose - s, -6, 60);
      const grow = lerp(0.62, 1, soft(there)) * (1 + 0.3 * Math.sin(there * Math.PI));
      const r = clamp(Math.min(w, tall * 1.6) * 0.0072, 6.4, 9.6) * grow * high;
      if (r < 0.6) continue;
      const rim = round(c, s, r);
      pen.path(face(v, rim), 'page');
      // As good as white, once it has been called at.
      pen.path(trace(v, rim, true) + (there > 0 ? trace(v, round(c, s, r - 1.4 * there), true) : ''), 'line', lerp(0.6, 1, there));
      if (there <= 0 || high < 0.85) continue;
      // Where that side of it is, on the screen.
      const p = road.side(s, 0);
      const [tx, ty] = v.flat(v.turn([p[0] + ax * cs - az * sn, p[1], p[2] + ax * sn + az * cs]));
      const [fx, fy] = v.flat(v.turn(p));
      const l = Math.hypot(tx - fx, ty - fy) || 1;
      const [dx, dy] = [(tx - fx) / l, (ty - fy) / l];
      const far = 17 + m * 50 + 5 * (1 - soft(there));
      const [px, py] = Math.abs(dx) > 0.4 ? [x + dx * far * (Math.abs(dy) > 0.4 ? 0.95 : 1), y + dy * far * 0.72 + m * 34] : [x, y + dy * (far + m * 14) + m * 34];
      pen.word(name, [m, 0, 0, m, px, py], 'mono', soft(there) * part(high, 0.85, 1), dx > 0.4 ? 'start' : dx < -0.4 ? 'end' : 'middle');
    }
  };

  /** A coach from straight above: its roof as light as its windows were, what is let into that, and the glass of the cab. */
  const roof = (c: Ctx, { pose }: { pose: Pose }, cab: boolean, alpha: number) => {
    const { pen, v } = c;
    if (alpha <= 0) return;
    const w = placed(pose);
    const flat = (pts: P2[]) => pts.map(([x, z]) => w.pt([x, 4.1, z]));
    const body = flat(cab ? [[-11.7, -1.62], [8.6, -1.62], [11.2, -1.3], [12.8, -0.72], [13.3, 0], [12.8, 0.72], [11.2, 1.3], [8.6, 1.62], [-11.7, 1.62]] : [[-11.7, -1.62], [11.7, -1.62], [11.7, 1.62], [-11.7, 1.62]]);
    pen.path(face(v, body), 'lit', alpha);
    pen.path(trace(v, body, true), 'line', alpha);
    const box = (a: number, b: number, z = 0.62) => face(v, flat([[a, -z], [b, -z], [b, z], [a, z]]));
    pen.path(cab ? box(-9.6, -5.2) + box(-2.6, 1.8) + face(v, flat([[7, -1.05], [9.4, -0.95], [10.4, 0], [9.4, 0.95], [7, 1.05]])) : box(-9.6, -5.2) + box(-2.2, 2.2) + box(5.2, 9.6), 'dark', alpha * 0.9);
  };

  return {
    from, yaw: h, grown, sheet,
    /** The whole railway with the express on it, its first coach `c.s` along: under itself, and over. */
    line: (c: Ctx, high: number) => {
      const { pen, v, s } = c;
      const big = grown(c);
      const coaches = rake(road, s, { size: big.size, broad: big.broad / big.size, rolled: (c.car.rolled ?? s) - s }).reverse();
      const [nose, tail] = [s + 13.3 * big.size, s - (coaches.length - 1) * 24.8 * big.size - 6];
      for (const over of [false, true]) {
        ladder(c, over ? SUMMIT : -LONG - 1100, over ? 1040 : SUMMIT + 1, tail, high, big);
        // Where it goes over itself it is a bridge.
        if (over) pen.path([-2.5, 2.5].map((z) => trace(v, steps(OVER - 15, OVER + 15, 4).map((d) => road.side(d, z * big.broad, RAIL)))).join(''), 'line', high);
        stops(c, nose, high, over);
        const above = part(high, 0.2, 0.7);
        coaches.forEach((t, i) => {
          // What is under the bridge just now, and then all the others.
          if (Math.abs(t.s - UNDER) < 32 * big.size === over) return;
          if (above < 1) drawCoach(pen, v, t);
          roof(c, t, !i || i === coaches.length - 1, above);
        });
      }
    },
    /** Under all of the line: where words go that are said about it. */
    foot: (c: Ctx) => c.v.flat(c.v.turn(place(mx, low)))[1],
  };
}
