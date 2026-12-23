/**
 * What everything with a body is made of: flat-sided solids that never pass
 * through one another, and wheels. A model is cut up once, along its own faces,
 * into a tree of "this side of that plane, or the other". Walking the tree from
 * the far side to the near one gives the right order to paint in from anywhere,
 * so a thing in front always hides what is behind it.
 *
 * Metres, on the ground, facing +x: y up, z to its right. No state, no DOM.
 */

import { DEG, hull, legible, lens, lerp, plane, reach, ruled, trace, unreach, type Lens, type Letter, type P2, type P3, type Pen, type Tone, type View } from './stage';

export type Skin = Tone | 'glass' | 'lit';
export type MarkInk = 'line' | 'thin' | 'red';
/** Something drawn on a face: a line, or a shape with a tone of its own. */
export type Mark = { pts: P3[]; ink: MarkInk; close?: boolean; fill?: Skin };
export type Brush = { pen: Pen; v: View; w: ReturnType<typeof placed>; l: Lens; eye: P3; opacity: number; /** Its pixels to the metre, less what a slow machine is let off: `ease` is that share. */ k: number; ease?: number; /** Drawn for the distance: all that is on it is there to be seen small. */ bare?: boolean };

type Plane = { n: P3; d: number };
/** A line on a face. `edge` is the face on its other side: a smooth corner shows only as an outline. */
type Stroke = { pts: P3[]; ink: MarkInk; edge?: Plane; /** Corner to corner. */ long?: number };
export type Face = Plane & { pts: P3[]; tone: Skin; strokes: Stroke[]; fills: { pts: P3[]; tone: Skin; long?: number }[] };
export type Solid = {
  faces: Face[];
  /** Where it stops without a face of its own, because another goes on there. */
  ends?: Plane[];
  wheel?: Wheel;
  /** What it draws besides: lettering, mostly. */
  more?: (b: Brush) => void;
  /** A name, for leaving it out or fading it. */
  tag?: string;
  /** Only takes up its space: `more` is all there is to see. */
  ghost?: boolean;
};
export type Wheel = {
  hub: P3; r: number; width: number; axis: 'z' | 'x'; side: number; steers?: boolean; turns: boolean;
  /** A mud tyre on five spokes, a plain one, a lorry's with its nuts; or low ones: a rim on five broad spokes, on five pairs of thin ones, or on ten; or one of steel, that runs on a rail. */
  kind: 'mud' | 'road' | 'lorry' | 'five' | 'sport' | 'race' | 'rail';
};
type Tree = Solid[] | (Plane & { back: Tree; front: Tree });
export type Model = {
  tree: Tree; long: number; tall: number; bare?: boolean;
  /** Gets it ready to be drawn, for as long as there are milliseconds left; whether it is. */
  ahead: (left: () => number) => boolean;
};

/* ── Making them ───────────────────────────────────────────────────────── */

export const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const mirror = ([x, y, z]: P3): P3 => [x, y, -z];
export const planeOf = (pts: P3[]): Plane => {
  const n: P3 = [0, 0, 0];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  const l = Math.hypot(...n) || 1;
  const u: P3 = [n[0] / l, n[1] / l, n[2] / l];
  const mid = pts.reduce((s, p) => s + u[0] * p[0] + u[1] * p[1] + u[2] * p[2], 0) / pts.length;
  return { n: u, d: mid };
};
const split = (marks: Mark[]) => ({
  strokes: marks.map((m): Stroke => ({ pts: m.close ? [...m.pts, m.pts[0]] : m.pts, ink: m.ink })),
  fills: marks.flatMap((m) => (m.fill ? [{ pts: m.pts, tone: m.fill }] : [])),
});

export type Corner = [x: number, y: number, z: number];
export type Trim = {
  side?: Mark[];
  edge?: Record<number, Mark[]>;
  /** Corners the surface runs over without a line, and edges that join the next block. */
  smooth?: number[];
  seam?: number[];
  tone?: Skin;
  tag?: string;
  ghost?: boolean;
  more?: Solid['more'];
};

/**
 * A panel-sided block: a side profile (x, y), wound anticlockwise as seen from
 * the right, pushed out to a half-width that may differ at every corner.
 * `side` marks go on both sides, `edge` ones on each edge's own face. With
 * `inner` it is a pair, one on each side, from there outwards.
 */
export function block(profile: Corner[], trim: Trim = {}, inner?: number): Solid[] {
  const { smooth = [], seam = [] } = trim;
  const make = (right: (p: Corner) => P3, left: (p: Corner) => P3, near: Mark[], far: Mark[]): Solid => {
    const [r, l] = [profile.map(right), profile.map(left)];
    const n = profile.length;
    const rims = (pts: P3[]): Stroke[] => pts.flatMap((p, i): Stroke[] => (seam.includes(i) ? [] : [{ pts: [p, pts[(i + 1) % n]], ink: 'line' }]));
    const ends = profile.map((_, i) => { const j = (i + 1) % n; return planeOf([r[i], l[i], l[j], r[j]]); });
    const faces: Face[] = [
      { ...planeOf(r), pts: r, tone: trim.tone ?? 'side', strokes: rims(r), fills: [] },
      { ...planeOf([...l].reverse()), pts: [...l].reverse(), tone: trim.tone ?? 'side', strokes: rims(l), fills: [] },
      ...profile.map((_, i): Face => {
        const j = (i + 1) % n;
        // Anticlockwise, so a run towards the tail is the top of it.
        const [dx, dy] = [profile[j][0] - profile[i][0], profile[j][1] - profile[i][1]];
        const cross = (a: number, beside: number): Stroke[] => (seam.includes(i) || seam.includes(beside) ? [] : [{ pts: [r[a], l[a]], ink: 'line', edge: smooth.includes(a) ? ends[beside] : undefined }]);
        const along: Stroke[] = seam.includes(i) ? [] : [{ pts: [r[i], r[j]], ink: 'line' }, { pts: [l[i], l[j]], ink: 'line' }];
        return { ...ends[i], pts: [r[i], l[i], l[j], r[j]], tone: trim.tone ?? (-dx > Math.abs(dy) * 0.7 ? 'top' : 'end'), strokes: [...along, ...cross(i, (i + n - 1) % n), ...cross(j, j)], fills: [] };
      }),
    ];
    [near, far, ...profile.map((_, i) => trim.edge?.[i] ?? [])].forEach((marks, i) => {
      const m = split(marks);
      faces[i].strokes.push(...m.strokes);
      faces[i].fills.push(...m.fills);
    });
    return { faces, more: trim.more, tag: trim.tag, ghost: trim.ghost };
  };
  const side = trim.side ?? [];
  const other = side.map((m) => ({ ...m, pts: m.pts.map(mirror) }));
  if (inner == null) return [make(([x, y, z]) => [x, y, z], ([x, y, z]) => [x, y, -z], side, other)];
  return [
    make(([x, y, z]) => [x, y, z], ([x, y]) => [x, y, inner], side, []),
    make(([x, y]) => [x, y, -inner], ([x, y, z]) => [x, y, -z], [], other),
  ];
}
/** The plain one: from one x to another, one height to another. */
export const slab = (x0: number, x1: number, y0: number, y1: number, z: number): Corner[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
/** A block that is not the same on both sides: from z0 to z1. */
export const brick = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, trim: Trim = {}): Solid[] => {
  const mid = (z0 + z1) / 2;
  const move = (p: P3): P3 => [p[0], p[1], p[2] + mid];
  return shift(block(slab(x0, x1, y0, y1, (z1 - z0) / 2), trim), move);
};
/** The same solids somewhere else; `f` may move them, not turn them. */
export const shift = (list: Solid[], f: (p: P3) => P3): Solid[] => {
  const o = f([0, 0, 0]);
  const re = (p: Plane): Plane => ({ n: p.n, d: p.d + p.n[0] * o[0] + p.n[1] * o[1] + p.n[2] * o[2] });
  return list.map((s) => ({
    ...s,
    ends: s.ends?.map(re),
    faces: s.faces.map((q) => ({
      ...re(q), tone: q.tone, pts: q.pts.map(f),
      strokes: q.strokes.map((t) => ({ ...t, pts: t.pts.map(f), edge: t.edge && re(t.edge) })),
      fills: q.fills.map((t) => ({ ...t, pts: t.pts.map(f) })),
    })),
  }));
};
/** One flat piece, seen from the side its corners run anticlockwise on. */
export const panel = (pts: P3[], tone: Skin, marks: Mark[] = [], more?: Solid['more'], tag?: string): Solid[] => {
  const m = split(marks);
  return [{ faces: [{ ...planeOf(pts), pts, tone, strokes: [{ pts: [...pts, pts[0]], ink: 'line' }, ...m.strokes], fills: m.fills }], more, tag }];
};

export const line = (pts: P3[], ink: MarkInk = 'line', close = false): Mark => ({ pts, ink, close });
/** Glass: an opening darker than the panel it is in. */
export const glazed = (pts: P3[]): Mark => ({ pts, ink: 'line', close: true, fill: 'glass' });
export const patch = (pts: P3[], fill: Skin, ink: MarkInk = 'line'): Mark => ({ pts, ink, close: true, fill });
export const disc = (x: number, y: number, z: number, r: number, axis: 'x' | 'z', n = 20): P3[] =>
  steps(0, 360, n).slice(0, n).map((a) => (axis === 'x' ? [x, y + r * Math.sin(a * DEG), z + r * Math.cos(a * DEG)] : [x + r * Math.cos(a * DEG), y + r * Math.sin(a * DEG), z]));
/** The dark of a wheel's arch, cut into a side that ends at `sill`. */
export const well = (x: number, y: number, r: number, sill: number, z: number): Mark => {
  const a = Math.asin((sill - y) / r) / DEG;
  return glazed(steps(180 - a, a, 14).map((t) => [x + r * Math.cos(t * DEG), y + r * Math.sin(t * DEG), z]));
};
/** Places on the face between two corners: how far up it, and how far across. */
export const across = (a: Corner, b: Corner) => (u: number, z: number): P3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), z];
export const rect = (f: (u: number, z: number) => P3, u0: number, u1: number, z0: number, z1: number): P3[] => [f(u0, z0), f(u0, z1), f(u1, z1), f(u1, z0)];

/** A wheel as a solid: its own drawing, in the space it takes. */
export const wheels = (list: Wheel[]): Solid[] => list.map((wheel) => {
  const { hub: [x, y, z], r, width } = wheel;
  const h = width / 2;
  const [a, b] = wheel.axis === 'z' ? [r, h] : [h, r];
  return { faces: shift(block(slab(-a, a, -r, r, b)), (p) => [p[0] + x, p[1] + y, p[2] + z])[0].faces, wheel };
});

/* ── Cutting them up ───────────────────────────────────────────────────── */

export const over = (p: P3, { n, d }: Plane) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d;
const EPS = 2e-3;
const cross = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const keep = (pts: P3[], at: Plane, s: number): P3[] => {
  const out: P3[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const [a, b] = [over(p, at) * s, over(q, at) * s];
    if (a >= -EPS) out.push(p);
    if ((a > EPS && b < -EPS) || (a < -EPS && b > EPS)) out.push(cross(p, q, a / (a - b)));
  });
  return out.length > 2 ? out : [];
};
const keepLine = (pts: P3[], at: Plane, s: number): P3[][] => {
  const out: P3[][] = [];
  let run: P3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = over(pts[i], at) * s;
    if (i > 0) {
      const b = over(pts[i - 1], at) * s;
      if ((a > EPS && b < -EPS) || (a < -EPS && b > EPS)) run.push(cross(pts[i - 1], pts[i], b / (b - a)));
    }
    if (a >= -EPS) run.push(pts[i]); else { if (run.length > 1) out.push(run); run = []; }
  }
  if (run.length > 1) out.push(run);
  return out;
};
const cut = (s: Solid, at: Plane, sign: number): Solid => ({
  ...s,
  faces: s.faces.flatMap((q): Face[] => {
    const pts = keep(q.pts, at, sign);
    if (!pts.length || (Math.abs(Math.abs(q.n[0] * at.n[0] + q.n[1] * at.n[1] + q.n[2] * at.n[2]) - 1) < 1e-6 && (q.n[0] * at.n[0] + q.n[1] * at.n[1] + q.n[2] * at.n[2]) * sign > 0 && Math.abs(over(q.pts[0], at)) < EPS)) return [];
    return [{
      ...q, pts,
      strokes: q.strokes.flatMap((t) => keepLine(t.pts, at, sign).map((p) => ({ ...t, pts: p }))),
      fills: q.fills.flatMap((t) => { const p = keep(t.pts, at, sign); return p.length ? [{ ...t, pts: p }] : []; }),
    }];
  }),
});

const holds = (s: Solid, pts: P3[]) => [...s.faces, ...(s.ends ?? [])].every((q) => pts.every((p) => over(p, q) <= EPS));
/** Every corner of a solid, once; and the ball they are in. */
const CORNERS = new WeakMap<Solid, P3[]>();
const cornersOf = (s: Solid): P3[] => {
  let c = CORNERS.get(s);
  if (!c) {
    const once = new Map<string, P3>();
    for (const q of s.faces) for (const p of q.pts) once.set(`${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`, p);
    CORNERS.set(s, (c = [...once.values()]));
  }
  return c;
};
const within = (s: Solid): Ball => boxed(cornersOf(s), EPS);
/** Metres two parts may be in one another without anybody seeing it: a face with a twist in it is that far out of its plane. */
const SHALLOW = 0.012;
/** One cut at a time, so that it can be done in between other things. */
function* grow(list: Solid[], depth = 0): Generator<void, Tree> {
  yield;
  if (list.length < 2 || depth > 48) return list;
  const pts = list.map(cornersOf);
  const balls = list.map(within);
  const seen = new Set<string>();
  type Cut = { at: Plane; cost: number };
  let best = null as Cut | null;
  /** For parts that stand in one another: one that takes something off one of them, and touches no wheel. */
  let slice = null as Cut | null;
  for (const s of list) for (const q of s.ends ? [...s.faces, ...s.ends] : s.faces) {
    const { n, d } = q;
    const key = `${Math.round(n[0] * 100)},${Math.round(n[1] * 100)},${Math.round(n[2] * 100)},${Math.round(d * 100)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    let [front, back, cost, deep] = [0, 0, 0, true];
    for (let i = 0; i < list.length; i++) {
      // Most are nowhere near it: their middle says so.
      const mid = over(balls[i].at, q);
      if (mid > balls[i].r) { front += 1; continue; }
      if (mid < -balls[i].r) { back += 1; continue; }
      let [lo, hi] = [Infinity, -Infinity];
      for (const p of pts[i]) { const o = n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d; if (o < lo) lo = o; if (o > hi) hi = o; }
      if (lo >= -EPS) front += 1; else if (hi <= EPS) back += 1;
      // A cut wheel or a cut sign is worse than a deep tree.
      else {
        cost += list[i].wheel || list[i].more ? 400 : 7;
        deep &&= Math.min(-lo, hi) > SHALLOW;
        if (best && cost >= best.cost) break;
      }
    }
    if (best && cost >= best.cost) continue;
    if (!front && back && cost && deep && cost < 400 && (!slice || cost < slice.cost)) slice = { at: { n: q.n, d: q.d }, cost };
    if (!front || !back) continue;
    cost += Math.abs(front - back);
    if (!best || cost < best.cost) best = { at: { n: q.n, d: q.d }, cost };
  }
  best ??= slice;
  // What is left of one that is wholly inside another is never seen. One with a name is somebody's to fade: a pane, flat in its own wall.
  if (!best) return list.filter((s, i) => s.wheel || s.tag || !list.some((o, j) => j !== i && !o.wheel && !o.ghost && o.faces.length + (o.ends?.length ?? 0) > 3 && holds(o, pts[i]) && (j < i || !holds(s, pts[j]))));
  const { at } = best;
  const [front, back]: Solid[][] = [[], []];
  list.forEach((s, i) => {
    const o = pts[i].map((p) => over(p, at));
    const [lo, hi] = [Math.min(...o), Math.max(...o)];
    if (lo >= -EPS) front.push(s);
    else if (hi <= EPS) back.push(s);
    // A wheel is drawn whole, on the side most of it is on.
    else if (s.wheel) (hi > -lo ? front : back).push(s);
    else { front.push({ ...cut(s, at, 1), more: hi > -lo ? s.more : undefined }); back.push({ ...cut(s, at, -1), more: hi > -lo ? undefined : s.more }); }
  });
  return { ...at, back: yield* grow(back, depth + 1), front: yield* grow(front, depth + 1) };
}

/** A model from its solids, cut up the first time it is drawn. */
export function model(make: () => Solid[], long: number, tall: number, bare = false): Model {
  let tree: Tree | null = null;
  let work: Generator<void, Tree> | null = null;
  let parts: Solid[] | null = null;
  const on = () => { const step = (work ??= grow(make())).next(); if (step.done) tree = step.value; };
  return {
    get tree() { while (!tree) on(); return tree; }, long, tall, bare,
    ahead(left) {
      while (!tree) { if (left() < 5) return false; on(); }
      if (!parts) { const all: Solid[] = []; walk(tree, [0, 0, 0], (s) => { all.push(s); }); parts = all; }
      while (parts.length) { if (left() < 3) return false; meshOf(parts.pop()!.faces); }
      return true;
    },
  };
}
function walk(t: Tree, eye: P3, see: (s: Solid) => void) {
  if (Array.isArray(t)) { t.forEach(see); return; }
  const front = over(eye, t) > 0;
  walk(front ? t.back : t.front, eye, see);
  walk(front ? t.front : t.back, eye, see);
}

/* ── Placing and drawing them ──────────────────────────────────────────── */

export type Pose = {
  /** On the ground, under the middle of it. */
  at: P3;
  /** Degrees: heading, nose up, and leaning to the right. */
  heading?: number;
  pitch?: number;
  roll?: number;
  /** Metres the wheels have rolled, and degrees the front ones are steered. */
  rolled?: number;
  steer?: number;
  /** One metre of it, in the world's units. */
  size?: number;
  /** And so many times that across: from high up a train is let out sideways, or it would be a hair. */
  broad?: number;
  /** How much of its height is only the air moving it: the camera does not go along with that. */
  bob?: number;
  brake?: boolean;
};

/** A thing's own metres to the world, and back. */
export function placed(p: Pose) {
  const [h, k, b] = [(p.heading ?? 0) * DEG, p.size ?? 1, p.broad ?? 1];
  const [ch, sh] = [Math.cos(h), Math.sin(h)];
  const [cp, sp] = [Math.cos((p.pitch ?? 0) * DEG), Math.sin((p.pitch ?? 0) * DEG)];
  const [cr, sr] = [Math.cos((p.roll ?? 0) * DEG), Math.sin((p.roll ?? 0) * DEG)];
  const dir = ([x, y, z]: P3): P3 => {
    const [y1, z1] = [y * cr - z * sr, y * sr + z * cr];
    const [x2, y2] = [x * cp - y1 * sp, x * sp + y1 * cp];
    return [x2 * ch - z1 * sh, y2, x2 * sh + z1 * ch];
  };
  return {
    dir,
    pt: (q: P3): P3 => { const t = dir(b === 1 ? q : [q[0], q[1], q[2] * b]); return [p.at[0] + t[0] * k, p.at[1] + t[1] * k, p.at[2] + t[2] * k]; },
    /** A place in the world, in the thing's own metres. */
    inside: (q: P3): P3 => {
      const [x, y, z] = [(q[0] - p.at[0]) / k, (q[1] - p.at[1]) / k, (q[2] - p.at[2]) / k];
      const [x2, z1] = [x * ch + z * sh, -x * sh + z * ch];
      const [x1, y1] = [x2 * cp + y * sp, -x2 * sp + y * cp];
      return [x1, y1 * cr + z1 * sr, (-y1 * sr + z1 * cr) / b];
    },
  };
}

/** Lettering on a flat side: which way it reads, and how tall. */
export function letter({ pen, v, w, opacity, k }: Omit<Brush, 'l'>, text: string, o: P3, right: P3, size: number, ink: Letter = 'word', dim = 1, up: P3 = [0, 1, 0]) {
  if (size * k < 4) return;
  const [at, way] = [w.pt(o), w.dir(right)];
  const there = legible(v, at, way, text.length * 0.28 * size);
  if (!there) return;
  const m = plane(v, at, way, w.dir(up), size);
  if (m && m[0] > 0) pen.word(text, m, ink, opacity * dim * there);
}

export type Look = { opacity?: number; /** How much of a named solid there is. */ show?: (tag: string) => number };

/** Set as a part's `more`, it only keeps the part from being cut. */
export const WHOLE = () => {};
/** The ball each part fits in, its middle and its radius, for leaving out what cannot be seen. */
type Ball = { at: P3; r: number };
const BALLS = new WeakMap<object, Ball>();
const boxed = (pts: Iterable<P3>, slack: number): Ball => {
  const low = [Infinity, Infinity, Infinity], top = [-Infinity, -Infinity, -Infinity];
  for (const p of pts) for (let i = 0; i < 3; i++) { low[i] = Math.min(low[i], p[i]); top[i] = Math.max(top[i], p[i]); }
  const d = Math.hypot(top[0] - low[0], top[1] - low[1], top[2] - low[2]);
  return { at: [0, 1, 2].map((i) => (low[i] + top[i]) / 2) as P3, r: Number.isFinite(d) ? d / 2 + slack : Infinity };
};
const ballOf = (s: Solid): Ball => {
  let b = BALLS.get(s);
  // What a part draws besides its faces may stand a little proud of them.
  if (!b) BALLS.set(s, (b = s.faces.length ? boxed(s.faces.flatMap((f) => f.pts), s.more && s.more !== WHOLE ? 1.5 : 0) : s.wheel ? { at: s.wheel.hub, r: s.wheel.r * 1.3 } : { at: [0, 0, 0], r: Infinity }));
  return b;
};
const ballOfAll = (m: Model): Ball => {
  let b = BALLS.get(m);
  if (!b) {
    const pts: P3[] = [];
    let whole = true;
    walk(m.tree, [0, 0, 0], (s) => {
      const { at, r } = ballOf(s);
      if (r === Infinity) { whole = false; return; }
      for (const k of [-r, r]) pts.push([at[0] + k, at[1], at[2]], [at[0], at[1] + k, at[2]], [at[0], at[1], at[2] + k]);
    });
    BALLS.set(m, (b = whole ? boxed(pts, 0.1) : { at: [0, 0, 0], r: Infinity }));
  }
  return b;
};
/** Whether a ball is wholly behind the camera or past an edge of the sheet. */
function outside(pen: Pen, { v, m }: Lens, at: P3, r: number) {
  if (r === Infinity) return false;
  const x = m[0] * at[0] + m[1] * at[1] + m[2] * at[2] + m[3];
  const y = m[4] * at[0] + m[5] * at[1] + m[6] * at[2] + m[7];
  const d = v.shot.dist - (m[8] * at[0] + m[9] * at[1] + m[10] * at[2] + m[11]);
  if (d < -r) return true;
  const f = v.shot.dist * v.shot.scale;
  const { cx, cy } = v.shot;
  const past = (across: number, edge: number) => { const t = edge / f; return across - t * d > r * Math.sqrt(1 + t * t); };
  return past(-x, cx) || past(x, (pen.w ?? 1e5) - cx) || past(y, cy) || past(-y, (pen.h ?? 1e5) - cy);
}

/** A mark shorter than this, in pixels, is left out. */
const FINE = 2.4;
/** On a slow machine things are drawn with the detail they would have from further off. */
const EASE = [1, 0.56, 0.3];
/** What fills the screen keeps all it has: there is never much of that at once. `px` are its pixels to the metre. */
const easeAt = (lite: number, px: number) => EASE[lite] + (1 - EASE[lite]) * Math.min(1, Math.max(0, (px - 120) / 240));
/** From so many lines on, they are a path of their own: in one with the tone each has to be in pieces, and that is more work for the browser than one path more. */
const MANY = 12;
/** What is smaller than this all round, in those pixels, is not there. */
const SPECK = 2.2;
const longOf = (m: { pts: P3[]; long?: number }) => (m.long ??= 2 * boxed(m.pts, 0).r);
export const TONES = ['glass', 'side', 'end', 'top', 'lit'] as const;
const MARKS = ['side', 'end', 'top', 'glass', 'lit'] as const;
const INKS = ['thin', 'line', 'red'] as const;
export const none = (): Record<Skin, string> => ({ top: '', side: '', end: '', glass: '', lit: '' });

/** A line or a shape, by the numbers of its corners. */
type Run = {
  ids: number[]; ink: MarkInk; tone: Skin; long: number; edge?: Plane;
  /** The face it is on; and the one across it, which has the same line and draws it when it is seen. */
  side: number; twin: number;
  /** The shape this is the outline of. */
  of?: Run;
  /** The shape as last drawn, in which turn that was, and in which turn its outline was among the lines. */
  d: string; drawn: number; ringed: number;
  /** Its number among the edges there are, if it is one. */
  no: number;
};
/** The edges of all faces of one tone: from corner, to corner, the face it belongs to, the face of the same tone across it or -1, and its number (one for both its faces). */
type Rims = { tone: Skin; list: Int32Array };
/** Faces worked out once: every corner has a number, and is put on the screen once however many of them meet there. All in long lists, which are quick to go through. */
type Mesh = {
  at: Float64Array; ball: Ball;
  /** Four numbers to a face. */
  planes: Float64Array;
  /** The corners of face after face, and where each one's start. */
  corners: Int32Array; from: Int32Array;
  rims: Rims[]; fills: Run[];
  /** Fine lines, plain ones, red ones. */
  strokes: [Run[], Run[], Run[]];
};
const MESHES = new WeakMap<Face[], Mesh>();
function meshOf(faces: Face[]): Mesh {
  const had = MESHES.get(faces);
  if (had) return had;
  const [numbers, at] = [new Map<string, number>(), [] as number[]];
  const id = (p: P3) => {
    const key = `${Math.round(p[0] * 1e4)},${Math.round(p[1] * 1e4)},${Math.round(p[2] * 1e4)}`;
    let i = numbers.get(key);
    if (i == null) { numbers.set(key, (i = numbers.size)); at.push(p[0], p[1], p[2]); }
    return i;
  };
  const round = (pts: P3[]) => { const ids = pts.map(id); return ids.filter((n, i) => n !== ids[(i + 1) % ids.length]); };
  const sides = faces.map((f, side) => {
    const ids = round(f.pts);
    const whole = 2 * boxed(f.pts, 0).r;
    const fills = f.fills.map((m): Run => ({ ids: round(m.pts), ink: 'line', tone: m.tone, long: longOf(m), side, twin: -1, d: '', drawn: 0, ringed: 0, no: -1 }));
    const runs = f.strokes.map((m): Run => {
      const line = m.pts.map(id);
      const shut = line.length > 3 && line[0] === line[line.length - 1];
      const of = shut ? fills.find((q) => q.ids.length === line.length - 1 && q.ids.every((n, i) => n === line[i])) : undefined;
      // Along its face's own way round, so that one edge of an outline starts where the last one stopped.
      const [i, j] = line.length === 2 ? [ids.indexOf(line[0]), ids.indexOf(line[1])] : [-1, -1];
      if (j >= 0 && ids[(j + 1) % ids.length] === line[0]) line.reverse();
      // A piece of an outline is as long as the outline: none is left with gaps in it.
      const rim = i >= 0 && j >= 0 && (Math.abs(i - j) === 1 || Math.abs(i - j) === ids.length - 1);
      return { ids: line, ink: m.ink, tone: 'top', long: rim ? whole : longOf(m), edge: m.edge, side, twin: -1, of, d: '', drawn: 0, ringed: 0, no: -1 };
    });
    return { tone: f.tone, ids, next: ids.map(() => -1), fills, runs };
  });
  const names = new Map<string, number>();
  const name = (a: number, b: number) => { const key = a < b ? `${a},${b}` : `${b},${a}`; let i = names.get(key); if (i == null) names.set(key, (i = names.size)); return i; };
  for (const f of sides) for (const m of f.runs) if (m.ids.length === 2) m.no = name(m.ids[0], m.ids[1]);
  const [open, lines] = [new Map<string, [side: number, edge: number]>(), new Map<string, [side: number, run: Run]>()];
  sides.forEach((f, i) => {
    f.ids.forEach((a, e) => {
      const b = f.ids[(e + 1) % f.ids.length];
      const over = open.get(`${b},${a},${f.tone}`);
      if (!over) { open.set(`${a},${b},${f.tone}`, [i, e]); return; }
      open.delete(`${b},${a},${f.tone}`);
      f.next[e] = over[0];
      sides[over[0]].next[over[1]] = i;
    });
    for (const m of f.runs) {
      if (m.edge || m.ids.length !== 2) continue;
      const key = `${Math.min(...m.ids)},${Math.max(...m.ids)},${m.ink}`;
      const first = lines.get(key);
      if (!first) lines.set(key, [i, m]); else if (first[0] !== i) { m.twin = first[0]; m.long = first[1].long = Math.max(m.long, first[1].long); }
    }
  });
  // Longest first, after those that hang on an edge: the first that is too short to draw is the end of the list.
  const order = (a: Run, b: Run) => (a.edge ? 1 : 0) !== (b.edge ? 1 : 0) ? (a.edge ? -1 : 1) : b.long - a.long;
  const runs = sides.flatMap((f) => f.runs).sort(order);
  const [thin, plain, red] = INKS.map((ink) => runs.filter((r) => r.ink === ink));
  const rims = TONES.map((tone): Rims => ({ tone, list: Int32Array.from(sides.flatMap((f, i) => (f.tone === tone ? f.ids.flatMap((a, e) => { const b = f.ids[(e + 1) % f.ids.length]; return [a, b, i, f.next[e], name(a, b)]; }) : []))) })).filter((r) => r.list.length);
  const from = [0];
  for (const f of sides) from.push(from[from.length - 1] + f.ids.length);
  room(Math.max(numbers.size, names.size, from[sides.length] + runs.length));
  const mesh: Mesh = {
    at: Float64Array.from(at), ball: boxed(faces.flatMap((f) => f.pts), 0.01), planes: Float64Array.from(faces.flatMap((f) => [...f.n, f.d])),
    corners: Int32Array.from(sides.flatMap((f) => f.ids)), from: Int32Array.from(from), rims, fills: sides.flatMap((f) => f.fills).sort(order), strokes: [thin, plain, red],
  };
  MESHES.set(faces, mesh);
  return mesh;
}

/** Where each corner is on the screen, in tenths of a pixel, for the part being drawn; `whose` tells by its turn whether it is there yet. */
let [xs, ys, whose]: Int32Array[] = [];
let turn = 0;
/** Which faces are seen; by the corner it starts at, the piece of outline that goes on from there; by the number of an edge, the last turn it was a line. */
let [seen, onward, after, used, drawn]: Int32Array[] = [];
let most = 0;
/** Makes them long enough for a part with this many of anything. */
function room(n: number) {
  if (n <= most) return;
  most = Math.max(2048, n * 2);
  [xs, ys, whose, seen, after, used, drawn] = Array.from({ length: 7 }, () => new Int32Array(most));
  onward = new Int32Array(most).fill(-1);
}
room(1);
/** Tenths, spelled short; and with the gap that is needed before them, which a minus is by itself. */
const HALF = 20000;
const [NUMS, NEXT]: string[][] = [new Array(HALF * 2).fill(''), new Array(HALF * 2).fill('')];
const spelt = (n: number) => (n / 10).toString().replace(/^(-?)0\./, '$1.');
const num = (n: number) => (n > -HALF && n < HALF ? (NUMS[n + HALF] ||= spelt(n)) : spelt(n));
const next = (n: number) => (n > -HALF && n < HALF ? (NEXT[n + HALF] ||= (n < 0 ? '' : ' ') + spelt(n)) : (n < 0 ? '' : ' ') + spelt(n));
/** Tenths of a pixel within which two points are one. */
const CLOSE = 13;
/** On a slow machine that is more, for a shape large enough to keep its looks: a share of its own size, and never more than so much. */
const COARSE = [0, 0.7, 1.1];
const COARSEST = [CLOSE, 20, 30];
let close = CLOSE;
/** One go of the pen through some corners. Steps are told from the point before: half the letters of whole addresses. `loose`: a fresh start at each corner, so that there is nothing inside to fill. */
function through(ids: number[], n: number, shut: boolean, solid: boolean, loose = false): string {
  let px = xs[ids[0]];
  let py = ys[ids[0]];
  let d = 'M' + num(px) + next(py);
  let kept = 1;
  const drop = shut ? n > 4 : n > 2;
  for (let i = 1; i < n; i++) {
    const dx = xs[ids[i]] - px;
    const dy = ys[ids[i]] - py;
    if (drop && (shut || i < n - 1) && dx < close && dx > -close && dy < close && dy > -close && Math.abs(dx) + Math.abs(dy) < close) continue;
    d += (kept === 1 ? 'l' + num(dx) : loose ? 'm0 0l' + num(dx) : next(dx)) + next(dy);
    px += dx;
    py += dy;
    kept++;
  }
  if (loose) return shut ? `${d}m0 0l${num(xs[ids[0]] - px)}${next(ys[ids[0]] - py)}` : d;
  return shut && kept > 2 ? d + 'z' : solid ? '' : d;
}
const trip: number[] = [];
/** Pieces `from` corner `to` corner, joined end to end wherever they meet. */
function joined(from: number[], to: number[], solid: boolean, loose = false): string {
  const n = from.length;
  for (let i = n - 1; i >= 0; i--) { after[i] = onward[from[i]]; onward[from[i]] = i; used[i] = 0; }
  let d = '';
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    used[i] = 1;
    trip.length = 0;
    trip.push(from[i], to[i]);
    for (let end = to[i]; end !== from[i]; ) {
      let k = onward[end];
      while (k >= 0 && used[k]) k = after[k];
      if (k < 0) break;
      onward[end] = after[k];
      used[k] = 1;
      trip.push((end = to[k]));
    }
    const shut = trip.length > 3 && trip[0] === trip[trip.length - 1];
    d += through(trip, trip.length - (shut ? 1 : 0), shut, solid, loose);
  }
  for (let i = 0; i < n; i++) onward[from[i]] = -1;
  return d;
}
const [starts, ends]: number[][] = [[], []];
/** The lines there are this time; the paths they and the tones make; and the last turn a tone had a mark without its outline. */
const lined: Run[] = [];
const [skin, fill] = [none(), none()];
const ink: Record<MarkInk, string> = { line: '', thin: '', red: '' };
const unringed: Record<Skin, number> = { top: 0, side: 0, end: 0, glass: 0, lit: 0 };
const place = [0, 0, 0, 0];

/** The view, for the part being drawn: across, up, away, and the middle of the sheet; and how far on the sheet the part goes. */
const lie = new Float64Array(15);
const reached = new Int32Array(4);
/** Puts one corner on the sheet. */
function set(i: number, at: Float64Array) {
  whose[i] = turn;
  const x = at[i * 3], y = at[i * 3 + 1], z = at[i * 3 + 2];
  const q = 1 / (lie[14] - (lie[8] * x + lie[9] * y + lie[10] * z + lie[11]));
  const px = (xs[i] = Math.round(lie[12] + (lie[0] * x + lie[1] * y + lie[2] * z + lie[3]) * q));
  const py = (ys[i] = Math.round(lie[13] - (lie[4] * x + lie[5] * y + lie[6] * z + lie[7]) * q));
  if (px < reached[0]) reached[0] = px;
  if (py < reached[1]) reached[1] = py;
  if (px > reached[2]) reached[2] = px;
  if (py > reached[3]) reached[3] = py;
}
/** The same for all corners of a mark. */
function put(ids: number[], at: Float64Array) {
  for (let j = 0; j < ids.length; j++) if (whose[ids[j]] !== turn) set(ids[j], at);
}

/** Any number of faces that do not stand before one another: every tone once, then every line once. */
export function paint(b: Brush, faces: Face[], brake = false) {
  const { pen, l: { v, m }, eye, k } = b;
  const fine = b.bare ? 1.2 : FINE;
  const { at, planes, corners, from, rims, fills, strokes, ball } = meshOf(faces);
  /** For something so many metres long. */
  const { ease = 1 } = b;
  const share = (k / ease) * COARSE[pen.lite];
  const coarse = (long: number) => { close = Math.max(CLOSE, Math.min(COARSEST[pen.lite], long * share)); };
  const [ex, ey, ez] = eye;
  const count = faces.length;
  let any = false;
  for (let i = 0, j = 0; i < count; i++, j += 4) if ((seen[i] = planes[j] * ex + planes[j + 1] * ey + planes[j + 2] * ez > planes[j + 3] ? 1 : 0)) any = true;
  if (!any) return;
  const { shot: { dist, scale, cx, cy }, near } = v;
  // Only what is close to the camera can be partly behind it.
  if (m[8] * ball.at[0] + m[9] * ball.at[1] + m[10] * ball.at[2] + m[11] + ball.r * Math.hypot(m[8], m[9], m[10]) > near)
    for (let i = 0; i < count; i++) if (seen[i]) for (let j = from[i]; j < from[i + 1]; j++) {
      const c = corners[j] * 3;
      if (m[8] * at[c] + m[9] * at[c + 1] + m[10] * at[c + 2] + m[11] > near) { cutOff(b, faces, brake); return; }
    }
  turn++;
  for (let i = 0; i < 8; i++) lie[i] = m[i] * dist * scale * 10;
  for (let i = 8; i < 12; i++) lie[i] = m[i];
  lie[12] = cx * 10;
  lie[13] = cy * 10;
  lie[14] = dist;
  reached[0] = reached[1] = 1e9;
  reached[2] = reached[3] = -1e9;
  for (let i = 0; i < count; i++) if (seen[i]) for (let j = from[i]; j < from[i + 1]; j++) if (whose[corners[j]] !== turn) set(corners[j], at);
  for (const tone of TONES) skin[tone] = fill[tone] = '';
  ink.line = ink.thin = ink.red = '';
  // The lines first: which of them there are says whether a tone's outline is among them.
  const silent = k < (b.bare ? 3 : 8 * ease);
  lined.length = 0;
  for (const r of strokes[1]) {
    if (!r.edge && (silent || r.long * k < fine)) break;
    if (!seen[r.side] || (r.edge ? over(eye, r.edge) > 0 : r.twin >= 0 && seen[r.twin])) continue;
    lined.push(r);
    if (r.no >= 0) drawn[r.no] = turn; else if (r.of) r.of.ringed = turn;
  }
  // Glass and lamps are what tells one car from another: they stay on longer than its seams.
  let last: Skin | '' = '';
  let own = true;
  if (k > 5 * ease || b.bare) {
    for (const r of fills) {
      if (r.long * k <= fine * 0.6) break;
      if (!seen[r.side]) continue;
      put(r.ids, at);
      r.drawn = turn;
      coarse(r.long);
      fill[r.tone] += r.d = through(r.ids, r.ids.length, true, true);
      if (r.ringed !== turn) unringed[r.tone] = turn;
    }
    for (const tone of MARKS) if (fill[tone]) { last = tone; own = unringed[tone] !== turn; }
  }
  coarse(ball.r * 2);
  // Neighbours in one tone are filled as one shape: only their outline is written.
  const base = !last;
  for (const { tone, list } of rims) {
    starts.length = ends.length = 0;
    let all = true;
    for (let e = 0; e < list.length; e += 5) if (seen[list[e + 2]] && (list[e + 3] < 0 || !seen[list[e + 3]])) {
      starts.push(list[e]);
      ends.push(list[e + 1]);
      if (drawn[list[e + 4]] !== turn) all = false;
    }
    if (!starts.length) continue;
    skin[tone] = joined(starts, ends, true);
    if (base) { last = tone; own = all; }
  }
  /** Whether the tone that is drawn last can take the lines with it: its own outline has to be one of them. */
  const one = own && last !== '' && lined.length > 0 && lined.length < MANY;
  if (one && base) for (const { tone, list } of rims) if (tone === last) for (let e = 0; e < list.length; e += 5) if (seen[list[e + 2]] && (list[e + 3] < 0 || !seen[list[e + 3]])) drawn[list[e + 4]] = 0;
  starts.length = ends.length = 0;
  for (const r of lined) {
    if (r.no >= 0) { if (drawn[r.no] === turn) { put(r.ids, at); starts.push(r.ids[0]); ends.push(r.ids[1]); } continue; }
    coarse(r.long);
    if (r.of?.drawn === turn) { if (!one || r.of.tone !== last) ink.line += one ? through(r.of.ids, r.of.ids.length, true, false, true) : r.of.d; continue; }
    put(r.ids, at);
    const n = r.ids.length;
    const shut = r.ids[0] === r.ids[n - 1];
    ink.line += through(r.ids, shut ? n - 1 : n, shut, false, one);
  }
  coarse(ball.r * 2);
  if (starts.length) ink.line += joined(starts, ends, false, one);
  for (let j = k < 16 || pen.lite > 1 ? 2 : 0; j < 3; j += 2) {
    const tone = INKS[j];
    starts.length = ends.length = 0;
    for (const r of strokes[j]) {
      if (!r.edge && r.long * k < (j ? fine * 0.2 : fine)) break;
      if (!seen[r.side] || (r.edge ? over(eye, r.edge) > 0 : r.twin >= 0 && seen[r.twin])) continue;
      put(r.ids, at);
      const n = r.ids.length;
      if (n === 2) { starts.push(r.ids[0]); ends.push(r.ids[1]); continue; }
      const shut = r.ids[0] === r.ids[n - 1];
      coarse(r.long);
      ink[tone] += through(r.ids, shut ? n - 1 : n, shut, false);
    }
    coarse(ball.r * 2);
    if (starts.length) ink[tone] += joined(starts, ends, false);
  }
  close = CLOSE;
  for (let i = 0; i < 4; i++) place[i] = reached[i] / 10;
  lay(b, skin, fill, ink, place, brake, one ? last : '');
}
/** Tones, marks, lines, in that order; `last` is the tone that has the lines in it. */
function lay({ pen, opacity }: Brush, skin: Record<Skin, string>, fill: Record<Skin, string>, ink: Record<MarkInk, string>, at: number[], brake: boolean, last: Skin | '' = '') {
  let on = true;
  for (const tone of MARKS) if (fill[tone]) on = false;
  for (const tone of TONES) if (skin[tone]) { const both = on && tone === last; pen.path(both ? skin[tone] + ink.line : skin[tone], both ? `${tone}-line` : tone, opacity, at); }
  for (const tone of MARKS) if (fill[tone]) pen.path(tone === last ? fill[tone] + ink.line : fill[tone], tone === last ? `${tone}-line` : tone, opacity, at);
  if (ink.thin) pen.path(ink.thin, 'thin', opacity, at);
  if (ink.line && !last) pen.path(ink.line, 'detail', opacity, at);
  if (ink.red) pen.path(ink.red, brake ? 'glow' : 'red', opacity, at);
}
/** The same with part of it behind the camera: face by face, each cut where it goes out of view. */
function cutOff(b: Brush, faces: Face[], brake: boolean) {
  const { l, eye, k } = b;
  const [skin, fill] = [none(), none()];
  const ink: Record<MarkInk, string> = { line: '', thin: '', red: '' };
  unreach();
  for (const f of faces) {
    if (over(eye, f) <= 0) continue;
    skin[f.tone] += ruled(l, f.pts, true);
    for (const m of f.fills) if (longOf(m) * k > FINE) fill[m.tone] += ruled(l, m.pts, true);
    for (const m of f.strokes) if (m.edge ? over(eye, m.edge) <= 0 : longOf(m) * k >= FINE) ink[m.ink] += ruled(l, m.pts, false);
  }
  lay(b, skin, fill, ink, [...reach], brake);
}
/** While somebody only wants to know what a scene is made of, its models are written down here and not drawn. */
let list: Set<Model> | null = null;
export function madeOf(draw: () => void): Set<Model> {
  const all = (list = new Set());
  try { draw(); } finally { list = null; }
  return all;
}

export function drawModel(pen: Pen, v: View, m: Model, pose: Pose, look: Look = {}) {
  if (list) { list.add(m); return; }
  const { opacity: whole = 1, show } = look;
  const w = placed(pose);
  const l = lens(v, w.pt);
  const size = pose.size ?? 1;
  const all = ballOfAll(m);
  if (all.r !== Infinity && outside(pen, l, all.at, all.r * size)) return;
  const eye = w.inside(v.eye);
  const middle = v.turn(w.pt([0, m.tall / 2, 0]));
  /** Pixels to its metre: far off, the finest of it is left out. */
  const px = (middle[2] > v.near ? 1e3 : v.flat(middle)[2]) * size;
  const ease = m.bare ? 1 : easeAt(pen.lite, px);
  const k = px * ease;
  const brush = (opacity: number): Brush => ({ pen, v, w, l, eye, opacity, k, ease, bare: m.bare });
  // One made of loose pieces has no order of its own: they go by how far off they are.
  const off = (s: Solid) => { const { at } = ballOf(s); return Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]); };
  walk(m.bare && Array.isArray(m.tree) ? [...m.tree].sort((a, b) => off(b) - off(a)) : m.tree, eye, (s) => {
    const ball = ballOf(s);
    if (ball.r !== Infinity && outside(pen, l, ball.at, (ball.r + (s.ghost ? 2 : 0)) * size)) return;
    // A speck, to a slow machine.
    if (ease < 1 && !s.ghost && ball.r * k < SPECK) return;
    const opacity = s.tag && show ? whole * show(s.tag) : whole;
    if (opacity <= 0.004) return;
    if (s.ghost) { s.more?.(brush(opacity)); return; }
    // Wheels and heads are never let go before the rest of it: what is measured here is what is on the screen.
    if (s.wheel) { if (s.wheel.r * k > 1.5 * ease) drawWheel(pen, v, w, eye, s.wheel, pose, opacity, k, ease); return; }
    if ((!s.more || s.more === WHOLE) && ball.r * k < 1.3 * ease) return;
    paint(brush(opacity), s.faces, pose.brake);
    s.more?.(brush(opacity));
  });
}

const ring = (r: number, n = 24): P2[] => steps(0, 360, n).slice(0, n).map((a) => [r * Math.cos(a * DEG), r * Math.sin(a * DEG)]);
/** A mud tyre's edge: blocks and gaps, for a radius of one. */
const TREAD: P2[] = Array.from({ length: 22 }, (_, i) => i).flatMap((i): P2[] => {
  const a = (i / 22) * 360;
  return [[a, 1], [a + 9.5, 1], [a + 10.5, 0.955], [a + 15.6, 0.955]].map(([b, r]): P2 => [r * Math.cos(b * DEG), r * Math.sin(b * DEG)]);
});
/** A closed shape on the screen, one string for its fill and for its line. */
export const around = (pts: P2[]): string => {
  for (let i = 0; i < pts.length; i++) { xs[i] = Math.round(pts[i][0] * 10); ys[i] = Math.round(pts[i][1] * 10); trip[i] = i; }
  return pts.length > 2 ? through(trip, pts.length, true, true) : '';
};

function drawWheel(pen: Pen, v: View, w: ReturnType<typeof placed>, eye: P3, wheel: Wheel, pose: Pose, opacity: number, k: number, ease: number) {
  const { hub, r, axis, side, kind } = wheel;
  const s = (wheel.steers ? (pose.steer ?? 0) : 0) * DEG;
  const [c, n] = [Math.cos(s), Math.sin(s)];
  const spin = wheel.turns ? -(pose.rolled ?? 0) / r : 0;
  const [cs, ss] = [Math.cos(spin), Math.sin(spin)];
  /** A point of the wheel: across it, up, and out from its middle. */
  const on = ([a0, u0]: P2, o: number): P3 => {
    const [a, u] = [a0 * cs - u0 * ss, a0 * ss + u0 * cs];
    return axis === 'x' ? [hub[0] + side * o, hub[1] + u, hub[2] + a] : [hub[0] + a * c - side * o * n, hub[1] + u, hub[2] + a * n + side * o * c];
  };
  const half = wheel.width / 2;
  const out: P3 = axis === 'x' ? [side, 0, 0] : [-side * n, 0, side * c];
  const sees = (eye[0] - hub[0]) * out[0] + (eye[1] - hub[1]) * out[1] + (eye[2] - hub[2]) * out[2];
  /** Its radius in pixels, and as many corners to a ring as that needs. */
  const wide = (r * k) / ease;
  const round = wide > 16 ? 24 : wide > 7 ? 16 : 10;
  const spot = (p: P3): P2 => { const [x, y] = v.flat(v.turn(p)); return [x, y]; };
  const rim0 = ring(r, Math.min(20, round));
  const flat = [...rim0.map((p) => on(p, half)), ...rim0.map((p) => on(p, -half))].map((p) => v.turn(w.pt(p)));
  if (flat.some((p) => p[2] > v.near)) return;
  const tyre = around(hull(flat.map((p): P2 => { const [x, y] = v.flat(p); return [x, y]; })));
  pen.path(tyre, 'glass-line', opacity);
  if (wide < 1.5) return;
  const loop = (q: number, o: number, m = round) => around(ring(q, m).map((p) => spot(w.pt(on(p, o)))));
  if ((kind === 'mud' || kind === 'lorry') && k > 16) {
    // The tread's blocks, across the tyre, on the part of it that faces you.
    let blocks = '';
    for (let i = 0; i < 22; i++) {
      const a = ((i / 22) * 360 + 4.7) * DEG;
      const p: P2 = [r * Math.cos(a), r * Math.sin(a)];
      const [m, q] = [on(p, 0), on([0, 0], 0)];
      if ((eye[0] - m[0]) * (m[0] - q[0]) + (eye[1] - m[1]) * (m[1] - q[1]) + (eye[2] - m[2]) * (m[2] - q[2]) > 0.02) blocks += trace(v, [on(p, -half * 0.92), on(p, half * 0.92)].map(w.pt));
    }
    pen.path(blocks, 'thin', opacity);
  }
  if (Math.abs(sees) < half || (kind !== 'mud' && sees < 0)) return;
  const o = (sees > 0 ? 1 : -1) * (half + 0.004);
  const at = (q: number, a: number): P3 => w.pt(on([q * Math.cos(a), q * Math.sin(a)], o));
  if (kind === 'rail') {
    // A steel disc with a rim to it, and three holes through it: you see it turn.
    pen.path(loop(r * 0.84, o), wide > 3 ? 'top-line' : 'top', opacity);
    if (k > 14) pen.path([0, 1, 2].map((i) => around(ring(r * 0.13, 8).map(([x, y]) => { const a = i * 120 * DEG; return spot(w.pt(on([r * 0.56 * Math.cos(a) + x, r * 0.56 * Math.sin(a) + y], o))); }))).join(''), 'glass-line', opacity);
    if (k > 9) pen.path(loop(r * 0.26, o, 10), 'detail', opacity);
    return;
  }
  if (kind === 'sport' || kind === 'race' || kind === 'five') {
    const rim = r * (kind === 'five' ? 0.74 : 0.8);
    pen.path(loop(rim, o), wide > 3 ? 'top-line' : 'top', opacity);
    // The dark between two spokes: from one angle to another at the rim, and as much of that at the hub.
    let gaps = '';
    const gap = (from: number, to: number, inner: number, n: number) => { gaps += around([...steps(from * DEG, to * DEG, n).map((t) => at(rim * 0.9, t)), at(rim * inner, lerp(from, to, 0.72) * DEG), at(rim * inner, lerp(from, to, 0.28) * DEG)].map(spot)); };
    if (k > 9) for (let i = 0; i < 5; i++) {
      const a = i * 72;
      if (kind === 'five') gap(a + 13, a + 59, 0.4, 4);
      else if (kind === 'race') { gap(a + 7, a + 29, 0.3, 2); gap(a + 43, a + 65, 0.3, 2); }
      else { gap(a + 17, a + 55, 0.3, 4); if (k > 24) gap(a - 6, a + 6, 0.42, 1); }
    }
    pen.path(gaps, k > 24 ? 'glass-line' : 'glass', opacity);
    pen.path((k > 12 ? loop(r * 0.97, o) : '') + (k > 9 ? loop(rim * 0.17, o, 10) : ''), 'detail', opacity);
    return;
  }
  if (kind !== 'mud') {
    const rim = r * (kind === 'lorry' ? 0.6 : 0.64);
    const [inner, outer] = [loop(rim, o), k > 12 ? loop(r * 0.97, o) : ''];
    pen.path(inner, wide > 3 ? 'top-line' : 'top', opacity);
    let spokes = outer;
    if (k > 9) {
      const count = kind === 'lorry' ? 8 : 5;
      let gaps = '';
      for (let i = 0; i < count; i++) {
        const [a, b] = [(i / count) * 2 * Math.PI, ((i + 0.62) / count) * 2 * Math.PI];
        gaps += around((kind === 'lorry' ? [at(rim * 0.6, a), at(rim * 0.84, a), at(rim * 0.84, b), at(rim * 0.6, b)] : [at(rim * 0.36, a), at(rim * 0.84, a), at(rim * 0.84, b), at(rim * 0.36, b)]).map(spot));
      }
      pen.path(gaps, 'glass', opacity);
      spokes += loop(rim * (kind === 'lorry' ? 0.42 : 0.26), o, 10);
    }
    pen.path(spokes, 'detail', opacity);
    return;
  }
  const rim = r * 0.566;
  const tread = around(TREAD.map(([x, y]) => spot(w.pt(on([x * r, y * r], o)))));
  pen.path(tread, 'glass-line', opacity);
  if (sees < 0) return;
  pen.path(loop(rim, o), 'top-line', opacity);
  // Dark between five spokes, one of them marked: you see it turn.
  let [gaps, bolts] = ['', ''];
  for (let i = 0; i < 5; i++) {
    const a = i * 72 * DEG;
    const arc = steps(a + 15 * DEG, a + 57 * DEG, 4).map((t) => at(rim * 0.86, t));
    gaps += around([...arc, at(r * 0.2, a + 48 * DEG), at(r * 0.2, a + 24 * DEG)].map(spot));
    if (k > 26) bolts += trace(v, [at(r * 0.1, a), at(r * 0.105, a)]);
  }
  pen.path(gaps, 'glass-line', opacity);
  pen.path(loop(r * 0.145, o, 12) + bolts, 'detail', opacity);
  if (k > 26) pen.path(loop(r * 0.8, o), 'thin', opacity);
}
