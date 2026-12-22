/**
 * The mountains a tunnel goes into. Peaks one behind the other, each a crest
 * that spurs come down from, with gullies between them; and before them the slope
 * that comes down to the road, held off it by the walls of the tunnel's mouth.
 * One side of every spur has the light and the other is hatched: that, slopes
 * that get steeper the higher they are, and pines that are small on them, is
 * what makes a mountain of it, and a big one.
 */

import { brick, type Brush, type Solid } from './solid';
import { clamp, DEG, lerp, type P3 } from './stage';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

type Tone = 'top' | 'side' | 'end';
/** One piece of slope, between two columns and two rows. */
type Quad = { n: P3; d: number; tone: Tone; strokes: P3[][]; pines: { at: P3; tall: number }[]; seen: boolean };
/** A sheet folded into spurs: columns of points from the crest down, and which of them are the tops of the folds. */
type Fold = { grid: P3[][]; spurs: number[]; seed: number; /** How big its pieces are: metres. */ grain: number; pines: { much: number; upTo: number; tall: [number, number] }; zone?: (c: number, r: number) => string | null };
type Sheet = { grid: P3[][]; quads: (Quad | null)[][]; spurs: { from: number; to: number; crest: number; mid: P3 }[]; mid: P3 };
/** Where the light comes from: over your left shoulder. */
const SUN: P3 = [-0.74, 0.46, 0.49];

function sheet({ grid, spurs, seed, grain, pines, zone }: Fold, part?: string): Sheet {
  const quads = grid.slice(1).map((next, c) => grid[c].slice(1).map((_, r): Quad | null => {
    if (!next[r + 1] || (zone && zone(c, r) !== part)) return null;
    const [p, q, s, t] = [grid[c][r], next[r], next[r + 1], grid[c][r + 1]];
    const [u, w] = [[0, 1, 2].map((o) => s[o] - p[o]), [0, 1, 2].map((o) => t[o] - q[o])];
    let n: P3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n) || 1;
    // A slope: it always looks up.
    n = n.map((o) => (o / l) * (n[1] < 0 ? -1 : 1)) as P3;
    const key = seed + c * 7.3 + r * 3.1;
    const lit = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2] + (hash(key) - 0.5) * 0.16;
    const tone: Tone = lit > 0.62 ? 'end' : lit > 0.33 ? 'side' : 'top';
    const mid = mix(mix(p, s, 0.5), mix(q, t, 0.5), 0.5);
    // The dark side is hatched, straight down the slope; the light one has a crack here and there.
    const count = Math.round((tone === 'top' ? 2.8 : tone === 'side' ? 0.6 : hash(key * 3) > 0.8 ? 1 : 0) * clamp(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / grain + 0.45, 0.4, 1.8));
    const strokes = Array.from({ length: count }, (__, k): P3[] => {
      const a = (k + 0.2 + hash(key + k * 5) * 0.6) / count;
      const [hi, lo] = [mix(p, q, a), mix(t, s, clamp(a + (hash(key * 4 + k) - 0.5) * 0.2))];
      const from = lerp(0, 0.4, hash(key * 2 + k));
      return [mix(hi, lo, from), mix(hi, lo, Math.min(1, from + lerp(0.35, 0.85, hash(key * 5 + k * 7))))];
    });
    // Pines, the lower the more of them, and none where it is too steep.
    const wood = n[1] > 0.34 && hash(key * 13) < pines.much * clamp(1.3 - mid[1] / pines.upTo) ? 1 + Math.floor(hash(key * 23) * 2.6) : 0;
    return { n, d: n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2], tone, strokes, seen: false, pines: Array.from({ length: wood }, (__, k) => { const a = (k + 0.25 + hash(key * 9 + k) * 0.5) / wood; return { at: mix(mix(p, q, a), mix(t, s, a), hash(key * 11 + k)), tall: lerp(...pines.tall, hash(key * 17 + k)) }; }) };
  }));
  // A piece on its own among others of one tone is not a face of the rock, only a fleck on it.
  const like = quads.map((col, c) => col.map((q, r) => {
    const about = [col[r - 1], col[r + 1], quads[c - 1]?.[r], quads[c + 1]?.[r]].flatMap((o) => (o ? [o.tone] : []));
    const other = q && about.every((o) => o !== q.tone) && (['side', 'top', 'end'] as const).find((o) => about.filter((a) => a === o).length * 2 >= about.length);
    return other || q?.tone;
  }));
  quads.forEach((col, c) => col.forEach((q, r) => { if (q && q.tone !== like[c][r]) { q.tone = like[c][r]!; if (q.tone === 'end') q.strokes = q.strokes.slice(0, 1); } }));
  const middle = (list: P3[]) => [0, 1, 2].map((o) => list.reduce((a, p) => a + p[o], 0) / Math.max(1, list.length)) as P3;
  // Each fold goes from gully to gully.
  const ends = [0, ...spurs.slice(1).map((c, i) => Math.round((c + spurs[i]) / 2)), grid.length - 1];
  const list = spurs.map((crest, i) => {
    const pts = quads.slice(ends[i], ends[i + 1]).flatMap((col, c) => col.flatMap((q, r) => (q ? [grid[ends[i] + c][r]] : [])));
    return { from: ends[i], to: ends[i + 1], crest, mid: middle(pts), any: pts.length };
  }).filter((s) => s.any);
  return { grid, quads, spurs: list, mid: middle(list.map((s) => s.mid)) };
}

/** A pine, as a cut-out that faces you; and the same from further off, a few pixels high. */
const both = (half: [number, number][]): [number, number][] => [...half, [0, 1], ...half.map(([a, u]): [number, number] => [-a, u]).reverse()];
const PINES = [both([[0.045, 0], [0.045, 0.09], [0.25, 0.07], [0.13, 0.36], [0.2, 0.34], [0.09, 0.64], [0.14, 0.62]]), both([[0.24, 0.05], [0.12, 0.38], [0.18, 0.36]]), both([[0.2, 0.05]])]
  // From one corner to the next.
  .map((l) => l.map(([a, u], i): [number, number] => (i ? [a - l[i - 1][0], u - l[i - 1][1]] : [a, u])));

/** How much of the mouth's wall hides what is behind it: half its width, and its top. */
const [HALF_WALL, TOP] = [13.4, 9.5];
/** `sill` is where the wall ends on the screen: nothing of what is behind it comes lower, for the road goes in there. */
type Sill = (x: number) => number;
const NONE: Sill = () => Infinity;
/** What nearer slopes hide, a strip of the screen at a time: all there is under this height. */
const STRIPS = 80;

/** A sheet as it is on the screen: every point once, and of its pieces those that are there to be seen. */
type Shot = { sheet: Sheet; at: ([number, number] | null)[][]; shown: boolean[][]; k: number };
function shoot(g: Sheet, { v, w, eye, pen }: Brush, sill: Sill, cover: Float64Array): Shot {
  const m = v.turn(w.pt(g.mid));
  const at = g.grid.map((col) => col.map((p): [number, number] | null => { const q = v.turn(w.pt(p)); if (q[2] >= v.near) return null; const [x, y] = v.flat(q); return [x, Math.min(y, sill(x))]; }));
  const own = new Float64Array(STRIPS).fill(Infinity);
  const shown = g.quads.map((col, c) => col.map((q, r) => {
    if (!q) return false;
    q.seen = q.n[0] * eye[0] + q.n[1] * eye[1] + q.n[2] * eye[2] > q.d;
    const [a, b, e, f] = [at[c][r], at[c + 1][r], at[c][r + 1], at[c + 1][r + 1]];
    if (!q.seen || !a || !b || !e || !f) return false;
    const [x0, x1] = [Math.min(a[0], b[0], e[0], f[0]), Math.max(a[0], b[0], e[0], f[0])];
    if (x1 < 0 || x0 > (pen.w ?? 1400)) return false;
    const [y0, y1] = [Math.min(a[1], b[1], e[1], f[1]), Math.max(a[1], b[1], e[1], f[1])];
    if (y1 < -40) return false;
    let hid = true;
    const [i0, i1] = [(x0 / (pen.w ?? 1400)) * STRIPS, (x1 / (pen.w ?? 1400)) * STRIPS];
    for (let i = Math.max(0, Math.floor(i0)); hid && i <= Math.min(STRIPS - 1, i1); i++) if (y0 < cover[i]) hid = false;
    // It hides what is behind it from its own foot down.
    for (let i = Math.max(0, Math.ceil(i0)); i <= Math.min(STRIPS, i1) - 1; i++) own[i] = Math.min(own[i], y1);
    return !hid;
  }));
  for (let i = 0; i < STRIPS; i++) cover[i] = Math.min(cover[i], own[i]);
  return { sheet: g, at, shown, k: m[2] < v.near ? v.flat(m)[2] : 30 };
}

/** To a tenth of a pixel. */
const n1 = (x: number) => Math.round(x * 10) / 10;
function draw({ sheet: { quads, spurs }, at, shown: there, k }: Shot, { pen, v, w, eye, opacity }: Brush, sill: Sill) {
  const put = (p: [number, number]) => `${n1(p[0])} ${n1(p[1])}`;
  const shown = (c: number, r: number) => !!there[c]?.[r];
  const far = (p: P3) => (p[0] - eye[0]) ** 2 + (p[2] - eye[2]) ** 2;
  for (const s of [...spurs].sort((a, b) => far(b.mid) - far(a.mid))) {
    const tones: Record<Tone, string> = { side: '', end: '', top: '' };
    let [outline, folds, hatch, tip] = ['', '', '', ''];
    const pines: { z: number; d: string }[] = [];
    let tallest = 0;
    /** A line that goes on where the last one ended is one line. */
    const line = (d: string, a: [number, number], b: [number, number]) => { const [p, q] = [put(a), put(b)]; const go = tip === p ? `L${q}` : `M${p}L${q}`; tip = q; return d + go; };
    for (let c = s.from; c < s.to; c++) {
      const rows = quads[c].length;
      for (let r = 0; r < rows; r++) {
        if (!shown(c, r)) continue;
        const { tone } = quads[c][r]!;
        // Down the slope as far as it is of one tone.
        let e = r;
        while (e + 1 < rows && shown(c, e + 1) && quads[c][e + 1]!.tone === tone) e++;
        let d = '';
        for (let i = r; i <= e + 1; i++) d += `${d ? 'L' : 'M'}${put(at[c][i]!)}`;
        for (let i = e + 1; i >= r; i--) d += `L${put(at[c + 1][i]!)}`;
        tones[tone] += `${d}Z`;
        r = e;
      }
      for (const [side, x] of [[c - 1, c], [c + 1, c + 1]] as const) { tip = ''; for (let r = 0; r < rows; r++) if (shown(c, r) && quads[side]?.[r] && !quads[side][r]!.seen) outline = line(outline, at[x][r]!, at[x][r + 1]!); }
      if (c === s.crest) { tip = ''; for (let r = 0; r < rows; r++) if (shown(c, r) && shown(c - 1, r)) folds = line(folds, at[c][r]!, at[c][r + 1]!); }
      for (let r = 0; r < rows; r++) {
        if (!shown(c, r)) continue;
        tip = '';
        if (!r || (quads[c][r - 1] && !quads[c][r - 1]!.seen)) outline = line(outline, at[c][r]!, at[c + 1][r]!);
        const q = quads[c][r]!;
        if ([at[c][r]!, at[c + 1][r]!].every((p) => p[1] >= sill(p[0]) - 0.5)) continue;
        if (k > 0.9 && pen.lite < 2) for (const h of q.strokes) { const [a, b] = [v.flat(v.turn(w.pt(h[0]))), v.flat(v.turn(w.pt(h[1])))]; hatch += `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`; }
        for (const { at: p, tall } of q.pines) {
          const m = v.turn(w.pt(p));
          if (m[2] >= v.near) continue;
          const [x, y, big] = v.flat(m);
          const px = tall * big;
          if (px < 3 || y > sill(x)) continue;
          tallest = Math.max(tallest, px);
          const [[a0, u0], ...on] = PINES[px > 34 ? 0 : px > 13 ? 1 : 2];
          let d = `M${n1(x + a0 * px)} ${n1(y - u0 * px)}l`;
          for (const [a, u] of on) d += `${n1(a * px)} ${n1(-u * px)} `;
          pines.push({ z: m[2], d: `${d}z` });
        }
      }
    }
    if (!tones.side && !tones.end && !tones.top) continue;
    for (const tone of ['side', 'end', 'top'] as const) if (tones[tone]) pen.path(tones[tone], tone, opacity);
    // Far off it stands back with the ridges: its lines come up as you near it.
    if (hatch) pen.path(hatch, 'thin', opacity * clamp((k - 0.9) / 1.4) * 0.8);
    if (folds) pen.path(folds, 'thin', opacity);
    if (outline) pen.path(outline, k > 1.4 ? 'detail' : 'thin', opacity);
    // The nearer ones go over the others, a few at a time.
    const rows = tallest < 14 || pen.lite ? 1 : tallest < 26 ? 2 : 5;
    pines.sort((a, b) => a.z - b.z);
    for (let i = 0; i < rows && pines.length; i++) pen.path(pines.slice(Math.round((i * pines.length) / rows), Math.round(((i + 1) * pines.length) / rows)).map((p) => p.d).join(''), 'leaf-far', opacity);
  }
}

/** A peak: where its top is, how wide it stands, how many spurs it has towards you, and how much lower its crest is to either side. */
export type Peak = { at: P3; wide: number; spurs: number; seed: number; crest?: [left: number, right: number]; pines?: number };
const peak = ({ at: [x0, y0, z0], wide, spurs, seed, crest = [0.2, 0.26], pines = 0 }: Peak): Fold => {
  const n = spurs * 4;
  const rows = y0 > 70 ? 11 : 8;
  const grid = Array.from({ length: n + 1 }, (_, c): P3[] => {
    const phase = c % 4;
    const turn = (lerp(206, -26, c / n) + (phase ? 0 : (hash(seed + c) - 0.5) * 60 / spurs)) * DEG;
    const reach = wide * lerp(0.82, 1.18, hash(seed * 3 + c));
    return Array.from({ length: rows + 1 }, (_, r): P3 => {
      const t = (r / rows) ** 1.12;
      // High up, spur and gully; further down there is a small spur in every gully.
      const high = [1, 0.42, 0, 0.42][phase];
      const low = [1, 0.08, 0.5, 0.08][phase];
      const k = lerp(high, low, clamp((t - 0.32) / 0.3));
      const bump = r && r < rows ? hash(seed * 7 + c * 5 + r * 11) - 0.5 : 0;
      // Steep at the top and flat at the foot; a spur goes down in steps.
      const down = lerp((1 - t) ** 1.78, (1 - t) ** 1.12, k) + bump * 0.07 * (k > 0.8 ? 1.3 : 0.8);
      const side = Math.cos(turn);
      const drop = (side < 0 ? crest[0] : crest[1]) * Math.abs(side) ** 1.3 * (1 - t) ** 1.5 + (r ? 0 : (1 - high) * 0.06 + hash(seed * 5 + c) * 0.05);
      const out = reach * (t + 0.19 * (1 - t)) * (1 + bump * 0.1);
      const bend = turn + (hash(seed * 13 + c * 3 + r * 2.7) - 0.5) * (0.6 / spurs) * (r > 1 ? 1 : 0.3);
      return [x0 + Math.cos(bend) * out, Math.max(0, y0 * (down - drop)), z0 + Math.sin(bend) * out * 0.86];
    });
  });
  return { grid, spurs: Array.from({ length: spurs + 1 }, (_, i) => i * 4), seed, grain: (wide * 3.2) / n, pines: { much: pines, upTo: y0 * 0.62, tall: [4.5, 9] } };
};

/** The mouth: how far to either side its walls hold the ground back, where they stand, and the ground beside them. */
const [WALL, BACK] = [12.32, -1.62];
const HELD: P3[] = [[0, 9.6, BACK], [0, 8.4, 0.6], [0, 5.2, 5], [0, 2, 9.8], [0, 0, 12.6]];
/** The slope the road goes into: a crest from end to end, `tops` its heights, with spurs that come down to the ground on both sides of the mouth. */
type Front = { tops: [x: number, y: number, z: number][]; seed: number };
const front = ({ tops, seed }: Front): Fold => {
  // Spurs and gullies by turns; the ground beside the mouth's walls is a gully.
  const side = [0, 3, 6.4, 9.6, 13, 16.4, 20, 23.6, 27.4, 31.6, 36, 40.6, 45.6, 51, 57, 63.4, 70];
  const xs = [...side.map((x) => -WALL - x).reverse(), -9, -5.6, -2.6, 0.6, 3.6, 6.4, 9.4, ...side.map((x) => WALL + x)];
  const [left, right] = [side.length - 1, side.length + 7];
  const crest = (x: number): P3 => { let i = 0; while (i < tops.length - 2 && tops[i + 1][0] < x) i++; const [a, b] = [tops[i], tops[i + 1]]; const t = clamp((x - a[0]) / (b[0] - a[0])); return [x, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  const from = (c: number) => (c <= left ? left - c : c >= right ? c - right : c - left);
  const grid = xs.map((x, c): P3[] => {
    const off = from(c);
    const k = [0, 0.4, 1, 0.4][off % 4];
    const top = crest(x);
    const h = top[1] * (1 - (1 - k) * 0.12) + (hash(seed + c) - 0.5) * 1.1;
    const high = [0, 0.3, 0.64].map((t, r): P3 => {
      const y = lerp(h, 10.2, lerp(t ** 0.72, t ** 1.35, k)) + (r ? (hash(seed * 3 + c * 5 + r) - 0.5) * 0.8 : 0);
      return [x + (r ? (hash(seed * 5 + c * 3 + r) - 0.5) * 1.1 : 0), h < 10.2 ? y : Math.max(y, 10), lerp(top[2], BACK, t)];
    });
    // Over the road it ends behind the wall.
    if (c > left && c < right) return [...high, [x, 9.55, BACK]];
    // Down to the ground: along the wall where it is held, on its own further out.
    const by = clamp(off / 3);
    const foot = lerp(12.6, -5, clamp((off - 1) / 15) ** 1.4) + (k - 0.5) * 3.6;
    const own = [0, 0.18, 0.42, 0.72, 1].map((t): P3 => [x + (t && t < 1 ? (hash(seed * 7 + c * 3 + t * 9) - 0.5) * 1.4 : 0), h * 0.66 * lerp((1 - t) ** 1.7, (1 - t) ** 1.02, k) + (t && t < 1 ? (hash(seed * 11 + c * 5 + t * 7) - 0.5) * 0.9 : 0), lerp(top[2], foot, 0.4 + t * 0.6)]);
    const over = high.map((p, r): P3 => { const t = [0, 0.13, 0.27][r]; return mix(p, [p[0], h * lerp(1 - t * 1.28, 1 - t * 0.95, k), lerp(top[2], foot, t * 1.12)], by); });
    return [...over, ...own.map((p, r) => { const q = mix([x, HELD[r][1], HELD[r][2]], p, by); return [q[0], Math.max(0, q[1]), q[2]] as P3; })];
  });
  const at = (c: number, r: number) => (r < 3 ? 'back' : c < left ? 'left' : c >= right ? 'right' : null);
  return { grid, spurs: xs.map((_, i) => i).filter((i) => from(i) % 4 === 2), seed, grain: 3.4, pines: { much: 0.56, upTo: 26, tall: [2.4, 5.2] }, zone: at };
};

/** All of it, for a mouth at the origin that looks along +z, in three pieces: what is behind the mouth's wall, and the ground on either side of it. */
export type Massif = { peaks: Peak[]; front: Front };
export const massif = ({ peaks, front: f }: Massif): Solid[] => {
  const slope = front(f);
  const [behind, left, right] = ['back', 'left', 'right'].map((z) => sheet(slope, z));
  const giants = [...peaks].sort((a, b) => b.at[2] - a.at[2]).map((p) => sheet(peak(p)));
  const beside = (g: Sheet, b: Brush) => draw(shoot(g, b, NONE, new Float64Array(STRIPS).fill(Infinity)), b, NONE);
  const room = (x0: number, x1: number, y1: number, z0: number, z1: number, more: Solid['more']) => brick(x0, x1, 0, y1, z0, z1, { ghost: true, more });
  return [
    ...room(-600, 600, 220, -600, BACK, (b) => {
      const { v, w, eye } = b;
      // Right before the wall there is only the wall.
      if (eye[2] < 3) return;
      const [p, q] = [-HALF_WALL, HALF_WALL].map((x) => v.turn(w.pt([x, TOP, 0])));
      if (p[2] >= v.near || q[2] >= v.near) return;
      const [[x0, y0], [x1, y1]] = [v.flat(p), v.flat(q)];
      const sill: Sill = (x) => (x < x0 || x > x1 ? Infinity : lerp(y0, y1, (x - x0) / (x1 - x0)));
      const cover = new Float64Array(STRIPS).fill(Infinity);
      for (const g of [left, right]) shoot(g, b, NONE, cover);
      // From the nearest back, to know what is hidden; and drawn the other way round.
      [behind, ...giants].map((g) => shoot(g, b, sill, cover)).reverse().forEach((g) => draw(g, b, sill));
    }),
    ...room(-120, -WALL + 0.02, 14, BACK + 0.01, 17, (b) => beside(left, b)), ...room(WALL - 0.02, 120, 14, BACK + 0.01, 17, (b) => beside(right, b)),
  ];
};

/** Peaks with nothing before them, for whoever comes by in the air: the nearest one hides what is behind it. */
export const range = (peaks: Peak[]): Solid[] => {
  const all = peaks.map((p) => ({ at: p.at, own: sheet(peak(p)) }));
  const ends = [0, 1, 2].map((i) => [Math.min(...peaks.map((p) => p.at[i] - (i === 1 ? p.at[1] : p.wide * 1.4))), Math.max(...peaks.map((p) => p.at[i] + (i === 1 ? 0 : p.wide * 1.4)))]);
  return brick(ends[0][0], ends[0][1], 0, ends[1][1], ends[2][0], ends[2][1], { ghost: true, more: (b) => {
    const cover = new Float64Array(STRIPS).fill(Infinity);
    const off = ({ at }: { at: P3 }) => Math.hypot(at[0] - b.eye[0], at[2] - b.eye[2]);
    [...all].sort((p, q) => off(p) - off(q)).map((g) => shoot(g.own, b, NONE, cover)).reverse().forEach((g) => draw(g, b, NONE));
  } });
};
