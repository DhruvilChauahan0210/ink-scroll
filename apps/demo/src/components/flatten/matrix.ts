import { readNumber, type Pt } from '../pathedit/path-data';

/**
 * 2 × 3 matrices for the transform flattener, and the reader for a transform
 * attribute. Pure functions, no DOM.
 *
 * A matrix is [a b c d e f], as matrix() writes it:
 *   x' = a x + c y + e,  y' = b x + d y + f
 */

export type Matrix = readonly [number, number, number, number, number, number];
export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/** m · n: n is applied first, as a child's transform is inside its group's. */
export function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

export const apply = (m: Matrix, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/** cos and sin of an angle in degrees, exact at every quarter turn: cos 90° is 0, not 6e-17. */
function turn(deg: number): [number, number] {
  const q = ((deg % 360) + 360) % 360;
  if (q % 90 === 0) return ([[1, 0], [0, 1], [-1, 0], [0, -1]] as [number, number][])[q / 90];
  const r = (deg * Math.PI) / 180;
  return [Math.cos(r), Math.sin(r)];
}

const ARGS: Record<string, readonly number[]> = { matrix: [6], translate: [1, 2], scale: [1, 2], rotate: [1, 3], skewX: [1], skewY: [1] };

function matrixOf(name: string, v: number[]): Matrix {
  switch (name) {
    case 'matrix':
      return v as unknown as Matrix;
    case 'translate':
      return [1, 0, 0, 1, v[0], v[1] ?? 0];
    case 'scale':
      return [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    case 'rotate': {
      const [cos, sin] = turn(v[0]);
      const [cx, cy] = [v[1] ?? 0, v[2] ?? 0];
      // translate(cx cy) rotate(a) translate(-cx -cy)
      return [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
    }
    case 'skewX':
      return [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0];
    default:
      return [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0];
  }
}

/**
 * A transform attribute as one matrix. Null when it cannot be read (a unit, a
 * wrong count, an unknown name): browsers ignore the whole attribute then.
 */
export function parseTransform(raw: string): Matrix | null {
  const s = raw.trim();
  if (!s || s === 'none') return IDENTITY;
  let m = IDENTITY;
  let i = 0;
  const skip = (comma: boolean) => {
    while (/\s/.test(s[i] ?? '')) i++;
    if (comma && s[i] === ',') {
      i++;
      while (/\s/.test(s[i] ?? '')) i++;
      return true;
    }
    return false;
  };
  while (i < s.length) {
    const head = /^([a-zA-Z]+)\s*\(/.exec(s.slice(i));
    if (!head || !(head[1] in ARGS)) return null;
    i += head[0].length;
    const v: number[] = [];
    let comma = false;
    skip(false);
    while (s[i] !== ')') {
      const n = readNumber(s, i);
      if (!n) return null;
      v.push(n.value);
      i = n.end;
      comma = skip(true);
    }
    if (comma || !ARGS[head[1]].includes(v.length)) return null;
    i++;
    m = multiply(m, matrixOf(head[1], v));
    if (skip(true) && i >= s.length) return null;
  }
  return m.every(Number.isFinite) ? m : null;
}

// ── What a matrix does ──────────────────────────────────────────────────────

/** The size of its linear part, to judge the other numbers by. */
const size = (m: Matrix) => Math.max(Math.abs(m[0]), Math.abs(m[1]), Math.abs(m[2]), Math.abs(m[3]));
const EPS = 1e-9;

export const isTranslation = (m: Matrix) =>
  Math.abs(m[0] - 1) < EPS && Math.abs(m[3] - 1) < EPS && Math.abs(m[1]) < EPS && Math.abs(m[2]) < EPS;
export const isIdentity = (m: Matrix) => isTranslation(m) && Math.abs(m[4]) < EPS && Math.abs(m[5]) < EPS;
/** Flattens everything onto a line or a point, so nothing is drawn. */
export const isSingular = (m: Matrix) => Math.abs(m[0] * m[3] - m[1] * m[2]) <= 1e-12 * size(m) ** 2;
/** Scales by positive amounts along x and y and moves: no turn, no mirror, no skew. */
export const isUpright = (m: Matrix) => Math.abs(m[1]) <= EPS * size(m) && Math.abs(m[2]) <= EPS * size(m) && m[0] > 0 && m[3] > 0;

/**
 * The one scale of a matrix that keeps every angle (move, turn, mirror and
 * scale by the same amount both ways), or null. Only then is a stroke still
 * the same width all the way round, so only then can a number say it.
 */
export function uniformScale(m: Matrix): number | null {
  const [a, b, c, d] = m;
  const tol = 1e-6 * size(m);
  const turned = Math.abs(a - d) <= tol && Math.abs(b + c) <= tol;
  const mirrored = Math.abs(a + d) <= tol && Math.abs(b - c) <= tol;
  if (!turned && !mirrored) return null;
  const s = Math.sqrt(Math.abs(a * d - b * c));
  return Math.abs(s - 1) < EPS ? 1 : s;
}

/** The matrix as a transform attribute, in 10 significant digits. */
export function writeTransform(m: Matrix): string {
  const n = (v: number) => String(Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(10)));
  return isTranslation(m) ? `translate(${n(m[4])} ${n(m[5])})` : `matrix(${m.map(n).join(' ')})`;
}
