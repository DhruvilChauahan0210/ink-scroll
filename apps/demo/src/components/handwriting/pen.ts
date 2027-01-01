import { fmt } from '@/components/linedraw/generate';
import type { Laid, Point, Stroke } from './layout';

/**
 * The pen: how wide its line is, and a signature drawn by hand.
 *
 * An SVG stroke has one width, so a line that swells and thins is cut into
 * short pieces, each its own path with its own width, meeting end to end under
 * round caps. Every piece is written in its turn (code.ts gives it its start
 * and its length of time), so together they still draw as one stroke.
 *
 * - Set text has no speed, so the width follows the direction, as a dip pen's
 *   does: full going down, thin going up.
 * - A drawn signature has the hand's own speed: slow is wide, fast is thin,
 *   and it is written again at that speed.
 *
 * Pure: no DOM.
 */

export const NIBS = [
  ['fountain', 'Fountain'],
  ['even', 'Ballpoint'],
] as const;
export type Nib = (typeof NIBS)[number][0];

/** The widest a fountain pen's line gets, in widths of the pen. */
export const SWELL = 1.45;

/** One stroke of a hand: where the pointer was, and when, in seconds. */
export type HandStroke = { pts: Point[]; at: number[] };
/** A drawn signature, and the width in px of the sheet it was drawn on. */
export type Hand = { strokes: HandStroke[]; sheet: number };

/** Longer pauses between two strokes are cut to this, so the replay does not stall. */
const LIFT = 0.35;
/** px a second at which a hand's line is one pen wide. */
const PACE = 620;

const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The drawn strokes as laid-out ones, and when each is written. */
export function layHand(hand: Hand): { laid: Laid; starts: number[]; durs: number[] } {
  const strokes: Stroke[] = hand.strokes.map((h, i) => {
    let len = 0;
    for (let k = 1; k < h.pts.length; k++) len += dist(h.pts[k - 1], h.pts[k]);
    return { pts: h.pts, len, letter: i, word: 0 };
  });
  const starts: number[] = [];
  const durs: number[] = [];
  let t = 0;
  hand.strokes.forEach((h, i) => {
    const prev = hand.strokes[i - 1];
    if (prev) t += Math.min(LIFT, Math.max(0.05, h.at[0] - prev.at[prev.at.length - 1]));
    starts.push(t);
    durs.push(Math.max(0.03, h.at[h.at.length - 1] - h.at[0]));
    t += durs[i];
  });
  const xs = strokes.flatMap((s) => s.pts.map((p) => p[0]));
  const ys = strokes.flatMap((s) => s.pts.map((p) => p[1]));
  const least = (v: number[]) => v.reduce((a, b) => Math.min(a, b), Infinity);
  const most = (v: number[]) => v.reduce((a, b) => Math.max(a, b), -Infinity);
  const box = strokes.length
    ? { x: least(xs), y: least(ys), w: most(xs) - least(xs), h: most(ys) - least(ys) }
    : { x: 0, y: 0, w: 0, h: 0 };
  return { laid: { text: '', strokes, letters: strokes.length, words: strokes.length ? 1 : 0, box, missing: [] }, starts, durs };
}

/** A point on the smoothed stroke, and how far along the points it came from (1.5: half way from the second to the third). */
type Dense = { p: Point; i: number };

/** The stroke rounded as strokeD (code.ts) rounds it, as points about `step` apart. */
function smooth(pts: readonly Point[], step: number): Dense[] {
  const out: Dense[] = [{ p: pts[0], i: 0 }];
  const mid = (k: number): Point => [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2];
  const line = (a: Point, b: Point, i0: number, i1: number) => {
    const n = Math.max(1, Math.round(dist(a, b) / step));
    for (let k = 1; k <= n; k++) out.push({ p: [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], i: i0 + ((i1 - i0) * k) / n });
  };
  const last = pts.length - 1;
  if (last < 2) {
    if (last === 1) line(pts[0], pts[1], 0, 1);
    return out;
  }
  line(pts[0], mid(0), 0, 0.5);
  for (let k = 1; k < last; k++) {
    const a = mid(k - 1);
    const b = mid(k);
    const c = pts[k];
    const ux = c[0] - a[0];
    const uy = c[1] - a[1];
    const vx = b[0] - c[0];
    const vy = b[1] - c[1];
    const n = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    if (n > 0 && (ux * vx + uy * vy) / n <= 0.342) {
      // A sharp turn stays a corner.
      line(a, c, k - 0.5, k);
      line(c, b, k, k + 0.5);
      continue;
    }
    const m = Math.max(1, Math.round((dist(a, c) + dist(c, b)) / step));
    for (let j = 1; j <= m; j++) {
      const u = j / m;
      const w0 = (1 - u) * (1 - u);
      const w1 = 2 * u * (1 - u);
      const w2 = u * u;
      out.push({ p: [w0 * a[0] + w1 * c[0] + w2 * b[0], w0 * a[1] + w1 * c[1] + w2 * b[1]], i: k - 0.5 + u });
    }
  }
  line(mid(last - 1), pts[last], last - 0.5, last);
  return out;
}

const averaged = (v: number[], reach: number) =>
  v.map((_, i) => {
    let sum = 0;
    let n = 0;
    for (let k = Math.max(0, i - reach); k <= Math.min(v.length - 1, i + reach); k++) { sum += v[k]; n += 1; }
    return sum / n;
  });

/** `line` is the start, then two handles and an end for each cubic curve; a start alone is a dot. */
export type Piece = { line: Point[]; width: number; from: number; to: number };

/** A piece as path data. */
export function pieceD({ line }: Piece, dx: number, dy: number): string {
  const at = ([x, y]: Point) => `${fmt(x + dx, 2)} ${fmt(y + dy, 2)}`;
  if (line.length === 1) return `M${at(line[0])}L${at(line[0])}`;
  let d = `M${at(line[0])}`;
  for (let k = 1; k < line.length; k += 3) d += `C${at(line[k])} ${at(line[k + 1])} ${at(line[k + 2])}`;
  return d;
}

/** A curve bends at most this much, in radians, before the next one takes over. */
const BEND = 0.9;

/**
 * One stroke cut where the width changes. `from` and `to` are shares of the
 * stroke's time. `at` is the hand's clock for each point, when there is one.
 */
export function swell(pts: readonly Point[], width: number, step: number, at?: readonly number[]): Piece[] {
  // A dot: the pen pressed down where it stands.
  if (pts.length < 2) return [{ line: [...pts], width: width * 1.6, from: 0, to: 1 }];
  const rough = smooth(pts, step);
  // The font's points are few on a tight turn: evened out, the turn is round.
  const xs = averaged(rough.map((q) => q.p[0]), 3);
  const ys = averaged(rough.map((q) => q.p[1]), 3);
  const d = rough.map((q, k): Dense => (k === 0 || k === rough.length - 1 ? q : { p: [xs[k], ys[k]], i: q.i }));
  const lens = d.map((q, k) => (k ? dist(d[k - 1].p, q.p) : 0));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const clock = (i: number) => {
    const a = Math.floor(i);
    const b = Math.min(at!.length - 1, a + 1);
    return at![a] + (at![b] - at![a]) * (i - a);
  };
  const t0 = at?.[0] ?? 0;
  const span = at ? Math.max(0.001, at[at.length - 1] - t0) : total;
  let run = 0;
  const when = d.map((q, k) => {
    run += lens[k];
    return Math.min(1, Math.max(0, at ? (clock(q.i) - t0) / span : run / total));
  });
  const raw = d.map((q, k) => {
    const a = d[Math.max(0, k - 1)];
    const b = d[Math.min(d.length - 1, k + 1)];
    const n = dist(a.p, b.p) || 1;
    const down = (b.p[1] - a.p[1]) / n;
    if (!at) return 0.62 + 0.83 * Math.max(0, down) ** 1.3;
    const secs = Math.max(0.004, clock(b.i) - clock(a.i));
    return Math.min(SWELL, Math.max(0.5, 1.5 - 0.62 * (n / secs / PACE) + 0.12 * down));
  });
  const wide = averaged(averaged(raw, 5), 4);
  // The pen lands and lifts: a hand's line thins into its two ends.
  if (at && wide.length > 14) {
    for (let k = 0; k < 7; k++) {
      wide[k] *= 0.7 + 0.043 * k;
      wide[wide.length - 1 - k] *= 0.55 + 0.064 * k;
    }
  }
  const NOTCH = 0.055;
  // Which way the pen heads at each point. The pieces share it where they meet, so no joint shows.
  const heads = d.map((_, k): Point => {
    const a = d[Math.max(0, k - 1)].p;
    const b = d[Math.min(d.length - 1, k + 1)].p;
    const n = dist(a, b) || 1;
    return [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  });
  const turn = (a: Point, b: Point) => Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
  const curves = (from: number, to: number): Point[] => {
    const line: Point[] = [d[from].p];
    let i = from;
    let bent = 0;
    let len = 0;
    for (let k = from + 1; k <= to; k++) {
      bent += turn(heads[k - 1], heads[k]);
      len += dist(d[k - 1].p, d[k].p);
      if (k < to && bent < BEND) continue;
      const [a, b] = [d[i].p, d[k].p];
      line.push([a[0] + (heads[i][0] * len) / 3, a[1] + (heads[i][1] * len) / 3], [b[0] - (heads[k][0] * len) / 3, b[1] - (heads[k][1] * len) / 3], b);
      i = k;
      bent = 0;
      len = 0;
    }
    return line;
  };
  const out: Piece[] = [];
  let start = 0;
  let level = Math.round(wide[0] / NOTCH);
  for (let k = 1; k < d.length; k++) {
    const next = Math.round(wide[k] / NOTCH);
    const end = k === d.length - 1;
    if (!end && next === level) continue;
    out.push({ line: curves(start, k), width: level * NOTCH * width, from: when[start], to: when[k] });
    start = k;
    level = next;
  }
  return out;
}
