/**
 * Inside the small plane, after a two-seater of its kind: one board from side to
 * side with three screens in it, a stick on the floor before either seat, and a
 * padded console between the two. It is put together in the metres of the cars'
 * cabins, with the screen where they have theirs, so that the film's camera
 * knows its way in it; and it is moved into the plane from there. The plane
 * round it is `plane.ts`'s own, with the middle out.
 */

import type { Key } from '../film';
import { CABIN, DOOR, GLASS, INSIDE, partsRound, turnTo } from '../plane';
import { across, block, brick, line, model, over, paint, patch, planeOf, type Brush, type Face, type Mark, type Model, type Skin, type Solid } from '../solid';
import { clamp, DEG, face, hull, lens, lerp, part, poly, trace, type Ink, type P2, type P3 } from '../stage';
import { cast, DASH_X, display, live, on, polar, readings, round, screenOf, seam, sheet, soft, sweep } from './cabin';
import { area, cutOut, draw, hole, round as ring, shell, type Drawn, type Station } from './shell';

/** From the cabins' metres to the plane's. */
const SHIFT: P3 = [0.36, -1.085, 0];
const moved = ([x, y, z]: P3): P3 => [x + SHIFT[0], y + SHIFT[1], z + SHIFT[2]];
/** The same brush for what is in the cabins' metres. */
const shifted = (b: Brush): Brush => {
  const pt = (p: P3) => b.w.pt(moved(p));
  return { ...b, w: { ...b.w, pt }, l: lens(b.v, pt), eye: [b.eye[0] - SHIFT[0], b.eye[1] - SHIFT[1], b.eye[2] - SHIFT[2]] };
};

/* ── Made with ─────────────────────────────────────────────────────────── */

/** The outline round some points, on the screen: all there is to see of something round. */
const rim = ({ v, w }: Brush, pts: P3[]): string => {
  const q = pts.map((p) => v.turn(w.pt(p)));
  return q.some((p) => p[2] > v.near) ? '' : poly(hull(q.map((p): P2 => { const [x, y] = v.flat(p); return [x, y]; })));
};
const hoop = ([x, y, z]: P3, r: number, n = 10): P3[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y, z + r * Math.sin((i / n) * 2 * Math.PI)]);
/** Half an outline from the middle outwards, and the same on the other side: from the left to the right. */
const whole = (half: P2[]): P2[] => [...half.map(([z, y]): P2 => [-z, y]).reverse().slice(0, half[0][0] ? undefined : -1), ...half];
/** A flat side turned away from a place. */
const away = (pts: P3[], from: P3, tone: Skin, strokes: Face['strokes'] = []): Face => { const f = planeOf(pts); const q = over(from, f) > 0 ? [...pts].reverse() : pts; return { ...planeOf(q), pts: q, tone, strokes, fills: [] }; };
/** Faces leaning back by so many degrees, about a line across the cabin. */
const lean = (faces: Face[], [px, py]: P2, a: number): Face[] => {
  const [c, s] = [Math.cos(a * DEG), Math.sin(a * DEG)];
  const dir = ([x, y, z]: P3): P3 => [x * c - y * s, x * s + y * c, z];
  const pt = ([x, y, z]: P3): P3 => { const q = dir([x - px, y - py, z]); return [q[0] + px, q[1] + py, q[2]]; };
  const plane = ({ n, d }: { n: P3; d: number }) => { const [m, p] = [dir(n), pt([n[0] * d, n[1] * d, n[2] * d])]; return { n: m, d: m[0] * p[0] + m[1] * p[1] + m[2] * p[2] }; };
  return faces.map((f) => ({ ...f, ...plane(f), pts: f.pts.map(pt), strokes: f.strokes.map((t) => ({ ...t, pts: t.pts.map(pt), edge: t.edge && plane(t.edge) })), fills: f.fills.map((t) => ({ ...t, pts: t.pts.map(pt) })) }));
};
/** Something that draws itself, in the box it takes up. */
const lump = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, more: (b: Brush) => void): Solid => ({ ...brick(x0, x1, y0, y1, z0, z1, { ghost: true })[0], more });
/** For both seats. */
const SEATS = [-0.27, 0.27];

/* ── The cabin, with the middle out ────────────────────────────────────── */

const LOW = GLASS[0].pts.slice(1, 7);
const [TOP] = [GLASS[0].pts[0][1]];
const pairOf = (half: P2[]): Drawn => hole('top', hull([...half, ...half.map(([x, z]): P2 => [x, -z])]), { one: true });
/** The glass of the back window, and with it the bar down its middle, so that nothing is in the camera's way; and the opening itself, that leaves a post between it and the windows at the side. */
const [BACK, WAY_IN] = [pairOf(GLASS[4].pts), pairOf([[-0.855, 0.31], [-0.945, 0.337], [-1.31, 0.131], [-1.355, 0.025]])];
const SIDES = GLASS.slice(1, 4);
/** The last window at the side: its opening ends under the edge of the back, or that would be cut into as well. */
const QUARTER = hole('side', [[-0.69, 0.425], [-0.74, 0.278], [-0.806, 0.13], [-0.9, 0.02], [-1.204, 0.046], [-1.31, 0.09], [-0.88, 0.374], [-0.83, 0.416]]);
const HOLES: Drawn[] = [...LOW.slice(1).map((q, i) => hole('front', [LOW[i], q, [q[0], TOP], [LOW[i][0], TOP]], { one: true })), SIDES[0], SIDES[1], QUARTER, WAY_IN];
/** On the inside of its walls: the doors, a pocket in each, and a handle. */
const LINING: Drawn[] = [
  area('side', [[0.45, 0.06], [0.45, -0.275], [0.38, -0.292], [-0.475, -0.292], [-0.552, -0.25], [-0.605, -0.135], [-0.622, 0.06]], 'side'), DOOR[0],
  ...([[-0.1, 0.12], [0.145, 0.365]] as P2[]).flatMap(([a, b]) => [
    area('side', [[a, -0.13], [b, -0.13], [b + 0.004, -0.205], [b - 0.008, -0.24], [b - 0.036, -0.258], [a + 0.036, -0.258], [a + 0.008, -0.24], [a - 0.004, -0.205]], 'top'),
    area('side', [[a - 0.004, -0.102], [b + 0.004, -0.102], [b + 0.004, -0.13], [a - 0.004, -0.13]], 'end'),
  ]),
  area('side', ring(0.29, -0.012, 0.064, 0.028, 16), 'top'), area('side', [[0.25, -0.02], [0.338, -0.022], [0.338, -0.006], [0.25, 0]], 'lit'),
];
/** One section more than it has, half way along the doors: a pane that only just reached onto a face as long as they are would not be cut out of it. */
const SECTIONS: Station[] = CABIN.flatMap((a, i): Station[] => {
  const b = CABIN[i + 1];
  const [x, ...ring] = a;
  return i === 2 ? [a, [lerp(x, b[0], 0.55), ...ring.map(([y, z], j): [number, number] => { const [v, w] = b[j + 1] as [number, number]; return [lerp(y, v, 0.55), lerp(z, w, 0.55)]; })]] : [a];
});
const walls = (at = SECTIONS) => shell({ at, lines: [], ends: ['seam', 'seam'] });
/** Its skin from inside and from outside, and the panes that are out of it: as it is when it is shut, so that nothing is seen to change. */
const skins = () => {
  const under = walls().flatMap((s) => s.faces.filter((f) => f.n[1] < -0.5));
  const cut = cutOut(walls(), HOLES).flatMap((s) => s.faces);
  const inward = (f: Face) => over([0, 0, 0], f) > 0;
  /** Along the foot of the windscreen: from inside the hood ends there, and has a line of its own. */
  const foot = ([, y, z]: P3) => LOW.slice(1).some(([c, d], i) => { const [a, b] = LOW[i]; const m = Math.hypot(c - a, d - b); return z > a - 1e-3 && z < c + 1e-3 && Math.abs((c - a) * (y - b) - (d - b) * (z - a)) / m < 1e-3; });
  const inner = [...cut.filter(inward), ...under.map((f): Face => ({ ...f, n: [-f.n[0], -f.n[1], -f.n[2]], d: -f.d, pts: [...f.pts].reverse(), strokes: [], tone: 'end' }))].map((f): Face => ({ ...f, strokes: f.strokes.filter((t) => !t.pts.every(foot)), tone: f.n[0] < -0.9 || f.n[1] > 0.5 ? 'top' : f.n[1] < -0.9 ? 'side' : 'end' }));
  const panes = draw(walls(), [GLASS[0], ...SIDES, BACK]).flatMap((s) => s.faces.flatMap((f) => f.fills.map((q, i): Face => {
    const pts = planeOf(q.pts).n[0] * f.n[0] + planeOf(q.pts).n[1] * f.n[1] + planeOf(q.pts).n[2] * f.n[2] < 0 ? [...q.pts].reverse() : q.pts;
    // The outline of the cabin runs on over them.
    return { n: f.n, d: f.d, pts, tone: f.tone, strokes: i ? [] : f.strokes.filter((t) => t.edge), fills: [] };
  })));
  draw([{ faces: inner }], LINING);
  const outer = cut.filter((f) => !inward(f)).concat(under);
  draw([{ faces: outer }], DOOR);
  draw([{ faces: panes }], [...GLASS, ...INSIDE, ...DOOR]);
  return { inner, outer, panes };
};

/* ── The board ─────────────────────────────────────────────────────────── */

/** Where its face is. */
const FACE = DASH_X + 0.005;
/** How far the hood over it comes out: at its ends it runs back into it. */
const lipAt = (z: number) => lerp(DASH_X - 0.052, FACE - 0.003, part(Math.abs(z), 0.26, 0.474) ** 1.6);
/** Half of it, from the middle outwards: along the top, then down the side, round and in to the console. */
const ARCH: P2[] = [[0, 1.27], [0.15, 1.266], [0.27, 1.254], [0.37, 1.231], [0.43, 1.2], [0.463, 1.155], [0.476, 1.09]];
const FLANK: P2[] = [[0.475, 1.0], [0.462, 0.948], [0.425, 0.916], [0.36, 0.9], [0.24, 0.892], [0.18, 0.872], [0.146, 0.83], [0.129, 0.77], [0.121, 0.68], [0.118, 0.49]];
/** Where the hood ends: all along the foot of the windscreen, for every corner of the arch one. */
const SILL: P3[] = [[0.515, 1.311, 0], [0.515, 1.311, 0.155], [0.498, 1.285, 0.27], [0.472, 1.26, 0.372], [0.372, 1.241, 0.455], [0.317, 1.213, 0.477], [0.2, 1.19, 0.487]];
/** Closer in by so much all round. */
const inset = (half: P2[], by: number): P2[] => half.map(([z, y], i) => {
  const [a, b] = [half[Math.max(0, i - 1)], half[Math.min(half.length - 1, i + 1)]];
  const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return i ? [z + ((b[1] - a[1]) / m) * by, y - ((b[0] - a[0]) / m) * by] : [0, y - by];
});

/** What it is doing: as somebody says it is, or as it is drawn. */
const flight = ({ w }: Brush) => {
  if (live.fly) return live.fly;
  const [f, r, u] = [w.dir([1, 0, 0]), w.dir([0, 0, 1]), w.dir([0, 1, 0])];
  return { pitch: Math.asin(clamp(f[1], -1, 1)) / DEG, bank: Math.atan2(-r[1], u[1]) / DEG, high: Math.max(0, w.pt([0, 0, 0])[1]), heading: Math.atan2(f[2], f[0]) / DEG };
};
const [low, high] = [1.0, 1.178];
/** The large screen: how it lies in the air, how fast it is, how high, and where to; and three small dials down its side. */
const flying = (b: Brush, x: number, z0: number, z1: number) => {
  const s = sheet(b, x);
  const { pitch, bank, high: up, heading } = flight(b);
  const { pace, page } = readings();
  const m0 = z0 + 0.044;
  const [cz, cy] = [(m0 + z1) / 2, low + 0.118];
  const box: P2[] = [[m0, low], [z1, low], [z1, high], [m0, high]];
  const [c, n] = [Math.cos(bank * DEG), Math.sin(bank * DEG)];
  /** A place on the sky: along the horizon, and degrees over it. */
  const sky = (a: number, d: number): P2 => { const y = (d - pitch) * 0.0026; return [cz + a * c - y * n, cy + a * n + y * c]; };
  const inBox = ([z, y]: P2) => z > m0 + 0.002 && z < z1 - 0.002 && y > low + 0.002 && y < high - 0.002;
  const under = ([z, y]: P2) => (y - cy) * c - (z - cz) * n + pitch * 0.0026 < 0;
  const ground = box.flatMap((p, i): P2[] => {
    const q = box[(i + 1) % 4];
    if (under(p) === under(q)) return under(p) ? [p] : [];
    const f = (e: P2) => (e[1] - cy) * c - (e[0] - cz) * n + pitch * 0.0026;
    const t = f(p) / (f(p) - f(q));
    const mid: P2 = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
    return under(p) ? [p, mid] : [mid];
  });
  const dials = [0.032, 0.089, 0.146].map((y): P2 => [z0 + 0.0215, low + y]);
  s.fills([box, ...dials.map(([z, y]) => round(z, y, 0.0185))], 'glass');
  if (ground.length > 2) s.fills([ground], 'side');
  const rungs = [-20, -15, -10, -5, 5, 10, 15, 20].map((d): P2[] => { const l = d % 10 ? 0.01 : 0.02; return [sky(-l, d), sky(l, d)]; }).filter((l) => l.every(inBox));
  s.lines(rungs, 'thin');
  if (ground.length > 2 && ground.length < 6) { const cutAt = ground.filter((p) => !box.includes(p)); if (cutAt.length === 2) s.lines([cutAt], 'line'); }
  // What stays: the wings, the arc of the bank, and the frame of all of it.
  const D: P2 = [cz, low + 0.038];
  s.fills([round(D[0], D[1], 0.033, 24)], 'glass');
  const tick = (a: number, r0: number, r1: number) => [polar(cz, cy, r0, a), polar(cz, cy, r1, a)];
  s.lines([
    [[cz - 0.034, cy], [cz - 0.014, cy], [cz - 0.008, cy - 0.006]], [[cz + 0.034, cy], [cz + 0.014, cy], [cz + 0.008, cy - 0.006]],
    round(D[0], D[1], 0.033, 24).concat([polar(D[0], D[1], 0.033, 0)]),
    ...[0, 1, 2, 3].map((i) => { const a = 90 + heading + i * 90; return [polar(D[0], D[1], 0.022, a), polar(D[0], D[1], 0.031, a)]; }),
    ...dials.map(([z, y]) => sweep(z, y, 0.0155, -40, 220, 14)),
  ]);
  s.lines([
    ...[30, 60, 90, 120, 150].map((a) => tick(a, 0.05, 0.055)), sweep(cz, cy, 0.05, 30, 150, 12),
    ...Array.from({ length: 12 }, (_, i) => 90 + heading + i * 30).map((a) => [polar(D[0], D[1], 0.027, a), polar(D[0], D[1], 0.031, a)]),
    ...dials.flatMap(([z, y]) => [-40, 25, 90, 155, 220].map((a) => [polar(z, y, 0.0125, a), polar(z, y, 0.0155, a)])),
  ], 'thin');
  const share = [pace, 0.62 + 0.03 * Math.sin(live.t * 1.7), clamp(0.3 + page * 0.5)];
  s.lines([...dials.map(([z, y], i) => [[z, y] as P2, polar(z, y, 0.0135, 220 - 260 * share[i])]), [polar(D[0], D[1], 0.006, 90), polar(D[0], D[1], 0.024, 90)]], 'red');
  s.fills([[polar(cz, cy, 0.049, 90 + bank), polar(cz, cy, 0.041, 86 + bank), polar(cz, cy, 0.041, 94 + bank)]], 'red-fill');
  const tags: [text: string, z: number, unit: string][] = [[`${Math.round(live.speed)}`, m0 + 0.019, 'km/h'], [`${Math.round(up)}`, z1 - 0.019, 'm']];
  s.fills(tags.map(([, z]) => soft(z - 0.0175, z + 0.0175, cy - 0.009, cy + 0.009, 0.002)), 'glass-line');
  for (const [text, z, unit] of tags) { s.say(text, [z, cy - 0.0052], 0.0145); s.say(unit, [z, cy - 0.021], 0.0082, 'mono'); }
};
/** The small one: how much of the page is behind you. */
const progress = (b: Brush, x: number, z: number, y: number, r: number) => {
  const s = sheet(b, x);
  const { page, percent } = readings();
  s.lines([sweep(z, y, r, 0, 360, 28)], 'thin');
  if (page > 0.004) s.lines([sweep(z, y, r, 90, 90 - 360 * page, 26)], 'red');
  s.say(percent, [z, y - r * 0.22], r * 0.72);
  s.say('% of page', [z, y - r * 0.62], r * 0.25, 'mono');
};
/** A round one with two hands: how high it is, in hundreds and in thousands. */
const altimeter = (b: Brush, x: number, z: number, y: number, r: number) => {
  const s = sheet(b, x);
  const { high: up } = flight(b);
  const hand = (share: number, q: number, w: number): P2[] => { const a = 90 - 360 * share; return [polar(z, y, r * 0.16, a + 180), polar(z, y, r * q * 0.72, a + w), polar(z, y, r * q, a), polar(z, y, r * q * 0.72, a - w)]; };
  s.fills([round(z, y, r, 24)], 'glass');
  s.lines(Array.from({ length: 10 }, (_, i) => [polar(z, y, r * 0.74, 90 - i * 36), polar(z, y, r * 0.92, 90 - i * 36)]));
  s.lines(Array.from({ length: 50 }, (_, i) => i).filter((i) => i % 5).map((i) => [polar(z, y, r * 0.84, 90 - i * 7.2), polar(z, y, r * 0.92, 90 - i * 7.2)]), 'thin');
  s.fills([hand(up / 1000, 0.52, 9)], 'lit');
  s.fills([hand((up % 100) / 100, 0.84, 4)], 'red-fill');
  s.fills([round(z, y, r * 0.09, 10)], 'lit');
};

/** All that is before the seats, in the order it stands from there: pedals, board, what is on it, and the hood over that. */
const front = (shape: number): Solid => {
  const s = screenOf(shape);
  const wide = shape >= 1;
  /** Next to the screen in the middle. */
  const edge = s.wide / 2 + 0.028;
  // A tall screen lifts the hood over it.
  const crown = Math.max(0, s.at[1] + s.high / 2 + 0.03 - 1.27);
  const arch = ARCH.map(([z, y]): P2 => [z, y + crown * (1 - part(z, 0.12, 0.44))]);
  /** The edge of the hood, and under it that of its brow, which is thickest in the middle. */
  const edges = [arch, arch.map(([z, y]): P2 => [z * 0.99, y - lerp(0.028, 0.008, part(z, 0.2, 0.476))])].map((l) => whole(l).map(([z, y]): P3 => [lipAt(z), y, z]));
  const sill = [...SILL.slice(1).map(([x, y, z]): P3 => [x, y, -z]).reverse(), ...SILL];
  const between = (a: P3[], b: P3[], from: P3, tone: Skin, lines: P3[][]) => a.slice(1).map((p, i) => away([a[i], p, b[i + 1], b[i]], from, tone, lines.map((l) => ({ pts: [l[i], l[i + 1]], ink: 'line' as const }))));
  /** Its far edge has a line, but not when you are under it. */
  const [deck, bare] = [[sill], []].map((l) => between(edges[0], sill, [0.3, 0.95, 0], 'top', l));
  const brow = [...between(edges[1], edges[1].map(([, y, z]): P3 => [FACE, y, z]), [0.15, 1.5, 0], 'top', []), ...between(edges[0], edges[1], [0.3, 1.2, 0], 'side', edges)];
  const shapeOf = (by: number) => whole(by ? inset([...arch, ...FLANK], by) : [...arch, ...FLANK]);
  const board = cast(FACE, FACE + 0.02, shapeOf(0), { tone: 'lit', marks: [patch(on(FACE, shapeOf(0.009)), 'top')] });
  /* Left of the middle the large screen; right of it a small one over the radio, and a round one. */
  const [l0, l1] = [-0.43, -edge];
  const X = FACE - 0.014;
  const size = wide ? 0.105 : 0.13;
  const [r0, r1, rb] = [edge, edge + size, high - size * 0.9];
  const [az, ar] = [(r1 + 0.449) / 2, wide ? 0.043 : 0.052];
  const ay = high - 0.05;
  const dial = (z: number, y: number, r: number, x: number, tone: Skin, marks: Mark[] = []) => cast(x, FACE, round(z, y, r, 18), { tone, wall: 'top', marks });
  const vent = (z: number) => { const [y, r, x] = [0.958, 0.029, FACE - 0.02]; return dial(z, y, r, x, 'lit', [patch(on(x, round(z, y, r * 0.74, 16)), 'glass'), ...[-0.36, 0, 0.36].map((d) => { const l = Math.sqrt((r * 0.7) ** 2 - (d * r) ** 2); return line([[x, y + d * r, z - l], [x, y + d * r, z + l]]); })]); };
  const switches = (z0: number, z1: number, n: number): Mark[] => Array.from({ length: n }, (_, i) => lerp(z0, z1, i / (n - 1))).flatMap((z, i) => [patch(on(FACE, round(z, 0.956, 0.0068, 8)), 'glass'), line([[FACE, 0.956, z], [FACE, 0.956 + (i % 3 === 1 ? -0.012 : 0.012), z]])]);
  board[board.length - 1].strokes.push(...switches(-0.385, -edge - 0.008, wide ? 8 : 11).map((m) => ({ pts: m.close ? [...m.pts, m.pts[0]] : m.pts, ink: m.ink })), ...switches(edge + 0.008, 0.385, wide ? 7 : 10).map((m) => ({ pts: m.close ? [...m.pts, m.pts[0]] : m.pts, ink: m.ink })));
  const radio = (y: number): Mark => patch(on(FACE - 0.008, soft(r0 + 0.007, r1 - 0.026, y - 0.0125, y + 0.0125, 0.003)), 'glass');
  const [ry, rh] = [(low + rb - 0.022) / 2, (rb - 0.022 - low) / 2];
  const things = [
    ...cast(X, FACE, soft(l0 - 0.009, l1 + 0.009, low - 0.009, high + 0.009, 0.012), { tone: 'lit', wall: 'top' }),
    ...cast(X, FACE, soft(r0 - 0.009, r1 + 0.009, rb - 0.009, high + 0.009, 0.01), { tone: 'lit', wall: 'top', marks: [patch(on(X, soft(r0, r1, rb, high, 0.004)), 'glass')] }),
    ...cast(FACE - 0.008, FACE, soft(r0 - 0.005, r1 + 0.005, low - 0.007, rb - 0.017, 0.005), { tone: 'side', marks: [radio(ry + rh * 0.5), radio(ry - rh * 0.5), ...[0.5, -0.5].map((q) => patch(on(FACE - 0.008, round(r1 - 0.011, ry + rh * q, 0.0082, 10)), 'lit'))] }),
    ...dial(az, ay, ar + 0.006, X, 'lit'), ...dial(az, low + 0.022, 0.019, FACE - 0.02, 'lit', [patch(on(FACE - 0.02, round(az, low + 0.022, 0.013, 12)), 'glass')]),
    ...vent(-0.426), ...vent(0.426),
  ];
  const middle = display(shape, FACE);
  /* Two red knobs on their stalks: under the screen, or at either side of one that leaves no room there. */
  const under = s.at[1] - s.high / 2 - 0.048;
  const [kz, ky] = wide || under > 0.9 ? [0.05, Math.min(0.928, under)] : [0.137, 0.922];
  const pedals = SEATS.flatMap((z) => [-0.075, 0.075].flatMap((d) => cast(0.34, 0.36, soft(z + d - 0.036, z + d + 0.036, 0.58, 0.72, 0.01), { tone: 'side', marks: [0.62, 0.65, 0.68].map((y) => line(on(0.34, [[z + d - 0.028, y], [z + d + 0.028, y]]), 'thin')) })));
  return lump(0.112, 0.53, 0.47, 1.34, -0.49, 0.49, (b) => {
    paint(b, pedals);
    paint(b, board);
    paint(b, things);
    flying(b, X - 0.001, l0, l1);
    progress(b, X - 0.001, (r0 + r1) / 2, (rb + high) / 2, size * 0.36);
    altimeter(b, X - 0.001, az, ay, ar);
    const t = sheet(b, FACE - 0.009);
    [0.5, -0.5].forEach((q, i) => t.say(['124.35', '119.70'][i], [(r0 + r1 - 0.019) / 2, ry + rh * q - 0.0052], 0.0145));
    for (const m of middle) m.more?.(b);
    const caps = [-kz, kz].map((z) => [on(FACE - 0.05, round(z, ky, 0.0175, 14)), on(FACE - 0.032, round(z, ky, 0.0175, 14))]);
    b.pen.path([-kz, kz].map((z) => rim(b, [...on(FACE, round(z, ky, 0.0075, 8)), ...on(FACE - 0.03, round(z, ky, 0.0075, 8))])).join(''), 'lit-line', b.opacity);
    b.pen.path(caps.map(([p, q]) => rim(b, [...p, ...q])).join(''), 'red-fill', b.opacity);
    b.pen.path(caps.map(([p, q]) => trace(b.v, p.map(b.w.pt), true) + trace(b.v, hullOf(b, [...p, ...q]), true)).join(''), 'detail', b.opacity);
    paint(b, b.eye[1] > arch[0][1] ? deck : bare);
    paint(b, brow);
  });
};
/** The points of a round thing that are its outline from here, in the world. */
const hullOf = (b: Brush, pts: P3[]): P3[] => {
  const world = pts.map(b.w.pt);
  const flat = world.map((p): P2 => { const [x, y] = b.v.flat(b.v.turn(p)); return [x, y]; });
  return hull(flat).map((p) => world[flat.indexOf(p)]);
};

/* ── Between it and the seats ──────────────────────────────────────────── */

/** On the floor before a seat: a boot, a shaft, and a grip with the nib on it. It goes where the plane goes. */
const stick = (z: number): Solid => lump(-0.21, -0.005, 0.725, 1.06, z - 0.09, z + 0.09, (b) => {
  const { pitch, bank } = flight(b);
  const [dx, dz] = [-clamp(pitch / 25, -1, 1) * 0.035, clamp((bank + live.steer) / 50, -1, 1) * 0.045];
  /** Up it, 0 … 1: from the foot, which stays, to the top. */
  const at = (u: number): P3 => [lerp(-0.165, -0.06, u) + dx * u, lerp(0.64, 1.045, u), z + dz * u];
  const round = (u: number, r: number) => hoop(at(u), r);
  const parts: [pts: P3[], ink: Ink][] = [
    [[...round(0, 0.052), ...round(0.1, 0.046), ...round(0.22, 0.019)], 'side-line'], [[...round(0.2, 0.0095), ...round(0.66, 0.0095)], 'end-line'], [[...round(0.6, 0.0225), ...round(0.625, 0.0245)], 'lit-line'],
    [[...round(0.62, 0.017), ...round(0.66, 0.0195), ...round(0.86, 0.0225)], 'lit-line'], [[...round(0.84, 0.0245), ...round(0.95, 0.0235), ...round(1, 0.016)], 'lit-line'],
  ];
  for (const [pts, ink] of parts) b.pen.path(rim(b, pts), ink, b.opacity);
  b.pen.path([144, 180, 216].map((a) => trace(b.v, [[0.19, 0.021], [0.12, 0.036], [0.03, 0.048]].map(([u, r]) => { const p = at(u); return b.w.pt([p[0] + r * Math.cos(a * DEG), p[1], p[2] + r * Math.sin(a * DEG)]); }))).join(''), 'thin', b.opacity);
  const nib = ([[0, -0.021], [0.0105, -0.003], [0.006, 0.0155], [-0.006, 0.0155], [-0.0105, -0.003]] as P2[]).map(([a, u]): P3 => { const p = at(0.905); return b.w.pt([p[0] - 0.0245, p[1] + u, p[2] + a]); });
  b.pen.path(face(b.v, nib), 'page', b.opacity);
});
/** What you rest your arm on, with two short levers at the front of it: one thing, or the order it all stands in would cut it up. */
const console = (): Solid => {
  const deck = across([0.11, 0.8, 0], [-0.07, 0.768, 0]);
  const rest = (z: number) => seam([-0.1, 0.8625, z], [-0.64, 0.8718, z], 18);
  const [low] = block([[-0.07, 0.48, 0.072], [0.11, 0.48, 0.105], [0.11, 0.8, 0.105], [-0.07, 0.768, 0.072]], { tone: 'side', edge: { 2: [-0.03, 0.03].map((z) => patch([deck(0.1, z - 0.006), deck(0.1, z + 0.006), deck(0.86, z + 0.006), deck(0.86, z - 0.006)], 'lit')) } });
  const [arm] = block([[-0.68, 0.48, 0.072], [-0.074, 0.48, 0.072], [-0.074, 0.81, 0.072], [-0.08, 0.845, 0.07], [-0.1, 0.8625, 0.067], [-0.68, 0.8725, 0.067]], { smooth: [3, 4], edge: { 4: [...rest(-0.054), ...rest(0.054)] } });
  const levers = (b: Brush) => {
    const pushed = clamp(live.speed / 240);
    const at = [-1, 1].map((s) => { const a = (s < 0 ? lerp(34, -6, pushed) : 14) * DEG; return { z: s * 0.03, p: [0.045, 0.78, s * 0.03] as P3, q: [0.045 - 0.1 * Math.sin(a), 0.78 + 0.1 * Math.cos(a), s * 0.03] as P3 }; }).sort((m, n) => Math.abs(b.eye[2] - n.z) - Math.abs(b.eye[2] - m.z));
    for (const { p, q, z } of at) {
      b.pen.path(rim(b, [p, q].flatMap(([x, y]) => [-0.005, 0.005].flatMap((d): P3[] => [[x + d, y, z - 0.005], [x + d, y, z + 0.005]]))), 'lit-line', b.opacity);
      b.pen.path(rim(b, [[-0.021, 0.011], [-0.014, 0.0175], [0.014, 0.0175], [0.021, 0.011]].flatMap(([d, r]) => Array.from({ length: 10 }, (_, i): P3 => [q[0] + r * Math.cos(i * 36 * DEG), q[1] + r * Math.sin(i * 36 * DEG), z + d]))), 'end-line', b.opacity);
    }
  };
  return { ...block([[-0.68, 0.48, 0.0725], [0.11, 0.48, 0.1055], [0.11, 0.95, 0.1055], [-0.68, 0.95, 0.0725]], { ghost: true })[0], more: (b) => {
    const behind = b.eye[0] < -0.072;
    if (!behind) paint(b, arm.faces);
    paint(b, low.faces);
    levers(b);
    if (behind) paint(b, arm.faces);
  } };
};

/* ── The seats ─────────────────────────────────────────────────────────── */

/** A cushion with a notch in its front, where the stick stands. */
const cushion = (z: number): Solid => {
  const plan: P2[] = [[-0.6, -0.17], [-0.6, 0.17], [-0.135, 0.175], [-0.1, 0.145], [-0.1, 0.05], [-0.115, 0.043], [-0.215, 0.043], [-0.238, 0.024], [-0.238, -0.024], [-0.215, -0.043], [-0.115, -0.043], [-0.1, -0.05], [-0.1, -0.145], [-0.135, -0.175]];
  /** On it; or under it, where it is narrower, as the plane is. */
  const at = ([x, q]: P2, down = 0): P3 => [x, lerp(0.665, 0.705, (x + 0.6) / 0.5) - down, z + q * (down ? 0.72 : 1)];
  const top = plan.map((p) => at(p));
  const side = (s: number) => ([[-0.58, 0.075], [-0.58, 0.148], [-0.15, 0.152], [-0.122, 0.13], [-0.122, 0.075]] as P2[]).map(([x, q]) => at([x, q * s]));
  const lid: Face = { ...planeOf(top), pts: top, tone: 'side', strokes: [{ pts: [...top, top[0]], ink: 'line' }], fills: [] };
  if (lid.n[1] < 0) { lid.pts = [...top].reverse(); Object.assign(lid, planeOf(lid.pts)); }
  for (const s of [-1, 1]) { const p = side(s); lid.fills.push({ pts: p, tone: 'end' }); lid.strokes.push({ pts: [...p, p[0]], ink: 'thin' }); }
  const skirt = plan.map((p, i): Face => {
    const q = plan[(i + 1) % plan.length];
    const pts = [at(p), at(q), at(q, 0.09), at(p, 0.09)];
    const f = planeOf(pts);
    // Out from the plan, whose corners go round one way.
    const out = [p[1] - q[1], 0, q[0] - p[0]];
    const right = f.n[0] * out[0] + f.n[2] * out[2] > 0 ? pts : [...pts].reverse();
    return { ...planeOf(right), pts: right, tone: i > 4 && i < 10 ? 'top' : 'end', strokes: [{ pts: [at(p, 0.09), at(q, 0.09)], ink: 'line' }], fills: [] };
  });
  return lump(-0.6, -0.1, 0.57, 0.71, z - 0.175, z + 0.175, (b) => paint(b, [...skirt, lid]));
};
/** And its back, head and all, leaning a little. */
const back = (z: number): Solid => {
  const half: P2[] = [[0.06, 1.425], [0.092, 1.41], [0.106, 1.375], [0.112, 1.31], [0.15, 1.25], [0.171, 1.14], [0.178, 0.95], [0.165, 0.64]];
  const shape = whole(half).map(([a, y]): P2 => [z + a, y]);
  const X = -0.72;
  const faces = lean(cast(X, -0.615, shape, { marks: [
    patch(on(X, soft(z - 0.115, z + 0.115, 0.72, 0.95, 0.02)), 'end'), line(on(X, [[z - 0.112, 0.915], [z + 0.112, 0.915]]), 'thin'),
    line(on(X, [[z - 0.14, 0.68], [z - 0.15, 0.95], [z - 0.145, 1.12], [z - 0.115, 1.215], [z, 1.235], [z + 0.115, 1.215], [z + 0.145, 1.12], [z + 0.15, 0.95], [z + 0.14, 0.68]]), 'thin'),
    ...seam([X, 1.385, z - 0.075], [X, 1.385, z + 0.075], 7),
  ] }), [-0.615, 0.62], 12);
  return lump(-0.92, -0.605, 0.6, 1.43, z - 0.18, z + 0.18, (b) => paint(b, faces));
};

/* ── Put together ──────────────────────────────────────────────────────── */

const NET = ([x0, x1, z0, z1]: number[]): P3[] => [[x0, 0.976, z0], [x0, 0.976, z1], [x1, 0.976, z1], [x1, 0.976, z0]];
const MESHES: Mark[] = [-1, 1].flatMap((s) => Array.from({ length: 9 }, (_, i) => {
  // From one long side to the other, or to the end of it.
  const [z, y] = [-0.31 + ((i + 1) * 1.18) / 10, 0.976];
  const [a, b] = [Math.min(0.31, z), Math.max(-0.31, z - 0.56)];
  return line([[-1.55 + (z - a), y, a * s], [-1.55 + (z - b), y, b * s]], 'thin');
}));
const inside = (shape: number): Solid[] => [
  front(shape), console(), ...SEATS.map(stick), ...SEATS.map(cushion), ...SEATS.map(back),
  // A shelf behind them, with a net over it.
  ...brick(-1.6, -0.94, 0.95, 0.975, -0.36, 0.36, { edge: { 2: [line(NET([-1.55, -0.99, -0.31, 0.31]), 'line', true), ...MESHES] } }),
];
const walk = (t: Model['tree'], eye: P3, see: (s: Solid) => void) => {
  if (Array.isArray(t)) { t.forEach(see); return; }
  const before = over(eye, t) > 0;
  walk(before ? t.back : t.front, eye, see);
  walk(before ? t.front : t.back, eye, see);
};
/** The plane with its cabin open. What is in the cabin has an order of its own: first the walls behind it, then all of it, then the walls before it. */
const open = (shape: number): Solid[] => {
  const { inner, outer, panes } = skins();
  const { tree } = model(() => inside(shape), 2, 1);
  const room = { faces: walls(CABIN).flatMap((s) => s.faces), ghost: true };
  return partsRound([
    { ...room, more: (b) => {
      paint(b, inner);
      const c = shifted(b);
      walk(tree, c.eye, (s) => { if (!s.ghost) paint(c, s.faces); s.more?.(c); });
      paint(b, outer);
    } },
    { ...room, tag: 'glass', more: (b) => paint(b, panes) },
  ]).map((s) => { const { more } = s; return more && s.ghost ? { ...s, more: (b: Brush) => { turnTo(live.t); more(b); } } : s; });
};

/**
 * A shot from one place towards another, as the film has them; `wide` in pixels,
 * on a screen 1000 wide. What it is said to look at is `dist` before it: nothing
 * is drawn that is nearer than a fifth of that, and between the seats that must
 * be next to nothing.
 */
const shot = (eye: P3, to: P3, wide: number, dist: number): Omit<Key, 'q'> => {
  const [x, y, z] = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]];
  const far = Math.hypot(x, y, z);
  const at: P3 = [eye[0] + (x / far) * dist, eye[1] + (y / far) * dist, eye[2] + (z / far) * dist];
  return { at, yaw: Math.atan2(x, -z) / DEG, pitch: Math.asin(-y / far) / DEG, dist, size: wide / dist, cx: 0.5, cy: 0.5 };
};
const SEAT = { eye: [-0.5, 0.335, 0] as P3, at: [0.53, -0.055, 0] as P3, lens: 590 };

/** All in the plane's own metres. */
export const COCKPIT = {
  open,
  /** The screen in the middle of the board, that faces straight back. */
  screen: (shape: number) => { const s = screenOf(shape); return { ...s, at: moved(s.at) }; },
  /** Between the seats, with all of the board to see: where from, and where to. */
  seat: SEAT,
  /** Just outside the back window. */
  back: [-1.5, 0.43, 0] as P3,
  /** Where that is, as a `Ride` says it: the glass goes as you come to it. */
  window: -1.1,
  /** The way in: from behind, beside the fin, under the edge of the wing, and through the back window to the seat. */
  keys: [
    shot([-6.2, 1, 1.2], [-0.6, 0.2, 0], 860, 2.6), shot([-4.6, 0.75, 0.85], [-0.4, 0.25, 0], 820, 2), shot([-3.2, 0.62, 0.5], [-0.2, 0.25, 0], 780, 1.5), shot([-2.2, 0.5, 0.18], [0.1, 0.22, 0], 760, 1.1),
    shot([-1.5, 0.43, 0.02], [0.2, 0.19, 0], 745, 0.8), shot([-1, 0.38, 0], [0.35, 0.11, 0], 700, 0.6), shot(SEAT.eye, SEAT.at, SEAT.lens, 0.45),
  ],
  /** And for the shots a car has, moved here by `shift`: how much higher the camera goes, by how far along the plane it is. */
  way: [[-4, 0], [-3.2, -0.02], [-2.2, -0.08], [-1.5, -0.107], [-1.14, -0.12], [-0.9, -0.08], [-0.5, -0.01], [-0.38, 0]] as P2[],
  shift: SHIFT,
};
