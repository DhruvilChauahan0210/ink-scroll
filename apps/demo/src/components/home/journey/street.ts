/**
 * Life beside the road and on it: a family scooter, a commuter's motorbike, a
 * cycle rickshaw, a tea stall, a fruit cart, a bus shelter, a cow, a police
 * barricade, people on foot, and the metro going by over all of them.
 * Metres, on the ground. What moves faces +x; what stands faces the road, +z.
 */

import { around, block, brick, disc, glazed, letter, line, model, panel, patch, steps, wheels, WHOLE, type Corner, type Mark, type Model, type Skin, type Solid } from './solid';
import { prism } from './traffic';
import { DEG, lerp, trace, type P2, type P3 } from './stage';

/* ── Round things ──────────────────────────────────────────────────────── */

type Ring = P3[];
type Coat = Skin | ((n: P3, band: number) => Skin);
type Extra = { /** Rings that are a real edge: a hem, a rim. */ crisp?: number[]; /** Not round, but with corners along it. */ hard?: boolean; marks?: Mark[]; more?: Solid['more'] };

const round = (n: number, f: (c: number, s: number) => P3): Ring => Array.from({ length: n }, (_, i) => {
  const t = ((i + 0.5) / n) * 2 * Math.PI;
  return f(Math.cos(t) / Math.cos(Math.PI / n), Math.sin(t) / Math.cos(Math.PI / n));
});
/** A level ring, and one standing across the road. Both are flat to the sides, `a` and `b` out. */
const oval = (x: number, y: number, z: number, a: number, b: number, n = 8) => round(n, (c, s) => [x + a * c, y, z + b * s]);
const hoop = (x: number, y: number, z: number, h: number, w: number, n = 8) => round(n, (c, s) => [x, y + h * s, z + w * c]);
/** A place on the skin through some rings: which ring, and degrees round it. */
const over = (rings: Ring[]) => (v: number, deg: number): P3 => {
  const n = rings[0].length;
  const [i, a] = [Math.min(rings.length - 2, Math.floor(v)), (((deg / 360) * n - 0.5) % n + n) % n];
  const at = (r: Ring): P3 => { const [p, q, t] = [r[Math.floor(a) % n], r[(Math.floor(a) + 1) % n], a % 1]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
  const [p, q] = [at(rings[i]), at(rings[i + 1])];
  return [lerp(p[0], q[0], v - i), lerp(p[1], q[1], v - i), lerp(p[2], q[2], v - i)];
};
const middle = (pts: P3[]): P3 => [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length) as P3;
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const less = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** A skin over rings, one after the other: it shows its outline, not its flats. */
function loft(rings: Ring[], coat: Coat = 'top', { crisp = [], hard = false, marks = [], more }: Extra = {}): Solid[] {
  const n = rings[0].length;
  const make = (pts: P3[], from: P3, band: number) => {
    let [f] = panel(pts, 'top')[0].faces;
    if (dot(less(middle(pts), from), f.n) < 0) [f] = panel([...pts].reverse(), 'top')[0].faces;
    return { ...f, tone: typeof coat === 'function' ? coat(f.n, band) : coat, strokes: [] as typeof f.strokes };
  };
  const bands = rings.slice(1).map((b, i) => b.map((_, j) => make([rings[i][j], rings[i][(j + 1) % n], b[(j + 1) % n], b[j]], middle([...rings[i], ...b]), i)));
  const last = rings.length - 1;
  const caps = [make(rings[0], middle(rings[1]), -1), make(rings[last], middle(rings[last - 1]), last)];
  const meet = (p: (typeof caps)[0], q: (typeof caps)[0], pts: P3[], real: boolean) => {
    p.strokes.push({ pts, ink: 'line', edge: real ? undefined : q });
    q.strokes.push({ pts, ink: 'line', edge: p });
  };
  bands.forEach((band, i) => band.forEach((f, j) => {
    const k = (j + 1) % n;
    meet(f, band[k], [rings[i][k], rings[i + 1][k]], hard);
    if (i === 0) meet(f, caps[0], [rings[0][j], rings[0][k]], crisp.includes(0));
    meet(f, i + 1 === last ? caps[1] : bands[i + 1][j], [rings[i + 1][j], rings[i + 1][k]], crisp.includes(i + 1));
  }));
  const faces = [...bands.flat(), ...caps];
  // Each bit of a mark goes on the flat it lies on.
  const under = (pts: P3[]) => {
    const m = middle(pts);
    return faces.reduce((best, f) => { const d = Math.abs(dot(m, f.n) - f.d) + 0.05 * Math.hypot(...less(m, middle(f.pts))); return d < best.d ? { f, d } : best; }, { f: faces[0], d: Infinity }).f;
  };
  for (const m of marks) {
    const pts = m.close ? [...m.pts, m.pts[0]] : m.pts;
    if (m.fill) { const f = under(m.pts); f.fills = [...f.fills, { pts: m.pts, tone: m.fill }]; f.strokes.push({ pts, ink: m.ink }); }
    else pts.slice(1).forEach((q, i) => under([pts[i], q]).strokes.push({ pts: [pts[i], q], ink: m.ink }));
  }
  return [{ faces, more }];
}
/** A bent bar, an arm, a leg: as thick at each point as `r` says, across and through. */
function limb(path: P3[], r: number | (number | [number, number])[], coat: Coat = 'top', n = 6, extra?: Extra) {
  const unit = (p: P3): P3 => { const l = Math.hypot(...p) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
  const ref: P3 = path.slice(1).some((q, i) => Math.abs(unit(less(q, path[i]))[2]) > 0.8) ? [1, 0, 0] : [0, 0, 1];
  return loft(path.map((c, i) => {
    const d = unit(less(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
    const u = unit(less(ref, [d[0] * dot(ref, d), d[1] * dot(ref, d), d[2] * dot(ref, d)]));
    const w: P3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const q = typeof r === 'number' ? r : r[i];
    const [a, b] = typeof q === 'number' ? [q, q] : q;
    return round(n, (cs, sn) => [0, 1, 2].map((k) => c[k] + u[k] * a * cs + w[k] * b * sn) as P3);
  }), coat, extra);
}
/** Several as one, for things in one tone that do not stand before each other. */
const one = (list: Solid[], more?: Solid['more']): Solid[] => [{ faces: list.flatMap((s) => s.faces), more }];
/** Nothing to see: a plane that parts the solids round it, so none of them is cut. It counts only near `p`. */
const wall = (p: P3, n: P3): Solid[] => { const [f] = panel([p, p, p], 'top')[0].faces; return [{ faces: [{ ...f, n, d: dot(p, n), strokes: [] }], ghost: true }]; };
/** One each side, facing out, leaning out by `lean` as it goes up. */
const walls = ([x, y, z]: P3, lean = 0) => [1, -1].flatMap((s) => wall([x, y, s * z], [0, -lean / Math.hypot(1, lean), s / Math.hypot(1, lean)]));
/** A model whose solids stay whole wherever they can: a cut one is drawn, and paid for, twice. */
const whole = (make: () => Solid[], long: number, tall: number, bare = false) => model(() => { const all = make(); return [...all.filter((s) => s.ghost), ...all.filter((s) => !s.ghost).map((s) => (s.wheel ? s : { ...s, more: s.more ?? WHOLE }))]; }, long, tall, bare);
const both = <T,>(f: (s: number) => T[]) => [1, -1].flatMap(f);
/** Turned about the upright through the origin, then moved. Lettering does not come along. */
const put = (list: Solid[], heading: number, [x, y, z]: P3): Solid[] => {
  const [c, s] = [Math.cos(heading * DEG), Math.sin(heading * DEG)];
  const way = ([a, b, d]: P3): P3 => [a * c - d * s, b, a * s + d * c];
  const at = (p: P3): P3 => { const q = way(p); return [q[0] + x, q[1] + y, q[2] + z]; };
  const flat = <T extends { n: P3; d: number }>(f: T): T => { const n = way(f.n); return { ...f, n, d: f.d + dot(n, [x, y, z]) }; };
  return list.map(({ faces, ghost }) => ({ ghost, faces: faces.map((f) => ({ ...flat(f), pts: f.pts.map(at), strokes: f.strokes.map((t) => ({ ...t, pts: t.pts.map(at), edge: t.edge && flat(t.edge) })), fills: f.fills.map((t) => ({ ...t, pts: t.pts.map(at) })) })) }));
};
/** A round tin, jar, glass or post. */
const drum = (x: number, z: number, y0: number, y1: number, r: number, coat: Coat = 'top', n = 10, top = r, extra: Extra = {}) => loft([oval(x, y0, z, r, r, n), oval(x, y1, z, top, top, n)], coat, { crisp: [0, 1], ...extra });
/** One wheel in the middle, seen from both sides. */
const centred = (x: number, r: number, w: number) => wheels([1, -1].map((s) => ({ hub: [x, r, (s * w) / 4], r, width: w / 2, axis: 'z', side: s, turns: true, kind: 'road' })));
/** A cycle's wheel: a rim and its spokes, and the street through them. */
const spoked = (x: number, z: number, r: number): Solid[] => brick(x - r, x + r, 0, 2 * r, z - 0.02, z + 0.02, {
  ghost: true,
  more: ({ pen, v, w, opacity, k }) => {
    const at = (q: number, a: number, o = 0) => w.pt([x + q * Math.cos(a * DEG), r + q * Math.sin(a * DEG), z + o]);
    const loop = (q: number, o = 0, n = 24) => trace(v, steps(0, 360, n).map((a) => at(q, a, o)));
    if (k > 14) pen.path(steps(0, 345, 23).map((a, i) => trace(v, [at(r * 0.1, a + 24 * (i % 2 ? 1 : -1)), at(r * 0.88, a)])).join(''), 'thin', opacity);
    pen.path(loop(r, 0.015) + loop(r, -0.015) + (k > 14 ? loop(r * 0.88) + loop(r * 0.12, 0, 10) : ''), 'detail', opacity);
  },
});
/** Part of a ring over a wheel: a mudguard, a bent roof with its hoops. */
const arch = (x: number, y: number, r: number, t: number, a0: number, a1: number, n: number, z0: number, z1: number, tone: Skin = 'top', hoops: number[] = []) => loft(steps(a0, a1, n).map((a): Ring => {
  const p = (q: number, z: number): P3 => [x + q * Math.cos(a * DEG), y + q * Math.sin(a * DEG), z];
  return [p(r, z0), p(r + t, z0), p(r + t, z1), p(r, z1)];
}), tone, { crisp: [0, n, ...hoops], hard: true });

/* ── People ────────────────────────────────────────────────────────────── */

type Hair = 'short' | 'bun' | 'turban' | 'helmet';
/** A head on its neck, looking along +x; `y` is where the neck begins. */
const head = (hair: Hair, y = 0, x = 0): Solid[] => {
  const ring = (dx: number, dy: number, a: number, b: number) => oval(x + dx, y + dy, 0, a, b, 12);
  if (hair === 'helmet') {
    const shell = [ring(0, 0.02, 0.08, 0.075), ring(0.01, 0.07, 0.115, 0.1), ring(0.01, 0.16, 0.13, 0.112), ring(0, 0.23, 0.112, 0.098), ring(-0.005, 0.27, 0.075, 0.066), ring(-0.01, 0.29, 0.03, 0.03)];
    const at = over(shell);
    const slit = (v: number) => line([-75, -45, -15, 15, 45, 75].map((d) => at(v, d)));
    return loft(shell, (n, band) => (band === 1 && n[0] > 0.2 ? 'glass' : 'top'), { marks: [slit(1), slit(2), line([at(1, 75), at(2, 75)]), line([at(1, -75), at(2, -75)])] });
  }
  const skull = [ring(0, 0, 0.047, 0.047), ring(0.004, 0.055, 0.045, 0.045), ring(0.026, 0.066, 0.062, 0.048), ring(0.02, 0.11, 0.088, 0.068), ring(0.01, 0.175, 0.1, 0.078)];
  if (hair === 'turban') return loft([...skull, ring(0, 0.177, 0.118, 0.1), ring(0, 0.23, 0.14, 0.12), ring(-0.01, 0.285, 0.11, 0.095), ring(-0.02, 0.31, 0.05, 0.045)], (_, band) => (band > 3 ? 'lit' : 'end'), { crisp: [4], marks: [line([[x + 0.118, y + 0.2, -0.04], [x + 0.13, y + 0.25, 0.03]]), line([[x - 0.12, y + 0.2, -0.05], [x - 0.13, y + 0.25, 0.04]])] });
  const crown = [...skull, ring(0, 0.235, 0.08, 0.066), ring(-0.01, 0.268, 0.035, 0.03)];
  const at = over(crown);
  const brow = hair === 'short' ? 100 : 75;
  const list = loft(crown, (n, band) => (band > 3 || (band > 0 && n[0] < (hair === 'short' ? -0.4 : 0.1)) ? 'glass' : 'end'), { marks: [line([at(3.1, -brow), at(4, -brow), at(4, -45), at(4, 0), at(4, 45), at(4, brow), at(3.1, brow)])] });
  return hair === 'bun' ? [...loft([ring(-0.135, 0.1, 0.02, 0.03), ring(-0.142, 0.14, 0.035, 0.055), ring(-0.135, 0.185, 0.02, 0.03)], 'glass'), ...list] : list;
};
/** A shoe under the end of a leg. */
const shoe = (x: number, y: number, z: number, tone: Skin = 'end') => put(block([[-0.07, 0, 0.045], [0.17, 0, 0.045], [0.17, 0.035, 0.04], [0.05, 0.08, 0.035], [-0.07, 0.08, 0.035]], { tone, smooth: [2, 3] }), 0, [x, y, z]);
const arm = (s: number, y: number, to: P3, sleeve: Coat = 'top', out = 0.252) => limb([[0, y + 0.045, s * (out - 0.012)], [0, y, s * out], [(to[0] - 0.12) * 0.6, lerp(y, to[1], 0.55), s * (out + 0.025)], [to[0], to[1], s * to[2]]], [0.03, 0.05, 0.043, 0.033], sleeve);

/** Off to work: a shirt tucked in, trousers, a bag on its strap. */
const clerk = (): Solid[] => [
  ...one([...limb([[0.04, 0.9, 0.095], [0.13, 0.5, 0.095], [0.22, 0.08, 0.095]], [[0.075, 0.1], 0.065, 0.055], 'end'), ...shoe(0.23, 0, 0.09)]),
  ...one([...limb([[-0.02, 0.9, -0.095], [-0.03, 0.5, -0.095], [-0.24, 0.08, -0.095]], [[0.075, 0.1], 0.065, 0.055], 'end'), ...shoe(-0.26, 0, -0.09)]),
  ...loft([oval(0, 0.93, 0, 0.115, 0.16), oval(0.01, 1.2, 0, 0.12, 0.17), oval(0, 1.36, 0, 0.1, 0.195), oval(-0.005, 1.45, 0, 0.055, 0.08)], 'top', { crisp: [0], marks: [line([[0.05, 1.42, -0.07], [0.12, 1.24, 0.05], [0.115, 1.0, 0.13]]), line([[-0.06, 1.42, -0.07], [-0.11, 1.24, 0.03], [-0.115, 1.0, 0.12]])] }),
  ...arm(1, 1.35, [0.22, 1.0, 0.25]), ...arm(-1, 1.35, [0.02, 0.92, 0.28]),
  ...brick(-0.26, 0.08, 0.6, 0.88, 0.202, 0.28, { tone: 'glass', side: [line([[-0.26, 0.79, 0.04], [0.08, 0.79, 0.04]])] }),
  ...head('short', 1.452), ...walls([0, 1.2, 0.2005]), ...wall([0, 0.5, 0], [0, 0, 1]),
];
/** A long kurta over narrow trousers. */
const elder = (hair: Hair = 'turban'): Solid[] => {
  const cloth = [oval(0, 0.52, 0, 0.17, 0.195), oval(0.01, 0.95, 0, 0.13, 0.17), oval(0.01, 1.2, 0, 0.12, 0.175), oval(0, 1.36, 0, 0.1, 0.195), oval(-0.005, 1.45, 0, 0.055, 0.08)];
  const at = over(cloth);
  return [
    ...one([...limb([[0.05, 0.505, 0.09], [0.13, 0.08, 0.09]], [0.07, 0.045], 'end'), ...limb([[-0.05, 0.505, -0.09], [-0.15, 0.08, -0.09]], [0.07, 0.045], 'end'), ...shoe(0.14, 0, 0.09), ...shoe(-0.17, 0, -0.09)]),
    ...loft(cloth, 'top', { crisp: [0], marks: [line([at(3.8, 0), at(3, 0), at(2, 0)]), ...[90, 270].map((d) => line([at(0, d), at(0.7, d)])), ...[150, 205].map((d) => line([at(0.05, d), at(0.7, d)]))] }),
    ...arm(1, 1.35, [0.06, 0.93, 0.28]), ...arm(-1, 1.35, [0.2, 0.98, 0.25]),
    ...head(hair, 1.452), ...walls([0, 1.2, 0.2005]),
  ];
};
/** A saree: pleats down the front, the end of it over one shoulder. */
const lady = (): Solid[] => {
  const skirt = [oval(0, 0.02, 0, 0.225, 0.22, 12), oval(0, 0.5, 0, 0.175, 0.185, 12), oval(0, 0.94, 0, 0.13, 0.165, 12)];
  const at = over(skirt);
  const top = [oval(0, 0.945, 0, 0.125, 0.155), oval(0.01, 1.18, 0, 0.115, 0.15), oval(0, 1.3, 0, 0.1, 0.18), oval(-0.005, 1.38, 0, 0.05, 0.07)];
  const up = over(top);
  return [
    ...loft(skirt, 'lit', { crisp: [0, 2], marks: [line(steps(15, 375, 12).map((d) => at(0.14, d))), ...[-24, -8, 8, 24].map((d) => line([at(0.16, d * 1.3), at(1.9, d * 0.6)]))] }),
    // Round the body, up over the left shoulder, and down behind.
    ...loft(top, (n, band) => (n[2] < 0.3 && band < 3 ? 'lit' : 'end'), { marks: [line([up(0, 60), up(1, 45), up(2, 0), up(3, -40)])] }),
    ...put(block([[-0.205, 0.55, 0.1], [-0.19, 0.55, 0.1], [-0.128, 1.29, 0.06], [-0.143, 1.29, 0.06]], { tone: 'lit', edge: { 3: [line([[-0.199, 0.62, 0.095], [-0.199, 0.62, -0.095]])] } }), 0, [0, 0, -0.09]),
    ...arm(1, 1.27, [0.14, 0.99, 0.25], 'end', 0.24), ...arm(-1, 1.27, [0.2, 1.02, 0.23], 'end', 0.24),
    ...head('bun', 1.382), ...walls([0, 1.1, 0.185]),
  ];
};
export const WALKERS: Model[] = [whole(clerk, 0.7, 1.74), whole(() => elder(), 0.5, 1.76), whole(lady, 0.5, 1.65)];

/* ── Two wheels ────────────────────────────────────────────────────────── */

/** A bar with its grip and its mirror, from the middle of a two-wheeler out. */
const grip = (x: number, y: number, inner: number, outer: number, back: number) => both((s) => one([
  ...limb([[x, y, s * inner], [x - back * 0.4, y + 0.03, s * (inner + 0.07)], [x - back, y + 0.03, s * outer]], 0.016, 'glass'),
  ...limb([[x - back * 0.5, y + 0.05, s * (outer - 0.13)], [x - back * 0.4, y + 0.2, s * (outer - 0.06)]], 0.008, 'glass', 4),
  ...loft([hoop(x - back * 0.4, y + 0.25, s * (outer - 0.03), 0.045, 0.065, 10), hoop(x - back * 0.4 + 0.03, y + 0.25, s * (outer - 0.03), 0.035, 0.05, 10)], 'glass', { crisp: [0] }),
]));
/** Sat at (x, y), leaning by `lean`, hands out to `hand`, over `knee` to `foot`; `split` where the leg goes round a corner of the seat. */
const rider = (x: number, y: number, lean: number, hand: P3, knee: P3, foot: P3, shirt: Coat, split = false, hair: Hair = 'helmet'): Solid[] => {
  const at = (h: number) => x + lean * h;
  const body = [oval(at(0), y, 0, 0.12, 0.138), oval(at(0.28), y + 0.27, 0, 0.115, 0.15), oval(at(0.52), y + 0.5, 0, 0.1, 0.185), oval(at(0.58), y + 0.585, 0, 0.055, 0.075)];
  const p = over(body);
  return [
    ...loft(body, shirt, { crisp: [0], marks: [line([p(2.1, 130), p(1.85, 180), p(2.1, 230)])] }),
    ...both((s) => {
      const [hip, ankle]: P3[] = [[at(0) + 0.02, y + (split ? 0.092 : 0.075), s * 0.235], [foot[0] - 0.02, foot[1] + 0.07, s * foot[2]]];
      const [bend, sole] = [[knee[0], knee[1], s * knee[2]] as P3, shoe(foot[0], foot[1], s * foot[2])];
      return split ? [...limb([hip, bend, [bend[0] + 0.05, bend[1], bend[2]]], [[0.07, 0.075], 0.068, 0.045], 'end'), ...one([...limb([[bend[0] + 0.005, y - 0.02, bend[2]], ankle], [0.064, 0.046], 'end'), ...sole])] : one([...limb([hip, bend, ankle], [[0.07, 0.075], 0.066, 0.046], 'end'), ...sole]);
    }),
    ...both((s) => limb([[at(0.48), y + 0.47, s * 0.255], [lerp(at(0.4), hand[0], 0.42), lerp(y + 0.2, hand[1], 0.6), s * (hand[2] + 0.03)], [hand[0] - 0.02, hand[1] + 0.02, s * hand[2]]], [0.05, 0.042, 0.032], shirt)),
    ...head(hair, y + 0.59, at(0.6)),
  ];
};
const plate = (x: number, y: number) => brick(x - 0.015, x, y - 0.06, y + 0.06, -0.1, 0.1, { tone: 'lit', edge: { 3: [line([[x - 0.015, y, 0.07], [x - 0.015, y, -0.07]])] } });
const tail = (x: number, y0: number, y1: number, z: number) => brick(x, x + 0.04, y0, y1, -z, z, { tone: 'glass', edge: { 3: [line([[x, y0 + 0.012, z - 0.015], [x, y0 + 0.012, 0.015 - z], [x, y1 - 0.012, 0.015 - z], [x, y1 - 0.012, z - 0.015]], 'red', true)] } });

/** Both of them on the way home: she sits side-saddle behind, her saree flying. */
export const SCOOTER = whole(() => {
  const hull = [hoop(-0.125, 0.61, 0, 0.1, 0.13), hoop(-0.32, 0.615, 0, 0.105, 0.19), hoop(-0.64, 0.625, 0, 0.11, 0.185), hoop(-0.9, 0.67, 0, 0.06, 0.09)];
  const at = over(hull);
  const front = [oval(0.33, 0.28, 0, 0.045, 0.15), oval(0.355, 0.5, 0, 0.065, 0.19), oval(0.375, 0.76, 0, 0.075, 0.18), oval(0.35, 0.94, 0, 0.055, 0.1)];
  const bib = over(front);
  const her = [oval(-0.55, 0.8, 0, 0.14, 0.1), oval(-0.55, 1.05, 0, 0.12, 0.1), oval(-0.55, 1.22, 0, 0.145, 0.09), oval(-0.55, 1.3, 0, 0.06, 0.05)];
  return [
    // The apron; the cowl round the bars, with the lamp.
    ...loft(front, 'top', { marks: [1, -1].map((s) => line([bib(0.3, s * 50), bib(1.2, s * 28), bib(2.4, s * 18)])) }),
    ...block([[0.24, 0.945, 0.1], [0.36, 0.945, 0.11], [0.43, 0.99, 0.12], [0.4, 1.09, 0.1], [0.27, 1.11, 0.09]], { tone: 'top', smooth: [1, 4], edge: { 2: [patch(steps(0, 330, 11).map((a) => [0.416 - 0.012 * Math.sin(a * DEG), 1.04 + 0.04 * Math.sin(a * DEG), 0.085 * Math.cos(a * DEG)]), 'lit')] } }),
    ...grip(0.33, 1.02, 0.148, 0.34, 0.1),
    // The floor to put your feet on, the engine, the silencer.
    ...brick(-0.12, 0.28, 0.25, 0.29, -0.17, 0.17, { tone: 'end' }), ...brick(-0.33, -0.121, 0.22, 0.504, -0.14, 0.14, { tone: 'end' }),
    ...limb([[-0.345, 0.3, 0.13], [-0.5, 0.28, 0.13], [-0.88, 0.32, 0.13]], [0.03, 0.05, 0.05], 'lit'),
    // The body behind, its seat; the lamp, the number.
    ...loft(hull, 'top', { marks: both((s) => { const d = s > 0 ? 0 : 180; return [line([at(0.2, d - s * 20), at(1, d - s * 14), at(2, d - s * 6), at(2.7, d)])]; }) }),
    ...loft([hoop(-0.125, 0.755, 0, 0.02, 0.09), hoop(-0.22, 0.765, 0, 0.026, 0.135), hoop(-0.72, 0.768, 0, 0.026, 0.135), hoop(-0.86, 0.775, 0, 0.02, 0.09)], 'glass'),
    ...tail(-0.945, 0.62, 0.7, 0.1), ...plate(-0.9, 0.5),
    ...rider(-0.24, 0.8, 0.12, [0.205, 1.07, 0.3], [0.13, 0.888, 0.23], [0.1, 0.297, 0.125], 'side', true),
    // Her: the saree over her knees, its end flying, her hair up.
    ...limb([[-0.54, 0.89, -0.115], [-0.535, 0.895, -0.24], [-0.52, 0.855, -0.35], [-0.5, 0.7, -0.41], [-0.48, 0.38, -0.39]], [[0.14, 0.08], [0.145, 0.085], [0.14, 0.085], [0.135, 0.075], [0.155, 0.07]], 'lit', 10, { crisp: [4] }),
    ...one([...loft(her, (n, band) => (band < 2 && n[0] < 0.4 ? 'lit' : 'end'), { marks: [line([over(her)(0, 40), over(her)(1, 20), over(her)(2, -20)])] }), ...limb([[-0.715, 1.2, 0], [-0.77, 1.0, 0.0], [-0.74, 0.83, -0.02]], [0.036, 0.034, 0.028], 'end')]),
    ...limb([[-0.6, 1.24, 0.13], [-0.72, 1.24, 0.13], [-0.86, 1.18, 0.13], [-1.0, 1.08, 0.12], [-1.12, 1.03, 0.13], [-1.25, 1.03, 0.16]], [[0.012, 0.05], [0.012, 0.065], [0.012, 0.08], [0.012, 0.09], [0.012, 0.085], [0.008, 0.07]], 'lit', 4),
    ...put(head('bun', 1.302), -90, [-0.55, 0, 0]),
    ...centred(0.68, 0.25, 0.1), ...centred(-0.6, 0.25, 0.1),
    ...arch(0.68, 0.25, 0.262, 0.035, 16, 148, 8, -0.075, 0.075),
    // Bars and lamp from hands; what is over the seat from what is under it; him from her; his limbs from the rest of him.
    ...wall([0.278, 0.3, 0], [0.99646, 0.0841, 0]), ...walls([0.35, 1.02, 0.1265]), ...wall([0, 0.797, 0], [0, 1, 0]), ...wall([-0.375, 0.9, 0], [1, 0, 0]), ...walls([-0.2, 0.95, 0.159], 0.072), ...both((s) => wall([-0.1, 0.986, s * 0.25], [0, 1, 0])), ...wall([-0.55, 0.9, -0.1075], [0, 0, 1]), ...wall([-0.5, 0.6, -0.215], [0, 0, 1]),
  ];
}, 1.9, 1.7);

/** The everyday 100 cc, one up; with `cans`, the milkman's. */
const bike = (cans: boolean) => whole(() => {
  const tank = [hoop(0.36, 0.835, 0, 0.06, 0.06), hoop(0.28, 0.84, 0, 0.1, 0.12), hoop(0.07, 0.835, 0, 0.1, 0.125), hoop(-0.06, 0.8, 0, 0.055, 0.08)];
  const at = over(tank);
  const urn = (s: number) => { const r = [[0.45, 0.13], [0.72, 0.13], [0.8, 0.075], [0.85, 0.085]].map(([y, q]) => oval(-0.62, y, s * 0.287, q, q, 12)); return loft(r, 'lit', { crisp: [1, 2, 3], marks: [line(steps(0, 360, 12).map((d) => over(r)(0.25, d)))] }); };
  return [
    ...loft(tank, 'top', { marks: both((s) => { const d = s > 0 ? 0 : 180; return [line([at(0.5, d + s * 20), at(1, d + s * 6), at(2, d - s * 4), at(2.8, d)])]; }) }),
    // The frame, the engine and its fins, the silencer.
    ...block([[-0.28, 0.605, 0.07], [0.33, 0.605, 0.05], [0.36, 0.72, 0.05], [-0.19, 0.72, 0.09]], { tone: 'end' }),
    ...one([...limb([[0.33, 0.595, 0], [0.31, 0.3, 0]], 0.02, 'end', 4),
      ...block([[-0.28, 0.24, 0.1], [0.22, 0.24, 0.1], [0.285, 0.34, 0.1], [0.24, 0.6, 0.08], [-0.2, 0.6, 0.08], [-0.3, 0.42, 0.1]], { tone: 'glass', side: [line(disc(-0.12, 0.35, 0.1, 0.085, 'z', 14), 'line', true), ...[0.42, 0.455, 0.49, 0.525, 0.56].map((y) => line([[0.04, y, lerp(0.1, 0.08, (y - 0.34) / 0.26)], [0.24, y, lerp(0.1, 0.08, (y - 0.34) / 0.26)]], 'thin'))] })]),
    ...limb([[0.26, 0.26, 0.135], [-0.1, 0.24, 0.145], [-0.36, 0.28, 0.158], [-0.86, 0.4, 0.168]], [0.02, 0.024, 0.042, 0.042], 'lit', 6, { crisp: [2] }),
    // The tail and the long flat seat.
    ...one([...loft([hoop(-0.32, 0.68, 0, 0.055, 0.1), hoop(-0.6, 0.69, 0, 0.055, 0.1), hoop(-0.94, 0.74, 0, 0.025, 0.05)], 'top'), ...loft([hoop(-0.165, 0.79, 0, 0.02, 0.07), hoop(-0.32, 0.792, 0, 0.03, 0.125), hoop(-0.78, 0.805, 0, 0.03, 0.125), hoop(-0.9, 0.82, 0, 0.02, 0.09)], 'glass')]),
    ...tail(-0.985, 0.69, 0.76, 0.075), ...plate(-0.945, 0.54),
    // The fork, the lamp in its cowl.
    ...both((s) => limb([[0.67, 0.3, s * 0.07], [0.5, 0.85, s * 0.07]], [0.022, 0.016], 'lit')),
    ...block([[0.43, 0.86, 0.09], [0.56, 0.86, 0.1], [0.62, 0.92, 0.1], [0.57, 1.06, 0.08], [0.46, 1.1, 0.07]], { tone: 'top', smooth: [1, 4], edge: { 2: [patch([[0.612, 0.93, 0.075], [0.612, 0.93, -0.075], [0.583, 1.02, -0.06], [0.583, 1.02, 0.06]], 'lit')] } }),
    ...grip(0.5, 1.02, 0.128, 0.37, 0.1),
    ...rider(-0.26, 0.838, 0.3, [0.36, 1.07, 0.33], [0.17, 0.83, 0.228], [0.0, 0.345, 0.218], 'top'),
    ...(cans ? both(urn) : block([[-0.53, 0.93, 0.12], [-0.4, 0.9, 0.14], [-0.245, 1.36, 0.14], [-0.33, 1.41, 0.12], [-0.5, 1.25, 0.12]], { tone: 'glass', smooth: [3, 4], edge: { 4: [line([[-0.507, 1.18, 0.1], [-0.507, 1.18, -0.1]]), line([[-0.522, 1.0, 0.08], [-0.522, 1.0, -0.08], [-0.51, 1.12, -0.08], [-0.51, 1.12, 0.08]], 'line', true)] } })),
    ...centred(0.67, 0.3, 0.08), ...centred(-0.62, 0.3, 0.08),
    ...arch(0.67, 0.3, 0.312, 0.018, 20, 150, 8, -0.044, 0.044),
    // Bars and lamp from hands; his limbs from everything between them; the silencer from his foot; the tank from the seat.
    ...wall([0.3675, 0.7, 0], [1, 0, 0]), ...walls([0.5, 1, 0.108]), ...walls([0.6, 0.4, 0.046]), ...walls([-0.1, 0.95, 0.159], 0.072), ...both((s) => wall([0, 1.004, s * 0.25], [0, 1, 0])), ...wall([-0.07, 0.3435, 0.2], [0.1386, 0.9903, 0]), ...wall([0, 0.6025, 0], [0, 1, 0]), ...wall([-0.152, 0.77, 0], [0.7286, -0.6849, 0]), ...(cans ? both((s) => wall([-0.4, 0.6, s * 0.3], [1, 0, 0])) : []),
  ];
}, 1.98, 1.75);
export const BIKE = bike(false);
export const MILKMAN = bike(true);

/* ── The same for the distance, a dozen pixels to the metre ──────────────
   As few solids as will do: each of them is a thing more on the page. */

/** Small enough to be put together of loose pieces: nothing is cut, and the nearer ones go over the others. */
const loose = (make: () => Solid[], long: number, tall: number): Model => {
  let tree: Solid[] | null = null;
  return { get tree() { return (tree ??= make()); }, long, tall, bare: true, ahead: () => true };
};
const six = (x: number, y: number, a: number, b: number, z = 0) => oval(x, y, z, a, b, 6);
/** A head on a neck: hair or a helmet all round, or a face with a turban over it. */
const nob = (x: number, y: number, hair: Hair): Solid[] => one(loft([six(x, y, 0.045, 0.05), six(x + 0.01, y + 0.08, 0.09, 0.075), six(x, y + 0.17, 0.115, 0.1), six(x - 0.01, y + 0.29, 0.06, 0.055)], (n, band) => (hair === 'turban' ? (band > 1 ? 'lit' : 'end') : hair === 'helmet' ? 'top' : band > 1 || n[0] < 0 ? 'glass' : 'end'), { crisp: hair === 'turban' ? [2] : [] }));
const stick = (path: P3[], r: number, tone: Skin) => limb(path, r, tone, 4);
/** Someone walking: two legs or a skirt, a body, arms, a head. */
const passer = (who: 'clerk' | 'elder' | 'lady'): Solid[] => {
  const [hem, coat]: [number, Skin] = [who === 'elder' ? 0.5 : 0.93, who === 'lady' ? 'end' : 'top'];
  return [
    ...one(who === 'lady' ? loft([six(0, 0.02, 0.22, 0.22), six(0, 0.94, 0.13, 0.165)], 'lit') : both((s) => stick([[s * 0.02, hem, s * 0.09], [s * (who === 'elder' ? 0.14 : 0.22), 0.02, s * 0.09]], 0.07, 'end'))),
    ...one([
      ...both((s) => stick([[0, 1.36, s * 0.24], [s * 0.1, 0.96, s * 0.28]], 0.045, coat)),
      ...loft([who === 'elder' ? six(0, hem, 0.17, 0.195) : six(0, hem, 0.12, 0.16), six(0, 1.34, 0.11, 0.195), six(0, 1.45, 0.055, 0.08)], coat, { crisp: [0] }),
      ...(who === 'clerk' ? brick(-0.26, 0.08, 0.6, 0.88, 0.202, 0.28, { tone: 'glass' }) : []),
    ]),
    ...nob(0, who === 'lady' ? 1.382 : 1.452, who === 'clerk' ? 'short' : who === 'lady' ? 'bun' : 'turban'),
  ];
};
export const WALKERS_FAR: Model[] = [loose(() => passer('clerk'), 0.7, 1.74), loose(() => passer('elder'), 0.5, 1.76), loose(() => passer('lady'), 0.5, 1.65)];

/** A wheel that need not turn: its tyre, and what is inside it a shade lighter. */
const hoopla = (x: number, r: number, z = 0.045, open = false) => block(steps(0, 315, 7).map((a): Corner => [x + r * Math.cos(a * DEG), r + r * Math.sin(a * DEG), z]), { tone: open ? 'end' : 'glass', smooth: [0, 1, 2, 3, 4, 5, 6, 7], side: open ? [] : [patch(disc(x, r, z, r * 0.55, 'z', 6), 'top', 'thin')] });
/** Whoever rides it: feet down, hands out, a head up. */
const seated = (x: number, y: number, hand: P3, foot: P3, hair: Hair): Solid[] => [
  ...one([
    ...loft([six(x, y, 0.12, 0.14), six(x + 0.14, y + 0.48, 0.11, 0.19), six(x + 0.16, y + 0.58, 0.055, 0.07)], 'top', { crisp: [0] }),
    ...both((s) => stick([[x + 0.13, y + 0.45, s * 0.24], [hand[0], hand[1], s * hand[2]]], 0.045, 'top')),
  ]),
  ...both((s) => one(stick([[x, y + 0.06, s * 0.2], [x + 0.36, y - 0.02, s * 0.23], [foot[0], foot[1], s * foot[2]]], 0.065, 'end'))),
  ...nob(x + 0.16, y + 0.59, hair),
];
/** The bars from side to side, with a lamp under them. */
const helm = (x: number, y: number): Solid[] => one([...brick(x - 0.04, x + 0.02, y, y + 0.05, -0.36, 0.36, { tone: 'glass' }), ...block([[x, y - 0.17, 0.09], [x + 0.1, y - 0.17, 0.09], [x + 0.06, y - 0.01, 0.08], [x - 0.04, y - 0.01, 0.08]], { tone: 'top', edge: { 1: [patch([[x + 0.1, y - 0.15, 0.08], [x + 0.1, y - 0.15, -0.08], [x + 0.065, y - 0.03, -0.075], [x + 0.065, y - 0.03, 0.075]], 'lit', 'thin')] } })]);
const stern = (x: number, y: number) => [line([[x, y, 0.09], [x, y, -0.09]], 'red')];

const moto = (cans: boolean) => loose(() => [
  ...one([
    ...hoopla(0.67, 0.3), ...hoopla(-0.62, 0.3), ...stick([[0.67, 0.3, 0], [0.5, 0.88, 0]], 0.05, 'end'),
    ...block([[-0.3, 0.26, 0.1], [0.26, 0.26, 0.1], [0.42, 0.86, 0.1], [0.3, 0.92, 0.11], [-0.04, 0.82, 0.12], [-0.94, 0.84, 0.1], [-0.94, 0.68, 0.08], [-0.3, 0.6, 0.1]], { tone: 'end', smooth: [0, 1, 3, 4], edge: { 5: stern(-0.94, 0.75) } }),
  ]),
  ...helm(0.5, 1.03), ...seated(-0.26, 0.84, [0.38, 1.07, 0.3], [0.0, 0.38, 0.2], 'helmet'),
  ...(cans ? both((s) => one(loft([six(-0.62, 0.45, 0.13, 0.13, s * 0.287), six(-0.62, 0.74, 0.13, 0.13, s * 0.287), six(-0.62, 0.86, 0.07, 0.07, s * 0.287)], 'lit'))) : block([[-0.52, 0.93, 0.13], [-0.4, 0.92, 0.13], [-0.27, 1.36, 0.13], [-0.48, 1.3, 0.13]], { tone: 'glass' })),
], 1.98, 1.75);
export const [BIKE_FAR, MILKMAN_FAR] = [moto(false), moto(true)];
export const SCOOTER_FAR = loose(() => [
  ...one([
    ...hoopla(0.68, 0.25), ...hoopla(-0.6, 0.25), ...brick(-0.119, 0.27, 0.24, 0.3, -0.16, 0.16, { tone: 'end' }),
    ...block([[-0.9, 0.56, 0.12], [-0.36, 0.3, 0.17], [-0.12, 0.3, 0.15], [-0.12, 0.78, 0.13], [-0.88, 0.79, 0.12]], { tone: 'top', smooth: [0, 1], edge: { 4: stern(-0.9, 0.68) } }),
  ]),
  ...one([...block([[0.28, 0.26, 0.17], [0.4, 0.3, 0.17], [0.44, 0.8, 0.17], [0.34, 0.96, 0.1], [0.28, 0.9, 0.12]], { tone: 'top', smooth: [2, 3] }), ...helm(0.34, 1.06)]),
  ...seated(-0.22, 0.8, [0.24, 1.08, 0.3], [0.1, 0.34, 0.14], 'helmet'),
  // Her behind him, side-saddle, the end of her saree flying.
  ...one([...loft([six(-0.55, 0.8, 0.14, 0.11), six(-0.55, 1.22, 0.14, 0.12), six(-0.55, 1.31, 0.05, 0.05)], 'lit'), ...stick([[-0.54, 0.88, -0.14], [-0.52, 0.84, -0.36], [-0.48, 0.4, -0.4]], 0.12, 'lit'), ...stick([[-0.7, 1.22, 0.13], [-0.95, 1.12, 0.13], [-1.22, 1.04, 0.15]], 0.06, 'lit')]),
  ...nob(-0.55, 1.31, 'bun'),
], 1.9, 1.7);
export const CYCLE_FAR = loose(() => [
  ...both((s) => put(hoopla(-0.62, 0.34, 0.03, true), 0, [0, 0, s * 0.52])),
  ...one([...hoopla(1.0, 0.34, 0.03, true), ...stick([[1.0, 0.34, 0], [0.79, 1.1, 0]], 0.03, 'end'), ...stick([[0.8, 0.8, 0], [0.4, 0.38, 0], [0.0, 0.46, 0]], 0.03, 'end'), ...brick(0.72, 0.8, 1.1, 1.14, -0.28, 0.28, { tone: 'end' })]),
  ...seated(0.27, 0.93, [0.7, 1.16, 0.26], [0.42, 0.3, 0.18], 'turban'),
  ...block([[-0.98, 0.5, 0.42], [-0.02, 0.5, 0.42], [-0.02, 0.56, 0.42], [-0.42, 0.58, 0.42], [-0.42, 0.9, 0.42], [-0.9, 0.9, 0.42], [-1.04, 1.24, 0.42], [-1.08, 1.24, 0.42]], { tone: 'top', edge: { 7: [-0.22, 0, 0.22].map((z) => patch([[-1.05, 1.08, z], [-1.03, 0.88, z - 0.09], [-1.01, 0.68, z], [-1.03, 0.88, z + 0.09]], 'lit')) } }),
  ...one(arch(-0.52, 1.23, 0.52, 0.03, 42, 180, 5, -0.43, 0.43, 'side', [2, 4])),
], 2.45, 1.85);

/* ── The cycle rickshaw ────────────────────────────────────────────────── */

export const CYCLE = whole(() => {
  const back: Corner[] = [[-0.98, 0.551, 0.43], [-0.905, 0.551, 0.43], [-0.985, 1.2, 0.43], [-1.06, 1.2, 0.43]];
  const pane = (u: number, z: number): P3 => [lerp(-1.06, -0.98, u), lerp(1.2, 0.551, u), z];
  const tube = (list: P3[][], r = 0.018) => list.flatMap((q) => limb(q, r, 'end', 4));
  return [
    ...one(tube([[[0.79, 0.98, 0], [0.77, 0.74, 0]], [[0.76, 0.78, 0], [0.44, 0.36, 0]], [[0.36, 0.88, 0], [0.42, 0.36, 0]], [[0.76, 0.88, 0], [0.38, 0.8, 0]], [[0.4, 0.36, 0], [0.06, 0.42, 0]]])),
    ...one(both((s) => tube([[[0.78, 0.74, s * 0.05], [1.0, 0.34, s * 0.05]]], 0.014))),
    ...one([...tube([[[0.79, 0.99, 0], [0.8, 1.1, 0]]]), ...limb([[0.8, 1.12, -0.14], [0.8, 1.12, 0.14]], 0.014, 'end', 4)]),
    ...both((s) => limb([[0.8, 1.12, s * 0.17], [0.68, 1.125, s * 0.29]], 0.014, 'end', 4)),
    ...loft([hoop(0.16, 0.9, 0, 0.018, 0.09), hoop(0.26, 0.905, 0, 0.022, 0.09), hoop(0.46, 0.91, 0, 0.014, 0.025)], 'glass'),
    ...rider(0.29, 0.93, 0.34, [0.69, 1.165, 0.27], [0.62, 0.9, 0.228], [0.45, 0.26, 0.2], 'top', false, 'turban'),
    // Where you sit: a floor, a box, a cushion, a painted back.
    ...brick(-0.98, 0.0, 0.5, 0.55, -0.42, 0.42, { tone: 'end' }),
    ...brick(-0.9, -0.42, 0.551, 0.84, -0.42, 0.42, { tone: 'top', edge: { 1: [line([[-0.42, 0.59, 0.37], [-0.42, 0.59, -0.37], [-0.42, 0.8, -0.37], [-0.42, 0.8, 0.37]], 'line', true), ...[-0.2, 0, 0.2].map((z) => line([[-0.42, 0.62, z], [-0.42, 0.695, z - 0.07], [-0.42, 0.77, z], [-0.42, 0.695, z + 0.07]], 'line', true))] } }),
    ...brick(-0.9, -0.4, 0.841, 0.92, -0.41, 0.41, { tone: 'lit' }),
    ...block(back, { tone: 'top', edge: { 3: [line([pane(0.08, 0.38), pane(0.08, -0.38), pane(0.92, -0.38), pane(0.92, 0.38)], 'line', true), ...[-0.22, 0, 0.22].map((z) => patch([pane(0.2, z), pane(0.5, z - 0.09), pane(0.8, z), pane(0.5, z + 0.09)], 'lit'))] } }),
    ...both((s) => one([...limb([[-0.93, 1.1, s * 0.46], [-0.5, 1.08, s * 0.46], [-0.42, 0.95, s * 0.46], [-0.42, 0.56, s * 0.46]], 0.016, 'end', 4), ...[[-1.0, 1.46], [-0.72, 1.74], [-0.3, 1.74]].flatMap(([x, y]) => limb([[-0.6, 1.1, s * 0.46], [x, y, s * 0.46]], 0.01, 'end', 4))])),
    ...arch(-0.52, 1.23, 0.52, 0.03, 42, 180, 10, -0.435, 0.435, 'side', [2, 4, 6, 8]),
    ...both((s) => arch(-0.62, 0.34, 0.365, 0.018, 12, 168, 7, s > 0 ? 0.48 : -0.57, s > 0 ? 0.57 : -0.48)),
    ...one([...brick(-0.72, -0.52, 0.36, 0.499, -0.3, 0.3, { tone: 'end' }), ...limb([[-0.62, 0.34, -0.438], [-0.62, 0.34, -0.31]], 0.015, 'end', 4), ...limb([[-0.62, 0.34, 0.31], [-0.62, 0.34, 0.438]], 0.015, 'end', 4), ...limb([[0.025, 0.425, 0], [-0.515, 0.46, 0]], 0.018, 'end', 4)]),
    ...spoked(1.0, 0, 0.34), ...spoked(-0.62, 0.52, 0.34), ...spoked(-0.62, -0.52, 0.34),
    ...wall([0.03, 0.9, 0], [1, 0, 0]), ...walls([0.3, 1.05, 0.155], 0.072), ...both((s) => [...wall([0.4, 1.096, s * 0.25], [0, 1, 0]), ...wall([0.7, 1.142, s * 0.25], [0, 1, 0])]), ...walls([-0.6, 1.1, 0.4425]), ...walls([-0.6, 0.6, 0.478]), ...wall([-0.7, 1.215, 0], [0, 1, 0]),
  ];
}, 2.45, 1.85);

/* ── Standing by the road ──────────────────────────────────────────────── */

type Ball = { at: P3; r: number; stripes?: boolean };
/** A heap of round things: each hides the ones behind it, in as few strokes of the pen as that takes. */
const heap = (balls: Ball[], tone: 'rock' | 'lit'): Solid[] => {
  const [lo, hi] = [Math.min, Math.max].map((f, i) => [0, 1, 2].map((k) => f(...balls.map((b) => b.at[k] + (i ? b.r : -b.r))))) as [P3, P3];
  return brick(lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], {
    ghost: true,
    more: ({ pen, v, w, opacity, k }) => {
      const seen = balls.map((b) => ({ b, t: v.turn(w.pt(b.at)) })).filter((q) => q.t[2] < v.near).sort((p, q) => p.t[2] - q.t[2]).map(({ b, t }) => { const [x, y] = v.flat(t); return { b, x, y, r: b.r * k }; });
      let [batch, d, veins]: [typeof seen, string, string] = [[], '', ''];
      const flush = () => { pen.path(d, tone === 'lit' ? 'lit-line' : 'rock', opacity); pen.path(veins, 'detail', opacity); [batch, d, veins] = [[], '', '']; };
      const n = k > 40 ? 14 : seen.length && seen[0].r > 1.6 ? 8 : 5;
      for (const q of seen) {
        if (batch.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < (p.r + q.r) * 0.97)) flush();
        batch.push(q);
        d += around(steps(0, 360, n).slice(0, n).map((a): P2 => [q.x + q.r * Math.cos(a * DEG), q.y + q.r * Math.sin(a * DEG)]));
        if (q.b.stripes && k > 24) for (const u of [-0.55, 0, 0.55]) veins += `M${steps(-70, 70, 6).map((a) => `${(q.x + q.r * u * Math.cos(a * DEG)).toFixed(1)} ${(q.y + q.r * Math.sin(a * DEG)).toFixed(1)}`).join('L')}`;
      }
      flush();
    },
  });
};
/** Layers of them, each in the hollows of the one below: only the ones there is anything to see of. */
const pile = (x: number, y: number, z: number, r: number, nx: number, nz: number, layers: number, stripes = false): Ball[] => Array.from({ length: layers }, (_, l) => l).flatMap((l) => Array.from({ length: (nx - l) * (nz - l) }, (_, i) => i).flatMap((i): Ball[] => {
  const [a, b] = [i % (nx - l), Math.floor(i / (nx - l))];
  if (l < layers - 1 && a > 0 && b > 0 && a < nx - l - 1 && b < nz - l - 1) return [];
  return [{ at: [x + (a - (nx - l - 1) / 2) * 2 * r, y + r + l * r * 1.42, z + (b - (nz - l - 1) / 2) * 2 * r], r, stripes }];
}));

/** Tea by the road: a tin roof on four poles, the kettle on, somewhere to sit. */
export const STALL = whole(() => {
  const under = (z: number) => 2.16 + (1 - z) * (0.26 / 1.9);
  const ribs = (y: number) => steps(-1.28, 1.28, 18).map((x) => line([[x, under(1) + y, 1], [x, under(-0.9) + y, -0.9]], 'thin'));
  const pole = (x: number, z: number) => limb([[x, 0, z], [x, under(z) - 0.004, z]], 0.028, 'end');
  const seat = (x0: number, x1: number, z0: number, z1: number) => [...brick(x0, x1, 0.4, 0.44, z0, z1, { tone: 'top' }), ...one([x0 + 0.06, x1 - 0.06].flatMap((x) => [z0 + 0.05, z1 - 0.05].flatMap((z) => brick(x - 0.025, x + 0.025, 0, 0.399, z - 0.025, z + 0.025, { tone: 'top' }))))];
  const jar = (x: number, r = 0.08) => [...drum(x, 0.25, 0.882, 1.1, r, 'glass', 10, r, { marks: [line([[x - r * 0.7, 1.02, 0.25 + r], [x - r * 0.2, 0.98, 0.25 + r], [x + r * 0.3, 1.02, 0.25 + r]])] }), ...drum(x, 0.25, 1.101, 1.15, r * 0.8, 'top')];
  return [
    ...prism([[1, 2.16], [1, 2.2], [-0.9, 2.46], [-0.9, 2.42]], -1.35, 1.35, { smooth: false, skin: { 1: ribs(0.04), 3: ribs(0) } }),
    ...[-1.2, 1.2].flatMap((x) => [0.64, -0.75].flatMap((z) => pole(x, z))),
    // The board, in front of the eave.
    ...brick(-0.72, 0.72, 2.1, 2.58, 1.006, 1.04, { tone: 'end', side: [line([[-0.67, 2.14, 0.017], [0.67, 2.14, 0.017], [0.67, 2.54, 0.017], [-0.67, 2.54, 0.017]], 'line', true)], more: (b) => letter(b, 'चाय', [0, 2.24, 1.045], [1, 0, 0], 0.3) }),
    // A sheet for a back wall, a shelf of tins, and him.
    ...brick(-1.16, 1.16, 0.25, 2.1, -0.74, -0.72, { tone: 'side', side: [-0.58, 0, 0.58].map((x) => line([[x, 0.27, 0.01], [x + 0.02, 2.08, 0.01]], 'thin')) }),
    ...brick(-1.0, 1.0, 1.42, 1.45, -0.715, -0.56, { tone: 'top' }), ...[-0.84, -0.62, 0.24, 0.48, 0.72].flatMap((x, i) => drum(x, -0.638, 1.451, i % 2 ? 1.62 : 1.68, 0.07, i % 2 ? 'lit' : 'top', 8)),
    ...put(elder('short'), 90, [-0.2, 0, -0.38]),
    // The counter, its top, the stove and the kettle, glasses, jars of biscuits.
    ...brick(-1.1, 0.85, 0, 0.84, 0, 0.5, { tone: 'top', side: [line([[-1.03, 0.08, 0.25], [0.78, 0.08, 0.25], [0.78, 0.76, 0.25], [-1.03, 0.76, 0.25]], 'line', true), ...[-0.72, 0.47].map((x) => patch([[x, 0.2, 0.25], [x + 0.16, 0.42, 0.25], [x, 0.64, 0.25], [x - 0.16, 0.42, 0.25]], 'lit'))], more: (b) => { letter(b, '₹10', [-0.12, 0.32, 0.505], [1, 0, 0], 0.3); } }),
    ...brick(-1.14, 0.89, 0.841, 0.88, -0.04, 0.56, { tone: 'side' }),
    ...brick(-0.98, -0.56, 0.881, 1.0, 0.1, 0.44, { tone: 'glass', side: [line(disc(-0.77, 0.94, 0.17, 0.03, 'z', 10), 'line', true)] }),
    ...one([
      ...loft([[1.001, 0.11], [1.05, 0.15], [1.13, 0.14], [1.2, 0.08], [1.225, 0.08], [1.25, 0.02]].map(([y, r]) => oval(-0.77, y, 0.27, r, r, 12)), 'lit', { crisp: [3, 4] }),
      ...limb(steps(20, 160, 6).map((a): P3 => [-0.77 + 0.15 * Math.cos(a * DEG), 1.17 + 0.2 * Math.sin(a * DEG), 0.27]), 0.01, 'lit', 4),
    ]),
    ...limb([[-0.612, 1.07, 0.27], [-0.54, 1.11, 0.27], [-0.49, 1.2, 0.27]], [0.032, 0.022, 0.016], 'lit'),
    ...one([0.16, 0.3, 0.44].flatMap((z, i) => [-0.38, -0.27, -0.16].flatMap((x) => drum(x + i * 0.012, z, 0.882, 0.98, 0.03, 'glass', 6, 0.038)))),
    ...[0.12, 0.36, 0.6].flatMap((x) => one(jar(x))),
    // Packets on strings, a bulb, two benches.
    ...one([0.66, 0.78, 0.9, 1.02].flatMap((x, i) => brick(x - 0.045, x + 0.045, 1.62 + (i % 2) * 0.1, under(0.6) - 0.02, 0.595, 0.605, { tone: 'lit', side: [1.8, 1.9, 2.0, 2.1].map((y) => line([[x - 0.045, y, 0.005], [x + 0.045, y, 0.005]])) }))),
    ...one([...limb([[0.05, under(0.62), 0.62], [0.05, 2.0, 0.62]], 0.004, 'glass', 4), ...loft([[2.0, 0.018], [1.96, 0.02], [1.92, 0.042], [1.88, 0.03]].map(([y, r]) => oval(0.05, y, 0.62, r, r)), 'lit')], ({ pen, v, w, opacity, k }) => { if (k > 24) pen.path(steps(-60, 240, 7).map((a) => trace(v, [0.075, 0.12].map((q) => w.pt([0.05 + q * Math.cos(a * DEG), 1.91 - q * Math.sin(a * DEG), 0.62])))).join(''), 'thin', opacity); }),
    ...seat(-1.0, 0.4, 1.3, 1.56), ...seat(1.5, 1.76, 0.0, 1.2),
    ...wall([0, 1, 0.575], [0, 0, 1]), ...wall([1.3, 0.5, 0], [1, 0, 0]), ...wall([0, 0.5, -0.06], [0, 0, 1]), ...wall([0.4, 1.8, 0.62], [1, 0, 0]), ...both((s) => wall([s * 1.165, 1, -0.73], [s, 0, 0])), ...wall([-0.616, 1.1, 0.27], [1, 0, 0]),
  ];
}, 3.1, 2.6);

/** The same far off: a tin roof on its poles, the board, a counter, someone behind it. */
export const STALL_FAR = whole(() => [
  ...prism([[1, 2.16], [1, 2.2], [-0.9, 2.46], [-0.9, 2.42]], -1.35, 1.35, { smooth: false }),
  ...brick(-0.72, 0.72, 2.1, 2.58, 1.006, 1.04, { tone: 'end', more: (b) => letter(b, 'चाय', [0, 2.24, 1.045], [1, 0, 0], 0.3) }),
  ...one([-1.2, 1.2].flatMap((x) => [0.64, -0.75].flatMap((z) => brick(x - 0.028, x + 0.028, 0, 2.15, z - 0.028, z + 0.028, { tone: 'end' })))),
  ...brick(-1.16, 1.16, 0.25, 2.1, -0.72, -0.7, { tone: 'side' }),
  ...brick(-1.0, 1.0, 1.42, 1.62, -0.68, -0.58, { tone: 'lit' }),
  ...brick(-1.1, 0.85, 0, 0.88, 0, 0.5, { tone: 'top', side: [-0.72, 0.47].map((x) => patch([[x, 0.2, 0.25], [x + 0.16, 0.42, 0.25], [x, 0.64, 0.25], [x - 0.16, 0.42, 0.25]], 'lit')) }),
  ...one([...loft([six(-0.77, 0.885, 0.15, 0.15, 0.27), six(-0.77, 1.2, 0.08, 0.08, 0.27)], 'lit'), ...brick(0.04, 0.68, 0.885, 1.12, 0.18, 0.32, { tone: 'glass' })]),
  ...one([...[-0.94, 0.34].flatMap((x) => brick(x - 0.03, x + 0.03, 0, 0.355, 1.34, 1.52, { tone: 'top' })), ...brick(-1.0, 0.4, 0.36, 0.44, 1.3, 1.56, { tone: 'top' })]),
  ...one([...[0.06, 1.14].flatMap((z) => brick(1.54, 1.72, 0, 0.355, z - 0.03, z + 0.03, { tone: 'top' })), ...brick(1.5, 1.76, 0.36, 0.44, 0.0, 1.2, { tone: 'top' })]),
  ...put(passer('elder'), 90, [-0.2, 0, -0.38]),
  ...wall([0, 1, 0.575], [0, 0, 1]), ...wall([1.3, 0.5, 0], [1, 0, 0]), ...wall([0, 0.5, -0.06], [0, 0, 1]),
], 3.1, 2.6, true);

/** Fruit on four cycle wheels, under a big striped umbrella. */
export const CART = whole(() => {
  const shade = [oval(-0.1, 2.5, 0, 0.03, 0.03, 16), oval(-0.1, 2.36, 0, 0.55, 0.55, 16), oval(-0.1, 2.08, 0, 1.08, 1.08, 16), oval(-0.1, 1.98, 0, 1.08, 1.08, 16)];
  const banana = (x: number, z: number, y: number, n: number) => one(steps(0, n - 1, n - 1).flatMap((i) => limb(steps(200, 330, 5).map((a): P3 => [x + 0.17 * Math.cos(a * DEG), y + 0.15 + 0.13 * Math.sin(a * DEG), z + i * 0.068]), [0.012, 0.03, 0.036, 0.036, 0.028, 0.01], 'lit')));
  return [
    ...loft(shade, (n, band) => (band > 2 ? 'end' : Math.round(Math.atan2(n[2], n[0]) / DEG / 22.5) % 2 ? 'lit' : 'top'), { crisp: [2, 3] }),
    ...drum(-0.1, 0, 0.841, 1.976, 0.02, 'end', 6),
    // The bed and its rim, the axles, the handles.
    ...brick(-0.98, 0.98, 0.76, 0.84, -0.54, 0.54, { tone: 'top', side: steps(-0.8, 0.8, 8).map((x) => line([[x, 0.76, 0.54], [x, 0.84, 0.54]], 'thin')) }),
    ...one([...both((s) => brick(s * 0.62 - 0.03, s * 0.62 + 0.03, 0.62, 0.759, -0.4, 0.4, { tone: 'end' })), ...both((s) => limb([[s * 0.62, 0.3, -0.43], [s * 0.62, 0.3, 0.43]], 0.016, 'end', 4))]),
    ...one(both((s) => limb([[-0.985, 0.8, s * 0.4], [-1.3, 0.9, s * 0.4]], 0.02, 'end'))),
    ...heap(pile(-0.57, 0.845, 0, 0.066, 5, 6, 4), 'rock'),
    ...heap(pile(0.2, 0.845, 0, 0.125, 2, 4, 2, true), 'lit'),
    ...banana(0.72, -0.4, 0.87, 5), ...banana(0.72, 0.08, 0.87, 5),
    ...brick(0.02, 0.36, 0.86, 1.0, 0.515, 0.525, { tone: 'end', more: (b) => letter(b, '₹40', [0.19, 0.89, 0.53], [1, 0, 0], 0.12) }),
    ...put(elder(), 90, [0.25, 0, -0.86]),
    ...both((s) => [...spoked(s * 0.62, 0.47, 0.3), ...spoked(s * 0.62, -0.47, 0.3)]),
    ...wall([0, 0.9, -0.6], [0, 0, 1]), ...wall([0.5, 1, 0], [1, 0, 0]), ...wall([0.7, 1, 0], [0, 0, 1]), ...walls([0, 0.4, 0.435]), ...wall([0, 0.3, 0.5], [1, 0, 0]), ...wall([0, 0.3, -0.5], [1, 0, 0]),
  ];
}, 2.3, 2.5);

export const CART_FAR = whole(() => [
  ...one(loft([oval(-0.1, 2.5, 0, 0.03, 0.03, 16), oval(-0.1, 2.36, 0, 0.55, 0.55, 16), oval(-0.1, 2.08, 0, 1.08, 1.08, 16), oval(-0.1, 1.98, 0, 1.08, 1.08, 16)], (n, band) => (band > 2 ? 'end' : Math.round(Math.atan2(n[2], n[0]) / DEG / 22.5) % 2 ? 'lit' : 'top'), { crisp: [2, 3] })),
  ...drum(-0.1, 0, 0.841, 1.976, 0.03, 'end', 4),
  ...one([...both((s) => stick([[-0.985, 0.8, s * 0.4], [-1.3, 0.9, s * 0.4]], 0.02, 'top')), ...brick(-0.98, 0.98, 0.76, 0.84, -0.54, 0.54, { tone: 'top' })]),
  ...loft([six(-0.57, 0.845, 0.33, 0.4), six(-0.57, 1.18, 0.1, 0.12)], 'side'),
  ...one([...loft([six(0.2, 0.845, 0.24, 0.48), six(0.2, 1.14, 0.1, 0.3)], 'lit'), ...brick(0.56, 0.9, 0.845, 0.98, -0.42, 0.42, { tone: 'lit' })]),
  ...put(passer('elder'), 90, [0.25, 0, -0.86]),
  ...both((s) => both((t) => put(hoopla(t * 0.62, 0.3, 0.02, true), 0, [0, 0, s * 0.47]))),
  ...wall([0, 0.9, -0.6], [0, 0, 1]), ...walls([0, 0.4, 0.435]),
], 2.3, 2.5, true);

/** A bus shelter: a curved roof, a bench, the routes on a post. */
export const STOP = whole(() => {
  const roof: [number, number][] = [[1.0, 2.52], [1.0, 2.58], [0.3, 2.72], [-0.4, 2.74], [-0.72, 2.66], [-0.8, 2.52]];
  const bay = (x0: number, x1: number, y0: number, y1: number): P3[] => [[x0, y0, 0.015], [x1, y0, 0.015], [x1, y1, 0.015], [x0, y1, 0.015]];
  return [
    ...prism(roof, -2.15, 2.15, { smooth: true, skin: { 5: [-1.4, -0.7, 0, 0.7, 1.4].map((x) => line([[x, 2.52, 0.98], [x, 2.52, -0.78]], 'thin')) } }),
    ...brick(-2.0, 2.0, 2.4, 2.72, 1.005, 1.04, { tone: 'end', more: (b) => { letter(b, 'बस स्टॉप', [-1.0, 2.48, 1.045], [1, 0, 0], 0.2); letter(b, 'BUS STOP', [0.95, 2.49, 1.045], [1, 0, 0], 0.19); } }),
    ...one(both((s) => limb([[s * 1.86, 0, -0.62], [s * 1.86, 2.517, -0.62]], 0.045, 'top'))),
    ...one(both((s) => limb([[s * 1.86, 2.1, -0.55], [s * 1.86, 2.45, 0.5]], 0.03, 'top'))),
    // The back: two panes and the timetable.
    ...brick(-1.8, 1.8, 0.2, 2.2, -0.635, -0.605, { tone: 'glass', side: [line([[-0.62, 0.2, 0.015], [-0.62, 2.2, 0.015]]), line([[0.62, 0.2, 0.015], [0.62, 2.2, 0.015]]), patch(bay(0.8, 1.62, 0.7, 2.0), 'top'), ...[[-1.55, 0.6], [-1.0, 0.6], [-0.3, 0.6]].map(([x, y]) => line([[x, y, 0.015], [x + 0.4, y + 1.2, 0.015]], 'thin')), patch(bay(0.88, 1.54, 1.72, 1.92), 'lit'), ...steps(0.82, 1.6, 6).map((y) => line([[0.88, y, 0.015], [1.54, y, 0.015]], 'thin')), line([[1.12, 0.82, 0.015], [1.12, 1.6, 0.015]], 'thin')] }),
    ...brick(-1.35, 0.95, 0.42, 0.47, -0.42, -0.02, { tone: 'top', edge: { 2: [-0.32, -0.22, -0.12].map((z) => line([[-1.35, 0.47, z + 0.22], [0.95, 0.47, z + 0.22]], 'thin')) } }), ...one([-1.15, 0.75].flatMap((x) => brick(x - 0.03, x + 0.03, 0, 0.419, -0.36, -0.08, { tone: 'top' }))),
    // The post, and which buses stop.
    ...limb([[2.55, 0, 0.5], [2.55, 2.5, 0.5]], 0.03, 'top'),
    ...brick(2.25, 2.85, 1.5, 2.42, 0.535, 0.56, { tone: 'end', side: [patch([[2.25, 2.14, 0.0125], [2.85, 2.14, 0.0125], [2.85, 2.42, 0.0125], [2.25, 2.42, 0.0125]], 'top'), ...[1.72, 1.93].map((y) => line([[2.31, y, 0.0125], [2.79, y, 0.0125]], 'thin'))], more: (b) => { ['47', '110', '9A'].forEach((t, i) => letter(b, t, [2.55, 1.98 - i * 0.21, 0.565], [1, 0, 0], 0.15)); letter(b, 'BUS', [2.55, 2.21, 0.565], [1, 0, 0], 0.17); } }),
  ];
}, 5, 2.75);

/** She was here before the road. */
export const COW = whole(() => {
  const trunk = [[-0.9, 0.43, 0.12, 0.11], [-0.84, 0.42, 0.22, 0.21], [-0.7, 0.4, 0.31, 0.29], [-0.45, 0.4, 0.345, 0.345], [-0.12, 0.4, 0.35, 0.36], [0.16, 0.415, 0.34, 0.325], [0.34, 0.44, 0.31, 0.255], [0.43, 0.47, 0.27, 0.19]].map(([x, y, h, w]) => hoop(x, y, 0, h, w, 14));
  const at = over(trunk);
  const run = (v0: number, d0: number, v1: number, d1: number) => line(steps(0, 1, 8).map((t) => at(lerp(v0, v1, t) - 0.5 * Math.sin(t * Math.PI), lerp(d0, d1, t))));
  const neck = [hoop(0.435, 0.5, 0, 0.28, 0.15, 12), hoop(0.53, 0.6, 0, 0.225, 0.125, 12), hoop(0.64, 0.72, 0, 0.175, 0.105, 12), hoop(0.75, 0.83, 0, 0.14, 0.09, 12)];
  const collar = over(neck);
  const band = (v: number) => line(steps(15, 375, 12).map((d) => collar(v, d)));
  const face = [hoop(0.0, 0.12, 0, 0.115, 0.09, 12), hoop(0.05, 0.125, 0, 0.13, 0.108, 12), hoop(0.14, 0.11, 0, 0.12, 0.1, 12), hoop(0.27, 0.05, 0, 0.085, 0.07, 12), hoop(0.35, 0.015, 0, 0.08, 0.074, 12), hoop(0.4, 0.0, 0, 0.065, 0.062, 12), hoop(0.42, -0.005, 0, 0.035, 0.035, 12)];
  const f = over(face);
  const leg = (path: P3[], r: number[]) => limb(path, r, 'top', 10);
  return [
    ...loft(trunk, 'top', { marks: [run(5.6, 62, 5.6, -40), run(5.6, 118, 5.6, 220)] }),
    ...loft([[0.2, 0.772, 0.2, 0.11], [0.19, 0.83, 0.175, 0.1], [0.165, 0.885, 0.12, 0.07], [0.14, 0.912, 0.05, 0.03]].map(([x, y, a, b]) => oval(x, y, 0, a, b, 12)), 'top'),
    ...loft(neck, 'top', { marks: [band(1.6), band(1.75)] }),
    ...loft([[0.6, 0.03], [0.555, 0.045], [0.505, 0.052]].map(([y, r]) => oval(0.72, y, 0, r, r, 10)), 'lit', { crisp: [2] }),
    // The head, turned to see who is coming.
    ...put([
      ...loft(face, (_, b) => (b > 2 ? 'end' : 'top'), { marks: [
        line(steps(-15, 195, 7).map((d) => f(3, d))),
        ...both((s) => { const d = (a: number) => (s > 0 ? a : 180 - a); return [patch([f(1.62, d(30)), f(1.8, d(38)), f(2.05, d(36)), f(2.2, d(26)), f(2.0, d(20)), f(1.75, d(22))], 'glass'), line([f(4.6, d(25)), f(5.2, d(38))])]; }),
      ] }),
      ...both((s) => limb([[0.03, 0.2, s * 0.118], [0.01, 0.19, s * 0.19], [-0.01, 0.14, s * 0.28], [-0.02, 0.08, s * 0.33]], [[0.025, 0.02], [0.06, 0.018], [0.05, 0.016], [0.015, 0.01]], 'end', 8)),
      ...both((s) => limb([[0.05, 0.262, s * 0.05], [0.04, 0.295, s * 0.1], [0.045, 0.34, s * 0.14], [0.065, 0.385, s * 0.145], [0.09, 0.415, s * 0.12]], [0.032, 0.03, 0.024, 0.015, 0.004], 'lit', 8)),
    ], 28, [0.795, 0.83, 0.02]),
    // Legs folded under, a tail laid round.
    ...both((s) => leg([[0.445, 0.12, s * 0.12], [0.6, 0.115, s * 0.14], [0.74, 0.09, s * 0.155], [0.8, 0.06, s * 0.16]], [0.07, 0.075, 0.06, 0.035])),
    ...both((s) => limb([[-0.5, 0.3, s * 0.375], [-0.5, 0.29, s * 0.42], [-0.5, 0.28, s * 0.455], [-0.5, 0.27, s * 0.475]], [[0.27, 0.27], [0.26, 0.255], [0.2, 0.2], [0.1, 0.1]], 'top', 16)),
    ...both((s) => leg([[-0.225, 0.1, s * 0.43], [-0.08, 0.075, s * 0.44], [0.06, 0.055, s * 0.44], [0.12, 0.045, s * 0.435]], [0.07, 0.055, 0.048, 0.03])),
    ...limb([[-0.945, 0.52, 0], [-0.985, 0.4, 0.03], [-0.995, 0.22, 0.1], [-0.97, 0.08, 0.24], [-0.9, 0.04, 0.4], [-0.82, 0.045, 0.54], [-0.74, 0.04, 0.62]], [0.03, 0.024, 0.02, 0.02, 0.022, 0.038, 0.012], 'end', 8),
    ...wall([0.4325, 0.5, 0], [1, 0, 0]), ...walls([-0.4, 0.3, 0.3685]), ...both((s) => wall([-0.2275, 0.3, s * 0.43], [1, 0, 0])), ...wall([-0.905, 0.4, 0], [1, 0, 0]), ...wall([0, 0.7625, 0], [0, 1, 0]), ...wall([0.665, 0.565, 0], [-0.8336, 0.5524, 0]),
  ];
}, 2.3, 1.35);

/** The one that makes everyone slow down: painted tin on castors. */
export const BARRICADE = whole(() => {
  const face = (pts: [number, number][]) => pts.map(([x, y]): P3 => [x, y, 0.02]);
  const slant = (y0: number, y1: number) => steps(-0.92, 0.7, 8).map((x) => patch(face([[x, y0], [x + 0.1, y0], [x + 0.2, y1], [x + 0.1, y1]]), 'lit'));
  const leg = (x: number) => [...limb([[x, 0.12, -0.34], [x, 0.12, 0.34]], 0.02, 'end', 4), ...limb([[x, 0.14, 0.32], [x, 0.7, 0.035]], 0.014, 'end', 4), ...limb([[x, 0.14, -0.32], [x, 0.7, -0.035]], 0.014, 'end', 4)];
  return [
    ...brick(-0.95, 0.95, 0.36, 1.2, -0.02, 0.02, {
      tone: 'end',
      side: [...slant(1.02, 1.17), ...slant(0.39, 0.54), line(face([[-0.95, 0.99], [0.95, 0.99]])), line(face([[-0.95, 0.57], [0.95, 0.57]]))],
      more: (b) => { letter(b, 'SLOW', [0, 0.655, 0.025], [1, 0, 0], 0.34); letter(b, 'SLOW', [0, 0.655, -0.025], [-1, 0, 0], 0.34); },
    }),
    ...one([-0.78, 0.78].flatMap(leg)),
    ...one([-0.78, 0.78].flatMap((x) => [-0.3, 0.3].flatMap((z) => block(steps(0, 315, 7).map((a): Corner => [0.048 * Math.cos(a * DEG), 0.048 + 0.048 * Math.sin(a * DEG), 0.02]), { tone: 'glass', smooth: [0, 1, 2, 3, 4, 5, 6, 7] }).flatMap((q) => put([q], 0, [x, 0, z]))))),
  ];
}, 1.9, 1.2);

/* ── The metro, over the road ──────────────────────────────────────────── */

/** One span of it, on the one pier under its middle. Set them 24 m apart. */
export const VIADUCT = whole(() => {
  const deck: [number, number][] = [[2.1, 9], [4.2, 9.66], [4.75, 9.74], [4.75, 10], [-4.75, 10], [-4.75, 9.74], [-4.2, 9.66], [-2.1, 9]];
  const [girder] = prism(deck, -12, 12, { skin: Object.fromEntries([0, 6].map((i) => [i, steps(-9, 9, 6).map((x) => line([[x, deck[i][1], deck[i][0]], [x, deck[i + 1][1], deck[i + 1][0]]], 'thin'))])) });
  girder.faces.forEach((f) => { f.tone = f.n[1] < -0.2 ? 'end' : 'side'; });
  const shaft = (n: P3) => (Math.abs(n[0]) > 0.75 ? 'end' : 'side');
  return [
    girder,
    ...both((s) => brick(-12, 12, 10.001, 10.6, s > 0 ? 4.55 : -4.75, s > 0 ? 4.75 : -4.55, { tone: 'side', side: steps(-9, 9, 6).map((x) => line([[x, 10.001, 0.1], [x, 10.6, 0.1]], 'thin')) })),
    ...loft([oval(0, 0, 0, 0.95, 0.95, 16), oval(0, 6.9, 0, 0.9, 0.9, 16), oval(0, 7.8, 0, 0.92, 1.3, 16), oval(0, 8.6, 0, 1.0, 2.05, 16), oval(0, 8.99, 0, 1.0, 2.05, 16)], shaft, { crisp: [3] }),
  ];
}, 24, 10.6);

/** Three coaches, a cab at each end. The floor is 11 m up; the track is yours to choose across the deck. */
export const METRO = whole(() => {
  const W = 1.45;
  /** Half its section, wheels to roof, and all of it at some x: `rake` leans the top back. */
  const half: [number, number][] = [[1.3, 10.5], [W, 10.78], [W, 13.15], [1.36, 13.75], [1.0, 14.12], [0.4, 14.27]];
  const round12 = [...half, ...[...half].reverse().map(([z, y]): [number, number] => [-z, y])];
  const slice = (x: number, wide: number, low: number, high: number, rake = 0): Ring => round12.map(([z, y]) => { const h = lerp(low, high, (y - 10.5) / 3.77); return [x - rake * (h - 10.5), h, z * wide]; });
  const coach = (x0: number, x1: number) => {
    const doors = [0.14, 0.38, 0.62, 0.86].map((u) => lerp(x0, x1, u));
    const gaps = [x0 - 0.5, ...doors, x1 + 0.5];
    const box = (z: number, a: number, b: number, y0: number, y1: number): P3[] => [[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]];
    const wallOf = (z: number) => [
      patch(box(z, x0 + 0.05, x1 - 0.05, 11.2, 11.42), 'lit', 'thin'),
      ...gaps.slice(1).map((b, i) => glazed(box(z, gaps[i] + 0.95, b - 0.95, 11.85, 12.85))),
      ...doors.flatMap((d) => [line(box(z, d - 0.7, d + 0.7, 10.95, 13.05), 'line', true), line([[d, 10.95, z], [d, 13.05, z]]), glazed(box(z, d - 0.55, d - 0.12, 11.85, 12.8)), glazed(box(z, d + 0.12, d + 0.55, 11.85, 12.8))]),
    ];
    const [q] = prism(round12, x0, x1, { skin: { 1: wallOf(W), 9: wallOf(-W) } });
    const beam = (a: number, b: number, y0: number, y1: number, z: number, tone: Skin) => brick(a, b, y0, y1, -z, z, { tone });
    return [q, ...one([...beam(x0 + 1.4, x0 + 4.4, 10.08, 10.49, 1.15, 'glass'), ...beam(x0 + 7, x1 - 7, 10.2, 10.49, 1.1, 'glass'), ...beam(x1 - 4.4, x1 - 1.4, 10.08, 10.49, 1.15, 'glass')]), ...one([...beam(x0 + 3, x0 + 6.4, 14.275, 14.55, 0.8, 'end'), ...beam(x1 - 6.4, x1 - 3, 14.275, 14.55, 0.8, 'end')])];
  };
  /** The cab: drawn in and laid back, all windscreen above, lamps below. */
  const cab = (behind: boolean): Solid[] => {
    const rings = [slice(31, 1, 10.5, 14.27), slice(32.1, 0.985, 10.5, 14.2, 0.03), slice(32.9, 0.93, 10.5, 14.02, 0.12), slice(33.25, 0.8, 10.62, 13.8, 0.2)];
    const front = (z: number, y: number): P3 => [33.25 - 0.2 * (y - 10.5), y, z];
    const lamp = (s: number) => [front(s * 0.62, 11.28), front(s * 1.04, 11.34), front(s * 1.04, 11.52), front(s * 0.62, 11.46)];
    return loft(rings, (n) => (n[1] > 0.6 ? 'top' : n[0] > 0.6 ? 'end' : 'side'), { crisp: [0, 3], marks: [
      glazed([front(-1.02, 11.95), front(1.02, 11.95), front(1.0, 13.2), front(0.62, 13.52), front(-0.62, 13.52), front(-1.0, 13.2)]),
      ...both((s) => [behind ? line(lamp(s), 'red', true) : patch(lamp(s), 'lit')]), line([front(-1.1, 11.0), front(1.1, 11.0)]),
      ...both((s) => [glazed([[31.35, 11.9, s * W * 0.997], [31.95, 11.9, s * W * 0.989], [31.95, 12.85, s * W * 0.989], [31.35, 12.85, s * W * 0.997]])]),
    ] });
  };
  return [
    ...coach(11.2, 30.99), ...coach(-10.9, 10.9), ...coach(-30.99, -11.2), ...both((s) => brick(s > 0 ? 10.91 : -11.19, s > 0 ? 11.19 : -10.91, 10.7, 13.7, -1.05, 1.05, { tone: 'glass' })),
    ...cab(false), ...put(cab(true), 180, [0, 0, 0]),
  ];
}, 66.5, 14.55);
