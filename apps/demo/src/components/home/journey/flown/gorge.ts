import { airship, lcd } from '../aloft';
import { facet, hash, thin } from '../built';
import type { Ctx, Scene } from '../film';
import { type Item, makeRoad, type Road } from '../land';
import { plant, type Plant } from '../plants';
import { posters } from '../posters';
import { paint, smoke } from '../props';
import { drawModel, model, type Pose, type Solid, steps } from '../solid';
import { DEG, face, lerp, part, soft, trace, type P2, type P3, type Pen, type View } from '../stage';
import { airs, hung, spotted, type Spot } from './air';
import { clouds, land } from './below';
import { flyKite, greatKite, kiteAt } from './kites';

/* ── 4. Down a gorge, and out of it to an airship ──────────────────────── */

/** How deep the river has cut. The way is on its bed, and the land it cut through is at nought. */
const DEEP = 84;
const sunk = (r: Road): Road => ({ length: r.length, at: (s) => { const { p, h } = r.at(s); return { p: [p[0], p[1] - DEEP, p[2]], h }; }, side: (s, z, y = 0) => r.side(s, z, y - DEEP) });
/** Right, left, and then straight, so that you see what it goes through long before you do. */
const road = sunk(makeRoad(1100, (s) => (s > 60 && s < 320 ? 0.46 * Math.sin(((s - 60) / 260) * 2 * Math.PI) : 0)));

/** From the bed to the edge: how high each step of the wall is, how far back it stands, and how rough it is. */
const LEVELS: [y: number, out: number, rough: number][] = [[0, 0, 5], [19, 3, 3], [21, 8.5, 3.4], [45, 12, 3.2], [47.5, 18.5, 4], [75, 22, 3.4], [84, 27, 5]];
const SEG = 19;
/** Half as wide as its bed is. */
const bed = (s: number) => 17 + 4 * Math.sin(s / 71 + 1) + 34 * soft(part(s, 470, 620));
const edge = (k: number, side: number, i: number, y = LEVELS[i][0]): P3 => {
  const [, out, rough] = LEVELS[i];
  return road.side(k * SEG, side * (bed(k * SEG) + out + rough * (hash(k * 5.7 + side * 31 + Math.floor(i / 2) * 13) - 0.5) * 2), y);
};
type Wall = { mid: P3; quads: { pts: P3[]; n: P3; d: number; ink: 'cliff' | 'rock' | 'top' }[]; rim: P3[]; more: P3[][]; steps: P3[][] };
const WALLS = new Map<string, Wall>();
/** One piece of one wall. */
const wall = (k: number, side: number): Wall => {
  const key = `${k} ${side}`;
  let w = WALLS.get(key);
  if (w) return w;
  const at = LEVELS.map((_, i) => [edge(k, side, i), edge(k + 1, side, i)]);
  const inside = road.side((k + 0.5) * SEG, side * 200, 30);
  const quads = LEVELS.slice(1).map((_, i) => {
    const pts = [at[i][0], at[i][1], at[i + 1][1], at[i + 1][0]];
    const { n, d } = facet(pts, inside);
    // Lit from the left and from above; a step is lighter than what goes up from it.
    return { pts, n, d, ink: i % 2 ? 'top' as const : n[0] * -0.5 + n[2] * 0.6 > 0.05 ? 'cliff' as const : 'rock' as const };
  });
  const between = (i: number, u: number, q: number): P3 => { const [a, b] = [at[i], at[i + 1]].map(([p, o]): P3 => [lerp(p[0], o[0], u), lerp(p[1], o[1], u), lerp(p[2], o[2], u)]); return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; };
  // Its layers, and cracks that go down through some of them.
  const more = [0, 2, 4].flatMap((i) => [0.3, 0.62].map((q, j) => { const o = (hash(k * 3 + i + j) - 0.5) * 0.14; return [between(i, 0, q + o), between(i, 0.5, q + o * 0.3), between(i, 1, q + (hash((k + 1) * 3 + i + j) - 0.5) * 0.14)]; }));
  for (const i of [0, 2, 4]) if (hash(k * 7 + i + side) > 0.45) { const u = 0.2 + 0.6 * hash(k + i * 3); more.push([between(i, u, 1), between(i, u + 0.05, 0.6), between(i, u - 0.03, 0.25)]); }
  WALLS.set(key, w = { mid: road.side((k + 0.5) * SEG, side * (bed(k * SEG) + 12), 40), quads, rim: [at[6][0], at[6][1], edge(k + 1, side * 1, 6), edge(k, side, 6)], more, steps: at.slice(1).map((p) => p) });
  return w;
};
/** Nothing is ploughed as near to the edge as this. */
const kept = ([x, , z]: P3) => { for (let s = -240; s < 1300; s += 40) { const { p } = road.at(s); if ((p[0] - x) ** 2 + (p[2] - z) ** 2 < 215 ** 2) return true; } return false; };
/** The bed of it, and the water. */
const drawBed = (pen: Pen, v: View, t: number, from: number, to: number) => {
  const run = steps(from, to, Math.round((to - from) / SEG));
  const bank = (q: number) => run.map((k) => road.side(k * SEG, q * (bed(k * SEG) * 0.64 + 3.4 * Math.sin(k * 0.9 + q)), 0.05));
  const [l, r] = [bank(-1), bank(1)];
  pen.path(face(v, [...run.map((k) => road.side(k * SEG, -bed(k * SEG) - 8, 0)), ...run.map((k) => road.side(k * SEG, bed(k * SEG) + 8, 0)).reverse()]), 'field');
  pen.path(face(v, [...l, ...r.reverse()]), 'glass');
  pen.path(trace(v, l) + trace(v, bank(1)), 'detail', 0.8);
  let d = '';
  for (let i = 0; i < 90; i++) {
    const s = from * SEG + ((i * 47 + t * 9 * (0.7 + 0.6 * hash(i))) % ((to - from) * SEG));
    const z = (hash(i * 3 + 2) - 0.5) * 1.06 * bed(s);
    d += trace(v, [0, 4, 9, 15].map((o) => road.side(s + o, z + 0.7 * Math.sin((s + o) / 5 + i), 0.08)));
  }
  pen.path(d, 'thin', 0.5);
};
const SCRUB: Plant[] = ['bush', 'palm', 'bush', 'round', 'grass'];
/** Its walls, piece by piece, with what grows on their steps. */
const gorge = (c: Ctx): Item[] => {
  const { pen, v, w, s } = c;
  const [from, to] = [Math.floor((s - 150) / SEG), Math.ceil((s + 560 * (1 - pen.lite * 0.16)) / SEG)];
  drawBed(pen, v, c.t, from, to);
  const { eye } = v;
  const out: Item[] = [];
  for (let k = from; k < to; k++) for (const side of [-1, 1]) {
    const p = wall(k, side);
    const depth = v.turn(p.mid)[2];
    if (depth > v.near + 60) continue;
    out.push({ depth, draw: () => {
      if (eye[1] > 0.5) {
        // The land it is cut into hides what is further down from here.
        const [a, b] = p.rim;
        const [e, f] = [road.side((k + 1) * SEG, side * 150, DEEP), road.side(k * SEG, side * 150, DEEP)];
        pen.path(face(v, [a, b, e, f]), 'earth');
      }
      const ways: Record<'cliff' | 'rock' | 'top', string> = { cliff: '', rock: '', top: '' };
      let [seen, lines] = [0, ''];
      p.quads.forEach(({ pts, n, d, ink }, i) => {
        if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] <= d) return;
        ways[ink] += face(v, pts);
        seen |= 1 << i;
        lines += trace(v, p.steps[i]);
        if (hash(k * 9 + side + i) > 0.3) lines += trace(v, [pts[0], pts[3]]);
      });
      if (!seen) { pen.path(trace(v, [p.rim[0], p.rim[1]]), 'detail'); return; }
      for (const ink of ['rock', 'cliff', 'top'] as const) pen.path(ways[ink], ink);
      if (depth > -330) pen.path(p.more.map((l) => trace(v, l)).join(''), 'thin', 0.55);
      pen.path(lines, 'detail', part(depth, -640, -240) * 0.6 + 0.4);
    } });
    // On the steps, and at the water.
    if (depth > -260) for (const i of [0, 2, 4, 6]) {
      const n = k * 11 + i * 3 + side;
      if (hash(n) < (i === 6 ? 0.45 : 0.62)) continue;
      const kind = SCRUB[Math.floor(hash(n + 1) * SCRUB.length)];
      const [a, b] = [edge(k, side, i), edge(k + 1, side, i)];
      const u = hash(n + 2);
      const it = plant(pen, v, w, kind, Math.floor(hash(n + 5) * 500), [lerp(a[0], b[0], u), a[1], lerp(a[2], b[2], u)], kind === 'palm' ? 7 : kind === 'round' ? 6 : kind === 'grass' ? 1.4 : 2.4);
      if (it) out.push(it);
    }
  }
  return out;
};

/** Water over the edge and down all of it, by way of its steps. */
const falls = (c: Ctx, s: number, side: number, wide: number): Item[] => {
  const { pen, v, t } = c;
  const k = s / SEG;
  const [i, f] = [Math.floor(k), k - Math.floor(k)];
  /** On the wall there, and a little out from it. */
  const way = [6, 5, 4, 3, 2, 1, 0].map((l): P3 => { const [a, b] = [edge(i, side, l), edge(i + 1, side, l)]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; });
  const { h } = road.at(s);
  const [cx, cz] = [Math.cos(h * DEG), Math.sin(h * DEG)];
  const out = side > 0 ? 1 : -1;
  const at = (q: number, u: number, off: number): P3 => {
    const e = q * (way.length - 1);
    const n = Math.min(way.length - 2, Math.floor(e));
    const g = e - n;
    const [a, b] = [way[n], way[n + 1]];
    // It leaves each step in a curve.
    const leap = off + 1.6 * Math.sqrt(g) * (n % 2 ? 0.4 : 1);
    return [lerp(a[0], b[0], g) + cx * u + cz * leap * out, lerp(a[1], b[1], g), lerp(a[2], b[2], g) + cz * u - cx * leap * out];
  };
  // Right after the piece of the wall it comes down.
  const depth = v.turn(wall(i, side).mid)[2] + 0.01;
  return [{ depth, draw: () => {
    const w = (q: number) => wide * (0.55 + 0.6 * q);
    const run = steps(0, 1, 30);
    pen.path(face(v, [...run.map((q) => at(q, -w(q), 0.4)), ...run.map((q) => at(q, w(q), 0.4)).reverse()]), 'leaf-lit');
    let d = '';
    for (let n = 0; n < 36; n++) {
      const [u, q0, long] = [(hash(n) - 0.5) * 1.9, (hash(n + 50) + t * (0.16 + 0.07 * hash(n + 9))) % 1.15 - 0.1, 0.1 + 0.13 * hash(n + 70)];
      const pts = steps(Math.max(0, q0), Math.min(1, q0 + long), 5).map((q) => at(q, u * w(q), 0.5));
      if (q0 + long > 0) d += trace(v, pts);
    }
    pen.path(d, 'detail', 0.7);
    pen.path(trace(v, run.map((q) => at(q, -w(q), 0.4))) + trace(v, run.map((q) => at(q, w(q), 0.4))), 'detail');
    // What comes up from where it ends.
    const o = at(1, 0, 3);
    const [r, i0, j0] = [wide * 1.1, cx, cz];
    pen.path([-1.5, -0.6, 0.35, 1.3].map((u, n) => { const q = r * (0.9 + 0.12 * Math.sin(t * 1.7 + n * 2)); return trace(v, steps(200, -20, 9).map((a): P3 => [o[0] + i0 * (u * r + q * Math.cos(a * DEG)), o[1] + q * 0.7 * Math.max(0, Math.sin(a * DEG)), o[2] + j0 * (u * r + q * Math.cos(a * DEG))])); }).join(''), 'detail', 0.7);
  } }];
};

/** A bridge nobody built: the river has gone through under it. */
const ARCH = model(() => {
  const half = 52;
  const [top, foot] = [[-7, -2, -5, -1, -3, -8], 11];
  const over = steps(-half, half, 10).map((x, i): P2 => [x, DEEP + top[i % 6] - 1.5]);
  const under = steps(180, 0, 12).map((a, i): P2 => [33 * Math.cos(a * DEG) + (i % 2 ? 0.8 : -0.6), 22 + 36 * Math.sin(a * DEG) ** 0.82 + (i % 3 ? 0 : -1.4)]);
  const ring: P2[] = [[-half, 14], ...over, [half, 14], ...[...under].reverse()];
  const inside: P3 = [0, 66, 0];
  const front = facet(ring.map(([x, y]): P3 => [x, y, foot]), [0, 66, 0], 'side');
  const back = facet(ring.map(([x, y]): P3 => [x, y, -foot]), [0, 66, 0], 'side');
  const layer = (z: number) => [31, 40, 49, 61, 68, 74].map((y, i) => { const reach = y < 58 ? 33 * Math.sqrt(Math.max(0, 1 - ((y - 22) / 36) ** 2)) + 1.4 : 0; return [-1, 1].map((q) => thin([q * half, y + (i % 2), z], [q * lerp(reach, half, 0.5), y - 1, z], [q * reach, y + 0.6, z])); }).flat();
  front.strokes.push(...layer(foot + 0.01).map(({ pts }) => ({ pts, ink: 'thin' as const })), ...[-24, -11, 7, 19].map((x, i) => ({ pts: [[x, 81, foot + 0.01], [x + 1.4, 73, foot + 0.01], [x - 0.6, 65 - i, foot + 0.01]] as P3[], ink: 'thin' as const })), { pts: [...ring, ring[0]].map(([x, y]): P3 => [x, y, foot]), ink: 'line' as const });
  const below = under.slice(1).map((p, i) => { const q = under[i]; return facet([[q[0], q[1], foot], [p[0], p[1], foot], [p[0], p[1], -foot], [q[0], q[1], -foot]], [q[0] * 1.25, q[1] + 14, 0], i > 5 ? 'side' : 'end'); });
  below.forEach((f, i) => f.strokes.push({ pts: [[under[i][0], under[i][1], foot], [under[i][0], under[i][1], -foot]], ink: 'thin' }));
  const above = over.slice(1).map((p, i) => { const q = over[i]; const f = facet([[q[0], q[1], foot], [p[0], p[1], foot], [p[0], p[1], -foot], [q[0], q[1], -foot]], inside, 'top'); f.strokes.push({ pts: [[q[0], q[1], -foot], [p[0], p[1], -foot]], ink: 'line' }); return f; });
  return [{ faces: [back, ...below, ...above, front] }] satisfies Solid[];
}, 104, 84);

/* ── A word in the smoke ───────────────────────────────────────────────── */

const bow = (x: number, y: number, rx: number, ry: number, from: number, to: number, n = 14): P2[] => steps(from, to, n).map((a): P2 => [x + rx * Math.cos(a * DEG), y + ry * Math.sin(a * DEG)]);
/** Letters as one would fly them, in strokes; and how wide each is, in its own height. */
const HAND: Record<string, [wide: number, strokes: P2[][]]> = {
  0: [0.72, [bow(0.3, 0.5, 0.28, 0.5, 90, 450, 26)]], 1: [0.46, [[[0.02, 0.76], [0.26, 1], [0.26, 0]]]],
  2: [0.7, [[...bow(0.29, 0.72, 0.27, 0.28, 165, -35), [0.02, 0], [0.58, 0]]]], 3: [0.7, [[...bow(0.27, 0.76, 0.25, 0.24, 150, -80, 12), ...bow(0.27, 0.27, 0.29, 0.27, 80, -150)]]],
  4: [0.74, [[[0.44, 0], [0.44, 1], [0.02, 0.3], [0.62, 0.3]]]], 5: [0.7, [[[0.54, 1], [0.1, 1], [0.06, 0.56], ...bow(0.27, 0.32, 0.29, 0.32, 118, -140)]]],
  6: [0.72, [[[0.46, 1], [0.12, 0.56], ...bow(0.3, 0.3, 0.28, 0.3, 160, 520, 24)]]], 7: [0.68, [[[0.02, 1], [0.58, 1], [0.2, 0]]]],
  8: [0.7, [bow(0.29, 0.75, 0.23, 0.25, -90, 270, 20), bow(0.29, 0.26, 0.28, 0.26, 90, 450, 22)]], 9: [0.72, [[...bow(0.3, 0.7, 0.28, 0.3, -20, 340, 24), [0.42, 0.3], [0.16, 0]]]],
  '.': [0.3, [bow(0.08, 0.05, 0.045, 0.045, 0, 360, 8)]], ' ': [0.34, []],
  K: [0.76, [[[0.05, 1], [0.05, 0]], [[0.58, 1], [0.05, 0.42]], [[0.22, 0.6], [0.62, 0]]]], B: [0.72, [[[0.05, 0], [0.05, 1], ...bow(0.3, 0.76, 0.24, 0.24, 90, -90, 10), [0.05, 0.52]], [[0.3, 0.52], ...bow(0.3, 0.26, 0.29, 0.26, 90, -90, 12), [0.05, 0]]]],
};
/** So much of a line. */
const upTo = (pts: P3[], q: number): P3[] => { const e = q * (pts.length - 1); const n = Math.floor(e); return n >= pts.length - 1 ? pts : [...pts.slice(0, n + 1), [0, 1, 2].map((i) => lerp(pts[n][i], pts[n + 1][i], e - n)) as P3]; };
/** It is there as far as the plane has come: written on the way, in the plane's own height. */
const wordOf = (c: Ctx, text: string, from: number, tall: number, base: number, gone: number): { until: number; item: Item } => {
  const { pen, v } = c;
  let x = 0;
  let d = '';
  for (const ch of text) {
    const [wide, strokes] = HAND[ch] ?? HAND[' '];
    const been = part(gone, from + x * tall, from + (x + wide) * tall);
    if (been > 0) strokes.forEach((pts, i) => { const q = part(been, i / strokes.length, (i + 1) / strokes.length); if (q > 0) d += trace(v, upTo(pts.map(([a, b]) => c.road.side(from + (x + a) * tall, c.scene.lane(from), base + b * tall)), q)); });
    x += wide;
  }
  const until = from + (x - 0.12) * tall;
  return { until, item: { depth: v.turn(c.road.side((from + until) / 2, 0, base))[2], draw: () => { pen.path(d, 'heavy'); } } };
};

/* ── The scene ─────────────────────────────────────────────────────────── */

const KITE_2: Spot = { s: 6, z: -46, y: DEEP + 40, turn: 52 };
/** It goes the way you go, a little slower, so it is a long time beside you. */
const shipAt = (s: number, t: number): Pose => {
  const d = s + [[-80, 560], [420, 210], [620, 52], [700, 6], [800, -30], [900, -60]].reduce((a, [k, g], i, l) => (s >= k && i < l.length - 1 ? lerp(g, l[i + 1][1], part(s, k, l[i + 1][0])) : a), 560);
  const p = road.side(d, -104, DEEP + 62);
  return { at: [p[0], p[1] + 0.8 * Math.sin(t * 0.22) * (1 - part(s, 720, 800)), p[2]], heading: road.at(d).h, pitch: 0.7 * Math.sin(t * 0.17) * (1 - part(s, 720, 800)) };
};
const TEXT = 612;
const ARCH_AT = 428;
export const GORGE: Scene = {
  id: 'pass', road, lane: () => 0, lean: 58,
  run: [[0, -84], [0.1, -14], [0.6, 520], [0.74, 672], [0.88, 760], [1, 812]],
  high: (s) => lerp(lerp(DEEP + 40, 33, soft(part(s, -20, 170))), DEEP + 52, soft(part(s, 420, 600))),
  stops: [[0.52, 'A bridge nobody built', ARCH_AT], [1, 'Weighed in the air', 812]],
  late: 0.15,
  keys: [
    { q: 0.1, at: [4, -4, 0], yaw: 66, pitch: 30, dist: 58, size: 21, cx: 0.5, cy: 0.48 },
    { q: 0.2, at: [6, 0, 0], yaw: 82, pitch: 24, dist: 34, size: 38, cx: 0.5, cy: 0.56 },
    { q: 0.33, at: [4, 1, 0], yaw: 92, pitch: 9, dist: 29, size: 40, cx: 0.5, cy: 0.6 },
    { q: 0.47, at: [4, 1, 0], yaw: 90, pitch: 3, dist: 29, size: 38, cx: 0.5, cy: 0.64 },
    { q: 0.6, at: [2, 2, -3], yaw: 62, pitch: -4, dist: 40, size: 32, cx: 0.52, cy: 0.56 },
    { q: 0.72, at: [-23, 3, -4], yaw: 14, pitch: 5, dist: 78, fit: 64, size: 14.4, cx: 0.52, cy: 0.62 },
    { q: 0.83, at: [-58, 5, -34], yaw: 5, pitch: 4, dist: 104, size: 11.4, cx: 0.5, cy: 0.56 },
  ],
  from: (r) => hung(kiteAt(road, KITE_2, posters.time, 1), greatKite(r.shape).face),
  to: (r, _, s) => hung(shipAt(s, posters.time), airship(r.shape).face),
  draw: (c) => {
    const { s, q, pen, v } = c;
    airs(c);
    lcd.big = `${c.facts.gsapKb} KB`;
    lcd.small = 'GSAP + SCROLLTRIGGER + DRAWSVG';
    lcd.on = 1 - part(q, 0.85, 0.92);
    const trees = land(c, { seed: 4, birds: true, bare: kept, road: false, sun: [24, 20] });
    const all: Item[] = [...trees, ...gorge(c)];
    if (s < 90) { const o = spotted(road, { ...KITE_2, y: DEEP }).at(-30, 26); all.push(...flyKite(c, kiteAt(road, KITE_2, c.t, 1), 'from', o)); }
    if (s < 460) all.push(...falls(c, 218, -1, 5.4), ...falls(c, 352, 1, 3));
    const arch = road.at(ARCH_AT);
    if (s < ARCH_AT + 16) all.push({ depth: v.turn([arch.p[0], arch.p[1] + 70, arch.p[2]])[2], draw: () => drawModel(pen, v, ARCH, { at: arch.p, heading: arch.h - 90 }) });
    const word = wordOf(c, `${c.facts.kb} KB`, TEXT, 9.6, GORGE.high!(TEXT) - 3.6, s - 11);
    if (s > TEXT) { smoke.gap = [TEXT - 2.4, Math.min(word.until + 1.6, Math.max(TEXT, s - 11))]; all.push(word.item); }
    const [ship, pose] = [airship(c.shape), shipAt(s, c.t)];
    all.push({ depth: v.turn(pose.at)[2], draw: () => { drawModel(pen, v, ship.model, pose); c.lift('to'); } });
    paint(c, [...all, ...clouds(c, { every: 130, seed: 4, y: [DEEP + 66, DEEP + 120], z: [150, 360], r: [30, 60], from: 60 })]);
  },
};
