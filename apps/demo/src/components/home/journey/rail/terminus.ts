/* ── 9. The night: the whole line at once, over the viaduct, under the open sky, and home ─ */

import { fit, once, page } from '../aloft';
import { arched, box, floors, hash, pane, quad, thin, turned, uprights, type Dab, type On } from '../built';
import { type Ctx, type Scene } from '../film';
import { drawEarth, type Item, makeRoad, type Road } from '../land';
import { handover } from '../link';
import { card } from '../posters';
import type { Plant } from '../plants';
import { country, PLAIN, plants, small, stand, type Stand, surfaceOf, thing, VERGE } from '../props';
import { drawStars } from '../sky';
import { drawModel, model, placed, steps, type Model, type Pose, type Solid } from '../solid';
import { drawFall } from '../star';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { WALKERS } from '../street';
import { asMap, chart, CITY, mapped } from './chart';
import { FLAPS, KIOSK, SLOW, TROLLEY } from './concourse';
import { between, shade } from './haul';
import { NOSE, RAIL } from './seat';
import { BENCH, BUFFERS, DECK, LIP, signals, waiting } from './station';
import { ahead, drawBed, drawRails, GAUGE, nearest, overhead, portal } from './track';
import { drawCoach, rake } from './train';

/* ── The line ──────────────────────────────────────────────────────────── */

/** Which way the open sky is, on the compass: the page's star hangs before the same stars whatever brought you. */
const SKYWARD = 285.3;
/** Where the train is as the sky is pinned, and as it is let go; where the hall starts, where its last wall is, and where the train stops. */
const [OPEN, OVER, HALL, WALL, STOPS] = [520, 840, 1236, 1436, 1390];
/** The same road, set out another way on the compass. */
const facing = (road: Road, turn: number): Road => {
  const [c, n] = [Math.cos(turn * DEG), Math.sin(turn * DEG)];
  const to = ([x, y, z]: P3): P3 => [x * c - z * n, y, x * n + z * c];
  return { length: road.length, at: (s) => { const { p, h } = road.at(s); return { p: to(p), h: h + turn }; }, side: (s, z, y) => to(road.side(s, z, y)) };
};
const bend = (s: number, a: number, b: number) => soft(part(s, a, a + 40)) * (1 - soft(part(s, b - 40, b)));
/** It counts from the water: all that is before that is on the map. */
const LAID = mapped(makeRoad(1480, (s) => -(0.03 * bend(s, 40, 520) + 0.042 * bend(s, 500, 880) + 0.3 * bend(s, 880, 1180))));
const ROAD = facing(LAID, SKYWARD + 60 - LAID.at(OPEN).h);
const MAP = chart(ROAD);

/* ── The water ─────────────────────────────────────────────────────────── */

/** How far under the line it is; and its shore, all round the middle of the viaduct: narrow where that crosses it. */
const DOWN = -17;
const MIDDLE = 275;
/** Round it, in degrees; no more than the width of the viaduct from one to the next where that comes down on it. */
const ROUND_IT = [0, 180].flatMap((a) => [a + 1.1, ...steps(a + 5, a + 175, 44), a + 178.9]);
const [WET, MID, RIM, LAND, ...DEEPER]: P3[][] = (() => {
  const { p, h } = ROAD.at(MIDDLE);
  const at = (grow: number, y: number) => ROUND_IT.map((d): P3 => {
    const wide = Math.abs(Math.sin(d * DEG));
    // In and out: a bay here, a point there.
    const r = lerp(205, 470, soft(part(wide, 0.1, 0.85))) + (13 * Math.sin(d * DEG * 9 + 1) + 9 * Math.sin(d * DEG * 16 + 2.4) + 5 * Math.sin(d * DEG * 27)) * part(wide, 0.15, 0.5) + grow;
    return [p[0] + r * Math.cos((d + h) * DEG), y, p[2] + r * Math.sin((d + h) * DEG)];
  });
  return [at(0, DOWN), at(13, DOWN * 0.42), at(24, 0), at(90, 0), ...[0, -9, -21, -37, -58].map((grow) => at(grow, DOWN))];
})();
/** Whether you see a stretch of its shore from the water's side of it. */
const within = (eye: P3, i: number) => { const [a, b] = [RIM[i], RIM[(i + 1) % RIM.length]]; return (b[0] - a[0]) * (eye[2] - a[2]) - (b[2] - a[2]) * (eye[0] - a[0]) > 0; };
/** A flat glint on the water, `long` metres to either side: always across the way you look. */
const glint = (c: Ctx, p: P3, long: number, thick = 1.1) => {
  const q = c.v.turn(p);
  if (q[2] > c.v.near - 2) return '';
  const [x, y, k] = c.v.flat(q);
  const l = long * k;
  if (x + l < 0 || x - l > c.w || y > c.h + 4 || l < 1) return '';
  const t = Math.min(thick, 0.4 + k * 0.1);
  return `M${(x - l).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${(y - t).toFixed(1)} ${(x + l).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${(y + t).toFixed(1)} ${(x - l).toFixed(1)} ${y.toFixed(1)}Z`;
};
/** The sun, going down behind the hills over there: which way that is, how wide it is, and how high it still stands. */
const [WEST, ROUND] = [ROAD.at(250).h - 78, 4.3];
const height = (q: number) => lerp(8.8, -2.6, part(q, 0.5, 0.92) ** 1.25);
/** When there is nothing left of it. */
const DUSK = 0.9;
const sun = (c: Ctx) => {
  const { pen, v, q } = c;
  if (q > DUSK) return;
  const e = height(q);
  const [a, far] = [WEST * DEG, 3000];
  const o = v.turn([v.eye[0] + far * Math.cos(a), v.eye[1] + far * Math.tan(e * DEG), v.eye[2] + far * Math.sin(a)]);
  if (o[2] > v.near) return;
  const [x, y, k] = v.flat(o);
  const r = far * k * Math.tan(ROUND * DEG);
  const f = (n: number) => n.toFixed(1);
  pen.path(`M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`, 'red-fill', part(q, 0.02, 0.1));
};
/** Its banks as far as you see them from over the water: those beyond the line, or those on your side of it. */
const banks = (c: Ctx, side: number, here: boolean) => {
  const { pen, v } = c;
  const dim = 1 - asMap(v);
  let [bank, edge, brow, fold] = ['', '', '', ''];
  RIM.forEach((_, i) => {
    const j = (i + 1) % RIM.length;
    const mid = (ROUND_IT[i] + (j ? ROUND_IT[j] : 361.1)) / 2;
    if ((Math.sin(mid * DEG) * side > 0.03) !== here || !within(v.eye, i)) return;
    bank += face(v, [RIM[i], RIM[j], WET[j], WET[i]]);
    edge += trace(v, [WET[i], WET[j]]);
    brow += trace(v, [RIM[i], RIM[j]]);
    fold += trace(v, [MID[i], MID[j]]);
  });
  pen.path(bank, 'field');
  if (dim <= 0) return;
  pen.path(brow + fold, 'thin', 0.55 * dim);
  pen.path(edge, 'detail', 0.6 * dim);
};
/** The water, and the sun on it, broken. */
const lake = (c: Ctx, side: number) => {
  const { pen, v, q, t } = c;
  const { eye } = v;
  pen.path(face(v, WET), 'glass');
  banks(c, side, false);
  // From above, as a map has it: the shore, and lines after it, further and further out.
  const flat = asMap(v);
  if (flat > 0) DEEPER.forEach((p, i) => pen.path(trace(v, p, true), i ? 'thin' : 'detail', flat * (0.8 - i * 0.15)));
  if (q < 0.5 || q > DUSK || flat >= 1) return;
  // As broad as the sun is over there, and broken into bars that never keep still.
  const [low, a] = [clamp((height(q) + ROUND) / 6), WEST * DEG];
  let red = '';
  for (let i = 0; i < 52; i++) {
    const d = 30 * 1.062 ** i;
    if (d > 560) break;
    const wide = d * Math.tan(ROUND * DEG) * lerp(0.2, 1, hash(i * 7.1)) * lerp(0.3, 1, low);
    const off = (hash(i * 3.3) - 0.5) * wide * 0.7 + Math.sin(t * 0.9 + i * 1.9) * d * 0.006;
    red += glint(c, [eye[0] + d * Math.cos(a) - off * Math.sin(a), DOWN, eye[2] + d * Math.sin(a) + off * Math.cos(a)], wide, 2.4);
  }
  pen.path(red, 'red-fill', 0.9 * (1 - flat) * (1 - part(q, 0.79, DUSK)));
};
/** The land on your side of it, which hides the water right behind it. */
const near = (c: Ctx) => {
  const { pen, v } = c;
  if (v.eye[1] < 0.4) return;
  let [ground, brow] = ['', ''];
  for (let i = 0; i < RIM.length; i++) {
    const j = (i + 1) % RIM.length;
    if (within(v.eye, i)) continue;
    ground += face(v, [RIM[i], RIM[j], LAND[j], LAND[i]]);
    brow += trace(v, [RIM[i], RIM[j]]);
  }
  pen.path(ground, 'earth');
  pen.path(brow, 'thin', 0.55 * (1 - asMap(v)));
};
/** Somebody on the way home, standing at the stern with a pole, a lantern at the bow: and all of it once more in the water. */
const boat = (c: Ctx) => {
  const { pen, v, q, t } = c;
  if (q < 0.5 || q > 0.92) return;
  const pose = { at: ROAD.side(244 - 26 * part(q, 0.5, 0.92), 42, DOWN + 0.05 * Math.sin(t * 1.2)), heading: ROAD.at(240).h + 187 };
  const w = placed(pose);
  const o = v.turn(pose.at);
  if (o[2] > v.near - 6) return;
  const [ox, , k] = v.flat(o);
  if (ox < -8 * k || ox > c.w + 8 * k) return;
  const side = w.inside(v.eye)[2] > 0 ? 1 : -1;
  const xs = steps(-3.9, 3.9, 14);
  const sheer = (x: number) => 0.42 + 0.86 * Math.abs(x / 3.9) ** 2.6;
  const half = (x: number) => 0.74 * (1 - Math.abs(x / 3.9) ** 2.4);
  const at = (x: number, y: number, z: number, under = false): P3 => { const p = w.pt([x, y, z]); return under ? [p[0], 2 * DOWN - p[1], p[2]] : p; };
  const hull = (under: boolean) => face(v, [...xs.map((x) => at(x, sheer(x), half(x) * side, under)), at(3, 0, 0.4 * side, under), at(-3, 0, 0.4 * side, under)]);
  pen.path(hull(true), 'end', 0.9);
  let streak = '';
  for (let i = 0; i < 9; i++) streak += glint(c, at(3.3 + Math.sin(t * 1.4 + i * 2) * 0.12, 1.5 + i * 0.62, 0, true), 0.42 - i * 0.03, 2);
  pen.path(streak, 'red-fill', 0.7);
  pen.path(face(v, [...xs.map((x) => at(x, sheer(x), half(x))), ...[...xs].reverse().map((x) => at(x, sheer(x), -half(x)))]), 'dark');
  pen.path(trace(v, xs.map((x) => at(x, sheer(x), -half(x) * side))) + [-1.6, 0.2, 2].map((x) => trace(v, [at(x, 0.4, -half(x)), at(x, 0.4, half(x))])).join(''), 'detail');
  drawModel(pen, v, (k < 30 && PLAIN.get(WALKERS[1])) || WALKERS[1], { at: at(-2.5, 0.4, 0), heading: pose.heading });
  pen.path(hull(false), 'side-line');
  pen.path(trace(v, [at(-3.1, 4.4, 0.5 * side), at(-2.2, 1.5, 0.34 * side), at(-1.2, -0.4, 0.7 * side)]) + trace(v, [at(3.3, 1.1, 0), at(3.3, 2, 0)]), 'line');
  const [lx, ly] = v.flat(v.turn(at(3.3, 2.1, 0)));
  const r = Math.max(1.4, 0.15 * k);
  pen.path(`M${(lx - r).toFixed(1)} ${ly.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`, 'red-fill');
};

/* ── Over there ────────────────────────────────────────────────────────── */

/** A temple by the water: steps down into it, a tower, a hall that is lit, and a flag. */
const SHRINE = model(() => {
  const spire = (x: number, r: number, y: number, h: number) => turned(x, 0, ([[1, 0], [1, 0.16], [0.95, 0.3], [0.8, 0.52], [0.56, 0.74], [0.3, 0.88], [0.4, 0.9], [0.4, 0.935], [0.12, 0.95], [0.02, 1]] as P2[]).map(([a, b]): P2 => [a * r, y + b * h]), { n: 8, rings: [1, 6, 7], flat: true });
  return [
    ...steps(0, 5, 5).flatMap((i) => box(-24 - i, 22 + i, DOWN, -i * 2.8, 9 + i * 3.4, 12.4 + i * 3.4, { tone: i % 2 ? 'side' : 'end' })),
    ...box(-22, 20, 0, 1.6, -9, 9),
    ...spire(-6, 5.4, 1.6, 27), ...spire(-15.5, 2.6, 1.6, 13), ...spire(16, 2.4, 1.6, 12),
    ...box(0, 12, 1.6, 7.4, -5, 5, { front: [-0, 1, 2].map((i) => arched((u, y) => [u, y, 5], 2.2 + i * 3.8, 1.8, 2.4, 4.4, 'lit', 1.3)) }),
    ...box(-0.6, 12.6, 7.4, 8.2, -5.6, 5.6),
    ...turned(6, 0, [[3.6, 8.2], [3.7, 9.4], [2.6, 11.4], [0.6, 12.4], [0.1, 14]], { n: 8, rings: [0, 1] }),
    ...box(-6.1, -5.9, 28.6, 33, -0.1, 0.1, { ghost: true, more: ({ pen, v, w, opacity }) => { pen.path(trace(v, [w.pt([-6, 28.6, 0]), w.pt([-6, 33.4, 0])]), 'detail', opacity); pen.path(face(v, [w.pt([-6, 33.4, 0]), w.pt([-6, 31.2, 0]), w.pt([-1.8, 32.1, 0])]), 'red-fill', opacity); } }),
  ];
}, 60, 34, true);
const [HOLY, TOWARDS]: [P3, number] = (() => {
  // Where the sun goes down behind it for whoever is at the start of the water.
  const from = ROAD.side(66, 104);
  const a = WEST * DEG;
  const at: P3 = [from[0] + 588 * Math.cos(a), 0, from[2] + 588 * Math.sin(a)];
  return [at, Math.atan2(from[0] - at[0], -(from[2] - at[2])) / DEG];
})();

/* ── The viaduct ───────────────────────────────────────────────────────── */

/** Where it starts, from pier to pier, how many of those, half its width; the top of an arch, where it springs from, and half a pier. */
const [FIRST, BAY, BAYS, HALF] = [67, 16, 26, 3.9];
const [CROWN, SPRING, PIER] = [-2.4, -8.9, 1.5];
const LAST_PIER = FIRST + BAYS * BAY;
const PARAPET = 0.98;
/** Its parapet goes on over the banks for a bit, and its wall goes down into them. */
const [HEAD, FOOT] = [FIRST - 21, LAST_PIER + 21];
/** Each opening, along the line and up. */
const OPENINGS = Array.from({ length: BAYS }, (_, i): P2[] => {
  const [a, b] = [FIRST + i * BAY + PIER, FIRST + (i + 1) * BAY - PIER];
  const [m, r] = [(a + b) / 2, (b - a) / 2];
  return [[a + 0.5, DOWN], [a, SPRING], ...steps(180, 0, 12).slice(1, 12).map((d): P2 => [m + r * Math.cos(d * DEG), SPRING + (CROWN - SPRING) * Math.sin(d * DEG)]), [b, SPRING], [b - 0.5, DOWN]];
});
/** From which bay to which there is anything of it on the screen. */
const inSight = (c: Ctx): [number, number] => {
  const { v, w, road } = c;
  let [a, b] = [BAYS, -1];
  for (let i = 0; i < BAYS; i++) {
    const p = v.turn(road.side(FIRST + (i + 0.5) * BAY, 0, SPRING));
    if (p[2] > v.near - 1) continue;
    const [x, , k] = v.flat(p);
    if (x < -BAY * k || x > w + BAY * k) continue;
    a = Math.min(a, i); b = Math.max(b, i);
  }
  return [a, b];
};
const ALONG = steps(HEAD, FOOT, Math.round((FOOT - HEAD) / 8));
/** One side of it, `z` metres off the middle; or the same in the water. */
const wall = (c: Ctx, z: number, [a, b]: [number, number], how: 'near' | 'far' | 'under') => {
  const { pen, v, road } = c;
  if (b < a) return;
  const under = how === 'under';
  const p = (s: number, y: number) => road.side(s, z, under ? 2 * DOWN - y : y);
  const [from, to] = [a ? FIRST + a * BAY : HEAD, b < BAYS - 1 ? FIRST + (b + 1) * BAY : FOOT];
  const along = [from, ...ALONG.filter((s) => s > from + 1 && s < to - 1), to];
  let [shape, arcs, stones, bands] = [face(v, [...along.map((s) => p(s, PARAPET)), p(to, b < BAYS - 1 ? DOWN : 0), p(Math.min(to, LAST_PIER), DOWN), p(Math.max(from, FIRST), DOWN), p(from, a ? DOWN : 0)]), '', '', ''];
  const k = v.flat(v.turn(p(clamp(nearest(road, v.eye, c.s), from, to), SPRING)))[2];
  for (let i = a; i <= b; i++) {
    const pts = OPENINGS[i].map(([s, y]) => p(s, y));
    shape += face(v, [...pts].reverse());
    arcs += trace(v, pts);
    if (how !== 'near' || k < 3.4) continue;
    const m = FIRST + (i + 0.5) * BAY;
    const r = BAY / 2 - PIER;
    stones += steps(9, 171, 12).map((d) => trace(v, [1.02, 1.15].map((o) => p(m + r * o * Math.cos(d * DEG), SPRING + (CROWN - SPRING) * o * Math.sin(d * DEG))))).join('');
    bands += trace(v, [p(m + r, SPRING), p(m + r + 2 * PIER, SPRING)]) + trace(v, [p(m + r, SPRING - 0.5), p(m + r + 2 * PIER, SPRING - 0.5)]) + trace(v, [p(m + r - 0.5, DOWN + 1.1), p(m + r + 2 * PIER + 0.5, DOWN + 1.1)]);
  }
  if (under) {
    pen.path(shape, 'end', 0.75);
    pen.path(arcs, 'thin', 0.6);
    return;
  }
  // From the far one you see the insides of the arches.
  pen.path(shape, how === 'near' ? 'hole' : 'end');
  pen.path(arcs, how === 'near' ? 'line' : 'thin');
  if (how === 'far') return;
  pen.path(stones + bands, 'thin', 0.8);
  pen.path(trace(v, along.map((s) => p(s, -0.6))) + trace(v, along.map((s) => p(s, -1))), 'thin');
};
/** Its deck; and the parapet, which hides the train's wheels. */
const deck = (c: Ctx) => {
  const { pen, v, road } = c;
  if (v.eye[1] > 0.1) pen.path(face(v, [...ALONG.map((s) => road.side(s, HALF, 0.06)), ...ALONG.map((s) => road.side(s, -HALF, 0.06)).reverse()]), 'end');
};
const parapet = (c: Ctx, z: number, alpha = 1) => {
  const { pen, v, road } = c;
  if (alpha <= 0) return;
  const p = (y: number, o = z) => ALONG.map((s) => road.side(s, o, y));
  pen.path(face(v, [...p(PARAPET), ...p(-0.5).reverse()]), 'side', alpha);
  if (v.eye[1] > PARAPET) pen.path(face(v, [...p(PARAPET), ...p(PARAPET, z - Math.sign(z) * 0.45).reverse()]), 'top', alpha);
  pen.path(trace(v, p(PARAPET)), 'line', alpha);
  pen.path(trace(v, p(PARAPET - 0.24)), 'thin', alpha);
};
/** On the map it is let out as far as the line is that lies on it. */
const bridged = (c: Ctx, high: number, out: number) => {
  const { pen, v, road } = c;
  const p = (z: number) => ALONG.map((s) => road.side(s, z, 0.1));
  const z = HALF + 1.7 * (out - 1);
  pen.path(face(v, [...p(z), ...p(-z).reverse()]), 'side', high);
  pen.path(trace(v, p(z)) + trace(v, p(-z)), 'line', high);
};

/* ── The train, lit ────────────────────────────────────────────────────── */

/** The windows of a coach that are lit, along it: the first and the last have fewer. */
const PANES = Array.from({ length: 8 }, (_, n): [number, number][] => {
  const end = !n || n === 7;
  const [many, wide] = end ? [6, 14.2 / 6] : [8, 19.2 / 8];
  return Array.from({ length: many }, (_, i): [number, number] => [-9.6 + i * wide + 0.07, -9.6 + (i + 1) * wide - 0.07]).filter((_, i) => hash(n * 13.1 + i * 3.7) < 0.88);
});
/** Whether anything of a coach is on the screen, and how large it is there. */
const shown = (c: Ctx, p: P3) => {
  const q = c.v.turn(p);
  if (q[2] > c.v.near + 12) return 0;
  // With its middle as good as beside you it is there, and large.
  if (q[2] > c.v.near - 13) return 40;
  const [x, , k] = c.v.flat(q);
  return x < -13 * k || x > c.w + 13 * k ? 0 : k;
};
/** What is lit in a coach on the side you see, and who sits there. */
const lights = (c: Ctx, pose: Pose, n: number) => {
  const { pen, v } = c;
  const w = placed(pose);
  const side = (w.inside(v.eye)[2] > 0 ? 1 : -1) * 1.625;
  const at = (x: number, y: number): P3 => w.pt([x, y, side]);
  const k = shown(c, at(0, 2.4));
  if (!k) return;
  let [lit, heads] = ['', ''];
  PANES[n].forEach(([a, b], i) => {
    lit += face(v, [at(a, 2.04), at(b, 2.04), at(b, 2.7), at(a, 2.7)]);
    if (k < 13) return;
    for (let j = 0; j < 3; j++) if (hash(n * 7 + i * 5.3 + j) > 0.42) { const m = lerp(a, b, (j + 0.5) / 3); heads += face(v, [[-0.2, 2.04], [-0.17, 2.14], [-0.08, 2.18], [-0.1, 2.3], [0, 2.38], [0.1, 2.3], [0.08, 2.18], [0.17, 2.14], [0.2, 2.04]].map(([u, y]) => at(m + u, y))); }
  });
  for (const d of n && n < 7 ? [-10.62, 10.62] : [-10.62]) lit += face(v, [at(d - 0.16, 2.06), at(d + 0.16, 2.06), at(d + 0.16, 2.68), at(d - 0.16, 2.68)]);
  pen.path(lit, 'lit', 1);
  pen.path(heads, 'side', 1);
};
/** All of it among what stands by the line, its windows lit. */
const express = (c: Ctx, items: Item[]) => {
  const { pen, v, road, s, car } = c;
  between(c, items, rake(road, s, { rolled: (car.rolled ?? s) - s }).map((t, i) => ({ pose: t.pose, nose: i ? undefined : NOSE, draw: () => { drawCoach(pen, v, t); lights(c, t.pose, i); } })));
};
/** And upside down in the water, as far as it is on the viaduct: every window a light that runs towards you, broken by what moves there. */
const mirrored = (c: Ctx) => {
  const { pen, v, road, s, t } = c;
  const [from, to] = [Math.max(FIRST - 4, s - 185), Math.min(LAST_PIER + 4, s + 12.6)];
  if (to - from < 4 || asMap(v) > 0.7) return;
  const along = steps(from, to, Math.ceil((to - from) / 9));
  const p = (y: number) => along.map((d) => road.side(d, 1.62, 2 * DOWN - y));
  pen.path(face(v, [...p(RAIL + 4), ...p(PARAPET).reverse()]), 'end', 0.9);
  pen.path(trace(v, p(RAIL + 4)), 'thin', 0.5);
  let [clear, broken] = ['', ''];
  rake(road, s).forEach((q, n) => {
    if (q.s < FIRST || q.s > LAST_PIER) return;
    const w = placed(q.pose);
    if (!shown(c, w.pt([0, 2.4, 0]))) return;
    const at = (x: number, y: number): P3 => { const [a, b, d] = w.pt([x, y, 1.62]); return [a, 2 * DOWN - b, d]; };
    PANES[n].forEach(([a, b], i) => {
      const [m, h] = [(a + b) / 2, (b - a) / 2];
      clear += face(v, [at(a, 2.08), at(b, 2.08), at(b, 2.64), at(a, 2.64)]);
      // Row under row of them, every one a little off and shorter than the last.
      [-1.1, -0.2, 0.7, 1.5, 3.2, 3.9, 4.7, 5.7, 6.9].forEach((y, j) => {
        const u = hash(n * 17.3 + i * 5.1 + j * 2.3);
        const wide = h * lerp(0.3, 1.15, u) * (1 - 0.6 * part(Math.abs(y - 2.4), 0.8, 4.6));
        if (u > 0.16) broken += glint(c, at(m + (u - 0.5) * 1.1 + Math.sin(t * 1.1 + i * 2.1 + j * 1.7 + n) * 0.22, y), wide, 2.6);
      });
    });
  });
  pen.path(clear, 'lit', 0.62);
  pen.path(broken, 'lit', 0.42);
};
/** What moves on the water goes over all that is mirrored in it. */
const ripples = (c: Ctx) => {
  const { pen, v, t } = c;
  const dim = 1 - asMap(v);
  if (v.eye[1] < DOWN + 1 || dim <= 0) return;
  const a = (v.shot.yaw - 90) * DEG;
  let [dark, pale] = ['', ''];
  for (let i = 0; i < 150; i++) {
    const d = 18 * 1.024 ** i;
    const off = (hash(i * 5.9) - 0.5) * d * 1.9;
    const long = d * lerp(0.012, 0.05, hash(i * 2.7)) + Math.sin(t * 0.7 + i) * d * 0.004;
    const g = glint(c, [v.eye[0] + d * Math.cos(a) - off * Math.sin(a), DOWN, v.eye[2] + d * Math.sin(a) + off * Math.cos(a)], long, 1.5);
    if (i % 4) dark += g; else pale += g;
  }
  pen.path(dark, 'glass', dim);
  pen.path(pale, 'top', 0.9 * dim);
};

/* ── The city ──────────────────────────────────────────────────────────── */

/** Rooms off a gallery, floor over floor, as they back on to every line into the city: doors open, lamps on, tanks on the roof. */
const chawl = (long: number, n: number, seed: number) => model(() => {
  const h = long / 2;
  const front = (at: On): Dab[] => Array.from({ length: n }, (_, f) => f * 3.3).flatMap((y, f): Dab[] => [
    pane(at, -h + 0.3, h - 0.3, y + 0.2, y + 3.0, 'glass', 'line'),
    ...Array.from({ length: Math.round(long / 2.6) }, (_, i): Dab[] => {
      const [x, q] = [-h + 1.2 + i * 2.6, hash(seed + f * 17 + i * 3.1)];
      return q < 0.5 ? [{ pts: quad(at, x, x + (i % 2 ? 1 : 1.3), y + (i % 2 ? 0.2 : 1.1), y + 2.3), fill: 'lit' }] : [];
    }).flat(),
    thin(at(-h + 0.3, y + 1.15), at(h - 0.3, y + 1.15)), ...uprights(at, -h + 0.3, h - 0.3, y + 0.2, y + 1.15, Math.round(long / 1.3)),
    ...uprights(at, -h + 0.3, h - 0.3, y + 1.15, y + 3.0, Math.round(long / 5.2)),
  ]);
  return [
    ...box(-h, h, 0, n * 3.3, -5, 5, { front: front((u, y) => [u, y, 5]), left: floors((u, y) => [-h, y, u], -4, 4, 0.6, n * 3.3 - 0.4, { storey: 3.3, glass: 0.4, panes: 3, seed, lit: 0.4 }), right: floors((u, y) => [h, y, -u], -4, 4, 0.6, n * 3.3 - 0.4, { storey: 3.3, glass: 0.4, panes: 3, seed: seed + 5, lit: 0.4 }) }),
    ...box(-h - 0.3, h + 0.3, n * 3.3, n * 3.3 + 0.4, -5.3, 5.5),
    ...[-0.55, 0.3].flatMap((q) => turned(q * h, -1, [[1.1, n * 3.3 + 1.1], [1.1, n * 3.3 + 2.7], [0.3, n * 3.3 + 3]], { n: 8 })),
  ];
}, long, n * 3.3 + 3, true);
/** And towers, with half of the city still up. */
const tower = (wide: number, high: number, seed: number) => model(() => {
  const h = wide / 2;
  const on = (k: number) => (at: On) => floors(at, -h * 0.84, h * 0.84, 1.4, high - 1, { storey: 3.4, glass: 0.46, panes: 5, seed: seed + k, lit: 0.34 });
  return [
    ...box(-h, h, 0, high, -h, h, { front: on(0)((u, y) => [u, y, h]), back: on(1)((u, y) => [-u, y, -h]), left: on(2)((u, y) => [-h, y, u]), right: on(3)((u, y) => [h, y, -u]) }),
    ...box(-h * 0.4, h * 0.3, high, high + 3, -h * 0.4, h * 0.4),
  ];
}, wide, high + 3, true);
const HOMES = [chawl(28, 3, 3), chawl(22, 4, 8), chawl(34, 3, 15)];
const HIGH = [tower(15, 34, 2), tower(14, 30, 7), tower(17, 27, 11)];
/** What stands along the last of the line: how far along, how far beside it, and what. Nothing of it before the dome, for as long as the sky is open. */
const BLOCKS: [s: number, z: number, m: Model][] = [
  ...[946, 981, 1016, 1051, 1086, 1121, 1156, 1191].map((s, i): [number, number, Model] => [s, -27 - (i % 3) * 2, HOMES[(i + 1) % 3]]),
  [1058, -64, HIGH[2]], [1104, -88, HIGH[0]],
  ...[1030, 1066, 1102, 1138, 1174, 1206].map((s, i): [number, number, Model] => [s, 30 + (i % 3) * 2, HOMES[i % 3]]),
  [1096, 70, HIGH[0]], [1150, 88, HIGH[1]], [1204, 68, HIGH[2]],
];
const city = (c: Ctx): Item[] => BLOCKS.flatMap(([s, z, m]): Item[] => {
  const q = c.v.turn(ROAD.side(s, z, m.tall / 2));
  if (q[2] > c.v.near + 26) return [];
  if (q[2] < c.v.near) { const [x, , k] = c.v.flat(q); if (x < -24 * k || x > c.w + 24 * k) return []; }
  return [thing(c, m, s, z, z < 0 ? 0 : 180)];
});
/** Behind all of that the rest of it, far off: roofs of all heights, and a window here and there. */
const SKYLINE = (() => {
  const { p } = ROAD.at(1000);
  return Array.from({ length: 74 }, (_, i): [P3, P3, number] => {
    const [a, b] = [SKYWARD - 78 + i * 1.75, SKYWARD - 78 + (i + 1) * 1.75].map((d): P3 => [p[0] + 780 * Math.cos(d * DEG), 0, p[2] + 780 * Math.sin(d * DEG)]);
    return [a, b, (9 + 34 * hash(i * 3.9) ** 2) * lerp(0.7, 1.5, soft(1 - Math.abs(i - 30) / 40))];
  });
})();
const skyline = (c: Ctx, alpha: number) => {
  const { pen, v } = c;
  if (alpha <= 0) return;
  const up = (p: P3, y: number): P3 => [p[0], y, p[2]];
  const roofs = SKYLINE.flatMap(([a, b, y]) => [up(a, y), up(b, y)]);
  pen.path(face(v, [...roofs, SKYLINE[SKYLINE.length - 1][1], SKYLINE[0][0]]), 'ridge-2', alpha);
  pen.path(trace(v, roofs), 'thin', alpha * 0.7);
  let lit = '';
  SKYLINE.forEach(([a, b, y], i) => {
    for (let k = 0; k < y / 5; k++) {
      const u = hash(i * 7.7 + k * 3.3);
      if (u > 0.86) continue;
      const [q, h] = [lerp(0.08, 0.8, u / 0.86), 3 + k * 5];
      const at = (d: number): P3 => [lerp(a[0], b[0], d), 0, lerp(a[2], b[2], d)];
      lit += face(v, [up(at(q), h), up(at(q + 0.12), h), up(at(q + 0.12), h + 1.7), up(at(q), h + 1.7)]);
    }
  });
  pen.path(lit, 'lit', alpha * 0.75);
};

/* ── The terminus ──────────────────────────────────────────────────────── */

/** Half of the hall's width, where its vault springs from, its top, and how pointed it is; and from rib to rib. */
const [SPAN, EAVES, TOP, POINT, RIB] = [23, 8, 28, 0.5, 12.5];
const LEAN = Math.acos(POINT / (1 + POINT));
/** Across the vault: from its right foot (0) over the top (1) to its left one (2), `out` metres outside of it. */
const bow = (q: number, out = 0): P2 => {
  const a = LEAN * (1 - Math.abs(1 - q));
  return [(q > 1 ? -1 : 1) * (SPAN + out) * ((1 + POINT) * Math.cos(a) - POINT), EAVES + (TOP - EAVES + out) * (Math.sin(a) / Math.sin(LEAN))];
};
/** Half as wide as it is at a height. */
const halfAt = (y: number) => (y <= EAVES ? SPAN : SPAN * ((1 + POINT) * Math.cos(Math.asin(clamp((y - EAVES) / (TOP - EAVES)) * Math.sin(LEAN))) - POINT));
const PLACES = steps(0, 2, 24);
/** Boards at its feet and along the top, and glass between. */
const glazed = (i: number) => { const j = Math.min(i, 23 - i); return j > 3 && j < 10; };
const RIBS = Array.from({ length: Math.round((WALL - HALL) / RIB) }, (_, i) => HALL + i * RIB);
/** Lamps hang from every other one of them, over the platforms. */
const LIT_AT = RIBS.filter((_, i) => i % 2 === 1);
const HANG = 10.4;

/** The house before the hall, to the city: arcades, gables, turrets, and over it all a dome with ribs. */
const HOUSE = model(() => {
  const wing = (at: On, h: number, side: number): Dab[] => (side === 2 || side === 0 ? [
    ...[-0.83, -0.5, -0.17, 0.17, 0.5, 0.83].flatMap((q, i) => [arched(at, q * h, 1, 4.4, 6.6, 'glass', 1.35), arched(at, q * h, 9.8, 3.2, 5, i % 2 ? 'lit' : 'glass', 1.35), arched(at, q * h, 17, 2.4, 3.6, i % 3 ? 'glass' : 'lit', 1.35)]),
    ...[8.6, 15.8].map((y) => thin(at(-h, y), at(h, y))),
  ] : []);
  const turret = (x: number, z: number, r: number, y: number, h: number) => turned(x, z, [[r, 0], [r, y], [r * 1.25, y + 0.6], [r * 1.25, y + 1.2], [r * 0.95, y + 1.4], [r * 0.95, y + h * 0.34], [r * 1.2, y + h * 0.38], [r * 0.7, y + h * 0.66], [0.12, y + h]], { n: 8, rings: [1, 3, 5, 6], flat: false });
  return [
    ...[1, -1].flatMap((s) => box(s > 0 ? 11 : -44, s > 0 ? 44 : -11, 0, 22, -9, 9, { walls: wing })),
    ...box(-12, 12, 0, 27, -12, 12, { walls: (at, h, side) => (side === 0 || side === 2 ? [arched(at, 0, 1, 9, 13, 'glass', 1.35), ...[-8, 8].map((u) => arched(at, u, 16.5, 2.6, 6, 'lit', 1.35)), arched(at, 0, 16.5, 4, 7.4, 'lit', 1.35), thin(at(-h, 15.2), at(h, 15.2))] : []) }),
    ...[-44, 44].flatMap((x) => [-9, 9].flatMap((z) => turret(x, z, 2.1, 24, 11))), ...[-12, 12].flatMap((x) => [-12, 12].flatMap((z) => turret(x, z, 1.7, 29, 10))),
    ...turned(0, 0, [[9.6, 27], [9.6, 33.6], [10.6, 34.2], [10.6, 35], [10.2, 38.4], [8.6, 43], [5.6, 47.2], [2.2, 49.6], [1.7, 50], [1.7, 53], [2.1, 53.4], [1.2, 55.6], [0.14, 57], [0.1, 61]], { n: 12, rings: [1, 3, 8, 9, 10], on: (at) => [arched(at, 0, 28.4, 2.6, 4.4, 'lit', 1.3)] }),
  ];
}, 90, 61, true);

/** The great window over its last doors, to the city: the page is what is in it. */
const greatWindow = once((shape) => {
  const { wide, high } = fit(24, shape, 16.4);
  const [half, y0] = [wide / 2, 7.4];
  const s = { x: 0, y: y0 + high / 2, z: 0.24, wide, high };
  const top = y0 + high;
  // Over it the point of its arch: petals of stone, one in the other.
  const rise = Math.min(7.2, TOP - top - 1.4, wide * 0.62);
  const arc = (q: number, n = 18): P3[] => steps(0, 180, n).map((a) => { const u = Math.cos(a * DEG); return [half * q * u, top + 0.5 + rise * q * Math.sqrt(1 - Math.abs(u) ** 1.7), 0.02]; });
  const petals = Math.max(5, Math.round(wide / 3.2) | 1);
  return {
    face: s,
    model: model(() => [
      // A frame as deep as an arm, colonnettes on both sides of it, and a sill on brackets.
      ...[-1, 1].flatMap((d) => [...box(d > 0 ? half + 0.1 : -half - 1.5, d > 0 ? half + 1.5 : -half - 0.1, y0 - 0.9, top + 0.5, 0, 0.8, { front: uprights((u, y) => [d * (half + 0.8) + u, y, 0.8], -0.7, 0.7, y0 - 0.4, top, 4) }), ...box(d * (half + 0.8) - 1, d * (half + 0.8) + 1, top + 0.5, top + 1.1, -0.1, 1)]),
      ...box(-half - 2, half + 2, y0 - 1.5, y0 - 0.9, 0, 1.3),
      ...box(-half - 1.6, half + 1.6, y0 - 2.1, y0 - 1.5, 0, 0.7, { front: uprights((u, y) => [u, y, 0.7], -half - 1.6, half + 1.6, y0 - 2.1, y0 - 1.5, Math.round(wide)) }),
      ...box(-half - 0.1, half + 0.1, y0 - 0.9, top + 0.5, 0, 0.2, { more: page(s, card(s, 'Last stop', 'npm i svg-scroll-draw')) }),
      ...box(-half, half, top + 0.5, top + 0.5 + rise, 0, 0.02, { ghost: true, more: ({ pen, v, w, opacity, eye }) => {
        if (eye[2] < 0) return;
        const go = (pts: P3[]) => trace(v, pts.map(w.pt));
        pen.path(face(v, arc(1).map(w.pt)), 'glass', opacity);
        pen.path(go(arc(1.12)) + go(arc(1)), 'line', opacity);
        // Spokes from the middle of the sill of it, a cusp between each two, and a ring.
        const foot: P3 = [0, top + 0.5, 0.02];
        const [rim, ring, hub] = [arc(1, petals * 2), arc(0.72, petals * 2), arc(0.3, petals * 2)];
        pen.path(rim.filter((_, i) => i % 2 === 0).map((p, i) => go([hub[i * 2], p])).join('') + go(hub), 'detail', opacity);
        pen.path(rim.flatMap((p, i) => (i % 2 ? [go([ring[i - 1], [lerp(ring[i - 1][0], p[0], 0.8), lerp(ring[i - 1][1], p[1], 0.8), 0.02], [lerp(p[0], foot[0], 0.05), lerp(p[1], foot[1], 0.05), 0.02], [lerp(ring[i + 1][0], p[0], 0.8), lerp(ring[i + 1][1], p[1], 0.8), 0.02], ring[i + 1]])] : [])).join('') + go(ring), 'thin', opacity);
      } }),
    ], wide + 4, top + rise),
  };
});
export const LAST: Stand = { what: greatWindow, s: WALL - 0.2, z: 0, turn: 90 };

/** The hall, all of it but who is in there: from outside its vault, lit from within, and from inside its ribs, one behind the other to the last wall. */
const hall = (c: Ctx) => {
  const { pen, v, road } = c;
  const { p: o, h } = road.at((HALL + WALL) / 2);
  const [ex, ez] = [(v.eye[0] - o[0]) * Math.cos(h * DEG) + (v.eye[2] - o[2]) * Math.sin(h * DEG) + (HALL + WALL) / 2, (v.eye[2] - o[2]) * Math.cos(h * DEG) - (v.eye[0] - o[0]) * Math.sin(h * DEG)];
  const at = (d: number, [z, y]: P2) => road.side(d, z, y);
  const hoop = PLACES.map((q) => bow(q));
  const inner = hoop.slice(1).map((b, i) => { const a = hoop[i]; return (b[0] - a[0]) * (v.eye[1] - a[1]) - (b[1] - a[1]) * (ez - a[0]) > 0; });
  const strip = (i: number, p = hoop) => face(v, [at(HALL, p[i]), at(WALL, p[i]), at(WALL, p[i + 1]), at(HALL, p[i + 1])]);
  const some = (f: (i: number) => boolean) => inner.map((_, i) => (f(i) ? strip(i) : '')).join('');
  const shape: P2[] = [[SPAN, 0], ...hoop, [-SPAN, 0]];
  const k = v.flat(v.turn(at(Math.max(HALL, ex + 20), [0, 5])))[2];
  const inside = Math.abs(ez) < SPAN - 1 && v.eye[1] < 16;
  if (inside) {
    // Its last wall, course over course, with five doors to the street.
    pen.path(face(v, shape.map((p) => at(WALL, p))), 'side');
    pen.path(Array.from({ length: 13 }, (_, i) => 2 + i * 2).map((y) => { const z = halfAt(y); return trace(v, [at(WALL, [-z, y]), at(WALL, [z, y])]); }).join(''), 'thin', 0.5);
    const doors = [-17.6, -8.8, 0, 8.8, 17.6].map((z) => [[z + 2.1, DECK], ...steps(0, 180, 10).map((a): P2 => [z + 2.1 * Math.cos(a * DEG), 3.4 + 1.9 * Math.sin(a * DEG)]), [z - 2.1, DECK]] as P2[]);
    pen.path(doors.map((d) => face(v, d.map((p) => at(WALL - 0.02, p)))).join(''), 'glass');
    pen.path(doors.map((d) => trace(v, d.map((p) => at(WALL - 0.02, p)))).join(''), 'line');
    // Tall lights beside the great one, as many as there is room for; lamps on arms, between the doors.
    const tall: P2[][] = [];
    for (let z = c.shape < 1 ? 8.6 : 16.4; z < 17.6; z += 4.3) for (const w of [1, -1]) { const high = Math.min(15.6, EAVES + (TOP - EAVES) * 0.42 + (17.6 - z) * 0.5); tall.push([[w * z + 1.15, 7.4], ...steps(0, 180, 10).map((a): P2 => [w * z + 1.15 * Math.cos(a * DEG), high - 1.6 + 1.6 * Math.sin(a * DEG)]), [w * z - 1.15, 7.4]]); }
    pen.path(tall.map((d) => face(v, d.map((p) => at(WALL - 0.02, p)))).join(''), 'glass');
    pen.path(tall.map((d) => trace(v, d.map((p) => at(WALL - 0.02, p)), true)).join(''), 'line');
    pen.path(tall.map((d) => { const m = d[0][0] - 1.15; return trace(v, [at(WALL - 0.02, [m, 7.4]), at(WALL - 0.02, [m, d[6][1]])]) + [9.4, 11.4].map((y) => trace(v, [at(WALL - 0.02, [m - 1.15, y]), at(WALL - 0.02, [m + 1.15, y])])).join(''); }).join(''), 'thin');
    const arms = [-13.2, -4.4, 4.4, 13.2];
    pen.path(arms.map((z) => trace(v, [at(WALL, [z, 4]), at(WALL - 0.9, [z, 4.5])])).join(''), 'detail');
    pen.path(arms.map((z) => face(v, steps(0, 330, 11).map((a) => road.side(WALL - 0.9, z + 0.34 * Math.cos(a * DEG), 4.85 + 0.38 * Math.sin(a * DEG))))).join(''), 'lit');
    pen.path(doors.map((d) => trace(v, [at(WALL - 0.02, [d[0][0] - 2.1, DECK]), at(WALL - 0.02, [d[0][0] - 2.1, 5.3])]) + trace(v, [at(WALL - 0.02, [d[0][0], 3.4]), at(WALL - 0.02, [d[0][0] - 4.2, 3.4])])).join(''), 'thin');
    // Its two sides, an arch to a bay.
    for (const z of [SPAN, -SPAN]) {
      pen.path(face(v, [at(HALL, [z, 0]), at(WALL, [z, 0]), at(WALL, [z, EAVES]), at(HALL, [z, EAVES])]), 'end');
      const arches = RIBS.filter((d) => d + RIB > ex - 30).map((d) => [[d + 2, DECK], ...steps(180, 0, 10).map((a): P2 => [d + RIB / 2 + (RIB / 2 - 2) * Math.cos(a * DEG), 4 + 2.9 * Math.sin(a * DEG)]), [d + RIB - 2, DECK]] as P2[]);
      pen.path(arches.map((a) => face(v, a.map(([d, y]) => at(d, [z, y])))).join(''), 'glass');
      pen.path(arches.map((a) => trace(v, a.map(([d, y]) => at(d, [z, y])))).join(''), 'detail', 0.7);
    }
  }
  pen.path(some((i) => inner[i] && !glazed(i)), 'end');
  pen.path(some((i) => inner[i] && glazed(i)), 'glass');
  if (inside) {
    // Purlins, and bars between them, all the way down.
    pen.path(hoop.map((p, i) => (i % 2 ? trace(v, [at(HALL, p), at(WALL, p)]) : '')).join(''), 'thin', 0.6);
    pen.path(hoop.map((p, i) => (i % 2 ? '' : trace(v, [at(HALL, p), at(WALL, p)]))).join(''), 'detail', 0.55);
    // The ribs, a lattice each, from the far one to the near.
    const n = k > 9 ? 20 : 14;
    [...RIBS].reverse().forEach((d) => {
      if (d < ex - 1) return;
      const near = v.flat(v.turn(at(d, [0, TOP - 4])))[2];
      const much = lerp(0.45, 1, part(near, 5, 16));
      const [out, into] = [steps(0, 2, n).map((q) => bow(q, -0.1)), steps(0, 2, n).map((q) => bow(q, -1.25))];
      const both = (p: P2[], z: number): P2[] => [[z, 0], ...p, [-z, 0]];
      const [a, b] = [both(out, SPAN - 0.1), both(into, SPAN - 1.25)];
      pen.path(face(v, [...a.map((p) => at(d, p)), ...[...b].reverse().map((p) => at(d, p))]), 'side', 1);
      pen.path(face(v, [...b.map((p) => at(d, p)), ...[...b].reverse().map((p) => at(d + 0.5, p))]), 'top', 1);
      pen.path(trace(v, a.map((p) => at(d, p))) + trace(v, b.map((p) => at(d, p))), 'line', much);
      if (near > 6.5) pen.path(trace(v, out.flatMap((p, i) => (i < n ? [p, [(into[i][0] + into[i + 1][0]) / 2, (into[i][1] + into[i + 1][1]) / 2] as P2] : [p])).map((p) => at(d, p))), 'thin', much);
    });
    // Lamps, on long rods.
    const lamps = LIT_AT.filter((d) => d > ex + 1).flatMap((d) => [-18.4, -6.1, 6.1, 18.4].map((z): [number, number] => [d, z]));
    const under = (z: number) => EAVES + (TOP - EAVES - 1.25) * (Math.sin(Math.acos((Math.abs(z) / (SPAN - 1.25) + POINT) / (1 + POINT))) / Math.sin(LEAN));
    pen.path(lamps.map(([d, z]) => trace(v, [at(d, [z, under(z)]), at(d, [z, HANG + 0.5])])).join(''), 'thin', 0.8);
    pen.path(lamps.map(([d, z]) => face(v, ([[z - 0.75, HANG], [z + 0.75, HANG], [z + 0.22, HANG + 0.55], [z - 0.22, HANG + 0.55]] as P2[]).map((p) => at(d, p)))).join(''), 'lit');
  }
  // From outside: the slopes you see of it, their glass lit from under; and its mouth, with a screen of glass over the trains.
  pen.path(some((i) => !inner[i] && !glazed(i)), 'side');
  const lit = some((i) => !inner[i] && glazed(i));
  pen.path(lit, 'glass');
  pen.path(lit, 'lit', 0.42);
  if (!inner.every(Boolean)) {
    pen.path(hoop.map((p, i) => (i % 2 === 0 && (inner[i] === false || inner[i - 1] === false) ? trace(v, [at(HALL, p), at(WALL, p)]) : '')).join(''), 'detail', 0.8);
    pen.path(RIBS.map((d) => hoop.slice(1).map((b, i) => (inner[i] ? '' : trace(v, [at(d, hoop[i]), at(d, b)]))).join('')).join(''), 'thin', 0.7);
    for (const s of [1, -1]) if (ez * s > SPAN) pen.path(face(v, [at(HALL, [s * SPAN, 0]), at(WALL, [s * SPAN, 0]), at(WALL, [s * SPAN, EAVES]), at(HALL, [s * SPAN, EAVES])]), 'end-line');
  }
  if (ex > HALL - 0.5) return;
  if (!inside) { pen.path(face(v, shape.map((p) => at(HALL, p))), 'glass'); pen.path(face(v, shape.map((p) => at(HALL, p))), 'lit', 0.3); }
  const [screen, rim] = [11.6, [[SPAN + 1.5, 0], ...PLACES.map((q) => bow(q, 1.5)), [-SPAN - 1.5, 0]] as P2[]];
  const over = steps(-halfAt(screen), halfAt(screen), 18);
  const pointed = [...steps(0, 2, 40).map((q) => bow(q)).filter(([, y]) => y > screen)];
  const glass = face(v, [at(HALL, [halfAt(screen), screen]), ...pointed.map((p) => at(HALL, p)), at(HALL, [-halfAt(screen), screen])]);
  pen.path(glass, 'glass', 0.9);
  pen.path(glass, 'lit', 0.26);
  const upTo = (z: number) => { const u = Math.abs(z) / SPAN; return EAVES + (TOP - EAVES) * (Math.sin(Math.acos((u + POINT) / (1 + POINT))) / Math.sin(LEAN)); };
  pen.path(over.slice(1, -1).map((z) => trace(v, [at(HALL, [z, screen]), at(HALL, [z, upTo(z)])])).join('') + [15, 18.4, 21.8].map((y) => trace(v, [at(HALL, [-halfAt(y), y]), at(HALL, [halfAt(y), y])])).join(''), 'thin');
  pen.path(face(v, [at(HALL, [halfAt(screen), screen]), at(HALL, [-halfAt(screen), screen]), at(HALL, [-halfAt(screen), screen - 0.7]), at(HALL, [halfAt(screen), screen - 0.7])]), 'side-line');
  pen.path(face(v, [...rim.map((p) => at(HALL, p)), ...[...shape].reverse().map((p) => at(HALL, p))]), 'side');
  pen.path(trace(v, rim.map((p) => at(HALL, p))) + trace(v, shape.map((p) => at(HALL, p))), 'line');
};

/* ── Who meets it ──────────────────────────────────────────────────────── */

/** An arm held up, waving; the hand is where the arm ends. */
const solids = (t: Model['tree']): Solid[] => (Array.isArray(t) ? t : [...solids(t.back), ...solids(t.front)]);
const WAVING = WALKERS.map((m) => model(() => solids(m.tree).filter((s) => !s.faces.every((f) => f.pts.every(([, y, z]) => z > 0.15 && y > 0.8 && y < 1.55))), m.long, m.tall));
const wave = (c: Ctx, pose: Pose, seed: number) => {
  const { pen, v, t } = c;
  const w = placed(pose);
  const a = 0.15 + 0.4 * Math.sin(t * 5.2 + seed);
  const [z, y] = [0.4, 1.47];
  const bones = [[0.16, 1.34, 0.055], [z, y, 0.046], ...[[0.25, 0.034], [0.32, 0.047], [0.4, 0.04], [0.43, 0.016]].map(([l, r]) => [z + l * Math.sin(a), y + l * Math.cos(a), r])];
  const edge = (k: number) => bones.map(([o, h, r], i): P3 => {
    const [p, q] = [bones[Math.max(0, i - 1)], bones[Math.min(bones.length - 1, i + 1)]];
    const l = (k * r) / Math.hypot(q[0] - p[0], q[1] - p[1]);
    return w.pt([0.03, h - l * (q[0] - p[0]), o + l * (q[1] - p[1])]);
  });
  const [one, other] = [edge(1), edge(-1)];
  pen.path(face(v, [...one, ...other.reverse()]), 'end-line');
};
const garland = (c: Ctx, at: P3, heading: number) => {
  const { pen, v } = c;
  const w = placed({ at, heading });
  const p = steps(0, 1, 14).map((q): P3 => { const o = Math.sin(q * Math.PI); return w.pt([0.05 + 0.12 * o ** 0.5, 1.44 - 0.5 * o ** 0.8, 0.115 * Math.cos(q * Math.PI) * (1 + 0.5 * o)]); });
  pen.path(trace(v, p), 'glow');
};

/* ── The scene ─────────────────────────────────────────────────────────── */

const FLAPS_2: Stand = { ...FLAPS, s: CITY + 10, z: -20 };
/** The whole of the map, from straight above. */
const ABOVE = { world: MAP.from(0), yaw: MAP.yaw, fixed: true, size: 1.2, fit: 1350, slim: 560, cx: 0.5, cy: 0.46 };
const DEEP = 8.4;
const SIDE = 2 * LIP + DEEP;
/** Where the platforms all come together, a little after the buffers. */
const CROSSING = 1407;
const PORTAL = portal(-15.6, 15.6, [-SIDE, 0, SIDE]);
/** The stones it all lies on, wider and wider as you come in; and the tracks that leave ours for the other platforms. */
const YARD = 1040;
const yard = (c: Ctx) => {
  const { pen, v, road, s } = c;
  if (s < 700) return;
  const wide = (x: number) => lerp(1.8, SIDE + 1.8, soft(part(x, YARD, 1150)));
  const all = [...steps(YARD, 1190, 22), ...steps(1200, CROSSING, 10)];
  const edge = (o: number, y: number) => all.map((x) => road.side(x, Math.sign(o) * (wide(x) + Math.abs(o) - 1), y));
  for (const w of [1, -1]) pen.path(face(v, [...edge(w * 2.05, 0.01), ...edge(w, 0.4).reverse()]), 'side');
  pen.path(face(v, [...edge(1, 0.4), ...edge(-1, 0.4).reverse()]), 'end');
  pen.path([2.05, -2.05].map((o) => trace(v, edge(o, 0.01))).join('') + [1, -1].map((o) => trace(v, edge(o, 0.4))).join(''), 'thin');
  let d = '';
  for (const way of [1, -1]) {
    const z = (x: number) => way * SIDE * soft(part(x, 1086, 1196));
    const run = [...steps(1086, 1196, 18), ...steps(1206, CROSSING, 14)];
    for (const r of [-GAUGE, GAUGE]) d += trace(v, run.map((x) => road.side(x, z(x) + r, RAIL)));
  }
  pen.path(d, 'line');
};
/** One of its platforms, from `z0` to `z1` beside the line: down to the ground where it starts. */
const START = 1226;
const quay = (c: Ctx, z0: number, z1: number) => {
  const { pen, v, road } = c;
  const { p: o, h } = road.at(HALL + 90);
  const ez = (v.eye[2] - o[2]) * Math.cos(h * DEG) - (v.eye[0] - o[0]) * Math.sin(h * DEG);
  const at = (d: number, z: number, y = DECK): P3 => road.side(d, z, y * Math.min(1, (d - START) / 9));
  const wall = ez < z0 ? z0 : ez > z1 ? z1 : null;
  if (wall !== null) pen.path(face(v, [at(START, wall), at(START + 9, wall), at(CROSSING, wall), at(CROSSING, wall, 0), at(START, wall, 0)]), 'side');
  pen.path(face(v, [at(START, z0), at(START + 9, z0), at(CROSSING, z0), at(CROSSING, z1), at(START + 9, z1), at(START, z1)]), 'end');
  const along = (z: number, y = DECK) => trace(v, [at(START, z, y), at(START + 9, z, y), at(CROSSING, z, y)]);
  // The edge you stay behind: on the sides where there is a track.
  const edges = [z0, z1].filter((z) => Math.abs(z) < SPAN - 1);
  pen.path(edges.map((z) => along(z)).join(''), 'line');
  pen.path(edges.flatMap((z) => { const w = z === z0 ? 1 : -1; return [along(z + w * 0.62), along(z + w * 0.86)]; }).join(''), 'detail', 0.8);
  const eye = nearest(road, v.eye, c.s);
  pen.path(steps(Math.ceil(Math.max(START + 9, eye - 6) / 3) * 3, CROSSING - 1, 44).map((d) => trace(v, [at(d, z0), at(d, z1)]) + (wall === null ? '' : trace(v, [at(d, wall), at(d, wall, 0)]))).join(''), 'thin', 0.45);
};
/** Where a track ends, below the feet of those who cross it. */
const stop = ({ v, road }: Ctx, z: number) => face(v, [[LIP, DECK], [-LIP, DECK], [-LIP, 0], [LIP, 0]].map(([o, y]) => road.side(CROSSING, z + o, y)));
/** Where you walk to the doors, over the ends of all the tracks. */
const crossing = (c: Ctx) => {
  const { pen, v, road } = c;
  const at = (d: number, z: number, y = DECK) => road.side(d, z, y);
  pen.path(face(v, [at(CROSSING, -SPAN), at(CROSSING, SPAN), at(WALL, SPAN), at(WALL, -SPAN)]), 'end');
  pen.path([0, SIDE].map((z) => stop(c, z)).join(''), 'side');
  pen.path([-SIDE, 0, SIDE].map((z) => trace(v, [at(CROSSING, z - LIP), at(CROSSING, z + LIP)])).join('') + trace(v, [at(WALL, -SPAN), at(WALL, SPAN)]), 'line');
  // Stone, black and white, laid cornerwise.
  let tiles = '';
  for (let i = 0; i < 7; i++) for (let k = 0; k < 11; k++) if ((i + k) % 2 === 0) { const [d, z] = [CROSSING + 2.4 + i * 3.6, -20 + k * 4]; tiles += face(v, [at(d - 1.8, z), at(d, z + 2), at(d + 1.8, z), at(d, z - 2)]); }
  pen.path(tiles, 'side', 0.75);
};
export const TERMINUS: Scene = {
  id: 'night', lane: () => 0, run: [[0, CITY], [0.1, CITY + 74], [0.25, CITY + 270], [0.48, -70], [0.56, 44], [0.71, 236], [0.85, 404], [1, OPEN], [2, OVER], [2.3, 1040], [2.6, 1236], [2.78, 1330], [2.9, 1380], [3, STOPS]],
  road: ROAD,
  stops: [[0.5, 'The water', 34], [0.86, 'The open sky', OPEN], [3, 'The terminus', STOPS]],
  keys: [
    { q: 0.1, at: [-2, 0, 0], yaw: 66, pitch: 19, dist: 48, size: 22, cx: 0.5, cy: 0.56 },
    // An upright screen has the middle of it, and goes there with the train.
    { q: 0.24, ...ABOVE, pitch: 78, dist: 900, slimAt: MAP.from(-300) },
    { q: 0.3, ...ABOVE, pitch: 90, dist: 1000, slimAt: MAP.from(-150) },
    { q: 0.37, ...ABOVE, pitch: 90, dist: 1000 },
    { q: 0.555, ...ABOVE, pitch: 90, dist: 1000 },
    { q: 0.71, at: [-46, -5, 0], yaw: 30, pitch: 7, dist: 112, size: 8.2, cx: 0.5, cy: 0.575 },
    { q: 0.83, at: [-60, -9, 0], yaw: 12.5, pitch: 3.2, dist: 90, size: 9.5, cx: 0.5, cy: 0.57 },
    { q: 1, fixed: true, yaw: SKYWARD + 90, pitch: 1.5, dist: 50, size: 16.72, cx: 0.5, cy: 0.905 },
    { q: 1.5, fixed: true, yaw: SKYWARD + 86, pitch: 1.5, dist: 50, size: 16.72, cx: 0.5, cy: 0.905 },
    { q: 2, fixed: true, yaw: SKYWARD + 90, pitch: 1.5, dist: 50, size: 16.72, cx: 0.5, cy: 0.905 },
    { q: 2.28, at: [6, 3, 0], yaw: 78, pitch: 12, dist: 62, size: 20, cx: 0.5, cy: 0.66 },
    { q: 2.5, at: [10, 3, 1], yaw: 81, pitch: 6, dist: 46, size: 26, cx: 0.5, cy: 0.62 },
    { q: 2.7, at: [12, 2.4, 2], yaw: 78, pitch: 4, dist: 32, size: 34, cx: 0.5, cy: 0.62 },
    { q: 2.87, at: [15, 1.9, 1.4], yaw: 61, pitch: 4, dist: 16.5, size: 53, cx: 0.5, cy: 0.6 },
  ],
  from: (r) => surfaceOf(TERMINUS.road, FLAPS_2, r.shape),
  to: (r) => surfaceOf(TERMINUS.road, LAST, r.shape),
  draw: (c) => {
    const { pen, v, road, s, q, w, h: tall, t } = c;
    const sky = part(q, 0.86, 1) * (1 - part(q, 2.1, 2.4));
    // From so high up it is a map; and how much of it is still, or again, what it is from close by.
    const high = q < 1 ? asMap(v) : 0;
    const close = 1 - part(high, 0.04, 0.42);
    const along = nearest(road, v.eye, s);
    const { p: beside, h } = road.at(along);
    const z = ((v.eye[2] - beside[2]) * Math.cos(h * DEG) - (v.eye[0] - beside[0]) * Math.sin(h * DEG) > 0 ? 1 : -1) * HALF;
    const indoors = q > 2 && along > HALL + 1;
    if (!indoors) {
      drawStars(pen, v, w, t, lerp(0.8, 0.55, sky) * part(q, 0.66, 0.9), 0, 0, sky);
      if (q > 1 && handover.star) {
        const [x, y] = v.flat(v.turn(road.side(WALL + 12, 0, 34)));
        drawFall(pen, handover.star, [x, y, (v.shot.scale * v.shot.dist) / 209], t);
      }
      sun(c);
      if (high < 1) country(c, { seed: 29, clouds: 0, fields: false, ridges: 0.5, woods: lerp(1, 0.6, sky) });
      else drawEarth(pen, v, w, tall);
      skyline(c, part(q, 0.6, 0.7));
    }
    if (q > 2 || (q > 0.56 && [[HALL, 8], [WALL, 30]].some(([d, y]) => { const p = v.turn(road.side(d, 0, y)); return p[2] < v.near && v.flat(p)[0] < w * 1.1 && v.flat(p)[0] > -w * 0.1; }))) {
      if (!indoors) drawModel(pen, v, HOUSE, { at: road.side(WALL + 12, 0), heading: road.at(WALL).h + 90 });
      hall(c);
    }
    const wet = q < 1.08;
    if (wet) {
      if (high < 0.8) drawModel(pen, v, SHRINE, { at: HOLY, heading: TOWARDS, size: 1.45 }, { opacity: 1 - part(high, 0.3, 0.8) });
      lake(c, z);
      const seen = inSight(c);
      wall(c, z, seen, 'under');
      mirrored(c);
      if (q > 0.5) ripples(c);
      wall(c, -z, seen, 'far');
      wall(c, z, seen, 'near');
      banks(c, z, true);
      boat(c);
      near(c);
      deck(c);
    }
    // The rail before it is red as far as its way is set; but on the map the line is what it leaves behind.
    const way = ahead(c, 180 * (q < 0.5 ? 1 - part(q, 0.01, 0.09) : part(q, 0.62, 0.8)));
    // What is said about it goes under all of it, and is gone before you come down.
    const say = part(q, 0.43, 0.465) * (1 - part(q, 0.56, 0.58));
    const m = clamp(Math.min(w * 0.00042, tall * 0.0007), 0.24, 0.52);
    const base = MAP.foot(c) + 34 + Math.min(w, tall) * 0.04 + m * 78;
    if (high > 0) {
      MAP.sheet(c, high, [say, m * 720, base - m * 100, base + m * 46]);
      bridged(c, part(high, 0.3, 0.8), MAP.grown(c).broad);
    }
    if (close > 0) {
      drawBed(pen, v, road, s, 0, 0, { until: HEAD + 0.5, alpha: close });
      drawBed(pen, v, road, s, 0, 0, { from: FOOT - 0.5, until: YARD, alpha: close });
      yard(c);
      drawRails(pen, v, road, s, { ...way, until: CROSSING, alpha: close });
      if (s > LAST_PIER + 180 || s < HEAD - 14) shade(c, close);
    }
    // As low as you are under the open sky, the bed hides the feet of what stands on its other side.
    const low = !wet && q < 2.1;
    const again = () => {
      drawBed(pen, v, road, s, 0, 0, { from: Math.max(FOOT + 2, s - 60), until: s + 44 });
      drawRails(pen, v, road, s, { ...way, from: s - 60, until: s + 44 });
      if (s > LAST_PIER + 180) shade(c);
    };
    const on = (m: Model, d: number, x: number, turn = 0, y = DECK) => thing(c, m, d, x, turn, { at: road.side(d, x, y) });
    const there = (d: number, x: number, i: number, turn: number, more?: (at: P3, heading: number) => void): Item => {
      const at = road.side(d, x, DECK);
      const pose = { at, heading: road.at(d).h + turn };
      return { depth: v.turn(at)[2], p: at, draw: () => { if (v.turn(at)[2] > v.near - 1.2) return; drawModel(pen, v, (small(c, at, 13) && PLAIN.get(WALKERS[i])) || WALKERS[i], pose); more?.(at, pose.heading); } };
    };
    const waves = (d: number, x: number, i: number, turn: number): Item => {
      const at = road.side(d, x, DECK);
      const pose = { at, heading: road.at(d).h + turn };
      return { depth: v.turn(at)[2], p: at, draw: () => { if (v.turn(at)[2] > v.near - 1.2) return; wave(c, pose, i); drawModel(pen, v, WAVING[i], pose); } };
    };
    const layer = (...items: Item[]) => items.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    // Our own platform, once the train is beside it, hides its wheels; whatever is left of the train or ahead of it is there before it.
    const ours = () => {
      quay(c, LIP, LIP + DEEP);
      layer(...([[1283, 3.4, 0, 190], [1285, 4.1, 2, 150], [1301, 3.3, 1, 204], [1316, 3.6, 2, 176], [1317.6, 3.2, 0, 192], [1333, 3.3, 1, 186], [1349, 3.9, 0, 206], [1350.4, 3.2, 2, 184], [1366, 3.4, 1, 190], [1388, 7.4, 0, 20], [1391, 8.4, 2, 12]] as const).map(([d, x, i, a]) => there(d, x, i, a)),
        waves(1399.2, 3.1, 2, 196), there(1400.6, 3.9, 1, 190, (at, a) => garland(c, at, a)), waves(1402.2, 3.2, 0, 200));
    };
    const [arriving, beside_it] = [s > 1070, s + NOSE > START];
    if (arriving) {
      stand(c, LAST, 'to').draw();
      quay(c, -SPAN, -SIDE - LIP);
      pen.path(stop(c, -SIDE), 'side');
      layer(...Array.from({ length: 6 }, (_, i) => on(SLOW, 1392 - i * 23, -SIDE, 0, RAIL)), on(BUFFERS, STOPS + NOSE + 0.6, -SIDE, 0, 0));
      quay(c, -LIP - DEEP, -LIP);
      quay(c, SIDE + LIP, SPAN);
      crossing(c);
      layer(...waiting(c, { from: 1250, until: 1400, z: -3, deep: -5.6, seed: 12, every: 2.8, far: 90 }), ...waiting(c, { from: CROSSING + 3, until: WALL - 3, z: -19, deep: 38, seed: 7, every: 1.1, far: 90 }),
        on(KIOSK, 1318, -7.6), on(TROLLEY, 1372, -5.6, 8), ...[1280, 1340].map((d) => on(BENCH, d, -6.4, 180)),
        ...[0, SIDE].map((x) => on(BUFFERS, STOPS + NOSE + 0.6, x, 0, 0)));
      if (!beside_it) ours();
    }
    const out = !indoors || along < HALL + 40;
    // What stands by the line is gone by the time it would be a speck.
    const rise = 1 - soft(part(high, 0, 0.5));
    const green = high < 0.5 ? plants(c, [
      { kinds: ['round', 'palm', 'banyan'], every: 15, z: -26, wide: 14, tall: [5 * rise, 8 * rise], seed: 29, clear: [[CITY - 20, CITY + 44], [-60, 60], [70, 490], [925, 1e4]] },
      ...(s < 0 ? VERGE(17, -4.6, 4.6).map((r) => ({ ...r, tall: [r.tall[0] * rise, r.tall[1] * rise] as [number, number] })) : []),
      ...(s < 0 ? [{ kinds: ['round', 'neem', 'banyan', 'palm'] as Plant[], every: 14, z: 34, wide: 26, tall: [6 * rise, 10 * rise] as [number, number], seed: 31, gaps: 0.4, herd: 3 }] : []),
    ]) : [];
    if (high > 0) {
      const items = [...green, ...overhead(c, { side: -1, until: YARD + 46, alpha: Math.max(0.001, 1 - part(high, 0, 0.4)) })];
      if (high < 0.5) items.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
      MAP.line(c, high);
      if (say > 0) pen.word('The whole railway was one line', [m, 0, 0, m, w / 2, base], 'word', say);
    } else express(c, [
      ...(low ? [{ p: road.side(s, -2, 0), depth: 1e9, draw: again }] : []),
      ...overhead(c, { side: -1, until: YARD + 46 }), ...overhead(c, { side: 0, from: YARD + 46, until: 1348 }),
      ...(q > 0.8 && out ? city(c) : []), ...signals(c, [880, 1010, 1150], -3.1),
      ...green,
      ...[1100, 1148, 1196].map((d) => ({ ...on(PORTAL, d, 0, 0, 0), p: road.side(d, 0, 7.4) })),
    ]);
    if (arriving && beside_it) ours();
    if (wet) parapet(c, z, 1 - part(high, 0, 0.3));
    // The board you come from is before all of it, until you are past.
    if (q < 0.2 && high < 0.3) stand(c, FLAPS_2, 'from').draw();
  },
};
