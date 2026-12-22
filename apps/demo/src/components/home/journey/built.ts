/**
 * What people have put up along the road: the big things a chapter of the page
 * is shown on, the hoardings between them, and a city. Each stands on the
 * ground at the origin and is read from +z, left to right along +x. A surface
 * for a chapter has the window's own shape, so that the page can take its place
 * to the pixel when the camera gets there.
 */

import { card, poster, posters, say, type Facts, type Sheet, type Talk } from './posters';
import { massif, type Massif } from './massif';
import { block, brick, disc, model, panel, steps, type Brush, type Corner, type Mark, type Model, type Skin, type Solid } from './solid';
import { DEG, face, lerp, trace, type Ink, type P2, type P3 } from './stage';

export type Built = { model: Model; face: Sheet };

/* ── The builder's kit ─────────────────────────────────────────────────── */

export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Once for each shape of window. */
const once = (make: (shape: number) => Built) => {
  const made = new Map<string, Built>();
  return (shape: number) => { const key = shape.toFixed(3); let b = made.get(key); if (!b) made.set(key, (b = make(shape))); return b; };
};
/** As wide as it likes, unless that makes it too tall. */
const fit = (wide: number, shape: number, tallest: number) => { const high = Math.min(tallest, wide / shape); return { wide: high * shape, high }; };

/** A line on a face, or a shape in a tone of its own, or both. */
export type Dab = Omit<Mark, 'ink'> & { ink?: Mark['ink'] };
/** A place on a wall: along it from its middle, as you face it, and up. */
export type On = (u: number, y: number) => P3;
export type Face = Solid['faces'][number];
const FACES = { front: 0, back: 1, under: 2, right: 3, top: 4, left: 5 } as const;
type Dress = { [K in keyof typeof FACES]?: Dab[] } & {
  /** The same for each wall: its map, and half its width. */
  walls?: (at: On, half: number, n: number) => Dab[];
  tone?: Skin; more?: Solid['more']; ghost?: boolean;
};
const dress = (f: Face, dabs: Dab[]) => {
  for (const { pts, ink, close, fill } of dabs) {
    if (fill) f.fills.push({ pts, tone: fill });
    if (ink) f.strokes.push({ pts: close ? [...pts, pts[0]] : pts, ink });
  }
};
/** A box, with something on any of its faces. */
export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, d: Dress = {}): Solid[] => {
  const [s] = brick(x0, x1, y0, y1, z0, z1, { tone: d.tone, more: d.more, ghost: d.ghost });
  const [x, z, hx, hz] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2];
  if (d.walls) {
    dress(s.faces[0], d.walls((u, y) => [x + u, y, z1], hx, 0));
    dress(s.faces[3], d.walls((u, y) => [x1, y, z - u], hz, 1));
    dress(s.faces[1], d.walls((u, y) => [x - u, y, z0], hx, 2));
    dress(s.faces[5], d.walls((u, y) => [x0, y, z + u], hz, 3));
  }
  for (const k of Object.keys(FACES) as (keyof typeof FACES)[]) if (d[k]) dress(s.faces[FACES[k]], d[k]!);
  return [s];
};
/** A box that is narrower, or wider, at the top. */
const taper = (x: number, z: number, y0: number, y1: number, a: P2, b: P2, tone?: Skin): Solid[] =>
  block([[-a[0], y0, a[1]], [a[0], y0, a[1]], [b[0], y1, b[1]], [-b[0], y1, b[1]]], { tone }).map((s) => moved(s, x, z));
const moved = (s: Solid, x: number, z: number): Solid => {
  const f = (p: P3): P3 => [p[0] + x, p[1], p[2] + z];
  return { ...s, faces: s.faces.map((q) => ({ ...q, d: q.d + q.n[0] * x + q.n[2] * z, pts: q.pts.map(f), fills: q.fills.map((t) => ({ ...t, pts: t.pts.map(f) })), strokes: q.strokes.map((t) => ({ ...t, pts: t.pts.map(f), edge: t.edge && { n: t.edge.n, d: t.edge.d + t.edge.n[0] * x + t.edge.n[2] * z } })) })) };
};

/** One flat piece of a closed shape, turned away from a point inside it. */
export const facet = (pts: P3[], inside: P3, tone?: Skin): Face => {
  const make = (q: P3[]) => panel(q, tone ?? 'side')[0].faces[0];
  let f = make(pts);
  if (f.n[0] * inside[0] + f.n[1] * inside[1] + f.n[2] * inside[2] > f.d) f = make([...pts].reverse());
  f.tone = tone ?? (f.n[1] > 0.62 ? 'top' : Math.abs(f.n[2]) >= Math.abs(f.n[0]) * 1.02 ? 'side' : 'end');
  return f;
};
/** A square bar from one place to another. */
export const beam = (a: P3, b: P3, thick = 0.2, tone?: Skin): Solid[] => {
  const d: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...d);
  const flat = Math.hypot(d[0], d[2]);
  const r: P3 = flat < 1e-6 ? [1, 0, 0] : [-d[2] / flat, 0, d[0] / flat];
  const u: P3 = [(d[1] * r[2] - d[2] * r[1]) / l, (d[2] * r[0] - d[0] * r[2]) / l, (d[0] * r[1] - d[1] * r[0]) / l];
  const h = thick / 2;
  const at = (o: P3, i: number, j: number): P3 => [o[0] + (r[0] * i + u[0] * j) * h, o[1] + (r[1] * i + u[1] * j) * h, o[2] + (r[2] * i + u[2] * j) * h];
  const end = (o: P3) => [at(o, -1, -1), at(o, 1, -1), at(o, 1, 1), at(o, -1, 1)];
  const [p, q] = [end(a), end(b)];
  const mid: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return [{ faces: [p, q, ...p.map((_, i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]])].map((pts) => facet(pts, mid, tone)) }];
};
/**
 * Turned on an upright axis from its outline, [radius, height] from the bottom:
 * columns, tanks, domes. Round ones show only their outline and the rings asked
 * for; `flat` ones every corner. `on` dresses the sides of its first storey.
 */
export const turned = (x: number, z: number, line: P2[], o: { n?: number; rings?: number[]; flat?: boolean; from?: number; on?: (at: On, half: number, n: number) => Dab[]; tone?: Skin } = {}): Solid[] => {
  const { n = 14, rings = [0, line.length - 1], flat = false, from = 0 } = o;
  const p = (i: number, j: number): P3 => { const a = (from + (i * 360) / n) * DEG; return [x + line[j][0] * Math.cos(a), line[j][1], z + line[j][0] * Math.sin(a)]; };
  const last = line.length - 1;
  const inside: P3 = [x, (line[0][1] + line[last][1]) / 2, z];
  const faces: Face[] = [];
  for (let j = 0; j < last; j++) {
    const ring = Array.from({ length: n }, (_, i) => facet([p(i + 1, j), p(i, j), ...(line[j + 1][0] > 1e-3 ? [p(i, j + 1), p(i + 1, j + 1)] : [p(i, j + 1)])], inside, o.tone));
    ring.forEach((f, i) => {
      const seam = (m: number, beside: Face) => ({ pts: [p(m, j), p(m, j + 1)], ink: 'line' as const, edge: flat ? undefined : { n: beside.n, d: beside.d } });
      f.strokes = [seam(i, ring[(i + n - 1) % n]), seam(i + 1, ring[(i + 1) % n])];
      if (rings.includes(j)) f.strokes.push({ pts: [p(i, j), p(i + 1, j)], ink: 'line' });
      if (rings.includes(j + 1)) f.strokes.push({ pts: [p(i, j + 1), p(i + 1, j + 1)], ink: 'line' });
      if (o.on && !j) {
        const [a, b] = [p(i + 1, 0), p(i, 0)];
        const half = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2;
        dress(f, o.on((u, y) => { const t = 0.5 + u / (half * 2); return [lerp(a[0], b[0], t), y, lerp(a[2], b[2], t)]; }, half, i));
      }
    });
    faces.push(...ring);
  }
  for (const j of [0, last]) if (line[j][0] > 1e-3) { const cap = facet(Array.from({ length: n }, (_, i) => p(i, j)), inside, o.tone); cap.strokes = []; faces.push(cap); }
  return [{ faces }];
};
/** Straight up from a plan (anticlockwise seen from above, or not), perhaps to another; gentle corners are left soft. */
export const prism = (plan: P2[], y0: number, y1: number, o: { to?: P2[]; tone?: Skin; on?: (at: On, half: number, n: number) => Dab[] } = {}): Solid[] => {
  const up = o.to ?? plan;
  const n = plan.length;
  const inside: P3 = [plan.reduce((a, p) => a + p[0], 0) / n, (y0 + y1) / 2, plan.reduce((a, p) => a + p[1], 0) / n];
  const at = (i: number, top: boolean): P3 => { const p = (top ? up : plan)[(i + n) % n]; return [p[0], top ? y1 : y0, p[1]]; };
  const walls = plan.map((_, i) => facet([at(i, false), at(i + 1, false), at(i + 1, true), at(i, true)], inside, o.tone));
  walls.forEach((f, i) => {
    f.strokes = [{ pts: [at(i, true), at(i + 1, true)], ink: 'line' }, { pts: [at(i, false), at(i + 1, false)], ink: 'line' }];
    for (const [m, q] of [[i, i - 1], [i + 1, i + 1]]) {
      const beside = walls[(q + n) % n];
      const soft = f.n[0] * beside.n[0] + f.n[2] * beside.n[2] > 0.7;
      f.strokes.push({ pts: [at(m, false), at(m, true)], ink: 'line', edge: soft ? { n: beside.n, d: beside.d } : undefined });
    }
    if (!o.on) return;
    // As you face it: from its left end to its right.
    const [p, q] = [at(i, false), at(i + 1, false)];
    const turn = f.n[2] * (q[0] - p[0]) - f.n[0] * (q[2] - p[2]) > 0;
    const [l, r] = turn ? [p, q] : [q, p];
    const half = Math.hypot(q[0] - p[0], q[2] - p[2]) / 2;
    dress(walls[i], o.on((u, y) => [lerp(l[0], r[0], 0.5 + u / (half * 2)), y, lerp(l[2], r[2], 0.5 + u / (half * 2))], half, i));
  });
  const caps = [false, true].map((t) => { const f = facet(plan.map((_, i) => at(i, t)), inside, t ? 'top' : 'end'); f.strokes = []; return f; });
  return [{ faces: [...walls, ...caps] }];
};
type Runs = [ink: Ink, runs: P3[][]];
/** Rods, rails and ropes, too thin for sides: lines, in a space of their own. */
export const wire = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, runs: Runs[], least = 5): Solid[] =>
  box(x0, x1, y0, y1, z0, z1, { ghost: true, more: ({ pen, v, w, opacity, k }) => { if (k > least) for (const [ink, list] of runs) pen.path(list.map((r) => trace(v, r.map(w.pt))).join(''), ink, opacity); } });
/** Crossed rods between two uprights, floor by floor. */
const cross = (x0: number, x1: number, y0: number, y1: number, n: number, at: On): P3[][] =>
  steps(y0, y1, n).slice(0, n).flatMap((y) => { const t = y + (y1 - y0) / n; return [[at(x0, y), at(x1, t)], [at(x1, y), at(x0, t)], [at(x0, t), at(x1, t)]]; });
/** A mast of four legs, braced on every side. */
export const lattice = (x: number, z: number, half: number, y0: number, y1: number, n: number, leg = 0.13): Solid[] => {
  const h = half - leg;
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => box(x + a * half - (a > 0 ? leg : 0), x + a * half + (a > 0 ? 0 : leg), y0, y1, z + b * half - (b > 0 ? leg : 0), z + b * half + (b > 0 ? 0 : leg)));
  const e = leg * 0.3;
  return [
    ...legs,
    ...[1, -1].flatMap((s) => [
      ...wire(x - h, x + h, y0, y1, z + s * (half - e) - e * 0.5, z + s * (half - e) + e * 0.5, [['detail', cross(-h, h, y0, y1, n, (u, y) => [x + u, y, z + s * (half - e)])]]),
      ...wire(x + s * (half - e) - e * 0.5, x + s * (half - e) + e * 0.5, y0, y1, z - h, z + h, [['detail', cross(-h, h, y0, y1, n, (u, y) => [x + s * (half - e), y, z + u])]]),
    ]),
  ];
};
/** A ladder on a wall, or in the air. */
export const rungs = (at: On, u: number, y0: number, y1: number, gap = 0.4): Runs[] => [
  ['detail', [[at(u - 0.2, y0), at(u - 0.2, y1)], [at(u + 0.2, y0), at(u + 0.2, y1)]]],
  ['thin', steps(y0 + gap, y1, Math.round((y1 - y0) / gap)).map((y) => [at(u - 0.2, y), at(u + 0.2, y)])],
];
/** A rail on posts: its top, its middle, its uprights. */
export const rail = (at: On, u0: number, u1: number, y: number, high = 1, every = 1.2): Runs[] => {
  const n = Math.max(1, Math.round(Math.abs(u1 - u0) / every));
  return [['detail', [[at(u0, y + high), at(u1, y + high)], ...steps(u0, u1, n).map((u) => [at(u, y), at(u, y + high)])]], ['thin', [[at(u0, y + high * 0.5), at(u1, y + high * 0.5)]]]];
};

/* Dabs. */
export const quad = (at: On, u0: number, u1: number, y0: number, y1: number): P3[] => [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)];
export const pane = (at: On, u0: number, u1: number, y0: number, y1: number, fill: Skin = 'glass', ink: Mark['ink'] = 'line'): Dab => ({ pts: quad(at, u0, u1, y0, y1), fill, ink, close: true });
export const thin = (...pts: P3[]): Mark => ({ pts, ink: 'thin' });
export const mark = (...pts: P3[]): Mark => ({ pts, ink: 'line' });
/** An opening with an arch to it; `peak` above one is pointed. */
export const arched = (at: On, u: number, y: number, wide: number, high: number, fill: Skin = 'glass', peak = 1): Dab => {
  const r = wide / 2;
  const spring = y + high - r * peak;
  return { pts: [at(u - r, y), at(u + r, y), ...steps(0, 180, 10).map((a) => at(u + r * Math.cos(a * DEG) * (peak > 1 ? lerp(1, 0.94, Math.sin(a * DEG)) : 1), spring + r * peak * Math.sin(a * DEG) ** (peak > 1 ? 1.25 : 1)))], fill, ink: 'line', close: true };
};
/** Storeys of a wall: a ribbon of glass each, a few panes of it lit, mullions between. */
export const floors = (at: On, u0: number, u1: number, y0: number, y1: number, o: { storey?: number; glass?: number; panes?: number; seed?: number; lit?: number } = {}): Dab[] => {
  const { storey = 3.6, glass = 0.62, panes = 6, seed = 1, lit = 0.12 } = o;
  const n = Math.max(1, Math.round((y1 - y0) / storey));
  const [h, wide] = [(y1 - y0) / n, (u1 - u0) / panes];
  const out: Dab[] = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h + h * (1 - glass) * 0.6;
    out.push(pane(at, u0, u1, y, y + h * glass, 'glass', 'thin'));
    for (let p = 0; p < panes; p++) if (hash(seed * 31 + i * 7.3 + p * 3.1) < lit) out.push({ pts: quad(at, u0 + p * wide + wide * 0.08, u0 + (p + 1) * wide - wide * 0.08, y + h * 0.05, y + h * (glass - 0.05)), fill: 'lit' });
  }
  for (let p = 1; p < panes; p++) out.push(thin(at(u0 + p * wide, y0), at(u0 + p * wide, y1)));
  return out;
};
/** Slats, planks, courses: so many lines across. */
export const lines = (at: On, u0: number, u1: number, y0: number, y1: number, n: number): Dab[] => steps(y0, y1, n).slice(1, n).map((y) => thin(at(u0, y), at(u1, y)));
export const uprights = (at: On, u0: number, u1: number, y0: number, y1: number, n: number): Dab[] => steps(u0, u1, n).slice(1, n).map((u) => thin(at(u, y0), at(u, y1)));
/** Bricks showing where the plaster has gone. */
const bricks = (at: On, u: number, y: number, rows: number, cols: number): Dab[] => Array.from({ length: rows }, (_, j) => {
  const [a, b] = [Math.floor(hash(j * 3 + u) * 2), cols - Math.floor(hash(j * 5 + y) * 2)];
  return [thin(at(u + a * 0.3, y + j * 0.13), at(u + b * 0.3, y + j * 0.13)), ...Array.from({ length: Math.max(0, b - a) }, (_, i) => thin(at(u + (a + i + (j % 2) / 2) * 0.3, y + j * 0.13), at(u + (a + i + (j % 2) / 2) * 0.3, y + (j + 1) * 0.13)))];
}).flat();

/** The blank a chapter goes on: flat, in the page's own colour, nothing before it. */
const blank = (s: Sheet, deep = 0.3, d: Dress = {}, more?: (b: Brush) => void): Solid[] =>
  box(s.x - s.wide / 2, s.x + s.wide / 2, s.y - s.high / 2, s.y + s.high / 2, s.z - deep, s.z, { ...d, more: (b) => {
    if (b.eye[2] <= s.z) return;
    const edge = quad((u, y) => b.w.pt([s.x + u, y, s.z]), -s.wide / 2, s.wide / 2, s.y - s.high / 2, s.y + s.high / 2);
    b.pen.path(face(b.v, edge), 'page', b.opacity);
    b.pen.path(trace(b.v, edge, true), 'detail', b.opacity);
    more?.(b);
  } });
/** Four rails round a surface. */
const frame = (s: Sheet, t: number, z0: number, z1: number, d: Dress = {}): Solid[] => {
  const [l, r, b, u] = [s.x - s.wide / 2, s.x + s.wide / 2, s.y - s.high / 2, s.y + s.high / 2];
  return [...box(l - t, l, b - t, u + t, z0, z1, d), ...box(r, r + t, b - t, u + t, z0, z1, d), ...box(l, r, b - t, b, z0, z1, d), ...box(l, r, u, u + t, z0, z1, d)];
};
/** Lamps on arms over the top of a board, looking back at it. */
const lamps = (x0: number, x1: number, y: number, n: number, out = 1.1): Solid[] => steps(x0, x1, n - 1).flatMap((x) => [
  ...wire(x - 0.02, x + 0.02, y, y + 0.6, 0.02, out - 0.2, [['detail', [[[x, y, 0.03], [x, y + 0.5, 0.35], [x, y + 0.45, out - 0.2]]]]]),
  ...box(x - 0.24, x + 0.24, y + 0.28, y + 0.44, out - 0.2, out + 0.12, { under: [{ pts: [[x - 0.18, y + 0.28, out - 0.15], [x + 0.18, y + 0.28, out - 0.15], [x + 0.18, y + 0.28, out + 0.07], [x - 0.18, y + 0.28, out + 0.07]], fill: 'lit' }] }),
]);
/** A walkway under a board, for whoever pastes it. */
const catwalk = (x0: number, x1: number, y: number, out = 0.75, back = 0.02): Solid[] => [
  ...box(x0, x1, y - 0.08, y, back, out, { top: uprights((u, z) => [u, y, z], x0, x1, back, out, Math.round((x1 - x0) / 0.5)) }),
  ...wire(x0, x1, y, y + 0.62, out - 0.03, out, rail((u, h) => [u, h, out - 0.015], x0, x1, y, 0.6, 1.3)),
];

/* ── 1. The drive-in ───────────────────────────────────────────────────── */

export const driveIn = once((shape) => {
  const { wide, high } = fit(20, shape, 16);
  const s: Sheet = { x: 0, y: 4.4 + high / 2, z: 0, wide, high };
  const [r, foot, top] = [wide / 2, 4.4, 4.4 + high];
  const t = 0.5;
  const legs = steps(-r, r, wide > 12 ? 4 : 2);
  const name = Math.min(1.25, wide * 0.16);
  const [sw, sy] = [name * 5.4, top + t + 0.75];
  const [hx, hz] = [-r - 5.4, 2.2];
  return { face: s, model: model(() => [
    ...blank(s, 0.3, { back: [...lines((u, y) => [u, y, -0.3], -r, r, foot, top, 14)] }, card(s, 'Now showing', 'If it’s a line, it scrolls')),
    ...frame(s, t, -0.45, 0.22, { front: [...steps(foot + 0.6, top - 0.6, 6).flatMap((y) => [-1, 1].map((q): Dab => thin([q * (r + 0.12), y, 0.221], [q * (r + 0.38), y, 0.221])))] }),
    // Timber under it, crossed; and steel behind, down to the ground.
    ...legs.flatMap((x) => box(x - 0.24, x + 0.24, 0, foot - t, -0.42, 0.06, { front: [thin([x - 0.08, 0.2, 0.061], [x - 0.08, foot - 0.7, 0.061]), thin([x + 0.1, 0.5, 0.061], [x + 0.1, foot - 0.6, 0.061])] })),
    ...legs.slice(1).flatMap((x, i) => [
      ...wire(legs[i] + 0.24, x - 0.24, 0.3, foot - t - 0.1, -0.24, -0.12, [['line', cross(legs[i] + 0.24, x - 0.24, 0.35, foot - t - 0.2, 1, (u, y) => [u, y, -0.18])], ['detail', cross(legs[i] + 0.4, x - 0.4, 0.35, foot - t - 0.2, 1, (u, y) => [u, y, -0.18])]]),
      ...box(legs[i] + 0.24, x - 0.24, 0.08, 0.3, -0.3, -0.06),
    ]),
    ...[0.2, 0.55, 0.9].flatMap((q) => box(-r - t, r + t, foot + high * q, foot + high * q + 0.22, -0.7, -0.45)),
    ...legs.flatMap((x) => [...beam([x, foot + high * 0.93, -0.86], [x, 0, -7], 0.26), ...beam([x, foot + 0.4, -0.72], [x, 0.1, -3.2], 0.2)]),
    ...legs.slice(1).flatMap((x, i) => wire(legs[i], x, 0.3, foot + high * 0.5, -6.8, -3.9, [['thin', [[[legs[i], 0.4, -6.75], [x, foot + high * 0.5, -3.95]], [[x, 0.4, -6.75], [legs[i], foot + high * 0.5, -3.95]]]]])),
    ...wire(r + t + 0.05, r + t + 0.55, 0, top + t + 1, -0.1, -0.02, rungs((u, y) => [u, y, -0.06], r + t + 0.3, 0, top + t + 0.9)),
    // Its name, in bulbs.
    ...[-0.4, 0.4].flatMap((q) => box(sw * q - 0.09, sw * q + 0.09, top + t, sy, -0.3, -0.12)),
    ...wire(-sw * 0.4 + 0.1, sw * 0.4 - 0.1, top + t, sy, -0.24, -0.18, [['detail', cross(-sw * 0.4 + 0.1, sw * 0.4 - 0.1, top + t + 0.05, sy - 0.05, 1, (u, y) => [u, y, -0.2])]]),
    ...box(-sw / 2, sw / 2, sy, sy + name * 1.35, -0.42, 0, {
      front: [...steps(-sw / 2 + 0.18, sw / 2 - 0.18, 14).flatMap((u) => [0.1, 1.25].map((q): Dab => ({ pts: disc(u, sy + name * q, 0.002, 0.045, 'z', 6), fill: 'lit' }))), { pts: [[-name * 2.05, sy + name * 0.24, 0.002], [name * 2.05, sy + name * 0.24, 0.002]], ink: 'red' }],
      more: (b) => say(b, 'DRIVE-IN', [0, sy + name * 0.38, 0.01], name * 0.98),
    }),
    // A horn on a pole each side, and the hut you pay at.
    ...[-1, 1].flatMap((q) => { const x = q * (r + 2.6); return [
      ...box(x - 0.07, x + 0.07, 0, 3.6, 3.93, 4.07),
      ...box(x - 0.42, x + 0.42, 3.6, 4.2, 3.7, 4.3, { walls: (at, h) => [{ pts: quad(at, -h + 0.08, h - 0.08, 3.68, 4.12), fill: 'glass', ink: 'thin', close: true }, ...lines(at, -h + 0.08, h - 0.08, 3.68, 4.12, 5)] }),
    ]; }),
    ...box(hx - 1.3, hx + 1.3, 0, 0.18, hz - 1.3, hz + 1.3),
    ...box(hx - 1.15, hx + 1.15, 0.18, 2.6, hz - 1.15, hz + 1.15, {
      walls: (at, h, n) => n === 1 ? [pane(at, -0.42, 0.42, 0.18, 2.2, 'end'), { pts: disc(hx + 1.151, 1.15, hz - 0.3, 0.03, 'x', 6), fill: 'lit' }, thin(at(-0.3, 0.4), at(0.3, 0.4), at(0.3, 1.95), at(-0.3, 1.95), at(-0.3, 0.4))]
        : [pane(at, -0.8, 0.8, 1.15, 2.1, n ? 'glass' : 'lit'), mark(at(0, 1.15), at(0, 2.1)), ...uprights(at, -h, h, 0.18, 1.02, 8)],
    }),
    ...box(hx - 0.95, hx + 0.95, 1.02, 1.1, hz + 1.15, hz + 1.5),
    ...box(hx - 1.4, hx + 1.4, 2.6, 3.05, hz - 1.4, hz + 1.4, { front: [], more: (b) => say(b, 'TICKETS', [hx, 2.7, hz + 1.41], 0.32) }),
    ...taper(hx, hz, 3.05, 3.7, [1.4, 1.4], [0.3, 0.3]),
    // Bulbs from the hut to the screen, and a fence along its foot.
    ...wire(hx + 1.4, -r - t, 3, 5.2, 0.7, hz, (() => { const a: P3[] = steps(0, 1, 10).map((q) => [lerp(hx + 1.4, -r - t, q), lerp(3.1, 5.1, q) - 2.4 * q * (1 - q), lerp(hz, 0.7, q)]); return [['thin', [a]], ['star-big', a.slice(1, 10).map((p) => [p, [p[0] + 0.01, p[1], p[2]]])]] as Runs[]; })()),
    ...wire(-r - 0.4, r + 0.4, 0, 1, 0.75, 0.8, [['thin', steps(-r - 0.4, r + 0.4, Math.round(wide * 1.6)).map((x) => [[x, 0, 0.78], [x, 0.85, 0.78]])], ['detail', [[[-r - 0.4, 0.7, 0.78], [r + 0.4, 0.7, 0.78]], [[-r - 0.4, 0.3, 0.78], [r + 0.4, 0.3, 0.78]]]]]),
  ], wide, top) };
});

/* ── 2. The clock tower ────────────────────────────────────────────────── */

/** How much of the clock's own face there is, and the time on it, in hours. */
export const clock = { alpha: 1, time: 10.15 };

const DIAL: Sheet = { x: 0, y: 13, z: 2.42, wide: 3.6, high: 3.6 };
const dial = (b: Brush, at: On, r: number) => {
  const { pen, v, w, k } = b;
  const o = b.opacity * clock.alpha;
  const p = (a: number, q: number) => w.pt(at(q * r * Math.sin(a * DEG), DIAL.y + q * r * Math.cos(a * DEG)));
  pen.path(face(v, steps(0, 360, 40).map((a) => p(a, 1))), 'page', b.opacity);
  pen.path(trace(v, steps(0, 360, 40).map((a) => p(a, 1))), 'line', b.opacity);
  if (o <= 0.01) return;
  const tick = (n: number, from: number, to: number) => steps(0, 360, n).slice(0, n).map((a) => trace(v, [p(a, from), p(a, to)])).join('');
  pen.path(tick(60, 0.9, 0.95) + trace(v, steps(0, 360, 30).map((a) => p(a, 0.55))), 'thin', o);
  // Hours as wedges, the quarters double.
  pen.path(steps(0, 330, 11).map((a) => (a % 90 ? [0] : [-3, 3]).map((s) => face(v, [p(a + s - 1.2, 0.68), p(a + s + 1.2, 0.68), p(a + s + 1.5, 0.87), p(a + s - 1.5, 0.87)])).join('')).join(''), 'lit', o);
  const hand = (a: number, long: number, fat: number) => face(v, [p(a + 180, 0.12), p(a - 90, fat), p(a, long), p(a + 90, fat)]);
  const h = clock.time % 12;
  const hands = hand(h * 30, 0.52, 0.055) + hand((h % 1) * 360, 0.82, 0.04);
  pen.path(hands, 'top', o);
  pen.path(hands, 'detail', o);
  if (k > 10) pen.path(trace(v, [p(h * 21600 + 180, 0.2), p(h * 21600, 0.86)]), 'red', o);
  pen.path(face(v, steps(0, 360, 12).map((a) => p(a, 0.05))), 'red-fill', o);
};

export const clockTower = once(() => {
  const storey = (half: number, y0: number, y1: number, walls: Dress['walls'], pilaster = 0.42): Solid[] => [
    ...box(-half, half, y0, y1, -half, half, { walls }),
    ...[-1, 1].flatMap((a) => [-1, 1].flatMap((c) => box(a * half + (a > 0 ? -pilaster : -0.12), a * half + (a > 0 ? 0.12 : pilaster), y0, y1, c * half + (c > 0 ? 0 : -0.12), c * half + (c > 0 ? 0.12 : 0), { [c > 0 ? 'front' : 'back']: [thin([a * (half - pilaster / 2 + 0.05), y0 + 0.4, c * (half + 0.121)], [a * (half - pilaster / 2 + 0.05), y1 - 0.4, c * (half + 0.121)])] }))),
  ];
  const cornice = (half: number, y: number, h = 0.36): Solid[] => [
    ...box(-half - 0.22, half + 0.22, y, y + h * 0.45, -half - 0.22, half + 0.22),
    ...box(-half - 0.45, half + 0.45, y + h * 0.45, y + h, -half - 0.45, half + 0.45),
  ];
  const side = DIAL.z - 0.06;
  return { face: DIAL, model: model(() => [
    ...[4.2, 3.8, 3.4].flatMap((h, i) => box(-h, h, i * 0.28, (i + 1) * 0.28, -h, h)),
    ...storey(2.7, 0.84, 5.2, (at, h, n) => [
      arched(at, 0, 0.84, 2.3, 3.6, 'side', 1.25), arched(at, 0, 0.84, 1.8, 3.2, n % 2 ? 'glass' : 'end', 1.25),
      ...(n % 2 ? [] : [mark(at(0, 0.84), at(0, 3.6)), ...uprights(at, -0.9, 0.9, 0.84, 2.6, 6)]),
      ...[1.6, 2.5, 3.4, 4.3].flatMap((y) => [-1, 1].map((q) => thin(at(q * (h - 0.42), y), at(q * 1.25, y)))),
      pane(at, -1.4, 1.4, 4.62, 5.0, 'end', 'thin'),
    ]),
    ...cornice(2.7, 5.2),
    ...storey(2.4, 5.56, 10.2, (at) => [
      ...[-0.92, 0.92].flatMap((u) => [arched(at, u, 6.4, 1.3, 3.1, 'side', 1.3), arched(at, u, 6.4, 0.98, 2.8, 'glass', 1.3), ...lines(at, u - 0.49, u + 0.49, 6.4, 8.5, 8)]),
      ...[-0.92, 0.92].map((u) => pane(at, u - 0.7, u + 0.7, 6.05, 6.3, 'top')), thin(at(-1.9, 9.82), at(1.9, 9.82)),
    ]),
    ...cornice(2.4, 10.2),
    ...storey(2.3, 10.56, 15.3, (at, h, n) => (n === 0 ? [] : [
      { pts: steps(0, 360, 32).slice(0, 32).map((a) => at(2.02 * Math.cos(a * DEG), DIAL.y + 2.02 * Math.sin(a * DEG))), fill: 'top', ink: 'line', close: true } as Dab,
      { pts: steps(0, 360, 32).slice(0, 32).map((a) => at(1.72 * Math.cos(a * DEG), DIAL.y + 1.72 * Math.sin(a * DEG))), fill: 'glass', ink: 'line', close: true } as Dab,
      ...steps(0, 330, 11).map((a) => mark(at(1.4 * Math.sin(a * DEG), DIAL.y + 1.4 * Math.cos(a * DEG)), at(1.62 * Math.sin(a * DEG), DIAL.y + 1.62 * Math.cos(a * DEG)))),
      mark(at(0, DIAL.y), at(-0.72, DIAL.y + 0.42)), mark(at(0, DIAL.y), at(1.15, DIAL.y + 0.62)),
    ]), 0.3),
    // The dial, proud of the wall, in its ring.
    ...box(-2.0, 2.0, 10.8, 15.1, 2.3, side, { tone: 'side', front: [
      { pts: steps(0, 360, 40).slice(0, 40).map((a) => [2.0 * Math.cos(a * DEG), DIAL.y + 2.0 * Math.sin(a * DEG), side + 0.001] as P3), fill: 'top', ink: 'line', close: true },
      ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]): Dab => ({ pts: steps(20, 70, 4).map((g) => [a * (1.92 - 0.34 * Math.cos(g * DEG)), DIAL.y + c * (1.98 - 0.34 * Math.sin(g * DEG)), side + 0.001] as P3), ink: 'thin' })),
    ] }),
    ...box(-1.8, 1.8, DIAL.y - 1.8, DIAL.y + 1.8, side, DIAL.z, { ghost: true, more: (b) => { if (b.eye[2] > DIAL.z) dial(b, (u, y) => [u, y, DIAL.z], 1.8); } }),
    ...cornice(2.3, 15.3, 0.5),
    // Up top: a parapet, a little dome on each corner, and the big one.
    ...box(-2.5, 2.5, 15.8, 16.7, -2.5, 2.5, { walls: (at, h) => [...steps(-h + 0.55, h - 0.55, 9).map((u) => arched(at, u, 15.95, 0.24, 0.55, 'glass', 1.2)), mark(at(-h, 16.55), at(h, 16.55))] }),
    ...[-1, 1].flatMap((a) => [-1, 1].flatMap((c) => [
      ...turned(a * 2.05, c * 2.05, [[0.3, 16.7], [0.3, 17.5]], { n: 8, flat: true }),
      ...turned(a * 2.05, c * 2.05, [[0.46, 17.5], [0.44, 17.75], [0.26, 18.05], [0, 18.3]], { n: 10 }),
    ])),
    ...turned(0, 0, [[1.6, 16.7], [1.6, 18.9]], { n: 8, flat: true, from: 22.5, on: (at) => [arched(at, 0, 16.9, 0.72, 1.6, 'glass', 1.35)] }),
    ...turned(0, 0, [[1.95, 18.9], [1.95, 19.15]], { n: 16 }),
    ...turned(0, 0, [[1.62, 19.15], [1.78, 19.6], [1.72, 20.3], [1.38, 21.2], [0.82, 21.9], [0.34, 22.3]], { n: 16, rings: [0, 5] }),
    ...turned(0, 0, [[0.5, 22.3], [0.5, 22.42]], { n: 10 }), ...turned(0, 0, [[0.2, 22.42], [0.3, 22.7], [0.1, 23.05]], { n: 8, rings: [1] }), ...turned(0, 0, [[0.05, 23.05], [0, 24.3]], { n: 4 }),
  ], 8.4, 24) };
});

/* ── 3. The painted wall ───────────────────────────────────────────────── */

export const mural = once((shape) => {
  const { wide, high } = fit(9.4, shape, 7);
  const s: Sheet = { x: 0, y: 3.05 + high / 2, z: 0.06, wide, high };
  const [half, deep, roof] = [6.2, 10, 10.6];
  const [l, r, b, t] = [-wide / 2, wide / 2, 3.05, 3.05 + high];
  /** Windows with their shutters open, under a slab against the sun. */
  const shutters = (at: On, u: number, y: number): Dab[] => [
    pane(at, u - 0.55, u + 0.55, y, y + 1.5), mark(at(u, y), at(u, y + 1.5)), thin(at(u - 0.55, y + 0.75), at(u + 0.55, y + 0.75)),
    ...[-1, 1].flatMap((q) => [pane(at, u + q * 0.57, u + q * 1.05, y, y + 1.5, 'top'), ...lines(at, u + q * 0.62, u + q * 1.0, y + 0.1, y + 1.4, 7)]),
    pane(at, u - 0.75, u + 0.75, y + 1.62, y + 1.76, 'top'),
  ];
  const [vx, vh] = [half + 3.6, 3.05];
  return { face: s, model: model(() => [
    ...box(-half, half, 0, roof - 0.7, -deep, 0, {
      front: ((at: On): Dab[] => [
        // The whitewash stops short of the edges; brick where it has come away.
        thin(at(-half, 0.95), at(half, 0.95)), ...uprights(at, -half, half, 0, 0.95, 16),
        { pts: quad(at, l - 0.22, r + 0.22, b - 0.22, t + 0.22), fill: 'top', ink: 'line', close: true },
        ...bricks(at, -5.95, 1.35, 6, 4), ...bricks(at, 4.75, 8.7, 6, 4), ...bricks(at, 4.9, 1.2, 4, 3), ...bricks(at, -6, 7.9, 5, 2),
        thin(at(-2.6, 1.0), at(-2.2, 1.6), at(-2.35, 2.0), at(-1.9, 2.7)), thin(at(-2.2, 1.6), at(-1.8, 1.75)), thin(at(2.9, 1.05), at(3.2, 1.7), at(3.05, 2.3)),
        ...(wide < 6 ? [-4.1, 4.1].flatMap((u) => [3.7, 6.7].flatMap((y) => shutters(at, u, y))) : []),
      ])((u, y) => [u, y, 0]),
      right: ((at: On): Dab[] => [
        // Under the veranda: two shutters down, one up, and a light on in it.
        ...[-3.4, 0].flatMap((u) => [pane(at, u - 1.45, u + 1.45, 0.35, 2.7, 'end'), ...lines(at, u - 1.45, u + 1.45, 0.35, 2.7, 13), mark(at(u - 0.2, 0.5), at(u + 0.2, 0.5))]),
        pane(at, 1.95, 4.75, 0.35, 2.7, 'lit'), pane(at, 2.1, 4.6, 1.15, 1.32, 'side'), pane(at, 2.1, 4.6, 1.75, 1.85, 'side'), pane(at, 2.0, 4.7, 0.35, 1.05, 'top'),
        ...steps(2.3, 4.4, 7).map((u) => pane(at, u - 0.1, u + 0.1, 1.32, 1.62, 'glass', 'thin')),
        ...[-3.1, 0, 3.1].flatMap((u) => shutters(at, u, 7.3)), thin(at(-5, 6.85), at(5, 6.85)),
      ])((u, y) => [half, y, -deep / 2 - u]),
      left: ((at: On): Dab[] => [...[-3, 0, 3].flatMap((u) => [...shutters(at, u, 1.4), ...shutters(at, u, 6.2)]), thin(at(-5, 4.9), at(5, 4.9))])((u, y) => [-half, y, -deep / 2 + u]),
      back: ((at: On): Dab[] => [-3.6, 0, 3.6].flatMap((u) => [...shutters(at, u, 1.4), ...shutters(at, u, 6.2)]))((u, y) => [-u, y, -deep]),
    }),
    ...blank(s, 0.055, {}, card(s, 'Notes', 'drawn as you read')),
    // The roof: a parapet round it, the stair's own room, the tank, the washing.
    ...box(-half, half, roof - 0.7, roof, -0.2, 0, { front: [thin([-half, roof - 0.2, 0.001], [half, roof - 0.2, 0.001])] }), ...box(-half, half, roof - 0.7, roof, -deep, -deep + 0.2),
    ...box(-half, -half + 0.2, roof - 0.7, roof, -deep + 0.2, -0.2), ...box(half - 0.2, half, roof - 0.7, roof, -deep + 0.2, -0.2, { right: [thin([half + 0.001, roof - 0.2, -0.3], [half + 0.001, roof - 0.2, -deep + 0.3])] }),
    ...box(1.6, 4.4, roof - 0.7, roof + 1.7, -8.6, -5.6, { front: [pane((u, y) => [3 + u, y, -5.6], -0.45, 0.45, roof - 0.7, roof + 1.3)] }), ...box(1.35, 4.65, roof + 1.7, roof + 1.88, -8.85, -5.35),
    ...box(-4.4, -2.4, roof - 0.7, roof + 0.4, -8, -6, { walls: (at, h) => [pane(at, -h + 0.18, h - 0.18, roof - 0.7, roof + 0.2)] }),
    ...turned(-3.4, -7, [[0.95, roof + 0.4], [0.95, roof + 1.7], [0.32, roof + 2.05], [0.32, roof + 2.2]], { n: 16, rings: [0, 1, 2, 3] }),
    ...wire(-1.9, 1.3, roof - 0.7, roof + 1.1, -4, -3.9, [
      ['detail', [[[-1.9, roof - 0.6, -3.95], [-1.9, roof + 1.05, -3.95]], [[1.3, roof - 0.6, -3.95], [1.3, roof + 1.05, -3.95]], [[-1.9, roof + 1, -3.95], [-0.3, roof + 0.86, -3.95], [1.3, roof + 1, -3.95]]]],
      ['line', [[-1.4, 0.7], [-0.4, 0.9], [0.55, 0.5]].map(([x, h]) => [[x, roof + 0.92, -3.95], [x + 0.62, roof + 0.88, -3.95], [x + 0.6, roof + 0.88 - h, -3.95], [x + 0.04, roof + 0.9 - h, -3.95], [x, roof + 0.92, -3.95]])],
    ]),
    // The sign over the shop.
    ...box(half, half + 0.16, 4.75, 6.35, -8.9, -1.1, { right: [{ pts: quad((u, y) => [half + 0.161, y, -5 - u], -3.75, 3.75, 4.9, 6.2), ink: 'thin', close: true }], more: (b) => {
      say(b, 'HIGHWAY DHABA', [half + 0.17, 5.42, -5], 0.82, 'word', { right: [0, 0, -1] });
      say(b, 'open all night', [half + 0.17, 5.06, -5], 0.3, 'mono', { right: [0, 0, -1] });
    } }),
    // The veranda: tiles on four posts, a step up to it.
    ...box(half, vx, 0, 0.35, -9.6, -0.4, { right: [thin([vx + 0.001, 0.18, -0.4], [vx + 0.001, 0.18, -9.6])] }),
    ...block([[half, 4.15, 4.7], [vx + 0.25, vh, 4.7], [vx + 0.25, vh + 0.16, 4.7], [half, 4.42, 4.7]] as Corner[], { edge: { 2: [
      ...steps(-4.7, 4.7, 26).slice(1, 26).map((z): Mark => ({ pts: [[vx + 0.25, vh + 0.162, z], [half, 4.422, z]], ink: 'thin' })),
      ...[0.33, 0.66].map((q): Mark => ({ pts: [[lerp(vx + 0.25, half, q), lerp(vh + 0.162, 4.422, q), -4.7], [lerp(vx + 0.25, half, q), lerp(vh + 0.162, 4.422, q), 4.7]], ink: 'line' })),
    ] } }).map((q) => moved(q, 0, -5)),
    ...[-0.7, -3.5, -6.3, -9.1].flatMap((z) => box(vx - 0.2, vx - 0.02, 0.35, vh + 0.03, z - 0.09, z + 0.09)),
    // Under it and before it: a bench, a table, the clay oven, two string beds.
    ...box(8.0, 8.9, 1.0, 1.08, -3.2, -1.2), ...box(8.35, 8.55, 0.35, 1.0, -2.4, -2.0), ...turned(8.3, -1.6, [[0.09, 1.08], [0.13, 1.2], [0.06, 1.32]], { n: 8 }), ...turned(8.6, -2.6, [[0.1, 1.08], [0.14, 1.22], [0.07, 1.36]], { n: 8 }),
    ...turned(8.2, 0.9, [[0.5, 0], [0.55, 0.35], [0.36, 0.85], [0.3, 0.95]], { n: 12, rings: [0, 1, 3] }),
    ...[[10.9, -1.6], [11.1, 1.6]].flatMap(([x, z]) => [
      ...box(x - 0.45, x + 0.45, 0.42, 0.5, z - 0.95, z + 0.95, { top: [...uprights((u, q) => [x + u, 0.5, z + q], -0.4, 0.4, -0.9, 0.9, 7), ...lines((u, q) => [x + u, 0.5, z + q], -0.4, 0.4, -0.9, 0.9, 12)] }),
      ...[[-0.4, -0.9], [0.4, -0.9], [-0.4, 0.9], [0.4, 0.9]].flatMap(([a, c]) => box(x + a - 0.05, x + a + 0.05, 0, 0.42, z + c - 0.05, z + c + 0.05)),
    ]),
    // Its lamps, out to a pole by the road; and the drainpipe.
    ...box(10.0, 10.12, 0, 7.9, 3.0, 3.12),
    ...wire(half + 0.2, 10.0, 7, 9.3, 0.05, 3, (() => { const a: P3[] = steps(0, 1, 14).map((q) => [lerp(half + 0.2, 10, q), lerp(9.2, 7.8, q) - 3 * q * (1 - q), lerp(0.1, 3, q)]); return [['thin', [a]], ['star-big', a.slice(1, 14).map((p) => [p, [p[0] + 0.01, p[1] - 0.02, p[2]]])]] as Runs[]; })(), 3),
    ...box(-5.78, -5.66, 0.2, roof - 0.9, 0, 0.12),
  ], 18, 11.6) };
});

/* ── 4. The weighbridge ────────────────────────────────────────────────── */

/** What the scale says. */
export const readout = { text: '00 000 kg' };

export const weighbridge = once((shape) => {
  const { wide, high } = fit(12, shape, 9);
  const s: Sheet = { x: 0, y: 5.4 + high / 2, z: 0, wide, high };
  const [r, top] = [wide / 2, 5.4 + high];
  const leg = r + 0.95;
  const [cx, cz] = [Math.max(leg + 3.3, 9.2), -1.7];
  const small = wide < 7;
  return { face: s, model: model(() => [
    ...lattice(-leg, -0.45, 0.5, 0.4, top + 0.5, Math.round(top / 1.6)), ...lattice(leg, -0.45, 0.5, 0.4, top + 0.5, Math.round(top / 1.6)),
    ...[-leg, leg].flatMap((x) => box(x - 0.75, x + 0.75, 0, 0.4, -1.2, 0.3)),
    ...blank(s, 0.26, { back: [...uprights((u, y) => [u, y, -0.26], -r, r, 5.4, top, 8), ...lines((u, y) => [u, y, -0.26], -r, r, 5.4, top, 4)] }, card(s, 'Weigh in', 'same drawing, two loads')),
    ...frame(s, 0.3, -0.3, 0.14),
    ...catwalk(-r - 0.3, r + 0.3, 5.06, 0.95, 0.14),
    // What this place is, along the top, with its lamps.
    ...box(-leg - 0.5, leg + 0.5, top + 0.55, top + (small ? 2.1 : 1.75), -0.5, 0.05, {
      front: [{ pts: quad((u, y) => [u, y, 0.051], -leg - 0.35, leg + 0.35, top + 0.68, top + (small ? 1.97 : 1.62)), ink: 'thin', close: true }],
      more: (b) => { if (small) { say(b, 'DHARAM KANTA', [0, top + 1.4, 0.06], 0.62); say(b, 'WEIGHBRIDGE', [0, top + 0.82, 0.06], 0.42, 'mono'); } else say(b, 'DHARAM KANTA · WEIGHBRIDGE', [0, top + 0.88, 0.06], 0.86); },
    }),
    ...lamps(-r * 0.8, r * 0.8, top + (small ? 2.1 : 1.75), small ? 3 : 5),
    // The reading, in red, under the board.
    ...box(-2.1, 2.1, 3.7, 4.72, -0.42, 0.02, { front: [pane((u, y) => [u, y, 0.021], -1.95, 1.95, 3.82, 4.6)], more: (b) => say(b, readout.text, [0, 3.98, 0.03], 0.62, 'word-red') }),
    ...box(-leg + 0.5, -2.1, 4.1, 4.3, -0.4, -0.2), ...box(2.1, leg - 0.5, 4.1, 4.3, -0.4, -0.2),
    // The plate you drive onto: steel, in sections, a ramp at either end.
    ...box(-9, 9, 0, 0.3, 2.4, 5.8, { top: [
      ...[-6, -3, 0, 3, 6].map((x) => mark([x, 0.301, 2.4], [x, 0.301, 5.8])),
      ...steps(-8.7, 8.7, 29).flatMap((x): Dab[] => [thin([x - 0.2, 0.301, 3.0], [x + 0.2, 0.301, 3.5]), thin([x - 0.2, 0.301, 4.7], [x + 0.2, 0.301, 5.2])]),
      thin([-9, 0.301, 4.1], [9, 0.301, 4.1]),
    ], front: steps(-8.7, 8.7, 17).map((x) => thin([x, 0, 5.801], [x + 0.3, 0.3, 5.801])) }),
    ...[-1, 1].flatMap((q) => block((q > 0 ? [[9, 0, 1.7], [12, 0, 1.7], [9, 0.3, 1.7]] : [[-12, 0, 1.7], [-9, 0, 1.7], [-9, 0.3, 1.7]]) as Corner[]).map((p) => moved(p, 0, 4.1))),
    ...[-9.4, -4.7, 0, 4.7, 9.4].flatMap((x) => [2.0, 6.2].flatMap((z) => box(x - 0.1, x + 0.1, 0, 0.8, z - 0.1, z + 0.1, { front: [mark([x - 0.1, 0.55, z + 0.101], [x + 0.1, 0.55, z + 0.101]), mark([x - 0.1, 0.66, z + 0.101], [x + 0.1, 0.66, z + 0.101])] }))),
    // The cabin the clerk sits in, on its plinth.
    ...box(cx - 1.9, cx + 1.9, 0, 0.45, cz - 1.6, cz + 1.6), ...box(cx - 0.6, cx + 0.6, 0, 0.22, cz + 1.6, cz + 2.0),
    ...box(cx - 1.7, cx + 1.7, 0.45, 3.0, cz - 1.4, cz + 1.4, { walls: (at, h, n) => n === 0
      ? [pane(at, -1.5, 0.45, 1.35, 2.6, 'lit'), mark(at(-0.55, 1.35), at(-0.55, 2.6)), pane(at, -1.3, -0.9, 1.35, 1.75, 'side'), pane(at, 0.7, 1.5, 0.45, 2.55, 'end'), pane(at, 0.82, 1.38, 1.5, 2.4), thin(at(-1.6, 1.1), at(0.6, 1.1))]
      : [pane(at, -h + 0.3, h - 0.3, 1.35, 2.6), ...uprights(at, -h + 0.3, h - 0.3, 1.35, 2.6, 3), ...lines(at, -h, h, 0.45, 1.2, 4)] }),
    ...box(cx - 2.05, cx + 2.05, 3.0, 3.2, cz - 1.7, cz + 2.1), ...box(cx - 0.9, cx + 0.2, 3.2, 3.75, cz - 0.9, cz - 0.1, { walls: (at, h) => lines(at, -h + 0.1, h - 0.1, 3.28, 3.68, 4) }),
    // Stop, or go.
    ...box(-leg - 2.66, -leg - 2.54, 0, 2.9, 0.94, 1.06),
    ...box(-leg - 2.85, -leg - 2.35, 2.9, 4.2, 0.8, 1.2, { front: [
      { pts: disc(-leg - 2.6, 3.86, 1.201, 0.17, 'z', 14), fill: 'glass', ink: 'red', close: true }, { pts: disc(-leg - 2.6, 3.26, 1.201, 0.17, 'z', 14), fill: 'lit', ink: 'line', close: true },
    ] }),
  ], 24, top + 2.2) };
});

/* ── 5. The picture palace, with the screen where its painted banner was ── */

type Bulb = { p: P3; n: P3 };
/** A run of bulbs, one in three of them lit and the light moving along. */
const chase = (b: Brush, list: Bulb[], r = 0.07) => {
  const { pen, v, w, eye, opacity, k } = b;
  if (k < 6) return;
  const lit = ['', ''];
  const near = k > 26;
  list.forEach(({ p, n }, i) => {
    if ((eye[0] - p[0]) * n[0] + (eye[1] - p[1]) * n[1] + (eye[2] - p[2]) * n[2] <= 0) return;
    const on = (i + Math.floor(posters.time * 5)) % 3 ? 0 : 1;
    lit[on] += near
      ? face(v, steps(0, 315, 7).map((a) => { const [q, h] = [r * Math.cos(a * DEG), r * Math.sin(a * DEG)]; return w.pt([p[0] + q * n[2], p[1] + h, p[2] - q * n[0]]); }))
      : trace(v, [w.pt(p), w.pt([p[0], p[1] + 0.02, p[2]])]);
  });
  pen.path(lit[0], near ? 'top' : 'star', opacity);
  if (near) pen.path(lit[0], 'detail', opacity);
  pen.path(lit[1], near ? 'lit' : 'star-big', opacity);
  if (near) pen.path(lit[1], 'detail', opacity);
};
const row = (a: P3, b: P3, n: P3, gap: number): Bulb[] => steps(0, 1, Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap))).map((q) => ({ p: [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)], n }));

export const ledTower = once((shape) => {
  const { wide, high } = fit(15, shape, 19);
  const s: Sheet = { x: 0, y: 8.8 + high / 2, z: 0, wide, high };
  const [r, top] = [wide / 2, 8.8 + high];
  /** The front wall; half the middle of the house, and half of all of it. */
  const [wall, c, end] = [-0.6, Math.max(r + 1.5, 7), 15];
  const [mid, g] = [top + 1.4, c / 9];
  /** The fin, up the left of it, and how far the canopy goes to the right. */
  const [f0, f1, tip, brim] = [-c - 2.3, -c, Math.max(27.4, top + 9), c + 2.7];
  const at: On = (u, y) => [u, y, wall];

  /** An end of the house, round at its corner: its plan, `out` a little wider. */
  const plan = (q: number, inner: number, out = 0): P2[] => [[inner, -8], [q * (end + out), -8], ...steps(0, 90, 6).map((a): P2 => [q * (end - 3.2 + (3.2 + out) * Math.cos(a * DEG)), wall - 3.2 + (3.2 + out) * Math.sin(a * DEG)]), [inner, wall + out]];
  const wing = (q: number, inner: number): Solid[] => {
    /** Not the back of it, nor the side the rest of the house is on. */
    const seen = (n: number) => n > 0 && n < 9;
    const ribbon = (on: On, h: number, n: number, y: number, seed: number): Dab[] => [
      { pts: quad(on, -h, h, y, y + 1.7), fill: hash(seed + n * 3.7) < 0.35 ? 'lit' : 'glass' }, mark(on(-h, y), on(h, y)), mark(on(-h, y + 1.7), on(h, y + 1.7)), ...(n === 1 ? [-0.6, -0.2, 0.2, 0.6].map((u) => mark(on(u * h, y), on(u * h, y + 1.7))) : [mark(on(h, y), on(h, y + 1.7))]),
      thin(on(-h, y + 0.85), on(h, y + 0.85)),
    ];
    return [
      ...prism(plan(q, inner), 0, 5.5, { on: (on, h, n) => (seen(n) ? [mark(on(-h, 0.9), on(h, 0.9)), ...[1.7, 2.5, 3.3, 4.1, 4.9].map((y) => thin(on(-h, y), on(h, y)))] : []) }),
      ...prism(plan(q, inner, 0.35), 5.5, 5.82),
      ...prism(plan(q, inner), 5.82, 13.3, { on: (on, h, n) => (seen(n) ? [...ribbon(on, h, n, 6.7, q + 3), ...[8.95, 9.2, 9.45].map((y) => mark(on(-h, y), on(h, y))), ...ribbon(on, h, n, 10.0, q + 8), ...[12.25, 12.5, 12.75].map((y) => mark(on(-h, y), on(h, y)))] : []) }),
      ...prism(plan(q, inner, 0.35), 13.3, 13.62),
      ...prism(plan(q, inner), 13.62, 14.6),
    ];
  };

  /** Three lines round the top of a wall, for speed. */
  const bands = (on: On, h: number, y: number): Dab[] => [0.35, 0.65, 0.95].map((q) => mark(on(-h, y - q), on(h, y - q)));
  /** A film in its case, and the one line of drawing that sells it. */
  const bill = (u: number, runs: P2[][]): Dab[] => {
    const w = 0.85 * g;
    const p = ([x, y]: P2) => at(u + x * w, 2.2 + y * w);
    return [pane(at, u - w, u + w, 0.85, 3.6, 'top'), pane(at, u - w * 0.84, u + w * 0.84, 1.0, 3.45), ...runs.map((l) => mark(...l.map(p))), thin(at(u - w * 0.6, 1.3), at(u + w * 0.6, 1.3)), thin(at(u - w * 0.4, 1.16), at(u + w * 0.4, 1.16))];
  };
  const NIB: P2[][] = [[[0, -0.85], [-0.42, 0.05], [-0.3, 0.75], [0.3, 0.75], [0.42, 0.05], [0, -0.85], [0, 0.05]], steps(0, 360, 10).map((a): P2 => [0.09 * Math.sin(a * DEG), 0.14 - 0.09 * Math.cos(a * DEG)]), [[-0.3, 0.75], [-0.3, 1.0], [0.3, 1.0], [0.3, 0.75]]];
  const STAR: P2[][] = [steps(0, 360, 10).map((a, i): P2 => { const q = i % 2 ? 0.27 : 0.66; return [q * Math.sin(a * DEG), 0.1 + q * Math.cos(a * DEG)]; }), ...[-0.5, 0, 0.5].map((x): P2[] => [[x, -0.72], [x * 1.25, -0.92]])];
  /** Where they sell the tickets: bars, a hatch in them, a sill. */
  const booth = (u: number): Dab[] => {
    const w = 0.78 * g;
    return [pane(at, u - w, u + w, 3.02, 3.95, 'end'), arched(at, u, 1.3, w * 1.7, 1.55, 'lit'), ...uprights(at, u - w * 0.85, u + w * 0.85, 1.3, 2.4, 7), arched(at, u, 1.3, w * 0.6, 0.34, 'glass'), pane(at, u - w, u + w, 1.14, 1.3, 'top')];
  };
  const doors = steps(-5.7 * g, 1.8 * g, 5);
  const [tickets, advance] = [5.75 * g, 7.75 * g];

  /** The canopy: rounded at both corners, and the lamps round the edge of it. */
  const [lip, deep] = [2.2, 5];
  const rim: P2[] = [...steps(180, 90, 5).map((a): P2 => [f1 + lip + lip * Math.cos(a * DEG), deep - lip + lip * Math.sin(a * DEG)]), ...steps(90, 0, 5).map((a): P2 => [brim - lip + lip * Math.cos(a * DEG), deep - lip + lip * Math.sin(a * DEG)])];
  const edge: P2[] = [[f1, 1.6], ...rim, [brim, wall]];
  const lampsAt = (y: number): Bulb[] => edge.slice(1).flatMap((b, i) => {
    const a = edge[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: P3 = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l];
    return row([a[0] + n[0] * 0.02, y, a[1] + n[2] * 0.02], [b[0] + n[0] * 0.02, y, b[1] + n[2] * 0.02], n, 0.46).slice(1);
  });
  const lamps2 = [...lampsAt(4.7), ...lampsAt(5.3)];
  const canopy = prism([[f1, wall], ...rim, [brim, wall]], 4.5, 5.5, { on: (on, h, n) => (n && n < 11 ? [{ pts: [on(-h, 5.42), on(h, 5.42)], ink: 'red' }, thin(on(-h, 4.58), on(h, 4.58))] : []) });
  canopy[0].faces.at(-2)!.fills.push(...steps(f1 + 1.6, brim - 1.6, 5).flatMap((x) => [0.7, 2.9].map((z) => ({ pts: disc(0, 0, 0, 0.42, 'z', 12).map(([a, b]): P3 => [x + a, 4.499, z + b]), tone: 'lit' as const }))));

  /** Bulbs all round the screen, on its frame. */
  const [l0, y0, y1] = [r + 0.27, 8.53, top + 0.27];
  const F: P3 = [0, 0, 1];
  const round = [...row([-l0, y0, 0.18], [-l0, y1, 0.18], F, 0.5), ...row([-l0, y1, 0.18], [l0, y1, 0.18], F, 0.5).slice(1), ...row([l0, y1, 0.18], [l0, y0, 0.18], F, 0.5).slice(1), ...row([l0, y0, 0.18], [-l0, y0, 0.18], F, 0.5).slice(1, -1)];

  const NAME = 'DRAW TALKIES';
  const pitch = Math.min(2.2, (tip - 8) / 11.4);
  const flute = (from: number, to: number): Dab[] => steps(from, to, Math.max(2, Math.round((to - from) / 0.42))).flatMap((u) => [mark(at(u, 8.3), at(u, mid - 0.5)), mark(at(-u, 8.3), at(-u, mid - 0.5))]);
  /** A long side of the hall: piers, a band left clear for the name, two ways out. */
  const flank = (q: number): Mark[] => {
    const on: On = (z, y) => [q * 12.5, y, z];
    return [
      ...steps(-7, 7, 5).slice(1, 5).flatMap((z) => [mark(on(z, 0), on(z, 6.5)), mark(on(z, 9.3), on(z, 11.6))]), mark(on(-7, 6.5), on(7, 6.5)), mark(on(-7, 9.3), on(7, 9.3)),
      ...[-2.8, 2.8].flatMap((z): Mark[] => [{ pts: quad(on, z - 0.9, z + 0.9, 0, 2.6), ink: 'line', close: true, fill: 'glass' }, mark(on(z, 0), on(z, 2.6)), { pts: quad(on, z - 0.5, z + 0.5, 2.9, 3.3), ink: 'line', close: true, fill: 'lit' }]),
    ];
  };
  const px = end + 0.8;

  return { face: s, model: model(() => [
    // The middle of the house: doors, tickets and films under the canopy, the name over it, the screen.
    ...box(-c, c, 0, mid, -8, wall, {
      left: bands((u, y) => [-c, y, (wall - 8) / 2 + u], (wall + 8) / 2, mid), right: ((on: On) => [...bands(on, (wall + 8) / 2, mid), ...Array.from({ length: Math.floor((mid - 16.2) / 2.6) }, (_, i) => pane(on, 1.2, 2.1, 16 + i * 2.6, 17.4 + i * 2.6, i % 3 ? 'glass' : 'lit'))])((u, y) => [c, y, (wall - 8) / 2 - u]),
      front: [
        ...bill(-7.55 * g, NIB), ...bill(3.35 * g, STAR), ...booth(tickets), ...booth(advance),
        pane(at, doors[0], doors[5], 0.3, 3.95, 'lit'),
        // The foyer: its stair up to the balcony, seen through the glass.
        { pts: [at(-5.2 * g, 0.3), at(-1.2 * g, 0.3), at(1.6 * g, 2.6), at(1.6 * g, 3.1), at(0.6 * g, 3.1), at(-2.6 * g, 0.9), at(-5.2 * g, 0.9)], fill: 'top', ink: 'thin', close: true },
        mark(at(doors[0], 3.05), at(doors[5], 3.05)), ...steps(doors[0], doors[5], 15).map((u) => thin(at(u, 3.05), at(u, 3.95))),
        ...doors.slice(1, 5).flatMap((u) => [pane(at, u - 0.09, u + 0.09, 0.3, 3.05, 'end')]), ...doors.slice(0, 5).map((u) => mark(at(u + 0.3 * g, 1.15), at(u + 0.3 * g, 2.0))),
        ...flute(r + 0.85, c - 0.3), mark(at(-c, mid - 0.3), at(c, mid - 0.3)), mark(at(-c, 8.1), at(c, 8.1)),
      ],
      more: (b) => {
        if (b.eye[2] <= wall) return;
        say(b, 'ड्रॉ टॉकीज़', [0, 6.35, wall + 0.02], 1.3);
        say(b, 'टिकट', [tickets, 3.3, wall + 0.02], 0.6 * g); say(b, 'ADVANCE', [advance, 3.55, wall + 0.02], 0.31 * g); say(b, 'BOOKING', [advance, 3.18, wall + 0.02], 0.31 * g);
      },
    }),
    ...blank(s, 0.4, {}, card(s, 'House full', 'your framework, in lights')), ...frame(s, 0.54, wall, 0.16),
    ...box(-l0, l0, y0, y1, 0.17, 0.19, { ghost: true, more: (b) => chase(b, round, 0.09) }),
    // Its parapet, in steps, and a pole with a pennant.
    ...box(-c * 0.74, c * 0.74, mid, mid + 1.1, -4, wall, { front: [mark([-c * 0.74, mid + 0.8, wall], [c * 0.74, mid + 0.8, wall])] }),
    ...box(-c * 0.42, c * 0.42, mid + 1.1, mid + 2.3, -4, wall, { front: [...steps(-c * 0.3, c * 0.3, 6).map((u) => mark(at(u, mid + 1.1), at(u, mid + 2.0))), mark(at(-c * 0.42, mid + 2.0), at(c * 0.42, mid + 2.0))] }),
    ...turned(0, -1.6, [[0.09, mid + 2.3], [0.04, mid + 6.2]], { n: 6 }),
    ...wire(0.05, 1.9, mid + 4.9, mid + 6.1, -1.62, -1.58, [['detail', [[[0.07, mid + 6.1, -1.6], [0.8, mid + 5.85, -1.6], [1.85, mid + 5.5, -1.6], [0.8, mid + 5.2, -1.6], [0.07, mid + 5, -1.6]]]]], 3),
    [-1, 1].flatMap((q) => [c * 0.9, c * 0.6].flatMap((u, i) => turned(q * u, wall - 0.5, [[0.1, mid + i * 1.1], [0.14, mid + 0.3 + i * 1.1], [0.36, mid + 0.55 + i * 1.1], [0.36, mid + 0.85 + i * 1.1], [0.14, mid + 1.1 + i * 1.1]], { n: 10, rings: [], tone: 'lit' }))).reduce((a, b) => ({ faces: [...a.faces, ...b.faces] })),
    // The two round ends, with the balcony's windows in them.
    ...wing(-1, f0), ...wing(1, c),
    // The fin, in three steps back, the name reading down it.
    ...box(f0, f1, 0, tip, -2.4, 1.6, {
      front: [...[0.9, 1.7, 2.5, 3.3, 4.1, 4.9, 5.7, 6.5].map((y) => mark([f0, y, 1.6], [f1, y, 1.6])), mark([f0 + 0.32, 6.5, 1.6], [f0 + 0.32, tip, 1.6]), mark([f1 - 0.32, 6.5, 1.6], [f1 - 0.32, tip, 1.6])],
      right: [{ pts: [[f1, 6.5, 1.35], [f1, tip - 0.3, 1.35]], ink: 'red' }], left: [{ pts: [[f0, 6.5, 1.35], [f0, tip - 0.3, 1.35]], ink: 'red' }],
      more: (b) => {
        let y = tip - 0.45;
        for (const ch of NAME) { if (ch === ' ') { y -= pitch * 0.4; continue; } y -= pitch; if (b.eye[2] > 1.6) say(b, ch, [(f0 + f1) / 2, y + pitch * 0.16, 1.62], Math.min(1.6, pitch), 'word-red'); }
        // On its flanks too, once you are far enough round to read it there.
        for (const [x, z, q] of [[f1, 0.92, 1], [f0, -0.6, -1]]) {
          const dim = b.eye[2] <= 0 ? 1 : Math.min(1, (((b.eye[0] - x) * q) / b.eye[2] - 0.3) / 0.25);
          if (dim > 0) say(b, NAME, [x + q * 0.02, tip - 0.7, z], 1.75, 'word-red', { right: [0, -1, 0], up: [0, 0, -q], anchor: 'start', dim });
        }
        chase(b, [f0 + 0.16, f1 - 0.16].flatMap((x) => row([x, 6.8, 1.62], [x, tip - 0.3, 1.62], F, 0.62)));
      },
    }),
    ...box(f0, f1, 0, tip - 3.4, -5.2, -2.4, { walls: (on, h) => bands(on, h, tip - 3.4) }), ...box(f0, f1, 0, tip - 6.8, -8, -5.2, { walls: (on, h) => bands(on, h, tip - 6.8) }),
    ...[[1.7, 0], [1.35, 0.7], [1, 1.4]].flatMap(([q, y]) => [...turned((f0 + f1) / 2, -0.2, [[q, tip + y], [q, tip + y + 0.3]], { n: 16 }), ...turned((f0 + f1) / 2, -0.2, [[q * 0.5, tip + y + 0.3], [q * 0.5, tip + y + 0.7]], { n: 8 })]),
    ...turned((f0 + f1) / 2, -0.2, [[0.1, tip + 2.1], [0.03, tip + 5]], { n: 6 }),
    // The canopy, on two columns, and the steps under it.
    { ...canopy[0], more: (b) => {
      chase(b, lamps2);
      say(b, 'NOW SHOWING · DRAW ON SCROLL', [f1 + lip + 0.2, 4.85, deep + 0.01], 0.46, 'word', { anchor: 'start' }); say(b, '12 · 3 · 6 · 9', [brim - lip - 0.2, 4.87, deep + 0.01], 0.38, 'mono', { anchor: 'end' });
    } },
    ...[f1 + 0.6, brim - 0.6].flatMap((x) => turned(x, 3.6, [[0.2, 0.3], [0.2, 4.5]], { n: 10 })),
    ...box(f1, brim, 0, 0.3, wall, 4.4, { front: [thin([f1, 0.15, 4.4], [brim, 0.15, 4.4])] }),
    ...box(c + 0.35, c + 2.35, 1.3, 3.5, wall, wall + 0.12, { front: [{ pts: quad((u, y) => [c + 1.35 + u, y, wall + 0.121], -0.9, 0.9, 1.4, 3.4), fill: 'glass', ink: 'red', close: true }], more: (b) => { say(b, 'HOUSE', [c + 1.35, 2.55, wall + 0.13], 0.5, 'word-red'); say(b, 'FULL', [c + 1.35, 1.75, wall + 0.13], 0.7, 'word-red'); } }),
    // The hall behind: a long roof, the name again down its side, the way out from the balcony.
    ...block([[-12.5, 0, 7], [12.5, 0, 7], [12.5, 11.6, 7], [0, 14.2, 7], [-12.5, 11.6, 7]], {
      side: [...[-7.5, -2.5, 2.5, 7.5].map((x): Mark => mark([x, 0, 7], [x, 14.2 - Math.abs(x) * 0.208, 7])), thin([-12.5, 5.6, 7], [12.5, 5.6, 7])],
      edge: {
        1: flank(1), 4: flank(-1),
        2: steps(-7, 7, 20).map((z): Mark => thin([12.5, 11.6, z], [0, 14.2, z])), 3: steps(-7, 7, 20).map((z): Mark => thin([0, 14.2, z], [-12.5, 11.6, z])),
      },
    }).map((q) => ({ ...moved(q, 0, -15), more: (b: Brush) => { say(b, NAME, [12.52, 7.3, -15], 1.9, 'word', { right: [0, 0, -1] }); say(b, NAME, [-12.52, 7.3, -15], 1.9, 'word', { right: [0, 0, 1] }); } })),
    // On the roof: the tank, and what cools the hall.
    ...box(11.2, 13.4, 14.6, 15.2, -6.6, -4.4, { tone: 'end' }), ...turned(12.3, -5.5, [[1.05, 15.2], [1.1, 16], [1.05, 17.2], [0.36, 17.6], [0.36, 17.8]], { n: 14, rings: [0, 1, 2, 3, 4], tone: 'glass' }),
    ...[-12.9, -11.5 - (9 - c) * 0.6].flatMap((x) => box(x - 0.55, x + 0.55, 14.6, 15.6, -4.2, -3.5, { front: [{ pts: disc(x, 15.1, -3.499, 0.36, 'z', 12), fill: 'glass', ink: 'line', close: true }] })),
    // At the end of it, a shop as wide as its keeper.
    ...box(px, px + 2.6, 0, 2.5, -2.8, -0.8, { front: ((on: On): Dab[] => [
      pane(on, -1.15, 1.15, 1.0, 2.4, 'lit'), pane(on, -1.15, 1.15, 0.86, 1.0, 'top'), ...[1.55, 2.0].map((y) => pane(on, -1.15, 1.15, y, y + 0.07, 'side', 'thin')), ...steps(-0.95, 0.95, 8).flatMap((u, i) => [1.0, 1.62].map((y): Dab => ({ pts: quad(on, u - 0.08, u + 0.08, y, y + 0.2 + hash(i + y) * 0.14), fill: hash(i * 3 + y) < 0.5 ? 'glass' : 'end' }))), ...steps(-1.05, 1.05, 14).map((u) => thin(on(u, 2.4), on(u, 2.12))), ...lines(on, -1.3, 1.3, 0, 0.86, 3),
    ])((u, y) => [px + 1.3 + u, y, -0.8]) }),
    ...box(px - 0.15, px + 2.75, 2.5, 3.5, -2.9, -0.2, { front: [{ pts: quad((u, y) => [px + 1.3 + u, y, -0.199], -1.35, 1.35, 2.6, 3.4), fill: 'glass', ink: 'line', close: true }], more: (b) => say(b, 'पान', [px + 1.3, 2.74, -0.19], 0.62, 'word-red') }),
  ], 34, tip + 5) };
});

/* ── 6. The charging station ───────────────────────────────────────────── */

export const charger = once((shape) => {
  const { wide, high } = fit(10.6, shape, 8.6);
  const s: Sheet = { x: 0, y: 6.3 + high / 2, z: 0, wide, high };
  const [r, top] = [wide / 2, 6.3 + high];
  const posts = [-5.4, -1.8, 1.8, 5.4];
  return { face: s, model: model(() => [
    // The roof: solar panels on it, light under it, one red line round it.
    ...box(-8.6, 8.6, 4.5, 5.2, -5.6, 3, {
      top: [...steps(-8, 8, 8).slice(0, 8).flatMap((x): Dab[] => [-5.2, 0.4].flatMap((z) => [{ pts: [[x + 0.1, 5.201, z], [x + 1.9, 5.201, z], [x + 1.9, 5.201, z + 2.3], [x + 0.1, 5.201, z + 2.3]], fill: 'glass', ink: 'line', close: true } as Dab, thin([x + 1, 5.201, z], [x + 1, 5.201, z + 2.3]), thin([x + 0.1, 5.201, z + 1.15], [x + 1.9, 5.201, z + 1.15])]))],
      under: [-3.8, -0.4, 1.9].map((z): Dab => ({ pts: [[-8, 4.499, z], [8, 4.499, z], [8, 4.499, z + 0.4], [-8, 4.499, z + 0.4]], fill: 'lit' })),
      front: [{ pts: [[-8.6, 4.62, 3.001], [8.6, 4.62, 3.001]], ink: 'red' }], left: [{ pts: [[-8.601, 4.62, 3], [-8.601, 4.62, -5.6]], ink: 'red' }], right: [{ pts: [[8.601, 4.62, 3], [8.601, 4.62, -5.6]], ink: 'red' }],
      more: (b) => { say(b, 'EV CHARGING', [-8.2, 4.76, 3.01], 0.42, 'word', { anchor: 'start' }); say(b, '4 bays, 150 kW', [8.2, 4.76, 3.01], 0.3, 'mono', { anchor: 'end' }); },
    }),
    ...[-7.4, 7.4].flatMap((x) => [1.9, -4.6].flatMap((z) => [...box(x - 0.34, x + 0.34, 0, 0.5, z - 0.34, z + 0.34), ...box(x - 0.13, x + 0.13, 0.5, 4.5, z - 0.13, z + 0.13)])),
    // The sign, up through the roof on its own legs.
    ...[-0.32, 0.32].flatMap((q) => box(q * wide - 0.16, q * wide + 0.16, 5.2, top, -0.72, -0.4)),
    ...wire(-0.32 * wide + 0.16, 0.32 * wide - 0.16, 5.2, top, -0.58, -0.54, [['detail', cross(-0.32 * wide + 0.16, 0.32 * wide - 0.16, 5.3, top - 0.2, wide > 6 ? 2 : 4, (u, y) => [u, y, -0.56])]]),
    ...blank(s, 0.26, { back: uprights((u, y) => [u, y, -0.26], -r, r, 6.3, top, 6) }, card(s, 'Same plug', 'change one import')), ...frame(s, 0.24, -0.4, 0.12),
    // The island, and four posts on it: a screen, a cable in its loop, a number.
    ...box(-7, 7, 0, 0.18, -2.3, -0.7, { front: steps(-6.8, 6.6, 26).map((x) => thin([x, 0, -0.699], [x + 0.2, 0.18, -0.699])) }),
    ...posts.flatMap((x, i) => [
      ...box(x - 0.42, x + 0.42, 0.18, 2.3, -1.75, -1.25, { tone: 'top', front: [
        pane((u, y) => [x + u, y, -1.249], -0.3, 0.3, 1.5, 2.1), { pts: quad((u, y) => [x + u, y, -1.249], -0.24, 0.24, 1.72, 2.04), fill: 'lit' }, { pts: [[x - 0.24, 1.6, -1.249], [x - 0.24 + 0.12 * (i + 1), 1.6, -1.249]], ink: 'red' },
        pane((u, y) => [x + u, y, -1.249], -0.2, 0.2, 0.35, 0.75, 'end', 'thin'),
      ], more: (b) => say(b, String(i + 1), [x, 1.02, -1.24], 0.34) }),
      ...box(x + 0.42, x + 0.56, 1.05, 1.45, -1.6, -1.4),
      ...wire(x + 0.43, x + 0.98, 0.3, 1.9, -1.24, -0.95, [['line', [[[x + 0.44, 1.85, -1.2], [x + 0.72, 1.8, -1.05], [x + 0.9, 1.4, -1.0], [x + 0.92, 0.85, -1.0], [x + 0.78, 0.42, -1.0], [x + 0.6, 0.48, -1.05], [x + 0.5, 0.9, -1.15], [x + 0.49, 1.05, -1.2]]]]]),
    ]),
    // The bays, marked on the ground.
    ...wire(-7.4, 7.4, 0, 0.02, -0.5, 6, [['line', [-7.2, -3.6, 0, 3.6, 7.2].map((x): P3[] => [[x, 0.01, -0.3], [x, 0.01, 5.6]])], ['thin', posts.map((x): P3[] => [[x + 0.2, 0.01, 1.3], [x - 0.35, 0.01, 2.6], [x + 0.05, 0.01, 2.6], [x - 0.2, 0.01, 3.7], [x + 0.35, 0.01, 2.3], [x - 0.05, 0.01, 2.3], [x + 0.2, 0.01, 1.3]])]]),
    // The kiosk beside it, with the light on.
    ...box(9.6, 14.2, 0, 3.4, -5, -0.6, { walls: (at, h, n) => n === 0 || n === 3 ? [pane(at, -h + 0.25, h - 0.25, 0.25, 2.75, 'lit'), ...steps(-h + 0.25, h - 0.25, 4).slice(1, 4).map((u) => mark(at(u, 0.25), at(u, 2.75))), pane(at, -h + 0.25, h - 0.25, 1.0, 1.1, 'side'), pane(at, -h + 0.25, h - 0.25, 1.75, 1.85, 'side'), ...(n ? [] : [pane(at, 0.3, 1.2, 0.05, 2.5)])] : lines(at, -h, h, 0, 3.2, 8) }),
    ...box(9.3, 14.5, 3.4, 3.7, -5.3, 0.3), ...box(11, 12.2, 3.7, 4.3, -3.6, -2.6, { walls: (at, h) => lines(at, -h + 0.1, h - 0.1, 3.78, 4.22, 4) }),
    ...box(10, 11.4, 0.42, 0.52, 0.5, 0.95), ...[10.1, 11.2].flatMap((x) => box(x, x + 0.1, 0, 0.42, 0.55, 0.9)),
  ], 20, top + 0.3) };
});

/* ── 7. The toll plaza ─────────────────────────────────────────────────── */

export const toll = once((shape) => {
  const { wide, high } = fit(13, shape, 10);
  const s: Sheet = { x: 0, y: 8.7 + high / 2, z: 0.6, wide, high };
  const [r, top] = [wide / 2, 8.7 + high];
  const isles = [-7.6, -3.8, 0, 3.8, 7.6];
  const lanes = [-5.7, -1.9, 1.9, 5.7];
  return { face: s, model: model(() => [
    ...box(-10.6, 10.6, 5.9, 7.1, -4.4, 3.4, {
      front: [thin([-10.6, 6.75, 3.401], [10.6, 6.75, 3.401]), { pts: [[-10.6, 6.05, 3.401], [10.6, 6.05, 3.401]], ink: 'red' }, ...steps(-10.6, 10.6, 12).slice(1, 12).map((x) => thin([x, 6.75, 3.401], [x, 7.1, 3.401]))],
      under: lanes.flatMap((x) => [-3, 1.4].map((z): Dab => ({ pts: [[x - 1.1, 5.899, z], [x + 1.1, 5.899, z], [x + 1.1, 5.899, z + 0.5], [x - 1.1, 5.899, z + 0.5]], fill: 'lit' }))),
      more: (b) => { say(b, 'TOLL PLAZA', [-9.9, 6.23, 3.41], 0.44, 'word', { anchor: 'start' }); say(b, 'free, MIT', [9.9, 6.26, 3.41], 0.34, 'mono', { anchor: 'end' }); },
    }),
    ...box(-10.2, 10.2, 7.1, 7.3, -4, 3),
    // The board on top, on a truss of its own.
    ...[-0.36, 0, 0.36].flatMap((q) => [...box(q * wide - 0.17, q * wide + 0.17, 7.3, top, -0.25, 0.1), ...beam([q * wide, 7.35, -2.6], [q * wide, top - high * 0.3, -0.42], 0.18)]),
    ...blank(s, 0.28, { back: lines((u, y) => [u, y, 0.32], -r, r, 8.7, top, 8) }, card(s, 'Open lanes', 'built in the open')), ...frame(s, 0.3, 0.1, 0.74), ...catwalk(-r - 0.3, r + 0.3, 8.34, 1.5, 0.76),
    ...lamps(-r * 0.8, r * 0.8, top + 0.3, wide > 7 ? 5 : 3, 0.55).map((q) => moved(q, 0, 0.6)),
    // Islands, each with its booth, its columns and a nose that takes the knock.
    ...isles.flatMap((x, i) => [
      ...box(x - 0.52, x + 0.52, 0, 0.24, -6, 6),
      ...box(x - 0.46, x + 0.46, 0.24, 1.15, 5.0, 5.9, { front: [0, 1, 2].flatMap((n): Dab[] => { const y = 0.34 + n * 0.24; return [{ pts: [[x - 0.4, y, 5.901], [x, y + 0.2, 5.901], [x + 0.4, y, 5.901]], ink: n === 1 ? 'red' : 'line' }]; }), walls: (at, h, n) => (n % 2 ? [-0.25, 0.05].map((u): Dab => ({ pts: quad(at, u, u + 0.16, 0.3, 1.1), fill: 'lit' })) : []) }),
      ...[2.3, -3.6].flatMap((z) => box(x - 0.17, x + 0.17, 0.24, 5.9, z, z + 0.34)),
      ...box(x - 0.5, x + 0.5, 0.24, 2.85, -1.6, 1.4, { walls: (at, h, n) => [pane(at, -h + 0.1, h - 0.1, 1.25, 2.45, i === 2 || n === 1 ? 'lit' : 'glass'), ...(n % 2 ? [mark(at(-0.4, 1.25), at(-0.4, 2.45)), mark(at(0.5, 0.24), at(0.5, 2.45)), thin(at(-h + 0.1, 0.75), at(0.4, 0.75))] : [thin(at(-h + 0.1, 0.75), at(h - 0.1, 0.75))])] }),
      ...box(x - 0.62, x + 0.62, 2.85, 3.05, -1.8, 1.7),
      ...box(x - 0.3, x + 0.3, 3.05, 3.4, -0.9, -0.1),
    ]),
    // A sign over every lane, and its barrier, up.
    ...lanes.flatMap((x, i) => [
      ...box(x - 0.95, x + 0.95, 4.72, 5.62, 3.0, 3.2, { front: [
        pane((u, y) => [x + u, y, 3.201], -0.85, 0.85, 4.82, 5.52), i < 3
          ? { pts: [[x - 0.62, 5.42, 3.202], [x - 0.62, 4.94, 3.202], [x - 0.82, 5.12, 3.202], [x - 0.62, 4.94, 3.202], [x - 0.42, 5.12, 3.202]], ink: 'line' }
          : { pts: [[x - 0.8, 5.4, 3.202], [x - 0.62, 5.18, 3.202], [x - 0.8, 4.96, 3.202], [x - 0.62, 5.18, 3.202], [x - 0.44, 4.96, 3.202], [x - 0.62, 5.18, 3.202], [x - 0.44, 5.4, 3.202]], ink: 'red' },
      ], more: (b) => say(b, ['TRUCKS', 'CARS', 'OPEN', 'SHUT'][i], [x + 0.24, 5.05, 3.21], 0.32) }),
      ...wire(x - 0.7, x + 0.7, 5.62, 5.9, 3.09, 3.11, [['detail', [[[x - 0.6, 5.62, 3.1], [x - 0.6, 5.9, 3.1]], [[x + 0.6, 5.62, 3.1], [x + 0.6, 5.9, 3.1]]]]]),
      ...box(x - 2.05, x - 1.75, 0.24, 1.25, 3.4, 3.75), ...beam([x - 1.83, 1.28, 3.58], [x - 1.45, 4.5, 3.58], 0.1, 'lit'),
      ...wire(x - 1.85, x - 1.4, 1.5, 4.4, 3.65, 3.68, [['glow', [0.12, 0.34, 0.56, 0.78].map((q): P3[] => [[lerp(x - 1.83, x - 1.45, q), lerp(1.28, 4.5, q), 3.66], [lerp(x - 1.83, x - 1.45, q + 0.1), lerp(1.28, 4.5, q + 0.1), 3.66]])]], 3),
    ]),
    // A mast of lights at either end.
    ...[-12.4, 12.4].flatMap((x) => [...turned(x, -1, [[0.2, 0], [0.09, 13]], { n: 6 }), ...box(x - 1, x + 1, 13, 13.4, -1.2, -0.8, { front: [-0.75, -0.25, 0.25, 0.75].map((u) => pane((q, y) => [x + u + q, y, -0.799], -0.19, 0.19, 13.05, 13.35, 'lit')) })]),
  ], 26, top + 1) };
});

/* ── 8. The tunnel, and the last board over it ─────────────────────────── */

/** The way in: its outline on the ground plane of the front wall. */
export const mouth = (n = 28, grow = 0): P3[] => steps(0, 180, n).map((a) => [(6.1 + grow) * Math.cos(a * DEG), (6.6 + grow) * Math.sin(a * DEG), 0]);

/** The mountains the two of them go into: as high as mountains are, a long way behind the slope with the mouth in it, and the last ones to either side of its board. */
const MASSIFS: [api: Massif, last: Massif] = [
  { peaks: [
    { at: [-26, 104, -225], wide: 150, spurs: 9, seed: 4 },
    { at: [128, 88, -240], wide: 130, spurs: 8, seed: 11, crest: [0.3, 0.16] },
    { at: [-190, 82, -250], wide: 135, spurs: 8, seed: 23 },
    { at: [262, 66, -260], wide: 120, spurs: 7, seed: 41 },
    { at: [62, 47, -108], wide: 66, spurs: 6, seed: 19, pines: 0.6 },
    { at: [-86, 50, -112], wide: 74, spurs: 6, seed: 37, pines: 0.6 },
  ], front: { tops: [[-84, 2, -20], [-64, 13, -23], [-46, 24, -26], [-31, 20, -23], [-20, 25, -24], [-9, 17, -18], [1, 14, -13], [9, 17.6, -17], [19, 26, -24], [31, 19, -22], [45, 22, -25], [63, 11, -22], [84, 2, -20]], seed: 6 } },
  { peaks: [
    { at: [-78, 138, -230], wide: 170, spurs: 10, seed: 8, crest: [0.22, 0.34] },
    { at: [92, 112, -225], wide: 145, spurs: 9, seed: 31 },
    { at: [-240, 92, -260], wide: 150, spurs: 8, seed: 17 },
    { at: [236, 84, -255], wide: 140, spurs: 8, seed: 53 },
    { at: [70, 50, -105], wide: 70, spurs: 6, seed: 29, pines: 0.6 },
    { at: [-80, 56, -110], wide: 78, spurs: 6, seed: 61, pines: 0.6 },
  ], front: { tops: [[-84, 2, -20], [-64, 15, -23], [-46, 26, -26], [-31, 21, -23], [-19, 27, -24], [-9, 18, -18], [2, 14, -13], [11, 18, -17], [22, 28, -24], [33, 20, -22], [47, 23, -25], [63, 12, -22], [84, 2, -20]], seed: 14 } },
];
const tunnels = new Map<string, Built>();
/** `name` is over the arch, and a board above it all; with something to say, there is a banner across the front instead. */
export const portal = (shape: number, name = 'LAST TUNNEL', says?: Talk): Built => {
  const key = [shape.toFixed(3), name, says?.big, says?.small, says?.note].join('|');
  let b = tunnels.get(key);
  if (!b) tunnels.set(key, (b = dig(shape, name, says)));
  return b;
};
const dig = (shape: number, name: string, says?: Talk): Built => {
  const { wide, high } = fit(15, shape, 11.6);
  const s: Sheet = { x: 0, y: 12.6 + high / 2, z: 0, wide, high };
  const [r, top] = [wide / 2, 12.6 + high];
  const [W, Y] = [12.2, 9.2];
  /** With a banner, its name is on a stone of its own on top of the wall. */
  const plate = says ? { r: 3.7, y0: Y + 0.62, y1: Y + 1.95, z: 0.1, size: 0.84 } : { r: 2.3, y0: 8.05, y1: 9.05, z: 0.2, size: 0.62 };
  const wall = ({ pen, v, w, eye, opacity, k }: Brush) => {
    if (eye[2] <= 0) return;
    const f = (pts: P3[]) => face(v, pts.map(w.pt));
    const l = (pts: P3[], close = false) => trace(v, pts.map(w.pt), close);
    const edge: P3[] = [[-W, 0, 0], [W, 0, 0], [W, Y, 0], [-W, Y, 0]];
    const hole: P3[] = mouth();
    pen.path(f(edge) + f(hole), 'hole', opacity);
    // Courses of stone, cut round the arch.
    if (k > 6) {
      let stones = '';
      for (let row = 0; row < 12; row++) {
        const y = row * 0.77;
        const clear = (h: number) => (h < 7.5 ? 7.1 * Math.sqrt(Math.max(0, 1 - (h / 7.6) ** 2)) : 0);
        const x0 = clear(y);
        for (const q of [-1, 1]) {
          if (row) stones += l([[q * x0, y, 0], [q * W, y, 0]]);
          for (let x = W - (row % 2 ? 0.8 : 1.6); x > Math.max(clear(y), clear(y + 0.77)); x -= 1.6) stones += l([[q * x, y, 0], [q * x, Math.min(Y, y + 0.77), 0]]);
        }
      }
      pen.path(stones, 'thin', opacity);
    }
    // The ring of dressed stones, and its key.
    const [a, b] = [mouth(22), mouth(22, 0.95)];
    pen.path(f([...a, ...[...b].reverse()]), 'top', opacity);
    pen.path(l([...a, ...[...b].reverse()], true) + a.slice(1, -1).map((p, i) => l([p, b[i + 1]])).join('') + l([[-6.1, 0, 0], [-W, 0, 0], [-W, Y, 0], [W, Y, 0], [W, 0, 0], [6.1, 0, 0]]), 'detail', opacity);
    const key: P3[] = [[-0.42, 6.45, 0], [0.42, 6.45, 0], [0.62, 7.95, 0], [-0.62, 7.95, 0]];
    pen.path(f(key), 'side', opacity);
    pen.path(l(key, true), 'line', opacity);
  };
  return { face: s, model: model(() => [
    ...box(-W, W, 0, Y, -0.5, 0, { ghost: true, more: wall }),
    ...box(-W - 0.08, W + 0.08, Y, Y + 0.62, -1.4, 0.4, { front: steps(-W, W, 14).map((x) => thin([x, Y, 0.401], [x, Y + 0.62, 0.401])) }),
    ...[-1, 1].flatMap((q) => [
      ...box(q * 9.9 - 0.65, q * 9.9 + 0.65, 0, Y, 0.005, 0.5, { front: steps(0, Y, 12).slice(1, 12).map((y) => mark([q * 9.9 - 0.65, y, 0.501], [q * 9.9 + 0.65, y, 0.501])) }),
      // Walls that hold the hill back from the road, a lamp on each.
      ...wing(q, W - 0.8, Y),
      ...box(q * 8.2 - 0.18, q * 8.2 + 0.18, 5.3, 6.1, 0.02, 0.4, { tone: 'lit' }),
    ]),
    // What it is called, and how far down the road.
    ...box(-plate.r, plate.r, plate.y0, plate.y1, plate.z - 0.18, plate.z, { front: [{ pts: quad((u, y) => [u, y, plate.z + 0.001], 0.1 - plate.r, plate.r - 0.1, plate.y0 + 0.1, plate.y1 - 0.1), ink: 'thin', close: true }], more: (b) => say(says ? { ...b, k: b.k * 2 } : b, name, [0, plate.y0 + (plate.y1 - plate.y0) * 0.27, plate.z + 0.01], Math.min(plate.size, (plate.r * 1.78) / (name.length * 0.54))) }),
    ...(says ? banner(says) : []),
    // The mountain.
    ...massif(MASSIFS[says ? 0 : 1]),
    // The board above it, on legs of its own.
    ...(says ? [] : [
    ...(wide > 8 ? [-0.38, 0.38] : [-0.3, 0.3]).flatMap((q) => lattice(q * wide, -0.72, 0.36, Y + 0.62, top - 0.5, Math.round((top - Y) / 1.5), 0.11)),
    ...blank(s, 0.3, { back: lines((u, y) => [u, y, -0.3], -r, r, 12.6, top, 8) }, card(s, 'Your turn', 'npm i svg-scroll-draw')), ...frame(s, 0.32, -0.32, 0.18),
    ...catwalk(-r - 0.32, r + 0.32, 12.2, 1.0, 0.0), ...lamps(-r * 0.82, r * 0.82, top + 0.32, wide > 8 ? 6 : 3, 1.2),
    ]),
  ], 60, says ? 24 : top + 1) };
};
/** Printed cloth, pulled tight across the front from pilaster to pilaster: it hangs a little between its ropes. */
const banner = ({ big, small, note = '' }: Talk): Solid[] => {
  const [R, y0, y1, z] = [9.0, 6.75, 9.45, 0.62];
  const sag = (u: number) => 0.2 * (1 - (u / R) ** 2);
  const edge = (y: number, a: number, b: number, d = 0): P3[] => steps(a, b, 12).map((u) => [u, y - sag(u), z + d]);
  return box(-R - 0.9, R + 0.9, y0 - 0.25, y1 + 0.1, 0.52, z + 0.04, { ghost: true, more: (b) => {
    const { pen, v, w, eye, opacity, k } = b;
    if (eye[2] < z) return;
    const to = (l: P3[]) => l.map(w.pt);
    // Ropes, from its corners and eyelets to iron rings in the stone.
    pen.path([-1, 1].flatMap((q) => [y0 + 0.1, (y0 + y1) / 2, y1 - 0.1].map((y, i) => trace(v, to([[q * R, y, z], [q * (R + 0.75), y + (i - 1) * 0.14, 0.52]])))).join(''), 'detail', opacity);
    const cloth = to([...edge(y1, -R, R), ...edge(y0, R, -R)]);
    pen.path(face(v, cloth), 'page', opacity);
    pen.path(trace(v, cloth, true), 'line', opacity);
    if (k > 7) pen.path(trace(v, to([...edge(y1 - 0.16, 0.16 - R, R - 0.16), ...edge(y0 + 0.16, R - 0.16, 0.16 - R)]), true), 'detail', opacity);
    // What there is, what it takes, and under a red line, what they are.
    // Big enough to read long before its smaller parts are worth drawing.
    const far = { ...b, k: v.flat(v.turn(w.pt([0, 8, z])))[2] };
    const says = `${big}, ${small}`;
    say(far, says, [0, 7.86, z + 0.01], Math.min(1.72, 16.6 / (says.length * 0.51)), 'word');
    pen.path(trace(v, to(edge(7.56, -R + 0.8, R - 0.8, 0.01))), far.k > 14 ? 'glow' : 'red', opacity);
    say(far, note, [0, 6.96, z + 0.01], Math.min(0.4, 16.4 / (note.length * 0.6)), 'mono');
  } });
};
/** A wall that comes down as it comes forward. */
const wing = (q: number, x: number, y: number): Solid[] => {
  const [a, b] = [q * x, q * (x + 0.8)];
  const side = (s: number): P3[] => [[s, 0, 0.01], [s, 0, 10], [s, 2, 10], [s, y - 0.4, 0.01]];
  const [p, r] = [side(a), side(b)];
  const mid: P3 = [(a + b) / 2, 3, 4];
  const faces = [p, r, ...p.map((_, i) => [p[i], p[(i + 1) % 4], r[(i + 1) % 4], r[i]])].map((pts) => facet(pts, mid));
  for (let h = 0.8; h < y - 0.5; h += 0.8) { const z = h < 2 ? 10 : lerp(10, 0.01, (h - 2) / (y - 2.4)); faces[0].strokes.push({ pts: [[a, h, 0.01], [a, h, z]], ink: 'thin' }); }
  for (let z = 1.9; z < 10; z += 1.6) faces[0].strokes.push({ pts: [[a, 0, z], [a, lerp(y - 0.4, 2, z / 10), z]], ink: 'thin' });
  return [{ faces }];
};

/* ── The hoardings ─────────────────────────────────────────────────────── */

const boards = new Map<number, { model: Model }>();
/** Four of them, no two put up by the same hands. */
export function billboard(i: 0 | 1 | 2 | 3, facts: Facts): { model: Model } {
  const made = boards.get(i);
  if (made) return made;
  const [lift, r] = [[3.3, 4.2, 3.0, 3.6][i], 6.5];
  const s: Sheet = { x: 0, y: lift + 2.6, z: 0, wide: 13, high: 5.2 };
  const top = lift + 5.2;
  const sheet = () => box(-r, r, lift, top, -0.14, 0, {
    back: [...uprights((u, y) => [u, y, -0.141], -r, r, lift, top, 10), ...lines((u, y) => [u, y, -0.141], -r, r, lift, top, 3)],
    more: (b) => poster(i, b, s, facts),
  });
  /** Whose it is, on a plate below. */
  const plate = (x: number, y: number, z: number) => box(x - 0.55, x + 0.55, y, y + 0.36, z, z + 0.05, { front: [], more: (b) => say(b, `NH ${48 + i}/${String(17 + i * 31).padStart(3, '0')}`, [x, y + 0.12, z + 0.06], 0.17, 'mono') });
  /** An I-beam, stood on end. */
  const girder = (x: number, y1: number, z = -0.6) => [...box(x - 0.2, x + 0.2, 0.25, y1, z - 0.2, z - 0.13), ...box(x - 0.2, x + 0.2, 0.25, y1, z + 0.13, z + 0.2), ...box(x - 0.05, x + 0.05, 0.25, y1, z - 0.13, z + 0.13), ...box(x - 0.42, x + 0.42, 0, 0.25, z - 0.42, z + 0.42)];
  const joists = (z0: number, z1: number) => [0.5, 2.6, 4.6].flatMap((y) => box(-r, r, lift + y, lift + y + 0.14, z0, z1));
  const build = [
    // Two girders, crossed between, and a walk along the foot.
    () => [
      ...sheet(), ...frame(s, 0.2, -0.2, 0.12), ...joists(-0.4, -0.2),
      ...[-3.9, 3.9].flatMap((x) => girder(x, top - 0.3)),
      ...wire(-3.7, 3.7, 0.3, lift, -0.63, -0.57, [['line', cross(-3.7, 3.7, 0.5, lift - 0.1, 1, (u, y) => [u, y, -0.6])]]),
      ...catwalk(-r - 0.2, r + 0.2, lift - 0.24, 0.95, 0.12), ...lamps(-5.2, 5.2, top + 0.2, 5),
      ...wire(3.6, 4.3, 0.2, lift - 0.35, -0.36, -0.3, rungs((u, y) => [u, y, -0.33], 3.95, 0.2, lift - 0.35)), ...plate(-3.9, 1.9, -0.38),
    ],
    // One great post, and the arms that carry it.
    () => [
      ...sheet(), ...frame(s, 0.24, -0.24, 0.12), ...joists(-0.42, -0.24),
      ...turned(0, -1.0, [[0.75, 0], [0.75, 0.3]], { n: 16 }), ...turned(0, -1.0, [[0.46, 0.3], [0.4, lift + 2.2]], { n: 16, rings: [0, 1] }),
      ...box(-5.2, 5.2, lift + 2.2, lift + 2.7, -1.25, -0.75), ...[-4.6, -1.6, 1.6, 4.6].flatMap((x) => box(x - 0.08, x + 0.08, lift + 0.1, top - 0.1, -0.74, -0.42)),
      ...[-1, 1].flatMap((q) => beam([q * 0.5, lift + 0.1, -1], [q * 3.4, lift + 2.18, -1], 0.24)),
      ...catwalk(-r - 0.24, r + 0.24, lift - 0.28, 1.0, 0.12),
      ...steps(-5, 5, 4).flatMap((x) => [...wire(x - 0.02, x + 0.02, lift - 0.7, lift - 0.3, 0.3, 1.7, [['detail', [[[x, lift - 0.4, 0.3], [x, lift - 0.62, 1.7]]]]]), ...box(x - 0.26, x + 0.26, lift - 0.72, lift - 0.52, 1.7, 2.0, { top: [{ pts: [[x - 0.2, lift - 0.519, 1.74], [x + 0.2, lift - 0.519, 1.74], [x + 0.2, lift - 0.519, 1.96], [x - 0.2, lift - 0.519, 1.96]], fill: 'lit' }] })]),
      ...wire(-0.24, 0.24, 0.5, lift - 0.4, -0.48, -0.42, rungs((u, y) => [u, y, -0.45], 0, 0.5, lift - 0.4)), ...plate(1.5, 1.7, -0.6), ...box(0.42, 1.0, 1.84, 1.9, -0.72, -0.66),
    ],
    // Three timber legs and their props, planks for a skirt.
    () => [
      ...sheet(), ...frame(s, 0.3, -0.22, 0.14, { front: [] }), ...joists(-0.4, -0.22),
      ...[-5, 0, 5].flatMap((x) => [...box(x - 0.17, x + 0.17, 0, top - 0.2, -0.76, -0.42), ...beam([x, top - 0.9, -0.9], [x, 0, -3.4], 0.26), ...beam([x, lift * 0.45, -0.9], [x, lift * 0.45, -2.35], 0.16)]),
      ...[-1, 1].flatMap((q) => wire(Math.min(q * 0.2, q * 4.8), Math.max(q * 0.2, q * 4.8), 0.2, lift - 0.3, -0.61, -0.57, [['line', cross(q * 0.2, q * 4.8, 0.35, lift - 0.45, 1, (u, y) => [u, y, -0.59]).slice(0, 2)]])),
      ...steps(-r - 0.1, r + 0.1, 15).slice(0, 15).flatMap((x, n) => (n % 5 === 2 ? [] : box(x + 0.06, x + 0.82, 0.32, lift - 0.36, -0.36, -0.28, { front: [thin([x + 0.3, 0.32, -0.279], [x + 0.32, lift - 0.36, -0.279])] }))),
      ...box(-r - 0.1, r + 0.1, 1.9, 2.05, -0.27, -0.2), ...lamps(-4.6, 4.6, top + 0.3, 4), ...plate(0, 1.2, -0.27),
    ],
    // Two lattice masts, and a shape that breaks the frame.
    () => [
      ...sheet(), ...frame(s, 0.2, -0.22, 0.12), ...joists(-0.42, -0.22),
      ...[-4.4, 4.4].flatMap((x) => [...lattice(x, -0.98, 0.5, 0.35, top + 0.6, 7), ...box(x - 0.8, x + 0.8, 0, 0.35, -1.78, -0.18)]),
      ...wire(-3.9, 3.9, 0.6, lift - 0.3, -1.0, -0.95, [['line', cross(-3.9, 3.9, 0.7, lift - 0.4, 1, (u, y) => [u, y, -0.98])]]),
      ...block([[-2.4, top + 0.2, 0.08], [2.4, top + 0.2, 0.08], [1.9, top + 1.25, 0.08], [-1.9, top + 1.25, 0.08]] as Corner[], { more: (b) => say(b, 'MORPHS', [0, top + 0.46, 0.09], 0.74) }),
      ...catwalk(-r - 0.2, r + 0.2, lift - 0.24, 0.95, 0.12), ...[-5.4, -3.2, 3.2, 5.4].flatMap((x) => lamps(x, x + 1e-3, top + 0.2, 2).slice(0, 2)),
      ...wire(4.95, 5.6, 0.2, lift - 0.3, -0.98, -0.92, rungs((u, y) => [u, y, -0.95], 5.25, 0.2, lift - 0.3)), ...plate(-4.4, 1.6, -0.46),
    ],
  ][i];
  const b = { model: model(build, 13.5, top + 1.2) };
  boards.set(i, b);
  return b;
}

/* ── Shop signs ────────────────────────────────────────────────────────── */

const signs = new Map<string, Model>();
/** The lit box that hangs off the front of an Indian shop: bulbs round it, a plate above and below, the name running down. From x -1.2 (the wall) to 0.6. */
export const sign = (name: string): Model => {
  let m = signs.get(name);
  if (m) return m;
  const size = Math.min(0.86, 3.1 / (name.length * 0.55));
  const both = (b: Brush, text: string, y: number, tall: number, ink: 'word' | 'mono') => { say(b, text, [0, y, 0.19], tall, ink); say(b, text, [0, y, -0.19], tall, ink, { right: [-1, 0, 0] }); };
  const bulbs = [...steps(0.98, 4.12, 11).flatMap((y) => [[-0.53, y], [0.53, y]]), ...steps(-0.53, 0.53, 4).slice(1, 4).flatMap((x) => [[x, 0.9], [x, 4.2]])];
  signs.set(name, (m = model(() => [
    ...box(-0.6, 0.6, 0.82, 4.28, -0.17, 0.17, {
      walls: (at, u, n) => (n % 2 ? [] : [pane(at, -u + 0.14, u - 0.14, 0.98, 4.12)]),
      more: (b) => {
        say(b, name, [-size * 0.35, 2.55, 0.18], size, 'word', { right: [0, -1, 0], up: [1, 0, 0] });
        say(b, name, [size * 0.35, 2.55, -0.18], size, 'word', { right: [0, -1, 0], up: [-1, 0, 0] });
        const z = b.eye[2] > 0.17 ? 0.18 : b.eye[2] < -0.17 ? -0.18 : 0;
        if (z && b.k > 14) b.pen.path(bulbs.map(([x, y]) => trace(b.v, [b.w.pt([x, y, z]), b.w.pt([x + 0.01, y, z])])).join(''), 'star', b.opacity);
      },
    }),
    // What it is, over the name; where it is, under it.
    ...box(-0.72, 0.72, 4.28, 5, -0.18, 0.18, { walls: (at, u, n) => (n % 2 ? [] : [{ pts: [at(-u + 0.08, 4.36), at(u - 0.08, 4.36)], ink: 'red' }]), more: (b) => both(b, 'दुकान', 4.52, 0.4, 'word') }),
    ...box(-0.6, 0.6, 0.3, 0.82, -0.17, 0.17, { more: (b) => both(b, '1st floor', 0.49, 0.18, 'mono') }),
    ...[1.2, 3.9].flatMap((y) => box(-1.1, -0.6, y - 0.05, y + 0.05, -0.05, 0.05)), ...box(-1.2, -1.1, 0.7, 4.4, -0.14, 0.14),
    ...wire(-1.15, -0.72, 4.4, 5.3, -0.02, 0.02, [['detail', [[[-1.15, 5.3, 0], [-0.72, 4.8, 0]]]]], 14),
  ], 1.8, 5)));
  return m;
};
