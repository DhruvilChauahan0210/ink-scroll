/**
 * The country the road goes through: ground, hills, trees, rock, wires, and the
 * road itself. Everything is in metres along a road and beside it, comes from
 * the distance alone, and is handed back with how near it is, so that a frame
 * is painted from the far end to the near one.
 */

import { DEG, clamp, face, lerp, part, poly, soft, trace, type P2, type P3, type Pen, type View } from './stage';

export type Item = { depth: number; draw: () => void; /** Where it stands: a long train goes by the side of it that is on, and not by how near its middle is. */ p?: P3 };

/** Repeatable noise: 0 … 1 for a whole number. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ── The road ──────────────────────────────────────────────────────────── */

export type Road = {
  length: number;
  /** The middle of the road at `s` metres, and its heading in degrees. */
  at: (s: number) => { p: P3; h: number };
  /** `z` metres to the right of the middle, `y` up. */
  side: (s: number, z: number, y?: number) => P3;
};
export const STEP = 3;

/** A road from how it bends (degrees a metre) and climbs (metres), by distance; straight for `before` metres up to where it starts. */
export function makeRoad(length: number, bend: (s: number) => number = () => 0, climb: (s: number) => number = () => 0, before = 240): Road {
  const [from, to] = [-before, length + 1400];
  const pts: { p: P3; h: number }[] = [];
  let [x, z, h] = [0, 0, 0];
  const first = Math.round(-from / STEP);
  for (let s = 0; s <= to; s += STEP) {
    pts.push({ p: [x, climb(s), z], h });
    const turn = bend(s) * STEP;
    // Along the middle of each turn, so that the road leaves a point the way it faces there.
    x += Math.cos((h + turn / 2) * DEG) * STEP;
    z += Math.sin((h + turn / 2) * DEG) * STEP;
    h += turn;
  }
  const back = Array.from({ length: first }, (_, i): { p: P3; h: number } => ({ p: [-(first - i) * STEP, climb(0), 0], h: 0 }));
  return lay([...back, ...pts], first, length);
}
/** A road along points already laid out, `STEP` metres apart. */
export function lay(all: { p: P3; h: number }[], first: number, length: number): Road {
  const at = (s: number) => {
    const i = clamp(s / STEP + first, 0, all.length - 1.001);
    const k = Math.floor(i);
    const [a, b, t] = [all[k], all[k + 1], i - k];
    if (Math.abs(b.h - a.h) > 0.3 && Math.abs(b.h - a.h) < 90) {
      // Where it bends, it is a bend between the points as well, and not a row of straight pieces.
      const [u, w] = [t * (1 - t) * (1 - t) * STEP, -t * t * (1 - t) * STEP];
      const q = t * t * (3 - 2 * t);
      const [c0, s0, c1, s1] = [Math.cos(a.h * DEG), Math.sin(a.h * DEG), Math.cos(b.h * DEG), Math.sin(b.h * DEG)];
      return { p: [lerp(a.p[0], b.p[0], q) + c0 * u + c1 * w, lerp(a.p[1], b.p[1], t), lerp(a.p[2], b.p[2], q) + s0 * u + s1 * w] as P3, h: lerp(a.h, b.h, t) };
    }
    return { p: [lerp(a.p[0], b.p[0], t), lerp(a.p[1], b.p[1], t), lerp(a.p[2], b.p[2], t)] as P3, h: lerp(a.h, b.h, t) };
  };
  return {
    length, at,
    side: (s, off, y = 0) => {
      const { p, h } = at(s);
      return [p[0] - Math.sin(h * DEG) * off, p[1] + y, p[2] + Math.cos(h * DEG) * off];
    },
  };
}
/** Everyone keeps left. */
export const LANE = -1.9;
export const EDGE = 3.8;

/** Along a road from here to there: closer together near `mid`, `grain` is how fast that eases off, and closer where it bends, so that no corner shows. */
export const strides = (road: Road, a: number, b: number, mid: number, grain = 0.12) => {
  const out: number[] = [];
  let h = road.at(a).h;
  for (let s = a; s < b;) {
    out.push(s);
    const off = Math.abs(s - mid);
    let step = Math.max(2.5, off * grain);
    const most = 0.6 * Math.sqrt(Math.max(9, off));
    let next = road.at(s + step).h;
    while (step > 0.7 && Math.max(Math.abs(next - h), 2 * Math.abs(road.at(s + step / 2).h - h)) > most) { step *= 0.7; next = road.at(s + step).h; }
    s += step;
    h = next;
  }
  out.push(b);
  return out;
};


export type Surface = {
  ahead?: number; behind?: number; alpha?: number; grain?: number;
  /** Lanes each side of the middle, and how the edges are kept. */
  lanes?: 1 | 2; edges?: 'posts' | 'rail' | 'none';
  /** Where it starts and stops, whatever the view asks for. */
  from?: number; until?: number;
};
/** The road: solid, with its lines, its shoulders and what stands along them. */
export function drawRoad(pen: Pen, v: View, road: Road, s: number, o: Surface = {}) {
  const { ahead = 420, behind = 70, alpha = 1, lanes = 1, edges = 'none' } = o;
  const [a, b] = [Math.max(s - behind, o.from ?? -Infinity), Math.min(s + ahead, o.until ?? Infinity)];
  if (b - a < 1) return;
  const half = EDGE * lanes;
  const run = strides(road, a, b, clamp(s, a, b), o.grain);
  const strip = (z0: number, z1: number, y = 0) => face(v, [...run.map((d) => road.side(d, z0, y)), ...run.map((d) => road.side(d, z1, y)).reverse()]);
  pen.path(strip(half + 1.5, -half - 1.5), 'field', alpha);
  pen.path(strip(half, -half), 'ground', alpha);
  const along = (z: number, y = 0) => trace(v, run.map((d) => road.side(d, z, y)));
  pen.path(along(half + 1.5) + along(-half - 1.5), 'thin', alpha);
  pen.path(along(half - 0.18) + along(0.18 - half), 'line', alpha);
  if (lanes === 2) pen.path(along(0.12) + along(-0.12), 'detail', alpha);
  // Painted dashes: a real width close to, a line further off.
  let [near, far] = ['', ''];
  for (const z of lanes === 2 ? [-EDGE, EDGE] : [0]) {
    for (let k = Math.ceil(a / 9); k * 9 < Math.min(b, s + 190); k++) {
      const d = k * 9;
      if (Math.abs(d - s) < 46) near += face(v, [road.side(d, z - 0.075), road.side(d + 3.4, z - 0.075), road.side(d + 3.4, z + 0.075), road.side(d, z + 0.075)]);
      else far += trace(v, [road.side(d, z), road.side(d + 3.4, z)]);
    }
  }
  pen.path(near, 'lit', alpha);
  pen.path(far, 'thin', alpha);
  if (edges === 'none') return;
  let [posts, rail] = ['', ''];
  const step = edges === 'rail' ? 4 : 14;
  for (const z of [-half - 0.9, half + 0.9]) {
    for (let k = Math.ceil(Math.max(a, s - 40) / step); k * step < Math.min(b, s + (edges === 'rail' ? 90 : 230)); k++) { const d = k * step; posts += trace(v, [road.side(d, z), road.side(d, z, edges === 'rail' ? 0.72 : 0.95)]); }
    if (edges === 'rail') { const m = strides(road, a, Math.min(b, s + 240), clamp(s, a, b)); for (const y of [0.42, 0.57, 0.72]) rail += trace(v, m.map((d) => road.side(d, z, y))); }
  }
  pen.path(posts, 'thin', alpha);
  pen.path(rail, 'detail', alpha);
}

/** The red line the car leaves, from `from` to its tail. */
export function drawTrail(pen: Pen, v: View, road: Road, from: number, to: number, lane: (s: number) => number, alpha = 1) {
  if (to - from < 0.5) return;
  const pts: number[] = [];
  for (let d = to; d > from; d -= Math.max(1.5, (to - d) * 0.09)) pts.push(d);
  pts.push(from);
  pen.path(trace(v, pts.map((d) => road.side(d, lane(d), 0.02))), 'trail', alpha);
}

/** What a thing standing on the road takes the light from. */
/** `turn`: degrees off the way the road goes. */
export function shadow(pen: Pen, v: View, road: Road, s: number, z: number, long: number, wide: number, alpha = 1, turn = 0) {
  const pts: P3[] = [];
  const [ct, st] = [Math.cos(turn * DEG), Math.sin(turn * DEG)];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI; const [x, o] = [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.5 * (long / 2), Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.5 * (wide / 2)]; pts.push(road.side(s + x * ct - o * st, z + x * st + o * ct, 0.01)); }
  pen.path(face(v, pts), 'shade', alpha);
}

/* ── Far away ──────────────────────────────────────────────────────────── */

/** Where the camera faces along the ground, in degrees. */
export const bearing = (v: View) => v.shot.yaw - 90;
const spread = (v: View, w: number) => Math.min(80, (Math.atan(w / 2 / (v.shot.scale * v.shot.dist)) / DEG) * 1.25 + 4);

/** The ground, from the horizon down. */
export function drawEarth(pen: Pen, v: View, w: number, h: number) {
  const a = bearing(v) * DEG;
  const out = (b: number) => v.turn([v.eye[0] + 4e4 * Math.cos(b), 0, v.eye[2] + 4e4 * Math.sin(b)]);
  if (Math.abs(v.shot.roll) > 0.02) {
    // The camera leans, so the horizon does: a line through two places on it, and all that is under that.
    const [p, q] = [out(a - 0.6), out(a + 0.6)];
    if (p[2] < v.near && q[2] < v.near) {
      const [[x0, y0], [x1, y1]] = [v.flat(p), v.flat(q)];
      const k = (2 * (w + h)) / (Math.hypot(x1 - x0, y1 - y0) || 1);
      const [dx, dy, mx, my] = [(x1 - x0) * k, (y1 - y0) * k, (x0 + x1) / 2, (y0 + y1) / 2];
      pen.path(poly([[mx - dx, my - dy], [mx + dx, my + dy], [mx + dx - dy, my + dy + dx], [mx - dx - dy, my - dy + dx]]), 'earth');
      return;
    }
  }
  const far = out(a);
  const y = far[2] > v.near ? 0 : clamp(v.flat(far)[1], 0, h);
  if (y < h) pen.path(`M0 ${y.toFixed(1)}H${w}V${h}H0Z`, 'earth');
}

/** Mountains: ridges behind ridges, each hiding the one beyond, with spurs coming down them and their far sides in the shade. */
export function drawRidges(pen: Pen, v: View, w: number, seed = 1, tall = 1, /** The way a valley goes through them, in degrees. */ valley?: number) {
  // Out of sight well before you look straight down.
  const alpha = 1 - part(v.shot.pitch, 40, 52);
  if (alpha <= 0) return;
  const [mid, half] = [bearing(v), spread(v, w)];
  const top = (layer: number, a: number) => {
    let h = 0;
    for (let k = 0; k < 4; k++) {
      const f = (0.04 + layer * 0.017) * 2.1 ** k;
      const x = a * f + seed * 13.7 + layer * 5.3 + k * 2.1;
      const t = 1 - Math.abs(2 * (x - Math.floor(x)) - 1);
      // Rounder in the valleys than on the tops.
      h += lerp(t, t * t, 0.55) * lerp(0.5, 1.4, hash(Math.floor(x) + k * 57 + layer * 131 + seed * 7)) * 0.44 ** k;
    }
    return h;
  };
  ([[2600, 200, 0.2], [1700, 112, 0.32], [1050, 50, 0.5]] as const).forEach(([R, H, ink], layer) => {
    const at = (a: number, y: number): P3 => [v.eye[0] + R * Math.cos(a * DEG), y, v.eye[2] + R * Math.sin(a * DEG)];
    // Fixed to the compass, whatever the lens, so that they turn past as the road does and never change.
    const step = 1.25;
    const from = Math.floor((mid - half) / step);
    const n = Math.ceil((half * 2) / step) + 2;
    const dip = (a: number) => (valley === undefined ? 1 : lerp(0.22, 1, soft(part(Math.abs(((((a - valley + 180) % 360) + 360) % 360) - 180), 2.5, 15))));
    const tops = Array.from({ length: n }, (_, i) => top(layer, (from + i) * step) * H * tall * dip((from + i) * step));
    const ridge = tops.map((y, i) => at((from + i) * step, y));
    pen.path(face(v, [...ridge, at((from + n - 1) * step, 0), at(from * step, 0)]), `ridge-${layer as 0 | 1 | 2}`, alpha);
    if (layer) {
      let [shade, spurs] = ['', ''];
      for (let i = 1; i < n - 2; i++) {
        if (tops[i] < tops[i - 1] || tops[i] < tops[i + 1] || tops[i] < H * tall * 0.5) continue;
        // From each top a spur comes down, and what falls away from the light behind it is darker.
        const j = (k: number) => hash((from + i) * 3 + k + layer * 91) - 0.3;
        let e = i;
        while (e < n - 1 && tops[e + 1] < tops[e]) e++;
        const down = [0.72, 0.5, 0.24, 0.05].map((t, k) => at((from + i + (k + 1) * 0.42 + j(k) * 0.9) * step, tops[i] * t));
        shade += face(v, [...ridge.slice(i, e + 1), at((from + e) * step, tops[e] * 0.35), down[3], down[2], down[1], down[0]]);
        if (pen.lite < 2) spurs += trace(v, [ridge[i], ...down]);
      }
      pen.path(shade, layer > 1 ? 'ridge-1' : 'ridge-0', alpha);
      pen.path(spurs, 'thin', alpha * ink);
    }
    pen.path(trace(v, ridge), 'line', alpha * ink);
  });
}

/** Far woods along the horizon: crown against crown, higher and lower, and a line of pylons over them. */
export function drawWoods(pen: Pen, v: View, w: number, seed = 0, alpha = 1, tall = 1) {
  const on = alpha * (1 - part(v.shot.pitch, 30, 44));
  if (on <= 0) return;
  const [mid, half] = [bearing(v), spread(v, w)];
  const at = (a: number, y: number, R = 620): P3 => [v.eye[0] + R * Math.cos(a * DEG), y, v.eye[2] + R * Math.sin(a * DEG)];
  const step = 1.5;
  const from = Math.floor((mid - half) / step);
  const to = Math.ceil((mid + half) / step);
  if (pen.lite < 2) {
    let [masts, lines] = ['', ''];
    let last: P3 | null = null;
    for (let i = Math.floor(from / 9); i <= Math.ceil(to / 9); i++) {
      const a = i * 9 * step + hash(i) * 2;
      const n = at(a, 26 * tall);
      masts += trace(v, [at(a - 0.28, 0), at(a - 0.05, 24 * tall), at(a, 34 * tall), at(a + 0.05, 24 * tall), at(a + 0.28, 0)]) + trace(v, [at(a - 0.42, 26 * tall), at(a + 0.42, 26 * tall)]) + trace(v, [at(a - 0.3, 30 * tall), at(a + 0.3, 30 * tall)]) + trace(v, [at(a - 0.2, 9 * tall), at(a + 0.12, 17 * tall)]) + trace(v, [at(a + 0.2, 9 * tall), at(a - 0.12, 17 * tall)]);
      if (last) { const l = last; lines += trace(v, [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((t): P3 => [lerp(l[0], n[0], t), lerp(l[1], n[1], t) - 26 * tall * t * (1 - t), lerp(l[2], n[2], t)])); }
      last = n;
    }
    pen.path(lines + masts, 'thin', on * 0.5);
  }
  const pts: P3[] = [];
  for (let i = from; i <= to; i++) {
    const r = (k: number) => hash(i * 5 + k + seed * 31);
    // The wood as a whole rises and falls; each crown is broad, and flatter on one side.
    const h = (5 + 6 * r(0) + 5 * Math.sin(i * 0.31 + seed) * r(1)) * tall * (r(2) > 0.9 ? 1.45 : 1);
    const a = i * step;
    pts.push(at(a, h * 0.62), at(a + 0.12, h * 0.9), at(a + 0.42 + r(3) * 0.3, h), at(a + 1.05 + r(4) * 0.2, h * 0.93), at(a + 1.42, h * 0.72));
  }
  pen.path(face(v, [...pts, at((to + 1) * step, 0), at(from * step, 0)]), 'leaf-far', on);
}

/** Clouds: long, flat-bottomed, and hardly moving; each in one line that comes back to where it began. */
export function drawClouds(pen: Pen, v: View, w: number, t: number, seed = 0, alpha = 1) {
  const on = alpha * (1 - part(v.shot.pitch, 20, 34));
  if (on <= 0) return;
  const mid = bearing(v);
  let d = '';
  for (let i = 0; i < 16; i++) {
    const r = (k: number) => hash(i + k + seed * 17);
    const a = r(0) * 360 + t * 0.12;
    const off = ((a - mid + 540) % 360) - 180;
    if (Math.abs(off) > 62) continue;
    const e = lerp(11, 27, r(40));
    const R = 3000;
    const c = v.turn([v.eye[0] + R * Math.cos(a * DEG), v.eye[1] + R * Math.tan(e * DEG), v.eye[2] + R * Math.sin(a * DEG)]);
    if (c[2] > v.near) continue;
    const [x, y, k] = v.flat(c);
    const u = R * k * lerp(0.05, 0.1, r(80));
    if (x < -u * 2 || x > w + u * 2) continue;
    const f = (n: number) => n.toFixed(1);
    // From its left end, over one lump after another, to its right end; and its foot straight back.
    const tops = Array.from({ length: 6 }, (_, m): P2 => { const q = lerp(-1, 1, m / 5) + (m % 5 ? (r(m * 7 + 3) - 0.5) * 0.16 : 0); return [q, m % 5 ? 0.12 + 0.42 * (1 - q * q) * lerp(0.7, 1.15, r(m * 5 + 9)) : 0]; });
    d += `M${f(x - u)} ${f(y)}`;
    for (let m = 1; m < 6; m++) { const [p, q] = [tops[m - 1], tops[m]]; const s = Math.hypot(q[0] - p[0], q[1] - p[1]) * u * 0.58; d += `A${f(s)} ${f(s)} 0 0 1 ${f(x + q[0] * u)} ${f(y - q[1] * u)}`; }
    d += 'Z';
  }
  pen.path(d, 'detail', on * 0.24);
}

/** The sun, low, with the haze across it. */
export function drawSun(pen: Pen, v: View, a: number, e: number, size: number, alpha = 1) {
  const c = v.turn([v.eye[0] + 3000 * Math.cos(a * DEG), v.eye[1] + 3000 * Math.tan(e * DEG), v.eye[2] + 3000 * Math.sin(a * DEG)]);
  if (c[2] > v.near || alpha <= 0) return;
  const [x, y, k] = v.flat(c);
  const r = 3000 * k * size;
  const f = (n: number) => n.toFixed(1);
  pen.path(`M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`, 'end', alpha);
  let bars = `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
  for (let i = 1; i < 8; i++) { const yy = r * (i / 8) ** 0.8; const xx = Math.sqrt(Math.max(0, r * r - yy * yy)); bars += `M${f(x - xx)} ${f(y + yy)}H${f(x + xx)}`; }
  pen.path(bars, 'detail', alpha);
}

/** Birds, a few, going somewhere else. */
export function drawBirds(pen: Pen, v: View, t: number, a: number, alpha = 1) {
  let d = '';
  for (let i = 0; i < 9; i++) {
    const q = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.9 + t * 0.35;
    const e = 13 - Math.ceil(i / 2) * 0.45 + Math.sin(t * 0.7 + i) * 0.12;
    const c = v.turn([v.eye[0] + 900 * Math.cos(q * DEG), v.eye[1] + 900 * Math.tan(e * DEG), v.eye[2] + 900 * Math.sin(q * DEG)]);
    if (c[2] > v.near) continue;
    const [x, y, k] = v.flat(c);
    const u = 7 * k;
    const up = Math.sin(t * 6 + i * 1.7) * u * 0.5;
    d += `M${(x - u).toFixed(1)} ${(y - up).toFixed(1)}Q${(x - u * 0.4).toFixed(1)} ${(y - u * 0.35).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Q${(x + u * 0.4).toFixed(1)} ${(y - u * 0.35).toFixed(1)} ${(x + u).toFixed(1)} ${(y - up).toFixed(1)}`;
  }
  pen.path(d, 'detail', alpha);
}

/** Fields either side: plots with their furrows, each its own way, some of them lying fallow. */
export function drawFields(pen: Pen, v: View, road: Road, s: number, o: { seed?: number; alpha?: number; from?: number; ahead?: number; side?: -1 | 1 } = {}) {
  const { seed = 0, alpha = 1, from = 15, ahead = 230 } = o;
  let [tone, bunds, rows] = ['', '', ''];
  // The finest lines are not drawn on a slow machine, and need not be worked out.
  const lines = pen.lite < 2;
  for (let k = Math.floor((s - 70) / 34); k * 34 < s + ahead; k++) for (const side of o.side ? [o.side] : [-1, 1]) for (let r = 0; r < 4; r++) {
    const id = k * 11 + r * 3 + side + seed * 77;
    const kind = hash(id);
    if (!lines && kind <= 0.45) continue;
    const c = v.turn(road.side(k * 34 + 17, side * (from + r * 27 + 13.5)));
    if (c[2] > v.near + 20) continue;
    // No two plots quite square: each bank stands a little off its line.
    const j = (n: number) => (hash(id * 3 + n) - 0.5) * 3;
    const [d0, d1] = [k * 34 + 1, k * 34 + 33];
    const [z0, z1] = [side * (from + r * 27 + 1), side * (from + r * 27 + 26)];
    const q = [road.side(d0, z0), road.side(d1 + j(1), z0), road.side(d1 + j(2), z1 + j(3)), road.side(d0 + j(4), z1 + j(5))];
    if (kind > 0.45) tone += face(v, q);
    if (!lines) continue;
    bunds += trace(v, q, true);
    const n = kind > 0.6 || -c[2] > 100 ? 0 : -c[2] < 50 ? 7 : 4;
    const mix = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    for (let i = 1; i < n; i++) rows += kind > 0.3 ? trace(v, [mix(q[0], q[3], i / n), mix(q[1], q[2], i / n)]) : trace(v, [mix(q[0], q[1], i / n), mix(q[3], q[2], i / n)]);
  }
  pen.path(tone, 'field', alpha);
  pen.path(rows, 'thin', alpha * 0.28);
  pen.path(bunds, 'thin', alpha * 0.5);
}
