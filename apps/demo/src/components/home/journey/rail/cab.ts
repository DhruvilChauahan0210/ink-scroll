/**
 * Inside the express's driving cab, after those of its kind: as wide as the
 * train, with a desk that goes round you from wall to wall, three screens under
 * one long hood, and a windscreen that leans two and a half metres out over the
 * nose, to look down the line through. Nobody drives a car like this: it is a
 * place of work. All of it is in the train's own metres, on the head of the
 * rails; its skin is the first coach's own, from inside, and what was outside of
 * that is laid over it for as long as the roof is on.
 */

import { display, live, polar, readings, screenOf, sweep, type Sheet } from '../cars/cabin';
import { area, cutOut, draw, hole, outline, stroke, type Drawn } from '../cars/shell';
import type { Key } from '../film';
import { block, letter, over, paint, slab, steps, type Brush, type Face, type Model, type Solid } from '../solid';
import { clamp, DEG, face, hull, lens, lerp, part, poly, trace, type Ink, type P2, type P3 } from '../stage';
import { NOSE } from './seat';
import { FIRST } from './train';

/** Where the wall behind the seats is: from there on the roof comes off. The floor. And how far out the posts beside the windscreen meet the roof. */
const [WALL, FLOOR, POST] = [6.4, 1.18, 0.8];

/* ── Made with ─────────────────────────────────────────────────────────── */

const mix = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const flip = ([x, y, z]: P3): P3 => [x, y, -z];
/** Half of something from the middle to the right, and the other half before it: from the left to the right. */
const whole = (half: P3[]): P3[] => [...half.map(flip).reverse().slice(0, half[0][2] ? undefined : -1), ...half];
/** A curve through some places. */
const curve = (p: P2[], n = 4): P2[] => p.slice(1).flatMap((b, i): P2[] => {
  const [z, a, c] = [p[Math.max(0, i - 1)], p[i], p[Math.min(p.length - 1, i + 2)]];
  const f = (t: number, k: 0 | 1) => 0.5 * (2 * a[k] + (b[k] - z[k]) * t + (2 * z[k] - 5 * a[k] + 4 * b[k] - c[k]) * t * t + (3 * a[k] - z[k] - 3 * b[k] + c[k]) * t * t * t);
  return steps(i ? 1 / n : 0, 1, i ? n - 1 : n).map((t): P2 => [f(t, 0), f(t, 1)]);
});
/** A flat somewhere: a place on it, and which way is right and which way is up for whoever looks at it. */
type Flat = { o: P3; a: P3; u: P3 };
const outOf = ({ a, u }: Flat): P3 => [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
/** A place on it, or `h` over it. */
const put = (f: Flat, [s, t]: P2, h = 0): P3 => { const n = outOf(f); return [0, 1, 2].map((i) => f.o[i] + f.a[i] * s + f.u[i] * t + n[i] * h) as P3; };
const lay = (f: Flat, loop: P2[], h = 0): P3[] => loop.map((p) => put(f, p, h));
/** A box with round corners about the middle, or about a place. */
const pill = (w: number, h: number, r: number, [s, t]: P2 = [0, 0], n = 3): P2[] =>
  ([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]] as const).flatMap(([x, y, a]) => steps(a, a + 90, n).map((d): P2 => [s + x * (w / 2 - r) + r * Math.cos(d * DEG), t + y * (h / 2 - r) + r * Math.sin(d * DEG)]));
const ring = (r: number, [s, t]: P2 = [0, 0], n = 16): P2[] => steps(0, 360, n).slice(0, n).map((d) => [s + r * Math.cos(d * DEG), t + r * Math.sin(d * DEG)]);

/** What all of it is drawn with: shapes, lines, and things that have an outline and no corners. */
const hand = (all: Brush) => {
  const { pen, v, w, opacity } = all;
  // Its pixels to the metre are those at the desk: the middle of the coach is far behind that.
  const there = v.turn(w.pt([9.6, 2.1, 0]));
  const b = { ...all, k: (there[2] > v.near ? 1e3 : v.flat(there)[2]) * (all.ease ?? 1) };
  const world = (l: P3[]) => l.map(w.pt);
  const rim = (pts: P3[]) => { const q = pts.map((p) => v.turn(w.pt(p))); return q.some((p) => p[2] > v.near) ? '' : poly(hull(q.map((p): P2 => { const [x, y] = v.flat(p); return [x, y]; }))); };
  const fill = (ink: Ink, l: P3[][], share = 1) => pen.path(l.map((q) => face(v, world(q))).join(''), ink, opacity * share);
  const lines = (ink: Ink, l: P3[][], share = 1) => pen.path(l.map((q) => trace(v, world(q))).join(''), ink, opacity * share);
  const lump = (ink: Ink, l: P3[][]) => pen.path(l.map(rim).join(''), ink, opacity);
  /** Whether you are on the side of a flat that can be seen, or of what is so high over it. */
  const seen = (f: Flat, h: number) => { const [n, o] = [outOf(f), put(f, [0, 0], h)]; return over(b.eye, { n, d: n[0] * o[0] + n[1] * o[1] + n[2] * o[2] }) > 0; };
  return {
    b, fill, lines, lump,
    /** What would only be grey from far off: stitches, the bars of a grille. */
    fine: (l: () => P3[][]) => { const much = part(b.k, 130, 210); if (much > 0) lines('thin', l(), much); },
    /** Things that stand up out of a flat, from one height over it to another: their sides, and what is on top. Whether that is seen comes back. */
    stand: (f: Flat, loops: P2[][], h0: number, h1: number, sides: Ink, top?: Ink) => {
      lump(sides, loops.map((l) => [...lay(f, l, h0), ...lay(f, l, h1)]));
      const up = seen(f, h1);
      if (top && up) fill(top, loops.map((l) => lay(f, l, h1)));
      return up;
    },
    /** What is shown on a flat, as in the cars. */
    sheet: (f: Flat, h = 0.001): Sheet => ({
      k: b.k,
      lines: (list, ink = 'detail', close = false) => pen.path(list.map((l) => trace(v, world(lay(f, l, h)), close)).join(''), ink, opacity),
      fills: (list, ink) => pen.path(list.map((l) => face(v, world(lay(f, l, h)))).join(''), ink, opacity),
      // From so near, a metre further along it is another picture: letters are laid by what is right beside them.
      say: (text, at, size, ink = 'word', dim = 1) => letter({ ...b, k: b.k * 0.02 }, text, put(f, at, h), f.a.map((q) => q * 0.02) as P3, size / 0.02, ink, dim, f.u.map((q) => q * 0.02) as P3),
    }),
  };
};
type Hand = ReturnType<typeof hand>;

/* ── The first coach, and its front from inside ────────────────────────── */

const solidsOf = (t: Model['tree']): Solid[] => (Array.isArray(t) ? t : [...solidsOf(t.back), ...solidsOf(t.front)]);
/** What there is of a face on one side of a plane. */
const share = (f: Face, side: { n: P3; d: number }): Face[] => {
  const off = (p: P3) => over(p, side);
  const cross = (p: P3, q: P3) => mix(p, q, off(p) / (off(p) - off(q)));
  const shape = (l: P3[]) => l.flatMap((p, i) => { const q = l[(i + 1) % l.length]; return [...(off(p) >= 0 ? [p] : []), ...(off(p) * off(q) < 0 ? [cross(p, q)] : [])]; });
  const runs = (l: P3[]) => (l.every((p) => off(p) >= 0) ? [l] : l.slice(1).flatMap((q, i): P3[][] => { const p = l[i]; return off(p) <= 0 && off(q) <= 0 ? [] : [off(p) * off(q) >= 0 ? [p, q] : off(p) > 0 ? [p, cross(p, q)] : [cross(p, q), q]]; }));
  const pts = shape(f.pts);
  return pts.length < 3 ? [] : [{
    ...f, pts,
    strokes: f.strokes.flatMap((t) => runs(t.pts).map((p) => ({ ...t, pts: p, long: undefined }))),
    fills: f.fills.map((t) => ({ ...t, pts: shape(t.pts), long: undefined })).filter((t) => t.pts.length > 2),
  }];
};

/** What is cut out of it to look through: the window in the door, the windscreen with a post on each side of it, the glass that goes round the corner, and what is beside the desk. */
const PANES: Drawn[] = [
  hole('side', [[7.6, 1.98], [7.74, 1.98], [7.84, 2.08], [7.84, 2.66], [7.74, 2.76], [7.6, 2.76], [7.5, 2.66], [7.5, 2.08]]),
  hole('front', [[-0.88, 1.91], [0, 1.87], [0.88, 1.91], [0.9, 1.96], [0.72, 3.2], [0.6, 3.31], [0, 3.35], [-0.6, 3.31], [-0.72, 3.2], [-0.9, 1.96]], { one: true }),
  hole('front', [[0.99, 1.95], [1.1, 1.97], [1.28, 1.97], [1.5, 2.6], [1.24, 3.06], [1.0, 3.13], [0.82, 3.15]]),
  hole('side', [[8.46, 2.14], [8.56, 2.06], [9.57, 2.04], [9.57, 3.12], [9.4, 3.15], [8.66, 3.18], [8.46, 3.07]]),
  hole('side', [[9.67, 2.04], [10.7, 2.0], [11.5, 1.95], [11.9, 1.94], [11.3, 2.42], [10.9, 2.72], [10.07, 3.06], [9.67, 3.1]]),
];
/** On the inside of its walls: the door with its handle, and panels up to the windows. */
const LINING: Drawn[] = [
  area('side', [[WALL, FLOOR], [9.6, FLOOR], [9.6, 1.9], [WALL, 1.9]], 'side'),
  stroke('side', [[WALL, 1.84], [9.6, 1.84]], { ink: 'thin' }),
  area('side', [[7.36, 1.2], [7.98, 1.2], [8.06, 1.28], [8.06, 2.94], [7.98, 3.02], [7.36, 3.02], [7.28, 2.94], [7.28, 1.28]], 'top'),
  outline('side', [[7.42, 1.9], [7.92, 1.9], [7.92, 2.84], [7.42, 2.84]], { ink: 'thin' }),
  area('side', [[7.42, 1.52], [7.62, 1.52], [7.62, 1.58], [7.42, 1.58]], 'lit'),
  ...[6.72, 7.04].map((x) => stroke('side', [[x, 1.24], [x, 1.84]], { ink: 'thin' })),
];

/** Whether a place is on a line. */
const on = (p: P3, [a, b]: P3[]) => {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [u, v, w] = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = (u * x + v * y + w * z) / (x * x + y * y + z * z);
  return t > -1e-3 && t < 1 + 1e-3 && (u - x * t) ** 2 + (v - y * t) ** 2 + (w - z * t) ** 2 < 1.6e-5;
};
/** A roof, from inside; what is over the windscreen is not. */
const isRoof = ({ n }: { n: P3 }) => n[1] < -0.6 && n[0] > -0.35;
/** The lines round a side of the skin, from inside: where the next one begins, for as long as only one of the two is seen; where the roof begins, and where all of it was cut, always. */
const rimsOf = (f: Face, rims: Face['strokes']): Face['strokes'] => f.pts.flatMap((a, i): Face['strokes'] => {
  const b = f.pts[(i + 1) % f.pts.length];
  if (Math.max(Math.abs(a[0] - WALL), Math.abs(b[0] - WALL)) < 1e-3) return [{ pts: [a, b], ink: 'line' }];
  const unlike = ({ n }: { n: P3 }) => n[0] * f.n[0] + n[1] * f.n[1] + n[2] * f.n[2];
  const next = rims.filter((t) => on(a, t.pts) && on(b, t.pts)).map((t) => ({ n: t.edge!.n.map((q) => -q) as P3, d: -t.edge!.d })).sort((p, q) => unlike(p) - unlike(q))[0];
  return next ? [{ pts: [a, b], ink: 'line', edge: isRoof(next) === isRoof(f) ? next : undefined }] : [];
});

type Skin = { closed: Face[]; rear: Solid[]; walls: Face[]; roof: Face[]; /** How far forward the skin is at [z, y] (0), or how far out at [x, y] (2). */ at: (axis: 0 | 2, p: P2) => number };
let skin: Skin | null = null;
const skins = (): Skin => {
  if (skin) return skin;
  // Not what is under its floor: that cannot be seen from up here.
  const list = solidsOf(FIRST.tree).filter((s) => !s.wheel && s.faces.length && Math.max(...s.faces.flatMap((f) => f.pts.map((p) => p[1]))) > FLOOR);
  const end = (f: Face) => Math.abs(f.n[0]) > 0.999;
  const closed = list.flatMap((s) => s.faces.filter((f) => !end(f)).flatMap((f) => share(f, { n: [1, 0, 0], d: WALL })));
  // Behind that: the body in one piece again, that ends in a wall with a door in it; and what stands on it.
  const own = (s: Solid) => s.faces.every((f) => f.pts.every(([x, y]) => x > -12.005 && y < 3.842));
  const back = (l: Solid[]) => l.map((s): Solid => ({ ...s, faces: s.faces.flatMap((f) => share(f, { n: [-1, 0, 0], d: -WALL })) })).filter((s) => s.faces.length);
  const body = back(list.filter(own)).flatMap((s) => s.faces);
  const cap = list.flatMap((s) => s.faces).find((f) => end(f) && f.n[0] > 0 && f.d > WALL && f.d < 7.3)!;
  const wall = draw([{ faces: [{ ...cap, d: WALL, pts: cap.pts.map(([, y, z]): P3 => [WALL, y, z]), strokes: [], fills: [] }] }], [
    area('front', [[-0.42, FLOOR], [0.42, FLOOR], [0.42, 3.1], [-0.42, 3.1]], 'side', { one: true }),
    hole('front', [[-0.2, 2.0], [0.2, 2.0], [0.2, 2.8], [-0.2, 2.8]], { one: true }),
    stroke('front', [[-0.32, 1.95], [-0.32, 2.3]], { one: true }),
  ])[0].faces;
  // Where it was cut there is a line, as soon as the roof before that goes.
  const cuts = body.map((f) => ({ f, l: f.pts.filter((p) => Math.abs(p[0] - WALL) < 1e-3) })).filter(({ l }) => l.length === 2);
  const rear: Solid[] = [
    { faces: [...body, ...wall], more: (b) => { const gone = 1 - lidAt(b.eye[0]); if (gone > 0) hand(b).lines('detail', cuts.filter(({ f }) => over(b.eye, f) > 0).map(({ l }) => l), gone); } },
    ...back(list.filter((s) => !own(s))),
  ];
  // The frame over the windscreen ends at its posts: what goes on from there to the sides is roof.
  const outside = closed.map((f): Face => ({ ...f, strokes: [], fills: [] })).flatMap((f) => (f.pts.every((p) => p[0] > 9.89 && p[1] > 2.3)
    ? [...[-1, 1].flatMap((s) => share(f, { n: [0, 0, s], d: POST })), ...share(f, { n: [0, 0, 1], d: -POST }).flatMap((g) => share(g, { n: [0, 0, -1], d: -POST }))]
    : [f]));
  const rims = closed.flatMap((f) => f.strokes.filter((t) => t.edge && t.pts.length === 2));
  // From inside, but for what is under the floor and behind the desk.
  const hidden = (f: Face) => f.pts.every((p) => p[1] < FLOOR + 0.01) || f.pts.every((p) => p[0] > 9.7 && p[1] < 1.98);
  const inner = cutOut([{ faces: outside }], PANES).flatMap((s) => s.faces).filter((f) => over([9, 2.2, 0], f) > 0 && !hidden(f)).map((f): Face => ({ ...f, tone: isRoof(f) ? 'side' : 'end', strokes: [...f.strokes, ...rimsOf(f, rims)] }));
  const above = (f: Face) => isRoof(f) || f.pts.every((p) => p[0] > 9.89 && p[1] > 3 && Math.abs(p[2]) > POST - 0.001);
  const [walls, roof] = [inner.filter((f) => !above(f)), inner.filter(above)];
  draw([{ faces: walls }], LINING);
  const known = new Map<string, number>();
  const at: Skin['at'] = (axis, [p, y]) => {
    const key = `${axis} ${p} ${y}`;
    const before = known.get(key);
    if (before != null) return before;
    const other = axis ? 0 : 2;
    let best: number | null = null;
    for (const f of outside) {
      if (f.n[axis] < 0.02) continue;
      const l = f.pts.map((q): P2 => [q[other], q[1]]);
      const turn = l.map((a, i) => { const b = l[(i + 1) % l.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (p - a[0]); });
      if (turn.every((t) => t >= -1e-6) || turn.every((t) => t <= 1e-6)) best = Math.max(best ?? -Infinity, (f.d - f.n[1] * y - f.n[other] * p) / f.n[axis]);
    }
    known.set(key, (best ??= axis ? 1.5 : 10));
    return best;
  };
  return (skin = { closed, rear, walls, roof, at });
};

/* ── The desk ──────────────────────────────────────────────────────────── */

/** How high its edge is before you, and its top where the screens stand. */
const [EDGE, TOP] = [1.9, 1.985];
/** The edge you sit at, from the middle to the end of the wing at your side: [x, z]. */
const RIM: P2[] = curve([[9.41, 0], [9.41, 0.18], [9.385, 0.36], [9.307, 0.585], [9.16, 0.77], [8.93, 0.95], [8.66, 1.08], [8.48, 1.15], [8.4, 1.24], [8.38, 1.36], [8.38, 1.6]], 3);
/** So much further towards you all along it. */
const nearer = (by: number): P2[] => RIM.map(([x, z], i) => {
  const [a, b] = [RIM[Math.max(0, i - 1)], RIM[Math.min(RIM.length - 1, i + 1)]];
  const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return i ? [x - ((b[1] - a[1]) / m) * by, z + ((b[0] - a[0]) / m) * by] : [x - by, 0];
});
const level = (l: P2[], y: number): P3[] => l.map(([x, z]) => [x, y, z]);
/** The seam of its padding, stitch by stitch. */
const STITCHES = whole(level(nearer(0.05), EDGE - 0.008)).flatMap((p, i, all): P3[][] => {
  if (!i) return [];
  const q = all[i - 1];
  const m = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[2] - q[2]) / 0.024));
  return steps(0, 1, m).slice(0, m).map((t) => [mix(q, p, t), mix(q, p, t + 0.55 / m)]);
});
/** Its top slopes up to the screens. A place on that: across, and so far up it from the edge. */
const SLOPE: P3 = [0.9685, 0.249, 0];
const across: P3 = [0, 0, 1];
const edgeAt = (z: number) => { const q = Math.abs(z); const i = Math.max(1, RIM.findIndex((p) => p[1] >= q)); const [a, b] = [RIM[i - 1], RIM[i]]; return lerp(a[0], b[0], clamp((q - a[1]) / (b[1] - a[1]))); };
const deskAt = (z: number): Flat => ({ o: [edgeAt(z), EDGE, z], a: across, u: SLOPE });

/** The large screen: the window's own shape, right before you. */
const FACE = 9.72;
const mainOf = (shape: number) => { const high = Math.min(0.36, 0.62 / shape); return { at: [FACE, TOP + 0.034 + high / 2, 0] as P3, wide: high * shape, high }; };
/** The wall the screens are in, corner by corner from the middle to the right: where it stands, how high it is. */
const wallOf = (shape: number): { p: P2; y: number }[] => {
  const { at, wide, high } = mainOf(shape);
  const a = Math.max(0.2, wide / 2 + 0.044);
  const t = at[1] + high / 2 + 0.036;
  return [{ p: [9.74, 0], y: t + 0.014 }, { p: [9.74, a], y: t }, { p: [9.59, a + 0.413], y: Math.min(t, 2.3) }, { p: [9.362, a + 0.666], y: 2.19 }, { p: [8.6, 1.58], y: 2.07 }];
};
/** One side of it, to put things on: the middle of it is 0, 0. */
const sideOf = (w: { p: P2; y: number }[], i: number, s: 1 | -1, y: number): Flat & { long: number } => {
  const [a, b] = [w[i].p, w[i + 1].p];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { o: [(a[0] + b[0]) / 2, y, (s * (a[1] + b[1])) / 2], a: [(s * (b[0] - a[0])) / long, 0, (b[1] - a[1]) / long], u: [0, 1, 0], long };
};

/** The cars' own screen, as large as this one. */
const onto = (b: Brush, from: P3, to: P3, f: number): Brush => {
  const pt = (p: P3) => b.w.pt([0, 1, 2].map((i) => to[i] + (p[i] - from[i]) * f) as P3);
  const dir = (p: P3) => b.w.dir(p).map((q) => q * f) as P3;
  return { ...b, w: { ...b.w, pt, dir }, l: lens(b.v, pt), eye: [0, 1, 2].map((i) => from[i] + (b.eye[i] - to[i]) / f) as P3, k: b.k * f };
};

/** On the left: how fast it goes, on a disc with the figure in it, and how much of its power that takes. */
const speed = (s: Sheet, wide: number, high: number) => {
  const { pace, speed: says } = readings();
  const [z, y, r] = [0.036, -0.004, high * 0.45];
  const a = (t: number) => 226 - 272 * t;
  s.lines([sweep(z, y, r, a(0), a(1), 32)]);
  s.lines(steps(0, 1, 24).filter((_, i) => i % 4).map((t) => [polar(z, y, r * 0.9, a(t)), polar(z, y, r * 0.97, a(t))]), 'thin');
  s.lines(steps(0, 1, 6).map((t) => [polar(z, y, r * 0.8, a(t)), polar(z, y, r * 0.97, a(t))]));
  if (pace > 0.004) s.lines([sweep(z, y, r, a(0), a(pace), 24)], 'red');
  if (s.k > 420) steps(0, 1, 6).forEach((t, i) => { const [c, d] = polar(z, y, r * 0.64, a(t)); s.say(String(i * 40), [c, d - 0.0032], 0.0092, 'mono'); });
  s.fills([[polar(z, y, r * 0.2, a(pace) - 90), polar(z, y, r * 0.86, a(pace)), polar(z, y, r * 0.2, a(pace) + 90)]], 'lit');
  s.fills([ring(r * 0.36, [z, y], 20)], 'side-line');
  s.say(says, [z, y - 0.0075], r * 0.28);
  s.say('km/h', [z, y - r * 0.72], 0.011, 'mono');
  // What it gives, up from the middle, or what it brakes with, down from it.
  const [x0, x1, h] = [-wide / 2 + 0.022, -wide / 2 + 0.042, high * 0.4];
  s.lines([[[x0, -h], [x1, -h], [x1, h], [x0, h], [x0, -h]]]);
  s.lines(steps(-h, h, 8).map((d) => [[x1 + 0.005, d], [x1 + 0.012, d]] as P2[]), 'thin');
  s.fills([[[x0, 0], [x1, 0], [x1, h * lerp(0.2, 0.92, pace)], [x0, h * lerp(0.2, 0.92, pace)]]], 'lit');
};
/** On the right: the line ahead, from where you are up to the next stop, with the signals that are still to come. */
const ahead = (s: Sheet, wide: number, high: number) => {
  const [z, h, y0] = [0.004, high * 0.82, -high * 0.41];
  const leg = clamp(live.leg);
  const y = (d: number) => y0 + h * d;
  const [x0, x1] = [-wide / 2 + 0.03, wide / 2 - 0.018];
  /** A line on it, beside the track and so far along it, as much as there is on the screen; the same again after every stop. */
  const track = (l: P2[]) => [0, 1, 2].flatMap((k) => l.slice(1).flatMap((q, i): P2[][] => {
    const p = l[i];
    const [a, c] = [p[1] + k - leg, q[1] + k - leg];
    const [t, u] = c > a ? [clamp(-a / (c - a)), clamp((1.05 - a) / (c - a))] : a > 0 && a < 1.05 ? [0, 1] : [0, 0];
    return u > t ? [[t, u].map((m): P2 => [z + lerp(p[0], q[0], m), y(lerp(a, c, m))])] : [];
  }));
  // How far that is, and how far it still is.
  s.lines([0, 0.25, 0.5, 0.75, 1].map((d) => [[x0 + 0.03, y(d)], [x1, y(d)]] as P2[]), 'thin');
  if (s.k > 420) ['0', '500', '1000', '1500', '2000'].forEach((t, i) => s.say(t, [x0 + 0.004, y(i / 4) - 0.0032], 0.0092, 'mono'));
  const [L, R] = [-0.036, 0.036];
  s.lines([
    [[z, y(0)], [z, y(1.05)]], ...track([[0, 0.3], [R, 0.36], [R, 0.5], [0, 0.56]]),
    ...track([[0, 0.84], [R, 0.9], [R, 1.1], [0, 1.16]]), ...track([[0, 0.88], [L, 0.94], [L, 1.06], [0, 1.12]]), ...track([[L, 1.0], [L * 2, 1.06], [L * 2, 1.16]]),
  ]);
  s.lines([[[z, y(0)], [z, y(Math.max(0.02, 1 - leg))]]], 'red');
  // Where people get on; and signals, a lamp lit in each.
  const there = (d: number) => [0, 1, 2].map((k) => d + k - leg).filter((q) => q > 0.03 && q < 1.02);
  s.fills(there(1).map((d) => pill(0.016, 0.03, 0.003, [z + 0.018, y(d)])), 'lit-line');
  const posts = ([[0.2, -1], [0.62, 1], [0.76, -1]] as const).flatMap(([d, q]) => there(d).map((t): P2 => [z + q * 0.024, y(t)]));
  s.lines(posts.map(([x, t]) => [[x, t], [z, t]]));
  s.fills(posts.map((p) => pill(0.012, 0.025, 0.006, p)), 'end-line');
  s.fills(posts.map(([x, t]) => ring(0.0034, [x, t + 0.0055], 8)), 'lit');
  s.fills([[[z - 0.011, y(0) - 0.006], [z, y(0) + 0.016], [z + 0.011, y(0) - 0.006]]], 'red-fill');
  s.say(live.far, [x1 - 0.03, y(1) - 0.018], 0.017, 'word-red');
};
/** A small round dial with a bright rim; it has one needle or two. */
const gauge = (h: Hand, f: Flat, r: number, turns: number[]) => {
  h.stand(f, [ring(r, [0, 0], 22)], 0, 0.016, 'end-line', 'lit-line');
  const s = h.sheet(f, 0.0165);
  s.fills([ring(r * 0.84, [0, 0], 22)], 'glass');
  s.lines(steps(-40, 220, 10).map((a, i) => [polar(0, 0, r * (i % 5 ? 0.66 : 0.58), a), polar(0, 0, r * 0.75, a)]));
  turns.forEach((t, i) => s.lines([[polar(0, 0, r * 0.16, 40 - 260 * t), polar(0, 0, r * 0.62, 220 - 260 * t)]], i ? 'line' : 'red'));
  s.fills([ring(r * 0.11, [0, 0], 8)], 'lit');
};
/** A lever through a slot in the desk, so many degrees forward from where it stands straight up; `ball`, with a knob on it and not a bar. */
const lever = (h: Hand, f: Flat, turn: number, ball = false) => {
  h.stand(f, [pill(0.1, 0.19, 0.022)], 0, 0.008, 'end-line', 'glass-line');
  const s = h.sheet(f, 0.0085);
  s.lines([[[0, -0.07], [0, 0.07]]], 'line');
  s.lines(steps(-0.066, 0.066, 7).map((t) => [[0.022, t], [Math.abs(t) > 0.06 ? 0.04 : 0.033, t]] as P2[]), 'thin');
  const [sn, cs] = [Math.sin(turn * DEG), Math.cos(turn * DEG)];
  /** Across it, along it from where it turns, and before that. */
  const at = (z: number, l: number, d: number): P3 => put(f, [z, l * sn + d * cs], l * cs - d * sn - 0.03);
  const L = 0.112;
  h.lump('end-line', [ring(0.028).map(([a, c]) => put(f, [a, 0.03 * sn + c], 0.012)).concat(ring(0.018).map(([a, c]) => at(a, 0.064, c)))]);
  h.lump('lit-line', [[0.05, L].flatMap((l) => ring(0.008, [0, 0], 8).map(([a, c]) => at(a, l, c)))]);
  if (ball) { h.lump('lit-line', [[-0.019, -0.012, 0, 0.012, 0.019].flatMap((d) => ring(Math.sqrt(0.027 ** 2 - (d * 1.2) ** 2), [0, 0], 12).map(([a, c]) => at(a, L + 0.012 + d * 1.1, c)))]); return; }
  h.lump('lit-line', [[-0.058, 0.058].flatMap((z) => ring(0.0155, [0, 0], 12).map(([a, c]) => at(z, L + a, c))).concat([-0.064, 0.064].flatMap((z) => ring(0.01, [0, 0], 8).map(([a, c]) => at(z, L + a, c))))]);
  h.lines('detail', [-0.043, 0.043].map((z) => ring(0.0158, [0, 0], 12).slice(1, 8).map(([a, c]) => at(z, L + a, c))));
};
/** To talk to whoever sets the line: a handset in its cradle, on a cord. */
const phone = (h: Hand, f: Flat) => {
  h.stand(f, [pill(0.085, 0.25, 0.026)], 0, 0.02, 'end-line', 'glass-line');
  const cord = steps(0, 1, 60).map((t): P3 => { const a = t * 2 * Math.PI * 11; return put(f, [-0.075 - 0.028 * Math.sin(t * Math.PI) + 0.011 * Math.cos(a), lerp(-0.1, 0.13, t) + 0.011 * Math.sin(a)], 0.012); });
  h.lines('detail', [cord]);
  h.lump('side-line', [[...lay(f, pill(0.034, 0.2, 0.015), 0.045), ...lay(f, pill(0.03, 0.19, 0.014), 0.062)]]);
  h.stand(f, [pill(0.06, 0.062, 0.022, [0, 0.082]), pill(0.06, 0.062, 0.022, [0, -0.082])], 0.022, 0.066, 'side-line', 'top-line');
  h.sheet(f, 0.067).lines([[[-0.012, 0.082], [0.012, 0.082]], [[-0.012, 0.09], [0.012, 0.09]], [[-0.012, 0.074], [0.012, 0.074]]], 'thin');
};

/** All of it, from the glass to the edge you lean on. */
const desk = (h: Hand, shape: number) => {
  const { pace } = readings();
  const w = wallOf(shape);
  const main = mainOf(shape);
  const n = w.length;
  /** Towards you from its corners, and up. */
  const off = (by: number, y: (i: number) => number): P3[] => w.map(({ p }, i) => {
    const [a, b] = [w[Math.max(0, i - 1)].p, w[Math.min(n - 1, i + 1)].p];
    const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return i ? [p[0] - ((b[1] - a[1]) / m) * by, y(i), p[1] + ((b[0] - a[0]) / m) * by] : [p[0] - by, y(i), 0];
  });
  /** Through them all, with no corner in it. */
  const smooth = (l: P3[]): P3[] => {
    const all = [flip(l[1]), ...l];
    const [x, y] = [0, 1].map((k) => curve(all.map((p): P2 => [p[2], p[k]]), 5).slice(5));
    return x.map((p, i) => [p[1], y[i][1], Math.min(p[0], 1.585)]);
  };
  const [lip, back] = [smooth(off(0.055, (i) => w[i].y + 0.012)), smooth(off(-0.3, (i) => (i === n - 1 ? 2.075 : w[i].y - 0.03)))];
  // Under it, where your knees go: a panel all along it, two dark places, and a rest for the feet in each.
  const [knee, foot] = [level(nearer(-0.04), 1.82), level(nearer(-0.07), FLOOR)];
  h.fill('end', [[...whole(knee), ...whole(foot).reverse()]]);
  h.lines('detail', [whole(foot)]);
  const [from0, to0] = [RIM.findIndex((p) => p[1] > 0.2), RIM.findIndex((p) => p[1] > 1.0)];
  for (const s of [-1, 1]) {
    h.fill('glass-line', [[...knee.slice(from0, to0), ...foot.slice(from0, to0).map(([x, y, z]): P3 => [x, y + 0.04, z]).reverse()].map(([x, y, z]): P3 => [x, y, z * s])]);
    const rest: Flat = { o: [9.36, 1.29, 0.63 * s], a: across, u: [0.86, 0.51, 0] };
    h.stand(rest, [pill(0.44, 0.24, 0.03)], -0.02, 0, 'end-line', 'side-line');
    h.lines('thin', steps(-0.17, 0.17, 6).map((z) => [put(rest, [z, -0.09], 0.001), put(rest, [z, 0.09], 0.001)]));
  }
  // The wall of the screens.
  const foots = w.map(({ p }, i): P3 => [p[0], i === n - 1 ? 1.93 : TOP - 0.004, p[1]]);
  const tops = w.map(({ p, y }): P3 => [p[0], y, p[1]]);
  h.fill('end', [[...whole(foots), ...whole(tops).reverse()]]);
  h.lines('thin', [1, 2, 3].flatMap((i) => [[foots[i], tops[i]], [flip(foots[i]), flip(tops[i])]]));
  // The hood over all of it, that runs out into the sills.
  h.fill('side', [[...whole(lip), ...whole(back).reverse()]]);
  h.lines('detail', [whole(back)]);
  h.lines('thin', [whole(lip.map((p, i) => mix(p, back[i], 0.16)))]);
  const y = main.at[1];
  for (const s of [-1, 1] as const) {
    const left = s < 0;
    const f = sideOf(w, 1, s, Math.min(y, 2.146) + 0.004);
    const [wide, high] = [0.352, 0.226];
    h.stand(f, [pill(wide + 0.028, high + 0.028, 0.018)], 0, 0.02, 'end-line', 'lit-line');
    const sheet = h.sheet(f, 0.021);
    sheet.fills([pill(wide, high, 0.008)], 'glass');
    (left ? speed : ahead)(sheet, wide, high);
    const g = sideOf(w, 2, s, 2.085);
    gauge(h, { ...g, o: put(g, [-0.074, 0]) }, 0.056, left ? [0.5 + 0.02 * Math.sin(live.t * 1.3)] : [0.72, 0.58]);
    gauge(h, { ...g, o: put(g, [0.074, 0]) }, 0.056, left ? [0.3 + 0.5 * pace] : [0.66]);
    // Air for the glass.
    const e = sideOf(w, 3, s, 2.02);
    h.sheet(e).fills([pill(0.4, 0.052, 0.02, [s * 0.02, 0.008])], 'glass-line');
    h.fine(() => steps(-0.17, 0.17, 10).map((d) => [put(e, [s * 0.02 + d, -0.014], 0.002), put(e, [s * 0.02 + d, 0.03], 0.002)]));
  }
  // The large screen, and keys down both sides of a narrow one.
  const from = screenOf(shape);
  const big = main.wide / from.wide;
  if (main.wide < 0.36) {
    const f: Flat = { o: [9.74, y, 0], a: across, u: [0, 1, 0] };
    h.stand(f, [-1, 1].flatMap((s) => steps(-0.12, 0.12, 5).map((t) => pill(0.036, 0.032, 0.007, [s * (main.wide / 2 + 0.058), t]))), 0, 0.008, 'end-line', 'top-line');
  }
  h.stand({ o: [9.74, y, 0], a: across, u: [0, 1, 0] }, [pill(main.wide + 0.066, main.high + 0.062, 0.022)], 0, 0.012, 'end-line', 'lit-line');
  const b = onto(h.b, from.at, main.at, big);
  for (const s of display(shape, from.at[0] + 0.008 / big)) s.more?.(b);
  // With round corners, as everything here has.
  const [x1, y1, r] = [main.wide / 2 + 0.012 * big, main.high / 2 + 0.012 * big, 0.026];
  const front: Flat = { o: [FACE - 0.001, y, 0], a: across, u: [0, 1, 0] };
  h.fill('lit', ([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]] as const).map(([s, t, a]) => lay(front, [[s * (x1 + 0.002), t * (y1 + 0.002)], ...steps(a, a + 90, 4).map((d): P2 => [s * (x1 - r) + r * Math.cos(d * DEG), t * (y1 - r) + r * Math.sin(d * DEG)])])));
  h.lines('detail', [lay(front, [...pill(2 * x1, 2 * y1, r, [0, 0], 4), [x1, y1 - r]])]);
  // The hood's lip, over all of them.
  const under = lip.map(([x, q, z]): P3 => [x, q - 0.02, z]);
  h.fill('lit', [[...whole(lip), ...whole(under).reverse()]]);
  h.lines('detail', [whole(lip), whole(under)]);

  // The top: from the edge up to the screens.
  const rim = level(RIM, EDGE);
  h.fill('top', [[...whole(rim), ...whole(foots).reverse()]]);
  h.lines('detail', [whole(foots), ...[1, -1].map((s) => [rim[rim.length - 1], foots[n - 1], tops[n - 1]].map(([x, q, z]): P3 => [x, q, z * s]))]);
  const mid = deskAt(0);
  // Two rows of keys, some of them lit, and a card with the day's stops under a clip.
  const row = (t: number, only?: number[]) => steps(-0.232, 0.232, 8).filter((_, i) => !only || only.includes(i)).map((z) => pill(0.042, 0.03, 0.007, [z, t]));
  h.stand(mid, [...row(0.285), ...row(0.243)], 0, 0.007, 'end-line', 'side-line');
  h.stand(mid, [...row(0.285, [2]), ...row(0.243, [5, 6])], 0, 0.0075, 'end-line', 'lit-line');
  h.stand(mid, [pill(0.3, 0.17, 0.014, [0, 0.118])], 0, 0.006, 'end-line', 'page');
  const card = h.sheet(mid, 0.0065);
  card.lines([pill(0.3, 0.17, 0.014, [0, 0.118])], 'detail', true);
  card.lines(steps(0.06, 0.16, 5).map((t, i) => [[-0.12, t], [[0.02, 0.05, -0.01, 0.06, 0.03, 0.045][i], t]] as P2[]), 'thin');
  card.lines(steps(0.06, 0.16, 5).map((t) => [[0.085, t], [0.12, t]] as P2[]), 'thin');
  h.stand(mid, [pill(0.09, 0.022, 0.008, [0, 0.196])], 0.006, 0.014, 'end-line', 'lit-line');
  // What it is driven with: power on the left, the brake on the right.
  const at = (z: number, t: number): Flat => { const f = deskAt(z); return { ...f, o: put(f, [0, t]) }; };
  lever(h, at(-0.45, 0.14), lerp(-26, 34, pace));
  lever(h, at(0.45, 0.14), lerp(28, -20, pace), true);
  // Which way it goes; and the one thing in here that is red.
  const [way, stop] = [at(-0.69, 0.115), at(0.69, 0.115)];
  h.stand(way, [ring(0.032)], 0, 0.02, 'end-line', 'lit-line');
  h.sheet(way, 0.021).lines([[[0, -0.004], [0, 0.026]]], 'line');
  h.stand(stop, [pill(0.096, 0.096, 0.02)], 0, 0.008, 'end-line', 'lit-line');
  h.lump('end-line', [[...lay(stop, ring(0.02), 0.008), ...lay(stop, ring(0.02), 0.03)]]);
  h.lump('red-fill', [[...lay(stop, ring(0.034), 0.03), ...lay(stop, ring(0.036), 0.038), ...lay(stop, ring(0.03), 0.052)]]);
  h.lines('detail', [[...lay(stop, ring(0.03), 0.052), put(stop, [0.03, 0], 0.052)]]);
  for (const s of [-1, 1]) h.stand(at(0.82 * s, 0.3), steps(-0.052, 0.052, 2).map((z) => pill(0.038, 0.03, 0.007, [z, 0])), 0, 0.007, 'end-line', 'side-line');
  phone(h, { o: [8.72, EDGE + 0.012, 1.27], a: [0.26, 0, 0.966], u: [0.966, 0, -0.26] });
  // Tea, on the other side.
  const cup: Flat = { o: [8.78, EDGE + 0.01, -1.22], a: across, u: [1, 0, 0] };
  h.stand(cup, [ring(0.055)], 0, 0.006, 'end-line', 'side-line');
  h.lump('lit-line', [[...lay(cup, ring(0.028), 0.006), ...lay(cup, ring(0.037), 0.09)]]);
  h.fill('glass-line', [lay(cup, ring(0.033), 0.088)]);
  // And the edge: padded, sewn along the middle.
  const [low, end] = [level(nearer(0.066), EDGE - 0.05), level(nearer(0.04), EDGE - 0.085)];
  h.fill('end', [[...whole(low), ...whole(end).reverse()]]);
  h.fill('side', [[...whole(rim), ...whole(low).reverse()]]);
  h.lines('detail', [whole(rim), whole(end), whole(low)]);
  h.fine(() => STITCHES);
};

/* ── What else there is ────────────────────────────────────────────────── */

/** Two long wipers, outside, at rest along the foot of the glass. */
const wipers = (h: Hand, at: Skin['at']) => {
  const p = (z: number, y: number, s: number): P3 => [at(0, [z * s, y]) + 0.03, y + 0.02, z * s];
  const go = (a: P2, c: P2, s: number) => steps(0, 1, 6).map((t) => p(lerp(a[0], c[0], t), lerp(a[1], c[1], t), s));
  for (const s of [-1, 1]) {
    h.lines('detail', [go([0.13, 1.9], [0.5, 2.13], s)]);
    h.fill('glass-line', [[...go([0.09, 2.03], [0.86, 2.25], s), ...go([0.09, 2.055], [0.86, 2.275], s).reverse()]]);
  }
};
/** Against the sun: a blind for each of the two, one of them further down. */
const blinds = (h: Hand, at: Skin['at']) => {
  for (const [z0, z1, drop] of [[-0.74, -0.025, 0.3], [0.025, 0.74, 0.17]]) {
    const row = (d: number) => [z0, z1].map((z): P3 => [at(0, [0.3, 3.3 - d]) - 0.09, 3.28 - d, z]);
    h.fill('side-line', [[...row(0), ...row(drop).reverse()]]);
    h.lines('thin', steps(0, drop, Math.round(drop / 0.05)).slice(1, -1).map(row));
    h.lump('lit-line', [row(drop).flatMap(([x, y, z]) => ring(0.016, [0, 0], 8).map(([a, c]): P3 => [x + a, y + c, z]))]);
  }
};
/** It gets hot in here: a fan in its cage, on the hood. */
const fan = (h: Hand) => {
  const f: Flat = { o: [9.98, 2.5, -1.04], a: [0.545, 0, 0.838], u: [0, 1, 0] };
  h.lump('end-line', [[...ring(0.055).map(([a, c]): P3 => [f.o[0] + 0.05 + a, 2.12, f.o[2] - 0.03 + c]), ...ring(0.04).map(([a, c]): P3 => [f.o[0] + 0.05 + a, 2.16, f.o[2] - 0.03 + c])]]);
  h.lump('end-line', [[...lay(f, pill(0.026, 0.02, 0.008, [0, -0.36]), -0.06), ...lay(f, pill(0.026, 0.02, 0.008, [0, -0.04]), -0.06)]]);
  h.lump('side-line', [[...lay(f, ring(0.042), -0.1), ...lay(f, ring(0.046), -0.02)]]);
  const s = h.sheet(f, 0);
  const turn = live.t * 260;
  s.fills([0, 1, 2, 3].map((i) => [[0.02, 0], [0.05, 24], [0.108, 20], [0.12, 2], [0.112, -18], [0.05, -10]].map(([r, a]) => polar(0, 0, r, a + i * 90 - turn))), 'side-line');
  const c = h.sheet(f, 0.03);
  c.lines([ring(0.142, [0, 0], 28), ring(0.136, [0, 0], 28)], 'detail', true);
  c.lines([ring(0.094, [0, 0], 22)], 'thin', true);
  c.lines(steps(0, 360, 16).slice(0, 16).map((a) => [polar(0, 0, 0.034, a), polar(0, 0, 0.136, a)]), 'thin');
  c.fills([ring(0.034, [0, 0], 14)], 'lit-line');
};
/** One of the two seats: on a post, its arms down, its head on two rods. */
const seat = (h: Hand, z: number) => {
  const flat = (x: number, y: number): Flat => ({ o: [x, y, z], a: across, u: [1, 0, 0] });
  h.stand(flat(8.42, FLOOR), [pill(0.5, 0.56, 0.12)], 0, 0.03, 'end-line', 'side-line');
  h.lump('glass-line', [[...lay(flat(8.4, 1.21), pill(0.2, 0.24, 0.06)), ...lay(flat(8.4, 1.36), pill(0.3, 0.34, 0.06)), ...lay(flat(8.4, 1.54), pill(0.34, 0.38, 0.06))]]);
  h.stand(flat(8.44, 1.55), [pill(0.52, 0.54, 0.12, [0, 0], 4)], 0, 0.13, 'end-line', 'side-line');
  h.sheet(flat(8.44, 1.55), 0.131).lines([[[-0.15, -0.2], [-0.16, 0.24]], [[0.15, -0.2], [0.16, 0.24]], [[-0.155, 0.08], [0.155, 0.08]]], 'thin');
  for (const s of [-1, 1]) {
    h.lump('end-line', [[...lay(flat(8.2, 1.7), pill(0.04, 0.05, 0.012, [s * 0.295, 0])), ...lay(flat(8.2, 1.9), pill(0.04, 0.05, 0.012, [s * 0.295, 0]))]]);
    h.stand(flat(8.34, 1.89), [pill(0.075, 0.38, 0.034, [s * 0.295, 0])], 0, 0.045, 'end-line', 'top-line');
  }
  // Its back leans away from the desk; from behind you see its shell.
  const back: Flat = { o: [8.13, 2.0, z], a: across, u: [-0.156, 0.9877, 0] };
  for (const s of [-1, 1]) h.lump('lit-line', [[...lay(back, pill(0.018, 0.02, 0.008, [s * 0.06, 0.36]), -0.06), ...lay(back, pill(0.018, 0.02, 0.008, [s * 0.06, 0.47]), -0.06)]]);
  if (h.stand(back, [pill(0.5, 0.76, 0.12, [0, 0], 5)], -0.12, 0, 'top-line', 'side-line')) {
    const s = h.sheet(back);
    s.lines([pill(0.44, 0.7, 0.1, [0, 0], 5)], 'thin', true);
    s.fills([pill(0.34, 0.26, 0.04, [0, -0.16])], 'end-line');
    s.lines([[[-0.17, -0.07], [0.17, -0.07]]], 'detail');
    s.lines([[[-0.1, 0.2], [0.1, 0.2]], [[-0.1, 0.215], [0.1, 0.215]]], 'thin');
  }
  if (h.stand(back, [pill(0.3, 0.17, 0.06, [0, 0.52], 4)], -0.105, -0.01, 'top-line', 'side-line')) h.sheet(back, -0.009).lines([pill(0.25, 0.12, 0.045, [0, 0.52], 4)], 'thin', true);
};

/* ── Put together ──────────────────────────────────────────────────────── */

/** How much of the roof there is left, by how far along the train the eye is: as `haul.ts` has it. */
const lidAt = (x: number) => part(CAB.window - x, 1.5, 6);

const inside = (shape: number) => (b: Brush) => {
  const h = hand(b);
  const { walls, roof, at } = skins();
  wipers(h, at);
  paint(b, walls);
  // What is over you comes in as you go under it.
  const under = 1 - part(b.eye[1], 3.15, 3.75);
  if (under > 0) paint({ ...b, opacity: b.opacity * under }, roof);
  // The frame's own outline is at the very edge of the roof: it comes as that goes.
  h.lines('detail', [whole([[9.9, 3.49, 0.68], [9.9, 3.442, POST], [at(0, [0.82, 3.15]), 3.15, 0.82]])], 1 - lidAt(b.eye[0]));
  // From the desk to the foot of the glass: dark, so that nothing of it shines in there, with a slot for warm air.
  const sill: P3[] = [...[[9.0, 2.068], [9.7, 2.055], [10.7, 2.02], [11.5, 1.985], [11.86, 1.98]].map(([x, y]): P3 => [x, y, at(2, [x, y])]), ...[1.0, 0.8, 0.6, 0.4, 0.2, 0].map((z): P3 => [at(0, [z, 1.975]), 1.975, z])];
  h.fill('glass', [[...sill, ...sill.map(flip).reverse()]]);
  h.lines('detail', [[...sill, ...sill.map(flip).reverse()]]);
  h.lines('thin', [0.86, 0.9].map((q) => whole(sill.slice(4).map(([x, y, z]): P3 => [lerp(9.7, x, q), y + 0.004, z * q]).reverse())));
  blinds(h, at);
  // The floor, ribbed where you walk.
  const ends = [WALL, 7.2, 8.6, 9.6].map((x): P3 => [x, FLOOR, at(2, [x, FLOOR])]);
  h.fill('glass', [[...ends, ...ends.map(flip).reverse()]]);
  h.lines('detail', [ends, ends.map(flip)]);
  h.lines('thin', steps(-0.3, 0.3, 8).map((z) => [[WALL, FLOOR, z], [9.4, FLOOR, z]] as P3[]));
  h.lines('detail', [-0.35, 0.35].map((z) => [[WALL, FLOOR, z], [9.4, FLOOR, z]] as P3[]));
  // To hold on to, on both sides of each door.
  for (const s of [-1, 1]) {
    h.lines('detail', [7.17, 8.18].flatMap((x) => [1.66, 2.19].map((y): P3[] => { const z = at(2, [x, y]); return [[x, y, s * z], [x, y, s * (z - 0.06)]]; })));
    h.lump('lit-line', [7.17, 8.18].map((x) => [1.6, 2.25].flatMap((y) => ring(0.013, [0, 0], 8).map(([a, c]): P3 => [x + a, y, s * (at(2, [x, 2]) - 0.06) + c]))));
  }
  fan(h);
  desk(h, shape);
  // The seats, until you are in one.
  if (b.eye[0] < 8.8) for (const z of [-0.66, 0.66]) seat(h, z);
};

const open = (shape: number): Solid[] => {
  const { rear, closed } = skins();
  const room = { faces: block(slab(WALL, NOSE, 0.3, 3.86, 1.62))[0].faces, ghost: true };
  return [...rear, { ...room, more: inside(shape) }, { ...room, tag: 'glass', more: (b: Brush) => paint(b, closed) }];
};

/** A shot from one place towards another; what it is said to look at is only `dist` before it, for nothing is drawn that is nearer than a fifth of that. */
const shot = (eye: P3, to: P3, wide: number, dist: number): Omit<Key, 'q'> => {
  const far = Math.hypot(to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]);
  const [x, y, z] = [0, 1, 2].map((i) => (to[i] - eye[i]) / far);
  return { at: [eye[0] + x * dist, eye[1] + y * dist, eye[2] + z * dist], yaw: Math.atan2(x, -z) / DEG, pitch: Math.asin(-y) / DEG, dist, size: wide / dist, cx: 0.5, cy: 0.5, inside: true };
};
/** From over the second coach, beside the wire, down through the roof and between the seats. */
const WAY: [eye: P3, to: P3, wide: number, dist: number][] = [
  [[-14, 9, 2], [7, 2.8, 0], 780, 12],
  [[-5, 7.8, 1.8], [8.6, 2.3, 0], 760, 8],
  [[1.2, 6.5, 1.3], [9, 2.0, 0], 730, 4],
  [[4.6, 5.3, 0.7], [9.2, 1.9, 0], 700, 2.4],
  [[6.4, 4.35, 0.25], [9.4, 1.95, 0], 680, 1.6],
  [[7.4, 3.45, 0.05], [9.7, 2.05, 0], 650, 1.2],
  [[8.25, 2.7, 0], [10.2, 2.3, 0], 620, 1],
];

/** All in the train's own metres. */
export const CAB = {
  open,
  /** Behind this the roof stays on; from six metres behind it, it goes. */
  window: 6.5,
  screen: mainOf,
  /** The way in, from `q0` when you are over the second coach to `q1` in the seat; or, when `q1` is the earlier of the two, the way out. `side`: on which side of the wire you go past it. */
  keys: (q0: number, q1: number, side: 1 | -1 = 1): Key[] => {
    const all = WAY.map(([eye, to, wide, dist], i): Key => ({ q: lerp(q0, q1, i / (WAY.length - 1)), ...shot([eye[0], eye[1], eye[2] * side], to, wide, dist) }));
    return q1 < q0 ? all.reverse() : all;
  },
};
