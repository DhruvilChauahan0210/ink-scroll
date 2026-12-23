/**
 * The journey's camera and pen: three dimensions in, SVG paths out.
 *
 * World units are metres: x forward along the road, y up, z to the right.
 * A shot looks at a point from a distance: `yaw` 0 is from the car's right-hand
 * side, 90° from behind it, -90° from in front; `pitch` lifts the camera until
 * at 90° it looks straight down. `scale` is pixels to the metre at that point,
 * so a move of `dist` alone changes the perspective and not the size.
 */

export type P2 = [x: number, y: number];
export type P3 = [x: number, y: number, z: number];

export type Shot = {
  at: P3;
  yaw: number;
  pitch: number;
  roll: number;
  dist: number;
  scale: number;
  /** Where on the screen the point looked at is. */
  cx: number;
  cy: number;
};

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const soft = (t: number) => t * t * (3 - 2 * t);
export const DEG = Math.PI / 180;

export type View = {
  shot: Shot;
  /** The camera's own place. */
  eye: P3;
  /** Into the camera's axes: x right, y up, z towards it, in metres. */
  turn: (p: P3) => P3;
  /** From there onto the screen, with the scale there. */
  flat: (p: P3) => [x: number, y: number, k: number];
  /** Metres towards the camera past which nothing is drawn. */
  near: number;
};

export function view(shot: Shot): View {
  const [cy, sy] = [Math.cos(shot.yaw * DEG), Math.sin(shot.yaw * DEG)];
  const [cp, sp] = [Math.cos(shot.pitch * DEG), Math.sin(shot.pitch * DEG)];
  const [cr, sr] = [Math.cos(shot.roll * DEG), Math.sin(shot.roll * DEG)];
  const [ax, ay, az] = shot.at;
  const D = shot.dist;
  const turn = ([x, y, z]: P3): P3 => {
    const [dx, dy, dz] = [x - ax, y - ay, z - az];
    const rx = dx * cy + dz * sy;
    const rz = -dx * sy + dz * cy;
    const ry = dy * cp - rz * sp;
    const tz = dy * sp + rz * cp;
    return [rx * cr - ry * sr, rx * sr + ry * cr, tz];
  };
  // The way to the camera, back in the world.
  const toward: P3 = [-sy * cp, sp, cy * cp];
  return {
    shot,
    eye: [ax + toward[0] * D, ay + toward[1] * D, az + toward[2] * D],
    turn,
    flat: ([x, y, z]) => {
      const k = (D / (D - z)) * shot.scale;
      return [shot.cx + x * k, shot.cy - y * k, k];
    },
    near: D - Math.min(0.35, D * 0.2),
  };
}

/** Tenths of a pixel, spelled once each: writing numbers out is most of what a frame costs. */
const SPELT: string[] = new Array(100000);
export const spell = (n: number) => {
  const i = Math.round(n * 10) + 40000;
  return i >= 0 && i < 100000 ? (SPELT[i] ??= ((i - 40000) / 10).toString()) : ((i - 40000) / 10).toString();
};
const between = (a: P3, b: P3, z: number): P3 => {
  const t = (z - a[2]) / (b[2] - a[2]);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), z];
};

const f = spell;
/** A line through points in the world, cut where it passes behind the camera. */
export function trace(v: View, pts: P3[], close = false): string {
  let d = '';
  let last: P3 | null = null;
  let down = false;
  const n = pts.length + (close ? 1 : 0);
  let [px, py] = [1e9, 1e9];
  /** A point too near the last one to be told from it is left out, unless a line ends there. */
  const put = (p: P3, cmd: 'M' | 'L', end = true) => {
    const [x, y] = v.flat(p);
    if (!end && cmd === 'L' && Math.abs(x - px) + Math.abs(y - py) < NEAR) return;
    [px, py] = [x, y];
    d += `${cmd}${f(x)} ${f(y)}`;
  };
  for (let i = 0; i < n; i++) {
    const p = v.turn(pts[i % pts.length]);
    const seen = p[2] <= v.near;
    if (last) {
      const was = last[2] <= v.near;
      if (seen && !was) { put(between(last, p, v.near), 'M'); down = true; }
      if (!seen && was && down) put(between(last, p, v.near), 'L');
    }
    if (seen) { put(p, down ? 'L' : 'M', i === n - 1); down = true; } else down = false;
    last = p;
  }
  return d;
}

/** The corners of a face on the screen, cut the same way. */
export function clipped(v: View, pts: P3[]): P2[] {
  const t = pts.map(v.turn);
  const out: P3[] = [];
  t.forEach((p, i) => {
    const q = t[(i + 1) % t.length];
    if (p[2] <= v.near) out.push(p);
    if (p[2] <= v.near !== q[2] <= v.near) out.push(between(p, q, v.near));
  });
  return out.length < 3 ? [] : out.map((p) => { const q = v.flat(p); return [q[0], q[1]]; });
}
/** A face, closed. */
export function face(v: View, pts: P3[]): string {
  const out = clipped(v, pts);
  return poly(out.length > 4 ? thin(out) : out);
}
/** Two points closer than this, in pixels, are one. */
const NEAR = 1.3;
const thin = (pts: P2[]): P2[] => {
  let [px, py] = [1e9, 1e9];
  const out = pts.filter(([x, y]) => { if (Math.abs(x - px) + Math.abs(y - py) < NEAR) return false; [px, py] = [x, y]; return true; });
  return out.length < 3 ? pts : out;
};

/** The outline round a cloud of points on the screen: what a convex body covers. */
export function hull(pts: P2[]): P2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turnOf = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: P2[]) => {
    const h: P2[] = [];
    for (const q of list) {
      while (h.length > 1 && turnOf(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half([...p].reverse())];
}
export const poly = (pts: P2[]) => (pts.length < 3 ? '' : `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`);

/** The flat tones a solid is made of: lit from above, darker round the side. */
export type Tone = 'top' | 'side' | 'end';
/** Every kind of line and fill the journey is drawn with; `journey.css` gives each its ink. */
export type Ink = Tone | 'glass' | 'lit' | /** A tone with its own outline, and other lines on it: any of them in pieces of two points, so that nothing of theirs is filled. */ 'top-line' | 'side-line' | 'end-line' | 'glass-line' | 'lit-line' | 'dark' | 'shade' | 'earth' | 'ground' | 'field' | 'ridge-0' | 'ridge-1' | 'ridge-2' | 'leaf' | 'leaf-lit' | 'leaf-in' | 'leaf-far' | 'rock' | 'cliff' | 'hole' | 'page' | 'line' | 'detail' | 'thin' | 'red' | 'red-fill' | 'glow' | 'beam' | 'trail' | 'star' | 'star-big' | 'heavy' | /** The star that falls: see `star.ts`. */ 'star-dim' | 'star-lit' | 'star-shade' | 'star-tail' | 'star-glow' | 'star-cut' | 'star-swell' | 'star-rim';
export type Letter = 'word' | 'word-red' | 'note' | 'mono' | 'tag' | 'tag-red';
/** What of a word is at the place it is set: where it starts, its middle, or where it ends. */
export type Anchor = 'start' | 'middle' | 'end';

type Slot = {
  path?: SVGPathElement;
  word?: SVGTextElement;
  on: 'path' | 'word';
  d: string; ink: string; o: string; text: string; letter: string; at: string; to: string;
};
const NS = 'http://www.w3.org/2000/svg';

export type Lite = 0 | 1 | 2;
/** What a frame is drawn with. */
export interface Pen {
  /** How much a slow machine is let off: 0 nothing, 1 what is hard to see, 2 the finest lines too. */
  lite: Lite;
  /** The sheet, in pixels: nothing is worth working out past its edges. */
  w?: number;
  h?: number;
  /** `over` is the part of the screen it takes up, where that is known: x0, y0, x1, y1. */
  path(d: string, ink: Ink, opacity?: number, over?: number[]): void;
  /** Lettering lying on a plane: `m` takes text units to the screen. */
  word(text: string, m: [number, number, number, number, number, number], letter: Letter, opacity?: number, anchor?: Anchor): void;
}

/** Lines alone may run over one another in one path; filled shapes may not. */
const LINES = new Set<Ink>(['line', 'detail', 'thin', 'leaf-in', 'red', 'glow', 'trail', 'heavy', 'star', 'star-big', 'star-cut', 'star-swell', 'star-rim']);
const LONERS = new Set<Ink>(['hole', 'page', 'beam']);
/** How much of the screen a path takes up: x0, y0, x1, y1. */
const box = [0, 0, 0, 0];
/** Pairs to a step of each command, by its letter in lower case. */
const PAIRS: Record<number, number> = { 109: 1, 108: 1, 99: 3, 113: 2, 115: 2, 116: 1 };
function measure(d: string) {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  /** Where the pen is, and the pair being read. */
  let [bx, by, x, cmd, near, n, pairs] = [0, 0, 0, 109, false as boolean, 0, 1];
  const put = (px: number, py: number) => { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; };
  let [rx, ry] = [0, 0];
  for (let i = 0; i < d.length; ) {
    let c = d.charCodeAt(i);
    if (c === 32 || c === 44) { i++; continue; }
    if (c > 64) { near = c > 96; cmd = near ? c : c + 32; n = 0; pairs = PAIRS[cmd] ?? 0; i++; continue; }
    let sign = 1;
    if (c === 45) { sign = -1; c = d.charCodeAt(++i); }
    let u = 0;
    while (c > 47 && c < 58) { u = u * 10 + c - 48; c = d.charCodeAt(++i); }
    if (c === 46) { let t = 0.1; c = d.charCodeAt(++i); while (c > 47 && c < 58) { u += (c - 48) * t; t /= 10; c = d.charCodeAt(++i); } }
    u *= sign;
    if (pairs) {
      if (n % 2 === 0) x = near ? bx + u : u;
      else {
        const y = near ? by + u : u;
        put(x, y);
        // The last pair of a step is where the next one starts.
        if (n === pairs * 2 - 1) { bx = x; by = y; n = -1; }
      }
      n++;
    } else if (cmd === 104) { bx = near ? bx + u : u; put(bx, by); }
    else if (cmd === 118) { by = near ? by + u : u; put(bx, by); }
    else if (cmd === 97) {
      if (n === 0) rx = u; else if (n === 1) ry = u; else if (n === 5) x = near ? bx + u : u;
      else if (n === 6) {
        const y = near ? by + u : u;
        put(Math.min(x, bx) - rx, Math.min(y, by) - ry);
        put(Math.max(x, bx) + rx, Math.max(y, by) + ry);
        bx = x; by = y; n = -1;
      }
      n++;
    }
  }
  box[0] = x0; box[1] = y0; box[2] = x1; box[3] = y1;
}

/** A thing's own metres straight to the camera's: both moves in one, three rows of four. */
export type Lens = { v: View; pt: (p: P3) => P3; m: number[] };
export const lens = (v: View, pt: (p: P3) => P3): Lens => {
  const o = v.turn(pt([0, 0, 0]));
  const [x, y, z] = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as P3[]).map((e) => v.turn(pt(e)));
  return { v, pt, m: [0, 1, 2].flatMap((i) => [x[i] - o[i], y[i] - o[i], z[i] - o[i], o[i]]) };
};
/** The part of the screen `ruled` has been over since this was last cleared, so that the pen need not work it out. */
export const reach = [0, 0, 0, 0];
export const unreach = () => { reach[0] = reach[1] = 1e9; reach[2] = reach[3] = -1e9; };
const stretch = (x: number, y: number) => { if (x < reach[0]) reach[0] = x; if (y < reach[1]) reach[1] = y; if (x > reach[2]) reach[2] = x; if (y > reach[3]) reach[3] = y; };
/** Where the last line stopped: one that starts there goes on without lifting the pen. */
export type Tip = { x: number; y: number };
/** What `trace` and `face` do, for a thing's own points and in one go: most of a frame is spent here. */
export function ruled({ v, pt, m }: Lens, pts: P3[], fill: boolean, tip?: Tip): string {
  const { shot: { dist, scale, cx, cy }, near } = v;
  const f = dist * scale;
  const n = pts.length;
  const loose = !fill || n > 4;
  let [d, kept, px, py] = ['', 0, 1e9, 1e9];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const z = m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11];
    if (z > near) {
      // Partly behind the camera: the long way round.
      const s = (fill ? face : trace)(v, pts.map(pt));
      if (tip) tip.x = 1e9;
      if (s) { measure(s); stretch(box[0], box[1]); stretch(box[2], box[3]); }
      return s;
    }
    const k = f / (dist - z);
    const x = cx + (m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3]) * k;
    const y = cy - (m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7]) * k;
    if (loose && kept && (fill || i < n - 1) && Math.abs(x - px) + Math.abs(y - py) < NEAR) continue;
    px = x;
    py = y;
    kept++;
    stretch(x, y);
    if (kept === 1 && tip && Math.abs(tip.x - x) + Math.abs(tip.y - y) < 0.05) continue;
    d += (kept > 1 ? 'L' : 'M') + spell(x) + ' ' + spell(y);
  }
  if (tip) { tip.x = px; tip.y = py; }
  return fill ? (kept > 2 ? d + 'Z' : '') : d;
}

/** How far past the screen anything may reach, in pixels. */
const MARGIN = 600;
/**
 * A path of straight lines, cut off a little way past the sheet: what passes
 * close by the camera comes out hundreds of thousands of pixels long.
 */
function crop(d: string, w: number, h: number): string {
  if (/[^MLZ\d\s.,e+-]/.test(d)) return d;
  const [x0, y0, x1, y1] = [-MARGIN, -MARGIN, w + MARGIN, h + MARGIN];
  let out = '';
  for (const piece of d.split('M')) {
    if (!piece) continue;
    const shut = piece.includes('Z');
    const n = (piece.match(/-?[\d.]+(?:e[+-]?\d+)?/g) ?? []).map(Number);
    let pts: P2[] = [];
    let far = false;
    for (let i = 0; i + 1 < n.length; i += 2) { pts.push([n[i], n[i + 1]]); far ||= n[i] < x0 || n[i] > x1 || n[i + 1] < y0 || n[i + 1] > y1; }
    if (!far) { out += `M${piece}`; continue; }
    if (shut) {
      // A face: one side of the sheet after another.
      for (const [axis, at, side] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]] as const) {
        const kept: P2[] = [];
        pts.forEach((p, i) => {
          const q = pts[(i + 1) % pts.length];
          const [a, b] = [(p[axis] - at) * side, (q[axis] - at) * side];
          if (a >= 0) kept.push(p);
          if (a >= 0 !== b >= 0) { const t = a / (a - b); const c: P2 = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; c[axis] = at; kept.push(c); }
        });
        pts = kept;
      }
      out += poly(pts);
      continue;
    }
    // A line: the part of every stretch of it that is on the sheet.
    let down = false;
    for (let i = 1; i < pts.length; i++) {
      const [p, q] = [pts[i - 1], pts[i]];
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      let [a, b] = [0, 1];
      for (const [run, room] of [[-dx, p[0] - x0], [dx, x1 - p[0]], [-dy, p[1] - y0], [dy, y1 - p[1]]]) {
        if (!run) { if (room < 0) a = 2; } else if (run < 0) a = Math.max(a, room / run); else b = Math.min(b, room / run);
      }
      if (a > b) { down = false; continue; }
      if (!down || a > 0) out += `M${spell(p[0] + dx * a)} ${spell(p[1] + dy * a)}`;
      out += `L${spell(p[0] + dx * b)} ${spell(p[1] + dy * b)}`;
      down = b === 1;
    }
  }
  return out;
}

/** One element's worth: shapes in one ink with nothing between them that they touch. `at` holds each one's box. */
export type Lot = { d: string; ink: Ink; o: number; at: number[]; x0: number; y0: number; x1: number; y1: number; word?: { text: string; to: Anchor; m: string; letter: Letter } };
const meets = (l: Lot, x0: number, y0: number, x1: number, y1: number) => {
  if (l.x0 > x1 || l.x1 < x0 || l.y0 > y1 || l.y1 < y0) return false;
  const a = l.at;
  for (let i = 0; i < a.length; i += 4) if (a[i] <= x1 && a[i + 2] >= x0 && a[i + 1] <= y1 && a[i + 3] >= y0) return true;
  return false;
};
/** How far back a shape looks for others to join. */
const REACH = 90;
/**
 * Pixels of empty screen that joining two filled shapes may take in. A browser
 * paints a filled path by way of a mask as large as the box round all of it, so
 * two small shapes at either end of the street cost more as one than as two.
 */
const SPARE = 12e3;

/**
 * Draws a frame in order, back to front, on a pool of elements it keeps between
 * frames: only what changed is written. A shape joins an earlier one of its ink
 * when nothing drawn since is in its way, which makes hundreds of elements out
 * of thousands; what is off the screen is not drawn at all. Lettering takes its
 * turn with the rest, so a sign goes behind whatever passes in front of it.
 */
export class Inker implements Pen {
  private slots: Slot[] = [];
  private lots: Lot[] = [];
  private root: SVGElement;
  constructor(root: SVGElement) { this.root = root; }
  lite: Lite = 0;
  /** The sheet. */
  w = 1e5;
  h = 1e5;
  begin() { this.lots = []; }

  path(d: string, ink: Ink, opacity = 1, over?: number[]) {
    if (!d || opacity <= 0.004 || (this.lite > 1 && ink === 'thin')) return;
    const o = opacity >= 0.996 ? 1 : Math.round(opacity * 50) / 50;
    if (!over) measure(d);
    const at = over ?? box;
    const [x0, y0, x1, y1] = [at[0] - 1, at[1] - 1, at[2] + 1, at[3] + 1];
    if (x0 > this.w || y0 > this.h || x1 < 0 || y1 < 0 || (x1 - x0 < 2.6 && y1 - y0 < 2.6)) return;
    if (x0 < -MARGIN * 3 || y0 < -MARGIN * 3 || x1 > this.w + MARGIN * 3 || y1 > this.h + MARGIN * 3) { d = crop(d, this.w, this.h); if (!d) return; }
    const { lots } = this;
    if (!LONERS.has(ink)) {
      const lines = LINES.has(ink);
      for (let i = lots.length - 1, stop = Math.max(0, i - REACH); i >= stop; i--) {
        const l = lots[i];
        const same = l.ink === ink && l.o === o && !l.word;
        if (same && lines) { this.join(l, d, x0, y0, x1, y1); return; }
        if (meets(l, x0, y0, x1, y1)) break;
        if (same && this.room(Math.min(l.x0, x0), Math.min(l.y0, y0), Math.max(l.x1, x1), Math.max(l.y1, y1)) < this.room(l.x0, l.y0, l.x1, l.y1) + this.room(x0, y0, x1, y1) + SPARE) { this.join(l, d, x0, y0, x1, y1); return; }
      }
    }
    lots.push({ d, ink, o, at: [x0, y0, x1, y1], x0, y0, x1, y1 });
  }
  /** How much of the sheet a box takes. */
  private room(x0: number, y0: number, x1: number, y1: number) { return Math.max(0, Math.min(this.w, x1) - Math.max(0, x0)) * Math.max(0, Math.min(this.h, y1) - Math.max(0, y0)); }
  private join(l: Lot, d: string, x0: number, y0: number, x1: number, y1: number) {
    l.d += d;
    l.at.push(x0, y0, x1, y1);
    if (x0 < l.x0) l.x0 = x0;
    if (y0 < l.y0) l.y0 = y0;
    if (x1 > l.x1) l.x1 = x1;
    if (y1 > l.y1) l.y1 = y1;
  }

  word(text: string, m: [number, number, number, number, number, number], letter: Letter, opacity = 1, anchor: Anchor = 'middle') {
    if (opacity <= 0.01) return;
    // Its box, from the size of a wide letter.
    const wide = text.length * 66 + 30;
    const [l, r] = { start: [-30, wide], middle: [-wide / 2, wide / 2], end: [-wide, 30] }[anchor];
    const [xs, ys] = [[l, r, l, r].map((u, i) => m[0] * u + m[2] * (i < 2 ? -110 : 40) + m[4]), [l, r, l, r].map((u, i) => m[1] * u + m[3] * (i < 2 ? -110 : 40) + m[5])];
    const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    if (x0 > this.w || y0 > this.h || x1 < 0 || y1 < 0 || y1 - y0 < 2) return;
    this.lots.push({ d: '', ink: 'line', o: opacity >= 0.996 ? 1 : opacity, at: [x0, y0, x1, y1], x0, y0, x1, y1, word: { text, to: anchor, m: `matrix(${m.map((n) => n.toFixed(4)).join(' ')})`, letter } });
  }

  private slot(i: number, on: 'path' | 'word'): Slot {
    let s = this.slots[i];
    if (!s) {
      s = { on, d: '', ink: '', o: '', text: '', letter: '', at: '', to: '' };
      s[on] = document.createElementNS(NS, on === 'path' ? 'path' : 'text') as SVGPathElement & SVGTextElement;
      this.root.appendChild(s[on]!);
      this.slots.push(s);
    } else if (s.on !== on) {
      const was = s[s.on]!;
      s[on] ??= document.createElementNS(NS, on === 'path' ? 'path' : 'text') as SVGPathElement & SVGTextElement;
      was.replaceWith(s[on]!);
      s.on = on;
      s.o = 'new';
    }
    return s;
  }
  /** The frame, for somebody else to put on the page. */
  take() { const { lots } = this; this.lots = []; return lots; }
  /** Puts the frame on the page. */
  end() {
    const { lots, slots } = this;
    lots.forEach((l, i) => {
      const s = this.slot(i, l.word ? 'word' : 'path');
      const el = s[s.on]!;
      if (l.word) {
        const { text, to, m, letter } = l.word;
        if (s.text !== text) el.textContent = s.text = text;
        if (s.letter !== letter) el.setAttribute('class', `jn-${(s.letter = letter)}`);
        if (s.to !== to) el.setAttribute('text-anchor', (s.to = to));
        if (s.at !== m) el.setAttribute('transform', (s.at = m));
      } else {
        if (s.d !== l.d) el.setAttribute('d', (s.d = l.d));
        if (s.ink !== l.ink) el.setAttribute('class', `jn-${(s.ink = l.ink)}`);
      }
      const o = l.o === 1 ? '' : l.o.toFixed(2);
      if (s.o !== o) el.style.opacity = s.o = o;
    });
    // What is left over is emptied, and the far end of a long pool let go.
    for (let i = slots.length - 1; i >= lots.length; i--) {
      const s = slots[i];
      if (i > lots.length + 160) { s[s.on]!.remove(); slots.pop(); continue; }
      if (s.d && s.path) s.path.setAttribute('d', (s.d = ''));
      if (s.text && s.word) s.word.textContent = s.text = '';
    }
    this.lots = [];
  }
}

/** Text on a plane through `o`, `right` and `up` one metre along it: its matrix, letters `size` metres high. */
export function plane(v: View, o: P3, right: P3, up: P3, size: number): [number, number, number, number, number, number] | null {
  const pts = [o, [o[0] + right[0], o[1] + right[1], o[2] + right[2]] as P3, [o[0] + up[0], o[1] + up[1], o[2] + up[2]] as P3].map(v.turn);
  if (pts.some((p) => p[2] > v.near)) return null;
  // Letters are drawn flat: seen from close up at a slant they cannot be right, so they are not there.
  if ((Math.abs(pts[1][2] - pts[0][2]) * size * 6) / (v.near - pts[0][2] + 0.01) > 0.9) return null;
  const [a, b, c] = pts.map(v.flat);
  const s = size / 100;
  return [(b[0] - a[0]) * s, (b[1] - a[1]) * s, -(c[0] - a[0]) * s, -(c[1] - a[1]) * s, a[0], a[1]];
}

/**
 * How much there is of a word that reaches `half` metres to either side of `o`.
 * Letters are drawn flat: close to the camera and at a slant to it, one end
 * would be many times the size of the other and the whole word a black streak
 * across the screen, for the one frame it goes by in. So it is gone before that.
 */
export function legible(v: View, o: P3, right: P3, half: number): number {
  const [a, b] = [v.turn(o), v.turn([o[0] + right[0], o[1] + right[1], o[2] + right[2]])];
  const off = v.near - a[2];
  return off <= 0 ? 0 : Math.round((1 - part((Math.abs(b[2] - a[2]) * half) / off, 0.3, 0.5)) * 6) / 6;
}

/** A pen that can be handed from one sheet to another in the middle of a frame. */
export class Relay implements Pen {
  now: Pen;
  constructor(first: Pen) { this.now = first; }
  get lite() { return this.now.lite; }
  get w() { return this.now.w; }
  get h() { return this.now.h; }
  path(...a: Parameters<Pen['path']>) { this.now.path(...a); }
  word(...a: Parameters<Pen['word']>) { this.now.word(...a); }
}

/** A flat place in the world: its middle, which way it reads, and its size. */
export type Surface = { at: P3; right: P3; up: P3; wide: number; high: number };
/** The corners of one, clockwise from the top left. */
export const corners = ({ at, right, up, wide, high }: Surface): P3[] =>
  ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([a, b]) => [0, 1, 2].map((i) => at[i] + (right[i] * a * wide + up[i] * b * high) / 2) as P3);

/**
 * The CSS transform that lays a `w` by `h` box, from its top left corner, on
 * four points of the screen: a page's section, on a board in perspective.
 */
export function laid(w: number, h: number, q: P2[]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const [dx1, dx2, dx3] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3];
  const [dy1, dy2, dy3] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3];
  const det = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const [g, k] = [(dx3 * dy2 - dx2 * dy3) / det, (dx1 * dy3 - dx3 * dy1) / det];
  const [a, b, d, e] = [x1 - x0 + g * x1, x3 - x0 + k * x3, y1 - y0 + g * y1, y3 - y0 + k * y3];
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => n.toPrecision(9)).join(',')})`;
}
