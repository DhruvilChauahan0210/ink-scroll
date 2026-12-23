/**
 * The runway the plane starts from, and all that is painted on it: thirty-one
 * lines, in the order the opening draws them. The thirty-second is the plane's
 * own. The film has the same runway under it as it climbs away.
 */

import { FROM, HALF, IN, SIDE, STAND, UNTIL } from '../art/runway';
import { WINDSOCK } from './aloft';
import type { Item } from './land';
import { drawModel, steps } from './solid';
import { clamp, DEG, face, lerp, trace, type P2, type P3, type Pen, type View } from './stage';

/* ── What is painted ───────────────────────────────────────────────────── */

/** One line: where the brush goes, forward and to the right in metres, and how wide that is; nothing wide, and it is a line. `rush`: slow at its beginning, where you see it, and then off into the distance. */
type Mark = { ways: P2[][]; wide: number; rush: number; long: number; edges: P2[][]; /** So many metres of it are there as it starts: they are out of sight. */ head?: number };

const span = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lengthOf = (way: P2[]) => way.slice(1).reduce((s, p, i) => s + span(way[i], p), 0);
/** What is painted when a brush so wide goes along there, its corners sharp. */
const ribbon = (way: P2[], wide: number): P2[] => {
  const toward = (a: P2, b: P2): P2 => { const l = span(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const [left, right]: [P2[], P2[]] = [[], []];
  way.forEach((p, i) => {
    const before = i ? toward(way[i - 1], p) : toward(p, way[1]);
    const after = i < way.length - 1 ? toward(p, way[i + 1]) : before;
    const m = toward([0, 0], [before[0] + after[0], before[1] + after[1]]);
    const out = wide / 2 / Math.max(0.35, m[0] * before[0] + m[1] * before[1]);
    left.push([p[0] - m[1] * out, p[1] + m[0] * out]);
    right.push([p[0] + m[1] * out, p[1] - m[0] * out]);
  });
  return [...left, ...right.reverse()];
};
const mark = (ways: P2[][], wide = 0, rush = 1): Mark => ({ ways, wide, rush, long: ways.reduce((s, w) => s + lengthOf(w), 0), edges: wide ? ways.map((w) => ribbon(w, wide)) : [] });
/** As far as the brush has got. */
const cut = (m: Mark, t: number): P2[][] => {
  let left = lerp(m.head ?? 0, m.long, t ** m.rush);
  const out: P2[][] = [];
  for (const way of m.ways) {
    if (left <= 0.02) break;
    const done: P2[] = [way[0]];
    for (let i = 1; i < way.length && left > 0; i++) {
      const l = span(way[i - 1], way[i]);
      const k = Math.min(1, left / l);
      done.push([lerp(way[i - 1][0], way[i][0], k), lerp(way[i - 1][1], way[i][1], k)]);
      left -= l;
    }
    out.push(done);
  }
  return out;
};

const FILLET = 3;
const bend = (x: number, a: number, b: number, r = FILLET, wide = HALF): P2[] => steps(a, b, 10).map((d) => [x + r * Math.cos(d * DEG), -wide - FILLET + r * Math.sin(d * DEG)]);
const along = (a: number, b: number, z: number, wide: number) => mark([[[STAND + a, z], [STAND + b, z]]], wide);

/** The number, taller than a car is long. From the middle of the brush: how far across it goes, how far up, how much of a corner it cuts, and half its width. */
const [W, T, C, B] = [1.12, 4.28, 0.7, 0.46];
const digit = (z: number, ways: P2[][], edges?: P2[][]) => {
  const on = (list: P2[][]) => list.map((w) => w.map(([u, y]): P2 => [STAND + 4.4 + B + y, z + u]));
  const m = mark(on(ways), B * 2);
  return edges ? { ...m, edges: on(edges) } : m;
};
const [M, Q] = [T / 2, B * Math.tan(Math.PI / 8)];
/** Two bows and what they have between them. Its outline is one line, that goes round both. */
const THREE = digit(-2.25, [
  [[-W, T], [W - C, T], [W, T - C], [W, M + C], [W - C, M], [-0.5, M]],
  [[W - C, M], [W, M - C], [W, C], [W - C, 0], [-W, 0]],
], [[
  [-W, T + B], [W - C + Q, T + B], [W + B, T - C + Q], [W + B, M + C - Q], [W - C + B * Math.SQRT2, M], [W + B, M - C + Q], [W + B, C - Q], [W - C + Q, -B], [-W, -B],
  [-W, B], [W - C - Q, B], [W - B, C + Q], [W - B, M - C - Q], [W - C - Q, M - B], [-0.5, M - B], [-0.5, M + B], [W - C - Q, M + B], [W - B, M + C + Q], [W - B, T - C - Q], [W - C - Q, T - B], [-W, T - B],
]]);
const TWO = digit(2.25, [[[-W, T], [W - C, T], [W, T - C], [W, M + C * 0.6], [-W, C * 1.2], [-W, 0], [W, 0]]]);

const DASH = (n: number) => along(14 + n * 28, 31 + n * 28, 0, 0.62);
const PAIR = (a: number, b: number, z: number, wide: number) => [along(a, b, -z, wide), along(a, b, z, wide)];
/** The way in and the runway's edges; what tells one end of it from the other; and then whatever is furthest from you last. */
export const MARKS: Mark[] = [
  mark([[[IN + SIDE, -96], ...bend(IN + SIDE + FILLET, 180, 90), [UNTIL, -HALF]]], 0, 1.9),
  mark([[[IN - SIDE, -96], ...bend(IN - SIDE - FILLET, 0, 90), [FROM, -HALF]]]),
  mark([[[IN - SIDE, -17.4], [IN + SIDE, -17.4]], [[IN - SIDE, -16.6], [IN + SIDE, -16.6]]], 0.24),
  { ...mark([[[FROM, HALF], [UNTIL, HALF]]], 0, 1.9), head: STAND - 16 - FROM },
  ...[1.5, 3.4, 5.3, 7.2].flatMap((z) => PAIR(-14.4, -9.4, z, 1.15)),
  THREE, TWO, DASH(0), ...PAIR(27, 38, 4.4, 1), ...PAIR(27, 38, 6.2, 1), DASH(1), ...PAIR(62, 82, 5.3, 2.7),
  ...[2, 3, 4, 5, 6, 7, 8, 9].map(DASH), mark([[[UNTIL - 0.6, -HALF], [UNTIL - 0.6, HALF]]], 1),
];

/** Where the headline is over the runway, the two that would go through it are drawn once that has gone: after the bars. */
const LATER = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 0, 3, ...MARKS.keys()].filter((n, i, all) => all.indexOf(n) === i).map((n) => MARKS[n]);

/* ── Drawn ─────────────────────────────────────────────────────────────── */

/** What is hard under you: the runway and the way in, in one piece. */
const HARD: P2[] = (() => {
  const [half, side] = [HALF + 0.9, SIDE + 0.7];
  return [
    [FROM, half], [UNTIL + 1, half], [UNTIL + 1, -half], ...bend(IN + side + FILLET - 0.3, 90, 180, FILLET, half), [IN + side - 0.3, -260],
    [IN - side + 0.3, -260], ...bend(IN - side - FILLET + 0.3, 0, 90, FILLET, half), [FROM, -half],
  ];
})();
const lay = (v: View, pts: P2[]) => face(v, pts.map(([x, z]): P3 => [x, 0.01, z]));
const run = (v: View, way: P2[]) => trace(v, way.map(([x, z]): P3 => [x, 0.02, z]));
/** Metres from one lamp to the next. */
const LAMPS = 10;

/**
 * The runway, with so many of its lines `hung`; what is still to come is only
 * pencilled in, `pencil` strong. `there` is how much there is of any of it, and
 * `lit` how far down it the lamps are on.
 */
export function drawStrip(pen: Pen, v: View, o: { hung?: number; there?: number; pencil?: number; lit?: number; /** The headline is over it; and as long as it is, nothing is pencilled in there. */ under?: boolean; type?: boolean } = {}): number {
  const { hung = Infinity, there = 1, pencil = 0, lit = 1, under, type } = o;
  pen.path(lay(v, HARD), 'ground', there);
  const [done, live, faint] = [['', '', ''], ['', ''], ['', '']];
  let up = 0;
  (under ? LATER : MARKS).forEach((m, i) => {
    // 1.6: two are always under the brush at once.
    const t = clamp((hung - i) / 1.6);
    if (t < 1 && pencil > 0 && !(type && m.ways.some((w) => w.some(([x]) => x > STAND + 3)))) { if (m.wide) faint[1] += m.edges.map((e) => lay(v, e)).join(''); else faint[0] += m.ways.map((w) => run(v, w)).join(''); }
    if (t <= 0) return;
    if (t >= 1) up += 1;
    const ways = t >= 1 ? m.ways : cut(m, t);
    if (!m.wide) { if (t >= 1) done[0] += ways.map((w) => run(v, w)).join(''); else live[0] += ways.map((w) => run(v, w)).join(''); return; }
    // Paint has a width near by; far off each of them is a line.
    const [a, b] = [m.ways[0][0], m.ways[0][m.ways[0].length - 1]];
    const q = v.turn([clamp(v.eye[0], Math.min(a[0], b[0]), Math.max(a[0], b[0])), 0, a[1]]);
    const near = q[2] > v.near || v.flat(q)[2] * m.wide > 1.4;
    if (t < 1) live[near ? 1 : 0] += near ? ways.map((w) => lay(v, ribbon(w, m.wide))).join('') : ways.map((w) => run(v, w)).join('');
    else if (near) done[1] += m.edges.map((e) => lay(v, e)).join('');
    else done[2] += ways.map((w) => run(v, w)).join('');
  });
  pen.path(faint.join(''), 'thin', pencil * there);
  pen.path(done[1], 'lit', there);
  pen.path(done[2], 'thin', there);
  pen.path(done[0], 'line', there);
  pen.path(live[0], 'red', there);
  pen.path(live[1], 'red-fill', there);
  // Lamps along both edges, that come on one after another towards the far end.
  let on = '';
  for (let x = FROM + 6; x < lerp(FROM, UNTIL, lit); x += LAMPS) for (const z of [-HALF - 1.7, HALF + 1.7]) {
    if (z < 0 && Math.abs(x - IN) < SIDE + FILLET) continue;
    const q = v.turn([x, 0.3, z]);
    if (q[2] > v.near) continue;
    const [px, py] = v.flat(q);
    on += `M${px.toFixed(1)} ${py.toFixed(1)}h.01`;
  }
  pen.path(on, 'star-big', there);
  return up;
}

/** What stands beside it. */
export const besides = (pen: Pen, v: View): Item[] => [[34, -19]].map(([x, z]) => ({ depth: v.turn([x, 0, z])[2], draw: () => drawModel(pen, v, WINDSOCK, { at: [x, 0, z] }) }));
