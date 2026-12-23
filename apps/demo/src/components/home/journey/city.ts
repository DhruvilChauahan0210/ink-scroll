/**
 * The city: nine buildings off an Indian street, fronts to +z, each at home on
 * a lot 20 metres square. A wall carries its windows as marks on one solid, and
 * whatever hangs off it (balconies, boards, washing) goes in clusters, because
 * a street is thirty of these at once. `CITY_FAR` is the same nine for the far
 * end of it: right in outline and tone, and nearly silent.
 */

import { arched, box, facet, floors, hash, lines, mark, pane, prism, quad, rail, thin, turned, uprights, wire, type Dab, type Face, type On } from './built';
import { say } from './posters';
import { model, none, over, paint, steps, TONES, type Brush, type Model, type Skin, type Solid } from './solid';
import { DEG, face, lerp, reach, ruled, trace, unreach, type Ink, type P2, type P3 } from './stage';

/* ── Fewer strokes of the pen ──────────────────────────────────────────── */

/**
 * Small things that belong together: to the sorting one box, to the pen one
 * drawing. Past `loose` pixels to the metre you would see one through the other,
 * so there they are drawn singly, the nearest last; under `least`, not at all.
 */
export const cluster = (list: Solid[], { least = 0, loose = Infinity, silent, more }: { least?: number; loose?: number; silent?: boolean; more?: (b: Brush) => void } = {}): Solid[] => {
  const pts = list.flatMap((s) => s.faces.flatMap((f) => f.pts));
  const ends = [0, 1, 2].map((i) => pts.reduce(([a, b], p) => [Math.min(a, p[i]), Math.max(b, p[i])], [Infinity, -Infinity]));
  const parts = list.map((s) => ({ faces: s.ghost ? [] : s.faces, more: s.more, mid: [0, 1, 2].map((i) => { const q = s.faces.flatMap((f) => f.pts.map((p) => p[i])); return (Math.min(...q) + Math.max(...q)) / 2; }) as P3 }));
  const all = parts.flatMap((p) => p.faces);
  const far = (eye: P3, m: P3) => (eye[0] - m[0]) ** 2 + (eye[1] - m[1]) ** 2 + (eye[2] - m[2]) ** 2;
  return box(ends[0][0], ends[0][1], ends[1][0], ends[1][1], ends[2][0], ends[2][1], { ghost: true, more: (b) => {
    if (b.k < least) return;
    if (silent) { more?.(b); return; }
    if (b.k > loose) for (const p of [...parts].sort((x, y) => far(b.eye, y.mid) - far(b.eye, x.mid))) { paint(b, p.faces); p.more?.(b); }
    else { paint(b, all); for (const p of parts) p.more?.(b); }
    more?.(b);
  } });
};
/**
 * A stack of shapes, some set back from the rest, in the one order that is right
 * from anywhere: what lies flat, then the walls set back, then those that stand out.
 */
const layers = (back: Solid[], out: Solid[]): Solid[] => {
  const flat = (f: Face) => Math.abs(f.n[1]) > 0.9;
  const all = [...back, ...out].flatMap((s) => s.faces);
  const [caps, deep, front] = [all.filter(flat), back.flatMap((s) => s.faces.filter((f) => !flat(f))), out.flatMap((s) => s.faces.filter((f) => !flat(f)))];
  return cluster([{ faces: all }], { silent: true, more: (b) => { paint(b, caps); paint(b, deep); paint(b, front); } });
};
/** Several solids that are really one thing. */
export const one = (...list: Solid[][]): Solid[] => [{ faces: list.flat().flatMap((s) => s.faces) }];

/* ── What such buildings are made of ───────────────────────────────────── */

/** Cloth, a dish, a net: no thickness, and seen from both sides. */
const cloth = (pts: P3[], tone: Skin = 'top', marks: Dab[] = []): Solid => {
  const f = facet(pts, [1e3, -1e3, -1e3], tone);
  const back = facet(pts, [-1e3, 1e3, 1e3], tone);
  for (const q of [f, back]) { q.strokes = [{ pts: [...pts, pts[0]], ink: 'line' }]; for (const m of marks) q.strokes.push({ pts: m.pts, ink: m.ink ?? 'thin' }); }
  return { faces: [f, back] };
};
/** Seen from above, a roof is a floor with a wall round it. */
const roof = (x0: number, x1: number, y: number, z0: number, z1: number, t = 0.28): Dab[] => [
  { pts: [[x0 + t, y, z1 - t], [x1 - t, y, z1 - t], [x1 - t, y, z0 + t], [x0 + t, y, z0 + t]], fill: 'side', ink: 'line', close: true },
];
/** The black plastic tank that is on every one of them. */
const tank = (x: number, z: number, y: number, r = 0.75): Solid[] => [
  ...box(x - r, x + r, y, y + 0.5, z - r, z + r),
  ...turned(x, z, [[r, y + 0.5], [r * 1.05, y + 1.0], [r, y + 1.5], [r, y + 2.0], [r * 0.34, y + 2.3], [r * 0.34, y + 2.45]], { n: 12, rings: [0, 1, 2, 3, 5], tone: 'glass' }),
];
/** A dish, looking at its satellite. */
const dish = (x: number, z: number, y: number, r = 0.55): Solid[] => [
  cloth(Array.from({ length: 12 }, (_, i): P3 => { const a = i * 30 * DEG; return [x + r * Math.cos(a) + 0.25 * r * Math.sin(a), y + 0.9 + r * 0.8 * Math.sin(a), z - r * 0.6 * Math.sin(a)]; }), 'top', [mark([x, y + 0.9, z], [x + 0.2, y + 1.15, z + 0.55])]),
  ...box(x - 0.05, x + 0.05, y, y + 0.75, z - 0.05, z + 0.05),
];
/** A line of washing. */
const washing = (x0: number, x1: number, y: number, z: number, seed = 1): Solid[] => {
  const n = Math.max(2, Math.round((x1 - x0) / 0.8));
  const w = (x1 - x0) / n;
  return Array.from({ length: n }, (_, i): Solid => {
    const [a, h] = [x0 + i * w + w * 0.12, 0.55 + hash(seed + i * 3.3) * 0.7];
    return cloth([[a, y, z], [a + w * 0.76, y, z], [a + w * 0.74, y - h, z + 0.04], [a + w * 0.04, y - h, z + 0.04]], (['top', 'end', 'lit', 'top'] as const)[Math.floor(hash(seed * 2 + i) * 4)]);
  });
};
/** Windows in rows: two leaves, bars across them, a slab against the sun. */
const windows = (at: On, us: number[], ys: number[], wide: number, high: number, seed = 1, lit = 0.22): Dab[] => ys.flatMap((y, j) => us.flatMap((u, i) => [
  pane(at, u - wide / 2, u + wide / 2, y, y + high, hash(seed + i * 5.1 + j * 3.7) < lit ? 'lit' : 'glass'), mark(at(u, y), at(u, y + high)),
  ...[0.28, 0.52, 0.76].map((q) => thin(at(u - wide / 2, y + high * q), at(u + wide / 2, y + high * q))),
  pane(at, u - wide / 2 - 0.2, u + wide / 2 + 0.2, y + high + 0.12, y + high + 0.28, 'top'),
]));
/** A balcony shut in with an iron grille: someone's plants in it, or their washing. */
const cage = (x0: number, x1: number, y: number, z0: number, z1: number, high: number, seed: number): Solid[] => one(
  box(x0 - 0.1, x1 + 0.1, y - 0.18, y, z0, z1 + 0.1),
  box(x0, x1, y, y + high, z0, z1, { tone: 'glass', walls: (at, u, n) => (n === 2 ? [] : [
    ...(n || hash(seed) > 0.6 ? [] : steps(-u + 0.3, u - 0.7, 3).map((q, i): Dab => ({ pts: quad(at, q, q + 0.55, y + high - 0.35 - 0.6 - hash(seed + i) * 0.6, y + high - 0.35), fill: hash(seed + i * 7) < 0.4 ? 'lit' : 'side' }))),
    ...(n || hash(seed) < 0.45 ? [] : steps(-u + 0.35, u - 0.35, 4).flatMap((q): Dab[] => [{ pts: [at(q - 0.16, y), at(q + 0.16, y), at(q + 0.2, y + 0.3), at(q - 0.2, y + 0.3)], fill: 'top' }, thin(at(q - 0.25, y + 0.75), at(q, y + 0.3), at(q + 0.2, y + 0.8), at(q, y + 0.3), at(q, y + 0.9))])),
    ...uprights(at, -u, u, y, y + high, Math.max(3, Math.round(u / 0.16))), mark(at(-u, y + 0.95), at(u, y + 0.95)),
  ]) }),
);
/** An air conditioner's outdoor half. */
const cooler = (x: number, y: number, z: number): Solid[] => box(x - 0.42, x + 0.42, y, y + 0.6, z, z + 0.36, { front: [{ pts: Array.from({ length: 9 }, (_, i): P3 => [x - 0.12 + 0.2 * Math.cos(i * 45 * DEG), y + 0.3 + 0.2 * Math.sin(i * 45 * DEG), z + 0.361]), ink: 'thin' }] });
/** An arch cut in cusps, coming to a point. */
export const cusped = (at: On, u: number, y: number, wide: number, high: number, fill: Skin = 'glass', n = 5): Dab => {
  const r = wide / 2;
  const spring = y + high - r * 1.15;
  return { pts: [at(u - r, y), at(u + r, y), ...steps(0, 180, n * 5).map((a) => { const s = 1 - 0.17 * (1 - Math.abs(Math.sin((a / 180) * n * Math.PI))); return at(u + r * s * Math.cos(a * DEG), spring + r * s * (1 + 0.15 * Math.sin(a * DEG) ** 6) * Math.sin(a * DEG)); })], fill, ink: 'line', close: true };
};
/** A domed kiosk on four posts, for a roofline. */
export const chhatri = (x: number, z: number, y: number, r: number): Solid[] => cluster([
  ...one(
    box(x - r * 1.1, x + r * 1.1, y, y + r * 0.22, z - r * 1.1, z + r * 1.1, { tone: 'side' }),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, c]) => box(x + a * r * 0.78 - r * 0.1, x + a * r * 0.78 + r * 0.1, y + r * 0.22, y + r * 1.72, z + c * r * 0.78 - r * 0.1, z + c * r * 0.78 + r * 0.1, { tone: 'side' })),
  ),
  ...one(
    turned(x, z, [[r * 1.45, y + r * 1.72], [r * 1.2, y + r * 1.95]], { n: 12, tone: 'top' }),
    turned(x, z, [[r * 0.98, y + r * 1.95], [r * 1.04, y + r * 2.25], [r * 0.86, y + r * 2.7], [r * 0.4, y + r * 3.05], [r * 0.08, y + r * 3.2], [r * 0.04, y + r * 3.75]], { n: 12, rings: [0], tone: 'top' }),
  ),
], { loose: 0 });
type Sign = [text: string, x: number, y: number, size: number, ink?: 'word' | 'word-red' | 'mono'];
/** Boards along one wall, and what is painted on them. */
const boards = (list: [x0: number, x1: number, y0: number, y1: number, tone: Skin, ...signs: Sign[]][], z: number): Solid[] => cluster(
  list.flatMap(([a, b, c, d, tone]) => box(a, b, c, d, z, z + 0.14, { front: [{ pts: quad((u, y) => [u, y, z + 0.141], a + 0.08, b - 0.08, c + 0.08, d - 0.08), fill: tone, ink: 'thin', close: true }] })),
  { more: (b) => { for (const [, , , , , ...signs] of list) for (const [text, x, y, size, ink] of signs) say(b, text, [x, y, z + 0.15], size, ink); } },
);

/* ── 0. A block in the bazaar ──────────────────────────────────────────── */

const bazaar = () => {
  const F = 6.4;
  /** A shop's mouth: its shutter up as far as `open`, and the light on behind it. */
  const shop = (at: On, a: number, b: number, open: number): Dab[] => [
    pane(at, a, b, 0.2, 2.75, 'lit'), ...(open > 0.3 ? [0.62, 1.05, 1.5, 1.95].filter((y) => y < 0.2 + open * 2.5).flatMap((y): Dab[] => [{ pts: quad(at, a + 0.1, b - 0.1, y, y + 0.09), fill: 'side' }, ...steps(a + 0.25, b - 0.25, 6).map((u, i): Dab => ({ pts: quad(at, u - 0.1, u + 0.1, y + 0.09, y + 0.24 + hash(i + y) * 0.12), fill: hash(i * 3 + y) < 0.5 ? 'glass' : 'end' }))]) : []),
    pane(at, a, b, 0.2 + open * 2.55, 2.75, 'end'), ...lines(at, a, b, 0.2 + open * 2.55, 2.75, Math.max(2, Math.round((1 - open) * 14))),
  ];
  const house = (a: number, b: number, y: number, z0: number, front: (at: On, half: number) => Dab[], left?: (at: On, half: number) => Dab[]): Solid[] => box(a, b, 0, y, z0, F, {
    top: roof(a, b, y, z0, F), walls: (at, u, n) => (n === 0 ? front(at, u) : n === 2 ? windows(at, steps(-u + 1.2, u - 1.2, 2), [5, 8.2], 1, 1.2, a) : n === 3 && left ? left(at, u) : windows(at, [-3.5, 0, 3.5], steps(5, y - 2.6, y > 13 ? 2 : 1), 1, 1.3, b)),
  });
  return [
    ...house(-9.8, -3.1, 13.2, -7, (at, u) => [...shop(at, -u + 0.25, -0.15, 1), ...shop(at, 0.15, u - 0.25, 0.45), ...windows(at, [2.1], [5.1, 8.2, 11.1], 1.3, 1.4, 4), mark(at(-u, 12.6), at(u, 12.6)), thin(at(-u, 7.2), at(u, 7.2)), thin(at(-u, 10.3), at(u, 10.3))],
      // Somebody's advertisement, on the blank side of the house.
      (at, u) => [{ pts: quad(at, -u + 1, u - 1.2, 5.2, 11.6), fill: 'end', ink: 'line', close: true }, thin(at(-u + 1.2, 5.4), at(u - 1.4, 5.4), at(u - 1.4, 11.4), at(-u + 1.2, 11.4), at(-u + 1.2, 5.4)), { pts: [at(-u + 2, 6.9), at(u - 2.4, 6.9)], ink: 'red' }]),
    ...house(-3.1, 4.0, 15.2, -8, (at, u) => [...shop(at, -u + 0.25, u - 0.25, 0.9), mark(at(-u, 14.5), at(u, 14.5)), ...[4.4, 7.6, 10.9].flatMap((y) => [pane(at, -2.6, -1.2, y, y + 2.3, y === 7.6 ? 'lit' : 'glass'), mark(at(-1.9, y), at(-1.9, y + 2.3)), pane(at, 0.2, 2.6, y + 0.8, y + 2.3, y === 4.4 ? 'lit' : 'glass'), mark(at(1.4, y + 0.8), at(1.4, y + 2.3))])]),
    ...house(4.0, 9.8, 11.8, -6.4, (at, u) => [...shop(at, -u + 0.25, -0.1, 0), ...shop(at, 0.2, u - 0.25, 0.8), ...windows(at, [-1.5, 1.5], [5.2, 8.6], 1.5, 1.5, 9), thin(at(-u, 11.2), at(u, 11.2))]),
    // The slab over the pavement, and the boards on it.
    ...box(-9.8, 9.8, 3.9, 4.06, F, F + 1.1),
    ...boards([
      [-9.6, -3.3, 3.14, 4.18, 'end', ['किराना स्टोर', -6.45, 3.45, 0.66]], [-2.9, 3.8, 3.14, 4.18, 'glass', ['MEDICAL', 0.8, 3.41, 0.68], ['+', -2.2, 3.37, 0.9, 'word-red']],
      [4.2, 6.8, 3.14, 4.18, 'end', ['चाय', 5.5, 3.43, 0.72]], [7.0, 9.6, 3.14, 4.18, 'glass', ['MOBILE', 8.3, 3.72, 0.36], ['REPAIR', 8.3, 3.3, 0.36]],
    ], F + 1.1),
    // Balconies: a grille on the first house, open ones with washing on the second.
    ...cluster([5.0, 8.1, 11.0].flatMap((y, i) => cage(-9.2, -6.1, y, F, F + 1.1, i === 2 ? 1.9 : 2.1, 3 + i * 2))),
    ...cluster([4.4, 7.6, 10.9].flatMap((y, i) => [
      ...one(box(-2.9, 3.8, y - 0.16, y, F, F + 1.2), box(-2.9, 3.8, y + 0.95, y + 1.03, F + 1.1, F + 1.18)),
      ...wire(-2.9, 3.8, y, y + 1, F + 1.12, F + 1.16, rail((u, h) => [u, h, F + 1.14], -2.9, 3.8, y, 0.95, 0.22), 16), ...washing(i === 1 ? -2.6 : 0.6, i === 1 ? 0.6 : 3.4, y + 2.15, F + 0.95, i + 2),
    ])),
    ...cluster([...cooler(6.9, 5.3, F), ...cooler(9.2, 8.6, F), ...cooler(-4.0, 4.4, F)], { least: 9 }),
    // The pavement: sacks, crates, a rack of brooms, a gas cylinder.
    ...cluster([
      ...[-9.1, -8.3, -7.5].flatMap((x, i) => turned(x, F + 0.65, [[0.34, 0], [0.38, 0.35], [0.3, 0.62 + i * 0.08], [0.33, 0.7 + i * 0.08]], { n: 8, rings: [2, 3] })),
      ...[[-2.4, 0], [-2.4, 0.4], [-1.6, 0], [4.4, 0]].flatMap(([x, y]) => box(x - 0.36, x + 0.36, y, y + 0.38, F + 0.3, F + 0.85, { front: lines((u, h) => [x + u, h, F + 0.851], -0.36, 0.36, y, y + 0.38, 3) })),
      ...box(5.1, 6.5, 0.7, 0.82, F + 0.3, F + 0.95), ...[5.2, 6.35].flatMap((x) => box(x, x + 0.08, 0, 0.7, F + 0.35, F + 0.9)), ...turned(5.5, F + 0.6, [[0.16, 0.82], [0.2, 1.0], [0.08, 1.16]], { n: 8 }), ...turned(3.4, F + 0.6, [[0.19, 0], [0.19, 0.55], [0.08, 0.7]], { n: 8 }),
    ], { least: 9 }),
    // The roofs.
    ...cluster([...tank(-8, -3.6, 13.2), ...dish(-5.2, 4.6, 13.2), ...washing(-8.6, -4.4, 14.9, 1.2, 9), ...[-8.8, -4.3].flatMap((x) => box(x - 0.04, x + 0.04, 13.2, 15, 1.18, 1.26))]),
    ...cluster([...box(-2.4, 0.6, 15.2, 17.4, -7, -3.6, { front: [pane((u, y) => [-0.9 + u, y, -3.6], -0.45, 0.45, 15.2, 17.1)] }), ...tank(-0.9, -5.3, 17.4, 0.8), ...dish(2.8, 4.4, 15.2, 0.6), ...tank(2.6, -4.6, 15.2)]),
    ...cluster([...dish(5.0, 4.8, 11.8), ...dish(6.2, 5.0, 11.8, 0.42), ...tank(8, -3, 11.8, 0.8)]),
    ...box(-9.81, -9.8, 5.2, 11.6, -6, 5.2, { ghost: true, more: (b) => { say(b, 'गरम चाय', [-9.82, 8.6, -0.4], 2.1, 'word', { right: [0, 0, 1] }); say(b, 'hot, sweet, two minutes', [-9.82, 5.95, -0.4], 0.52, 'mono', { right: [0, 0, 1] }); } }),
  ];
};

/* ── 1. Flats by the sea ───────────────────────────────────────────────── */

const deco = () => {
  const [G, N, S] = [3.6, 6, 3];
  const storeys = Array.from({ length: N }, (_, i) => G + i * S);
  const top = G + N * S;
  /** The rounded end of a balcony, drawn in by `g`. */
  const corner = (q: number, g: number): P2[] => [[q * 3.4, 3.2], [q * (8.9 - g), 3.2], ...steps(0, 90, 6).map((a): P2 => [q * (6.4 + (2.5 - g) * Math.cos(a * DEG)), 4.3 + (2.5 - g) * Math.sin(a * DEG)]), [q * 3.4, 6.8 - g]];
  return [
    ...box(-8.4, 8.4, 0, top + 0.9, -8.6, 3.2, { top: roof(-8.4, 8.4, top + 0.9, -8.6, 3.2), walls: (at, u, n) => (n % 2 ? [...windows(at, [-3.8, 0, 3.8], storeys.map((y) => y + 0.9), 1.5, 1.4, n * 7), mark(at(-u, 3.3), at(u, 3.3)), mark(at(-u, top + 0.2), at(u, top + 0.2))] : windows(at, [-6, -2, 2, 6], storeys.map((y) => y + 0.9), 1.3, 1.3, n)) }),
    ...box(-3.4, 3.4, 0, top + 1.8, 3.2, 6.2, { top: roof(-3.4, 3.4, top + 1.8, 3.2, 6.2), front: [
      ...storeys.flatMap((y, i) => [-2.15, 2.15].flatMap((u) => [pane((x, h) => [x, h, 6.2], u - 0.85, u + 0.85, y + 0.8, y + 2.2, hash(i * 3 + u) < 0.28 ? 'lit' : 'glass'), mark([u, y + 0.8, 6.2], [u, y + 2.2, 6.2])])),
      ...[0.35, 0.65, 0.95].map((h) => mark([-3.4, top + h, 6.2], [3.4, top + h, 6.2])), pane((x, h) => [x, h, 6.2], -2.9, -1.3, 0.3, 2.6, 'lit'), pane((x, h) => [x, h, 6.2], 1.3, 2.9, 0.3, 2.6),
    ] }),
    // Eyebrows over the windows.
    ...[-1, 1].flatMap((q) => cluster(storeys.flatMap((y) => box(q > 0 ? 1.1 : -3.3, q > 0 ? 3.3 : -1.1, y + 2.35, y + 2.47, 6.2, 6.85)))),
    // Balconies that go round the corner: a band of wall, a band of shade.
    ...[-1, 1].flatMap((q) => layers([
      ...prism(corner(q, 0.55), 0, top, { tone: 'glass', on: (at, u, n) => (n < 1 || n > 8 ? [] : [...storeys.flatMap((y): Dab[] => (n < 8 && hash(y + n * 3 + q) < 0.2 ? [{ pts: quad(at, -u, u, y + 0.95, y + S - 0.25), fill: 'lit' }] : [])), thin(at(u, 0), at(u, top)), ...(n === 8 ? steps(-u, u, 4).slice(1, 4).map((x) => mark(at(x, 0), at(x, top))) : [])]) }),
    ], [
      ...storeys.flatMap((y) => prism(corner(q, 0), y - 0.25, y + 0.95, { on: (at, u) => [thin(at(-u, y + 0.5), at(u, y + 0.5)), thin(at(-u, y + 0.7), at(u, y + 0.7))] })), ...prism(corner(q, 0), top - 0.25, top + 0.6),
    ])),
    // The fin, stepped at its head, with the name of the house on it.
    ...cluster(one(box(-0.75, 0.75, 3.1, top + 4.2, 6.2, 7.5, { front: [-0.45, 0.45].map((x) => mark([x, 3.3, 7.501], [x, top + 3.9, 7.501])) }), ...[-1, 1].map((q) => box(q > 0 ? 0.75 : -1.05, q > 0 ? 1.05 : -0.75, 3.1, top + 3, 6.2, 7.1))), { more: (b) => say(b, 'SAGAR MAHAL', [-0.21, top - 5.2, 7.52], 0.74, 'word', { right: [0, -1, 0], up: [1, 0, 0] }) }),
    ...box(-3.2, 3.2, 2.85, 3.1, 6.2, 8.3, { front: [{ pts: [[-3.2, 2.97, 8.301], [3.2, 2.97, 8.301]], ink: 'red' }] }), ...cluster([-2.9, 2.7].flatMap((x) => box(x, x + 0.2, 0, 2.85, 7.9, 8.1))),
    ...cluster([...box(-2, 2.6, top + 0.9, top + 3.4, -6, -2.6), ...tank(-5.6, -4, top + 0.9, 0.9), ...tank(5.4, -4.6, top + 0.9, 0.9), ...tank(0.3, -4.3, top + 3.4, 0.9), ...dish(-5.6, 1.6, top + 0.9, 0.6), ...washing(3.6, 7.4, top + 2.8, 0.6, 5)]),
  ];
};

/* ── 2. The old bazaar ─────────────────────────────────────────────────── */

const haveli = () => {
  const F = 5.4;
  /** A window that leans out to look at the street without being seen: bracket, screen, little dome. */
  const jharokha = (x: number, y: number, seed: number): Solid[] => {
    const plan = (s: number, out = 0): P2[] => [[x - 1.0 * s, F], [x - 0.6 * s, F + 0.85 * s + out], [x + 0.6 * s, F + 0.85 * s + out], [x + 1.0 * s, F]];
    return one(
      prism(plan(0.35), y - 0.6, y, { to: plan(1) }),
      prism(plan(1), y, y + 1.9, { on: (at, u, n) => (n === 3 ? [] : [cusped(at, 0, y + 0.55, u * 1.5, 1.2, hash(seed + n) < 0.3 ? 'lit' : 'glass', 3), ...lines(at, -u * 0.8, u * 0.8, y + 0.08, y + 0.5, 3), ...uprights(at, -u * 0.8, u * 0.8, y + 0.08, y + 0.5, 5)]) }),
      prism(plan(1.28, 0.04), y + 1.9, y + 2.02),
      turned(x, F + 0.66, [[0.58, y + 2.02], [0.62, y + 2.2], [0.5, y + 2.5], [0.2, y + 2.7], [0.03, y + 2.78], [0.02, y + 3.05]], { n: 10, rings: [0] }),
    );
  };
  const xs = steps(-7.6, 7.6, 4);
  return [
    ...box(-9.6, 9.6, 0, 10.6, -8, F, { top: roof(-9.6, 9.6, 10.6, -8, F), walls: (at, u, n) => [
      mark(at(-u, 4.5), at(u, 4.5)), mark(at(-u, 10.1), at(u, 10.1)), thin(at(-u, 4.25), at(u, 4.25)), ...steps(-u + 0.5, u - 0.5, 24).map((q): Dab => ({ pts: [at(q - 0.28, 10.1), at(q - 0.2, 10.42), at(q, 10.52), at(q + 0.2, 10.42), at(q + 0.28, 10.1)], ink: 'thin' })),
      ...(n ? [-4.4, -1.5, 1.5, 4.4].flatMap((q, i) => [cusped(at, q, 0.4, 2, 3.3, i === 2 ? 'lit' : 'glass'), cusped(at, q, 5.4, 1.2, 2, 'glass', 3), cusped(at, q, 8.1, 0.9, 1.4, 'glass', 3)])
        : xs.flatMap((q, i): Dab[] => [pane(at, q - 1.7, q + 1.7, 0.15, 4.0, 'end'), cusped(at, q, 0.2, 2.9, 3.6, i % 3 === 1 ? 'lit' : 'glass', 7), ...(i < 4 ? [thin(at(q + 1.9, 0.2), at(q + 1.9, 4.2)), ...[5.2, 6.8, 8.6].map((y) => cusped(at, q + 1.9, y, 0.6, 1.1, 'end', 3))] : [])])),
    ] }),
    // The crown of it, stepped up in the middle.
    ...box(-5.5, 5.5, 10.6, 13.3, -4, F, { top: roof(-5.5, 5.5, 13.3, -4, F), walls: (at, u) => [mark(at(-u, 12.8), at(u, 12.8)), ...steps(-u + 0.4, u - 0.4, 14).map((q): Dab => ({ pts: [at(q - 0.26, 12.8), at(q, 13.2), at(q + 0.26, 12.8)], ink: 'thin' }))] }),
    ...cluster(xs.flatMap((x, i) => jharokha(x, 5.2, i)), { loose: 24 }), ...cluster(xs.flatMap((x, i) => jharokha(x, 7.95, i + 9)), { loose: 24 }), ...cluster([-3.8, 0, 3.8].flatMap((x, i) => jharokha(x, 10.75, i + 20)), { loose: 24 }),
    ...chhatri(-8, 3.8, 10.6, 0.95), ...chhatri(8, 3.8, 10.6, 0.95), ...chhatri(0, 3.6, 13.3, 1.15), ...chhatri(-8, -6.4, 10.6, 0.95), ...chhatri(8, -6.4, 10.6, 0.95),
    // Under the arches: an awning over every other shop, cloth hung out, a cart's worth of pots.
    ...boards([[-9.2, -6.0, 3.55, 4.2, 'glass', ['साड़ी', -7.6, 3.72, 0.46]], [-1.6, 1.6, 3.55, 4.2, 'glass', ['JEWELLERS', 0, 3.74, 0.4]], [6.0, 9.2, 3.55, 4.2, 'glass', ['जूती', 7.6, 3.72, 0.46]]], F),
    ...cluster([-3.8, 3.8].flatMap((x, i) => { const p = (u: number, q: number): P3 => [x + u, lerp(3.4, 2.7, q), F + q * 1.5]; return [cloth([p(-1.7, 0), p(1.7, 0), p(1.7, 1), p(-1.7, 1)], i ? 'end' : 'top', steps(-1.7, 1.7, 8).slice(1, 8).map((u) => mark(p(u, 0), p(u, 1)))), ...[-1.6, 1.55].flatMap((u) => box(x + u, x + u + 0.06, 0, 2.7, F + 1.4, F + 1.46))]; })),
    ...cluster([...[-8.8, -8.1, -7.4, -6.7].map((x, i) => cloth([[x, 2.7, F + 0.3], [x + 0.55, 2.7, F + 0.3], [x + 0.6, 0.9 - (i % 2) * 0.3, F + 0.36], [x - 0.04, 0.9 - (i % 2) * 0.3, F + 0.36]], i % 2 ? 'lit' : 'top')), ...[6.6, 7.4, 8.3].flatMap((x, i) => turned(x, F + 0.7, [[0.2, 0], [0.38, 0.3], [0.16, 0.6], [0.24, 0.72 + i * 0.05]], { n: 9, rings: [0, 2, 3] }))], { least: 9 }),
  ];
};

/* ── 3. The hall ───────────────────────────────────────────────────────── */

const hall = () => {
  const pointed = (at: On, u: number, y: number, wide: number, high: number, fill: Skin): Dab[] => [arched(at, u, y, wide * 1.26, high * 1.07, 'end', 1.35), arched(at, u, y, wide, high, fill, 1.35)];
  const corners = [[-7.9, 5.9], [7.9, 5.9], [-7.9, -6.6], [7.9, -6.6]];
  return [
    ...box(-10, 10, 0, 1, -8.6, 8.6, { front: [mark([-10, 0.75, 8.601], [10, 0.75, 8.601])] }), ...cluster([0, 1, 2].flatMap((i) => box(-3.4 - i * 0.35, 3.4 + i * 0.35, 0, 0.75 - i * 0.25, 8.6 + i * 0.45, 9.05 + i * 0.45))),
    ...box(-9.4, 9.4, 1, 10.4, -8, 7.4, { top: roof(-9.4, 9.4, 10.4, -8, 7.4), walls: (at, u, n) => [
      ...(n ? steps(-u + 1.6, u - 1.6, n % 2 ? 4 : 5) : [-7.7, -5.3, 5.3, 7.7]).flatMap((x, i) => pointed(at, x, 1.4, 1.7, 3.8, i === n % 3 ? 'lit' : 'glass')),
      mark(at(-u, 5.8), at(u, 5.8)), thin(at(-u, 6.1), at(u, 6.1)), ...steps(-u + 1.3, u - 1.3, n % 2 ? 6 : 8).flatMap((x) => arched(at, x, 6.4, 1.05, 2.5, hash(x + n) < 0.25 ? 'lit' : 'glass', 1.35)),
      mark(at(-u, 9.4), at(u, 9.4)), ...steps(-u + 0.4, u - 0.4, 26).map((q): Dab => ({ pts: [at(q - 0.24, 9.7), at(q - 0.24, 10.1), at(q, 10.28), at(q + 0.24, 10.1), at(q + 0.24, 9.7)], ink: 'thin' })),
    ] }),
    // The porch: three pointed arches between piers, and a pavilion roof.
    ...box(-3.8, 3.8, 1, 8.2, 7.4, 8.5, { walls: (at, u, n) => (n ? [] : [...[-2.3, 0, 2.3].flatMap((x) => pointed(at, x, 1.02, x ? 1.5 : 1.8, x ? 4.4 : 5, x ? 'glass' : 'lit')), mark(at(-u, 6.7), at(u, 6.7)), ...steps(-u + 0.3, u - 0.3, 12).map((q): Dab => ({ pts: [at(q - 0.2, 7), at(q - 0.2, 7.5), at(q, 7.75), at(q + 0.2, 7.5), at(q + 0.2, 7)], ink: 'thin' }))]) }),
    ...prism([[-4.2, 7.4], [-4.2, 8.9], [4.2, 8.9], [4.2, 7.4]], 8.2, 8.4),
    // The drum and its dome; a kiosk at each corner of the roof.
    ...cluster([
      ...box(-4.6, 4.6, 10.4, 12, -4.9, 4.3), ...turned(0, -0.3, [[4.1, 12], [4.1, 15.2]], { n: 16, flat: true, on: (at, u) => [arched(at, 0, 12.5, u * 1.15, 2.4, 'glass', 1.35)] }), ...turned(0, -0.3, [[4.9, 15.2], [4.7, 15.6]], { n: 20 }),
      ...turned(0, -0.3, [[4.1, 15.6], [4.45, 16.8], [4.3, 18.2], [3.5, 19.9], [2.2, 21.4], [0.9, 22.5], [0.55, 22.9]], { n: 20, rings: [0, 6] }), ...turned(0, -0.3, [[0.85, 22.9], [0.9, 23.2], [0.3, 23.6], [0.42, 24.1], [0.1, 24.6], [0.04, 26.4]], { n: 8, rings: [0, 1] }),
    ], { loose: 11 }),
    ...corners.flatMap(([x, z]) => chhatri(x, z, 10.4, 1.15)), ...cluster([-3.3, 3.3].flatMap((x) => turned(x, 8.1, [[0.3, 8.4], [0.36, 8.8], [0.2, 9.2], [0.03, 9.9]], { n: 8, rings: [0] }))),
  ];
};

/* ── 4. The IT park ────────────────────────────────────────────────────── */

const office = () => {
  const [top, G, S] = [34, 5, 3.6];
  const shades = steps(G + S, G + S * 8, 7);
  return [
    ...box(-6.2, 9, 0, top, -9, 3.4, { tone: undefined, top: roof(-6.2, 9, top, -9, 3.4), walls: (at, u, n) => [
      pane(at, -u + 0.4, u - 0.4, 0.3, 4.2, n ? 'glass' : 'lit'), ...floors(at, -u + 0.25, u - 0.25, G, top - 0.8, { storey: S, panes: n % 2 ? 7 : 9, glass: 0.74, seed: 60 + n, lit: 0.16 }), ...[-0.34, 0, 0.34].map((q) => mark(at(q * u * 2 * 0.98, G), at(q * u * 2 * 0.98, top - 0.8))), mark(at(-u, top - 0.5), at(u, top - 0.5)),
    ] }),
    // Lifts and stairs, in a tower of their own with no glass in it but a slit.
    ...box(-9.8, -6.2, 0, top + 2.6, -7, 4.4, { top: roof(-9.8, -6.2, top + 2.6, -7, 4.4), walls: (at, u, n) => [...lines(at, -u, u, 0, top + 2.6, 22), ...(n % 2 ? [] : [pane(at, -0.35, 0.35, 5, top + 1)])], front: [{ pts: [[-9.8, top + 1.6, 4.401], [-6.2, top + 1.6, 4.401]], ink: 'red' }] }),
    // Shades at every floor, against a sun that means it.
    ...cluster(shades.flatMap((y) => box(-6.1, 9.7, y - 0.12, y, 3.4, 4.15))), ...cluster(shades.flatMap((y) => box(9, 9.7, y - 0.12, y, -9, 3.4))),
    // The porch, and what it is called.
    ...box(-4.6, 5.4, 4.0, 5.1, 3.4, 7.2, { more: (b) => say(b, 'TECH PARK', [0.4, 4.27, 7.22], 0.82) }), ...cluster([-4.2, 4.8].flatMap((x) => box(x - 0.18, x + 0.18, 0, 4, 6.6, 6.96))),
    // The gate: a wall, a bar across, and a guard with a register.
    ...cluster([...box(-9.8, -4.4, 0, 1.3, 9.4, 9.6, { front: uprights((x, y) => [-7.1 + x, y, 9.601], -2.7, 2.7, 0, 1.3, 9) }), ...box(4.6, 9.8, 0, 1.3, 9.4, 9.6, { front: uprights((x, y) => [7.2 + x, y, 9.601], -2.6, 2.6, 0, 1.3, 9) })]),
    ...box(-4.3, -2.3, 0, 2.6, 7.9, 9.7, { walls: (at, u) => [pane(at, -u + 0.2, u - 0.2, 1.1, 2.2, 'lit'), mark(at(0, 1.1), at(0, 2.2))] }), ...box(-4.6, -2.0, 2.6, 2.78, 7.6, 9.95),
    ...cluster([...box(-1.9, -1.6, 0, 1.1, 9.35, 9.65), ...box(-1.6, 4.4, 0.92, 1.04, 9.45, 9.55, { front: steps(-1.6, 4.4, 8).slice(0, 8).map((x) => ({ pts: [[x + 0.1, 0.98, 9.551], [x + 0.45, 0.98, 9.551]], ink: 'red' as const })) })]),
    // On top: chillers in a row, and a phone mast, because there is always one.
    ...cluster([...[-4, -0.6, 2.8].flatMap((x) => box(x, x + 2.6, top, top + 1.7, -7.6, -3.4, { walls: (at, u) => lines(at, -u + 0.1, u - 0.1, top + 0.2, top + 1.6, 5) })), ...tank(7.2, -6, top, 0.9)]),
    ...wire(6, 7.4, top, top + 9, 0.2, 1.6, [['line', [[6, 0.2], [7.4, 0.2], [7.4, 1.6], [6, 1.6]].map(([x, z]): P3[] => [[x, top, z], [lerp(x, 6.7, 0.75), top + 9, lerp(z, 0.9, 0.75)]])], ['thin', steps(0, 1, 6).slice(0, 6).flatMap((q): P3[][] => { const a = (s: number, i: number): P3 => { const [x, z] = [[6, 0.2], [7.4, 0.2], [7.4, 1.6], [6, 1.6]][i % 4]; return [lerp(x, 6.7, s * 0.75), top + 9 * s, lerp(z, 0.9, s * 0.75)]; }; return [0, 1, 2, 3].map((i) => [a(q, i), a(q + 1 / 6, i + 1)]); })]], 7),
    ...cluster([0, 1, 2].flatMap((i) => box(6.3 + i * 0.3, 6.5 + i * 0.3, top + 7, top + 8.8, i === 1 ? 1.2 : 1.1, i === 1 ? 1.35 : 1.25)), { least: 8 }),
  ];
};

/* ── 5. A housing society ──────────────────────────────────────────────── */

const society = () => {
  const [G, S, N] = [3.4, 3.15, 12];
  const top = G + S * N;
  const ys = Array.from({ length: N }, (_, i) => G + i * S);
  return [
    ...box(-8, 8, G, top + 0.9, -7.6, 3.4, { top: roof(-8, 8, top + 0.9, -7.6, 3.4), walls: (at, u, n) => (n % 2
      ? [...windows(at, [-3.6, 3.2], ys.map((y) => y + 0.9), 1.3, 1.3, n * 5, 0.25), { pts: quad(at, -1.1, 0.7, G, top + 0.9), fill: 'top' as const }, ...windows(at, [-0.2], ys.map((y) => y + 1.3), 0.6, 0.7, n * 9, 0.2), mark(at(-5.1, G), at(-5.1, top)), mark(at(-4.95, G), at(-4.95, top))]
      : [...windows(at, n ? [-6, -2, 2, 6] : [-7.4, 7.4], ys.map((y) => y + 0.9), n ? 1.3 : 0.7, 1.3, n + 2, 0.25), mark(at(-u, top + 0.1), at(u, top + 0.1))]) }),
    // Cars go under it: pillars, and the dark.
    ...box(-7.4, 7.4, 0, G, -7, 2.4, { tone: 'glass', front: [] }), ...cluster([-7.6, -4.6, 4.6, 7.6].flatMap((x) => box(x - 0.24, x + 0.24, 0, G, 2.7, 3.2))),
    // The stairs, up the front of it, with a screen of holes to breathe through.
    ...box(-1.7, 1.7, 0, top + 4.2, 3.4, 5.4, { top: roof(-1.7, 1.7, top + 4.2, 3.4, 5.4), front: ((at: On): Dab[] => [
      pane(at, -0.95, 0.95, 0.2, 2.6, 'lit'), pane(at, -0.6, 0.6, G + 0.6, top + 0.6, 'glass'), ...ys.map((y) => mark(at(-0.6, y + S * 0.5), at(0.6, y + S * 0.5))), ...lines(at, -0.6, 0.6, G + 0.6, top + 0.6, N * 5), thin(at(0, G + 0.6), at(0, top + 0.6)), { pts: [at(-1.7, top + 3.8), at(1.7, top + 3.8)], ink: 'red' },
    ])((u, y) => [u, y, 5.4]), more: (b) => { say(b, 'A', [0, top + 1.7, 5.41], 1.9); } }),
    // Two stacks of balconies, every one of them grilled.
    ...[-1, 1].flatMap((q) => cluster(ys.flatMap((y, i) => cage(q > 0 ? 2.2 : -6.8, q > 0 ? 6.8 : -2.2, y, 3.4, 4.9, 2.35, i * 1.7 + q + 3)))),
    ...cluster([1, 4, 5, 8, 10].flatMap((i) => [-1, 1].flatMap((q) => (hash(i + q) < 0.6 ? cooler(q * 7.5, ys[i] + 0.1, 3.4) : []))), { least: 9 }),
    // The gate, and the name everybody gives the rickshaw.
    ...boards([[-3.2, 3.2, 3.2, 4.3, 'glass', ['SHANTI KUNJ', 0, 3.5, 0.78]]], 9.2),
    ...cluster([...[-3.2, 2.8].flatMap((x) => box(x, x + 0.4, 0, 3.2, 9.1, 9.5)), ...[-1, 1].flatMap((q) => box(q > 0 ? 3.2 : -9.8, q > 0 ? 9.8 : -3.2, 0, 1.5, 9.2, 9.4, { front: [...lines((x, y) => [q * 6.5 + x, y, 9.401], -3.3, 3.3, 0, 1.5, 3), ...uprights((x, y) => [q * 6.5 + x, y, 9.401], -3.3, 3.3, 0, 1.5, 6)] }))]),
    // Water for twelve floors.
    ...cluster([...[-6.4, -2.6].flatMap((x) => [-6, -3.4].flatMap((z) => box(x - 0.15, x + 0.15, top + 0.9, top + 2.4, z - 0.15, z + 0.15))), ...box(-6.8, -2.2, top + 2.4, top + 4.2, -6.4, -3, { walls: (at, u) => [thin(at(-u, top + 3.3), at(u, top + 3.3))] })]),
    ...cluster([...tank(3.2, -5, top + 0.9, 0.85), ...tank(5.6, -5, top + 0.9, 0.85), ...dish(5.8, 1.8, top + 0.9, 0.55), ...dish(-5.8, 2, top + 0.9, 0.55), ...washing(2.6, 6.8, top + 2.8, -1.4, 7), ...[2.5, 6.9].flatMap((x) => box(x - 0.04, x + 0.04, top + 0.9, top + 2.9, -1.44, -1.36))]),
  ];
};

/* ── 6. Rooms upstairs, food below ─────────────────────────────────────── */

const hotel = () => {
  const [F, top] = [5.6, 15.4];
  const ys = [4.6, 8.0, 11.4];
  return [
    ...box(-9, 7.4, 0, top, -7.4, F, { top: roof(-9, 7.4, top, -7.4, F), walls: (at, u, n) => [
      ...(n === 0 ? [
        pane(at, -u + 0.4, 2.2, 0.5, 3.0, 'lit'), ...[-6, -3.8, -1.6, 0.5].map((x) => mark(at(x, 0.5), at(x, 3))), { pts: quad(at, -u + 0.4, 2.2, 0.5, 1.15), fill: 'end' as const }, ...[-6.8, -4.9, -2.7, -0.6, 1.3].flatMap((x): Dab[] => [mark(at(x - 0.02, 3), at(x - 0.02, 2.55)), { pts: [at(x - 0.25, 2.3), at(x + 0.25, 2.3), at(x, 2.58)], fill: 'top', ink: 'line', close: true }]),
        pane(at, 3.2, 5.2, 0.2, 3.0, 'glass'), mark(at(4.2, 0.2), at(4.2, 3)), pane(at, 5.8, 7.4, 1.0, 2.8, 'glass'),
      ] : []),
      ...windows(at, n === 0 ? [-6.6, -3.4, -0.2, 3.0, 6.0] : steps(-u + 1.6, u - 1.6, 3), ys, 1.6, 1.6, 30 + n, 0.35), ...ys.slice(1).map((y) => mark(at(-u, y - 1.05), at(u, y - 1.05))), mark(at(-u, top - 0.5), at(u, top - 0.5)),
    ] }),
    ...cluster(ys.flatMap((y, i) => [-6.6, -3.4, -0.2, 3.0].flatMap((x, j) => (!i || (i + j) % 3 === 2 ? [] : cooler(-0.8 + x, y - 0.68, F)))), { least: 9 }),
    // The restaurant's board: the green dot that says there is no meat in it is a square with a spot, everywhere.
    ...boards([[-8.8, 1.6, 3.2, 4.25, 'glass', ['PURE VEG', -5.2, 3.45, 0.78], ['भोजनालय', -0.9, 3.46, 0.66]], [2.4, 7.2, 3.2, 4.25, 'end', ['LOBBY', 4.8, 3.5, 0.6]]], F),
    ...box(-8.45, -7.75, 3.38, 4.08, F + 0.16, F + 0.17, { ghost: true, more: ({ pen, v, w, eye, opacity, k }) => { if (eye[2] < F + 0.2 || k < 8) return; const at = (q: P3) => w.pt(q); pen.path(trace(v, quad((u, y) => [-8.1 + u, 3.73 + y, F + 0.17], -0.28, 0.28, -0.28, 0.28).map(at), true) + trace(v, Array.from({ length: 10 }, (_, i): P3 => at([-8.1 + 0.13 * Math.cos(i * 36 * DEG), 3.73 + 0.13 * Math.sin(i * 36 * DEG), F + 0.17])), true), 'detail', opacity); } }),
    // Awning, tables outside, a man at the griddle.
    ...cluster([cloth([[-8.9, 3.1, F + 0.02], [1.8, 3.1, F + 0.02], [1.8, 2.55, F + 1.7], [-8.9, 2.55, F + 1.7]], 'top', steps(-8.9, 1.8, 14).slice(1, 14).map((x) => mark([x, 3.1, F + 0.02], [x, 2.55, F + 1.7])))]),
    ...cluster([-7.4, -4.6, -1.8].flatMap((x) => [...box(x - 0.7, x + 0.7, 0.72, 0.8, F + 1.9, F + 2.8), ...box(x - 0.07, x + 0.07, 0, 0.72, F + 2.28, F + 2.42), ...[-1, 1].flatMap((q) => box(x + q * 1.05 - 0.2, x + q * 1.05 + 0.2, 0.4, 0.46, F + 2.0, F + 2.7))]), { least: 9 }),
    // The name, down the side, in bulbs.
    ...box(7.9, 9.7, 3.6, 17.6, F - 0.9, F - 0.4, { walls: (at, u, n) => (n % 2 ? [] : [pane(at, -u + 0.16, u - 0.16, 3.76, 17.44)]), more: (b) => {
      say(b, 'HOTEL SCROLL', [8.36, 10.6, F - 0.38], 1.62, 'word-red', { right: [0, -1, 0], up: [1, 0, 0] });
      say(b, 'HOTEL SCROLL', [9.24, 10.6, F - 0.92], 1.62, 'word-red', { right: [0, -1, 0], up: [-1, 0, 0] });
      if (b.k > 9 && b.eye[2] > F - 0.4) b.pen.path([...steps(3.7, 17.5, 20).flatMap((y) => [7.98, 9.62].map((x): P3 => [x, y, F - 0.39])), ...steps(8.3, 9.3, 2).flatMap((x) => [3.68, 17.52].map((y): P3 => [x, y, F - 0.39]))].map((p) => trace(b.v, [b.w.pt(p), b.w.pt([p[0] + 0.02, p[1], p[2]])])).join(''), 'star-big', b.opacity);
    } }),
    ...cluster([5, 10, 15].flatMap((y) => box(7.4, 7.9, y, y + 0.12, F - 0.72, F - 0.6))),
    // The terrace: a roof on posts, chairs you cannot see, lights you can.
    ...cluster([...box(-8.4, 1.6, top + 2.7, top + 2.9, -5.4, 3.4), ...[-8.2, -3.4, 1.4].flatMap((x) => [-5.2, 3.2].flatMap((z) => box(x - 0.09, x + 0.09, top, top + 2.7, z - 0.09, z + 0.09)))], { loose: 12 }),
    ...wire(-8.7, 7.2, top + 0.05, top + 1.1, F - 0.2, F - 0.1, [['line', [[[-8.7, top + 1, F - 0.15], [7.2, top + 1, F - 0.15]]]], ['thin', steps(-8.7, 7.2, 30).map((x): P3[] => [[x, top, F - 0.15], [x, top + 1, F - 0.15]])]], 6),
    ...wire(-8.3, 7.0, top + 1.2, top + 3.3, 3.6, 3.8, (() => { const a = [-8.2, -3.2, 1.8, 6.8].flatMap((x, i, all): P3[] => (i < 3 ? steps(0, 1, 7).slice(0, 7).map((q): P3 => [lerp(x, all[i + 1], q), top + 3.2 - 3.2 * q * (1 - q), 3.7]) : [[x, top + 3.2, 3.7]])); return [['thin', [a]], ['star-big', a.map((p): P3[] => [p, [p[0] + 0.02, p[1], p[2]]])]] as [Ink, P3[][]][]; })(), 6),
    ...cluster([...box(6.72, 6.88, top, top + 3.2, 3.6, 3.76), ...box(3.4, 6.8, top, top + 2.6, -6.4, -2.6), ...tank(5.1, -4.5, top + 2.6, 0.9), ...dish(4, 1.4, top, 0.6)]),
  ];
};

/* ── 7. Not finished ───────────────────────────────────────────────────── */

const site = () => {
  const [S, N, h, zb, F] = [3.4, 5, 7.6, -6.6, 5];
  const floor = (i: number) => 0.3 + i * S;
  const [xs, zs] = [[-h, -h / 3, h / 3, h], [zb, (zb + F) / 2, F]];
  const post = (x: number, z: number, i: number) => box(x - 0.24, x + 0.24, floor(i), floor(i + 1) - 0.36, z - 0.24, z + 0.24, { tone: 'end' });
  const topmost = floor(N);
  // Poles never quite straight, tied where they cross.
  const bent = (a: P3, b: P3, s: number): P3[] => [a, [lerp(a[0], b[0], 0.5) + (hash(s) - 0.5) * 0.3, lerp(a[1], b[1], 0.5) + (hash(s + 1) - 0.5) * 0.25, lerp(a[2], b[2], 0.5)], b];
  const [sx, sz, sy] = [h + 1.3, F + 1.5, topmost + 1.4];
  const stage = (z: number, ink: Ink): Runs => [[ink, [...steps(-sx, sx, 9).map((x, i) => bent([x, 0, z], [x + (hash(i) - 0.5) * 0.4, sy + hash(i * 3) * 1.4, z], i)), ...steps(2, sy - 0.6, 8).map((y, i) => bent([-sx - 0.5 - hash(i) * 0.5, y, z], [sx + 0.4 + hash(i * 5) * 0.6, y + (hash(i * 7) - 0.5) * 0.3, z], i + 30))]]];
  return [
    ...box(-9.2, 9.2, 0, 0.3, -8, 6),
    // Two floors have their walls; above, slabs on columns with the sky through them.
    ...box(-h, h, 0.3, floor(2) - 0.36, zb, F, { walls: (at, u, n) => [0, 1].flatMap((i): Dab[] => [mark(at(-u, floor(i + 1) - 0.36), at(u, floor(i + 1) - 0.36)), ...steps(-u, u, n % 2 ? 2 : 3).slice(0, n % 2 ? 2 : 3).flatMap((x, j, all): Dab[] => { const m = x + u / all.length; return [pane(at, m - 1.1, m + 1.1, floor(i) + 0.9, floor(i) + 2.4), ...bricks(at, x + 0.5, floor(i) + 0.3 + j * 0.3, u * 2 / all.length - 1, 2.2, m)]; })]) }),
    ...box(-h - 0.6, h + 0.6, floor(2) - 0.36, floor(2), zb - 0.6, F + 0.6),
    ...[2, 3, 4].flatMap((i) => [
      ...cluster(xs.flatMap((x) => post(x, zs[0], i))), ...cluster(xs.flatMap((x) => post(x, zs[1], i))), ...cluster(xs.flatMap((x) => post(x, zs[2], i))),
      ...box(-h - 0.6, h + 0.6, floor(i + 1) - 0.36, floor(i + 1), zb - 0.6, F + 0.6),
      ...(i === 2 ? box(-h / 3 + 0.3, h / 3 - 0.3, floor(2), floor(3) - 0.36, -0.7, -0.5, { front: bricks((u, y) => [u, y, -0.5], -2, floor(2) + 0.2, 4, 2.4, 7) }) : []),
    ]),
    // Steel left long for the next floor, whenever that is.
    ...cluster([...box(-2, 2.4, topmost, topmost + 2.9, -5.8, -2.2), ...tank(5, -4, topmost, 0.8)]),
    ...wire(-h - 0.3, h + 0.3, topmost, topmost + 1.7, zb - 0.3, F + 0.3, [['detail', xs.flatMap((x, i) => zs.flatMap((z, j) => [[-0.16, -0.16], [0.16, -0.16], [0.16, 0.16], [-0.16, 0.16]].map(([a, c], m): P3[] => { const y = topmost + 1 + hash(i * 3 + j * 5 + m) * 0.6; return [[x + a, topmost, z + c], [x + a * 1.3, y, z + c * 1.3], [x + a * 1.3 + (hash(i + m * 3 + j) - 0.5) * 0.4, y + 0.12, z + c * 1.3]]; })))]], 7),
    // The bamboo, the net over some of it, a hoist, and whose site it is.
    ...wire(-sx - 1, sx + 1, 0, sy + 1.4, F + 0.75, F + 0.8, stage(F + 0.78, 'thin'), 12), ...wire(-sx - 1, sx + 1, 0.01, sy + 1.4, sz, sz + 0.05, stage(sz + 0.02, 'detail'), 5),
    ...cluster([[-sx, -1.6, 7.6, 14.2], [2.2, sx, 4.2, 10.4]].map(([a, b, c, d], i) => { const at: On = (u, y) => [u, y, sz + 0.3]; return cloth([at(a, c), at((a + b) / 2, c - 0.5), at(b, c + 0.2), at(b, d), at((a + b) / 2, d - 0.35), at(a, d)], i ? 'end' : 'side', [...uprights(at, a, b, c, d - 0.2, 12), ...lines(at, a, b, c, d - 0.2, 10)]); })),
    ...boards([[-4.4, 0.6, 1.6, 3.5, 'glass', ['काम चालू है', -1.9, 2.55, 0.86], ['work in progress', -1.9, 1.95, 0.34, 'mono']]], sz + 0.5),
    // Bricks in stacks, a heap of sand, a drum of water.
    ...cluster([
      ...[[3.4, 0, 2.2], [3.5, 0.75, 1.9], [6.6, 0, 1.6]].flatMap(([x, y, w]) => box(x, x + w, y, y + 0.75, 7.6, 8.7, { walls: (at, u) => [...lines(at, -u, u, y, y + 0.75, 5), ...uprights(at, -u, u, y, y + 0.75, Math.round(u * 5))] })),
      ...turned(-7.2, 8.4, [[1.5, 0], [0.9, 0.6], [0.1, 1.05]], { n: 11, rings: [0] }), ...turned(-4.9, 8.6, [[0.34, 0], [0.34, 0.9]], { n: 10 }),
    ], { least: 6 }),
  ];
};
type Runs = [ink: Ink, runs: P3[][]][];
/** Brickwork where it shows: a few courses, not a wallpaper. */
const bricks = (at: On, u: number, y: number, wide: number, high: number, seed: number): Dab[] => Array.from({ length: Math.round(high / 0.22) }, (_, j) => j).filter((j) => hash(seed + j * 2.3) < 0.45).flatMap((j) => { const a = u + hash(seed * 3 + j) * wide * 0.6; return [thin(at(a, y + j * 0.22), at(a + wide * 0.35, y + j * 0.22)), ...[0.1, 0.2].map((q) => thin(at(a + wide * q, y + j * 0.22), at(a + wide * q, y + j * 0.22 + 0.22)))]; });

/* ── 8. The temple ─────────────────────────────────────────────────────── */

/** A square tower drawn in as it rises: half its width at each height. */
const curve = (x: number, z: number, line: P2[], on?: (at: On, half: number, y0: number, y1: number, i: number) => Dab[]): Solid[] => {
  const sq = (h: number): P2[] => [[x - h, z + h], [x + h, z + h], [x + h, z - h], [x - h, z - h]];
  const parts = line.slice(1).map(([h1, y1], i) => {
    const [h0, y0] = line[i];
    const [s] = prism(sq(h0), y0, y1, { to: sq(h1), on: on && ((at, half, n) => on((u, y) => { const [p, t] = [at(u, y), (y - y0) / (y1 - y0)]; const s = lerp(1, h1 / h0, t); return [x + (p[0] - x) * s, y, z + (p[2] - z) * s]; }, half, y0, y1, n)) });
    // Only its corners are lines: where one stage meets the next is not an edge.
    s.faces.forEach((f, n) => { if (n < 4) f.strokes = f.strokes.filter((m, j) => (j === 0 ? i === line.length - 2 : j === 1 ? i === 0 : true)); });
    return s;
  });
  return one(parts);
};

const mandir = () => {
  const spire: P2[] = [[3.3, 1.9], [3.35, 4.4], [3.2, 7], [2.9, 9.4], [2.45, 11.6], [1.85, 13.5], [1.2, 14.9], [0.85, 15.5]];
  /** A raised middle on every side, courses across, and a niche low down. */
  const carved = (at: On, u: number, y0: number, y1: number): Dab[] => [
    { pts: [at(-u * 0.4, y0), at(u * 0.4, y0), at(u * 0.4, y1), at(-u * 0.4, y1)], fill: 'top' }, ...[-0.4, 0.4].map((q) => mark(at(u * q, y0), at(u * q, y1))), ...[-0.72, 0.72].map((q) => thin(at(u * q, y0), at(u * q, y1))), ...lines(at, -u, u, y0, y1, Math.round((y1 - y0) / 0.4)),
    ...(y0 < 2 ? [arched(at, 0, 2.3, 1.1, 1.8, 'glass', 1.2)] : []),
  ];
  const kalash = (x: number, z: number, y: number, r: number) => turned(x, z, [[r * 0.7, y], [r * 1.5, y + r * 0.35], [r * 1.5, y + r * 0.75], [r * 0.6, y + r * 1.05], [r * 0.75, y + r * 1.5], [r * 0.2, y + r * 2.1], [r * 0.04, y + r * 3]], { n: 12, rings: [1, 2, 4] });
  const Z = -3.5;
  return [
    ...box(-6.4, 6.4, 0, 1.6, -7.8, 7.4, { walls: (at, u) => [mark(at(-u, 0.35), at(u, 0.35)), mark(at(-u, 1.3), at(u, 1.3)), ...uprights(at, -u, u, 0.35, 1.3, 14)] }),
    ...cluster([0, 1, 2, 3].flatMap((i) => box(-2 - i * 0.2, 2 + i * 0.2, 0, 1.28 - i * 0.32, 7.4 + i * 0.36, 7.76 + i * 0.36))),
    // The tower over the shrine, a smaller one leaning on each side of it, and the flag.
    ...box(-3.6, 3.6, 1.6, 1.9, Z - 3.6, Z + 3.6),
    ...cluster([...curve(0, Z, spire, carved), ...kalash(0, Z, 15.5, 0.92)], { more: ({ pen, v, w, opacity, k }) => {
      const p = (x: number, y: number) => w.pt([x, y, Z]);
      pen.path(trace(v, [p(0.5, 15.4), p(0.62, 20.2)]), 'detail', opacity);
      if (k > 4) { pen.path(face(v, [p(0.62, 20.1), p(2.5, 19.45), p(0.6, 18.9)]), 'red-fill', opacity); }
    } }),
    ...[-1, 1].flatMap((q) => cluster([...curve(q * 4.45, Z, [[0.95, 1.6], [0.98, 4], [0.86, 6], [0.62, 7.6], [0.34, 8.5]], (at, u, y0, y1) => [...[-0.4, 0.4].map((s) => thin(at(u * s, y0), at(u * s, y1))), ...lines(at, -u, u, y0, y1, 4)]), ...kalash(q * 4.45, Z, 8.5, 0.34)])),
    // The hall of pillars before it, its roof in steps.
    ...box(-3.4, 3.4, 1.6, 5.4, 0.4, 1.6, { tone: 'glass', front: [arched((u, y) => [u, y, 1.601], 0, 1.62, 1.7, 3, 'lit', 1.2)] }),
    ...[2.4, 6.2].flatMap((z) => cluster([-3.9, -1.5, 1.5, 3.9].flatMap((x) => one(box(x - 0.36, x + 0.36, 1.6, 1.95, z - 0.36, z + 0.36), box(x - 0.22, x + 0.22, 1.95, 4.7, z - 0.22, z + 0.22, { walls: (at, u) => [2.8, 3.9].map((y) => mark(at(-u, y), at(u, y))) }), box(x - 0.4, x + 0.4, 4.7, 5.0, z - 0.4, z + 0.4))), { loose: 30 })),
    ...box(-4.7, 4.7, 5.0, 5.4, 1.65, 7.0, { front: steps(-4.5, 4.5, 18).map((x) => thin([x, 5.0, 7.001], [x + 0.25, 5.4, 7.001])) }), ...box(-5.0, 5.0, 5.4, 5.6, 0.3, 7.3),
    ...cluster([0, 1, 2, 3, 4].flatMap((i) => prism([[-4.3 + i * 0.8, 6.8 - i * 0.55], [4.3 - i * 0.8, 6.8 - i * 0.55], [4.3 - i * 0.8, 0.8 + i * 0.55], [-4.3 + i * 0.8, 0.8 + i * 0.55]], 5.6 + i * 0.55, 6.15 + i * 0.55, { to: [[-4.1 + i * 0.8, 6.6 - i * 0.55], [4.1 - i * 0.8, 6.6 - i * 0.55], [4.1 - i * 0.8, 1.0 + i * 0.55], [-4.1 + i * 0.8, 1.0 + i * 0.55]] })).concat(kalash(0, 3.8, 8.35, 0.5)), { loose: 9 }),
    // Its wall, and a gate with a bell in it.
    ...cluster([-1, 1].flatMap((q) => [...box(q > 0 ? 2.6 : -9.8, q > 0 ? 9.8 : -2.6, 0, 1.2, 9.4, 9.7, { front: [mark([q * 2.6, 0.95, 9.701], [q * 9.8, 0.95, 9.701]), ...steps(2.9, 9.5, 11).map((x) => arched((u, y) => [q * x + u, y, 9.701], 0, 0.2, 0.34, 0.6, 'glass', 1.2))] }), ...box(q * 9.65 - 0.15, q * 9.65 + 0.15, 0, 1.2, -9, 9.4)])),
    ...cluster([...[-2.35, 2.35].flatMap((x) => [...box(x - 0.25, x + 0.25, 0, 3.6, 9.3, 9.8, { front: [mark([x - 0.25, 1.2, 9.801], [x + 0.25, 1.2, 9.801]), mark([x - 0.25, 3, 9.801], [x + 0.25, 3, 9.801])] }), ...kalash(x, 9.55, 4.05, 0.2)]), ...box(-3, 3, 3.6, 4.05, 9.25, 9.85, { front: [thin([-3, 3.82, 9.851], [3, 3.82, 9.851])] }), ...box(-0.02, 0.02, 3.1, 3.6, 9.53, 9.57), ...turned(0, 9.55, [[0.26, 2.68], [0.2, 2.85], [0.13, 3.1]], { n: 10 })]),
  ];
};

/* ── The same, from the far end of the street ──────────────────────────── */

type Tier = {
  low: P3[]; high: P3[]; soft?: boolean; bare?: boolean;
  /** A wall built up against the neighbour. */
  shut?: number;
  /** Drawn apart from the rest, and sorted against it. */
  own?: boolean;
  /** What the others stand on: it takes no part in the sorting. */
  base?: boolean;
  /** Gone when a round thing at [x, z, radius] is between it and you. */
  past?: [number, number, number];
  on?: (at: On, half: number, n: number, y0: number, y1: number) => Dab[];
};
/** Corners go front left, front right, back right, back left: walls 0 front, 1 right, 2 back, 3 left. */
const bulk = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, on?: Tier['on']): Tier => { const r = (y: number): P3[] => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]; return { low: r(y0), high: r(y1), on }; };
/** Round things, from their outline. */
const round = (x: number, z: number, line: P2[], n = 10): Tier[] => line.slice(1).map(([r1, y1], i) => { const ring = (r: number, y: number) => Array.from({ length: n }, (_, j): P3 => { const a = (90 - (j * 360) / n) * DEG; return [x + r * Math.cos(a), y, z + r * Math.sin(a)]; }); return { low: ring(line[i][0], line[i][1]), high: ring(r1, y1), soft: true, bare: i < line.length - 2 }; });
const square = (x: number, z: number, line: P2[], on?: Tier['on']): Tier[] => line.slice(1).map(([h1, y1], i) => { const [h0, y0] = line[i]; const r = (h: number, y: number): P3[] => [[x - h, y, z + h], [x + h, y, z + h], [x + h, y, z - h], [x - h, y, z - h]]; return { low: r(h0, y0), high: r(h1, y1), bare: i < line.length - 2, on }; });

/**
 * One drawing for a building of stacked shapes. Roofs go first, so what stands
 * on a roof covers it; and what stands back from a roof's edge loses its foot,
 * as it does to an eye down in the street.
 */
const massing = (tiers: Tier[]): Solid[] => {
  const list = tiers.map((t) => {
    const n = t.low.length;
    const inside = [0, 1, 2].map((i) => [...t.low, ...t.high].reduce((a, p) => a + p[i], 0) / (n * 2)) as P3;
    const [y0, y1] = [t.low[0][1], t.high[0][1]];
    const faces = t.low.map((p, i) => facet([p, t.low[(i + 1) % n], t.high[(i + 1) % n], t.high[i]], inside));
    // The roof it stands on, as the box round it.
    const under = tiers.filter((q) => q !== t && Math.abs(q.high[0][1] - y0) < 0.05).map((q) => [0, 2].flatMap((i) => { const s = q.high.map((p) => p[i]); return [Math.min(...s), Math.max(...s)]; })).find(([a, b, c, d]) => inside[0] >= a && inside[0] <= b && inside[2] >= c && inside[2] <= d);
    return { t, y0, y1, under, mid: inside, faces, dabs: t.low.map((a, i) => {
      const [b, c, d] = [t.low[(i + 1) % n], t.high[i], t.high[(i + 1) % n]];
      const half = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2;
      return t.on?.((u, y) => { const [s, q] = [0.5 + u / (half * 2 || 1), (y - y0) / (y1 - y0)]; return [lerp(lerp(a[0], b[0], s), lerp(c[0], d[0], s), q), y, lerp(lerp(a[2], b[2], s), lerp(c[2], d[2], s), q)]; }, half, i, y0, y1) ?? [];
    }) };
  });
  const room = tiers.filter((t) => !t.base).flatMap((t) => [...t.low, ...t.high]);
  const [x, y, z] = [0, 1, 2].map((i) => [Math.min(...room.map((p) => p[i])), Math.max(...room.map((p) => p[i]))]);
  return box(x[0], x[1], y[0], y[1], z[0], z[1], { ghost: true, more: ({ pen, l: see, eye, opacity }) => {
    const [skin, fill] = [none(), none()];
    let [lid, rim, edge, hair, red] = ['', '', '', '', ''];
    unreach();
    for (const { t, y0, y1, under, mid, faces, dabs } of list) {
      if (t.past) {
        const [dx, dz, ox, oz] = [mid[0] - eye[0], mid[2] - eye[2], t.past[0] - eye[0], t.past[1] - eye[2]];
        const [l, q] = [Math.hypot(dx, dz), dx * ox + dz * oz];
        if (q > 0 && q < l * l && Math.abs(dx * oz - dz * ox) / l < t.past[2]) continue;
      }
      /** How much of a wall that stands here the roof's edge hides. */
      const foot = (p: P3) => {
        if (!under || eye[1] >= y0) return y0;
        const [dx, dz] = [eye[0] - p[0], eye[2] - p[2]];
        const s = Math.min(dx > 0 ? (under[1] - p[0]) / dx : dx < 0 ? (under[0] - p[0]) / dx : 1, dz > 0 ? (under[3] - p[2]) / dz : dz < 0 ? (under[2] - p[2]) / dz : 1);
        return s >= 1 ? y0 : Math.min(y1, y0 + ((y0 - eye[1]) * Math.max(0, s)) / (1 - s));
      };
      if (!t.bare && eye[1] > y1) { lid += ruled(see, t.high, true); rim += ruled(see, [...t.high, t.high[0]], false); }
      const sunk = under && eye[1] < y0;
      const n = faces.length;
      const at = !sunk ? t.low : t.low.map((p, i): P3 => { const q = (foot(p) - y0) / (y1 - y0); return [lerp(p[0], t.high[i][0], q), lerp(y0, y1, q), lerp(p[2], t.high[i][2], q)]; });
      faces.forEach((f, i) => {
        const j = (i + 1) % n;
        const [goneA, goneB] = [at[i], at[j]].map((p) => p[1] >= y1 - 0.02);
        if (i === t.shut || over(eye, f) <= 0 || (goneA && goneB)) return;
        let [p, q, r, s] = [at[i], at[j], t.high[j], t.high[i]];
        if (goneA || goneB) {
          // It sinks behind the roof part of the way along: it ends there.
          let [near, far] = goneA ? [r, s] : [s, r];
          for (let m = 0; m < 7; m++) { const o = [0, 1, 2].map((x) => (near[x] + far[x]) / 2) as P3; if (foot(o) >= y1 - 0.02) far = o; else near = o; }
          if (goneA) p = s = near; else q = r = near;
        }
        skin[f.tone] += ruled(see, [p, q, r, s], true);
        if (!t.soft || over(eye, faces[(i + n - 1) % n]) <= 0) edge += ruled(see, [p, s], false);
        if (over(eye, faces[j]) <= 0) edge += ruled(see, [q, r], false);
        if (!t.bare) edge += ruled(see, [s, r], false);
        for (const m of dabs[i]) {
          const on = sunk ? m.pts.map((p): P3 => [p[0], Math.max(p[1], foot(p)), p[2]]) : m.pts;
          if (m.fill) fill[m.fill] += ruled(see, on, true);
          if (m.ink !== 'red' && (!m.ink || pen.lite > 1)) continue;
          const line = ruled(see, m.close ? [...on, on[0]] : on, false);
          if (m.ink === 'red') red += line; else hair += line;
        }
      });
    }
    // Quieter than what is near: at this size a full line is most of what you see.
    const quiet = opacity * 0.72;
    const all = [...reach];
    pen.path(lid, 'top', opacity, all);
    pen.path(rim, 'detail', quiet, all);
    for (const t of TONES) pen.path(skin[t], t, opacity, all);
    for (const t of ['end', 'side', 'top', 'glass', 'lit'] as const) pen.path(fill[t], t, opacity, all);
    pen.path(hair, 'thin', opacity, all);
    pen.path(edge, 'detail', quiet, all);
    pen.path(red, 'red', opacity, all);
  } });
};
/** Rows of windows run together, a few of them lit, no lines at all. */
const bands = (at: On, half: number, ys: number[], high: number, seed: number, o: { from?: number; to?: number; lit?: number } = {}): Dab[] => {
  const [a, b] = [o.from ?? -half + 0.8, o.to ?? half - 0.8];
  return ys.flatMap((y, i): Dab[] => { const u = lerp(a, b - 1.4, hash(seed + i * 3.1)); return [{ pts: quad(at, a, b, y, y + high), fill: 'glass' }, ...(hash(seed * 2 + i * 1.7) < (o.lit ?? 0.4) ? [{ pts: quad(at, u, u + 1.4, y, y + high), fill: 'lit' as const }] : [])]; });
};
/** Separate windows, as plain dark shapes. */
const holes = (at: On, us: number[], ys: number[], wide: number, high: number, seed: number, lit = 0.15): Dab[] => ys.flatMap((y, j) => us.map((u, i): Dab => ({ pts: quad(at, u - wide / 2, u + wide / 2, y, y + high), fill: hash(seed + i * 5.1 + j * 3.7) < lit ? 'lit' : 'glass' })));
const row = (n: number, from: number, step: number) => Array.from({ length: n }, (_, i) => from + i * step);
const drum = (x: number, z: number, y: number, r = 0.8): Tier => bulk(x - r, x + r, y, y + 2.3, z - r, z + r);
const kiosk = (x: number, z: number, y: number, r: number): Tier[] => [bulk(x - r, x + r, y, y + r * 1.7, z - r, z + r, (at, u) => [{ pts: quad(at, -u * 0.6, u * 0.6, y + r * 0.2, y + r * 1.5), fill: 'glass' }]), ...round(x, z, [[r * 1.3, y + r * 1.7], [r * 1.0, y + r * 2.4], [r * 0.4, y + r * 3], [0.05, y + r * 3.6]], 8)];

const FAR: (() => Tier[])[] = [
  () => [
    bulk(-9.8, 9.8, 0, 11.8, -7, 6.4, (at, u, n) => (n ? holes(at, [-3.5, 0, 3.5], [5, 8.4], 1, 1.3, 3) : [{ pts: quad(at, -9.5, 9.5, 0.3, 2.7), fill: 'glass' }, { pts: quad(at, -6.2, -3.4, 0.3, 2.7), fill: 'lit' }, { pts: quad(at, -2.8, 3.4, 0.3, 2.7), fill: 'lit' }, { pts: quad(at, -9.6, 9.6, 3.0, 4.1), fill: 'top' }, ...[4.9, 8.1].flatMap((y): Dab[] => [{ pts: quad(at, -9.2, -6.1, y, y + 2), fill: 'glass' }, { pts: quad(at, -2.6, 3.6, y - 0.4, y + 2), fill: 'glass' }, { pts: quad(at, -2.9, 3.8, y - 0.5, y + 0.4), fill: 'top' }]), ...holes(at, [5.4, 8.3], [5.2, 8.6], 1.5, 1.5, 9, 0.4), mark(at(-3.1, 4.1), at(-3.1, 11.8)), mark(at(4, 4.1), at(4, 11.8))])),
    { ...bulk(-9.8, -3.1, 11.8, 13.2, -7, 6.4), shut: 1 }, bulk(-3.1, 4, 11.8, 15.2, -7, 6.4), bulk(-2.4, 0.6, 15.2, 17.4, -6.8, -3.6), drum(-8, -3.6, 13.2), drum(8, -3, 11.8), drum(2.6, -4.6, 15.2),
  ],
  () => { const ys = row(6, 3.6, 3); const ribs = (at: On, u: number) => ys.flatMap((y): Dab[] => [{ pts: quad(at, -u, u, y + 0.95, y + 2.75), fill: 'glass' }]); return [
    { low: ([[-8.4, 5], [-6.6, 6.8], [6.6, 6.8], [8.4, 5], [8.4, -8.6], [-8.4, -8.6]] as P2[]).map(([x, z]): P3 => [x, 0, z]), high: ([[-8.4, 5], [-6.6, 6.8], [6.6, 6.8], [8.4, 5], [8.4, -8.6], [-8.4, -8.6]] as P2[]).map(([x, z]): P3 => [x, 22.4, z]), soft: true, on: (at, u, n) => (n === 0 || n === 2 ? ribs(at, u) : n === 1 ? [...ys.flatMap((y, i): Dab[] => [{ pts: quad(at, -u, -3.4, y + 0.95, y + 2.75), fill: hash(i * 3) < 0.25 ? 'lit' : 'glass' }, { pts: quad(at, 3.4, u, y + 0.95, y + 2.75), fill: hash(i * 7 + 1) < 0.25 ? 'lit' : 'glass' }]), ...holes(at, [-2.1, 2.1], ys.map((y) => y + 0.8), 1.7, 1.4, 5)] : holes(at, n === 4 ? [-6, -2, 2, 6] : [-4, 0, 4], ys.map((y) => y + 0.9), 1.4, 1.4, n)) },
    bulk(-3.4, 3.4, 22.4, 23.4, 3.2, 6.8), bulk(-0.75, 0.75, 23.4, 25.8, 5.6, 6.8), bulk(-2, 2.6, 22.4, 25, -6, -2.6), drum(-5.6, -4, 22.4), drum(5.4, -4.6, 22.4),
  ]; },
  () => [
    bulk(-9.6, 9.6, 0, 10.6, -8, 5.4, (at, u, n) => (n ? holes(at, [-4.4, -1.5, 1.5, 4.4], [0.4, 5.6], 1.5, 2.4, n) : [...row(5, -7.6, 3.8).map((x, i): Dab => ({ ...cusped(at, x, 0.2, 2.9, 3.6, i % 3 === 1 ? 'lit' : 'glass', 1), ink: undefined })), ...row(5, -7.6, 3.8).flatMap((x): Dab[] => [5.3, 8.05].flatMap((y): Dab[] => [{ pts: quad(at, x - 1, x + 1, y - 0.2, y + 1.7), fill: 'top' }, { pts: quad(at, x - 0.5, x + 0.5, y + 0.4, y + 1.6), fill: 'glass' }])), mark(at(-u, 4.5), at(u, 4.5))])),
    bulk(-5.5, 5.5, 10.6, 13.3, -4, 5.4, (at, u, n) => (n ? [] : [-3.8, 0, 3.8].flatMap((x): Dab[] => [{ pts: quad(at, x - 1, x + 1, 10.9, 12.6), fill: 'top' }, { pts: quad(at, x - 0.5, x + 0.5, 11.2, 12.4), fill: 'glass' }]))),
    ...kiosk(-8, 3.8, 10.6, 0.95), ...kiosk(8, 3.8, 10.6, 0.95), ...kiosk(0, 3.6, 13.3, 1.15),
  ],
  () => [
    bulk(-10, 10, 0, 1, -8.6, 8.6), bulk(-9.4, 9.4, 1, 10.4, -8, 7.4, (at, u, n) => [...(n ? row(5, -u + 1.6, (u - 1.6) / 2) : [-7.7, -5.3, 5.3, 7.7]).map((x): Dab => ({ ...arched(at, x, 1.4, 1.7, 3.8, 'glass', 1.35), ink: undefined })), ...row(n % 2 ? 7 : 9, -u + 1.3, (u - 1.3) / (n % 2 ? 3 : 4)).map((x): Dab => ({ ...arched(at, x, 6.4, 1.05, 2.5, hash(x + n) < 0.2 ? 'lit' : 'glass', 1.35), ink: undefined })), ...(n ? [] : [{ pts: quad(at, -3.8, 3.8, 1, 8.3), fill: 'top' as const }, ...[-2.3, 0, 2.3].map((x): Dab => ({ ...arched(at, x, 1.02, 1.6, 4.6, x ? 'glass' : 'lit', 1.35), ink: undefined }))])]),
    ...[-7.9, 7.9].flatMap((x) => [-6.6, 5.9].flatMap((z) => kiosk(x, z, 10.4, 1.15))).map((t): Tier => ({ ...t, past: [0, -0.3, 4.6] })), ...round(0, -0.3, [[4.4, 10.4], [4.1, 15.2]], 12), ...round(0, -0.3, [[4.8, 15.2], [4.45, 16.8], [4.3, 18.2], [3.5, 19.9], [2.2, 21.4], [0.7, 22.9], [0.1, 26]], 12),
  ],
  () => [
    bulk(-6.2, 9.4, 0, 34, -9, 3.8, (at, u, n) => [...bands(at, u, row(8, 5.4, 3.55), 2.6, 60 + n, { from: -u + 0.3, to: u - 0.3, lit: 0.55 }), { pts: quad(at, -u + 0.4, u - 0.4, 0.3, 4), fill: n ? 'glass' : 'lit' }]),
    { ...bulk(-9.8, -6.2, 0, 36.6, -7, 4.4, (at, u, n) => (n % 2 ? [] : [{ pts: quad(at, -0.35, 0.35, 5, 35), fill: 'glass' }])), own: true }, bulk(-4, 5.4, 34, 35.7, -7.6, -3.4), drum(7.2, -6, 34), ...square(6.7, 0.9, [[0.6, 34], [0.15, 43]]),
  ],
  () => { const ys = row(12, 3.4, 3.15); return [
    bulk(-8, 8, 0, 42.1, -7.6, 4.4, (at, u, n) => (n ? [{ pts: quad(at, -1.1, 0.7, 3.4, 42), fill: 'top' }, ...holes(at, n === 2 ? [-6, -2, 2, 6] : [-3.8, 3.4], ys.map((y) => y + 0.9), 1.3, 1.3, n)] : [{ pts: quad(at, -7.4, 7.4, 0.1, 3.2), fill: 'glass' }, ...ys.flatMap((y, i): Dab[] => [-4.5, 4.5].flatMap((x, j): Dab[] => [{ pts: quad(at, x - 2.3, x + 2.3, y + 0.1, y + 2.4), fill: 'glass' }, ...(hash(i * 3.3 + j * 7) < 0.3 ? [{ pts: quad(at, x - 1.8, x - 0.4, y + 0.9, y + 2.2), fill: 'lit' as const }] : []), { pts: quad(at, x - 2.4, x + 2.4, y - 0.2, y + 0.35), fill: 'top' }]))])),
    { ...bulk(-1.7, 1.7, 0, 45.4, 4.4, 5.6, (at, u, n) => (n ? [] : [{ pts: quad(at, -0.6, 0.6, 4, 41.8), fill: 'glass' }])), own: true }, bulk(-6.8, -2.2, 42.1, 45.4, -6.4, -3), drum(3.2, -5, 42.1), drum(5.6, -5, 42.1),
  ]; },
  () => [
    bulk(-9, 7.4, 0, 15.4, -7.4, 5.6, (at, u, n) => [...(n ? [] : [{ pts: quad(at, -u + 0.4, 2.2, 0.5, 3), fill: 'lit' as const }, { pts: quad(at, 3.2, 7, 0.5, 3), fill: 'glass' as const }, { pts: quad(at, -u + 0.2, u - 0.2, 3.2, 4.2), fill: 'top' as const }]), ...holes(at, n ? row(4, -u + 1.6, (u - 1.6) / 1.5) : [-6.6, -3.4, -0.2, 3, 6], [4.8, 8.1, 11.5], 1.6, 1.6, 30 + n, 0.3)]),
    bulk(3.4, 6.8, 15.4, 18, -6.4, -2.6), ...[-8.2, -3.4, 1.4].map((x) => bulk(x - 0.1, x + 0.1, 15.4, 18.1, 3.1, 3.3)), bulk(-8.4, 1.6, 18.1, 18.4, -5.4, 3.4),
    { ...bulk(7.9, 9.7, 3.6, 17.6, 4.7, 5.2, (at, u, n) => (n % 2 ? [] : [{ pts: quad(at, -u + 0.2, u - 0.2, 3.8, 17.4), fill: 'glass' }, { pts: [at(0, 4.6), at(0, 16.6)], ink: 'red' }])), own: true },
  ],
  () => [
    bulk(-8.2, 8.2, 0, 17.3, -7.2, 5.6, (at, u, n) => [...[7.1, 10.5, 13.9].map((y): Dab => ({ pts: quad(at, -u, u, y, y + 3.04), fill: 'glass' })), ...holes(at, n % 2 ? [-3, 3] : [-5, 0, 5], [1.2, 4.6], 2.2, 1.5, 4, 0), ...(n % 2 ? [-5.6, 0, 5.6] : [-7.6, -2.5, 2.5, 7.6]).map((x): Dab => ({ pts: quad(at, x - 0.24, x + 0.24, 7.1, 17), fill: 'end' })), ...(n ? [] : [{ pts: quad(at, -8.2, -1.6, 7.6, 14.2), fill: 'top' as const }, { pts: quad(at, 2.2, 8.2, 4.2, 10.4), fill: 'top' as const }, ...row(5, -8, 4).map((x) => mark(at(x, 0), at(x + 0.15, 17.3))), ...[2, 6, 10, 14].map((y) => mark(at(-u, y), at(u, y + 0.15)))])]),
    bulk(-2, 2.4, 17.3, 20.2, -5.8, -2.2), drum(5, -4, 17.3), ...[-7.6, -2.5, 2.5, 7.6].map((x) => bulk(x - 0.16, x + 0.16, 17.3, 18.6, 4.8, 5.1)),
  ],
  () => [
    { ...bulk(-6.4, 6.4, 0, 1.6, -7.8, 7.4), base: true }, ...square(0, -3.5, [[3.3, 1.6], [3.35, 4.4], [3.2, 7], [2.9, 9.4], [2.45, 11.6], [1.85, 13.5], [1.2, 14.9], [0.85, 15.5]], (at, u, _, y0, y1) => [{ pts: quad(at, -u * 0.4, u * 0.4, y0, y1), fill: 'top' }]), ...round(0, -3.5, [[1.35, 15.5], [1.35, 16.2], [0.5, 16.8], [0.05, 18.4]], 8),
    ...[-4.45, 4.45].flatMap((x) => square(x, -3.5, [[0.95, 1.6], [0.98, 4], [0.86, 6], [0.62, 7.6], [0.1, 9.2]])).map((t): Tier => ({ ...t, past: [0, -3.5, 3] })),
    ...[bulk(-4.6, 4.6, 1.6, 5.2, 0.6, 6.8, (at, u) => row(4, -u + 1, (u * 2 - 2) / 3 ).slice(0, 3).map((x): Dab => ({ pts: quad(at, x + 0.1, x + (u * 2 - 2) / 3 - 0.3, 1.7, 4.8), fill: 'glass' }))), bulk(-5, 5, 5.2, 5.6, 0.3, 7.3), { ...bulk(-4.3, 4.3, 5.6, 8.3, 0.8, 6.8), high: [[-1.1, 8.3, 4.6], [1.1, 8.3, 4.6], [1.1, 8.3, 3], [-1.1, 8.3, 3]] as P3[] }].map((t): Tier => ({ ...t, own: true })),
  ],
];

const SIZES: [make: () => Solid[], long: number, tall: number][] = [[bazaar, 20, 19], [deco, 20, 26], [haveli, 20, 17.4], [hall, 20, 26.4], [office, 20, 43], [society, 20, 46], [hotel, 20, 19], [site, 20, 20], [mandir, 20, 20.2]];
/** Bazaar, flats, haveli, hall, IT park, housing society, hotel, half-built, temple. */
export const CITY: Model[] = SIZES.map(([make, long, tall]) => model(make, long, tall));
export const CITY_FAR: Model[] = SIZES.map(([, long, tall], i) => model(() => { const all = FAR[i](); const own = all.filter((t) => t.own); return [...massing(all.filter((t) => !t.own)), ...(own.length ? massing(own) : [])]; }, long, tall));
