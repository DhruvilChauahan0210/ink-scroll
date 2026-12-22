/**
 * What every car has inside, seen when the camera goes in through the back
 * window to the driver's seat: the screen with the way to the next stop on it,
 * which is the same in all of them, and the parts their own cabins are put
 * together from. Metres, on the ground, facing +x; the driver sits on the right.
 * All cabins are drawn at one height, and each car sinks its own.
 */

import { across, block, brick, letter, line, over, paint, panel, patch, planeOf, shift, steps, type Brush, type Face, type Mark, type MarkInk, type Skin, type Solid } from '../solid';
import { clamp, DEG, face, hull, lerp, part, plane, poly, trace, type Ink, type Letter, type P2, type P3 } from '../stage';
import { moved } from './shell';

/** What the dash has on it, live. */
export type Dash = {
  speed: number; page: number; steer: number; t: number; stop: string; far: string;
  /** How far along the way to the next stop it is. */
  leg: number;
  /** Width to height of the screen: the window's own. */
  shape: number;
  /** How much of the screen's own picture is left. */
  map: number;
  /** In the plane, for what flies: nose up, right wing down and the way it goes, in degrees, and how high it is, in metres. Without it they are as the plane is drawn. */
  fly?: { pitch: number; bank: number; high: number; heading: number };
};
/** A list for the screen to go through on the way: `at` is the one it is on, and how far through that. */
export type Tour = {
  names: string[]; lines: string[]; at: number;
  /** Where on the way each of them comes up, 0 … 1. */
  stations: number[];
  /** A small drawing of each, on a square from -1 to 1: pale lines, and red ones. */
  sign: (i: number, share: number) => { pale: P2[][]; red: P2[][]; text?: string };
};
/** Set by a scene for as long as it draws its car. */
export const screen: { tour: Tour | null } = { tour: null };

export const DASH_X = 0.17;
/** The screen in the middle of the dash: the page's own shape. */
export const screenOf = (shape: number) => {
  const wide = shape >= 1 ? 0.37 : 0.17;
  return { at: [DASH_X - 0.034, shape >= 1 ? 1.105 : 1.07, 0] as P3, wide, high: wide / shape };
};

export let live: Dash = { speed: 0, page: 0, steer: 0, t: 0, stop: '', far: '', leg: 0, shape: 1.6, map: 1 };

/** A flat side, turned away from a point inside the body it is on. */
const facing = (pts: P3[], inside: P3, tone: Skin) => {
  const make = (q: P3[]) => ({ ...panel(q, tone)[0].faces[0], strokes: [] as Stroke[] });
  const f = make(pts);
  return f.n[0] * inside[0] + f.n[1] * inside[1] + f.n[2] * inside[2] > f.d ? make([...pts].reverse()) : f;
};
type Stroke = Solid['faces'][number]['strokes'][number];
type Cast = { tone?: Skin; wall?: Skin; marks?: Mark[]; hard?: boolean; seam?: number[]; ink?: MarkInk };
/** The faces of a body that sticks out of the dash: see `lug`. */
export const cast = (x0: number, x1: number, line: P2[], o: Cast = {}): Face[] => {
  const { seam: seams = [], ink = 'line' } = o;
  const n = line.length;
  const [a, b] = [x0, x1].map((x) => line.map(([z, y]): P3 => [x, y, z]));
  const mid: P3 = [(x0 + x1) / 2, line.reduce((q, p) => q + p[1], 0) / n, line.reduce((q, p) => q + p[0], 0) / n];
  const walls = line.map((_, i) => { const j = (i + 1) % n; const f = facing([a[i], a[j], b[j], b[i]], mid, o.wall ?? 'end'); if (f.n[1] > 0.6 && !o.wall) f.tone = 'top'; return f; });
  walls.forEach((f, i) => {
    const [j, by] = [(i + 1) % n, (m: number) => (o.hard ? undefined : { n: walls[(m + n) % n].n, d: walls[(m + n) % n].d })];
    if (seams.includes(i)) return;
    f.strokes = [{ pts: [a[i], a[j]], ink }, { pts: [b[i], b[j]], ink }, ...(seams.includes((i + n - 1) % n) ? [] : [{ pts: [a[i], b[i]], ink, edge: by(i - 1) }]), ...(seams.includes(j) ? [] : [{ pts: [a[j], b[j]], ink, edge: by(i + 1) }])];
  });
  const front = facing(a, mid, o.tone ?? 'side');
  front.strokes = line.flatMap((_, i) => (seams.includes(i) ? [] : [{ pts: [a[i], a[(i + 1) % n]], ink }]));
  for (const m of o.marks ?? []) { front.strokes.push({ pts: m.close ? [...m.pts, m.pts[0]] : m.pts, ink: m.ink }); if (m.fill) front.fills.push({ pts: m.pts, tone: m.fill }); }
  return [...walls, front];
};
/**
 * A body that sticks out of the dash: an outline across the car, [z, y], from
 * `x0` back to `x1`. Round corners show only where they are its edge, and none
 * of them is a side to cut the car up along: it takes up its box. `hard` ones
 * are cut and drawn like everything else, and may join the next piece at a `seam`.
 */
export const lug = (x0: number, x1: number, line: P2[], o: Cast & { more?: Solid['more'] } = {}): Solid[] => {
  const faces = cast(x0, x1, line, o);
  if (o.hard) return [{ faces, more: o.more }];
  const [zs, ys] = [line.map((p) => p[0]), line.map((p) => p[1])];
  return brick(x0, x1, Math.min(...ys), Math.max(...ys), Math.min(...zs), Math.max(...zs), { ghost: true, more: (b) => { paint(b, faces); o.more?.(b); } });
};
export const round = (z: number, y: number, r: number, n = 16): P2[] => steps(0, 360, n).slice(0, n).map((a) => [z + r * Math.cos(a * DEG), y + r * Math.sin(a * DEG)]);
/** A box with its corners taken off. */
export const soft = (z0: number, z1: number, y0: number, y1: number, r: number): P2[] => [[z0 + r, y0], [z1 - r, y0], [z1, y0 + r], [z1, y1 - r], [z1 - r, y1], [z0 + r, y1], [z0, y1 - r], [z0, y0 + r]];
export const on = (x: number, pts: P2[]): P3[] => pts.map(([z, y]) => [x, y, z]);
/** Thread: one short line after another, from one place to the other. */
export const seam = (a: P3, b: P3, n: number): Mark[] => steps(0, 1, n).slice(0, n).map((q) => line([0, 0.55 / n].map((d) => [0, 1, 2].map((i) => lerp(a[i], b[i], q + d)) as P3)));

/** A round vent: its ring stands out of the dash, its vanes lie in the dark of it. */
export const vent = (y: number, z: number, r = 0.052, x = DASH_X - 0.026, back = DASH_X): Solid[] => {
  const q = r * 0.75;
  const vane = (d: number): Mark => { const l = Math.sqrt((q * 0.95) ** 2 - (d * r) ** 2); return line([[x, y + d * r, z - l], [x, y + d * r, z + l]]); };
  return lug(x, back, round(z, y, r, 18), { tone: 'top', marks: [patch(on(x, round(z, y, q, 18)), 'glass'), vane(-0.4), vane(0), vane(0.4), patch(on(x, soft(z - r * 0.13, z + r * 0.13, y - q * 0.77, y + q * 0.77, 0.003)), 'side')] });
};
/** An opening with vanes across it, in whatever it is a mark on. */
export const vanes = (x: number, shape: P2[], y0: number, y1: number, n: number, z: (y: number) => [number, number]): Mark[] => [
  patch(on(x, shape), 'glass'), ...steps(y0, y1, n + 1).slice(1, -1).map((y) => { const [a, b] = z(y); return line([[x, y, a], [x, y, b]]); }),
];
/** A knob, with its mark at `turn` degrees from the top, and with `ring` a bright rim. */
export const knob = (x: number, y: number, z: number, r: number, turn: number, ink: MarkInk = 'line', ring = false, deep = 0.022): Solid[] => {
  const p = (q: number): P3 => [x - deep, y + r * q * Math.cos(turn * DEG), z + r * q * Math.sin(turn * DEG)];
  const cap = on(x - deep, round(z, y, r * (ring ? 0.76 : 0.72), 14));
  return lug(x - deep, x, round(z, y, r, 14), { tone: ring ? 'lit' : 'top', marks: [ring ? patch(cap, 'glass') : line(cap, 'thin', true), line([p(0.35), p(ring ? 0.72 : 0.95)], ink)] });
};
/** A round bar from one place to another: it has no corners, only an outline. */
export const bar = (a: P3, b: P3, r: number, tone: Skin = 'top', ink: MarkInk = 'line', n = 6): Solid[] => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const long = Math.hypot(...d);
  const [x, y, z] = d.map((q) => q / long);
  const flat = Math.hypot(x, z);
  const [u, w]: P3[] = flat > 0.2 ? [[-z / flat, 0, x / flat], [(-y * x) / flat, flat, (-y * z) / flat]] : [[1, 0, 0], [0, 0, 1]];
  const loop = (p: P3) => steps(0, 360, n).slice(0, n).map((t): P3 => { const [c, s] = [r * Math.cos((t + 180 / n) * DEG), r * Math.sin((t + 180 / n) * DEG)]; return [p[0] + u[0] * c + w[0] * s, p[1] + u[1] * c + w[1] * s, p[2] + u[2] * c + w[2] * s]; });
  const [from, to] = [loop(a), loop(b)];
  const mid: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const make = (pts: P3[]) => { const f = planeOf(pts); return over(mid, f) > 0 ? { ...planeOf([...pts].reverse()), pts: [...pts].reverse() } : { ...f, pts }; };
  const walls = from.map((_, i) => make([from[i], from[(i + 1) % n], to[(i + 1) % n], to[i]]));
  return [{ faces: [
    ...walls.map((f, i) => ({ ...f, tone, fills: [], strokes: [[i, i - 1], [i + 1, i + 1]].map(([c, by]) => { const m = walls[(by + n) % n]; return { pts: [from[c % n], to[c % n]], ink, edge: { n: m.n, d: m.d } }; }) })),
    ...[from, to].map((l) => ({ ...make(l), tone, strokes: l.map((p, i) => ({ pts: [p, l[(i + 1) % n]], ink })), fills: [] })),
  ] }];
};
/** Bars one after another. */
export const pipe = (pts: P3[], r: number, tone?: Skin): Solid[] => pts.slice(1).flatMap((p, i) => bar(pts[i], p, r, tone));
/** A band between two lines across the car, `under` and `over`, from `x0` back to `x1`: an arch, or a rail that bends. */
export const bow = (x0: number, x1: number, under: P2[], top: P2[], o: { tone?: Skin; wall?: Skin; marks?: (i: number) => Mark[] } = {}): Solid[] => under.slice(1).flatMap((_, i) => {
  const last = i === under.length - 2;
  return lug(x0, x1, [under[i], top[i], top[i + 1], under[i + 1]], { tone: o.tone, wall: o.wall, hard: true, seam: [...(i ? [0] : []), ...(last ? [] : [2])], marks: o.marks?.(i) });
});

/* ── Drawn live ────────────────────────────────────────────────────────── */

/** Drawing on a flat across the car that faces back: places on it are [across, up]. */
export const sheet = (b: Brush, x: number) => {
  const { pen, v, w, opacity } = b;
  const at = ([z, y]: P2): P3 => w.pt([x, y, z]);
  return {
    k: b.k,
    lines: (list: P2[][], ink: Ink = 'detail', close = false) => pen.path(list.map((l) => trace(v, l.map(at), close)).join(''), ink, opacity),
    fills: (list: P2[][], ink: Ink) => pen.path(list.map((l) => face(v, l.map(at))).join(''), ink, opacity),
    say: (text: string, [z, y]: P2, size: number, ink: Letter = 'word', dim = 1) => letter({ ...b, eye: [0, 0, 0] }, text, [x - 0.001, y, z], [0, 0, 1], size, ink, dim),
  };
};
export type Sheet = ReturnType<typeof sheet>;
/** Round a middle: `a` in degrees, 0 to the right and 90 straight up. */
export const polar = (z: number, y: number, r: number, a: number): P2 => [z + r * Math.cos(a * DEG), y + r * Math.sin(a * DEG)];
export const sweep = (z: number, y: number, r: number, a: number, b: number, n: number): P2[] => steps(a, b, n).map((t) => polar(z, y, r, t));
/** The two things that are shown: how much of the page is behind you, and how fast it goes. */
export const readings = () => ({ page: clamp(live.page), pace: clamp(live.speed / 240), percent: `${Math.round(live.page * 100)}`, speed: `${Math.round(live.speed)}` });
/** A dial with its needle; from `n` steps it knows its numbers. */
export const dial = (s: Sheet, z: number, y: number, r: number, share: number, o: { full: number; says: string; unit: string; ring?: boolean }) => {
  const round = (q: number, a = 0, b = 360, n = 28) => sweep(z, y, r * q, a, b, n);
  const turn = (t: number) => 210 - 240 * t;
  s.fills([round(1)], 'glass');
  s.lines([round(1), round(0.88, 210, -30, 20)]);
  const ticks = Array.from({ length: 25 }, (_, j) => [polar(z, y, r * (j % 4 ? 0.8 : 0.72), turn(j / 24)), polar(z, y, r * 0.88, turn(j / 24))]);
  s.lines(ticks.filter((_, j) => j % 4), 'thin');
  s.lines(ticks.filter((_, j) => j % 4 === 0));
  // All round it in red, or as far round as it has got.
  if (o.ring) s.lines([round(0.94, 225, -45, 24)], 'red'); else if (share > 0.004) s.lines([round(0.88, 210, turn(share), 16)], 'red');
  if (s.k > 500) for (let j = 0; j <= 6; j++) { const [a, b] = polar(z, y, r * 0.55, turn(j / 6)); s.say(String(Math.round((j * o.full) / 6)), [a, b - 0.003], 0.0085, 'mono', 0.9); }
  s.lines([[polar(z, y, r * 0.16, turn(share) + 180), polar(z, y, r * 0.76, turn(share))]], 'red');
  s.fills([round(0.13, 0, 360, 12)], 'top');
  s.say(o.says, [z, y - r * 0.6], r * 0.3);
  s.say(o.unit, [z, y - r * 0.83], 0.0085, 'mono');
};

/** The site's mark, as a line of points a round curve goes through, and how far along it each is. */
const MARK: P2[] = (() => {
  const m: P2[] = [[3, 17], [4.6, 12.2], [6.6, 9], [8.6, 8.2], [10.4, 9.2], [12, 12], [13.4, 14.6], [15.2, 16], [17.2, 15.4], [19.2, 12.4], [21, 7]];
  const at = (i: number) => m[Math.max(0, Math.min(m.length - 1, i))];
  return Array.from({ length: (m.length - 1) * 5 + 1 }, (_, n) => {
    const [i, t] = [Math.floor(n / 5), (n % 5) / 5];
    const f = (k: 0 | 1) => { const [p, a, b, q] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]]; return a + 0.5 * t * (b - p + t * (2 * p - 5 * a + 4 * b - q + t * (3 * (a - b) + q - p))); };
    return [f(0), f(1)] as P2;
  });
})();
const ALONG = MARK.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - MARK[i - 1][0], p[1] - MARK[i - 1][1]) : 0], []);
/** The mark as far as a share of its length: the points behind, and the place itself. */
const upTo = (share: number): { done: P2[]; tip: P2 } => {
  const long = clamp(share) * ALONG[ALONG.length - 1];
  const i = Math.min(MARK.length - 2, Math.max(0, ALONG.findIndex((l) => l > long) - 1 + (long >= ALONG[ALONG.length - 1] ? MARK.length : 0)));
  const q = clamp((long - ALONG[i]) / (ALONG[i + 1] - ALONG[i]));
  const tip: P2 = [lerp(MARK[i][0], MARK[i + 1][0], q), lerp(MARK[i][1], MARK[i + 1][1], q)];
  return { done: [...MARK.slice(0, i + 1), tip], tip };
};
/** The town on the map: blocks between streets that run a little askew. */
const BLOCKS: P2[][] = Array.from({ length: 24 }, (_, i) => [i % 6, Math.floor(i / 6)]).filter(([a, b]) => (a * 7 + b * 5) % 4).map(([a, b]) => {
  const p = (x: number, y: number): P2 => [-0.52 + x * 0.175 + y * 0.03, -0.5 + y * 0.17 - x * 0.012];
  return [p(a + 0.08, b + 0.1), p(a + 0.94, b + 0.1), p(a + 0.94, b + 0.9), p(a + 0.08, b + 0.9)].map(([x, y]): P2 => [clamp(x, -0.5, 0.5), clamp(y, -0.5, 0.18)]);
});
/** The way to the next stop, on the screen: the site's own mark, the car on it; and over it, what the stop is, or a list to go through. */
const map = ({ pen, v, w, opacity }: Brush) => {
  const o = opacity * live.map;
  const { at: [x, y, z], wide, high } = screenOf(live.shape);
  const X = x - 0.001;
  const p = (a: number, b: number): P3 => w.pt([X, y + b * high, z + a * wide]);
  pen.path(face(v, [p(-0.5, -0.5), p(0.5, -0.5), p(0.5, 0.5), p(-0.5, 0.5)]), 'page', opacity);
  if (o <= 0.01) return;
  const { tour, upright, px } = { tour: screen.tour, upright: live.shape < 1, px: v.flat(v.turn(p(0, 0)))[2] };
  const [right, up] = [w.dir([0, 0, 1]), w.dir([0, 1, 0])];
  /** Type on it, `u` across and `d` up in shares of it, `size` in metres. */
  const say = (text: string, u: number, d: number, size: number, ink: 'word' | 'mono' | 'word-red', to: 'start' | 'middle' = 'middle', dim = 1) => {
    const near = part(size * px, 4.5, 6.5);
    if (!near) return;
    const m = plane(v, p(u, d), right, up, size);
    if (m && m[0] > 0) pen.word(text, m, ink, o * dim * near, to);
  };
  const dot = (q: P2, r: number) => { const c = place(q); return steps(0, 360, 12).map((a) => p(c[0] + (r / wide) * Math.cos(a * DEG), c[1] + (r / high) * Math.sin(a * DEG))); };
  const place = ([a, b]: P2): P2 => [(a - 12) * 0.045, (12.1 - b) * (upright ? 0.03 : 0.036) * Math.min(1, wide / high / 1.2) - 0.14];
  const road = (pts: P2[]) => trace(v, pts.map((q) => p(...place(q))));
  pen.path(BLOCKS.map((b) => face(v, b.map((q) => p(...q)))).join(''), 'end', o);
  const { done, tip } = upTo(live.leg);
  pen.path(road(MARK), 'line', o);
  pen.path(road(done), 'glow', o);
  if (tour) {
    const [past, next] = [tour.stations.filter((q) => q <= live.leg), tour.stations.filter((q) => q > live.leg)].map((l) => l.map((q) => dot(upTo(q).tip, 0.0042)));
    pen.path(next.map((r) => face(v, r)).join(''), 'page', o);
    pen.path(next.map((r) => trace(v, r)).join(''), 'detail', o);
    pen.path(past.map((r) => face(v, r)).join(''), 'red-fill', o);
  }
  pen.path(face(v, dot(tip, 0.0105)), 'page', o);
  pen.path(face(v, dot(tip, 0.0078)), 'red-fill', o);
  const foot = upright ? 0.2 : 0.17;
  pen.path(face(v, [p(-0.5, foot), p(0.5, foot), p(0.5, 0.5), p(-0.5, 0.5)]), 'side', o);
  pen.path(trace(v, [p(-0.5, foot), p(0.5, foot)]), 'detail', o);
  const title = tour ? 1 - part(tour.at, -0.1, 0) : 1;
  say(live.stop, 0, (foot + 0.5) / 2 - 0.006 / high, upright ? Math.min(0.018, 0.29 / live.stop.length) : 0.022, 'word', 'middle', title);
  say(live.far, upright || !tour ? 0 : -0.45, -0.44, upright ? 0.017 : 0.0165, 'word-red', upright || !tour ? 'middle' : 'start');
  if (!tour) return;
  const n = tour.names.length;
  // The square it is drawn in, and beside it (or on a narrow screen under it) what it is.
  const side = upright ? 0.045 : 0.064;
  const [cu, cd] = upright ? [-0.29, 0.405] : [-0.385, 0.335];
  const g = (l: P2[]) => trace(v, l.map(([a, b]) => p(cu + (a * side * 0.5) / wide, cd + (b * side * 0.5) / high)));
  pen.path(face(v, ([[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]] as P2[]).map(([a, b]) => p(cu + (a * side * 0.5) / wide, cd + (b * side * 0.5) / high))), 'page', o * (1 - title));
  const i = Math.min(n - 1, Math.max(0, Math.floor(tour.at)));
  // One goes up and out, and the next comes up from under it.
  const u = tour.at - i;
  const [comes, goes] = [part(u, 0, 0.05), i < n - 1 ? part(u, 0.95, 1) : 0];
  const [dim, rise] = [Math.min(comes, 1 - goes), (goes - (1 - comes)) * 0.07];
  const sign = tour.sign(i, part(u, 0.08, 0.86));
  pen.path(sign.pale.map(g).join(''), 'detail', o * dim);
  pen.path(sign.red.map(g).join(''), 'red', o * dim);
  if (sign.text) say(sign.text, cu, cd - (side * 0.24) / high, side * 0.55, 'word', 'middle', dim);
  if (upright) say(tour.names[i], 0, 0.25 + rise * 0.4, Math.min(0.0195, 0.29 / tour.names[i].length), 'word', 'middle', dim);
  else {
    say(tour.names[i], -0.27, 0.35 + rise, Math.min(0.036, 0.5 / tour.names[i].length), 'word', 'start', dim);
    say(tour.lines[i], -0.268, 0.245 + rise * 0.5, 0.0148, 'word', 'start', dim * 0.8);
  }
  const count = `${i + 1} / ${n}`;
  if (upright) say(count, 0.26, 0.405, 0.012, 'mono', 'middle', 1 - title); else say(count, -0.2, -0.435, 0.0135, 'mono', 'start', 1 - title);
  // How many of them are behind you.
  const cell = (a: number, b: number) => face(v, [p(-0.5 + a / n, foot - 0.02), p(-0.5 + b / n, foot - 0.02), p(-0.5 + b / n, foot), p(-0.5 + a / n, foot)]);
  pen.path(cell(0, clamp(tour.at, 0, n)), 'red-fill', o);
  pen.path(trace(v, [p(-0.5, foot - 0.02), p(0.5, foot - 0.02)]) + steps(1, n - 1, n - 2).map((a) => trace(v, [p(-0.5 + a / n, foot - 0.02), p(-0.5 + a / n, foot)])).join(''), 'detail', o);
};

/** Where the middle of the steering wheel is, tipped towards you. */
const HUB: P3 = [-0.06, 1.02, 0.356];
export type Grip = {
  r: number;
  /** The inside of the rim, as a share of it; and how far under its middle it is cut flat. */
  tube: number; flat?: number;
  /** Levers behind it, or a paddle on each side. */
  behind: 'levers' | 'paddles';
  /** How wide the mark at its top is, in degrees. */
  mark?: number;
  spokes: { pts: P2[]; tone?: Ink; /** One on each side. */ both?: boolean }[];
  /** What is in the middle of it, and all there is to see from close to. */
  pad: P2[]; tone: Ink;
  dress?: (d: Dress) => void;
};
type Dress = {
  lines: (list: P2[][], out: number, ink?: Ink, close?: boolean) => void;
  fills: (list: P2[][], out: number, ink: Ink) => void;
  knob: (z: number, u: number, r: number, from: number, to: number, ink: Ink) => void;
};
/**
 * The wheel, what is behind it, and the column all of it is on: drawn as one
 * thing, from the dash towards you, so that none of it goes through another.
 */
export const steering = (g: Grip): Solid[] => [{ ...brick(-0.19, 0.06, 0.8, 1.24, 0.14, 0.572, { ghost: true })[0], more: ({ pen, v, w, opacity, k }) => {
  const [cx, cy, cz] = HUB;
  const { r, tube, flat = 1 } = g;
  const [tx, ty] = [Math.sin(24 * DEG), Math.cos(24 * DEG)];
  /** Across, up and out towards you, from its middle: standing still, or turned with it. */
  const put = (z: number, u: number, out: number): P3 => w.pt([cx + u * tx - out * ty, cy + u * ty + out * tx, cz + z]);
  const [cs, sn] = [Math.cos(live.steer * DEG), Math.sin(live.steer * DEG)];
  const spun = (z: number, u: number, out = 0): P3 => put(z * cs + u * sn, u * cs - z * sn, out);
  const round = (pts: P3[]) => { const q = pts.map(v.turn); return q.some((m) => m[2] > v.near) ? '' : poly(hull(q.map((m): P2 => { const f = v.flat(m); return [f[0], f[1]]; }))); };
  const body = (pts: P3[], tone: Ink) => { const d = round(pts); pen.path(d, tone, opacity); pen.path(d, 'detail', opacity); };
  const solid = (pts: P2[], back: number, front: number, tone: Ink, at = spun) => {
    body([...pts.map(([z, u]) => at(z, u, back)), ...pts.map(([z, u]) => at(z, u, front))], 'end');
    const f = pts.map(([z, u]) => at(z, u, front));
    pen.path(face(v, f), tone, opacity);
    pen.path(trace(v, f, true), 'detail', opacity);
  };
  body([[-0.05, -0.05, -0.17], [0.05, -0.05, -0.17], [0.05, 0.035, -0.17], [-0.05, 0.035, -0.17], [-0.042, -0.045, -0.03], [0.042, -0.045, -0.03], [0.042, 0.03, -0.03], [-0.042, 0.03, -0.03]].map(([z, u, q]) => put(z, u, q)), 'end');
  for (const q of [-1, 1]) {
    if (g.behind === 'paddles') { body([[0.075, 0.02], [0.128, 0.05], [0.134, 0.012], [0.126, -0.03], [0.08, -0.012]].flatMap(([z, u]) => [put(q * z, u, -0.045), put(q * z, u, -0.038)]), 'lit'); continue; }
    body([[q * 0.036, -0.004, -0.06], [q * 0.036, 0.01, -0.06], [q * 0.105, 0.028, -0.052], [q * 0.105, 0.04, -0.052]].map(([z, u, m]) => put(z, u, m)), 'side');
    body([[q * 0.1, 0.024, -0.05], [q * 0.1, 0.044, -0.05], [q * 0.146, 0.04, -0.044], [q * 0.146, 0.062, -0.044]].map(([z, u, m]) => put(z, u, m)), 'top');
  }
  /** The rim at an angle: a circle, or one with its foot cut off and the corners of that taken round. */
  const at = (a: number, q: number, out: number): P3 => {
    const [c, s] = [Math.cos(a * DEG), Math.sin(a * DEG)];
    const far = q * r / (1 + Math.max(0, -s / flat - 1) * 0.92);
    return spun(far * c, far * s, out);
  };
  const loop = (q: number, out: number, n = 48) => steps(0, 360, n).map((a) => at(a, q, out));
  const band = (q0: number, q1: number, out: number) => face(v, [...loop(q0, out), ...loop(q1, out).reverse()]);
  // The rim: its far side, the spokes into it, then the side towards you.
  pen.path(band(0.99, tube + 0.01, -0.024), 'end', opacity);
  pen.path(trace(v, loop(0.99, -0.024)) + trace(v, loop(tube + 0.01, -0.024)), 'detail', opacity);
  for (const { pts, tone = 'side', both } of g.spokes) for (const q of both ? [-1, 1] : [1]) solid(pts.map(([z, u]): P2 => [z * q, u]), -0.018, 0, tone);
  pen.path(band(1, tube, 0), 'side', opacity);
  pen.path(trace(v, loop(1, 0)) + trace(v, loop(tube, 0)), 'detail', opacity);
  const near = k > 260;
  // Where the hands go it is thicker, and the leather meets in a seam.
  if (near) pen.path([28, 152, 208, 332].map((a) => trace(v, [tube, 1].map((q) => at(a, q, 0.001)))).join(''), 'detail', opacity);
  const mid = (1 + tube) / 2;
  if (near) pen.path(steps(32, 148, 26).concat(steps(212, 328, 26)).map((a) => trace(v, [mid - 0.015, mid + 0.015].map((q) => at(a, q, 0.001)))).join(''), 'thin', opacity);
  const m = g.mark ?? 0.7;
  pen.path(face(v, [at(90 - m, tube, 0.001), at(90 + m, tube, 0.001), at(90 + m, 1, 0.001), at(90 - m, 1, 0.001)]), 'red-fill', opacity);
  solid(g.pad, -0.004, 0.026, g.tone);
  if (!near) return;
  g.dress?.({
    lines: (list, out, ink = 'detail', close = false) => pen.path(list.map((l) => trace(v, l.map(([z, u]) => spun(z, u, out)), close)).join(''), ink, opacity),
    fills: (list, out, ink) => pen.path(list.map((l) => face(v, l.map(([z, u]) => spun(z, u, out)))).join(''), ink, opacity),
    knob: (z, u, q, from, to, ink) => solid(steps(0, 360, 12).slice(0, 12).map((a): P2 => [z + q * Math.cos(a * DEG), u + q * Math.sin(a * DEG)]), from, to, ink),
  });
} }];
/** The nib in the middle of it. */
export const NIB = (d: Dress, size = 1) => {
  d.lines([([[0, -0.034], [0.017, -0.004], [0.01, 0.026], [-0.01, 0.026], [-0.017, -0.004]] as P2[]).map(([z, u]): P2 => [z * size, u * size])], 0.027, 'detail', true);
  d.lines([[[0, -0.034 * size], [0, 0.002]]], 0.027);
};

/** A nib on a thread from the mirror: it swings as the car goes. */
const charm = ({ pen, v, w, opacity }: Brush) => {
  const a = (Math.sin(live.t * 2.3) * 5 - live.steer * 0.18) * DEG;
  const [x, y, z] = [0.098, 1.622, 0.0];
  const at = (d: number, s = 0): P3 => w.pt([x, y - d * Math.cos(a) + s * Math.sin(a), z + d * Math.sin(a) + s * Math.cos(a)]);
  pen.path(trace(v, [at(0), at(0.07)]), 'detail', opacity);
  pen.path(face(v, [at(0.07, -0.005), at(0.07, 0.005), at(0.09, 0.0115), at(0.122, 0), at(0.09, -0.0115)]), 'red-fill', opacity);
};

/** The same solids with their floor `low` metres further down. */
export const sink = (list: Solid[], low: number): Solid[] => (low ? moved(list, [0, -low, 0]) : list);

/* ── Parts ─────────────────────────────────────────────────────────────── */

/** The screen on its stand, against whatever is `behind` it. */
export const display = (shape: number, behind = DASH_X - 0.012): Solid[] => {
  const s = screenOf(shape);
  return lug(s.at[0], behind, soft(-s.wide / 2 - 0.012, s.wide / 2 + 0.012, s.at[1] - s.high / 2 - 0.012, s.at[1] + s.high / 2 + 0.012, 0.008), { more: map });
};
/** Where it ends below. */
export const footOf = (shape: number) => { const s = screenOf(shape); return s.at[1] - s.high / 2 - 0.012; };
/** What hangs from the roof: a mirror as wide as wanted, with the road behind in it; sun visors, and the nib. */
export const overhead = (lid: number, o: { wide?: number; visors?: boolean; nib?: boolean } = {}): Solid[] => {
  const h = o.wide ?? 0.125;
  return sink([
    ...(o.visors ? [-0.35, 0.35].flatMap((z) => lug(0.02, 0.04, soft(z - 0.19, z + 0.19, 1.7, 1.801, 0.018), { marks: [...seam([0.02, 1.716, z - 0.16], [0.02, 1.716, z + 0.16], 14)] })) : []),
    ...brick(0.1, 0.118, 1.704, 1.805, -0.013, 0.013),
    ...lug(0.09, 0.115, soft(-h, h, 1.63, 1.704, 0.016), { tone: 'top', marks: [
      patch(on(0.09, soft(-h + 0.01, h - 0.01, 1.639, 1.695, 0.012)), 'glass'),
      line([[0.09, 1.64, -0.07], [0.09, 1.672, -0.006]]), line([[0.09, 1.64, 0.07], [0.09, 1.672, 0.006]]), line([[0.09, 1.672, -h + 0.012], [0.09, 1.672, h - 0.012]]),
      line([[0.09, 1.64, 0.02], [0.09, 1.67, 0.001]], 'red'),
    ] }),
    ...(o.nib ? [{ ...brick(0.09, 0.106, 1.49, 1.625, -0.03, 0.03, { ghost: true })[0], more: charm }] : []),
  ], 1.805 - lid);
};
/** What you sit on. */
export const cushion = (z: number, half = 0.215): Solid[] => {
  const top = across([-0.37, 0.842, 0], [-0.84, 0.872, 0]);
  return shift(block([[-0.9, 0.7, half - 0.015], [-0.37, 0.72, half - 0.005], [-0.36, 0.84, half], [-0.85, 0.87, half - 0.015]], { edge: { 2: [line([top(0.06, -0.13), top(0.96, -0.12)]), line([top(0.06, 0.13), top(0.96, 0.12)])] } }), (p) => [p[0], p[1], p[2] + z]);
};
/** The tops of the doors, up to the glass. */
export const doors = (front = 0.3): Solid[] => block([[-0.42, 0.86, 0.69], [front, 0.86, 0.69], [front + 0.02, 0.92, 0.69], [-0.42, 0.92, 0.69]], {}, 0.632);

/** What the dash shows from here on. */
export const show = (d: Dash) => { live = d; };

/** How far a car at `s` has got on its way from the last stop to the next. */
export const legOf = ({ stops, run }: { stops: [until: number, name: string, at: number][]; run: [q: number, s: number][] }, q: number, s: number) => {
  const i = Math.max(0, stops.findIndex(([until]) => q <= until));
  const from = i ? stops[i - 1][2] : run[0][1];
  return clamp((s - from) / Math.max(1, stops[i][2] - from));
};
