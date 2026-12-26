import type { DrawStep, EasingName } from './types.js';

const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

export const EASINGS: Record<EasingName, (t: number) => number> = {
  linear: (t) => t,
  'ease-in': (t) => t * t,
  'ease-out': (t) => 1 - (1 - t) * (1 - t),
  'ease-in-out': (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)),
};

export function resolveEasing(e: EasingName | ((t: number) => number) | undefined, fallback: EasingName): (t: number) => number {
  if (typeof e === 'function') return e;
  return EASINGS[e ?? fallback] ?? EASINGS[fallback];
}

export interface Timing {
  /** Per slot: where its draw starts and how long it runs, in the same units. */
  start: number[];
  width: number[];
  /** Where the last slot ends. */
  total: number;
}

/**
 * Lay the slots out in time. A slot runs for √(its longest stroke) — a long
 * outline takes longer than a short tick, but not proportionally longer, so a
 * dot still reads as a beat — and the next slot starts when `stagger` of it has run.
 */
export function timing(plan: DrawStep[], stagger: number): Timing {
  const slots = plan.reduce((m, s) => Math.max(m, s[0]), -1) + 1;
  const width = new Array<number>(slots).fill(0);
  for (const [slot, length] of plan) width[slot] = Math.max(width[slot], Math.sqrt(length), 1.2);
  const start: number[] = [];
  let at = 0;
  let total = 0;
  for (let k = 0; k < slots; k++) {
    start.push(at);
    total = Math.max(total, at + width[k]);
    at += Math.max(0, stagger) * width[k];
  }
  return { start, width, total: total || 1 };
}

type Styled = SVGElement & { style: CSSStyleDeclaration };

/**
 * Show one element at progress q of its own stroke. The dash pattern is set in
 * viewBox units from the build-time length, so nothing is measured here. At 0
 * the element is hidden outright: a zero-length dash still paints a round cap,
 * which would leave a dot where the stroke will start. At 1 the dash styles
 * are removed, so a finished icon is exactly Lucide's.
 */
export function paintStep(el: Styled, step: DrawStep, q: number, filled: boolean): void {
  const s = el.style;
  if (q >= 1) {
    s.visibility = '';
    s.strokeDasharray = '';
    s.strokeDashoffset = '';
    if (filled) s.fillOpacity = '';
    // No empty style attribute left behind either. (=== 0: a caller drawing to
    // a string passes a plain object for the style, which has no length.)
    if (s.length === 0) el.removeAttribute('style');
    return;
  }
  if (q <= 0) {
    s.visibility = 'hidden';
    return;
  }
  s.visibility = '';
  const L = step[1];
  const d = q * L;
  if (filled) s.fillOpacity = String(q);
  const reverse = step[2] === 1;
  const begin = step[3];
  if (begin != null) {
    // A closed shape from a point part-way round: a dash pattern exactly one
    // length long wraps onto the shape's own start, so one dash crosses it.
    const at = begin * L;
    s.strokeDasharray = `${d} ${L - d}`;
    s.strokeDashoffset = String(reverse ? d - at : -at);
  } else {
    s.strokeDasharray = `${d} ${L}`;
    s.strokeDashoffset = reverse ? String(d - L) : '0';
  }
}

export interface Painter {
  paint(progress: number): void;
  last(): number;
}

/** Paint a whole icon at progress 0–1: each slot from its own window of the timeline, eased. */
export function createPainter(
  els: Styled[],
  plan: DrawStep[],
  stagger: number,
  ease: (t: number) => number,
): Painter {
  // The dashes use the build-time lengths, the true geometric ones, not
  // getTotalLength(): Chrome's getTotalLength() measures a circle short of 2πr
  // (and a small one, or a rounded rect's corners, far short), while its dasher
  // uses the true length, so a dash of the measured length leaves a gap.
  const t = timing(plan, stagger);
  const steps = plan;
  const filled = els.map((el) => {
    const f = el.getAttribute('fill');
    return f != null && f !== 'none';
  });
  const cache = new Array<number>(els.length).fill(NaN);
  let current = NaN;
  return {
    paint(progress) {
      const p = clamp01(progress);
      current = p;
      const at = p * t.total;
      for (let i = 0; i < els.length; i++) {
        const step = steps[i];
        if (!step) continue;
        const slot = step[0];
        const raw = clamp01((at - t.start[slot]) / t.width[slot]);
        // At progress 1 every element is whole. A slot's own progress there is
        // (total - start) / width, which floating point can leave a hair under 1
        // (0.9999999999999998 for 857 elements of Lucide 1.94.0), and that kept
        // a dash on an icon at rest: snap anything that close to 1.
        const q = p >= 1 || raw >= 1 - 1e-9 ? 1 : raw <= 0 ? 0 : ease(raw);
        if (q === cache[i]) continue;
        cache[i] = q;
        paintStep(els[i], step, q, filled[i]);
      }
    },
    last: () => current,
  };
}
