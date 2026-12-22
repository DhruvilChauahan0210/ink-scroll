/**
 * Eight rings in the air, one for each thing the library does, and each does
 * it: the first draws itself as you come up to it, the last snaps shut before
 * you are through. Metres; the middle of a ring is at nought, and you come to
 * it from +z.
 */

import { flat, ink, lump, strung } from '../aloft';
import { hash } from '../built';
import { say } from '../posters';
import { type Brush, type Model, model, steps } from '../solid';
import { clamp, DEG, lerp, part, soft, type P2, type P3 } from '../stage';

/** How far you have come to the one that is being drawn: 0 when it first can be read, 1 as you go through. */
export const ring = { p: 0, near: 1, t: 0 };
export const R = 11;

const on = (r: number, a: number, z = 0): P3 => [r * Math.sin(a * DEG), r * Math.cos(a * DEG), z];
const arc = (r: number, a: number, b: number, z = 0): P3[] => steps(a, b, Math.max(2, Math.ceil(Math.abs(b - a) / 6))).map((q) => on(r, q, z));
const lines = (b: Brush, how: Parameters<typeof ink>[1], runs: P3[][], share = 1) => { ink(b, how, () => strung(b, runs), share * ring.near); };
const solid = (b: Brush, how: Parameters<typeof ink>[1], shapes: P3[][], share = 1) => { ink(b, how, () => shapes.map((s) => flat(b, s)).join(''), share * ring.near); };
/** What all of them are made of, where a ring does not say otherwise: two lines, close together. */
const hoop = (b: Brush, r = R, z = 0) => { lines(b, 'line', [arc(r, 0, 360, z)]); lines(b, 'thin', [arc(r - 0.55, 0, 360, z)]); };

const DO: Record<string, { line: string; draw: (b: Brush, p: number) => void }> = {
  scrollDraw: { line: 'The line draws itself', draw: (b, p) => {
    lines(b, 'thin', [arc(R, 0, 360)]);
    lines(b, 'heavy', [arc(R, 0, 360 * soft(p))]);
    const [x, y] = on(R, 360 * soft(p));
    if (p > 0.01 && p < 0.99) solid(b, 'lit', [[[x, y, 0.05], [x + 0.9, y + 2.4, 0.05], [x + 1.9, y + 1.9, 0.05]]]);
  } },
  scrollAnimate: { line: 'Any property, scrubbed', draw: (b, p) => {
    const e = soft(p);
    // From a small square, by way of a turn, to the ring.
    const shape = (q: number, r: number, turn: number) => steps(0, 360, 60).map((a) => { const m = ((a % 90) + 90) % 90 - 45; return on(r * lerp(0.72 / Math.cos(m * DEG), 1, q), a + turn); });
    [0, 0.25, 0.5, 0.75].filter((q) => q < e).forEach((q) => lines(b, 'thin', [shape(q, lerp(4.4, R, q), 180 * q)], 0.8));
    lines(b, 'heavy', [shape(e, lerp(4.4, R, e), 180 * e)]);
  } },
  scrollText: { line: 'Letter by letter', draw: (b, p) => {
    lines(b, 'thin', [arc(R - 1.5, 0, 360), arc(R + 1.2, 0, 360)]);
    const text = 'ONE LETTER AFTER ANOTHER ALL THE WAY ROUND';
    const n = p * 1.12 * text.length;
    for (let i = 0; i < text.length && i < n; i++) {
      if (text[i] === ' ') continue;
      const a = ((i + 0.5) / text.length) * 360;
      say(b, text[i], on(R - 0.75, a), 1.95, n - i < 1.6 ? 'word-red' : 'word', { right: [Math.cos(a * DEG), -Math.sin(a * DEG), 0], up: [Math.sin(a * DEG), Math.cos(a * DEG), 0], dim: clamp(n - i) * ring.near });
    }
  } },
  scrollPin: { line: 'Held while the rest goes by', draw: (b, p) => {
    // The page goes up behind it, and it stays.
    const rows: P3[][] = [];
    for (let i = 0; i < 13; i++) { const y = ((i * 2 + p * 30) % 26) - 13; const x = Math.sqrt(Math.max(0, 118 - y * y)); if (x > 2) rows.push([[-x * 0.92, y, -0.4], [x * (0.2 + 0.6 * hash(i)), y, -0.4]]); }
    lines(b, 'thin', rows);
    hoop(b);
    const d = lerp(5, 0.2, soft(part(p, 0, 0.3)));
    solid(b, 'red-fill', [45, 135, 225, 315].map((a) => { const [q, o, e] = [on(R + d, a), on(R + d + 3, a - 7), on(R + d + 3, a + 7)]; return [q, o, e]; }));
  } },
  scrollParallax: { line: 'Each at its own pace', draw: (b, p) => {
    // Three of them, a long way apart, that are one when you look through them.
    const off = 1 - soft(p);
    ([[-26, 9, 'thin'], [-12, 5, 'detail'], [0, 0, 'line']] as const).forEach(([z, d, how], i) => lines(b, how, [arc(R - (2 - i) * 1.1, 0, 360, z).map(([x, y, q]): P3 => [x + d * off, y - d * 0.4 * off, q])]));
    lines(b, 'red', [arc(R + 0.7, 0, 360)], 1);
  } },
  scrollVideo: { line: 'Frames, tied to the scroll', draw: (b, p) => {
    hoop(b, R + 0.6);
    lines(b, 'line', [arc(R - 2.3, 0, 360)]);
    const turn = p * 150;
    solid(b, 'lit', steps(0, 360, 26).slice(1).map((a) => { const q = a + turn; return [on(R - 0.35, q - 2.6), on(R - 0.35, q + 2.6), on(R - 1.6, q + 2.9), on(R - 1.6, q - 2.9)]; }), 0.9);
    lines(b, 'heavy', [arc(R + 1.5, 0, 360 * p)]);
    if (p < 0.72) lines(b, 'line', [[[-1.7, 2.3, 0], [2.4, 0, 0], [-1.7, -2.3, 0], [-1.7, 2.3, 0]]], 1 - part(p, 0.5, 0.72));
  } },
  scrollCounter: { line: 'Counts as you come', draw: (b, p) => {
    hoop(b);
    const n = Math.round(p * 100);
    const at = (i: number) => (i / 50) * 360;
    lines(b, 'thin', Array.from({ length: 50 }, (_, i): P3[] => [on(R - 1, at(i)), on(R - 2.1, at(i))]));
    lines(b, 'heavy', Array.from({ length: Math.round(p * 50) }, (_, i): P3[] => [on(R - 1, at(i)), on(R - 2.1, at(i))]));
    say(b, String(n), [0, -2.2, 0], 6.4, 'word', { dim: ring.near * (1 - part(p, 0.86, 1)) });
  } },
  scrollSnap: { line: 'Clicks into place', draw: (b, p) => {
    // Two halves: closer, a stop, and shut.
    const d = 5.6 * (1 - 0.5 * soft(part(p, 0.12, 0.3)) - 0.5 * soft(part(p, 0.55, 0.7)));
    for (const q of [-1, 1]) {
      const half = (r: number): P3[] => arc(r, q > 0 ? 2 : 182, q > 0 ? 178 : 358).map(([x, y, z]): P3 => [x + q * d, y, z]);
      lines(b, 'line', [half(R)]);
      lines(b, 'thin', [half(R - 0.55)]);
      lines(b, 'red', ([[R, 1], [R, -1]] as P2[]).map(([r, m]): P3[] => [[q * (d + 0.4), m * (r - 1.4), 0], [q * (d + 0.4), m * (r + 1.4), 0]]));
    }
  } },
};
const RINGS = new Map<string, Model>();
/** The one for a name; a name it does not know is drawn like the first. */
export const ringFor = (name: string): Model => {
  let m = RINGS.get(name);
  if (!m) {
    const it = DO[name] ?? DO.scrollDraw;
    RINGS.set(name, m = model(() => [lump(-R - 6, R + 6, -R - 6, R + 6, -0.5, 0.5, (b) => {
      it.draw(b, ring.p);
      const size = 2.9;
      const wide = Math.max(name.length * size * 0.54, it.line.length * 0.72);
      const y = R + 2.6;
      // Its name on a plate over it.
      solid(b, 'glass', [[[-wide / 2 - 1, y - 1, 0], [wide / 2 + 1, y - 1, 0], [wide / 2 + 1, y + 4.6, 0], [-wide / 2 - 1, y + 4.6, 0]]], 0.94);
      lines(b, 'detail', [[[-wide / 2 - 1, y - 1, 0], [wide / 2 + 1, y - 1, 0], [wide / 2 + 1, y + 4.6, 0], [-wide / 2 - 1, y + 4.6, 0], [-wide / 2 - 1, y - 1, 0]], [[-3, R, 0], [-3, y - 1, 0]], [[3, R, 0], [3, y - 1, 0]]]);
      say(b, name, [0, y + 1.75, 0], size, 'word', { dim: ring.near });
      say(b, it.line, [0, y - 0.05, 0], 1.15, 'note', { dim: ring.near });
    })], 34, 34));
  }
  return m;
};
