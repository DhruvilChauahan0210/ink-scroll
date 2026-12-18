/**
 * The outline `svg-scroll-draw/border` draws: an element's border box with its
 * `border-radius`, every corner its own and each one elliptical, moved in or
 * out by an inset, as path data. Pure: no DOM, so it is tested on its own and
 * runs on a server.
 *
 * Corners are sampled finely enough that the chord never strays a tenth of a
 * pixel from the curve, straight sides are one segment each (or short ones
 * under `roughness`), so a crisp outline is a polyline that lies on the shape
 * the browser paints.
 */

/** A corner's radii, `[horizontal, vertical]`. */
export type BorderCorner = [number, number];

/** Where the line starts: a corner (the middle of its curve) or the middle of a side. */
export type BorderStart = 'top-left' | 'top' | 'top-right' | 'right' | 'bottom-right' | 'bottom' | 'bottom-left' | 'left';

export interface BorderBox {
  /** The border box, in px. */
  width: number;
  height: number;
  /** Corner radii as CSS gives them, before the overlap rule: top-left, top-right, bottom-right, bottom-left. */
  radii: BorderCorner[];
  /** From the box's outer edge to the middle of the line, per side (top, right, bottom, left), in px. Positive is inward. */
  insets: number[];
}

export interface BorderPathOptions {
  /** Default `'top-left'`. */
  start?: BorderStart;
  /** Default `'clockwise'`. */
  direction?: 'clockwise' | 'counterclockwise';
  /** How far the pen wanders, in px at 1; 0 (the default) is the exact outline. */
  roughness?: number;
  /** The same seed draws the same wobble. Default 1. */
  seed?: number;
  /**
   * With `roughness`, run a little past the start and land beside it, as a pen
   * does, instead of closing. Default false: the outline closes (`Z`).
   */
  open?: boolean;
}

/** Clockwise from the top-left corner, in the order the outline passes them. */
export const BORDER_STARTS: BorderStart[] = ['top-left', 'top', 'top-right', 'right', 'bottom-right', 'bottom', 'bottom-left', 'left'];

const PI = Math.PI;
const f = (n: number) => Math.round(n * 100) / 100;

/**
 * One corner of a computed `border-radius` (`getComputedStyle(el).borderTopLeftRadius`):
 * `'12px'`, `'12px 8px'`, `'50%'` or `'10% 20%'`. A percentage is of the box's
 * width for the horizontal radius, of its height for the vertical one.
 */
export function parseRadius(value: string, width: number, height: number): BorderCorner {
  const [h = '0', v = h] = (value || '').trim().split(/\s+/);
  const px = (s: string, of: number) => Math.max(0, parseFloat(s) || 0) * (s.endsWith('%') ? of / 100 : 1);
  return [px(h, width), px(v, height)];
}

/**
 * CSS's overlapping-curves rule: when two radii on one side add up to more than
 * the side, every radius shrinks by the same factor until they fit. A pill's
 * `9999px` becomes half its height; `50%` on a box stays an ellipse.
 */
export function fitRadii(radii: BorderCorner[], width: number, height: number): BorderCorner[] {
  const [tl, tr, br, bl] = radii;
  const fit = (side: number, sum: number) => (sum > side ? side / sum : 1);
  const k = Math.min(fit(width, tl[0] + tr[0]), fit(height, tr[1] + br[1]), fit(width, br[0] + bl[0]), fit(height, bl[1] + tl[1]));
  return radii.map(([x, y]) => [x * k, y * k]);
}

/**
 * The outline as points `[x, y, angle]`, clockwise from the middle of the
 * top-left corner; `angle` points outward. `anchors` holds the index of each
 * start in BORDER_STARTS order. `step` is the longest segment allowed on a
 * side (Infinity: one segment).
 */
function points(box: BorderBox, step: number): { pts: number[][]; anchors: number[] } {
  const { width: w, height: h, insets } = box;
  const [t, r, b, l] = insets;
  const x0 = l;
  const y0 = t;
  const x1 = Math.max(x0, w - r);
  const y1 = Math.max(y0, h - b);
  const pts: number[][] = [];
  const anchors: number[] = [];
  // The line inset from the edge follows a radius shrunk by the inset, as the
  // padding box's own corners do; outset, a rounded corner grows and a sharp
  // one stays sharp, as an outline's does. Then the overlap rule again, for
  // the box the line runs round.
  const rs = fitRadii(
    fitRadii(box.radii, w, h).map(([rx, ry], c) => {
      const dx = c == 0 || c == 3 ? l : r;
      const dy = c < 2 ? t : b;
      return [rx && Math.max(0, rx - dx), ry && Math.max(0, ry - dy)];
    }),
    x1 - x0,
    y1 - y0,
  );
  for (let c = 0; c < 4; c++) {
    const [rx, ry] = rs[c];
    const cx = c == 0 || c == 3 ? x0 + rx : x1 - rx;
    const cy = c < 2 ? y0 + ry : y1 - ry;
    // An even count, so the corner's middle is a point: a chord within 0.09px of the curve, and no longer than `step`.
    const big = Math.max(rx, ry);
    const n = big ? 2 * Math.ceil(Math.max(0.93 * Math.sqrt(big), (big * PI) / 4 / step)) : 0;
    const from = PI + (c * PI) / 2;
    for (let i = 0; i <= n; i++) {
      const a = from + (n ? (i * PI) / 2 / n : PI / 4);
      if (i * 2 == n) anchors.push(pts.length);
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]);
    }
    // The side to the next corner: an odd number of points, the middle one its midpoint.
    const [sx, sy] = pts[pts.length - 1];
    const [nrx, nry] = rs[(c + 1) % 4];
    const ex = c == 0 ? x1 - nrx : c == 1 ? x1 : c == 2 ? x0 + nrx : x0;
    const ey = c == 0 ? y0 : c == 1 ? y1 - nry : c == 2 ? y1 : y0 + nry;
    const m = 2 * Math.round(Math.hypot(ex - sx, ey - sy) / step / 2) + 1;
    for (let j = 1; j <= m; j++) {
      if (j * 2 == m + 1) anchors.push(pts.length);
      pts.push([sx + ((ex - sx) * j) / (m + 1), sy + ((ey - sy) * j) / (m + 1), from + PI / 2]);
    }
  }
  return { pts, anchors };
}

/**
 * Path data for the outline of `box`, from `start` round in `direction`.
 * Crisp (no `roughness`): a closed polyline on the inset rounded rectangle.
 * With `roughness`: the same outline wobbling along its normal (a seeded,
 * smooth wander, at most about 1.7px × roughness), closed so a beam can loop
 * it, or with `open` running 4% past the start and landing 1.5px × roughness
 * outside it, the way a hand-drawn loop ends.
 */
export function borderPath(box: BorderBox, options: BorderPathOptions = {}): string {
  const k = Math.max(0, options.roughness || 0);
  const { pts, anchors } = points(box, k ? 6 : Infinity);
  const s = anchors[Math.max(0, BORDER_STARTS.indexOf(options.start || 'top-left'))];
  let list = pts.slice(s).concat(pts.slice(0, s));
  if (options.direction == 'counterclockwise') list = [list[0], ...list.slice(1).reverse()];
  if (!k) return 'M' + list.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + 'Z';

  // The points are about `step` apart, so the wobble runs on their count: two
  // waves that fit the loop a whole number of times, so a closed outline meets
  // itself, and open, a drift outward that lands the end beside the start.
  const n = list.length;
  const seed = options.seed ?? 1;
  const m1 = Math.max(1, Math.round(n / 27));
  const m2 = Math.max(3, Math.round(n / 8));
  // Where each wave starts, from the seed: steps of 2.4 and 3.7 radians spread any run of seeds round the circle.
  const p1 = seed * 2.4;
  const p2 = seed * 3.7;
  const open = options.open;
  const out: string[] = [];
  for (let i = 0; i < (open ? n * 1.04 : n); i++) {
    const [x, y, a] = list[i % n];
    const t = (2 * PI * i) / n;
    const o = k * (1.2 * Math.sin(m1 * t + p1) + 0.5 * Math.sin(m2 * t + p2) + (open ? (1.5 * i) / n : 0));
    out.push(f(x + Math.cos(a) * o) + ' ' + f(y + Math.sin(a) * o));
  }
  return 'M' + out.join('L') + (open ? '' : 'Z');
}
