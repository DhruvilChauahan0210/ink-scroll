/**
 * `svg-scroll-draw/hatch`: plotter-style fills for any closed SVG shape.
 *
 *   hatchFill('#heart', { mode: 'cross', spacing: 5 });
 *   hatchLines('M0 0H100V100H0Z', { angle: 30 });   // path data, no DOM
 *
 * Hatching, cross-hatching or contour rings are generated inside the shape
 * (./geometry: even-odd, so holes stay empty) and drawn as pen strokes as the
 * page scrolls, one after another in sweep order or all together. The strokes
 * go in a `<g data-scroll-draw-hatch>` after the shape; the shape stays as it
 * was. Frames on core/frame-gate, writing only the strokes that moved, like
 * `svg-scroll-draw/write`.
 *
 * An entry of its own. No DOM at import: `hatchLines` runs on a server.
 */
import { finishWhenReduced } from '../core/motion-live';
import { parseTrigger, computeProgress, computeTriggers } from '../core/trigger';
import { frameGate } from '../core/frame-gate';
import { _register, _unregister } from '../core/registry';
import { warn } from '../core/env';
import type { ScrollDrawInstance, TriggerConfig } from '../core/types';
import { hatchStrokes, type HatchGeometryOptions, type HatchMode, type HatchStroke, type ShapeLike } from './geometry';

export type { HatchGeometryOptions, HatchMode, HatchStroke };

// core/math's clamp, inlined: importing the file splits chunks other entries share.
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The strokes of a fill as path data, in pen order: `M x y L x y` per line
 * (or a closed polygon per `contour` ring). `shape` is path data or an
 * element: a `<path>`, any basic shape, or a `<g>` of them, each child's own
 * `transform` applied. Pure: no DOM is touched, so it runs on a server and
 * draws with plain `scrollDraw`; the same shape, options and seed always give
 * the same string.
 */
export function hatchLines(shape: string | Element, options: HatchGeometryOptions = {}): string {
  return hatchStrokes(shape as string | ShapeLike, options, (m) => warn(m)).map((s) => s.d).join('');
}

export interface ScrollHatchOptions extends HatchGeometryOptions {
  /** Width of the pen line. Default: a fifth of `spacing`. */
  strokeWidth?: number;
  /** Ink colour. Default `currentColor`. */
  color?: string;
  /**
   * `'sweep'` draws the strokes one after another at one pen speed, in the
   * order they were generated; `'together'` draws every stroke at once.
   * Default `'sweep'`.
   */
  order?: 'sweep' | 'together';
  /** Set the shape's own fill to none while the hatch draws, put back on destroy. Default false. */
  hideFill?: boolean;
  /** The scroll window, on the shape. Default: from its top 85% down the viewport to its centre at the viewport's centre. */
  trigger?: TriggerConfig;
  /** Stay drawn once drawn. Default false: scrolling back undraws it. */
  once?: boolean;
  /** Every frame the progress changes, with the progress through the window, 0–1. */
  onProgress?: (progress: number) => void;
  /** When the last stroke is drawn. Again after scrolling back, unless `once`. */
  onComplete?: () => void;
  /** Write `--scroll-draw-progress` on the generated group every frame. Default true. */
  progressVar?: boolean;
}

const NOOP: ScrollDrawInstance = {
  destroy: () => {}, replay: () => {}, pause: () => {},
  resume: () => {}, seek: () => {}, getProgress: () => 0,
};

const SVG = 'http://www.w3.org/2000/svg';
const FILLED = ['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline'];

/**
 * Fill `target` — a `<path>`, any basic shape, or a `<g>` of them — with
 * pen strokes drawn as the page scrolls, and undrawn as it scrolls back. The
 * strokes sit in a `<g data-scroll-draw-hatch aria-hidden="true">` right after
 * the shape, in its coordinates (the shape's `transform` is copied onto the
 * group); `destroy()` removes the group and puts back any fill `hideFill` hid.
 *
 * Under `prefers-reduced-motion: reduce` every stroke is shown at once;
 * turned on mid-visit, they finish then. Without a DOM it does nothing.
 */
export function hatchFill(target: string | Element, options: ScrollHatchOptions = {}): ScrollDrawInstance {
  if (typeof window === 'undefined') return NOOP;
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) {
    warn('hatchFill: element not found:', target);
    return NOOP;
  }
  if (!(el.localName === 'g' || FILLED.includes(el.localName))) {
    warn(`hatchFill: not a closed shape: <${el.localName}>`);
    return NOOP;
  }
  return finishWhenReduced(options, (opts, reduced) => buildHatch(el as SVGElement, opts, reduced));
}

function buildHatch(el: SVGElement, options: ScrollHatchOptions, reduced: boolean): ScrollDrawInstance {
  const { trigger = {}, once = false, order = 'sweep', onProgress, onComplete, progressVar } = options;
  const spacing = options.spacing && options.spacing > 0 ? options.spacing : 6;
  const strokes = hatchStrokes(el, { ...options, spacing }, (m) => warn(m));
  if (!strokes.length) warn('hatchFill: nothing to fill (an open or empty shape, or spacing wider than it)');

  const group = document.createElementNS(SVG, 'g');
  const attrs: Record<string, string> = {
    'data-scroll-draw-hatch': '',
    'aria-hidden': 'true',
    fill: 'none',
    stroke: options.color ?? 'currentColor',
    'stroke-width': String(options.strokeWidth ?? Math.round((spacing / 5) * 100) / 100),
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  };
  for (const name in attrs) group.setAttribute(name, attrs[name]);
  // The strokes are in the shape's own coordinates.
  const transform = el.getAttribute('transform');
  if (transform) group.setAttribute('transform', transform);
  const paths = strokes.map((s, i) => {
    const p = group.appendChild(document.createElementNS(SVG, 'path'));
    p.setAttribute('d', s.d);
    p.setAttribute('data-stroke', String(i));
    return p;
  });
  el.after(group);

  // The fill `hideFill` hides: each shape's inline value, to put back.
  const hidden: Array<[SVGElement, string, string]> = [];
  if (options.hideFill) {
    for (const s of el.localName === 'g' ? Array.from(el.querySelectorAll<SVGElement>(FILLED.join())) : [el]) {
      hidden.push([s, s.style.getPropertyValue('fill'), s.style.getPropertyPriority('fill')]);
      s.style.setProperty('fill', 'none');
    }
  }
  const restore = () => {
    group.remove();
    for (const [s, v, pr] of hidden) {
      if (v) s.style.setProperty('fill', v, pr);
      else s.style.removeProperty('fill');
      if (!s.getAttribute('style')) s.removeAttribute('style');
    }
  };

  if (reduced) {
    // Every stroke as drawn, at once.
    onProgress?.(1);
    onComplete?.();
    return { ...NOOP, destroy: restore, getProgress: () => 1 };
  }

  // When each stroke starts and ends, as fractions of the run: one pen speed.
  const total = strokes.reduce((n, s) => n + s.length, 0);
  const spans: Array<[number, number]> = [];
  let run = 0;
  for (const s of strokes) {
    spans.push(order === 'together' || !total ? [0, 1] : [run / total, (run += s.length) / total]);
  }

  const startConfig = parseTrigger(trigger.start || 'top 85%');
  const endConfig = parseTrigger(trigger.end || 'center center');
  let lengths: number[] = [];
  /** The offset on screen per stroke, so a frame writes only the strokes that moved. */
  let shown: number[] = [];
  let tStart = 0;
  let tEnd = 0;
  let frozen = -1;
  let current = -1;
  let completed = false;

  function measure(): void {
    // Paths this entry made, with no pathLength: the browser's own length.
    lengths = paths.map((p, i) => p.getTotalLength() || strokes[i].length);
    shown = [];
    // core/dash: the line, then a gap twice as long.
    paths.forEach((p, i) => { p.style.strokeDasharray = `${lengths[i]} ${lengths[i] * 2}`; });
    ({ tStart, tEnd } = computeTriggers(el.getBoundingClientRect(), window.scrollY, window.innerHeight, startConfig, endConfig));
  }

  /** The pen at `alpha` of the run: strokes before it drawn, the one under it part way. */
  function apply(alpha: number, force?: boolean): void {
    if (alpha === current && !force) return;
    current = alpha;
    if (progressVar !== false) group.style.setProperty('--scroll-draw-progress', String(alpha));
    paths.forEach((p, i) => {
      const [from, to] = spans[i];
      const off = lengths[i] * (1 - clamp(to > from ? (alpha - from) / (to - from) : +(alpha >= to)));
      if (shown[i] !== off) p.style.strokeDashoffset = String((shown[i] = off));
    });
    onProgress?.(alpha);
  }

  const at = (): number => computeProgress(window.scrollY, tStart, tEnd, 1);

  function frame(): void {
    // With `once`, held at the furthest point.
    const alpha = once ? (frozen = Math.max(frozen, at())) : at();
    apply(alpha);
    if (alpha >= 1 && !completed) {
      completed = true;
      onComplete?.();
    } else if (alpha < 1 && !once) completed = false;
  }

  measure();
  apply(0);
  // A jump past the window still draws every stroke and fires onComplete. A
  // resize or a layout change re-measures the strokes and the window.
  const gate = frameGate(window, [el as Element], at, frame, () => {
    const keep = current;
    measure();
    apply(keep, true);
  });
  _register(group, { type: 'draw', getProgress: () => current, getTrigger: () => ({ tStart, tEnd }) });
  const resume = (): void => gate.hold(false);

  return {
    destroy() {
      gate.off();
      _unregister(group);
      restore();
    },
    replay() {
      frozen = -1;
      completed = false;
      apply(0);
      resume();
    },
    pause: () => gate.hold(true),
    resume,
    seek(p: number) {
      gate.hold(true);
      apply((frozen = clamp(p)));
    },
    getProgress: () => current,
    refresh: () => gate.remeasure(),
  };
}
