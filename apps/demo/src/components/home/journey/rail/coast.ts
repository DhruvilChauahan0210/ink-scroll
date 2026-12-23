/* ── 1. Out of the city along the sea, to a station on the shore ── */

import { box, hash, lines, pane, prism, thin, turned, uprights, wire } from '../built';
import { draw, shell, stroke } from '../cars/shell';
import { cluster } from '../city';
import { through, type Ctx, type Scene } from '../film';
import { bearing, drawBirds, drawClouds, drawEarth, drawFields, drawSun, type Item, makeRoad } from '../land';
import { plant } from '../plants';
import { paint, plants, small, smaller, stand, type Stand, surfaceOf, thing } from '../props';
import { drawModel, model, type Model, type Pose, type Solid, steps } from '../solid';
import { clamp, DEG, face, hull, lerp, part, poly, soft, trace, type P2, type P3, type View } from '../stage';
import { BIKE, SCOOTER, WALKERS } from '../street';
import { AUTO, BUS, SALOON } from '../traffic';
import { shade } from './haul';
import { RAIL } from './seat';
import { BENCH, canopy, DECK, LAMP, LAMP_CLOCK, LIP, nameBoard, nearZ, platform, PLINTH, signals, waiting } from './station';
import { ahead, drawTrack, nearest, overhead } from './track';

export const NAME: Stand = { what: nameBoard, s: 412, z: 11, turn: 84 };
/** The road over the line; and the platform, between the line and the water. */
const CROSS = 178;
const [FROM, UNTIL] = [238, 396];
/** A thing of many small parts, drawn in a few strokes for as long as nobody is near. */
const few = (make: () => Solid[], long: number, tall: number) => model(() => cluster(make(), { loose: 58 }), long, tall);
const solids = (t: Model['tree']): Solid[] => (Array.isArray(t) ? t : [...solids(t.back), ...solids(t.front)]);
/**
 * A thing as it is, only drawn in a few strokes: from as far as you would not see
 * one part of it through another. Its body goes in one piece, after the wheels of
 * its far side and before those of its near one.
 */
const flat = (m: Model): Model => {
  const on = (side: number) => solids(m.tree).filter((q) => q.wheel && Math.sign(Math.round(q.wheel.hub[2] * 10)) === side);
  const coarse = (q: Solid): Solid => ({ ...q, faces: q.faces.map((g) => ({ ...g, strokes: g.strokes.filter((l) => l.pts.length > 2 || Math.hypot(...[0, 1, 2].map((i) => l.pts[0][i] - l.pts[1][i])) > 0.42) })) });
  const body = model(() => cluster(solids(m.tree).filter((q) => !q.wheel).map(coarse)), m.long, m.tall);
  const at = (d: number) => ({ n: [0, 0, 1] as P3, d });
  let tree: Model['tree'] | undefined;
  return {
    get tree() { return (tree ??= { ...at(0.4), back: { ...at(-0.4), back: on(-1), front: [...on(0), ...solids(body.tree)] }, front: on(1) }); },
    long: m.long, tall: m.tall, ahead: (left) => m.ahead(left) && body.ahead(left),
  };
};
const FLAT = new Map([BUS, SALOON, AUTO, SCOOTER, BIKE].map((m): [Model, Model] => [m, flat(m)]));
const waits = (c: Ctx, m: Model, s: number, z: number, turn: number) => (small(c, c.road.side(s, z), m === BUS ? 36 : 27) ? thing(c, FLAT.get(m)!, s, z, turn) : smaller(c, m, s, z, turn));
/** A place to stand on, and after it whatever stands there. */
const upon = (floor: Item, on: Item[]): Item => ({ ...floor, draw: () => { floor.draw(); on.sort((a, b) => a.depth - b.depth).forEach((i) => i.draw()); } });

const ROAD = makeRoad(440, (s) => (s < 60 ? 0 : 0.1 * Math.sin((s - 60) / 60)), undefined, 420);

/* ── Where the land stops ──────────────────────────────────────────────── */

/** How far under the track the water is. */
const SEA = -2.4;
/** How far from the track the water is, along it: away from the city's end of it, then right beside it, and out round the platform and the cape after that. */
const SHORE: [s: number, z: number][] = [[-420, 124], [-60, 56], [6, 43], [66, 12], [80, 4.9], [212, 4.9], [226, 11.7], [380, 11.7], [396, 21], [430, 24], [462, 13], [500, 5.4], [640, 5.4], [760, 9], [1400, 9]];
const shoreAt = (s: number) => through(SHORE, s);
/** Sand, where there is no wall: how wide it is. */
const sandAt = (s: number) => 12 * Math.max(1 - soft(part(s, 62, 80)), soft(part(s, 640, 760)));
/** Everything the coast is drawn from, once: the water's edge, the top of the sand or of the wall over it. */
type Rim = { s: number; foot: P3; top: P3; lip: P3; sand: number };
const rim = (s: number): Rim => { const [z, w] = [shoreAt(s), sandAt(s)]; return { s, foot: ROAD.side(s, z, SEA), top: ROAD.side(s, z - w, lerp(0.5, 0, part(w, 0, 2))), lip: ROAD.side(s, z - w - 0.55, lerp(0.5, 0, part(w, 0, 2))), sand: w }; };
const RIMS = [...steps(-420, 60, 60), ...steps(62, 480, 209), ...steps(488, 1400, 76)].map(rim);
/** Where the water begins there, by how far along the world's x: the coast never turns back on itself. */
const wet = (x: number) => { let [a, b] = [0, RIMS.length - 1]; if (x <= RIMS[0].foot[0]) return RIMS[0].foot[2]; while (b - a > 1) { const m = (a + b) >> 1; if (RIMS[m].foot[0] > x) b = m; else a = m; } const [p, q] = [RIMS[a].foot, RIMS[b].foot]; return lerp(p[2], q[2], clamp((x - p[0]) / (q[0] - p[0] || 1))); };
/** On the compass: from the way the coast goes round to where it came from, it is all sea. */
const [AWAY, BACK] = [9, 170];

/* ── Far off ───────────────────────────────────────────────────────────── */

const swell = (x: number, seed: number) => { const k = Math.floor(x); return lerp(hash(k + seed * 57), hash(k + 1 + seed * 57), soft(x - k)); };
/** How much there is of the hills in a direction: none over the water. */
const ashore = (a: number) => { const b = ((((a - BACK) % 360) + 360) % 360) - 360 + BACK; return soft(part(AWAY - b, 0, 17)) * soft(part(b - BACK + 360, 0, 17)); };
/** The hills behind this coast: flat on top, with steps in their sides, and lower where they come down to the sea. */
const ghats = (c: Ctx, tall: number) => {
  const { pen, v, w } = c;
  const [mid, half] = [bearing(v), Math.min(80, (Math.atan(w / 2 / (v.shot.scale * v.shot.dist)) / DEG) * 1.25 + 4)];
  ([[2400, 430, 0.055, 0.3], [1500, 190, 0.075, 0.5]] as const).forEach(([R, H, f, line], n) => {
    const at = (a: number, y: number): P3 => [v.eye[0] + R * Math.cos(a * DEG), y, v.eye[2] + R * Math.sin(a * DEG)];
    const top = (a: number) => {
      const q = (0.72 * swell(a * f, n + 3) + 0.28 * swell(a * f * 2.7, n + 9)) * 3.6;
      return ((Math.floor(q) + soft(part(q - Math.floor(q), 0.5, 1)) + 0.3 * swell(a * 0.9, n)) / 3.6) * H * tall * ashore(a);
    };
    const [from, to] = [Math.floor((mid - half) / 0.8), Math.ceil((mid + half) / 0.8)];
    const as = Array.from({ length: to - from + 1 }, (_, i) => (from + i) * 0.8);
    const ridge = as.map((a) => at(a, top(a)));
    pen.path(face(v, [...ridge, at(as[as.length - 1], 0), at(as[0], 0)]), n ? 'ridge-1' : 'ridge-0');
    // Its beds of rock, as far up as there is any hill.
    if (pen.lite < 2) pen.path([0.36, 0.64].map((q) => { let d = ''; let run: P3[] = []; for (const a of as) { const y = H * tall * q * 0.8; if (top(a) > y + 4) run.push(at(a, y + 3 * Math.sin(a * 0.7))); else { if (run.length > 2) d += trace(v, run); run = []; } } return d + (run.length > 2 ? trace(v, run) : ''); }).join(''), 'thin', line * 0.7);
    pen.path(trace(v, ridge.filter((p) => p[1] > 0.5)), 'line', line);
  });
};
/** Palms, crown against crown, along the land's own part of the horizon; and the city, where the line comes from. */
const groves = (c: Ctx, tall: number) => {
  const { pen, v, w } = c;
  const [mid, half] = [bearing(v), Math.min(80, (Math.atan(w / 2 / (v.shot.scale * v.shot.dist)) / DEG) * 1.25 + 4)];
  const at = (a: number, y: number, R = 640): P3 => [v.eye[0] + R * Math.cos(a * DEG), y, v.eye[2] + R * Math.sin(a * DEG)];
  const pts: P3[] = [];
  const [from, to] = [Math.floor((mid - half) / 1.1), Math.ceil((mid + half) / 1.1)];
  let panes = '';
  for (let i = from; i <= to; i++) {
    const [a, r] = [i * 1.1, (k: number) => hash(i * 5 + k)];
    const there = ashore(a);
    const town = part(Math.cos((a - 196) * DEG), 0.86, 0.95);
    if (town > 0 && there > 0.05) {
      const h = lerp(10, 46, r(0) ** 1.6) * there * tall * lerp(0.4, 1, town);
      pts.push(at(a, 0), at(a, h), at(a + 0.8, h), at(a + 0.8, h * 0.72), at(a + 1.1, h * 0.72));
      for (let y = 4; y < h - 3; y += 5) for (const u of [0.18, 0.4, 0.62]) if (hash(i * 13 + y + u * 90) > 0.62) panes += trace(v, [at(a + u, y), at(a + u + 0.09, y)]);
      continue;
    }
    const h = (9 + 8 * r(0) + 4 * Math.sin(i * 0.31)) * there * tall;
    pts.push(at(a, h * 0.6), at(a + 0.16, h * 0.9), at(a + 0.44, h), at(a + 0.8, h * 0.86), at(a + 1, h * 0.64));
  }
  pen.path(face(v, [...pts, at((to + 1) * 1.1, 0), at(from * 1.1, 0)]), 'leaf-far');
  pen.path(panes, 'detail', 0.7);
};

/* ── The sea ───────────────────────────────────────────────────────────── */

/** Where the sun is over it. */
const SUN: P2 = [48, 2.7];
/** The water: to the horizon, with its swell, and the sun's own road on it. */
const water = (c: Ctx, sky: number) => {
  const { pen, v, w, h, t } = c;
  const { eye } = v;
  const arc = steps(AWAY, BACK, 23).map((a): P3 => [eye[0] + 3e4 * Math.cos(a * DEG), SEA, eye[2] + 3e4 * Math.sin(a * DEG)]);
  pen.path(face(v, [...RIMS.map((r) => r.foot), ...arc]), 'glass');
  pen.path(trace(v, arc), 'detail', 0.75);
  /** What moves on it: a short crest, along the coast. */
  const crest = (x: number, z: number, long: number, lift: number) => trace(v, (lift ? [-1, -0.7, -0.35, 0, 0.35, 0.7, 1] : [-1, 0, 1]).map((u): P3 => [x + u * long, SEA + lift * (1 - u * u), z + long * 0.16 * u * u]));
  const seen = (x: number, z: number) => { const q = v.turn([x, SEA, z]); if (q[2] > v.near - 2) return false; const [px, py] = v.flat(q); return px > -80 && px < w + 80 && py < h + 60; };
  const [near, far] = [['', ''], ['', '']];
  ([[5.5, 0, 46], [13, 40, 150], [38, 140, 460], [110, 430, 1700]] as const).forEach(([g, r0, r1], n) => {
    if (pen.lite > 1 && !n) return;
    for (let i = Math.floor((eye[0] - r1) / g); i * g < eye[0] + r1; i++) for (let j = Math.floor((Math.max(wet(eye[0]) - 40, eye[2] - r1)) / g); j * g < eye[2] + r1; j++) {
      const id = i * 17.3 + j * 31.1 + n * 7;
      if (hash(id) < 0.3) continue;
      // It rises, comes in a little, and is gone.
      const life = (t * lerp(0.12, 0.2, hash(id + 1)) + hash(id + 2)) % 1;
      const [x, z] = [(i + hash(id + 3)) * g, (j + hash(id + 4)) * g - life * 1.6];
      const off = Math.hypot(x - eye[0], z - eye[2]);
      if (off < r0 || off > r1 || z < wet(x) + 1.5 || !seen(x, z)) continue;
      const d = crest(x, z, g * lerp(0.16, 0.4, hash(id + 5)) * Math.sin(Math.PI * life), n < 2 ? 0.1 : 0);
      if (n < 2) near[hash(id + 6) > 0.62 ? 1 : 0] += d; else far[hash(id + 6) > 0.62 ? 1 : 0] += d;
    }
  });
  pen.path(far[0], 'thin', 0.55);
  pen.path(far[1], 'detail', 0.4);
  pen.path(near[0], 'thin', 0.8);
  pen.path(near[1], 'detail', 0.6);
  // Where the light lies on it: broader towards you, and never still.
  let glint = '';
  const [a, sun] = [SUN[0] * DEG, sky];
  if (sun > 0.02) for (let k = 0; k < 64; k++) {
    const r = 60 * 1.075 ** k * lerp(0.94, 1.06, hash(k + 0.5));
    if (r > 6000) break;
    for (let m = 0; m < 2; m++) {
      const id = k * 3.1 + m * 57;
      const u = (hash(id) - 0.5) * r * 0.11;
      const long = r * lerp(0.006, 0.026, hash(id + 1)) * (0.55 + 0.45 * Math.sin(t * lerp(1.2, 2.6, hash(id + 2)) + k));
      const p = (q: number): P3 => [eye[0] + r * Math.cos(a) - q * Math.sin(a), SEA, eye[2] + r * Math.sin(a) + q * Math.cos(a)];
      const o = p(u);
      if (o[2] < wet(o[0]) + 3) continue;
      glint += trace(v, [p(u - long), p(u + long)]);
    }
  }
  pen.path(glint, 'line', 0.85 * sun);
};
/** What rolls in: line after line of it, closer together and broken where it is shallow. */
const surf = (c: Ctx, mid: number) => {
  const { pen, v, t } = c;
  const lay = ['', '', ''];
  for (let k = 0; k < 5; k++) {
    const life = (t * 0.052 + k / 5) % 1;
    const d = 17 * (1 - life) ** 1.25 + 0.5;
    let run: P3[] = [];
    const put = () => { if (run.length > 1) lay[life > 0.8 ? 2 : life > 0.45 ? 1 : 0] += trace(v, run); run = []; };
    for (let s = Math.floor((mid - 90) / 1.2) * 1.2; s < mid + 190; s += Math.abs(s - mid) < 42 ? 1.2 : 3.6) {
      if (swell(s / 9, k + 40) < lerp(0.5, 0.2, life)) { put(); continue; }
      const z = shoreAt(s) + d + 0.9 * Math.sin(s / 7 + k * 2.4) + 0.3 * Math.sin(s / 3.1 + k);
      run.push(ROAD.side(s, z, SEA + 0.16 * Math.sin(Math.PI * life)));
    }
    put();
  }
  pen.path(lay[0], 'thin', 0.8);
  pen.path(lay[1], 'detail', 0.8);
  pen.path(lay[2], 'line');
};

/* ── Its edge ──────────────────────────────────────────────────────────── */

/** A boulder: a lump of points about its middle, and what is to be seen of it from anywhere. */
type Stone = { s: number; p: P3; pts: P3[]; r: number };
const stones: Stone[] = [];
for (let k = 0; k < 220; k++) {
  const s = 74 + k * 1.75;
  const z = shoreAt(s);
  if (s > 455 || sandAt(s) > 3 || Math.abs(s - CROSS) < 9) continue;
  for (const row of [0, 1]) {
    const n = k * 5.7 + row * 311;
    if (hash(n) < (row ? 0.42 : 0.12)) continue;
    const r = lerp(0.75, 1.6, hash(n + 1)) * (row ? 0.78 : 1);
    const p = ROAD.side(s + (hash(n + 2) - 0.5) * 1.2, z + 0.5 + row * 1.7 + hash(n + 3) * 1.1, SEA + r * lerp(0.1, 0.5, hash(n + 4)) + (row ? 0 : 0.35));
    stones.push({ s, p, r, pts: Array.from({ length: 9 }, (_, i): P3 => { const [a, e] = [(i * 137.5 + hash(n + i) * 50) * DEG, Math.asin(1 - (2 * (i + 0.5)) / 9)]; const q = r * lerp(0.66, 1.2, hash(n + i * 3 + 9)); return [p[0] + q * Math.cos(e) * Math.cos(a) * lerp(1, 1.5, hash(n + 6)), p[1] + q * Math.sin(e) * lerp(0.6, 1, hash(n + 7)), p[2] + q * Math.cos(e) * Math.sin(a)]; }) });
  }
}
const rocks = (c: Ctx, mid: number) => {
  const { pen, v, t } = c;
  const list = stones.filter((q) => q.s > mid - 60 && q.s < mid + 125).map((q) => ({ q, d: v.turn(q.p) })).filter(({ d }) => d[2] < v.near - 2).sort((a, b) => a.d[2] - b.d[2]);
  let foam = '';
  for (const { q } of list) { const u = q.r * (1.35 + 0.16 * Math.sin(t * 1.1 + q.s)); const o = hash(q.s) * 50; foam += trace(v, steps(o, o + 120, 6).map((a): P3 => [q.p[0] + u * 1.3 * Math.cos(a * DEG), SEA + 0.02, q.p[2] + u * 1.15 * Math.sin(a * DEG)])); }
  pen.path(foam, 'thin', 0.85);
  let far = '';
  for (const { q } of list) {
    const on = q.pts.map((p): { at: P2; z: number } => { const e = v.turn(p); const [x, y] = v.flat(e); return { at: [x, y], z: e[2] }; });
    const k = v.flat(v.turn(q.p))[2] * q.r;
    if (k < 3) continue;
    const round = hull(on.map((o) => o.at));
    if (k < 15) { far += poly(round); continue; }
    if (far) { pen.path(far, 'rock'); far = ''; }
    pen.path(poly(round), 'rock');
    if (k < 24) continue;
    // Its faces: from the corner nearest to you to those round it.
    const top = on.reduce((a, b) => (b.z > a.z ? b : a)).at;
    const n = round.length;
    pen.path([0, 0.3, 0.55, 0.8].slice(0, 3 + (Math.floor(q.s) % 2)).map((u) => { const e = round[Math.floor(u * n + q.s) % n]; return `M${top[0].toFixed(1)} ${top[1].toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`; }).join(''), 'thin', 0.9);
  }
  if (far) pen.path(far, 'rock');
};
/** Spray off them, now here and now there. */
const spray = (c: Ctx, mid: number): Item[] => {
  const { pen, v, t } = c;
  const out: Item[] = [];
  for (let k = Math.ceil((mid - 60) / 9); k * 9 < mid + 90; k++) {
    const s = k * 9 + 4 * hash(k);
    if (sandAt(s) > 1 || s < 82 || s > 440 || Math.abs(s - CROSS) < 10) continue;
    const u = (t * 0.45 + hash(k + 3) * 4) % 4;
    if (u > 1) continue;
    const p = ROAD.side(s, shoreAt(s) + 1.6, SEA);
    out.push({ depth: v.turn(p)[2], p, draw: () => {
      let d = '';
      for (let i = 0; i < 13; i++) {
        const [a, e] = [(hash(k + i) - 0.5) * 3.4, lerp(2.2, 4.6, hash(k * 3 + i))];
        const at = (q: number): P3 => ROAD.side(s + a * q, shoreAt(s) + 1.6 + (hash(i + k * 7) - 0.4) * 1.6 * q, SEA + 0.4 + e * q * (1 - q) * 1.5 + q * 0.4);
        d += trace(v, [at(clamp(u - 0.1)), at(clamp(u))]);
      }
      pen.path(d, 'detail', Math.sin(Math.PI * u));
    } });
  }
  return out;
};
const strip = (v: View, a: P3[], b: P3[]) => face(v, [...a, ...[...b].reverse()]);
/** Runs of the coast that have a wall, and those that have sand. */
const spans = (is: (r: Rim) => boolean) => { const out: Rim[][] = []; let run: Rim[] = []; for (const r of RIMS) if (is(r)) run.push(r); else { if (run.length > 1) out.push(run); run = []; } if (run.length > 1) out.push(run); return out; };
const [WALLS, SANDS] = [spans((r) => r.sand < 1.2), spans((r) => r.sand > 0.2)];
/** The land it is the edge of: over the water, up to the top of the wall and the sand. */
const land = (c: Ctx) => {
  const { pen, v } = c;
  pen.path(strip(v, RIMS.map((r) => ROAD.side(r.s, Math.min(0, shoreAt(r.s) - r.sand - 6), 0)), RIMS.map((r) => [r.lip[0], 0, r.lip[2]])), 'earth');
  for (const run of SANDS) {
    pen.path(strip(v, run.map((r) => r.lip), run.map((r) => r.foot)), 'ground');
    pen.path(trace(v, run.map((r) => r.lip)), 'thin', 0.7);
    pen.path(trace(v, run.map((r) => r.foot)), 'detail', 0.9);
    // Where it is still wet.
    pen.path(trace(v, run.map((r) => ROAD.side(r.s, shoreAt(r.s) - r.sand * lerp(0.16, 0.24, swell(r.s / 8, 5)), lerp(SEA, 0, 0.2)))), 'thin', 0.6);
  }
};
/** The wall, of dressed stone, with a coping. */
/** The further along it, the fewer places it is drawn through. */
const coarser = (run: Rim[], mid: number) => run.filter((r, i) => { const d = Math.abs(r.s - mid); return !i || i === run.length - 1 || i % (d < 60 ? 1 : d < 140 ? 3 : 7) === 0; });
const wall = (c: Ctx, mid: number) => {
  const { pen, v } = c;
  const outside = nearZ(c) > shoreAt(clamp(mid, -400, 1300)) - 2;
  for (const all of WALLS) {
    const run = coarser(all, mid);
    if (outside) {
      pen.path(strip(v, run.map((r) => r.top), run.map((r) => r.foot)), 'side');
      const at = (r: Rim, y: number): P3 => [lerp(r.foot[0], r.top[0], y), lerp(r.foot[1], r.top[1], y), lerp(r.foot[2], r.top[2], y)];
      pen.path([0.24, 0.46, 0.68].map((y) => trace(v, run.map((r) => at(r, y)))).join(''), 'thin', 0.8);
      let joints = '';
      for (let k = Math.ceil(Math.max(run[0].s, mid - 46) / 0.9); k * 0.9 < Math.min(run[run.length - 1].s, mid + 46); k++) for (let row = 0; row < 4; row++) {
        if (hash(k * 3 + row) < 0.3) continue;
        const s = k * 0.9 + (row % 2) * 0.45;
        const z = shoreAt(s);
        const [a, b] = [[0, 0.24, 0.46, 0.68][row], [0.24, 0.46, 0.68, 0.9][row]].map((q) => ROAD.side(s, z, lerp(SEA, 0.5, q)));
        joints += trace(v, [a, b]);
      }
      pen.path(joints, 'thin', 0.55);
      pen.path(trace(v, run.map((r) => at(r, 0.9))), 'detail');
    }
    pen.path(strip(v, run.map((r) => r.top), run.map((r) => r.lip)), 'top');
    pen.path(trace(v, run.map((r) => r.top)) + trace(v, run.map((r) => r.lip)), 'detail');
  }
};

/* ── Boats ─────────────────────────────────────────────────────────────── */

/** A fishing boat of planks, high at both ends. */
const boat = (): Model => few(() => [
  ...draw(shell({
    at: [
      [-4.3, [1.12, 0.05], [1.3, 0.14], [1.62, 0.17]], [-3.4, [0.5, 0.1], [0.86, 0.44], [1.26, 0.56]], [-1.9, [0.14, 0.16], [0.56, 0.74], [1.04, 0.88]], [0, [0, 0.2], [0.44, 0.86], [0.96, 1.0]],
      [1.9, [0.1, 0.17], [0.56, 0.76], [1.08, 0.9]], [3.5, [0.5, 0.08], [0.98, 0.42], [1.54, 0.52]], [4.8, [1.5, 0.03], [1.86, 0.09], [2.3, 0.11]],
    ], lines: [0, 2], ends: ['line', 'line'],
  }), [
    stroke('side', [[-4.2, 1.42], [-3.4, 1.06], [-1.9, 0.82], [0, 0.74], [1.9, 0.84], [3.5, 1.28], [4.7, 2.08]]), stroke('side', [[-3.9, 1.1], [-1.9, 0.6], [0, 0.5], [1.9, 0.62], [3.6, 1.0]], { ink: 'thin' }),
    ...[-2.6, -1.1, 0.5, 2.1].map((x) => stroke('top', [[x, -0.86], [x, 0.86]], { one: true, ink: 'thin' })),
  ]),
  // Nets on her, with their floats; and a pole for a lamp, or for a flag.
  ...turned(-0.4, 0, [[0.72, 1.0], [0.62, 1.26], [0.3, 1.42]], { n: 9, rings: [0], tone: 'end' }), ...turned(1.4, 0.1, [[0.5, 1.04], [0.4, 1.28], [0.16, 1.36]], { n: 8, rings: [0], tone: 'lit' }),
  ...wire(2.3, 2.5, 1.1, 4.4, -0.4, 0.4, [['detail', [[[2.4, 1.1, 0], [2.4, 4.4, 0]]]], ['thin', [[[2.4, 4.3, 0], [4.7, 2.3, 0]], [[2.4, 4.3, 0], [-4.2, 1.6, 0]]]]], 4),
], 9, 2.4);
const AFLOAT = boat();
/** A trawler: a wheelhouse aft, a mast with its booms, and flags. */
const TRAWLER = few(() => [
  ...draw(shell({
    at: [[-7.6, [0, 1.4], [0.7, 1.9], [1.7, 2.1]], [-3, [-0.3, 1.7], [0.5, 2.2], [1.5, 2.3]], [2.6, [-0.2, 1.4], [0.6, 2.05], [1.7, 2.25]], [6, [0.3, 0.6], [1.1, 1.2], [2.5, 1.6]], [8.6, [1.7, 0.08], [2.5, 0.2], [3.5, 0.3]]], lines: [0, 2], ends: ['line', 'line'],
  }), [stroke('side', [[-7.6, 1.2], [-3, 1.0], [2.6, 1.15], [6, 1.8], [8.5, 3.0]])]),
  ...box(-6.4, -2.6, 1.6, 4.3, -1.5, 1.5, { walls: (at, h) => [pane(at, -h + 0.3, h - 0.3, 3, 3.9)] }), ...box(-6.8, -2.2, 4.3, 4.5, -1.75, 1.75),
  ...box(-1.2, 1.6, 1.6, 2.1, -1.2, 1.2, { tone: 'end' }),
  ...wire(-7.4, 7.6, 1.6, 10.6, -2.6, 2.6, [['detail', [[[0, 1.6, 0], [0, 10.4, 0]], [[0, 3.2, 0], [5.6, 7.4, 0]], [[0, 3.2, 0], [-1.6, 7.6, 2.4]], [[0, 3.2, 0], [-1.6, 7.6, -2.4]]]], ['thin', [[[0, 10.2, 0], [8.2, 3.5, 0]], [[0, 10.2, 0], [-7.4, 1.9, 0]], [[0, 8.6, 0], [5.6, 7.4, 0]], ...[2.4, 4, 5.6].map((x): P3[] => [[x, 10.2 - x * 0.82, 0], [x + 0.9, 9.8 - x * 0.82, 0], [x, 9.4 - x * 0.82, 0]])]]], 2),
], 16, 10);
/** The same from far off: a hull, and what stands on it. */
const hullOf = (long: number, wide: number, high: number, bow: number): Solid[] => prism([[-long, -wide * 0.8], [long * 0.5, -wide], [long, 0], [long * 0.5, wide], [-long, wide * 0.8]], 0.1, high, { to: [[-long * 1.04, -wide], [long * 0.55, -wide * 1.15], [long * bow, 0], [long * 0.55, wide * 1.15], [-long * 1.04, wide]] });
const AFLOAT_FAR = model(() => [...hullOf(3.6, 0.8, 1.2, 1.36), ...wire(2.3, 2.5, 1.1, 4.4, -0.4, 0.4, [['detail', [[[2.4, 1.1, 0], [2.4, 4.4, 0]]]]], 1)], 9, 2.4);
const TRAWLER_FAR = model(() => [...hullOf(6.8, 2, 2.1, 1.3), ...box(-6, -2.4, 2.1, 4.5, -1.6, 1.6, { walls: (at, h) => [pane(at, -h + 0.3, h - 0.3, 3.1, 3.9)] }), ...wire(-7, 8, 2, 10.6, -2.6, 2.6, [['detail', [[[0, 2, 0], [0, 10.4, 0]], [[0, 3.4, 0], [5.6, 7.4, 0]], [[0, 3.4, 0], [-1.6, 7.6, 2.4]], [[0, 3.4, 0], [-1.6, 7.6, -2.4]]]], ['thin', [[[0, 10.2, 0], [8.2, 2.4, 0]], [[0, 10.2, 0], [-6.8, 2.2, 0]]]]], 1)], 16, 10);
/** Out at sea, and tied up at the jetty: how far along, how far out, and which way. */
const FLEET: [m: Model, s: number, z: number, turn: number][] = [
  [AFLOAT, 167, 11.6, 6], [AFLOAT, 189.5, 11.2, 184], [AFLOAT, 201, 13.4, 170], [AFLOAT, 96, 48, 28], [AFLOAT, 122, 70, -18], [AFLOAT, 246, 58, 200], [TRAWLER, 150, 128, 12], [TRAWLER, 300, 210, 196], [TRAWLER, 196, 330, 20], [TRAWLER, 470, 280, 170], [AFLOAT, 330, 52, 14], [TRAWLER, 620, 180, 30], [TRAWLER, 90, 520, 200],
];
const fleet = (c: Ctx): Item[] => FLEET.map(([m, s, z, turn], i) => {
  const at = ROAD.side(s + (i < 3 ? 0.3 : 3) * Math.sin(c.t * (i < 3 ? 0.4 : 0.06) + i), z, SEA - 0.3 + 0.12 * Math.sin(c.t * 0.9 + i * 2));
  const pose: Pose = { at, heading: turn, roll: 2.4 * Math.sin(c.t * 0.8 + i), pitch: 1.4 * Math.sin(c.t * 0.6 + i * 3) };
  return { depth: c.v.turn(at)[2], p: at, draw: () => { const [x, y, k] = c.v.flat(c.v.turn([at[0], SEA, at[2]])); drawModel(c.pen, c.v, k > (m === AFLOAT ? 17 : 12) ? m : m === AFLOAT ? AFLOAT_FAR : TRAWLER_FAR, pose); if (k > 2.4 && c.v.turn(at)[2] < c.v.near) c.pen.path([0, 1, 2].map((n) => `M${(x - k * (4.6 - n) + n * 7).toFixed(1)} ${(y + k * (0.3 + n * 0.5)).toFixed(1)}h${(k * (7.6 - n * 2)).toFixed(1)}`).join(''), 'thin', 0.8); } };
});

/** The great lift nets of this coast: two booms over the water with a net as wide as a house under them, dipped and lifted by the stones on the ropes behind. */
const vala = (c: Ctx, s: number, z: number, n: number): Item => {
  const { pen, v, t } = c;
  const p = (a: number, u: number, o: number) => ROAD.side(s + a, z + o, SEA + u);
  const mid = p(0, 4, 5);
  return { depth: v.turn(mid)[2], p: mid, draw: () => {
    const far = v.turn(mid);
    if (far[2] > v.near - 6 || v.flat(far)[2] < 1.6) return;
    const [x, , k] = v.flat(far);
    if (x < -14 * k || x > c.w + 14 * k) return;
    const up = lerp(17, 47, soft(0.5 + 0.5 * Math.sin(t * 0.24 + n * 1.9))) * DEG;
    const on = (a: number, l: number, e: number) => p(a, 3 + l * Math.sin(e), 1 + l * Math.cos(e));
    const [tip, back] = [on(0, 15, up), on(0, 10.5, up + 1.5)];
    const T: P3 = [0, 3 + 15 * Math.sin(up), 1 + 15 * Math.cos(up)];
    const near = k > 9;
    // Where it hangs from: four bowed poles, out and down from the tip.
    const rib = (q: number, a: number, o: number) => p(a * Math.sin(q * 90 * DEG), T[1] - 4.4 * (1 - Math.cos(q * 90 * DEG)), T[2] + o * Math.sin(q * 90 * DEG));
    const hang = (i: number, j: number) => p(i * 7, T[1] - 4.4 - 3.4 * (1 - i * i) * (1 - j * j), T[2] + j * 6.4);
    // What it is worked from.
    const deck: P3[] = [p(-4.4, 2.7, -4.6), p(4.4, 2.7, -4.6), p(4.4, 2.7, 2), p(-4.4, 2.7, 2)];
    pen.path([-4, -1.4, 1.4, 4].flatMap((a) => [-3.6, -0.8, 1.8].map((o) => trace(v, [p(a, 2.7, o), p(a, -0.4, o)]))).join(''), 'detail');
    pen.path(face(v, deck), 'top-line');
    if (near) pen.path(steps(-3.6, 3.6, 9).map((a) => trace(v, [p(a, 2.7, -4.6), p(a, 2.7, 2)])).join(''), 'thin', 0.8);
    pen.path((near ? steps(-1, 1, 10) : steps(-1, 1, 5)).map((i) => trace(v, steps(-1, 1, 8).map((j) => hang(i, j))) + trace(v, steps(-1, 1, 8).map((j) => hang(j, i)))).join('') + [-2.6, 2.6].map((a) => trace(v, [tip, p(a, 3, -4.4)])).join(''), 'thin', 0.9);
    pen.path(trace(v, [hang(-1, -1), ...steps(-1, 1, 6).map((i) => hang(i, 1)), ...steps(1, -1, 6).map((i) => hang(i, -1))]) + [-7, 7].flatMap((a) => [-6.4, 6.4].map((o) => trace(v, steps(0, 1, 7).map((q) => rib(q, a, o))))).join('') + trace(v, [tip, back]), 'detail');
    pen.path([-3, 3].map((a) => trace(v, [on(a, 0, up), tip]) + trace(v, [on(a, 0, up), back])).join('') + trace(v, [on(-1.5, 7.5, up), on(1.5, 7.5, up)]), 'line');
    // The stones, on ropes of all lengths.
    pen.path([0.35, 0.6, 0.85, 1].map((q, i) => { const b = on(0, 10.5 * q, up + 1.5); return trace(v, [b, ROADLESS(b, 1.6 + i * 0.5)]); }).join(''), 'thin');
    if (k > 4) pen.path([0.35, 0.6, 0.85, 1].map((q, i) => { const b = on(0, 10.5 * q, up + 1.5); const o = v.turn(ROADLESS(b, 1.9 + i * 0.5)); if (o[2] > v.near) return ''; const [X, Y, K] = v.flat(o); return poly(steps(0, 360, 7).slice(0, 7).map((a): P2 => [X + 0.42 * K * Math.cos(a * DEG), Y + 0.36 * K * Math.sin(a * DEG)])); }).join(''), 'side-line');
  } };
};
const ROADLESS = (b: P3, drop: number): P3 => [b[0], b[1] - drop, b[2]];

/* ── The road over the line ────────────────────────────────────────────── */

/** It goes on over the water: a jetty of stone, where the boats tie up. */
const [REACH, HALF_J] = [27, 3.7];
const jetty = (c: Ctx): Item => {
  const { pen, v } = c;
  const at = (x: number, z: number, y = 0.03): P3 => ROAD.side(CROSS + x, z, y);
  const mid = at(0, 15);
  return { depth: v.turn(mid)[2], p: mid, draw: () => {
    const [eye, w] = [nearest(ROAD, v.eye, c.s) - CROSS, shoreAt(CROSS) - 0.4];
    const zs = steps(w, REACH, 10);
    for (const x of [-HALF_J, HALF_J]) if ((eye - x) * Math.sign(x) > 0) {
      pen.path(strip(v, zs.map((z) => at(x, z)), zs.map((z) => at(x, z, SEA))), 'side');
      pen.path([0.3, 0.6].map((q) => trace(v, zs.map((z) => at(x, z, lerp(0, SEA, q))))).join('') + zs.map((z, i) => trace(v, [at(x, z, i % 2 ? 0 : SEA * 0.3), at(x, z, i % 2 ? SEA * 0.3 : SEA * 0.6)])).join(''), 'thin', 0.8);
      pen.path(trace(v, zs.map((z) => at(x, z, -0.24))) + trace(v, zs.map((z) => at(x, z, SEA))), 'detail', 0.8);
    }
    if (nearZ(c) > REACH) { const e = [at(-HALF_J, REACH), at(HALF_J, REACH), at(HALF_J, REACH, SEA), at(-HALF_J, REACH, SEA)]; pen.path(face(v, e), 'end-line'); pen.path([-1.6, 1.6].map((x) => trace(v, [at(x, REACH + 0.1, 0), at(x, REACH + 0.1, SEA)])).join(''), 'thin'); }
    pen.path(face(v, [at(-HALF_J, w), at(HALF_J, w), at(HALF_J, REACH), at(-HALF_J, REACH)]), 'top');
    pen.path(trace(v, [at(-HALF_J, w), at(-HALF_J, REACH), at(HALF_J, REACH), at(HALF_J, w)]), 'line');
    pen.path(trace(v, [at(0.5 - HALF_J, w), at(0.5 - HALF_J, REACH - 0.5), at(HALF_J - 0.5, REACH - 0.5), at(HALF_J - 0.5, w)]) + steps(8, 26, 6).map((z) => trace(v, [at(-HALF_J, z), at(HALF_J, z)])).join(''), 'thin', 0.7);
  } };
};
/** What lies about on it: bollards, crates, and baskets of the day's catch. */
const [BOLLARD, CRATES] = [
  few(() => turned(0, 0, [[0.2, 0], [0.16, 0.34], [0.24, 0.4], [0.24, 0.52]], { n: 9, rings: [2, 3] }), 0.5, 0.52),
  few(() => [...box(-0.9, 0.1, 0, 0.46, -0.4, 0.4, { tone: 'end', walls: (at, h) => lines(at, -h, h, 0, 0.46, 3) }), ...box(-0.7, 0.2, 0.46, 0.9, -0.36, 0.38, { walls: (at, h) => lines(at, -h, h, 0.46, 0.9, 3) }), ...turned(0.72, 0.1, [[0.3, 0], [0.42, 0.34], [0.34, 0.42], [0.1, 0.52]], { n: 9, rings: [1, 2], tone: 'end' })], 2, 0.9),
];

const crossing = ({ pen, v }: Ctx) => {
  const at = (x: number, z: number, y = 0.02): P3 => ROAD.side(CROSS + x, z, y);
  const slab = (half: number, z0: number, y0: number, z1: number, y1: number) => face(v, [at(-half, z0, y0), at(half, z0, y0), at(half, z1, y1), at(-half, z1, y1)]);
  const edges = (half: number, z0: number, y0: number, z1: number, y1: number) => trace(v, [at(-half, z0, y0), at(-half, z1, y1)]) + trace(v, [at(half, z0, y0), at(half, z1, y1)]);
  const y = RAIL - 0.03;
  for (const [z0, y0, z1, y1] of [[-120, 0.02, -7.4, 0.02], [-7.4, 0.02, -2.3, y], [2.3, y, 7.4, 0.02]]) { pen.path(slab(3.7, z0, y0, z1, y1), 'ground'); pen.path(edges(3.7, z0, y0, z1, y1), 'thin'); }
  // Slabs of concrete between the rails, and to both sides of them.
  for (const [a, b] of [[-2.3, -0.93], [-0.74, 0.74], [0.93, 2.3]]) { pen.path(slab(3.9, a, y, b, y), 'end'); pen.path(edges(3.9, a, y, b, y) + [a, b].map((z) => trace(v, [at(-3.9, z, y), at(3.9, z, y)])).join('') + [-1.3, 1.3].map((x) => trace(v, [at(x, a, y), at(x, b, y)])).join(''), 'thin'); }
  pen.path(steps(-62, -11, 9).map((z) => trace(v, [at(0, z), at(0, z + 2.6)])).join('') + trace(v, [at(-3.4, -6.9), at(-0.2, -6.9)]), 'detail', 0.8);
};
/** A bar on its post, with its weight, down over the road, and what hangs from it so that no cow goes under. */
const BAR = few(() => [
  ...box(-4.95, -4.45, 0, 1.36, -0.24, 0.24, { walls: (at, h) => lines(at, -h, h, 0.2, 1.1, 3) }), ...box(-5.9, -4.96, 0.86, 1.3, -0.2, 0.2, { tone: 'end' }),
  ...steps(-4.4, 4.4, 8).slice(0, 8).flatMap((x, i) => box(x, x + 1.1, 1.0, 1.15, -0.06, 0.06, { tone: i % 2 ? 'glass' : 'lit' })),
  ...wire(-4.2, 4.3, 0.28, 1.0, -0.02, 0.02, [['thin', steps(-4.1, 4.2, 28).map((x): P3[] => [[x, 1.0, 0], [x, 0.3, 0]])], ['detail', [[[-4.1, 0.3, 0], [4.2, 0.3, 0]]]]]),
  // A red plate in the middle.
  ...box(-0.3, 0.3, 0.78, 1.38, 0.061, 0.08, { ghost: true, more: ({ pen, v, w, opacity }) => { const r = steps(0, 360, 14).slice(0, 14).map((a) => w.pt([0.3 * Math.cos(a * DEG), 1.075 + 0.3 * Math.sin(a * DEG), 0.07])); pen.path(face(v, r), 'red-fill', opacity); pen.path(trace(v, r, true), 'detail', opacity); } }),
  ...box(4.3, 4.6, 0, 1.0, -0.12, 0.12),
], 10.5, 1.4);
/** Tiles on four slopes. */
const roof = (x: number, z: number, y0: number, y1: number, a: number, b: number): Solid[] => {
  const e = Math.min(a, b) * 0.94;
  const plan = (p: number, q: number): P2[] => [[x - p, z - q], [x + p, z - q], [x + p, z + q], [x - p, z + q]];
  const out: P2[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  return prism(plan(a, b), y0, y1, { to: plan(a - e, b - e), tone: 'end', on: (at, h, i) => {
    const n = Math.round(h * 2.2);
    // A row of them, from the eaves up to the ridge or to the slope beside it.
    return steps(-h, h, n).slice(1, n).map((u) => { const [p, f] = [at(u, y0), Math.min(1, (h - Math.abs(u)) / e) * 0.98]; return thin(p, [p[0] - out[i][0] * e * f, lerp(y0, y1, f), p[2] - out[i][1] * e * f]); });
  } });
};
/** Whoever minds the gate lives in one room beside it. */
const HUT = few(() => [
  ...box(-1.6, 1.6, 0, 0.3, -1.6, 1.6), ...box(-1.4, 1.4, 0.3, 2.7, -1.4, 1.4, { walls: (at, h, n) => (n === 1 || n === 3 ? [pane(at, -0.45, 0.45, 0.3, 2.2, 'end'), ...uprights(at, -0.45, 0.45, 0.35, 2.15, 4)] : [pane(at, -0.6, 0.6, 1.1, 2.1, 'lit'), thin(at(0, 1.1), at(0, 2.1)), thin(at(-h, 0.8), at(h, 0.8))]) }),
  ...roof(0, 0, 2.7, 3.9, 1.9, 1.9),
], 3.8, 3.9);
/** A house under the palms: thick walls, a verandah on posts, and tiles over all of it. */
const COTTAGE = few(() => [
  ...box(-4.4, 4.4, 0, 0.4, -3.4, 3.4), ...box(-3.6, 3.6, 0.4, 3, -3, 1.4, { walls: (at, h, n) => [...(n === 0 ? [pane(at, -0.55, 0.55, 0.4, 2.4, 'end')] : []), ...[-1, 1].map((q) => pane(at, q * h * 0.62 - 0.5, q * h * 0.62 + 0.5, 1.2, 2.3, 'lit'))] }),
  ...[-4, -1.4, 1.4, 4].flatMap((x) => box(x - 0.1, x + 0.1, 0.4, 2.7, 3, 3.2)),
  ...roof(0, 0, 2.9, 5.4, 5, 4),
], 10, 5.4);

/* ── On the platform ───────────────────────────────────────────────────── */

/** The stationmaster: an express that does not stop is shown a green flag, for as long as it takes to go by. */
const flagged = (c: Ctx, s: number, z: number, y: number, way: number): Item => {
  const { pen, v, t } = c;
  const at = ROAD.side(s, z, y);
  const h = ROAD.at(s).h + way;
  const [ch, sh] = [Math.cos(h * DEG), Math.sin(h * DEG)];
  const p = (x: number, up: number, o: number): P3 => [at[0] + x * ch - o * sh, at[1] + up, at[2] + x * sh + o * ch];
  return { depth: v.turn(at)[2], p: at, draw: () => {
    drawModel(pen, v, WALKERS[0], { at, heading: h });
    if (v.turn(at)[2] > v.near - 1) return;
    // His cap, and the arm he holds it out with.
    pen.path(face(v, [p(0.16, 1.68, -0.09), p(0.16, 1.68, 0.09), p(0.05, 1.78, 0.1), p(-0.12, 1.78, 0.08), p(-0.12, 1.78, -0.08), p(0.05, 1.78, -0.1)]), 'lit-line');
    pen.path(trace(v, [p(0.02, 1.36, 0.2), p(0.3, 1.3, 0.42), p(0.56, 1.42, 0.52)]), 'line');
    const [a, b] = [p(0.52, 1.3, 0.5), p(0.72, 2.12, 0.62)];
    pen.path(trace(v, [a, b]), 'detail');
    const cloth = (u: number, q: number): P3 => { const o = p(lerp(0.62, 0.72, q), lerp(1.66, 2.1, q), lerp(0.56, 0.62, q)); const n = 0.08 * u * Math.sin(t * 7 - u * 4); return [o[0] - ch * 0 - Math.cos(ROAD.at(s).h * DEG) * -u * 0.62 + sh * n, o[1] - u * 0.06 + n * 0.5, o[2] + Math.sin(ROAD.at(s).h * DEG) * u * 0.62]; };
    const us = steps(0, 1, 5);
    pen.path(face(v, [...us.map((u) => cloth(u, 1)), ...us.map((u) => cloth(u, 0)).reverse()]), 'lit-line');
  } };
};
/** A rail along the back of it, over the water. */
const railing = (c: Ctx, z: number, from: number, until: number): Item[] => {
  const { pen, v } = c;
  const mid = nearest(ROAD, v.eye, c.s);
  return Array.from({ length: Math.ceil((until - from) / 8) }, (_, i): Item => {
    const [a, b] = [from + i * 8, Math.min(until, from + i * 8 + 8)];
    const p = ROAD.side((a + b) / 2, z, DECK);
    return { depth: v.turn(p)[2], p, draw: () => {
      const at = (s: number, y: number) => ROAD.side(s, z, DECK + y);
      pen.path(trace(v, [at(a, 1.05), at(b, 1.05)]) + steps(a, b, 4).map((s) => trace(v, [at(s, 0), at(s, 1.05)])).join(''), 'detail');
      if (Math.abs(a - mid) < 60) pen.path([0.35, 0.7].map((y) => trace(v, [at(a, y), at(b, y)])).join(''), 'thin');
    } };
  });
};
/** A roof with all its columns: those first, and over them what they carry. */
const ROOF = model(() => {
  const all = solids(canopy(48, 7).tree);
  const low = (q: Solid) => Math.min(...q.faces.flatMap((g) => g.pts.map((p) => p[1]))) < 3;
  const [posts, over] = [cluster(all.filter(low))[0], cluster(all.filter((q) => !low(q)))[0]];
  return [{ ...cluster(all)[0], more: (b) => { posts.more?.(b); over.more?.(b); } }];
}, 48, 5.4);
/** Where the wire goes over from the masts on one side to those on the other. */
const NO_MAST = model(() => [], 1, 1);
const tree = (c: Ctx, s: number, z: number, y: number, tall: number, id: number): Item[] => { const it = plant(c.pen, c.v, c.w, 'neem', id, ROAD.side(s, z, y), tall, 1, false); return it ? [it] : []; };

/* ── The scene ─────────────────────────────────────────────────────────── */

export const COAST: Scene = {
  id: 'shore', lane: () => 0, run: [[0, 40], [1, 398]], road: ROAD,
  stops: [[1, 'The next station', 398]],
  keys: [
    { q: 0.12, at: [3, 2.6, 0], yaw: 94, pitch: 16, dist: 46, size: 27, cx: 0.5, cy: 0.62 },
    { q: 0.26, at: [2, 2, 1], yaw: 44, pitch: 6, dist: 44, size: 27, cx: 0.5, cy: 0.6 },
    { q: 0.42, at: [-4, 2, 0], yaw: 20, pitch: 3, dist: 42, size: 28, cx: 0.5, cy: 0.56 },
    { q: 0.6, at: [4, 2, 2], yaw: 36, pitch: 6, dist: 42, size: 28, cx: 0.5, cy: 0.58 },
    { q: 0.78, at: [16, 3, 6], yaw: 62, pitch: 7, dist: 46, size: 26, cx: 0.5, cy: 0.58 },
    { q: 0.9, at: [15, 4.4, 10], yaw: 77, pitch: 4, dist: 38, size: 32, cx: 0.5, cy: 0.54 },
  ],
  to: (r) => surfaceOf(ROAD, NAME, r.shape),
  draw: (c) => {
    const { pen, v, w, h, t, s } = c;
    const sky = c.sky ?? 1;
    const mid = nearest(ROAD, v.eye, s);
    drawSun(pen, v, SUN[0], SUN[1], 0.064, sky);
    drawClouds(pen, v, w, t, 21, sky);
    drawBirds(pen, v, t, 30, sky);
    ghats(c, lerp(0.42, 1, sky));
    drawEarth(pen, v, w, h);
    groves(c, lerp(0.65, 1, sky));
    water(c, sky);
    surf(c, mid);
    land(c);
    drawFields(pen, v, ROAD, s, { seed: 21, from: 34, side: -1 });
    // The wall is before the track for whoever is out on the water, and behind it for whoever is not.
    const out = nearZ(c) > 0;
    const edge = () => { if (out) { rocks(c, mid); wall(c, mid); rocks(c, mid); } else { wall(c, mid); } };
    if (!out) edge();
    drawTrack(pen, v, ROAD, s, { ...(c.sky === undefined ? ahead(c) : {}), behind: 420 });
    crossing(c);
    shade(c);
    if (out) edge();
    const deck = (d: number, z: number) => ({ at: ROAD.side(d, z, DECK) });
    paint(c, [
      // Before the board at last there is nothing any more, whatever goes on over there.
      c.q > 0.88 ? { ...stand(c, NAME, 'to'), p: undefined, depth: 1e6 } : stand(c, NAME, 'to'), ...fleet(c), ...spray(c, mid), vala(c, 428, 24, 0), vala(c, 458, 16, 1), vala(c, 540, 7, 2),
      // Whoever waits for us to be gone, on both sides.
      upon(jetty(c), [
        thing(c, BAR, CROSS, 5.4, 0), waits(c, AUTO, CROSS - 1.7, 9.4, -90), waits(c, SCOOTER, CROSS + 1.3, 7.8, -90), waits(c, BIKE, CROSS + 2.6, 8.4, -86),
        ...[[-3.2, 12], [3.2, 12], [-3.2, 19], [3.2, 19]].map(([x, z]) => thing(c, BOLLARD, CROSS + x, z)), thing(c, CRATES, CROSS + 1.9, 13.6, 80), thing(c, CRATES, CROSS - 2.3, 15.4, 12), thing(c, LAMP, CROSS + 3.1, 16.4, 90),
        smaller(c, WALKERS[2], CROSS + 1.1, 12.4, 200), smaller(c, WALKERS[1], CROSS - 1, 14.2, -60),
      ]),
      thing(c, BAR, CROSS, -5.4, 180), thing(c, HUT, CROSS + 7.4, -7.6, 0),
      waits(c, BUS, CROSS + 1.8, -13.4, 90), waits(c, SCOOTER, CROSS - 0.2, -8, 90), waits(c, SALOON, CROSS + 1.8, -22.6, 90),
      ...[[-19, 132, 6], [-33, 158, -12], [-27, 214, 8], [-44, 236, 20], [-24, 262, -6], [-38, 296, 10]].map(([z, d, turn]) => thing(c, COTTAGE, d, z, turn)),
      upon(platform(c, { from: FROM, until: UNTIL, z: LIP, deep: 8 }), [
        ...railing(c, 9.8, FROM + 9, UNTIL - 9), ...waiting(c, { from: FROM + 10, until: UNTIL - 12, z: 3.3, deep: 5, every: 3.2, seed: 3, under: 27, clear: [[254, 262]] }), flagged(c, 330, 3, DECK, -90),
        thing(c, ROOF, 300, 6, 0, deck(300, 6)),
        ...[270, 334, 356, 378].map((d, i) => thing(c, i % 2 ? LAMP_CLOCK : LAMP, d, 7.6, 0, deck(d, 7.6))),
        ...[272, 290, 310, 346, 366].map((d) => thing(c, BENCH, d, 8.4, 180, deck(d, 8.4))),
        thing(c, PLINTH, 258, 6.4, 0, deck(258, 6.4)), ...tree(c, 258, 6.4, DECK + 0.6, 8, 5),
      ]),
      ...signals(c, [214], -3.1), ...overhead(c, { side: 1, from: 0, until: 96 }), ...overhead(c, { mast: NO_MAST, from: 96, until: 144 }), ...overhead(c, { side: -1, from: 144 }),
      ...plants(c, [
        { kinds: ['palm', 'palm', 'palm', 'palm', 'round'], every: 12.5, z: -15, wide: 11, tall: [8, 13], seed: 21, gaps: 0.4, herd: 3, clear: [[-400, 70], [168, 188]] },
        { kinds: ['palm', 'palm', 'palm', 'banyan'], every: 22, z: -44, wide: 34, tall: [9, 14], seed: 22, gaps: 0.24, clear: [[-400, 40], [172, 184]] },
        { kinds: ['palm'], every: 9, z: 37, wide: 9, tall: [7, 11], seed: 25, gaps: 0.4, herd: 2, clear: [[34, 2000]] },
        { kinds: ['grass', 'grass', 'bush'], every: 3, z: -5, wide: 2.4, tall: [0.4, 0.9], seed: 23, gaps: 0.3, herd: 4, clear: [[170, 186]] },
        { kinds: ['grass'], every: 3.4, z: 3.9, wide: 0.7, tall: [0.3, 0.6], seed: 24, gaps: 0.4, herd: 3, clear: [[168, 190], [232, 400]] },
      ], { ahead: 190, behind: 60 }),
    ]);
  },
};
