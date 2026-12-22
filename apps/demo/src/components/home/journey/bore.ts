/** Under a mountain. */

import { type Road } from './land';
import { clamp, DEG, face, lerp, type P3, type Pen, plane, trace, type View } from './stage';

export const BORE = { wide: 6.1, high: 6.6 };
/** The bore, ring by ring from the far end: solid lining, lamps, a walkway, and at each of `signs` a gantry: your lane, theirs, and how far it is to the end. */
export function drawBore(pen: Pen, v: View, road: Road, s: number, a: number, b: number, signs: number[]) {
  const back = Math.max(a, s - 26);
  const last = Math.min(b, s + 200);
  if (last <= back) return;
  const rim = (d: number, t: number): P3 => road.side(d, BORE.wide * Math.cos(t * DEG), BORE.high * Math.sin(t * DEG));
  const cuts: number[] = [back];
  for (let d = Math.ceil((back + 0.1) / 6) * 6; d < last; d += Math.abs(d - s) > 90 ? 12 : 6) cuts.push(d);
  cuts.push(last);
  const VAULT = [24, 46, 68, 90, 112, 134, 156];
  const strip = (d0: number, d1: number, t: number[]) => t.slice(1).map((u, i) => face(v, [rim(d0, t[i]), rim(d1, t[i]), rim(d1, u), rim(d0, u)])).join('');
  // What is past what you can see is only dark.
  if (last < b - 1) pen.path(face(v, Array.from({ length: 13 }, (_, i) => rim(last, i * 15))), 'glass');
  const by = [...signs].sort((p, q) => q - p);
  for (let i = cuts.length - 2; i >= 0; i--) {
    const [d0, d1] = [cuts[i], cuts[i + 1]];
    const dim = lerp(0.25, 1, (1 - clamp((d0 - s) / 200)) ** 1.5);
    const floor = (z0: number, z1: number, y = 0) => face(v, [road.side(d0, z0, y), road.side(d1, z0, y), road.side(d1, z1, y), road.side(d0, z1, y)]);
    pen.path(floor(-BORE.wide, BORE.wide), 'ground');
    pen.path(strip(d0, d1, VAULT), 'dark');
    pen.path(strip(d0, d1, [0, 24]) + strip(d0, d1, [156, 180]), 'end');
    // Walkways either side, with their kerbs.
    pen.path(floor(4.5, BORE.wide, 0.28) + floor(-BORE.wide, -4.5, 0.28), 'side');
    const run = (z: number, y: number) => trace(v, [road.side(d0, z, y), road.side(d1, z, y)]);
    pen.path(run(4.5, 0.28) + run(-4.5, 0.28) + run(3.7, 0.01) + run(-3.7, 0.01), 'detail', dim);
    pen.path(run(4.5, 0) + run(-4.5, 0) + VAULT.map((t) => trace(v, [rim(d0, t), rim(d1, t)])).join(''), 'thin', dim * 0.7);
    // The ring's own joint; and the tiles up to it.
    pen.path(trace(v, Array.from({ length: 19 }, (_, j) => rim(d1, j * 10))), 'detail', dim * 0.8);
    if (Math.abs(d0 - s) < 60) pen.path([8, 16].map((t) => trace(v, [rim(d0, t), rim(d1, t)]) + trace(v, [rim(d0, 180 - t), rim(d1, 180 - t)])).join('') + [1, 2, 3].map((j) => { const d = lerp(d0, d1, j / 4); return trace(v, [rim(d, 3), rim(d, 24)]) + trace(v, [rim(d, 177), rim(d, 156)]); }).join(''), 'thin', dim * 0.6);
    // Dashes and lamps.
    let [paint, lamps] = ['', ''];
    for (let k = Math.ceil(d0 / 9); k * 9 < d1; k++) { const d = k * 9; paint += face(v, [road.side(d, -0.075, 0.01), road.side(d + 3.2, -0.075, 0.01), road.side(d + 3.2, 0.075, 0.01), road.side(d, 0.075, 0.01)]); }
    for (let k = Math.ceil(d0 / 8); k * 8 < d1; k++) { const d = k * 8; for (const t of [57, 123]) lamps += face(v, [rim(d, t - 2.6), rim(d + 2.6, t - 2.6), rim(d + 2.6, t + 2.6), rim(d, t + 2.6)]); }
    pen.path(paint, 'lit', dim);
    pen.path(lamps, 'lit', Math.min(1, dim * 1.3));
    if (i % 5 === 2 && d0 > a + 6) {
      // A way out, now and then: a door in the wall, and its sign.
      const [z, m] = [BORE.wide * 0.985, d0 + 1];
      const q = (x: number, y: number) => road.side(m + x, z * (1 - y * y * 0.009), y);
      pen.path(face(v, [q(0, 0.28), q(1.4, 0.28), q(1.4, 2.4), q(0, 2.4)]), 'glass', dim);
      pen.path(trace(v, [q(0, 0.28), q(0, 2.4), q(1.4, 2.4), q(1.4, 0.28)]) + trace(v, [q(1.15, 1.2), q(1.15, 1.5)]), 'detail', dim);
      pen.path(face(v, [q(0.2, 2.6), q(1.2, 2.6), q(1.2, 3.0), q(0.2, 3.0)]), 'red-fill', dim);
    }
    for (const at of by) if (at > d0 && at <= d1 && at - s > -2 && at - s < 130) gantry(pen, v, road, at, `EXIT ${b - at} m`);
  }
}
/** A board under the roof: the lane that is yours, the one that is not, and between them how far it is. */
function gantry(pen: Pen, v: View, road: Road, at: number, says: string) {
  const { h } = road.at(at);
  const right: P3 = [-Math.sin(h * DEG), 0, Math.cos(h * DEG)];
  const c = (z: number, y: number, x = 0) => road.side(at + x, z, y);
  const [w, y0, y1, m] = [3.1, 4.55, 5.45, 5];
  pen.path([-1, 1].map((q) => trace(v, [c(q * (w - 0.5), y1), c(q * (w - 0.5), 5.9)])).join(''), 'detail');
  pen.path(face(v, [c(-w, y0, 0.3), c(w, y0, 0.3), c(w, y0), c(-w, y0)]), 'glass');
  const q = [c(-w, y0), c(w, y0), c(w, y1), c(-w, y1)];
  pen.path(face(v, q), 'side');
  pen.path(trace(v, q, true) + [-1, 1].map((k) => trace(v, [c(k * 1.95, y0), c(k * 1.95, y1)])).join('')
    // An arrow down over your side.
    + trace(v, [c(-2.52, m + 0.27), c(-2.52, m - 0.27)]) + trace(v, [c(-2.76, m - 0.03), c(-2.52, m - 0.27), c(-2.28, m - 0.03)]), 'line');
  pen.path(trace(v, [c(2.32, m - 0.22), c(2.74, m + 0.22)]) + trace(v, [c(2.32, m + 0.22), c(2.74, m - 0.22)]), 'red');
  const p = plane(v, c(0, m - 0.2), right, [0, 1, 0], 0.56);
  if (p && p[0] > 0) pen.word(says, p, 'word');
}
