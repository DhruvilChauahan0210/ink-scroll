/**
 * ── 7. One lever, and the whole train goes another way ───────────────────
 *
 * In the rain, and from ahead: in the long window of a signal cabin one lever
 * out of a row is pulled over, the rod runs with it to the points before the
 * train, the blades cross from one rail to the other, and all eight coaches go
 * where they never went. Nothing else is changed: not the train, nor its pace.
 */

import { fit, once, page } from '../aloft';
import { arched, box, hash, lines, pane, prism, thin, turned, uprights, wire, type On } from '../built';
import { type Ctx, type Scene } from '../film';
import { type Item, makeRoad, strides } from '../land';
import { say, type Sheet } from '../posters';
import { country, paint, PLAIN, plants, small, stand, type Stand, surfaceOf, thing } from '../props';
import { drawModel, model, type Brush, type Model, type Pose } from '../solid';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { WALKERS } from '../street';
import { shade } from './haul';
import { beside, PANEL } from './junction';
import { RAIL, WIRE } from './seat';
import { GAUGE, nearest, overhead } from './track';

/* ── Two ways to go ────────────────────────────────────────────────────── */

/** Where the blades are, how long they are, and how far they stand off a rail when they are not against it. */
const [POINT, BLADE, GAP] = [140, 9, 0.34];
/** The line: round a bend, and straight on. Everything beside it is told from here. */
const BASE = makeRoad(420, (s) => -0.12 * (1 - soft(part(s, 30, 112))));
/** From the points on there are two: the old way goes off to the right of it, and the train's to the left. */
const old = (s: number) => 10 * soft(part(s, POINT, POINT + 96));
const out = (s: number) => -12 * soft(part(s, POINT, POINT + 96));
const LINE = beside(BASE, out, 420);
/** Which way they are set: none of it, or all of it the new way. */
const set = { lever: 0, rod: 0, blades: 0, old: 1, fresh: 0, cut: 0, told: 0 };

/** Pixels to the metre at a place on the line. */
const at = (c: Ctx, p: P3) => { const q = c.v.turn(p); return q[2] < c.v.near ? c.v.flat(q)[2] : 0; };
/** The stone, the timbers and the steel of both, which are one until the points; and `under`, what lies on the stone alone. */
const way = (c: Ctx, under: () => void) => {
  const { pen, v, s } = c;
  const mid = nearest(BASE, v.eye, s);
  const [a, b] = [s - 230, Math.min(s + 330, 400)];
  const run = strides(BASE, a, b, clamp(mid, a, b), 0.07);
  const on = (d: number, z: number, y: number) => BASE.side(d, z, y);
  const strip = (from: number, until: number, l: (d: number) => P2, r: (d: number) => P2) => {
    const own = [from, ...run.filter((d) => d > from && d < until), until];
    return until - from < 1 ? '' : face(v, [...own.map((d) => on(d, ...l(d))), ...own.map((d) => on(d, ...r(d))).reverse()]);
  };
  // One bed, until there is room between them.
  const [f, u] = [clamp(POINT + 25, a, b), clamp(POINT + 32, a, b)];
  const mean = (d: number) => (old(d) + out(d)) / 2;
  pen.path(strip(a, b, (d) => [out(d) - 2.85, 0.01], (d) => [out(d) - 1.8, 0.4]) + strip(a, b, (d) => [old(d) + 1.8, 0.4], (d) => [old(d) + 2.85, 0.01]) + strip(f, b, (d) => [out(d) + 1.8, 0.4], (d) => [Math.min(out(d) + 2.85, mean(d)), 0.01]) + strip(f, b, (d) => [Math.max(old(d) - 2.85, mean(d)), 0.01], (d) => [old(d) - 1.8, 0.4]), 'side');
  pen.path(strip(a, f, (d) => [out(d) - 1.8, 0.4], (d) => [old(d) + 1.8, 0.4]) + strip(f, b, (d) => [out(d) - 1.8, 0.4], (d) => [out(d) + 1.8, 0.4]) + strip(f, b, (d) => [old(d) - 1.8, 0.4], (d) => [old(d) + 1.8, 0.4]), 'end');
  const edge = (from: number, z: (d: number) => number, y: number) => { const own = run.filter((d) => d >= from); return own.length > 1 ? trace(v, own.map((d) => on(d, z(d), y))) : ''; };
  pen.path(edge(a, (d) => out(d) - 1.8, 0.4) + edge(a, (d) => out(d) - 2.85, 0) + edge(a, (d) => old(d) + 1.8, 0.4) + edge(a, (d) => old(d) + 2.85, 0) + edge(f, (d) => out(d) + 1.8, 0.4) + edge(f, (d) => old(d) - 1.8, 0.4) + edge(u, (d) => out(d) + 2.85, 0) + edge(u, (d) => old(d) - 2.85, 0), 'thin');
  under();
  // Timbers: longer and longer ones, as long as both ways lie on them.
  let [slabs, rims, bars, far] = ['', '', '', ''];
  for (let k = Math.ceil(a / 0.62); k * 0.62 < b; k++) {
    const d = k * 0.62;
    const m = at(c, on(d, 0, 0.4));
    if (m < 1.2 || (m < 20 && k % (m > 9 ? 1 : m > 4 ? 2 : 6))) continue;
    const [z, y] = [out(d), old(d)];
    for (const [l, r] of y - z < 3 ? [[z - 1.35, y + 1.35]] : [[z - 1.35, z + 1.35], [y - 1.35, y + 1.35]]) {
      if (m > 20) {
        slabs += face(v, [on(d - 0.12, l, 0.47), on(d + 0.12, l, 0.47), on(d + 0.12, r, 0.47), on(d - 0.12, r, 0.47)]);
        rims += trace(v, [on(d + 0.12, l, 0.47), on(d + 0.12, r, 0.47)]) + (m > 40 ? trace(v, [on(d - 0.12, l, 0.47), on(d - 0.12, r, 0.47)]) : '');
      } else if (m > 4) bars += trace(v, [on(d, l, 0.47), on(d, r, 0.47)]); else far += trace(v, [on(d, l, 0.47), on(d, r, 0.47)]);
    }
  }
  pen.path(slabs, 'top');
  pen.path(rims, 'thin', 0.8);
  pen.path(bars, 'thin', 0.65);
  pen.path(far, 'thin', 0.35);
  // The rails. Two of them run through; the other two begin as the blades, and it is those that cross over.
  let [webs, heads, thins] = ['', '', ''];
  const bow = (d: number) => (1 - part(d, POINT, POINT + BLADE)) ** 1.4;
  const steel: [z: (d: number) => number, from: number, until: number][] = [
    [(d) => old(d) + GAUGE, a, b], [(d) => out(d) - GAUGE, a, b],
    [(d) => old(d) - GAUGE + GAP * set.blades * bow(d), Math.max(a, POINT + 0.2), b], [(d) => out(d) + GAUGE - GAP * (1 - set.blades) * bow(d), Math.max(a, POINT + 0.2), b],
  ];
  steel.forEach(([z, from, until], i) => {
    if (until - from < 2) return;
    const own = [from, ...(i > 1 ? [1, 2.4, 4, 6, 8].map((n) => POINT + n) : []), ...run.filter((d) => d > from + (i > 1 ? BLADE : 0) && d < until), until].filter((d) => d >= from);
    thins += trace(v, own.map((d) => on(d, z(d), RAIL)));
    const close = own.filter((d) => at(c, on(d, 0, RAIL)) > 24);
    if (close.length < 2) return;
    const wide = (d: number) => (i > 1 ? lerp(0.012, 0.036, part(d, POINT, POINT + BLADE)) : 0.036);
    for (const m of [-1, 1]) webs += face(v, [...close.map((d) => on(d, z(d) + m * wide(d), RAIL)), ...close.map((d) => on(d, z(d) + m * wide(d) * 1.9, RAIL - 0.15)).reverse()]);
    heads += face(v, [...close.map((d) => on(d, z(d) - wide(d), RAIL)), ...close.map((d) => on(d, z(d) + wide(d), RAIL)).reverse()]);
  });
  pen.path(webs, 'dark');
  // What holds the two blades apart, and moves them as one.
  if (at(c, on(POINT, 0, 0.5)) > 14) pen.path([0.5, 2.6, 4.8].map((n) => trace(v, [on(POINT + n, old(POINT + n) - GAUGE + GAP * set.blades * bow(POINT + n), 0.52), on(POINT + n, out(POINT + n) + GAUGE - GAP * (1 - set.blades) * bow(POINT + n), 0.52)])).join('') + trace(v, [on(POINT + 0.5, GAUGE - GAP * (1 - set.blades), 0.5), on(POINT + 0.5, 2.5, 0.5)]), 'line');
  pen.path(thins, 'line');
  pen.path(heads, 'lit');
  // The way that is set: the left rail before the train, red.
  const red = (z: (d: number) => number, from: number, until: number) => { const own = [from, ...run.filter((d) => d > from && d < until), until]; return until - from > 0.5 ? trace(v, own.map((d) => on(d, z(d), RAIL))) : ''; };
  pen.path(red(() => -GAUGE, a, Math.min(POINT, b)) + red((d) => old(d) - GAUGE + GAP * set.blades * bow(d), POINT, POINT + (b - POINT) * set.old) + red((d) => out(d) - GAUGE, POINT, POINT + (b - POINT) * set.fresh), 'trail');
};

/* ── The cabin ─────────────────────────────────────────────────────────── */

const [BRICK, FLOOR] = [3.5, 4.5];
const LEVER = 2.35;
/** How many of them there are in a window so wide, where they start and how far apart they are; and where ours is, from the middle. */
const row = (wide: number) => { const n = Math.max(4, Math.round((wide - 4) / 0.72)); const [first, step] = [-wide / 2 + 2.9, (wide - 4) / (n - 1)]; const mine = Math.floor(n * 0.55); return { n, first, step, mine, x: first + mine * step }; };
/** The row of them, and whoever pulls: as they are seen from the points, from a long way to one side. */
const levers = (s: Sheet) => (b: Brush) => {
  const { pen, v, w, opacity, k } = b;
  if (k < 4) return;
  const go = (pts: P3[]) => trace(v, pts.map(w.pt));
  const fill = (pts: P3[]) => face(v, pts.map(w.pt));
  const [x0, x1, y0, y1] = [-s.wide / 2, s.wide / 2, s.y - s.high / 2, s.y + s.high / 2];
  const { n, first, step, mine, x } = row(s.wide);
  const foot = y0 + 0.42;
  // The diagram over them: two ways, and the one that is set.
  const [d0, d1, e0, e1, e] = [x0 + s.wide * 0.34, x1 - s.wide * 0.1, y0 + s.high * 0.62, y0 + s.high * 0.88, -1];
  if (s.wide > 6) {
    pen.path(fill([[d0, e0, e], [d1, e0, e], [d1, e1, e], [d0, e1, e]]), 'side', opacity);
    pen.path(go([[d0, e0, e], [d1, e0, e], [d1, e1, e], [d0, e1, e], [d0, e0, e]]) + go([[lerp(d0, d1, 0.2), e1, e], [lerp(d0, d1, 0.2), y1, e]]) + go([[lerp(d0, d1, 0.8), e1, e], [lerp(d0, d1, 0.8), y1, e]]), 'detail', opacity);
    const [p, q, r] = [lerp(d1, d0, 0.08), lerp(d1, d0, 0.42), lerp(d1, d0, 0.92)];
    const [low, high] = [lerp(e0, e1, 0.32), lerp(e0, e1, 0.7)];
    const ways = [go([[p, low, e], [r, low, e]]), go([[p, low, e], [q, low, e], [lerp(q, r, 0.3), high, e], [r, high, e]])];
    pen.path(ways[set.blades > 0.5 ? 0 : 1], 'detail', opacity);
    pen.path(ways[set.blades > 0.5 ? 1 : 0], 'red', opacity);
  }
  // Him behind it, both hands on it.
  const lean = (pull: number) => lerp(0.42, -0.46, pull);
  const top = (px: number, pull: number, long = LEVER): P3 => [px, foot + Math.cos(lean(pull)) * long, -1.1 + Math.sin(lean(pull)) * long];
  const grip = top(x, set.lever);
  const back = -2.3 - set.lever * 0.35;
  const to = w.dir([0, 0, 1]);
  drawModel(pen, v, k < 13 ? PLAIN.get(WALKERS[1])! : WALKERS[1], { at: w.pt([x + 0.1, y0, back]), heading: Math.atan2(to[2], to[0]) / DEG, size: 1.1 });
  pen.path([-0.22, 0.22].map((m) => go([[x + 0.1 + m, y0 + 1.52, back + 0.1], [x + m * 0.8, lerp(y0 + 1.4, grip[1], 0.45) - 0.14, lerp(back + 0.1, grip[2], 0.55)], grip])).join(''), 'line', opacity);
  // The frame they stand in, and the levers.
  const [f0, f1] = [first - 0.5, x1 - 0.4];
  pen.path(fill([[f0, foot, -0.5], [f1, foot, -0.5], [f1, foot, -1.6], [f0, foot, -1.6]]), 'top', opacity);
  pen.path(fill([[f0, y0 + 0.02, -0.5], [f1, y0 + 0.02, -0.5], [f1, foot, -0.5], [f0, foot, -0.5]]), 'side', opacity);
  pen.path(go([[f0, y0 + 0.02, -0.5], [f0, foot, -0.5], [f1, foot, -0.5]]) + go([[f0, foot, -0.5], [f0, foot, -1.6]]), 'detail', opacity);
  let [rods, grips] = ['', ''];
  for (let i = 0; i < n; i++) if (i !== mine) { const px = first + i * step; rods += go([[px, foot, -1.1], top(px, 0)]); grips += go([top(px, 0, LEVER * 0.8), top(px, 0)]); }
  pen.path(rods, 'detail', opacity);
  pen.path(grips, 'line', opacity);
  pen.path(go([[x, foot, -1.1], grip]), k > 20 ? 'glow' : 'trail', opacity);
  // Bars of the window, before all of it.
  pen.path([-0.25, 0, 0.25].map((q) => go([[q * s.wide, y0, s.z], [q * s.wide, y1, s.z]])).join('') + go([[x0, y0 + s.high * 0.55, s.z], [x1, y0 + s.high * 0.55, s.z]]), 'detail', opacity * 0.8);
};
/** A window in one of its ends: three wide, with a bar across. */
const panes = (at: On, u0: number, u1: number, y0: number, y1: number) => [pane(at, u0, u1, y0, y1), ...[1, 2].map((i) => thin(at(lerp(u0, u1, i / 3), y0), at(lerp(u0, u1, i / 3), y1))), thin(at(u0, lerp(y0, y1, 0.62)), at(u1, lerp(y0, y1, 0.62)))];
/** Brick below, timber above, and a long window to see the whole of the line from. */
export const cabin = once((shape) => {
  const { wide, high } = fit(12.6, shape, 8);
  const [x0, x1] = [-wide / 2, wide / 2];
  const [b0, b1] = [x0 - 0.9, x1 + 0.9];
  const [y0, y1] = [FLOOR, FLOOR + high];
  const s: Sheet = { x: 0, y: (y0 + y1) / 2, z: 0.26, wide, high };
  const [eave, ridge] = [y1 + 0.55, y1 + 3.6];
  const n = Math.max(2, Math.round((b1 - b0) / 3.4));
  const arches = (at: On, half: number, side: number) => [
    ...lines(at, -half, half, 0, BRICK, 8),
    ...Array.from({ length: side ? 1 : n }, (_, i) => arched(at, side ? 0 : lerp(-half, half, (i + 0.5) / n), 0.75, 1.5, 2, 'glass')),
  ];
  const foot = row(wide).x;
  const eaves: P2[] = [[b0 - 1.3, -7.9], [b1 + 1.3, -7.9], [b1 + 1.3, 1.5], [b0 - 1.3, 1.5]];
  return {
    face: s,
    model: model(() => [
      ...box(b0, b1, 0, BRICK, -6.6, 0, { tone: 'side', walls: arches }),
      ...box(b0 - 0.22, b1 + 0.22, BRICK, FLOOR, -6.8, 0.24, { walls: (at, half) => uprights(at, -half, half, BRICK, FLOOR, Math.round(half * 2.4)) }),
      ...box(b0, b1, FLOOR, eave, -6.6, 0, { right: panes((u, y) => [b1, y, -3.3 - u], -2.6, 2.6, FLOOR + 1, y1 - 0.5), left: [...panes((u, y) => [b0, y, -3.3 + u], -2.9, 0.4, FLOOR + 1, y1 - 0.5), pane((u, y) => [b0, y, -3.3 + u], 1.05, 2.35, FLOOR + 0.05, FLOOR + 2.4), thin([b0, FLOOR + 1.3, -2.25], [b0, FLOOR + 1.3, -0.95])] }),
      ...box(x0, x1, y0, y1, 0, 0.26, { more: page(s, levers(s)) }),
      ...[[b0, x0], [x1, b1]].flatMap(([a, z]) => box(a, z, y0, eave, 0, 0.4)),
      ...box(b0, b1, y1, eave, 0, 0.42),
      ...box(b0 - 1.4, b1 + 1.4, eave, eave + 0.24, -8, 1.6),
      ...prism(eaves, eave + 0.24, ridge, { to: [[b0 + 2.6, -3.5], [b1 - 2.6, -3.5], [b1 - 2.6, -2.9], [b0 + 2.6, -2.9]] }),
      ...wire(b0 - 1.3, b1 + 1.3, eave + 0.3, ridge, -2.9, 1.5, [['thin', [0.2, 0.4, 0.6, 0.8].map((q): P3[] => [[lerp(b0 - 1.3, b0 + 2.6, q), lerp(eave + 0.24, ridge, q), lerp(1.5, -2.9, q)], [lerp(b1 + 1.3, b1 - 2.6, q), lerp(eave + 0.24, ridge, q), lerp(1.5, -2.9, q)]])]], 6),
      ...[b0 + 2.6, b1 - 2.6].flatMap((x) => turned(x, -3.2, [[0.12, ridge], [0.12, ridge + 0.5], [0.3, ridge + 0.7], [0.04, ridge + 1.3]], { n: 6, rings: [2] })),
      // Its name, on the boards.
      ...box(b1 - 6, b1 - 0.6, BRICK + 0.08, FLOOR - 0.06, 0.24, 0.34, { more: (b) => say(b, 'WEST CABIN', [b1 - 3.3, (BRICK + FLOOR) / 2, 0.35], 0.6) }),
      // The stairs, at the end you come to first.
      ...box(b0 - 1.7, b0, FLOOR - 0.22, FLOOR, -2.3, -0.7),
      ...[-2.3, -0.7].flatMap((z) => wire(b0 - 7, b0, 0, FLOOR + 1.1, z - 0.02, z + 0.02, [['line', [[[b0 - 1.7, FLOOR - 0.1, z], [b0 - 6.6, 0, z]]]], ['detail', [[[b0, FLOOR + 1, z], [b0 - 1.7, FLOOR + 1, z], [b0 - 6.6, 1.05, z], [b0 - 6.6, 0, z]], [[b0 - 1.7, FLOOR, z], [b0 - 1.7, FLOOR + 1, z]], [[b0 - 4.1, 2.2, z], [b0 - 4.1, 3.2, z]]]]], 5)),
      ...wire(b0 - 6.6, b0 - 1.7, 0, FLOOR, -2.3, -0.7, [['thin', Array.from({ length: 14 }, (_, i): P3[] => { const q = (i + 1) / 15; return [[lerp(b0 - 1.7, b0 - 6.6, q), lerp(FLOOR - 0.1, 0, q), -2.3], [lerp(b0 - 1.7, b0 - 6.6, q), lerp(FLOOR - 0.1, 0, q), -0.7]]; })]], 9),
      // Down its front, the rod.
      ...wire(foot - 0.1, foot + 0.1, 0, FLOOR, 0.26, 0.4, [['detail', [[[foot - 0.07, 0.3, 0.3], [foot - 0.07, FLOOR - 0.1, 0.3]]]]], 6),
    ], b1 - b0 + 9, ridge + 1.3, true),
  };
});

/* ── What the lever is joined to ───────────────────────────────────────── */

const HOUSE = 113;
export const CABIN: Stand = { what: cabin, s: HOUSE, z: 20, turn: 180 };
/** From under the red lever out to the line, and along it to the blades: on rollers, beside a few that go elsewhere. */
const rods = (c: Ctx) => {
  const { pen, v } = c;
  const from = HOUSE - row(cabin(c.shape).face.wide).x;
  const path = (off: number): P3[] => [BASE.side(from + off, 19.6, 0.3), BASE.side(from + off, 3.1 + off, 0.3), ...[0.25, 0.5, 0.75, 1].map((q) => BASE.side(lerp(from + off, POINT + 0.5, q), 3.1 + off, 0.3)), BASE.side(POINT + 0.5, 2.5, 0.5)];
  if (at(c, BASE.side(POINT - 10, 3)) < 5) return;
  pen.path([0.3, 0.6].map((off) => trace(v, [...path(off).slice(0, 6), BASE.side(c.s + 200, 3.1 + off, 0.3)])).join(''), 'thin');
  pen.path(Array.from({ length: 11 }, (_, i) => lerp(from, POINT, (i + 0.5) / 11)).map((d) => trace(v, [BASE.side(d, 2.9, 0.2), BASE.side(d, 3.9, 0.2)])).join('') + Array.from({ length: 7 }, (_, i) => lerp(4.4, 18.6, i / 6)).map((z) => trace(v, [BASE.side(from - 0.2, z, 0.2), BASE.side(from + 0.8, z, 0.2)])).join(''), 'thin');
  const all = path(0);
  pen.path(trace(v, all), 'detail');
  // As far as the pull has got.
  const long = all.slice(1).map((p, i) => Math.hypot(p[0] - all[i][0], p[1] - all[i][1], p[2] - all[i][2]));
  let left = set.rod * long.reduce((a, n) => a + n, 0);
  const red: P3[] = [all[0]];
  long.forEach((n, i) => { if (left <= 0) return; const q = Math.min(1, left / n); red.push([0, 1, 2].map((j) => lerp(all[i][j], all[i + 1][j], q)) as P3); left -= n; });
  if (red.length > 1) pen.path(trace(v, red), 'trail');
};

/** Two boards at the fork: what it said, which is struck out as the blades leave it, and what it says, which is written as they arrive. */
const sign = (word: string, wide: number, gone: boolean) => model(() => [
  ...[-wide * 0.34, wide * 0.34].flatMap((x) => box(x - 0.09, x + 0.09, 0, 1, -0.08, 0.08)),
  ...box(-wide / 2, wide / 2, 1, 3.3, -0.08, 0.08, { more: (b) => {
    const { pen, v, w, k, eye, opacity } = b;
    if (eye[2] < 0.1 || k < 7) return;
    say(b, 'import AOS from', [-wide / 2 + 0.36, 2.78, 0.1], 0.46, 'mono', { anchor: 'start' });
    const all = `'${word}'`;
    const told = gone ? all : all.slice(0, Math.round(set.told * all.length));
    if (told) say(b, told, [-wide / 2 + 0.36, 1.84, 0.1], 0.68, 'word', { anchor: 'start' });
    const x = -wide / 2 + 0.2;
    if (gone && set.cut > 0) pen.path(trace(v, [w.pt([x, 1.96, 0.1]), w.pt([lerp(x, x + 1.68, set.cut), lerp(1.96, 2.16, set.cut), 0.1])]), 'glow', opacity);
  } }),
], wide, 3.3, true);
const [BEFORE, AFTER] = [sign('aos', 4.6, true), sign('svg-scroll-draw/aos', 6.8, false)];

/** The wire from the last mast before them to the first one after: over the way the train goes. */
const MASTS = 128;
const span = (c: Ctx): Item => {
  const at = (q: number, y: number) => LINE.side(MASTS + 72 * q, 0, RAIL + WIRE + y);
  // From lower down it would go right through the words.
  const there = part(c.q, 0.5, 0.58);
  return { depth: c.v.turn(at(1, 0))[2] - 1, p: at(0.5, 0.6), draw: () => {
    if (!there) return;
    const along = Array.from({ length: 19 }, (_, i) => i / 18);
    c.pen.path(trace(c.v, along.map((q) => at(q, 0))), 'thin', 0.8 * there);
    c.pen.path(trace(c.v, along.map((q) => at(q, lerp(1.3, 0.28, 4 * q * (1 - q))))), 'thin', 0.45 * there);
  } };
};

/* ── The rain ──────────────────────────────────────────────────────────── */

/** On the way down before all of it: long strokes near by, short ones further off. */
const rain = ({ pen, w, h, t }: Ctx, much: number) => {
  if (much <= 0.01) return;
  const n = Math.round((Math.min(w * h, 1.6e6) / 15000) * (1 - pen.lite * 0.3));
  let [near, far] = ['', ''];
  for (let i = 0; i < n; i++) {
    const close = i % 3 === 0;
    const long = (close ? 46 : 22) * (0.7 + hash(i * 5) * 0.6);
    const x = hash(i * 1.7) * (w + 160) - 40;
    const y = ((hash(i * 3.3) + t * ((close ? 2.3 : 1.5) + hash(i * 7) * 0.5)) % 1) * (h + 120) - 60;
    const d = `M${x.toFixed(1)} ${y.toFixed(1)}L${(x - long * 0.16).toFixed(1)} ${(y + long).toFixed(1)}`;
    if (close) near += d; else far += d;
  }
  pen.path(far, 'thin', much * 0.5);
  pen.path(near, 'thin', much * 0.85);
};
/** Where it stands: how far along, how far off, how large. */
const POOLS: [s: number, z: number, r: number][] = [[104, 9.4, 2.4], [121, 12, 2.8], [132, 8, 1.7], [152, 14, 3], [128, -7.4, 2], [96, -9, 2.6], [172, 2, 1.6], [70, -8, 2.4], [60, 9, 2.8], [84, 12, 2.2], [146, -13, 1.6]];
const pools = (c: Ctx) => {
  const { pen, v, t } = c;
  let [water, rims, rings] = ['', '', ''];
  POOLS.forEach(([s, z, r], i) => {
    const k = at(c, BASE.side(s, z));
    if (k < 4) return;
    const round = (m: number, dx = 0, dz = 0, rough = 0.13) => Array.from({ length: k > 14 && m > 1 ? 26 : 14 }, (_, j, { length } = { length: k > 14 && m > 1 ? 26 : 14 }): P3 => { const a = (j / length) * Math.PI * 2; const q = m * (1 + rough * Math.sin(a * 2 + i) + rough * 0.6 * Math.sin(a * 3 + i * 2)); return BASE.side(s + dx + Math.cos(a) * q * 1.5, z + dz + Math.sin(a) * q, 0.02); });
    const edge = round(r);
    water += face(v, edge);
    rims += trace(v, edge, true);
    if (k > 9) for (let n = 0; n < 3; n++) { const q = (t * 0.9 + hash(i * 3 + n)) % 1; const no = Math.floor(t * 0.9 + hash(i * 3 + n)); rings += trace(v, round(0.12 + q * 0.55, (hash(no + n * 7) - 0.5) * r * 1.6, (hash(no * 3 + n) - 0.5) * r, 0), true); }
  });
  pen.path(water, 'glass');
  pen.path(rims, 'thin');
  pen.path(rings, 'thin', 0.8);
};
/** Rice, on the other side of the line: under water, in rows, with a bank round each. */
const [PLOT, DEEP] = [23, 13];
const rice = (c: Ctx) => {
  const { pen, v } = c;
  let [water, rims, rows] = ['', '', ''];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
    const [s0, z0] = [76 + i * PLOT + (j % 2) * 7, -17.5 - j * DEEP];
    const [s1, z1] = [s0 + PLOT - 1.4 - hash(i + j * 9) * 3, z0 - DEEP + 1.2];
    const m = at(c, BASE.side((s0 + s1) / 2, (z0 + z1) / 2));
    if (m < 3) continue;
    const plot = [BASE.side(s0, z0), BASE.side(s1, z0), BASE.side(s1, z1), BASE.side(s0, z1)];
    water += face(v, plot);
    rims += trace(v, plot, true);
    if (m > 7) for (let n = 1; n < 7; n++) { const z = lerp(z0, z1, n / 7); rows += trace(v, [BASE.side(s0 + 0.9, z), BASE.side(s1 - 0.9, z)]); }
  }
  pen.path(water, 'glass');
  pen.path(rims, 'thin', 0.9);
  pen.path(rows, 'leaf-in', 0.7);
};
/** Black, with eight ribs, over whoever holds it. */
const UMBRELLA = model(() => [
  ...wire(-0.02, 0.02, 1.1, 2.2, -0.02, 0.02, [['detail', [[[0.16, 1.15, 0.12], [0.16, 2.14, 0.12]]]]], 9),
  ...turned(0.16, 0.12, [[0.66, 1.9], [0.48, 2.08], [0.2, 2.18], [0.02, 2.22]], { n: 8, rings: [0], tone: 'glass' }),
], 1.4, 2.25, true);
const FOLK: [s: number, z: number, way: number, who: number][] = [[123, 9.6, 1, 0], [119, 6, -1, 2], [103, 13, 1, 1], [97, 9.4, -1, 2], [128, 21, -1, 1], [88, 8.4, 1, 0], [128, -30, 1, 2], [172, -43, -1, 0], [146, -17, 1, 1]];
const folk = (c: Ctx): Item[] => FOLK.flatMap(([s, z, way, who], i): Item[] => {
  // Some way, and back again.
  const swing = 5 * Math.sin(c.t * 0.12 + i * 1.7);
  const to = Math.cos(c.t * 0.12 + i * 1.7) * way > 0 ? 0 : 180;
  const p = BASE.side(s + swing * way, z);
  if (small(c, p, 4)) return [];
  const pose: Pose = { at: p, heading: BASE.at(s).h + to };
  const m: Model = WALKERS[who];
  return [{ depth: c.v.turn(p)[2], p, draw: () => { drawModel(c.pen, c.v, (small(c, p, 13) && PLAIN.get(m)) || m, pose); drawModel(c.pen, c.v, UMBRELLA, pose); } }];
});

/* ── The scene ─────────────────────────────────────────────────────────── */

const PANEL_2: Stand = { ...PANEL, s: 4, z: 45, turn: 152 };
const HEAD = BASE.at(POINT).h;
const pin = (s: number, y: number, z: number): P3 => BASE.side(s, z, y);

export const POINTS: Scene = {
  id: 'charge', lane: () => 0, run: [[0, 10], [0.3, 86], [0.5, 126], [1, 240]],
  road: LINE, late: 0.26,
  stops: [[0.5, 'The points', POINT], [1, 'The other way', 240]],
  keys: [
    { q: 0.14, at: [10, 2, 0], yaw: 234, pitch: 10, dist: 58, size: 28, cx: 0.52, cy: 0.62, fit: 36 },
    { q: 0.29, pin: pin(POINT - 7, 2, 6), yaw: HEAD + 244, fixed: true, pitch: 11, dist: 58, size: 33, cx: 0.48, cy: 0.66, fit: 40 },
    { q: 0.41, pin: pin(POINT + 3, 0.6, 0), yaw: HEAD + 254, fixed: true, pitch: 13, dist: 46, size: 60, cx: 0.5, cy: 0.64, fit: 20 },
    { q: 0.55, pin: pin(POINT + 14, 1.6, -1), yaw: HEAD + 250, fixed: true, pitch: 20, dist: 58, size: 36, cx: 0.5, cy: 0.6, fit: 26 },
    { q: 0.69, pin: pin(POINT + 22, 2, -4), yaw: HEAD + 234, fixed: true, pitch: 33, dist: 96, size: 17, cx: 0.5, cy: 0.56 },
    { q: 0.83, pin: pin(HOUSE + 2, 4, 14), yaw: HEAD + 199, fixed: true, pitch: 17, dist: 44, size: 24, cx: 0.5, cy: 0.58 },
  ],
  from: (r) => surfaceOf(LINE, PANEL_2, r.shape),
  to: (r) => surfaceOf(LINE, CABIN, r.shape),
  draw: (c) => {
    const { q } = c;
    set.lever = soft(part(q, 0.25, 0.33));
    set.rod = part(q, 0.31, 0.37);
    set.old = 1 - soft(part(q, 0.33, 0.37));
    set.blades = soft(part(q, 0.365, 0.42));
    set.cut = part(q, 0.37, 0.42);
    set.fresh = soft(part(q, 0.42, 0.48));
    set.told = part(q, 0.42, 0.485);
    country(c, { seed: 27, clouds: 1.6, ridges: 0.8 });
    rice(c);
    pools(c);
    way(c, () => shade(c));
    rods(c);
    paint(c, [
      stand(c, PANEL_2, 'from'), stand(c, CABIN, 'to'), ...folk(c),
      thing(c, BEFORE, POINT + 4, 8, 250), thing(c, AFTER, POINT + 7, -7.9, 248),
      ...overhead(c, { side: 1, every: 72, start: MASTS, until: MASTS }), ...overhead(c, { side: 1, every: 72, start: MASTS, from: MASTS + 72 }), span(c),
      ...plants({ ...c, road: BASE }, [{ kinds: ['round', 'banyan', 'round', 'palm'], every: 9, z: 36, wide: 10, tall: [10, 14], seed: 27, clear: [[-300, 24], [106, 900]] }, { kinds: ['banyan', 'round'], every: 9, z: 28, wide: 5, tall: [12, 15], seed: 28, clear: [[-300, 24], [64, 900]] }, { kinds: ['round', 'palm', 'banyan'], every: 17, z: 40, wide: 14, tall: [7, 11], seed: 27, clear: [[-40, 130]] }, { kinds: ['round', 'palm', 'round'], every: 19, z: -52, wide: 18, tall: [7, 11], seed: 37, clear: [[60, 260]] }, { kinds: ['grass', 'bush', 'grass'], every: 4, z: 5.6, wide: 2.4, tall: [0.4, 1], seed: 47, clear: [[96, 160]] }, { kinds: ['grass', 'grass', 'bush'], every: 4, z: -5, wide: 2, tall: [0.4, 0.9], seed: 57, clear: [[112, 300]] }]),
    ]);
    rain(c, soft(part(q, 0.06, 0.2)) * (1 - part(q, 0.86, 0.94)));
  },
};
