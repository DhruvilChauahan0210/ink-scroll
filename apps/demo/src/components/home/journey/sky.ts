/** The night: its stars, and the road that is the site's own mark. */

import { bearing, EDGE, hash, lay, type Road, STEP } from './land';
import { DEG, face, lerp, type P2, type P3, part, type Pen, spell, trace, type View } from './stage';

/** Where, on the compass, the Milky Way comes down to the hills. */
const WAY = 295;
/** The site's own mark, as seven stars. */
const MARK: P2[] = [[3, 17], [5.6, 9.6], [8.7, 8.2], [12, 12], [14.4, 15.4], [17.6, 15.2], [21, 7]];
/** Every star there is: which way, in degrees, and how high. The first ones are always out; the rest are for an open sky, most of them along the Milky Way. */
const OUT = 260;
const STARS = Array.from({ length: 2600 }, (_, i): P2 => {
  const a = hash(i) * 360;
  if (i < OUT || i % 3 === 0) return [a, 2 + hash(i + 500) * 46];
  const across = (hash(i + 900) + hash(i + 1700) + hash(i + 2600) - 1.5) * 11;
  return [a, 21 + 17 * Math.sin((a - WAY) * DEG * 2) + across];
});
/** Stars; `joined` strings the mark together among them, hanging over `over` degrees. `open` is how much of the whole sky is out. */
export function drawStars(pen: Pen, v: View, w: number, t: number, alpha: number, joined = 0, over = 0, open = 0) {
  if (alpha <= 0 || v.shot.pitch > 45) return;
  const at = (a: number, e: number): P3 => [v.eye[0] + 3000 * Math.cos(a * DEG), v.eye[1] + 3000 * Math.tan(e * DEG), v.eye[2] + 3000 * Math.sin(a * DEG)];
  const dot = (p: P3) => { const q = v.turn(p); if (q[2] > v.near) return ''; const [x, y] = v.flat(q); return x < -9 || x > w + 9 || y < -9 ? '' : `M${x.toFixed(1)} ${y.toFixed(1)}h.01`; };
  const kinds = ['', '', ''];
  const mid = bearing(v);
  let faint = '';
  for (let i = 0, n = open > 0 ? STARS.length : OUT; i < n; i++) {
    const [a, e] = STARS[i];
    const off = ((a - mid + 540) % 360) - 180;
    if (Math.abs(off) > (i < OUT ? 75 : 44)) continue;
    if (i < OUT) kinds[i % 3] += dot(at(a, e)); else faint += dot(at(a, e));
  }
  pen.path(faint, 'star', alpha * open * 0.8);
  kinds.forEach((d, i) => pen.path(d, i ? 'star' : 'star-big', alpha * lerp(0.45, 0.95, (Math.sin(t * (0.7 + i * 0.4) + i * 2) + 1) / 2)));
  if (joined <= 0) return;
  const stars = MARK.map(([x, y]) => at(over + (x - 12) * 1.45, 17 - (y - 12) * 1.45));
  pen.path(stars.map(dot).join(''), 'star-big', alpha);
  const n = joined * (stars.length - 1);
  pen.path(trace(v, stars.slice(0, Math.floor(n) + 1).concat(n % 1 ? [[0, 1, 2].map((k) => lerp(stars[Math.floor(n)][k], stars[Math.min(stars.length - 1, Math.floor(n) + 1)][k], n % 1)) as P3] : [])), 'thin', alpha);
}
/** The mark as a road: `size` metres to one of its units. */
export function markRoad(size: number): Road {
  // M3 17 C6 6 10 6 12 12 S18 18 21 7, the path in the nav.
  const curve: P2[][] = [[[3, 17], [6, 6], [10, 6], [12, 12]], [[12, 12], [14, 18], [18, 18], [21, 7]]];
  const dense: P2[] = curve.flatMap(([p, a, b, q]) => Array.from({ length: 200 }, (_, i): P2 => {
    const t = i / 199;
    const u = 1 - t;
    return [0, 1].map((k) => (u ** 3 * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * q[k]) * size) as P2;
  }));
  const pts: { p: P3; h: number }[] = [];
  let left = 0;
  let turned = 0;
  let last: number | null = null;
  for (let i = 1; i < dense.length; i++) {
    const [a, b] = [dense[i - 1], dense[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (left < len) {
      const t = left / len;
      const h = Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
      if (last != null) turned += ((h - last + 540) % 360) - 180; else turned = h;
      last = h;
      pts.push({ p: [lerp(a[0], b[0], t), 0, lerp(a[1], b[1], t)], h: turned });
      left += STEP;
    }
    left -= len;
  }
  const length = (pts.length - 1) * STEP;
  const [head, tail] = [pts[0], pts[pts.length - 1]];
  const on = (o: { p: P3; h: number }, d: number) => ({ p: [o.p[0] + Math.cos(o.h * DEG) * d, 0, o.p[2] + Math.sin(o.h * DEG) * d] as P3, h: o.h });
  // Straight on at both ends, further than can be seen from any height.
  const lead = 400;
  const before = Array.from({ length: lead }, (_, i) => on(head, -(lead - i) * STEP));
  const after = Array.from({ length: 1000 }, (_, i) => on(tail, (i + 1) * STEP));
  return lay([...before, ...pts, ...after], lead, length);
}

/** A road let out to `wide` times itself: what stands along it moves out with it, and is only `rise` as tall. */
export const widened = (road: Road, wide: number, rise = 1): Road => ({ ...road, side: (s, z, y = 0) => road.side(s, z + Math.sign(z) * Math.min(Math.abs(z), EDGE) * (wide - 1), y * rise) });
/** A line of points on the screen, rounded off between them: the mark is all curves. */
const curve = (p: P2[], on = false) => {
  let d = `${on ? 'L' : 'M'}${spell(p[0][0])} ${spell(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) d += `Q${spell(p[i][0])} ${spell(p[i][1])} ${spell((p[i][0] + p[i + 1][0]) / 2)} ${spell((p[i][1] + p[i + 1][1]) / 2)}`;
  const [x, y] = p[p.length - 1];
  return `${d}L${spell(x)} ${spell(y)}`;
};
/**
 * The road seen from higher and higher up, until it is the mark: let out as it
 * goes, or neither it nor the car on it could be told from a hair. `red` is the
 * line the car has left: from where to where, in which lane, and how thick, in
 * pixels.
 */
export function drawMark(pen: Pen, v: View, w: number, h: number, road: Road, s: number, until: number, o: { wide: number; posts: number; red: { from: number; to: number; z: number; fat: number } }) {
  const { wide, posts, red } = o;
  const half = EDGE * wide;
  // On the road's own points, so that a bend is the same bend from one frame to the next; few where it is straight, and none behind the camera.
  const run = (a: number, b: number) => {
    const out: number[] = [];
    const put = (d: number) => { if (v.turn(road.side(d, 0))[2] < v.near - half - 2) out.push(d); else if (d < s) out.length = 0; };
    put(a);
    for (let k = Math.ceil((a + 0.01) / STEP); k * STEP < b; k++) { const d = k * STEP; if (d < 0 || d > road.length ? k % 16 === 0 : Math.abs(d - s) < 75 || k % 2 === 0) put(d); }
    put(b);
    return out;
  };
  const rail = (at: number[], z: number): P2[] => at.map((d) => { const [x, y] = v.flat(v.turn(road.side(d, z))); return [x, y]; });
  const strip = (a: P2[], b: P2[]) => `${curve(a)}${curve([...b].reverse(), true)}Z`;
  const [from, to] = [s - 1500, until];
  const all = run(from, to);
  if (all.length < 3) return;
  const few = all.filter((_, i) => i % 2 === 0 || i === all.length - 1);
  const [out, off] = [rail(few, half + 1.5), rail(few, -half - 1.5)];
  pen.path(strip(out, off), 'field');
  const [right, left] = [rail(all, half - 0.18), rail(all, 0.18 - half)];
  pen.path(strip(right, left), 'ground');
  if (pen.lite < 2) pen.path(curve(out) + curve(off), 'thin');
  pen.path(curve(right) + curve(left), 'line');
  // Of every four dashes one grows as the others go: from up here they are read as one.
  const far = part(wide, 1.15, 2);
  let dashes = '';
  for (let k = Math.ceil(all[0] / 9); k * 9 < Math.min(to, s + 900); k++) {
    const long = k % 4 ? 3.4 * (1 - far) : lerp(3.4, 13, far);
    if (long < 0.1) continue;
    const at = v.turn(road.side(k * 9, 0));
    if (at[2] > v.near - 4) continue;
    const [x, y] = v.flat(at);
    if (x < -60 || x > w + 60 || y < -60 || y > h + 60) continue;
    const z = 0.075 * wide;
    const ds = long > 6 ? [k * 9, k * 9 + long / 2, k * 9 + long] : [k * 9, k * 9 + long];
    dashes += face(v, [...ds.map((d) => road.side(d, z)), ...ds.map((d) => road.side(d, -z)).reverse()]);
  }
  pen.path(dashes, 'lit');
  if (posts > 0 && pen.lite < 2) {
    let d = '';
    for (const z of [-half - 0.9, half + 0.9]) for (let k = Math.ceil((s - 40) / 14); k * 14 < s + 230; k++) d += trace(v, [road.side(k * 14, z), road.side(k * 14, z, 0.95 * posts)]);
    pen.path(d, 'thin');
  }
  const line = red.to > red.from ? run(red.from, red.to) : [];
  if (line.length < 3) return;
  const fat = red.fat / 2 / v.flat(v.turn(road.side(s, 0)))[2];
  pen.path(strip(rail(line, red.z + fat), rail(line, red.z - fat)), 'red-fill');
}
