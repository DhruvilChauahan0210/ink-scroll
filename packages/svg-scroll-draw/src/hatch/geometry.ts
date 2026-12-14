/**
 * The geometry under `svg-scroll-draw/hatch`, pure: no DOM globals, so it runs
 * on a server and in the unit tests exactly as in a browser.
 *
 *   outline   path data, or a shape element read through its attributes
 *   rings     the outline flattened to polygons (curves cut at a tolerance)
 *   strokes   parallel lines clipped to the rings, even-odd, or rings offset inward
 *
 * Not imported from ../morph: its parser keeps every curve as cubics, and
 * sharing a file split the chunks the other entries load.
 */

export type Pt = [number, number];

export type HatchMode = 'hatch' | 'cross' | 'contour';

export interface HatchGeometryOptions {
  /** `'hatch'` parallel lines, `'cross'` a second set across them, `'contour'` the outline offset inward again and again. Default `'hatch'`. */
  mode?: HatchMode;
  /** Direction of the lines in degrees: 0 runs across, 90 up the page, 45 rising to the right. Default 45. */
  angle?: number;
  /** Distance between lines, in the shape's own units. Default 6. */
  spacing?: number;
  /** 0–1: how far spacing, line ends and contour rings wander, from `seed`. Default 0.25. */
  jitter?: number;
  /** The same seed always makes the same drawing. Default 1. */
  seed?: number;
  /** How far strokes stop short of the outline. Default 1. */
  inset?: number;
  /** Most strokes made. Past it spacing widens (with a warning) until they fit. Default 2000. */
  maxStrokes?: number;
  /** How closely curves are followed, as the largest gap between a curve and its flat pieces. Default 0.2. */
  tolerance?: number;
}

export interface HatchStroke {
  /** Path data: `M x y L x y` for a line, a closed polygon for a contour ring. */
  d: string;
  /** The pen's travel along it. */
  length: number;
}

// ── Reading the outline ───────────────────────────────────────────────────────

type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

const times = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

/** A `transform` attribute as a matrix. */
function transformOf(text: string | null): Matrix {
  let m = IDENTITY;
  const re = /(\w+)\s*\(([^)]*)\)/g;
  let found: RegExpExecArray | null;
  while ((found = re.exec(text ?? ''))) {
    const a = found[2].split(/[\s,]+/).filter(Boolean).map(Number);
    const rad = ((a[0] || 0) * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const x = a[1] || 0;
    const y = a[2] || 0;
    let t: Matrix | undefined;
    switch (found[1]) {
      case 'translate': t = [1, 0, 0, 1, a[0] || 0, a[1] || 0]; break;
      case 'scale': t = [a[0], 0, 0, a.length > 1 ? a[1] : a[0], 0, 0]; break;
      case 'rotate': t = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; break;
      case 'matrix': if (a.length === 6) t = a as Matrix; break;
      case 'skewX': t = [1, 0, Math.tan(rad), 1, 0, 0]; break;
      case 'skewY': t = [1, Math.tan(rad), 0, 1, 0, 0]; break;
    }
    if (t) m = times(m, t);
  }
  return m;
}

/** The part of an element this file reads; a real SVGElement has it. */
export interface ShapeLike {
  localName: string;
  getAttribute(name: string): string | null;
  children: ArrayLike<ShapeLike>;
}

/** Path data for a basic shape, or '' for what draws no fill. */
function shapeD(el: ShapeLike): string {
  const n = (name: string) => parseFloat(el.getAttribute(name) ?? '') || 0;
  switch (el.localName) {
    case 'path': return el.getAttribute('d') ?? '';
    case 'rect': {
      const [x, y, w, h] = [n('x'), n('y'), n('width'), n('height')];
      let rx = Math.min(w / 2, el.getAttribute('rx') != null ? n('rx') : n('ry'));
      let ry = Math.min(h / 2, el.getAttribute('ry') != null ? n('ry') : rx);
      rx = Math.min(rx, w / 2);
      if (!(rx > 0 && ry > 0)) return `M${x} ${y}h${w}v${h}h${-w}Z`;
      return `M${x + rx} ${y}h${w - 2 * rx}a${rx} ${ry} 0 0 1 ${rx} ${ry}v${h - 2 * ry}a${rx} ${ry} 0 0 1 ${-rx} ${ry}h${2 * rx - w}a${rx} ${ry} 0 0 1 ${-rx} ${-ry}v${2 * ry - h}a${rx} ${ry} 0 0 1 ${rx} ${-ry}Z`;
    }
    case 'circle':
    case 'ellipse': {
      const rx = el.localName === 'circle' ? n('r') : n('rx');
      const ry = el.localName === 'circle' ? rx : n('ry');
      return `M${n('cx') - rx} ${n('cy')}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
    }
    case 'polygon':
    case 'polyline': {
      const v = (el.getAttribute('points') ?? '').split(/[\s,]+/).filter(Boolean).map(Number);
      let d = '';
      for (let i = 0; i + 1 < v.length; i += 2) d += `${i ? 'L' : 'M'}${v[i]} ${v[i + 1]}`;
      return d + 'Z';
    }
  }
  return '';
}

// ── Flattening ────────────────────────────────────────────────────────────────

const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
const NUMBER = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y;

/**
 * Path data as polygons. Curves are cut into straight pieces no further than
 * `tol` from the curve; every subpath counts as closed, as a fill closes it.
 * As in a browser, the path ends at the first error.
 */
export function flatten(d: string, tol = 0.2): Pt[][] {
  const rings: Pt[][] = [];
  let ring: Pt[] = [];
  let i = 0;
  let cmd = '';
  let x = 0, y = 0, sx = 0, sy = 0;
  let qx = 0, qy = 0, last = '';
  const end = () => {
    // Without a point repeated (a zero-length edge has no direction to offset along).
    const pts = ring.filter((p, k) => k === 0 || p[0] !== ring[k - 1][0] || p[1] !== ring[k - 1][1]);
    while (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length > 2) rings.push(pts);
    ring = [];
  };
  const skip = () => { while (i < d.length && ' \t\n\r\f,'.includes(d[i])) i++; };
  const read = (flag: boolean): number => {
    skip();
    if (flag) return d[i] === '0' || d[i] === '1' ? +d[i++] : NaN;
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(d);
    if (!m) return NaN;
    i = NUMBER.lastIndex;
    return +m[0];
  };
  const cubic = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
    const k = Math.min(64, Math.max(2, Math.ceil(Math.sqrt(len / tol) * 0.6)));
    for (let j = 1; j <= k; j++) {
      const t = j / k, u = 1 - t;
      ring.push([
        u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
        u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
      ]);
    }
  };
  /** An SVG arc as points (SVG 1.1 F.6.5–F.6.6). */
  const arc = (rx: number, ry: number, deg: number, large: number, sweep: number, x2: number, y2: number) => {
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    if (x === x2 && y === y2) return;
    if (!rx || !ry) { ring.push([x2, y2]); return; }
    const phi = (deg * Math.PI) / 180;
    const cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (x - x2) / 2, dy = (y - y2) / 2;
    const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy;
    const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
    if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
    let co = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp)));
    if (large === sweep) co = -co;
    const cxp = (co * rx * yp) / ry, cyp = (-co * ry * xp) / rx;
    const cx = cos * cxp - sin * cyp + (x + x2) / 2, cy = sin * cxp + cos * cyp + (y + y2) / 2;
    const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const ux = (xp - cxp) / rx, uy = (yp - cyp) / ry;
    const start = ang(1, 0, ux, uy);
    let delta = ang(ux, uy, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sweep && delta > 0) delta -= 2 * Math.PI;
    else if (sweep && delta < 0) delta += 2 * Math.PI;
    const r = Math.max(rx, ry);
    const step = r > tol ? 2 * Math.acos(1 - tol / r) : Math.PI / 2;
    const k = Math.min(256, Math.max(1, Math.ceil(Math.abs(delta) / step)));
    for (let j = 1; j <= k; j++) {
      if (j === k) { ring.push([x2, y2]); break; }
      const th = start + (delta * j) / k;
      ring.push([cx + rx * Math.cos(th) * cos - ry * Math.sin(th) * sin, cy + rx * Math.cos(th) * sin + ry * Math.sin(th) * cos]);
    }
  };

  for (;;) {
    skip();
    if (i >= d.length) break;
    if (/[a-zA-Z]/.test(d[i])) {
      if (!cmd && d[i] !== 'M' && d[i] !== 'm') break;
      cmd = d[i++];
      if (!(cmd.toLowerCase() in ARGS)) break;
    } else if (!cmd || cmd === 'z' || cmd === 'Z') break;
    const lower = cmd.toLowerCase();
    const rel = cmd === lower;
    const a: number[] = [];
    for (let k = 0; k < ARGS[lower]; k++) a.push(read(lower === 'a' && (k === 3 || k === 4)));
    if (a.some(isNaN)) break;
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    let kind = '';
    switch (lower) {
      case 'm':
        end();
        x = sx = a[0] + ox;
        y = sy = a[1] + oy;
        ring = [[x, y]];
        cmd = rel ? 'l' : 'L';
        break;
      case 'z':
        end();
        x = sx;
        y = sy;
        ring = [[x, y]];
        break;
      case 'l': ring.push([(x = a[0] + ox), (y = a[1] + oy)]); break;
      case 'h': ring.push([(x = a[0] + ox), y]); break;
      case 'v': ring.push([x, (y = a[0] + oy)]); break;
      case 'c':
      case 's': {
        const [c1x, c1y] = lower === 'c' ? [a[0] + ox, a[1] + oy] : last === 'c' ? [2 * x - qx, 2 * y - qy] : [x, y];
        const r = lower === 'c' ? 2 : 0;
        qx = a[r] + ox;
        qy = a[r + 1] + oy;
        const ex = a[r + 2] + ox, ey = a[r + 3] + oy;
        cubic(x, y, c1x, c1y, qx, qy, ex, ey);
        x = ex;
        y = ey;
        kind = 'c';
        break;
      }
      case 'q':
      case 't': {
        [qx, qy] = lower === 'q' ? [a[0] + ox, a[1] + oy] : last === 'q' ? [2 * x - qx, 2 * y - qy] : [x, y];
        const r = lower === 'q' ? 2 : 0;
        const ex = a[r] + ox, ey = a[r + 1] + oy;
        cubic(x, y, x + ((qx - x) * 2) / 3, y + ((qy - y) * 2) / 3, ex + ((qx - ex) * 2) / 3, ey + ((qy - ey) * 2) / 3, ex, ey);
        x = ex;
        y = ey;
        kind = 'q';
        break;
      }
      case 'a': {
        const ex = a[5] + ox, ey = a[6] + oy;
        arc(a[0], a[1], a[2], a[3], a[4], ex, ey);
        x = ex;
        y = ey;
        break;
      }
    }
    last = kind;
  }
  end();
  return rings;
}

/** An outline's rings: path data, or an element (a shape, or a `<g>` of them, each child's own `transform` applied). */
export function outlineOf(shape: string | ShapeLike, tol?: number): Pt[][] {
  if (typeof shape === 'string') return flatten(shape, tol);
  const rings: Pt[][] = [];
  const walk = (el: ShapeLike, m: Matrix) => {
    if (el.localName === 'g' || el.localName === 'svg') {
      for (let k = 0; k < el.children.length; k++) {
        const child = el.children[k];
        walk(child, times(m, transformOf(child.getAttribute('transform'))));
      }
      return;
    }
    for (const r of flatten(shapeD(el), tol)) {
      rings.push(m === IDENTITY ? r : r.map(([px, py]): Pt => [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]));
    }
  };
  walk(shape, IDENTITY);
  return rings;
}

// ── Generating ────────────────────────────────────────────────────────────────

/** A small seeded generator (mulberry32). */
function random(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => String(Math.round(n * 100) / 100);

function lineStroke(a: Pt, b: Pt): HatchStroke {
  return { d: `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
}

/**
 * Parallel lines across the rings. Lines sit on one grid across the page
 * (half a spacing in from a multiple), so two shapes hatched alike line up; the
 * pen goes along one line, then back along the next, as a plotter turns at each
 * end. A line is clipped even-odd, so a hole stays empty, and stops `inset`
 * short of the outline (more where it meets the outline at a shallow angle).
 */
function lines(rings: Pt[][], angle: number, spacing: number, jitter: number, inset: number, rnd: () => number): HatchStroke[] {
  const a = (angle * Math.PI) / 180;
  const ux = Math.cos(a), uy = -Math.sin(a);
  // n runs across the lines, pointed rightward so the sweep reads left to right.
  let nx = Math.sin(a), ny = Math.cos(a);
  if (nx < -1e-9 || (Math.abs(nx) < 1e-9 && ny < 0)) { nx = -nx; ny = -ny; }
  let lo = Infinity, hi = -Infinity;
  for (const r of rings) for (const p of r) { const s = p[0] * nx + p[1] * ny; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  const out: HatchStroke[] = [];
  let flip = false;
  for (let k = Math.floor(lo / spacing); (k + 0.5) * spacing <= hi; k++) {
    const c = (k + 0.5) * spacing + (rnd() - 0.5) * jitter * spacing * 0.5;
    const hits: Array<[number, number]> = [];
    for (const r of rings) {
      for (let i = 0; i < r.length; i++) {
        const p = r[i], q = r[(i + 1) % r.length];
        const sp = p[0] * nx + p[1] * ny, sq = q[0] * nx + q[1] * ny;
        // Half-open, so a vertex on the line counts once.
        if ((sp <= c && sq > c) !== (sq <= c && sp > c)) {
          const tp = p[0] * ux + p[1] * uy;
          const tq = q[0] * ux + q[1] * uy;
          const along = tp + ((c - sp) / (sq - sp)) * (tq - tp);
          // How square on the line meets this edge: 1 square, 0 along it.
          const el = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const sin = el ? Math.abs((q[1] - p[1]) * ux - (q[0] - p[0]) * uy) / el : 1;
          hits.push([along, inset / Math.max(sin, 0.3)]);
        }
      }
    }
    hits.sort((p, q) => p[0] - q[0]);
    const runs: Array<[number, number]> = [];
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const t0 = hits[i][0] + hits[i][1] + rnd() * jitter * spacing * 0.5;
      const t1 = hits[i + 1][0] - hits[i + 1][1] - rnd() * jitter * spacing * 0.5;
      if (t1 - t0 > 0.5) runs.push([t0, t1]);
    }
    if (flip) runs.reverse();
    for (const [t0, t1] of runs) {
      const [ta, tb] = flip ? [t1, t0] : [t0, t1];
      out.push(lineStroke([c * nx + ta * ux, c * ny + ta * uy], [c * nx + tb * ux, c * ny + tb * uy]));
    }
    if (runs.length) flip = !flip;
  }
  return out;
}

// Contour ─────────────────────────────────────────────────────────────────────

const area = (r: Pt[]): number => {
  let s = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; s += p[0] * q[1] - q[0] * p[1]; }
  return s / 2;
};

const inside = (p: Pt, r: Pt[]): boolean => {
  let on = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on;
  }
  return on;
};

/** Whether segments p1p2 and p3p4 cross (touching ends do not count). */
const cross = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): boolean => {
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  if (!d) return false;
  const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6;
};

/** Whether any edge of `a` crosses any edge of `b` (`b` is `a` itself: its own edges, not neighbours). */
const crosses = (a: Pt[], b: Pt[]): boolean => {
  const same = a === b;
  for (let i = 0; i < a.length; i++) {
    const p = a[i], q = a[(i + 1) % a.length];
    for (let j = same ? i + 2 : 0; j < b.length; j++) {
      if (same && i === 0 && j === b.length - 1) continue;
      if (cross(p, q, b[j], b[(j + 1) % b.length])) return true;
    }
  }
  return false;
};

/** Whether any vertex of `a` lies within `eps` of an edge of `b`, or the reverse: rings that meet edge to edge, which `crosses` cannot see. */
const touches = (a: Pt[], b: Pt[], eps: number): boolean => {
  const near = (p: Pt, r: Pt[]) => r.some((q, i) => {
    const e = r[(i + 1) % r.length];
    const dx = e[0] - q[0], dy = e[1] - q[1];
    const t = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(q[0] + t * dx - p[0], q[1] + t * dy - p[1]) < eps;
  });
  return a.some((p) => near(p, b)) || b.some((p) => near(p, a));
};

/** A ring moved `d` toward the filled side, corners mitred (never beyond 3 d). */
function offset(r: Pt[], d: number, toward: number): Pt[] {
  const n = r.length;
  const normals = r.map((p, i): Pt => {
    const q = r[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(-(q[1] - p[1]) / len) * toward, ((q[0] - p[0]) / len) * toward];
  });
  return r.map((p, i): Pt => {
    const a = normals[(i + n - 1) % n], b = normals[i];
    // |m| = 1 / cos(half the turn): (a + b) / (1 + a·b) has that length.
    const s = 1 + a[0] * b[0] + a[1] * b[1];
    const m: Pt = s > 0.2 ? [(a[0] + b[0]) / s, (a[1] + b[1]) / s] : [a[0], a[1]];
    const f = Math.min(1, 3 / (Math.hypot(m[0], m[1]) || 1));
    return [p[0] + m[0] * f * d, p[1] + m[1] * f * d];
  });
}

/**
 * The outline moved inward by `inset`, then again by `spacing`, and again. A
 * ring is offset vertex by vertex (corners mitred), and stops when the ring
 * crosses itself or a neighbour, turns inside out or shrinks away. A hole
 * grows into the material the same way. It cannot split a ring where a shape
 * pinches (a dumbbell is ringed up to its neck and no further) and its
 * corners at the far end of a long thin arm go first.
 */
function contours(rings: Pt[][], spacing: number, jitter: number, inset: number, rnd: () => number, max: number): HatchStroke[] {
  // A ring inside an odd number of others is a hole: the filled side is outside it.
  const state = rings.map((r, i) => {
    const depth = rings.reduce((n, o, j) => n + (j !== i && inside(r[0], o) ? 1 : 0), 0);
    const hole = depth % 2 === 1;
    const a = area(r);
    return { ring: r, toward: (a > 0 ? 1 : -1) * (hole ? -1 : 1), hole, a: Math.abs(a), live: a !== 0 };
  });
  const out: HatchStroke[] = [];
  // No ring reaches further in than half the narrower side of the box.
  let lo = Infinity, hi = -Infinity, left = Infinity, right = -Infinity;
  for (const r of rings) for (const p of r) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); left = Math.min(left, p[0]); right = Math.max(right, p[0]); }
  const reach = Math.min(hi - lo, right - left) / 2 + spacing;
  for (let step = 0; out.length < max && state.some((s) => s.live) && inset + Math.max(0, step - 1) * spacing <= reach; step++) {
    const d = step === 0 ? inset : spacing;
    const next = state.map((s) => (s.live ? (d ? offset(s.ring, d, s.toward) : s.ring) : null));
    // Rings the step spoiled stop here, and so does any it crossed.
    next.forEach((r, i) => {
      const s = state[i];
      if (!r) return;
      const a = area(r);
      const flipped = a * area(s.ring) <= 0;
      const grew = s.hole ? Math.abs(a) < s.a : Math.abs(a) > s.a;
      if (flipped || (d && grew) || (!s.hole && Math.abs(a) < spacing * spacing * 0.5) || crosses(r, r)) s.live = false;
    });
    // A ring that stopped stays where it was, in the way of the rest.
    next.forEach((r, i) => {
      if (r && state[i].live) next.forEach((o, j) => {
        if (j === i) return;
        const other = state[j].live ? o ?? state[j].ring : state[j].ring;
        if (crosses(r, other) || touches(r, other, spacing * 0.01)) state[i].live = state[j].live = false;
      });
    });
    state.forEach((s, i) => {
      if (!s.live) return;
      s.ring = next[i] as Pt[];
      s.a = Math.abs(area(s.ring));
      const wobble = jitter * spacing * 0.15;
      const pts = s.ring.map((p): Pt => (wobble ? [p[0] + (rnd() - 0.5) * wobble, p[1] + (rnd() - 0.5) * wobble] : p));
      let len = 0;
      pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length]; len += Math.hypot(q[0] - p[0], q[1] - p[1]); });
      out.push({ d: `M${pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L')}Z`, length: len });
    });
  }
  return out;
}

/**
 * Every stroke of a fill, in pen order. Pure; the same outline, options and
 * seed always give the same strokes.
 */
export function hatchStrokes(outline: string | ShapeLike, options: HatchGeometryOptions = {}, warn?: (message: string) => void): HatchStroke[] {
  const { mode = 'hatch', angle = 45, jitter = 0.25, seed = 1, inset = 1, maxStrokes = 2000, tolerance = 0.2 } = options;
  let spacing = options.spacing ?? 6;
  if (!(spacing > 0)) spacing = 6;
  const rings = outlineOf(outline, tolerance);
  if (!rings.length) return [];
  const j = Math.min(1, Math.max(0, jitter));
  for (let attempt = 0; ; attempt++) {
    const rnd = random(seed);
    const strokes = mode === 'contour'
      ? contours(rings, spacing, j, Math.max(0, inset), rnd, maxStrokes + 1)
      : [
        ...lines(rings, angle, spacing, j, inset, rnd),
        ...(mode === 'cross' ? lines(rings, angle + 90, spacing, j, inset, rnd) : []),
      ];
    if (strokes.length <= maxStrokes) return strokes;
    // Too many to draw: wider spacing, in proportion, rather than half a fill.
    if (attempt === 0) warn?.(`hatch: more than ${maxStrokes} strokes at spacing ${spacing}; spacing widened to fit`);
    spacing *= Math.max(1.05, (strokes.length / maxStrokes) * 1.02);
    if (attempt > 8) return strokes.slice(0, maxStrokes);
  }
}
