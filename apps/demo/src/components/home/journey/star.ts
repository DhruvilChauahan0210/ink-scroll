/**
 * The star the sky is given, before the last tunnel. The page draws it, line by
 * line (`Finale.tsx`); once it breaks loose it is the film's, so that it can go
 * down behind the mountains: a solid, thick in the middle, that turns over as it
 * shoots away from you. Both draw it from here, in units of which its points are
 * 330 from its middle.
 */

import { clamp, DEG, lerp, part, soft, type P2, type P3, type Pen } from './stage';

/** What happens when, in screens of scroll since the sky was pinned. The section is as long as that, and the one it is pinned in. */
export const WHEN = {
  /** A line winds out from its heart to its edge. */
  wind: [1.1, 1.86],
  /** Its light goes out from it, and is drawn in again. */
  shine: [1.86, 2.06],
  dim: [2.24, 2.4],
  /** It breaks loose, and is on its own clock from there. */
  loose: 2.44,
  end: 3.2,
} as const;
/** What that takes, in seconds, however fast the page goes by; and what share of it the fall is. The rest is light. */
const [TAKES, FALL] = [2, 0.58];
/** How big it still is behind the mountains. */
const LEFT = 0.05;

export const R = 330;
export const on = (deg: number, r = R): P2 => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];
/** Where its lines cross: the inner corners. */
const INNER = (R * Math.cos(72 * DEG)) / Math.cos(36 * DEG);
/** Its corners, from the top point, clockwise: out, in, out. */
export const STAR = Array.from({ length: 10 }, (_, j) => on(-90 + 36 * j, j % 2 ? INNER : R));
/**
 * One line from the middle to the edge: a star that winds outwards, a corner at
 * a time, and goes once round the edge itself, to end on the lower left point.
 */
export const TURNS = 12;
const LAPS = TURNS * 10;
const CORNERS = LAPS + 10;
const out = (i: number) => Math.min(1, i / LAPS);
const at = (i: number) => (6 + CORNERS - i) % 10;
export const WIND = Array.from({ length: CORNERS + 1 }, (_, i): P2 => { const [x, y] = STAR[at(i)]; return [x * out(i), y * out(i)]; });
/** Which sides of that line are on each of its ten faces: face j is between corners j and j + 1, and the odd ones have the light. */
const ON = STAR.map((_, j) => WIND.slice(1).map((__, i) => i).filter((i) => at(i + 1) === j));

/** The star as the film has it. */
export type Falling = {
  /** Where it hangs on the screen, how many pixels its unit is there, and how many screens on it is. */
  at: P2; size: number; t: number;
  /** 0 for as long as it hangs, 1 once it is over; and when that was last seen to. */
  gone: number; then: number;
  /** What the page's own star is in: it is put away for as long as this one is seen out of its place. */
  pin: HTMLElement;
};

/** How thick it is, to either side; and how far off it hangs, in its own units. */
const [THICK, OFF] = [120, 1500];
/** Where the light on it comes from: over your left shoulder, as everywhere. */
const SUN: P3 = [-0.52, -0.6, 0.61];

const n = (x: number) => Math.round(x * 10) / 10;
const line = (pts: P2[]) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;

/** Everything of the film's goes over it but the sky. `to` is where it goes down, with the pixels to a metre there. */
export function drawFall(pen: Pen, star: Falling, to: readonly [number, number, number], clock: number) {
  const dt = clamp(clock - star.then, 0, 0.1);
  star.then = clock;
  // Scrolled back up it flies back. It is quicker for whoever is as good as past it already; and whoever comes from
  // somewhere else on the page finds it in its place, or gone.
  const hurry = 1 + 3 * part(star.t, WHEN.end - 0.3, WHEN.end);
  if (star.t < WHEN.dim[0]) star.gone = 0;
  else if (star.t >= WHEN.end && star.gone < 0.02) star.gone = 1;
  else star.gone = clamp(star.gone + (star.t >= WHEN.loose ? (dt / TAKES) * hurry : -dt * 2));
  if (!star.gone || star.gone >= 1) return;
  const { at: [x0, y0], size } = star;
  const t = star.gone / FALL;
  /** How far on its way it is: out of its place slowly, and then ever faster. */
  const way = (q: number) => clamp(q) ** 2.2;
  const g = way(t);
  /** How many pixels its unit is by then: along a straight line away from you, a thing gets smaller as evenly as it goes. */
  const big = (q: number) => size * lerp(1, LEFT, q);
  const [x1, y1] = [to[0], to[1] + 12 * to[2] + R * big(1) * 1.2];
  const bend: P2 = [lerp(x0, x1, 0.5), lerp(y0, y1, 0.12)];
  const place = (q: number): P2 => [0, 1].map((o) => (1 - q) ** 2 * [x0, y0][o] + 2 * q * (1 - q) * bend[o] + q * q * [x1, y1][o]) as P2;

  // Light comes up from where it went down, and goes.
  const [up, done] = [soft(part(t, 0.94, 1.12)), soft(part(t, 1.12, 1 / FALL))];
  if (up > 0 && done < 1) {
    const [r, y] = [to[2] * lerp(26, 44, (up + done) / 2), to[1] + 9 * to[2]];
    pen.path(`M${n(x1 - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`, 'star-glow', up * (1 - done), [x1 - r, y - r, x1 + r, y + r]);
  }
  // Its tail: where it was a moment ago, so the faster it goes the longer that is. It follows it down.
  const back = way(t - 0.24);
  if (g > 0.01 && back < 1) {
    const list = Array.from({ length: 13 }, (_, i) => place(lerp(back, g, i / 12)));
    const side = (q: number) => list.map(([x, y], i): P2 => { const [a, b] = [list[Math.max(0, i - 1)], list[Math.min(12, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const o = (q * R * Math.sqrt(big(g) * big(lerp(back, g, i / 12))) * i) / 12; return [x - ((b[1] - a[1]) / l) * o, y + ((b[0] - a[0]) / l) * o]; });
    const seen = part(g, 0.01, 0.16);
    for (const [fat, from, dark] of [[0.42, 0, 0.16], [0.26, 3, 0.24], [0.12, 6, 0.5]]) pen.path(`${line([...side(fat).slice(from), ...side(-fat).slice(from).reverse()])}Z`, 'star-tail', dark * seen);
  }
  if (t >= 1) return;

  // It tips out of the sky's flat page, and goes over the way it falls.
  const loose = soft(clamp(t / 0.35));
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ax, ay] = [(y1 - y0) / l, (x0 - x1) / l];
  const [spin, roll] = [(-10 * loose - 26 * g) * DEG, 360 * DEG * t ** 1.6];
  const [cs, ss, cr, sr] = [Math.cos(spin), Math.sin(spin), Math.cos(roll), Math.sin(roll)];
  /** A place on it, turned: across, down, and out towards you. */
  const turned = ([x, y, z]: P3): P3 => {
    const [a, b] = [x * cs - y * ss, x * ss + y * cs];
    const dot = (ax * a + ay * b) * (1 - cr);
    return [a * cr + ay * z * sr + ax * dot, b * cr - ax * z * sr + ay * dot, z * cr + (ax * b - ay * a) * sr];
  };
  const [cx, cy] = place(g);
  const k = big(g);
  /** And on the screen: what is nearer of it is bigger. */
  const put = ([x, y, z]: P3): P2 => { const o = k / (1 - (z * loose) / OFF); return [cx + x * o, cy + y * o]; };
  const rim = STAR.map(([x, y]) => turned([x, y, 0]));
  const flat = rim.map(put);
  const faces = [1, -1].flatMap((s) => {
    const top = turned([0, 0, s * THICK * loose]);
    const tip = put(top);
    return rim.map((a, j) => { const i = (j + 1) % 10; return { s, j, i, top, tip, a, b: rim[i], z: top[2] + a[2] + rim[i][2] }; })
      // Those that look this way, from how they lie on the screen.
      .filter(({ j, i }) => ((flat[j][0] - tip[0]) * (flat[i][1] - tip[1]) - (flat[j][1] - tip[1]) * (flat[i][0] - tip[0])) * s > 0);
  }).sort((a, b) => a.z - b.z);
  // The finest of it goes first as it gets small, and the edge gets thinner.
  const [fine, fat] = [part(k / size, 0.42, 0.8), part(k / size, 0.2, 0.55)];
  for (const { s, j, i, tip, top, a, b } of faces) {
    const shape = `${line([tip, flat[j], flat[i]])}Z`;
    pen.path(shape, j % 2 ? 'star-lit' : 'star-dim');
    // The light and dark it was drawn with; and then the sun's too, as it turns through it.
    const [u, w] = [[0, 1, 2].map((o) => a[o] - top[o]), [0, 1, 2].map((o) => b[o] - top[o])];
    const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const light = ((m[0] * SUN[0] + m[1] * SUN[1] + m[2] * SUN[2]) / (Math.hypot(...m) || 1)) * s;
    pen.path(shape, 'star-shade', clamp((0.6 - light) / 1.6) * loose * 0.5);
    // The line it was wound out of goes over each face; it swells where the light was.
    if (fine > 0) {
      const spot = (q: number) => put([0, 1, 2].map((o) => lerp(top[o], rim[at(q)][o], out(q))) as P3);
      pen.path(ON[j].map((q) => line([spot(q), spot(q + 1)])).join(''), j % 2 ? 'star-swell' : 'star-cut', fine);
    }
    if (k * R > 14) pen.path(line([flat[j], tip, flat[i]]), 'star-cut');
    pen.path(line([flat[j], flat[i]]), 'star-cut');
    pen.path(line([flat[j], flat[i]]), 'star-rim', fat);
  }
}
