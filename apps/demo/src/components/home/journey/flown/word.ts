import { SCRIPT_DRAW } from '../../art/script';
import { banner, wind } from '../aloft';
import { hash } from '../built';
import { type Ctx, type Key, type Scene } from '../film';
import { drawEarth, drawRidges, type Item, lay, type Road, STEP } from '../land';
import { handover } from '../link';
import { paint, smoke } from '../props';
import { drawStars } from '../sky';
import { drawModel, placed, type Pose } from '../solid';
import { clamp, DEG, face, lerp, part, soft, trace, type P2, type P3 } from '../stage';
import { drawFall } from '../star';
import { airs, hung, lying } from './air';
import { RANGES } from './below';
import { deskAt, drawDesk, SHEET } from './desk';
import { around, bank, gapIn, type Gap } from './heaps';
import { sea, type Far } from './sea';

/* ── 9. The night: one word in one line, a sea of clouds, and the desk it was all drawn on ─ */

/** Metres to one unit of the hand that wrote the word: over half a kilometre from its first letter to its last. */
const K = 0.62;
/** The word as a way to fly. Where the pen turns round on the spot, a wing needs a little room. */
const written = (): { p: P3; h: number }[] => {
  const n = (SCRIPT_DRAW.d.match(/-?[\d.]+/g) ?? []).map(Number);
  const pts: P2[] = [[n[0], n[1]]];
  const away = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const curve = (p: P2, a: P2, b: P2, q: P2, m: number) => { for (let i = 1; i <= m; i++) { const [t, u] = [i / m, 1 - i / m]; pts.push([0, 1].map((k) => u ** 3 * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * q[k]) as P2); } };
  let came: P2 = [1, 0];
  for (let i = 2; i < n.length; i += 6) {
    const [p, a, b, q]: P2[] = [pts[pts.length - 1], [n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]];
    const goes = away(p, a);
    if (i > 2 && came[0] * goes[0] + came[1] * goes[1] < -0.3) {
      // Out past it, round, and back along the line it came by.
      const side: P2 = [-came[1], came[0]];
      curve(p, [p[0] + came[0] * 15 - side[0] * 10, p[1] + came[1] * 15 - side[1] * 10], [p[0] - goes[0] * 15 + side[0] * 10, p[1] - goes[1] * 15 + side[1] * 10], p, 30);
    }
    curve(p, a, b, q, 48);
    came = away(b, q);
  }
  // Even steps, the corners taken off them, and even steps again.
  const even = (list: P2[], step: number): P2[] => {
    const out: P2[] = [list[0]];
    let left = step;
    for (let i = 1; i < list.length; i++) { const [a, b] = [list[i - 1], list[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = left; while (d <= l) { out.push([lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l)]); d += step; } left = d - l; }
    return out;
  };
  let fine = even(pts, 1).map(([x, y]): P2 => [x * K, y * K]);
  for (const r of [5, 4]) fine = fine.map((_, i) => { const m = Math.min(r, i, fine.length - 1 - i); let [x, y] = [0, 0]; for (let k = -m; k <= m; k++) { x += fine[i + k][0]; y += fine[i + k][1]; } return [x / (m * 2 + 1), y / (m * 2 + 1)]; });
  const way = even(fine, STEP);
  let turned: number | null = null;
  return way.map((p, i) => {
    const [a, b] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
    turned = turned === null ? h : turned + ((((h - turned + 180) % 360) + 360) % 360) - 180;
    return { p: [p[0], 0, p[1]], h: turned };
  });
};
const road: Road = (() => {
  const word = written();
  const [head, tail] = [word[0], word[word.length - 1]];
  const on = (o: { p: P3; h: number }, d: number) => ({ p: [o.p[0] + Math.cos(o.h * DEG) * d, 0, o.p[2] + Math.sin(o.h * DEG) * d] as P3, h: o.h });
  const lead = 220;
  return lay([...Array.from({ length: lead }, (_, i) => on(head, -(lead - i) * STEP)), ...word, ...Array.from({ length: 1300 }, (_, i) => on(tail, (i + 1) * STEP))], lead, (word.length - 1) * STEP);
})();
const END = road.length;
/** Where it turns so sharply that a broad line has to be rounded off. */
const TIGHT = Array.from({ length: Math.floor(END / STEP) }, (_, i) => i * STEP).filter((d) => Math.abs(road.at(d + STEP).h - road.at(d - STEP).h) > 34);
const MIDDLE: P3 = [500 * K, 0, 214 * K];

/* ── How high, and where the desk is ───────────────────────────────────── */

const UP = 120;
/** The clouds, and where the sheet lies that is under them. */
const [TOPS, DESK] = [UP - 30, END + 980];
/** Level over them, and then down: as steeply as the camera looks. */
const high = (s: number) => lerp(lerp(78, UP, soft(part(s, -170, 60))), 30, soft(part(s, DESK - 206, DESK - 46)));
/** Where they part: the edges of the way down, one under the other, each a little further on, because that is how you go through them. */
const [WELL, STEP_DOWN] = [DESK - 148, 1.33];
const EDGES: [y: number, r: number][] = [[TOPS, 48], [TOPS - 6, 46], [TOPS - 13, 45], [TOPS - 21, 45]];
const FLOOR = EDGES[EDGES.length - 1][0];
/** So much longer the way you come than across it: you look in at a slant. */
const LONG = 1.2;
const edgeAt = (i: number, open: number): Gap => {
  const [y, r] = EDGES[i];
  const s = WELL + (TOPS - y) * STEP_DOWN;
  const [o, a, b] = [road.side(s, 0, y), road.side(s + 1, 0, y), road.side(s, 1, y)];
  return { o, a: [0, 1, 2].map((k) => a[k] - o[k]) as P3, b: [0, 1, 2].map((k) => b[k] - o[k]) as P3, r: r * open, seed: i * 5 + 3, lumps: 25 - i * 2, long: LONG };
};
/** What is heaped up round the edge of it: which way from its middle, how far out, how large, and which. */
const ROUND = Array.from({ length: 30 }, (_, i): [q: number, out: number, r: number, n: number] => (i < 17
  ? [(i + 0.5 * hash(i + 3)) / 17, 6 + 6 * hash(i + 11), lerp(10, 15, hash(i + 19)), i * 7 + 1]
  : [(i - 17 + 0.6 * hash(i + 5)) / 13, 24 + 9 * hash(i + 13), lerp(18, 25, hash(i + 23)), i * 11 + 2]));
/** What lies where they part goes aside: out to the edge, all of it a little further, and lower there than the rest. What was right in the middle is gone by then. */
const aside = (open: number) => {
  const { o, a } = edgeAt(0, 1);
  const [edge, out] = [EDGES[0][1] * open, 168];
  return (x: number, z: number): [x: number, z: number, much: number] => {
    const [dx, dz] = [x - o[0], z - o[2]];
    // As the gap has it: longer the one way.
    const along = dx * a[0] + dz * a[2];
    const d = Math.hypot(along / LONG, dz * a[0] - dx * a[2]);
    if (d > out || !open) return [x, z, 1];
    const to = (edge + 26 * open + (d * (out - edge - 26 * open)) / out) / (d || 1);
    return [o[0] + dx * to, o[2] + dz * to, lerp(1, soft(part(d, 8, 46)) * lerp(0.5, 1, part(d, 20, out)), Math.min(1, open * 1.6))];
  };
};
const desk = deskAt(road.at(DESK).p, road.at(DESK).h + 90);
/** Straight ahead at the end of the open sky: where the star goes down. */
const [FAR, AHEAD] = [road.at(END + 1980), road.at(END + 1980).h];

/* ── What the plane lets go of ─────────────────────────────────────────── */

/** Where it is when it lets go of the cloth. */
const GO = -128;
const cloth = (car: Pose, s: number): Pose => {
  const held = (d: number, at: P3): Pose => ({ at, heading: road.at(d - 14).h });
  if (s <= GO) return held(s, placed(car).pt([-5.05, 0.2, 0]));
  // On its own it is a leaf: back, down, and over on its side.
  const u = (s - GO) / 100;
  return { ...held(GO, road.side(GO - 5 + 44 * (1 - Math.exp(-u * 1.5)), 6 * Math.sin(u * 3) * u, high(GO) + 0.2 - 30 * u * u)), roll: 74 * Math.sin(u * 2.4) * Math.min(1, u * 1.2), pitch: -20 * u };
};

/* ── Under it: the lights of a land asleep ─────────────────────────────── */

type Lights = { at: P2[]; kind: 0 | 1 | 2 };
const LIGHTS: Lights[] = (() => {
  const out: Lights[] = [{ at: [], kind: 0 }, { at: [], kind: 1 }, { at: [], kind: 2 }];
  const towns: [x: number, z: number, r: number][] = [];
  for (let i = 0; i < 260; i++) { const t: [number, number, number] = [lerp(-1100, 1500, hash(i * 3.1 + 2)), lerp(-900, 900, hash(i * 5.7 + 9)), lerp(20, 84, hash(i * 2.3 + 5) ** 2)]; if (towns.every(([x, z, r]) => Math.hypot(x - t[0], z - t[1]) > (r + t[2]) * 1.4 + 34)) towns.push(t); }
  towns.forEach(([x, z, r], i) => {
    // A square in the middle, streets out of it, and houses along them, fewer the further out.
    const streets = 5 + Math.floor(hash(i + 0.4) * 4);
    for (let k = 0; k < streets; k++) {
      const a = (k / streets) * 2 * Math.PI + hash(i * 7 + k) * 0.7;
      for (let d = 5; d < r * lerp(0.7, 1.5, hash(i + k * 3)); d += 5.5) { const b = a + 0.26 * Math.sin(d / 23 + k); out[d < r * 0.4 ? 0 : 1].at.push([x + d * Math.cos(b), z + d * Math.sin(b)]); if (hash(d + k * 11 + i) > 0.5) out[1].at.push([x + d * Math.cos(b) + (hash(d * 3 + k) - 0.5) * 17, z + d * Math.sin(b) + (hash(d * 7 + k) - 0.5) * 17]); }
    }
    // And a road to each of the two next to it.
    const near = towns.map((t, j) => [Math.hypot(t[0] - x, t[1] - z), j]).filter(([, j]) => j !== i).sort((p, q) => p[0] - q[0]).slice(0, 2);
    for (const [l, j] of near) if (j > i || !towns.map((t, m) => [Math.hypot(t[0] - towns[j][0], t[1] - towns[j][1]), m]).filter(([, m]) => m !== j).sort((p, q) => p[0] - q[0]).slice(0, 2).some(([, m]) => m === i)) {
      const [x1, z1] = towns[j];
      const bow = (hash(i * 13 + j) - 0.5) * 0.34 * l;
      for (let d = r; d < l - towns[j][2]; d += 13) { const q = d / l; const e = Math.sin(q * Math.PI) * bow; out[2].at.push([lerp(x, x1, q) - ((z1 - z) / l) * e, lerp(z, z1, q) + ((x1 - x) / l) * e]); }
    }
  });
  return out;
})();
/** Its hills, as a map has them: rings, one inside the other. */
const HILLS: P3[][] = Array.from({ length: 13 }).flatMap((_, i) => {
  const [x, z, r] = [lerp(-1000, 1400, hash(i * 4.7 + 1)), lerp(-820, 820, hash(i * 9.1 + 4)), lerp(70, 170, hash(i * 6.3))];
  return [1, 0.74, 0.5, 0.28].map((k) => Array.from({ length: 41 }, (_, j): P3 => { const a = (j / 40) * 2 * Math.PI; const e = r * k * (1 + 0.16 * Math.sin(a * 2 + i) + 0.1 * Math.sin(a * 3 + i * 2 + k)); return [x + e * 1.3 * Math.cos(a), 0, z + e * Math.sin(a)]; }));
});
/** A river, wide enough to be dark among them. */
const RIVER: [P3[], P3[]] = (() => {
  const mid = Array.from({ length: 61 }, (_, i): P2 => { const x = -900 + i * 42; return [x, 330 + 120 * Math.sin(x / 260) + 60 * Math.sin(x / 97 + 1) - x * 0.16]; });
  const bank = (q: number) => mid.map(([x, z], i): P3 => { const [a, b] = [mid[Math.max(0, i - 1)], mid[Math.min(60, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const e = q * (15 + 6 * Math.sin(i * 0.7 + q)); return [x - ((b[1] - a[1]) / l) * e, 0, z + ((b[0] - a[0]) / l) * e]; });
  return [bank(1), bank(-1)];
})();
const asleep = (c: Ctx, alpha: number) => {
  const { pen, v, w, h, t } = c;
  drawRidges(pen, v, w, 6, 0.8);
  drawEarth(pen, v, w, h);
  if (alpha <= 0.01) return;
  pen.path(HILLS.map((p) => trace(v, p)).join(''), 'thin', alpha * 0.42);
  pen.path(RIVER[0].slice(1).map((p, i) => face(v, [RIVER[0][i], p, RIVER[1][i + 1], RIVER[1][i]])).join(''), 'glass', alpha);
  pen.path(trace(v, RIVER[0]) + trace(v, RIVER[1]), 'thin', alpha * 0.7);
  const dot = ([x, z]: P2) => { const q = v.turn([x, 0, z]); if (q[2] > v.near) return ''; const [a, b] = v.flat(q); return a < 0 || a > w || b < 0 || b > h ? '' : `M${a.toFixed(1)} ${b.toFixed(1)}h.01`; };
  LIGHTS.forEach(({ at, kind }) => { let d = ''; for (const p of at) d += dot(p); pen.path(d, kind ? 'star' : 'star-big', alpha * (kind === 2 ? 0.8 : 1)); });
  // Somebody is still on the way home.
  const lane = LIGHTS[2].at;
  let on = '';
  for (let i = 0; i < 26; i++) { const k = (i * 41 + t * 0.55) % (lane.length - 1); const [a, b] = [lane[Math.floor(k)], lane[Math.floor(k) + 1]]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 20) on += dot([lerp(a[0], b[0], k % 1), lerp(a[1], b[1], k % 1)]); }
  pen.path(on, 'star-big', alpha);
};

/* ── The line itself ───────────────────────────────────────────────────── */

/** Metres across at its widest: by the plane it is still thin. */
const FAT = 9.4;
const ribbon = (c: Ctx, tail: number, alpha: number) => {
  const { pen, v, s } = c;
  const to = Math.min(s - tail, END + 60);
  if (to < 6 || alpha <= 0.01) return;
  const wide = (d: number) => (FAT / 2) * lerp(0.2, 1, soft(part(s - tail - d, 0, 74))) * soft(part(d, -6, 16)) * (1 - 0.8 * part(d, END - 60, END + 60));
  const flat = (d: number, q: number): P2 | null => { const p = v.turn(road.side(d, q * wide(d), high(d))); if (p[2] > v.near - 1) return null; const [x, y] = v.flat(p); return [x, y]; };
  let [d, right, left] = ['', [] as P2[], [] as P2[]];
  const spell = (p: P2[]) => p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const shut = () => { if (right.length > 1) d += `M${spell(right)}L${spell(left.reverse())}Z`; [right, left] = [[], []]; };
  for (let k = 0; ; k++) {
    const at = Math.min(to, k * STEP);
    const [a, b] = [flat(at, 1), flat(at, -1)];
    if (a && b) { right.push(a); left.push(b); } else shut();
    if (at >= to) break;
  }
  shut();
  for (const k of TIGHT) if (k < to) { const p = v.turn(road.side(k, 0, high(k))); if (p[2] < v.near - 1) { const [x, y, m] = v.flat(p); d += round(x, y, wide(k) * m); } }
  pen.path(d, 'red-fill', alpha);
};

/* ── The scene ─────────────────────────────────────────────────────────── */

/** From high up the plane would be a speck: it is let grow, so that its span is never less than this many pixels. */
const least = (w: number, h: number) => clamp(Math.min(w, h * 1.6) * 0.07, 40, 112);
const SPAN = 10.2;
/**
 * A shot of the way down: so far behind the plane and so far over it, looking so
 * steeply down. `off` is how far away what it turns about is: more and more of
 * it, until that is the sheet. `size` is by the plane, as everywhere.
 */
const dive = (q: number, back: number, up: number, pitch: number, off: number, size: number, cy: number): Key => ({ q, at: [off * Math.cos(pitch * DEG) - back, up - off * Math.sin(pitch * DEG), 0], yaw: 90, pitch, dist: off, size: (size * 46) / off, fit: 1, cx: 0.5, cy });
export const WORD: Scene = {
  id: 'night', road, lane: () => 0, high, lean: 34, shade: (s) => part(s, DESK - 96, DESK - 58), late: 0.84,
  run: [[0, -210], [0.11, GO + 4], [0.19, -66], [0.27, 0], [0.62, END * 0.95], [0.7, END], [1, END + 190], [2, END + 640], [2.16, DESK - 232], [2.26, DESK - 180], [2.4, DESK - 112], [2.5, DESK - 78], [2.64, DESK - 46], [2.8, DESK - 14], [3, DESK + 38]],
  stops: [[0.1, 'Let go of the cloth', GO], [0.8, 'One word, one line', END], [2, 'Down through the clouds', WELL], [3, 'Back on paper', DESK]],
  keys: [
    { q: 0.1, at: [-14, -2, 0], yaw: 16, pitch: 7, dist: 60, size: 18.5, cx: 0.53, cy: 0.46 },
    { q: 0.19, at: [-30, -7, 0], yaw: 26, pitch: 15, dist: 104, size: 11, cx: 0.52, cy: 0.48 },
    { q: 0.37, world: MIDDLE, yaw: 0, fixed: true, pitch: 78, dist: 800, size: 1.62, fit: 566, cx: 0.5, cy: 0.48 },
    { q: 0.47, world: MIDDLE, yaw: 0, fixed: true, pitch: 90, dist: 900, size: 1.62, fit: 566, cx: 0.5, cy: 0.47 },
    { q: 0.77, world: MIDDLE, yaw: 0, fixed: true, pitch: 90, dist: 900, size: 1.66, fit: 556, cx: 0.5, cy: 0.47 },
    { q: 1, yaw: 90, pitch: 1.5, dist: 40, size: 21, cx: 0.5, cy: 0.905 },
    { q: 1.5, yaw: 87, pitch: 1.5, dist: 40, size: 21, cx: 0.5, cy: 0.905 },
    { q: 2, yaw: 90, pitch: 1.5, dist: 40, size: 21, cx: 0.5, cy: 0.905 },
    // Nose down with it and through the gap; and once you are out under them, up and over the sheet, as it comes up to you.
    dive(2.11, 43, 11, 13, 55, 23.5, 0.62), dive(2.25, 38, 25, 32.5, 85, 19, 0.53), dive(2.4, 38, 25.7, 34.5, 105, 17, 0.5), dive(2.48, 38, 25.7, 35.5, 112, 17, 0.5),
    { q: 2.66, pin: road.at(DESK).p, yaw: 90, pitch: 54, dist: 116, size: 7.7, cx: 0.5, cy: 0.5 },
  ],
  from: (r, car, s) => hung(cloth(car, s), banner(r.shape).face),
  to: (r) => lying(road, { s: DESK, z: 0 }, r.shape, SHEET),
  draw: (c) => {
    const { pen, v, s, q, w, h, t, car } = c;
    airs(c, part(q, 0.02, 0.1));
    const sky = part(q, 0.86, 1);
    const all: Item[] = [];
    // Under the clouds there is only the desk; and it stays so when you go up again to have all of it.
    if (q > 2.52 || (q > 2.3 && v.eye[1] < FLOOR + 0.6)) { all.push(...drawDesk(c, desk)); smoke.gap = [DESK - SHEET / 2 - 3, DESK + 900]; paint(c, all); return; }
    const open = soft(part(s, WELL - 178, WELL - 66));
    // Before the word there are no clouds yet to be over.
    const over = q < 1 || v.eye[1] > TOPS + 0.6;
    const top = gapIn(c, edgeAt(0, open));
    if (open > 0) {
      // It is there before you are: the desk first, and then the clouds over it, less the way down.
      smoke.gap = [DESK - SHEET / 2 - 3, DESK + 900];
      drawDesk(c, desk).sort((a, b) => a.depth - b.depth).forEach((i) => i.draw());
      // An upright screen has the sky in it as well: in among them there is none, and the wall behind the desk comes out of that.
      const ahead = v.turn([v.eye[0] + 6e4 * Math.cos(road.at(s).h * DEG), v.eye[1], v.eye[2] + 6e4 * Math.sin(road.at(s).h * DEG)]);
      const level = ahead[2] < v.near ? v.flat(ahead)[1] : 0;
      if (!over && level > 0) pen.path(`M0 0H${w}V${level.toFixed(1)}H0Z`, 'glass', part(v.eye[1], FLOOR + 0.6, TOPS - 4));
      for (let i = EDGES.length - 1; i > 0; i--) if (v.eye[1] > EDGES[i][0] + 0.6) bank(c, edgeAt(i, open), { out: 700, line: lerp(0.9, 0.6, i / 3), ink: (['glass', 'dark', 'earth', 'field'] as const)[i] }).forEach((e) => e.draw());
      if (over) pen.path(around([[0, 0], [w, 0], [w, h], [0, h]], top.hole), 'page');
    }
    if (over) {
      drawStars(pen, v, w, t, lerp(0.8, 0.55, sky), 0, 0, sky);
      const cover = q < 1 ? part(q, 0.79, 0.92) : 1;
      moonlit(c, part(q, 0.78, 0.9));
      // Behind all there is on the ground, the mountains first.
      if (q > 1 && handover.star) { const p = v.turn([FAR.p[0], UP + 70, FAR.p[2]]); if (p[2] < v.near) drawFall(pen, handover.star, v.flat(p), t); }
      if (cover < 1) asleep(c, 1 - part(cover, 0, 0.6));
      if (cover > 0) {
        if (cover > 0.6) for (const [m, d, z, turn, size] of PEAKS) { const at = road.side(END + d, z, TOPS - 6); drawModel(pen, v, m, { at, heading: AHEAD + 90 + turn, size }); }
        const more = open > 0 ? ROUND.flatMap(([turn, out, r, n]): Far[] => {
          const e = EDGES[0][1] * open + out;
          const p = edgeAt(0, 1);
          const [a, b] = [Math.cos(turn * 2 * Math.PI) * e * LONG, Math.sin(turn * 2 * Math.PI) * e];
          const at = v.turn([0, 1, 2].map((k) => p.o[k] + p.a[k] * a + p.b[k] * b) as P3);
          if (at[2] > v.near) return [];
          const [x, y, k] = v.flat(at);
          return [{ depth: at[2], n, x, y, u: r * k * soft(part(open, 0.1, 0.7)), up: 0.56, down: 0.44, line: 1 }];
        }) : [];
        sea(c, { y: TOPS, seed: 7, up: cover, gap: top, clear: open > 0 ? aside(open) : undefined, more });
        if (open > 0) pen.path(around([[0, 0], [w, 0], [w, h], [0, h]], top.hole), 'glass', 1 - part(v.eye[1], TOPS + 1, TOPS + 8));
      }
    }
    if (q < 1) {
      const k = v.flat(v.turn(car.at))[2];
      const size = (1 + (least(w, h) / (SPAN * k)) ** 4) ** 0.25;
      if (s < 60) { const b = banner(c.shape); const pose = cloth(car, s); wind.much = Math.max(wind.much, part(s, GO, GO + 20) * 1.5); all.push({ depth: v.turn(pose.at)[2], draw: () => { drawModel(pen, v, b.model, pose); c.lift('from'); } }); }
      // It hangs in the air over the clouds, right behind whoever writes it.
      all.push({ depth: v.turn(car.at)[2] - 0.4, draw: () => ribbon(c, 5 * size, 1 - part(q, 0.86, 0.93)) });
      smoke.much = part(q, 0.9, 0.98);
      // Under the word, and gone before you come down.
      const say = part(q, 0.63, 0.67) * (1 - part(q, 0.755, 0.78));
      if (say > 0) {
        const [, y] = v.flat(v.turn([MIDDLE[0], UP, 372 * K]));
        const m = clamp(Math.min(w * 0.00042, h * 0.0007), 0.24, 0.52);
        pen.word('The whole flight was one line', [m, 0, 0, m, w / 2, y + Math.min(w, h) * 0.05 + m * 72], 'word', say);
      }
      paint({ ...c, car: { ...car, size } }, all);
      return;
    }
    paint(c, all);
  },
};

/** Two ranges out of the clouds, a gap between them. */
const PEAKS = [[RANGES[0], 2060, -470, 7, 1.9], [RANGES[1], 2320, 560, -9, 2.1]] as const;
/** The moon: low, to the right of where the star hangs. */
const moonAt = (c: Ctx): [number, number, number] | null => {
  const { v } = c;
  const [a, e] = [(AHEAD + 25) * DEG, 7.4 * DEG];
  const p = v.turn([v.eye[0] + 3000 * Math.cos(a), v.eye[1] + 3000 * Math.tan(e), v.eye[2] + 3000 * Math.sin(a)]);
  if (p[2] > v.near) return null;
  const [x, y, k] = v.flat(p);
  return [x, y, 3000 * k * 0.034];
};
const round = (x: number, y: number, r: number) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;
const moonlit = (c: Ctx, alpha: number) => {
  const m = alpha > 0 && moonAt(c);
  if (!m) return;
  const [x, y, r] = m;
  c.pen.path(round(x, y, r * 1.9), 'beam', alpha * 0.22);
  c.pen.path(round(x, y, r * 1.42), 'beam', alpha * 0.32);
  c.pen.path(round(x, y, r), 'lit', alpha);
};
