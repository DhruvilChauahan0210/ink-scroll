/**
 * ── 6. One line opens into seven, to the board of whoever sets them ──────
 *
 * The approach to a city, first from the seat in the cab and then from over
 * the roof, with a track for each framework: they part from the one line one
 * after another and run on side by side, past vegetable beds, the washing and
 * the flats, under a gantry with their names on it. One of its seven signals
 * is clear, and that is ours.
 */

import { fit, once, page } from '../aloft';
import { box, hash, lattice, pane, quad, thin, turned, uprights, wire, type Dab, type On } from '../built';
import { type Ctx, type Scene } from '../film';
import { type Item, lay, makeRoad, type Road, STEP, strides } from '../land';
import { card, say } from '../posters';
import { BAZAAR, building, country, dash, DECO, HOTEL, MANDIR, paint, PLAIN, plants, small, stand, type Stand, surfaceOf, thing } from '../props';
import { block, brick, disc, drawModel, glazed, line, model, patch, placed, slab, wheels, type Brush, type Mark, type Model, type Pose, type Solid, type Wheel } from '../solid';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { WALKERS } from '../street';
import { CAB } from './cab';
import { shade } from './haul';
import { RAIL, seat, WIRE } from './seat';
import { drawBed, drawRails, GAUGE, nearest, overhead, portal } from './track';

/* ── The tracks ────────────────────────────────────────────────────────── */

/** A track beside the film's own, `off` metres to the right of it, told by how far along that one it is. */
export function beside(road: Road, off: (s: number) => number, length = road.length): Road {
  const first = 80;
  const pts: { p: P3; h: number }[] = [];
  for (let s = -first * STEP; s <= length + 900; s += STEP) pts.push({ p: road.side(s, off(s)), h: road.at(s).h + Math.atan((off(s + 1) - off(s - 1)) / 2) / DEG });
  return lay(pts, first, length);
}
/** Several tracks at a time, but for the one the train is on: what is the same on all of them goes down in one go. `from` is where each leaves the line it comes from, and `clear` where its sleepers no longer lie among that one's. */
export function drawYard(c: Ctx, tracks: { road: Road; from: number; until: number; clear?: number }[], alpha = 1) {
  const { pen, v, road, s } = c;
  const mid = nearest(road, v.eye, s);
  const up = v.eye[1] - road.at(mid).p[1];
  const near = 13 + up * 0.45;
  let [slabs, edges, bars, far, heads, webs] = ['', '', '', '', '', ''];
  for (const { road: r, from, until, clear = from } of tracks) {
    const [a, b] = [Math.max(from, s - 200), Math.min(until, s + 420)];
    if (b - a < 2) continue;
    const m = clamp(mid, a, b);
    const at = (d: number, off: number, h: number) => r.side(d, off, h);
    for (let k = Math.ceil(Math.max(a, clear, m - near * 6) / 0.62); k * 0.62 < Math.min(b, m + near * 6); k++) {
      const [d, off] = [k * 0.62, Math.abs(k * 0.62 - m)];
      if (off < near ? false : off < near * 2.4 ? k % 2 : k % 6) continue;
      if (off < near) {
        slabs += face(v, [at(d - 0.12, -1.35, 0.47), at(d + 0.12, -1.35, 0.47), at(d + 0.12, 1.35, 0.47), at(d - 0.12, 1.35, 0.47)]);
        edges += trace(v, [at(d - 0.12, -1.35, 0.47), at(d - 0.12, 1.35, 0.47)]);
      } else { const t = trace(v, [at(d, -1.35, 0.47), at(d, 1.35, 0.47)]); if (off < near * 2.4) bars += t; else far += t; }
    }
    const run = strides(r, a, b, m, 0.16);
    for (const side of [-GAUGE, GAUGE]) {
      const t = trace(v, run.map((d) => at(d, side, RAIL)));
      heads += t;
      const close = run.filter((d) => Math.abs(d - m) < near * 1.6);
      if (close.length > 1) webs += face(v, [...close.map((d) => at(d, side, RAIL)), ...close.map((d) => at(d, side, RAIL - 0.15)).reverse()]);
    }
  }
  pen.path(slabs, 'top', alpha);
  pen.path(edges + bars, 'thin', alpha * 0.7);
  pen.path(far, 'thin', alpha * 0.32);
  pen.path(webs, 'dark', alpha);
  pen.path(heads, 'detail', alpha * 0.85);
}

const OURS = 3;
const [WIDE, PART] = [5.8, 122];
/** Those furthest out leave the line first. */
const away = (k: number) => PART + (3 - Math.abs(k - OURS)) * 25;
const reach = (k: number) => 58 + Math.abs(k - OURS) * 23;
const off = (k: number) => (s: number) => (k - OURS) * WIDE * soft(part(s, away(k), away(k) + reach(k)));
/** Where they end for us. */
const FAR = 760;
const LINE = makeRoad(520, (s) => (s < 90 ? 0.13 * Math.sin(((s + 60) / 150) * Math.PI) * part(s, -60, 0) : 0));
const TRACKS = [0, 1, 2, 3, 4, 5, 6].map((k) => (k === OURS ? LINE : beside(LINE, off(k))));
/** Two that cross over all in between them, and so one another as well: right on our own. Bent at both ends, and straight in between. */
const [CROSS, OVER, BENT] = [278, 384, 0.26];
const slant = (q: number) => (q < BENT ? (q * q) / (2 * BENT) : q > 1 - BENT ? 1 - BENT - (1 - q) ** 2 / (2 * BENT) : q - BENT / 2) / (1 - BENT);
const CROSSED = [1, -1].map((m) => beside(LINE, (s) => m * WIDE * lerp(-2, 2, slant(part(s, CROSS, OVER)))));
const YARD = [
  ...TRACKS.flatMap((road, k) => (k === OURS ? [] : [{ road, from: away(k), until: FAR, clear: away(k) + reach(k) * 0.36 }])),
  ...CROSSED.map((road) => ({ road, from: CROSS, until: OVER, clear: 1e9 })),
];
const edgeOf = (s: number) => Math.abs(off(0)(s));

/** The stone under all of them. */
const bed = (c: Ctx) => {
  const { pen, v, s } = c;
  const [a, b] = [Math.max(PART - 6, s - 220), Math.min(FAR, s + 420)];
  const run = strides(LINE, a, b, clamp(nearest(LINE, v.eye, s), a, b), 0.1);
  const strip = (z: (d: number) => [number, number], h0: number, h1: number) => face(v, [...run.map((d) => LINE.side(d, z(d)[0], h0)), ...run.map((d) => LINE.side(d, z(d)[1], h1)).reverse()]);
  for (const m of [-1, 1]) pen.path(strip((d) => [m * (edgeOf(d) + 2.85), m * (edgeOf(d) + 1.8)], 0.01, 0.4), 'side');
  pen.path(strip((d) => [-edgeOf(d) - 1.8, edgeOf(d) + 1.8], 0.4, 0.4), 'end');
  pen.path([-1, 1].map((m) => trace(v, run.map((d) => LINE.side(d, m * (edgeOf(d) + 1.8), 0.4))) + trace(v, run.map((d) => LINE.side(d, m * (edgeOf(d) + 2.85), 0)))).join(''), 'thin');
};

/* ── Over them ─────────────────────────────────────────────────────────── */

/** Several in one: each ink of it goes down once. For what is thin, or far off. */
const one = (list: Solid[]): Solid[] => [{ faces: list.flatMap((s) => s.faces) }];

const [HOLD, CARRY] = [RAIL + WIRE, RAIL + WIRE + 1.3];
/** Lattices right across, one every so far, with a hanger for each track that is there by then. */
const HELD = [130, 184, 238, 330, 378, 426, 474, 522, 570].map((s) => { const at = TRACKS.map((_, k) => off(k)(s)); return { s, m: portal(at[0] - 3.3, at[6] + 3.3, at.filter((z, k) => k === OURS || Math.abs(z) > 2.4)) }; });
const [GANTRY, START] = [262, PART - 26];
const [BRIDGE, WALK] = [150, 8.7];
/** The wires from each of those to the next, in two pieces where something goes over them: what is beyond that is behind it. */
const SPANS = [START, ...HELD.map((h) => h.s)].slice(0, -1).flatMap((a, i): [a: number, b: number, q0: number, q1: number][] => {
  const b = HELD[i].s;
  const cut = [BRIDGE, GANTRY].find((x) => x > a && x < b);
  const q = cut ? (cut - a) / (b - a) : 1;
  return cut ? [[a, b, 0, q], [a, b, q, 1]] : [[a, b, 0, 1]];
});
const wiring = (c: Ctx): Item[] => {
  const { pen, v, s } = c;
  return SPANS.flatMap(([a, b, q0, q1]): Item[] => {
    if (b < s - 150 || a > s + 330) return [];
    const on = (q: number) => lerp(a, b, q);
    const p = LINE.side(on((q0 + q1) / 2), 0, HOLD + 0.6);
    const depth = Math.max(v.turn(LINE.side(on(q0), 0, HOLD))[2], v.turn(LINE.side(on(q1), 0, HOLD))[2]) - 1;
    const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => lerp(q0, q1, i / n));
    return [{ depth, p, draw: () => {
      let [low, high] = ['', ''];
      TRACKS.forEach((r) => {
        low += trace(v, steps(q1 - q0 < 0.6 ? 2 : 4).map((q) => r.side(on(q), 0, HOLD)));
        high += trace(v, steps(q1 - q0 < 0.6 ? 4 : 6).map((q) => r.side(on(q), 0, lerp(CARRY, HOLD + 0.28, 4 * q * (1 - q)))));
      });
      const there = 1 - 0.5 * part(a - s, 60, 260);
      pen.path(low, 'thin', there);
      pen.path(high, 'thin', there * 0.6);
    } }];
  });
};

const [UNDER, UP] = [8.25, 9.85];
/** One of its two ends: four legs on a block, braced all the way up. */
const tower = (z: number, half: number, top: number, n: number): Solid[] => {
  const all = lattice(0, z, half, 0.5, top, n, 0.15);
  return [...box(-half - 0.4, half + 0.4, 0, 0.5, z - half - 0.4, z + half + 0.4, { tone: 'end' }), ...one(all.filter((s) => !s.ghost)), ...all.filter((s) => s.ghost)];
};
/** Something across the line in three pieces: what goes over goes before or behind a train by its height, and what stands beside it by its foot. */
const across = (c: Ctx, [over, left, right]: Model[], s: number, z: number, y: number): Item[] => {
  const { v, road } = c;
  const pose: Pose = { at: road.side(s, 0), heading: road.at(s).h };
  // As near as the nearest of it.
  const near = Math.max(...[-z, 0, z].map((n) => v.turn(road.side(s, n, y))[2]));
  return [over, left, right].map((m, i): Item => { const p = road.side(s, i ? (i > 1 ? z : -z) : 0, i ? 0 : y); return { depth: i ? v.turn(p)[2] : near, p, draw: () => drawModel(c.pen, v, m, pose) }; });
};
const gantries = new Map<string, Model>();
/** Right over all seven: two towers, a box of lattice between them, and for each track its name and its signal: ours is clear, and the rest are held. */
const [z0, z1] = [-3 * WIDE - 4.1, 3 * WIDE + 4.1];
const PIERS = [z0, z1].map((z) => model(() => tower(z, 0.62, UP + 0.1, 7), 44, UP + 1));
const gantry = (names: string[], far: boolean): Model[] => {
  const key = names.join() + far;
  let m = gantries.get(key);
  if (!m) gantries.set(key, (m = model(() => {
    // From far off all the boards are one thing.
    const all = far ? one : (l: Solid[]) => l;
    const told = (b: Brush, k: number) => { if (b.eye[0] < -0.76) say(b, names[k], [-0.77, (UNDER + UP) / 2 - 0.02, (k - OURS) * WIDE + 0.28], 1.06, 'word', { right: [0, 0, 1] }); };
    const zig = (y0: number, y1: number, x0: number, x1: number, n: number) => Array.from({ length: n }, (_, i): P3[] => [[i % 2 ? x1 : x0, i % 2 ? y1 : y0, lerp(z0, z1, i / n)], [i % 2 ? x0 : x1, i % 2 ? y0 : y1, lerp(z0, z1, (i + 1) / n)]]);
    return [
      ...one([[-0.5, UNDER], [0.42, UNDER], [-0.5, UP - 0.1], [0.42, UP - 0.1]].flatMap(([x, y]) => brick(x, x + 0.09, y, y + 0.1, z0 + 0.62, z1 - 0.62))),
      ...wire(-0.36, 0.36, UNDER, UP, z0 + 0.62, z1 - 0.62, [['thin', [...zig(UNDER, UP, 0.45, 0.45, 34), ...zig(UP, UP, -0.45, 0.45, 34)]]], 6),
      // A walk along the top of it, with a rail.
      ...wire(-0.5, 0.5, UP + 0.02, UP + 1.05, z0 + 0.62, z1 - 0.62, [['thin', [[[0.45, UP + 1, z0], [0.45, UP + 1, z1]], ...Array.from({ length: 22 }, (_, i): P3[] => { const z = lerp(z0, z1, i / 21); return [[0.45, UP, z], [0.45, UP + 1, z]]; })]]], 12),
      ...all(names.slice(0, 7).flatMap((_, k) => {
        const z = (k - OURS) * WIDE;
        return [...box(-0.76, -0.56, UNDER - 0.22, UP + 0.22, z - 2, z + 2.55, { more: (b) => told(b, k) }), ...box(-1, -0.56, UNDER - 0.75, UP + 0.75, z - 2.98, z - 2.18)];
      })),
      ...(far ? box(-0.78, -0.77, UNDER, UP, z0 + 1, z1 - 1, { ghost: true, more: (b) => names.slice(0, 7).forEach((_, k) => told(b, k)) }) : []),
      ...box(-1.03, -1.02, UNDER - 0.7, UP + 0.7, z0 + 1, z1 - 1, { ghost: true, more: ({ pen, v, w, opacity, eye, k }) => {
        if (eye[0] > -1.03 || k < 4) return;
        let [stop, go, off] = ['', '', ''];
        for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
          const round = face(v, disc(-1.02, UP + 0.32 - j * 0.62, (i - OURS) * WIDE - 2.58, 0.24, 'x', k > 24 ? 14 : 8).map(w.pt));
          if (j === 0 && i === OURS) go += round; else if (j === 2 && i !== OURS) stop += round; else off += round;
        }
        pen.path(off, 'glass', opacity);
        pen.path(off, 'thin', opacity);
        pen.path(go, 'lit', opacity);
        pen.path(go, 'line', opacity);
        pen.path(stop, 'red-fill', opacity);
      } }),
    ];
  }, 44, UP + 1, far)));
  return [m, ...PIERS];
};

/** For whoever lives on the wrong side of the line: a footbridge of old lattice, with stairs at both ends. First its span, then what that is held up by on the left and on the right. */
const CROSSWALK = [0, -1, 1].map((end) => model(() => {
  const [z0, z1] = [-12.5, 12.5];
  const n = 14;
  const truss = (x: number): [ink: 'detail' | 'thin', runs: P3[][]][] => [
    ['detail', [[[x, WALK, z0], [x, WALK, z1]], [[x, WALK + 1.7, z0], [x, WALK + 1.7, z1]]]],
    ['thin', Array.from({ length: n }, (_, i): P3[][] => { const [a, b] = [lerp(z0, z1, i / n), lerp(z0, z1, (i + 1) / n)]; return [[[x, WALK, a], [x, WALK + 1.7, b]], [[x, WALK + 1.7, a], [x, WALK, b]], [[x, WALK, a], [x, WALK + 1.7, a]]]; }).flat()],
  ];
  const stairs = (m: number) => {
    const foot = z1 + 11.5;
    const at = (q: number, y = 0): P2 => [m * lerp(z1, foot, q), lerp(WALK, 0.1, q) + y];
    return [
      ...[-1.15, 1.15].flatMap((x) => wire(x - 0.02, x + 0.02, 0, WALK + 1.2, Math.min(m * z1, m * foot), Math.max(m * z1, m * foot), [['detail', [[0, 1].map((q): P3 => [x, at(q)[1], at(q)[0]]), [0, 1].map((q): P3 => [x, at(q, 1.05)[1], at(q)[0]])]], ['thin', Array.from({ length: 11 }, (_, i): P3[] => [[x, at(i / 10)[1], at(i / 10)[0]], [x, at(i / 10, 1.05)[1], at(i / 10)[0]]])]])),
      ...wire(-1.1, 1.1, 0, WALK, Math.min(m * z1, m * foot), Math.max(m * z1, m * foot), [['thin', Array.from({ length: 26 }, (_, i): P3[] => [[-1.15, at(i / 26)[1], at(i / 26)[0]], [1.15, at(i / 26)[1], at(i / 26)[0]]])]], 9),
    ];
  };
  return end ? [...tower(end * (z1 - 0.4), 0.95, WALK - 0.22, 5), ...stairs(end)] : [...brick(-1.2, 1.2, WALK - 0.22, WALK, z0, z1), ...[-1.2, 1.2].flatMap((x) => wire(x - 0.02, x + 0.02, WALK, WALK + 1.7, z0, z1, truss(x)))];
}, 26, WALK + 1.7));
/** People on their way over it, to and fro. */
const crossing = (c: Ctx): Item[] => Array.from({ length: 5 }, (_, i): Item => {
  const way = i % 2 ? 1 : -1;
  const q = (((c.t * (0.032 + hash(i) * 0.012) + hash(i * 3 + 1)) % 1) + 1) % 1;
  const at = LINE.side(BRIDGE + (hash(i * 5) - 0.5) * 1.3, way * lerp(-11.6, 11.6, q), WALK);
  const m = WALKERS[i % WALKERS.length];
  const pose: Pose = { at, heading: LINE.at(BRIDGE).h + way * 90 };
  return { depth: c.v.turn(at)[2], p: at, draw: () => { if (!small(c, at, 5)) drawModel(c.pen, c.v, (small(c, at, 13) && PLAIN.get(m)) || m, pose); } };
});
/** Crows on the wire before it: they are off as the train gets near, and settle again behind it. */
const crows = (c: Ctx): Item[] => {
  const { pen, v, t } = c;
  const on = START + 8;
  return Array.from({ length: 8 }, (_, i): Item => {
    const up = soft(part(c.s + 13 - on + 52 - hash(i) * 18, 0, 34)) * (1 - part(c.s - on, 60, 130));
    const beat = Math.sin(t * 11 + i * 2) * up;
    const p = LINE.side(on + i * 0.62 + (i > 4 ? 1.4 : 0) + up * (6 + i * 1.7), up * (hash(i * 7) - 0.4) * 22, lerp(CARRY, HOLD + 0.28, 0.62) + 0.1 + up * (4.5 + hash(i * 9) * 6));
    const turned = v.turn(p);
    return { depth: turned[2], p, draw: () => {
      if (turned[2] > v.near) return;
      const [x, y, k] = v.flat(turned);
      if (k < 7 || x < -60 || x > c.w + 60) return;
      const m = k * 0.2;
      const f = (n: number) => n.toFixed(1);
      const body = up > 0.05
        ? `M${f(x - 2.4 * m)} ${f(y - beat * 1.6 * m)}Q${f(x - m)} ${f(y - m * 0.9)} ${f(x)} ${f(y)}Q${f(x + m)} ${f(y - m * 0.9)} ${f(x + 2.4 * m)} ${f(y - beat * 1.6 * m)}Q${f(x + m)} ${f(y - m * 0.1)} ${f(x)} ${f(y + 0.7 * m)}Q${f(x - m)} ${f(y - m * 0.1)} ${f(x - 2.4 * m)} ${f(y - beat * 1.6 * m)}Z`
        : `M${f(x - 0.42 * m)} ${f(y)}Q${f(x - 0.9 * m)} ${f(y - 1.1 * m)} ${f(x - 0.2 * m)} ${f(y - 1.75 * m)}Q${f(x + 0.1 * m)} ${f(y - 2.3 * m)} ${f(x + 0.5 * m)} ${f(y - 2.05 * m)}L${f(x + 0.95 * m)} ${f(y - 1.86 * m)}L${f(x + 0.5 * m)} ${f(y - 1.7 * m)}Q${f(x + 0.7 * m)} ${f(y - 0.6 * m)} ${f(x + 0.2 * m)} ${f(y)}Z`;
      pen.path(body, 'dark');
      pen.path(body, 'detail');
    } };
  });
};

/* ── On them ───────────────────────────────────────────────────────────── */

const steel = (x: number, r = 0.46): Wheel[] => [1, -1].map((s) => ({ hub: [x, r, s * 0.94] as P3, r, width: 0.13, axis: 'z', side: s, turns: true, kind: 'rail' }));
const bogies = (xs: number[]): Solid[] => [...wheels(xs.flatMap((x) => [...steel(x - 1.3), ...steel(x + 1.3)])), ...xs.flatMap((x) => [...block(slab(x - 1.9, x + 1.9, 0.42, 0.72, 1.24), { tone: 'end' }, 1.06), ...brick(x - 1.5, x + 1.5, 0.4, 1, -0.8, 0.8, { tone: 'glass' })])];
/** Somebody in an open door, as far as they are seen: they lean out of it, as they do here. */
const rider = (x: number, y: number, z: number, lean: number): Mark[] => [
  patch([[x - 0.2, y, z], [x + 0.2, y, z], [x + 0.24 + lean * 0.5, y + 1.36, z], [x - 0.16 + lean * 0.5, y + 1.36, z]], 'side', 'thin'),
  patch(disc(x + 0.05 + lean * 0.62, y + 1.52, z, 0.13, 'z', 8), 'top', 'thin'),
];
const DOORS = [-7.7, -2.6, 2.6, 7.7];
/** A coach of the suburban trains: a steel box with four doors on each side that are never shut, and bars over its windows. */
const local = (cab: boolean, far = false) => model(() => {
  const [x0, x1, y0, y1, z] = [-10.2, 10.2, 1, 3.55, 1.8];
  const side: Mark[] = [
    ...DOORS.flatMap((x, i) => [glazed([[x - 0.62, y0 + 0.05, z], [x + 0.62, y0 + 0.05, z], [x + 0.62, 3.3, z], [x - 0.62, 3.3, z]]), ...(far ? [] : [...(i % 2 ? rider(x - 0.2, y0 + 0.08, z, 0.18) : []), ...(i !== 1 ? rider(x + 0.3, y0 + 0.08, z, -0.1) : []), line([[x, 1.05, z], [x, 3.28, z]], 'thin')])]),
    ...[-10, ...DOORS].flatMap((x, i) => {
      const [a, b] = [i ? x + 0.95 : x + 0.25, i === 4 ? 9.95 : DOORS[i] - 0.95];
      if (b - a < 0.9) return [];
      return [glazed([[a, 2.02, z], [b, 2.02, z], [b, 2.98, z], [a, 2.98, z]]), ...(far ? [] : [2.26, 2.5, 2.74].map((y) => line([[a, y, z], [b, y, z]], 'thin')))];
    }),
    line([[x0, 1.72, z], [x1, 1.72, z]], 'line'), ...(far ? [] : [line([[x0, 1.56, z], [x1, 1.56, z]], 'thin')]),
  ];
  const at = (u: number, y: number): P3 => [x1, y, u];
  return [
    ...block([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { side, edge: cab ? { 1: [
      glazed(quad(at, -1.5, -0.42, 2.1, 3.12)), glazed(quad(at, 0.42, 1.5, 2.1, 3.12)), glazed(quad(at, -0.3, 0.3, 2.1, 3.12)),
      ...(far ? [] : [line([at(-1.8, 1.72), at(1.8, 1.72)]), ...[-1.4, -0.7, 0, 0.7, 1.4].map((u) => line([at(u - 0.3, 1.02), at(u + 0.3, 1.52)], 'thin')), patch(disc(x1, 1.9, 1.35, 0.1, 'x', 8), 'lit', 'thin'), patch(disc(x1, 1.9, -1.35, 0.1, 'x', 8), 'lit', 'thin')]),
    ] } : {} }),
    ...block([[x0, y1, z], [x1, y1, z], [x1 - (cab ? 0.12 : 0), 3.95, 1.1], [x0, 3.95, 1.1]], { edge: cab ? { 1: [patch(disc(x1 - 0.06, 3.76, 0, 0.17, 'x', 10), 'lit')] } : {} }),
    ...(far ? brick(x0 + 1, x1 - 1, 0.35, 1, -1.2, 1.2, { tone: 'glass' }) : [...bogies([-7, 7]), ...brick(-4.6, 4.6, 0.5, 1, -1.3, 1.3, { tone: 'glass' }), ...[-6, -2, 2, 6].flatMap((x) => brick(x - 0.35, x + 0.35, 3.95, 4.1, -0.35, 0.35))]),
    ...(cab && !far ? [...[-0.95, 0.95].flatMap((u) => brick(x1, x1 + 0.42, 0.92, 1.2, u - 0.17, u + 0.17)), ...block([[x1 - 0.1, 0.3, 1.3], [x1 + 0.28, 0.3, 1.3], [x1 + 0.05, 0.86, 1.3], [x1 - 0.1, 0.86, 1.3]])] : []),
  ];
}, 21, 4.1);
const [LOCAL, LOCAL_CAB, LOCAL_FAR, LOCAL_CAB_FAR] = [local(false), local(true), local(false, true), local(true, true)];
/** One of those: `n` coaches back from its first, whose middle is at `s`; `to` is the way it points. */
const suburban = (c: Ctx, road: Road, s: number, n: number, to: 1 | -1): Item[] => Array.from({ length: n }, (_, i): Item => {
  const p = seat(road, s - to * i * 21.1);
  const back = i === n - 1;
  const pose: Pose = { ...p, heading: (p.heading ?? 0) + ((to > 0) !== back ? 0 : 180), rolled: to * s };
  const plain = small(c, p.at, 11);
  const m = i && !back ? (plain ? LOCAL_FAR : LOCAL) : plain ? LOCAL_CAB_FAR : LOCAL_CAB;
  return { depth: c.v.turn([p.at[0], 2, p.at[2]])[2], p: p.at, draw: () => drawModel(c.pen, c.v, m, pose) };
});
/** The small engine that never leaves the yard: a long bonnet, a cab over all of it, and rails to hold on to. */
const SHUNTER = model(() => [
  ...wheels([-3.3, -1.5, 1.5, 3.3].flatMap((x) => steel(x, 0.52))),
  ...brick(-4.9, 4.9, 0.55, 1, -0.8, 0.8, { tone: 'glass' }),
  ...block(slab(-5.2, 5.2, 1, 1.32, 1.45), { side: [line([[-5.2, 1.16, 1.45], [5.2, 1.16, 1.45]], 'thin')] }),
  ...block([[-4.7, 1.32, 0.95], [1.5, 1.32, 0.95], [1.5, 3.05, 0.95], [-4.4, 3.05, 0.95], [-4.7, 2.7, 0.95]], { side: [...[-3.6, -2.4, -1.2, 0].flatMap((x) => [line([[x - 0.5, 1.45, 0.95], [x + 0.5, 1.45, 0.95], [x + 0.5, 2.85, 0.95], [x - 0.5, 2.85, 0.95]], 'thin', true), ...[2.4, 2.55, 2.7].map((y) => line([[x - 0.36, y, 0.95], [x + 0.36, y, 0.95]], 'thin'))])], edge: { 4: [patch(disc(-4.7, 2.2, 0, 0.24, 'x', 10).reverse(), 'lit')] } }),
  ...turned(-1.4, 0, [[0.16, 3.05], [0.16, 3.5], [0.22, 3.5], [0.22, 3.62]], { n: 8, rings: [2, 3] }),
  ...block(slab(1.5, 4.1, 1.32, 3.85, 1.45), { side: [glazed([[1.75, 2.35, 1.45], [2.7, 2.35, 1.45], [2.7, 3.4, 1.45], [1.75, 3.4, 1.45]]), glazed([[2.95, 2.35, 1.45], [3.85, 2.35, 1.45], [3.85, 3.4, 1.45], [2.95, 3.4, 1.45]]), line([[1.5, 1.95, 1.45], [4.1, 1.95, 1.45]])], edge: { 1: [glazed([[4.1, 2.35, -1.2], [4.1, 3.4, -1.2], [4.1, 3.4, -0.2], [4.1, 2.35, -0.2]]), glazed([[4.1, 2.35, 0.2], [4.1, 3.4, 0.2], [4.1, 3.4, 1.2], [4.1, 2.35, 1.2]])] } }),
  ...block(slab(1.2, 4.4, 3.85, 4.02, 1.62)),
  ...wire(-5.1, 1.5, 1.32, 2.3, 1.36, 1.4, [['detail', [[[-5.1, 2.25, 1.38], [1.5, 2.25, 1.38]]]], ['thin', [-5.1, -3.8, -2.5, -1.2, 0.1].map((x): P3[] => [[x, 1.32, 1.38], [x, 2.25, 1.38]])]], 9),
  ...wire(-5.1, 1.5, 1.32, 2.3, -1.4, -1.36, [['detail', [[[-5.1, 2.25, -1.38], [1.5, 2.25, -1.38]]]], ['thin', [-5.1, -3.8, -2.5, -1.2, 0.1].map((x): P3[] => [[x, 1.32, -1.38], [x, 2.25, -1.38]])]], 9),
], 10.4, 4);
/** What it pushes about: covered wagons, ribbed, with a sliding door. */
const WAGON = model(() => [
  ...bogies([-4.4, 4.4]),
  ...block(slab(-6.9, 6.9, 1, 1.22, 1.5)),
  ...block([[-6.8, 1.22, 1.55], [6.8, 1.22, 1.55], [6.8, 3.6, 1.55], [-6.8, 3.6, 1.55]], { side: [...Array.from({ length: 12 }, (_, i) => -6.2 + i * 1.13).filter((x) => Math.abs(x) > 1.1).map((x) => line([[x, 1.24, 1.55], [x, 3.58, 1.55]], 'thin')), line([[-1.1, 1.3, 1.55], [1.1, 1.3, 1.55], [1.1, 3.45, 1.55], [-1.1, 3.45, 1.55]], 'line', true), line([[-1.1, 1.3, 1.55], [1.1, 3.45, 1.55]], 'thin')] }),
  ...block([[-6.8, 3.6, 1.55], [6.8, 3.6, 1.55], [6.8, 3.95, 0.7], [-6.8, 3.95, 0.7]]),
], 14, 4);
const [SHUNTER_FAR, WAGON_FAR] = [
  model(() => one([...brick(-4.9, 4.9, 0.3, 1, -0.9, 0.9, { tone: 'glass' }), ...block(slab(-5.2, 5.2, 1, 1.32, 1.45)), ...brick(-4.7, 1.5, 1.32, 3.05, -0.95, 0.95), ...block(slab(1.5, 4.1, 1.32, 3.85, 1.45), { side: [glazed([[1.75, 2.35, 1.45], [3.85, 2.35, 1.45], [3.85, 3.4, 1.45], [1.75, 3.4, 1.45]])] })]), 10.4, 4, true),
  model(() => one([...brick(-6.4, 6.4, 0.3, 1.22, -1, 1, { tone: 'glass' }), ...block([[-6.8, 1.22, 1.55], [6.8, 1.22, 1.55], [6.8, 3.7, 1.55], [-6.8, 3.7, 1.55]], { side: [line([[-1.1, 1.3, 1.55], [1.1, 1.3, 1.55], [1.1, 3.45, 1.55], [-1.1, 3.45, 1.55]], 'thin', true)] })]), 14, 4, true),
];
const shunting = (c: Ctx, road: Road, s: number): Item[] => {
  // Forward, a rest, and back again.
  const by = s + 15 * Math.sin(c.t * 0.16);
  return [WAGON, WAGON, SHUNTER].map((m, i): Item => { const p = seat(road, by + [0, 14.6, 27.3][i]); return { depth: c.v.turn(p.at)[2], p: p.at, draw: () => drawModel(c.pen, c.v, small(c, p.at, 13) ? (m === WAGON ? WAGON_FAR : SHUNTER_FAR) : m, { ...p, rolled: by }) }; });
};

/* ── Beside them ───────────────────────────────────────────────────────── */

/** What the railway lets out along its line: beds of spinach and radish, in rows. They make room where the tracks come out to them, and a lane is left for whoever comes down from the footbridge. */
const BEDS = [-1, 1].flatMap((m) => Array.from({ length: 32 }, (_, i) => {
  const a = i < 8 ? BRIDGE - 2.8 - (8 - i) * 16 : BRIDGE + 2.8 + (i - 8) * 16;
  const [from, to] = [Math.max(6.6, edgeOf(a + 14.6) + 4.6), 25.6];
  const deep = to - from > 13 ? 2 : 1;
  return to - from < 3.2 || (m > 0 && a > 350 && a < 420) ? [] : Array.from({ length: deep }, (_, j) => {
    const [z0, z1] = [m * (lerp(from, to, j / deep) + j * 0.6), m * (lerp(from, to, (j + 1) / deep) - (deep - 1 - j) * 0.6)];
    const [s0, s1] = [a + hash(i * 3 + j) * 1.2, a + 14.6 - hash(i * 5 + j + m) * 1.6];
    const along = hash(i * 7 + j * 3 + m * 2) > 0.45;
    const n = along ? Math.round(Math.abs(z1 - z0) / 1.3) : 10;
    return {
      rim: [LINE.side(s0, z0), LINE.side(s1, z0), LINE.side(s1, z1), LINE.side(s0, z1)],
      rows: Array.from({ length: n - 1 }, (_, r): P3[] => { const q = (r + 1) / n; return along ? [LINE.side(s0 + 0.6, lerp(z0, z1, q)), LINE.side(s1 - 0.6, lerp(z0, z1, q))] : [LINE.side(lerp(s0, s1, q), z0 + m * 0.5), LINE.side(lerp(s0, s1, q), z1 - m * 0.5)]; }),
    };
  });
})).flat();
const beds = ({ pen, v }: Ctx) => {
  let [soil, rims, rows] = ['', '', ''];
  for (const { rim, rows: all } of BEDS) {
    const near = rim.map((p) => v.turn(p)).filter((q) => q[2] < v.near);
    if (!near.length) continue;
    const k = Math.max(...near.map((q) => v.flat(q)[2]));
    if (k < 3) continue;
    soil += face(v, rim);
    rims += trace(v, rim, true);
    if (k > 9) for (const r of all) rows += trace(v, r);
  }
  pen.path(soil, 'ground');
  pen.path(rims, 'thin', 0.55);
  pen.path(rows, 'leaf-in', 0.75);
};
/** The wall behind those, on both sides: with a way through it at the footbridge, and before the hall. */
const [WALL, HIGH] = [33.5, 2];
const WALLS: [m: number, from: number, until: number][] = [[-1, -60, BRIDGE - 2.8], [-1, BRIDGE + 2.8, FAR], [1, -60, BRIDGE - 2.8], [1, BRIDGE + 2.8, 352], [1, 420, FAR]];
const walls = (c: Ctx) => {
  const { pen, v, s } = c;
  const mid = nearest(LINE, v.eye, s);
  let [sides, tops, lines] = ['', '', ''];
  for (const [m, from, until] of WALLS) {
    const [a, b] = [Math.max(from, s - 160), Math.min(until, s + 420)];
    if (b - a < 2) continue;
    const at = (d: number, y: number, z = 0) => LINE.side(d, m * (WALL + z), y);
    const run = strides(LINE, a, b, clamp(mid, a, b), 0.3);
    const [foot, head, back] = [run.map((d) => at(d, 0)), run.map((d) => at(d, HIGH)), run.map((d) => at(d, HIGH, 0.35))];
    sides += face(v, [...foot, ...[...head].reverse()]);
    tops += face(v, [...head, ...[...back].reverse()]);
    lines += trace(v, head) + trace(v, back) + trace(v, foot);
    for (let d = Math.ceil(Math.max(a, mid - 20) / 6) * 6; d < Math.min(b, mid + 110); d += 6) lines += trace(v, [at(d, 0), at(d, HIGH)]);
  }
  pen.path(sides, 'side');
  pen.path(tops, 'top');
  pen.path(lines, 'thin', 0.8);
};

const wind = { t: 0 };
/** What hangs on it, so many metres wide and so long. */
const CLOTHS: [w: number, h: number, tone: 'top' | 'end'][] = [[0.9, 1.1, 'top'], [1.7, 1.35, 'end'], [0.5, 0.75, 'top'], [1.1, 0.9, 'end'], [2.3, 1.5, 'top'], [0.6, 0.8, 'end'], [0.6, 0.8, 'end'], [1.5, 1.2, 'top']];
/** The washing of a whole block, on a rope between two poles of bamboo. */
const WASHING = model(() => [
  ...box(-6, 6, 0, 2.6, -0.25, 0.25, { ghost: true, more: ({ pen, v, w, opacity, k }) => {
    if (k < 5) return;
    const rope = (x: number): P3 => [x, 2.45 - 0.22 * (1 - (x / 6) ** 2), 0];
    const post = (x: number) => trace(v, [w.pt([x, 0, 0]), w.pt([x, 2.6, 0])]);
    pen.path(post(-6) + post(6) + trace(v, Array.from({ length: 9 }, (_, i) => w.pt(rope(-6 + i * 1.5)))), 'detail', opacity * 0.7);
    let x = -5.6;
    const by = new Map<string, string>();
    let all = '';
    CLOTHS.forEach(([wide, high, tone], i) => {
      const blow = 0.16 * Math.sin(wind.t * 1.7 + i * 1.3);
      const [a, b] = [rope(x), rope(x + wide)];
      const d = face(v, [a, b, [b[0] + 0.03, b[1] - high * 0.5, blow * 0.5] as P3, [b[0] - 0.04, b[1] - high, blow] as P3, [a[0] + 0.05, a[1] - high, blow * 1.3] as P3, [a[0], a[1] - high * 0.5, blow * 0.7] as P3].map(w.pt));
      by.set(tone, (by.get(tone) ?? '') + d);
      all += d;
      x += wide + 0.24;
    });
    by.forEach((d, tone) => pen.path(d, tone as 'top', opacity));
    pen.path(all, 'detail', opacity);
  } }),
], 12, 2.6);
/** The flats that look down on it: long blocks with a gallery along every floor, where all that is washed is hung out. */
const chawl = (long: number, up: number, far: boolean) => model(() => {
  const all = far ? one : (l: Solid[]) => l;
  const h = 3.1;
  const top = 0.9 + up * h;
  const bands = (at: On, half: number, n: number): Dab[] => Array.from({ length: up }, (_, i) => i * h + 0.9).flatMap((y, i): Dab[] => [
    pane(at, -half + 0.5, half - 0.5, y + 1.05, y + h - 0.35, 'glass', 'thin'),
    ...(n || far ? [] : Array.from({ length: Math.round(half / 1.5) }, (_, j) => lerp(-half + 1, half - 1, hash(i * 17 + j * 5 + up))).filter((u, j) => hash(i * 7 + j * 3 + long) > 0.42 && Math.abs(u) < half - 1.4).map((u, j) => ({ pts: quad(at, u, u + 0.7 + hash(j + i) * 0.8, y + 0.2, y + 1.25), fill: j % 3 ? 'top' as const : 'lit' as const, close: true }))),
  ]);
  const posts = (at: On, half: number, n: number): Dab[] => (n && far ? [] : uprights(at, -half + 0.5, half - 0.5, 0.9, top - 0.3, Math.round((half * 2) / (far ? 7 : 3.6))));
  return [
    ...all(box(-long / 2, long / 2, 0, top, -5.5, 5.5, { walls: (at, half, n) => [...bands(at, half, n), ...posts(at, half, n)] })),
    ...all([...box(-long / 2 - 0.3, long / 2 + 0.3, top, top + 0.7, -5.8, 5.8), ...[-0.32, 0.3].flatMap((q) => turned(q * long, -1.5, [[1.1, top + 0.7], [1.1, top + 2.5], [0.3, top + 2.9]], { n: 8, rings: [1] }))]),
  ];
}, long, up * 3.1 + 4, far);
/** And towers behind those. */
const TOWER = model(() => one([
  ...box(-9, 9, 0, 52, -7, 7, { walls: (at, half) => Array.from({ length: 11 }, (_, i) => pane(at, -half + 1, half - 1, 3 + i * 4.4, 5.3 + i * 4.4, 'glass', 'thin')) }),
  ...box(-3, 3, 52, 57, -4, 4),
]), 18, 57, true);
const [CHAWL, CHAWL_FAR, LONG, LONG_FAR] = [chawl(30, 4, false), chawl(30, 4, true), chawl(22, 6, false), chawl(22, 6, true)];
/** Water for all of them, on six legs of concrete. */
const TANK = model(() => {
  const legs = [0, 60, 120, 180, 240, 300].map((a): P2 => [3.4 * Math.cos(a * DEG), 3.4 * Math.sin(a * DEG)]);
  return [
    ...one(legs.flatMap(([x, z]) => box(x - 0.24, x + 0.24, 0, 15, z - 0.24, z + 0.24))),
    ...one([5, 10].flatMap((y) => turned(0, 0, [[3.75, y], [3.75, y + 0.4]], { n: 10 }))),
    ...one(turned(0, 0, [[3, 15], [5.6, 16.8], [5.6, 20.4], [5.9, 20.4], [5.9, 20.8], [1, 22.2]], { n: 14, rings: [1, 2, 3, 4] })),
  ];
}, 12, 22, true);

/* ── The room with the board ───────────────────────────────────────────── */

const [FLOOR, SILL] = [4.4, 2.5];
/** How far to each side of the page the board goes on, and above it. */
const [EAR, CROWN] = [2.7, 2.9];
/** The tracks as they are on the board, from its left end to its right: all seven of them come out of one. */
const drawn = (x0: number, x1: number, y: number, high: number) => [0, 1, 2, 3, 4, 5, 6].map((k): P3[] => Array.from({ length: 12 }, (_, i): P3 => { const q = i / 11; return [lerp(x0, x1, q), y + ((OURS - k) / 6) * high * soft(part(q, 0.08 + (3 - Math.abs(k - 3)) * 0.05, 0.42 + (3 - Math.abs(k - 3)) * 0.03)), 0.23]; }));
/**
 * Where the tracks are set from: a hall over an arcade, open to the line all
 * along its front, and the whole of its back wall is the board. The page is
 * the middle of that.
 */
export const control = once((shape) => {
  const { wide, high } = fit(16.5, shape, 9.2);
  const [x0, x1] = [-wide / 2 - EAR, wide / 2 + EAR];
  const [y0, y1] = [FLOOR + SILL, FLOOR + SILL + high];
  const top = y1 + CROWN + 0.7;
  const [b0, b1] = [x0 - 1.1, x1 + 1.1];
  const s = { x: 0, y: (y0 + y1) / 2, z: 0.26, wide, high };
  const tracks = drawn(x0 + 0.9, x1 - 0.9, y1 + CROWN * 0.44, CROWN * 0.62);
  const board = (b: Brush) => {
    const { pen, v, w, opacity, k, eye } = b;
    if (eye[2] < 0.2 || k < 3) return;
    const go = (pts: P3[]) => trace(v, pts.map(w.pt));
    pen.path(tracks.filter((_, i) => i !== OURS).map(go).join(''), 'detail', opacity);
    pen.path(go(tracks[OURS]), 'trail', opacity);
    if (k < 7) return;
    // On both sides of the page each track goes on, with a lamp for who is on it.
    let [ends, off, on] = ['', '', ''];
    for (let i = 0; i < 7; i++) for (const m of [-1, 1]) {
      const y = lerp(y0 + 0.6, y1 - 0.6, i / 6);
      const [a, z] = [m * (wide / 2 + 0.35), m * (wide / 2 + EAR - 0.4)];
      ends += go([[a, y, 0.22], [z, y, 0.22]]);
      const spot = face(v, disc(lerp(a, z, 0.3 + hash(i * 3 + m) * 0.5), y, 0.23, 0.16, 'z', 8).map(w.pt));
      if (hash(i * 7 + m * 2) > 0.5) on += spot; else off += spot;
    }
    pen.path(ends, 'thin', opacity);
    pen.path(off, 'end', opacity);
    pen.path(on, 'lit', opacity);
    pen.path(off + on, 'thin', opacity);
  };
  // Behind the board are offices.
  const rows = (at: On, half: number, across: number, from: number, until: number) => { const up = Math.max(1, Math.round((until - from) / 3.4)); const step = (until - from) / up; return Array.from({ length: up * across }, (_, i) => { const [u, y] = [lerp(-half, half, ((i % across) + 0.5) / across), from + Math.floor(i / across) * step]; return pane(at, u - half / across / 1.9, u + half / across / 1.9, y, y + step * 0.62); }); };
  const arcade = (at: On, half: number, n: number) => (n === 2 ? [] : [
    ...Array.from({ length: n ? 3 : 9 }, (_, i) => { const u = lerp(-half, half, (i + 0.5) / (n ? 3 : 9)); return pane(at, u - half / (n ? 5 : 13), u + half / (n ? 5 : 13), i === 4 && !n ? 0.1 : 1.1, 3.1); }),
    thin(at(-half, 3.5), at(half, 3.5)),
  ]);
  return {
    face: s,
    model: model(() => [
      ...box(b0, b1, 0, FLOOR - 0.4, -8, 2.2, { walls: arcade }),
      ...box(b0 - 0.5, b1 + 0.5, FLOOR - 0.4, FLOOR, -8.4, 3.1, { front: [thin([b0, FLOOR - 0.2, 3.1], [b1, FLOOR - 0.2, 3.1])] }),
      ...box(b0, b1, FLOOR, top, -8, 0, { walls: (at, half, n) => (n ? rows(at, half, n === 2 ? 6 : 3, FLOOR + 1.2, top - 1) : []) }),
      ...[b0, b1 - 0.55].flatMap((x) => box(x, x + 0.55, FLOOR, top, 0, 2.4)),
      ...box(x0, x1, FLOOR + 1.1, y1 + CROWN, 0, 0.2, { tone: 'glass', more: board }),
      ...box(-wide / 2, wide / 2, y0, y1, 0.2, 0.26, { more: page(s, card(s, 'All routes', 'lead to one core')) }),
      // The desk before it, along its whole length, with what is on that.
      ...box(x0 + 1.2, x1 - 1.2, FLOOR, FLOOR + 0.95, 1.05, 1.75, { front: uprights((u, y) => [u, y, 1.75], x0 + 1.2, x1 - 1.2, FLOOR, FLOOR + 0.95, 12), top: Array.from({ length: 11 }, (_, i) => { const u = lerp(x0 + 2, x1 - 2, i / 10); return { pts: [[u - 0.4, FLOOR + 0.95, 1.55], [u + 0.4, FLOOR + 0.95, 1.55], [u + 0.4, FLOOR + 0.95, 1.2], [u - 0.4, FLOOR + 0.95, 1.2]] as P3[], fill: hash(i) > 0.55 ? 'lit' as const : 'glass' as const, ink: 'thin' as const, close: true }; }) }),
      ...box(b0 - 0.9, b1 + 0.9, top, top + 0.5, -8.6, 3.4, { under: [-0.32, 0, 0.32].map((q) => ({ pts: [[q * wide - 1.7, top, 1.5], [q * wide + 1.7, top, 1.5], [q * wide + 1.7, top, 1.9], [q * wide - 1.7, top, 1.9]] as P3[], fill: 'lit' as const })) }),
      // On the roof: its name, a tank, and an aerial.
      ...box(-wide * 0.3, wide * 0.3, top + 1, top + 2.5, 1.5, 1.72, { more: (b) => say(b, 'ROUTE CONTROL', [0, top + 1.75, 1.73], 1.05) }),
      ...[-wide * 0.22, wide * 0.22].flatMap((x) => box(x - 0.08, x + 0.08, top + 0.5, top + 1, 1.5, 1.66)),
      ...turned(b1 - 3, -5, [[1.2, top + 0.5], [1.2, top + 2.4], [0.4, top + 2.9]], { n: 12, rings: [0, 1] }),
      ...wire(b0 + 2.4, b0 + 3.6, top + 0.5, top + 7, -4.7, -4.6, [['detail', [[[b0 + 3, top + 0.5, -4.65], [b0 + 3, top + 7, -4.65]]]], ['thin', [4.6, 5.3, 6, 6.6].map((y, i): P3[] => [[b0 + 2.5 + i * 0.1, top + y, -4.65], [b0 + 3.5 - i * 0.1, top + y, -4.65]])]]),
    ], b1 - b0, top + 2.5, true),
  };
});
/** Those who set the tracks, on their feet before the board. */
export const setters = (c: Ctx, road: Road, st: Stand): Item[] => {
  const w = placed({ at: road.side(st.s, st.z), heading: road.at(st.s).h + st.turn });
  return [-6.4, -1.7, 4.4].map((x, i): Item => {
    const at = w.pt([x, FLOOR, 2.25]);
    const m = WALKERS[i];
    return { depth: c.v.turn(at)[2], p: at, draw: () => { if (!small(c, at, 6)) drawModel(c.pen, c.v, (small(c, at, 13) && PLAIN.get(m)) || m, { at, heading: road.at(st.s).h + st.turn - 90 }); } };
  });
};

/* ── The scene ─────────────────────────────────────────────────────────── */

export const PANEL: Stand = { what: control, s: 386, z: 45, turn: 152 };
/** The blocks of flats that look down on it, and what is before them: which, how far along, and how far off. */
const FLATS: [m: Model, s: number, z: number][] = [
  [CHAWL, 6, -42], [LONG, 40, -44], [CHAWL, 74, -42], [LONG, 108, -44], [DECO, 137, -40], [CHAWL, 167, -42], [HOTEL, 197, -43], [LONG, 224, -43], [CHAWL, 256, -42], [BAZAAR, 287, -39], [CHAWL, 318, -42], [LONG, 352, -43], [CHAWL, 386, -42], [LONG, 424, -43], [CHAWL, 466, -42], [LONG, 510, -43], [CHAWL, 560, -42],
  [LONG, 0, 44], [CHAWL, 34, 43], [LONG, 66, 45], [CHAWL, 100, 43], [BAZAAR, 134, 40], [CHAWL, 168, 43], [LONG, 201, 44], [HOTEL, 230, 43], [MANDIR, 262, 43], [CHAWL, 300, 45], [LONG, 452, 46], [CHAWL, 494, 45], [LONG, 540, 46],
  [TOWER, 150, -84], [TOWER, 206, -96], [TOWER, 292, -82], [TOWER, 346, -98], [TOWER, 424, -86], [TOWER, 520, -92], [TOWER, 120, 92], [TOWER, 196, 86], [TOWER, 284, 98], [TOWER, 346, 88], [TOWER, 430, 92], [TOWER, 512, 88],
];
const LIKE = new Map([[CHAWL, CHAWL_FAR], [LONG, LONG_FAR]]);
/** From the seat you see less of it, and before you are up the camera has looked down at the desk: what is far off comes in there. */
const seated = (c: Ctx) => c.q < 0.24 && !c.slides;
const flats = (c: Ctx): Item[] => FLATS.filter(([m, s, z]) => c.v.turn(LINE.side(s, z))[2] < c.v.near - 6 && !(seated(c) && (m === TOWER || s > c.s + 230))).map(([m, s, z]) => building(c, (small(c, LINE.side(s, z), 20) && LIKE.get(m)) || m, s, z, z < 0 ? 0 : 180, 44));

export const JUNCTION: Scene = {
  id: 'city', lane: () => 0, run: [[0, 6], [0.4, 112], [0.72, 246], [1, 338]], cabin: [[-0.01, 0.4]],
  road: LINE,
  stops: [[1, 'The great junction', 338]],
  keys: [
    ...CAB.keys(0.42, 0.1),
    { q: 0.54, at: [8, 2, 0], yaw: 90, pitch: 33, dist: 84, size: 16, cx: 0.5, cy: 0.66 },
    { q: 0.69, at: [6, 3, 0], yaw: 98, pitch: 13, dist: 50, size: 26, cx: 0.48, cy: 0.7 },
    { q: 0.81, at: [10, 3, 4], yaw: 122, pitch: 14, dist: 56, size: 23, cx: 0.4, cy: 0.66 },
  ],
  from: dash,
  to: (r) => surfaceOf(LINE, PANEL, r.shape),
  draw: (c) => {
    const { pen, v, s } = c;
    country(c, { seed: 26, birds: true, fields: false, ridges: 0.85, woods: 0.8 });
    wind.t = c.t;
    // What is behind the wall is behind all else.
    [...flats(c), thing(c, TANK, 262, -62)].sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
    walls(c);
    beds(c);
    drawBed(pen, v, LINE, s, 0, 0, { until: PART });
    bed(c);
    shade(c);
    drawYard(c, YARD);
    drawRails(pen, v, LINE, s, { red: [[-1, s - 260, s + 9 + 190]] });
    paint(c, [
      stand(c, PANEL, 'to'), ...setters(c, LINE, PANEL),
      ...across(c, CROSSWALK, BRIDGE, 12.1, WALK), ...crossing(c), ...crows(c),
      ...HELD.filter((h) => h.s > s - 130 && h.s < s + 330).map((h) => ({ ...thing(c, h.m, h.s, 0), p: LINE.side(h.s, 0, HOLD + 1) })), ...across(c, gantry(c.facts.frameworks, small(c, LINE.side(GANTRY, 0, UP), 13)), GANTRY, z1, UNDER),
      ...overhead(c, { side: -1, until: START }), ...wiring(c),
      ...suburban(c, TRACKS[5], 285 + 10, 6, -1), ...suburban(c, TRACKS[1], 392 + (s - 200) * 0.45, 6, 1), ...shunting(c, TRACKS[6], 330),
      ...[[70, -29], [188, -29.5], [262, -29], [300, -29.5], [44, 29], [118, 29], [208, 29.5], [276, 29.5]].map(([d, z], i) => thing(c, WASHING, d, z, (i % 3) * 3 - 3)),
      ...plants(c, [{ kinds: ['ashoka', 'round', 'palm'], every: 41, z: -30.5, wide: 2, tall: [6, 10], seed: 26, clear: [[seated(c) ? s + 190 : 330, 900]] }, { kinds: ['round', 'palm', 'ashoka'], every: 41, z: 30.5, wide: 2, tall: [6, 9], seed: 36, clear: [[seated(c) ? s + 190 : 330, 900]] }, { kinds: ['grass', 'bush'], every: 6, z: -4.6, wide: 1.4, tall: [0.4, 0.8], seed: 29, clear: [[112, 900]] }, { kinds: ['grass', 'bush'], every: 7, z: 4.6, wide: 1.4, tall: [0.4, 0.8], seed: 39, clear: [[112, 900]] }]),
    ]);
  },
};
