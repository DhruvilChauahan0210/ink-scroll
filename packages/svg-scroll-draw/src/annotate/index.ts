/**
 * `svg-scroll-draw/annotate`: hand-drawn annotations on text and elements, a
 * drop-in for rough-notation 0.5, that can also draw as the page scrolls.
 *
 *   import { annotate, annotationGroup } from 'svg-scroll-draw/annotate';
 *   annotate(el, { type: 'underline' }).show();
 *   annotate(el, { type: 'circle', scroll: true }).show();   // drawn by the scroll
 *
 * rough-notation's API, names, defaults and timing: an `<svg class=
 * "rough-annotation">` beside the element (before it for `highlight`), one
 * `<path>` per pen stroke, the same number of strokes per type, each drawn
 * with an ease-out over its share of `animationDuration` (shared out by line
 * box width, then by stroke length), and a group that plays its annotations
 * one after another. The strokes are this library's own (a seeded wobble, not
 * rough.js), so the same `seed` always draws the same marks.
 *
 * Under `prefers-reduced-motion: reduce` an annotation is shown finished;
 * turned on mid-draw, it finishes then. It follows the element: a resize, a
 * layout change around it or a web font arriving redraws it where the text
 * now is. No DOM at import; without a document annotate() returns an
 * annotation that does nothing.
 */
import { frameGate, type FrameGate } from '../core/frame-gate';
import { parseTrigger, computeTriggers, computeProgress } from '../core/trigger';
import { watchLayout } from '../core/layout-watch';
import { watchReducedMotion } from '../core/motion-watch';

export type AnnotationType = 'underline' | 'box' | 'circle' | 'highlight' | 'strike-through' | 'crossed-off' | 'bracket';
export type BracketType = 'left' | 'right' | 'top' | 'bottom';
/** Pixels: one for every side, or `[top & bottom, sides]`, `[top, sides, bottom]`, `[top, right, bottom, left]` as in CSS. */
export type AnnotationPadding = number | [number] | [number, number] | [number, number, number] | [number, number, number, number];

export interface AnnotationConfigBase {
  /** Animate the drawing. Default true. */
  animate?: boolean;
  /** Milliseconds for the whole annotation, every line and pass. Default 800. */
  animationDuration?: number;
  /** Ink colour. Default `currentColor`. */
  color?: string;
  /** Pen width. Default 2, as rough-notation draws (its README says 1). `highlight` uses 95% of the line height. */
  strokeWidth?: number;
  /** Space between the element and the marks. Default 5. */
  padding?: AnnotationPadding;
  /** Passes of the pen: back and forth for lines, times round for a box or circle. Default 2. */
  iterations?: number;
  /** For `bracket`: which sides. Default `'right'`. */
  brackets?: BracketType | BracketType[];
}

export interface AnnotationConfig extends AnnotationConfigBase {
  type: AnnotationType;
  /** Inline text: annotate each line box on its own (`getClientRects()`). Default false. */
  multiline?: boolean;
  /** Start from the right. Default false. */
  rtl?: boolean;
  /** svg-scroll-draw: after show(), the scroll draws it through the window (`start` to `end`), and scrolling back undraws it. Default false. */
  scroll?: boolean;
  /** svg-scroll-draw: where the scroll window starts, as `trigger.start` elsewhere in the library. Default `'top 85%'`. */
  start?: string;
  /** svg-scroll-draw: where the scroll window ends. Default `'center center'`. */
  end?: string;
  /** svg-scroll-draw, with `scroll`: stay drawn once drawn. Default false. */
  once?: boolean;
  /** svg-scroll-draw: the same seed always draws the same wobble. Default: a new one per annotation, like rough-notation. */
  seed?: number;
  /** svg-scroll-draw: how far the pen wanders, 0 (ruled lines) to about 3. Default 1. */
  roughness?: number;
}

export interface Annotation extends AnnotationConfigBase {
  /** False after hide() (or before the first show()); true otherwise, after remove() too, as in rough-notation. */
  isShowing(): boolean;
  /** Draw it (animated unless `animate: false`); called again while showing, redraw it where the element is now, at once. */
  show(): void;
  /** Take the marks away at once. show() draws them again. */
  hide(): void;
  /** Take the `<svg>` out and stop following the element. The annotation is done. */
  remove(): void;
}

export interface AnnotationGroup {
  /** Show every annotation, each starting when the one before it has finished. */
  show(): void;
  hide(): void;
}

/* rough-notation's own type names, so a TypeScript project switching the import keeps compiling. */
export type RoughAnnotationType = AnnotationType;
export type RoughPadding = AnnotationPadding;
export type RoughAnnotationConfigBase = AnnotationConfigBase;
export type RoughAnnotationConfig = AnnotationConfig;
export type RoughAnnotation = Annotation;
export type RoughAnnotationGroup = AnnotationGroup;

/** The group delay, as rough-notation keeps it: set by annotationGroup(), read when drawing. */
type Internal = Annotation & { _animationDelay: number };
type Box = { x: number; y: number; w: number; h: number };

const SVG_NS = 'http://www.w3.org/2000/svg';
const DURATION = 800;

const f = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** A small seeded generator (mulberry32). */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `padding` as [top, right, bottom, left]. */
function sides(p?: AnnotationPadding): number[] {
  if (typeof p == 'number') return [p, p, p, p];
  if (Array.isArray(p) && p.length) {
    const [t, r = t, b = t, l = r] = p;
    return [t, r, b, l];
  }
  return [5, 5, 5, 5];
}

/** One pen stroke: the ends land a little off, and the middle bows to one side. */
function stroke(x1: number, y1: number, x2: number, y2: number, k: number, rnd: () => number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const wander = Math.min(2, len / 10) * k;
  const bow = (rnd() * 2 - 1) * len * 0.015 * k;
  const at = (t: number, b: number) =>
    `${f(x1 + dx * t - (dy / len) * b + (rnd() - 0.5) * wander)} ${f(y1 + dy * t + (dx / len) * b + (rnd() - 0.5) * wander)}`;
  return `M${at(0, 0)}C${at(0.3 + rnd() * 0.1, bow)} ${at(0.65 + rnd() * 0.1, bow * (0.6 + rnd() * 0.4))} ${at(1, 0)}`;
}

/** A loop round an ellipse: from the upper left, a little over once round, ending just outside where it began. */
function ring(cx: number, cy: number, rx: number, ry: number, k: number, rnd: () => number): string {
  const n = 12;
  const from = -Math.PI * (0.55 + rnd() * 0.3);
  const step = (Math.PI * 2 * (1.06 + rnd() * 0.08)) / n;
  const grow = (0.02 + rnd() * 0.06) * k;
  const pts: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const s = 1 + (i / n - 0.5) * grow + (rnd() - 0.5) * 0.04 * k;
    pts.push([cx + Math.cos(from + step * i) * rx * s, cy + Math.sin(from + step * i) * ry * s]);
  }
  // Catmull-Rom through the points, as cubic Béziers.
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

/** The strokes for one box, in pen order: as many, and in the same order, as rough-notation draws. */
function shapes(c: AnnotationConfig, { x, y, w, h }: Box, [pt, pr, pb, pl]: number[], rnd: () => number): string[] {
  const out: string[] = [];
  const k = c.roughness ?? 1;
  const it = c.iterations || 2;
  const right = x + w;
  const bottom = y + h;
  const line = (x1: number, y1: number, x2: number, y2: number, kk = k) => out.push(stroke(x1, y1, x2, y2, kk, rnd));
  /** Passes back and forth, the first from the left (from the right with rtl). */
  const passes = (x1: number, y1: number, x2: number, y2: number, kk?: number) => {
    for (let i = c.rtl ? 1 : 0, n = i + it; i < n; i++) i % 2 ? line(x2, y2, x1, y1, kk) : line(x1, y1, x2, y2, kk);
  };
  switch (c.type) {
    case 'underline':
      passes(x, bottom + pb, right, bottom + pb);
      break;
    case 'strike-through':
      passes(x, y + h / 2, right, y + h / 2);
      break;
    case 'highlight':
      passes(x, y + h / 2, right, y + h / 2, k * 2);
      break;
    case 'crossed-off':
      passes(x, y, right, bottom);
      passes(right, y, x, bottom);
      break;
    case 'box': {
      const [l, t, r, b] = [x - pl, y - pt, right + pr, bottom + pb];
      for (let i = 0; i < it; i++) {
        line(l, t, r, t);
        line(r, t, r, b);
        line(r, b, l, b);
        line(l, b, l, t);
      }
      break;
    }
    case 'circle': {
      const W = w + pl + pr;
      const H = h + pt + pb;
      for (let i = 0; i < it; i++) out.push(ring(x - pl + W / 2, y - pt + H / 2, W / 2, H / 2, k, rnd));
      break;
    }
    case 'bracket': {
      const [l, t, r, b] = [x - pl * 2, y - pt * 2, right + pr * 2, bottom + pb * 2];
      for (const side of ([] as BracketType[]).concat(c.brackets || 'right')) {
        const p =
          side == 'left' ? [x, t, l, t, l, b, x, b]
          : side == 'right' ? [right, t, r, t, r, b, right, b]
          : side == 'top' ? [l, y, l, t, r, t, r, y]
          : side == 'bottom' ? [l, bottom, l, b, r, b, r, bottom]
          : [];
        for (let i = 0; i + 3 < p.length; i += 2) line(p[i], p[i + 1], p[i + 2], p[i + 3]);
      }
    }
  }
  return out;
}

/**
 * Annotate `element`. Nothing is drawn until show(). rough-notation's
 * `annotate()`: an `<svg class="rough-annotation">` goes in beside the element
 * now (it needs a parent), and the config's style fields are live properties
 * on the result (`a.color = 'red'` redraws a showing annotation).
 */
export function annotate(element: HTMLElement, config: AnnotationConfig): Annotation {
  const c = { ...config };
  const seed = c.seed ?? (Math.random() * 2 ** 31) | 0;
  /** rough-notation's states: 0 unattached, 1 not showing, 2 showing. */
  let state = 0;
  let svg: SVGSVGElement | undefined;
  /** Each stroke: its path, its length, and when it starts and how long it takes, in ms of the run. */
  let strokes: Array<[SVGPathElement, number, number, number]> = [];
  let total = 0;
  let sizes = '';
  let gate: FrameGate | undefined;
  let progress = 0;
  let pending = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let off: Array<() => void> = [];

  const clear = () => svg?.replaceChildren();
  const stop = () => {
    gate?.off();
    gate = undefined;
  };

  /** Where the element's boxes are, from the svg's own corner. */
  const boxes = (): Box[] => {
    const o = svg!.getBoundingClientRect();
    return Array.from(c.multiline ? element.getClientRects() : [element.getBoundingClientRect()], (r) => ({
      x: r.left - o.left,
      y: r.top - o.top,
      w: r.width,
      h: r.height,
    }));
  };
  const key = (bs: Box[]) => bs.map((b) => [b.x, b.y, b.w, b.h].map(Math.round)).join(' ');

  /** The scroll's progress drawn: each stroke from its start to its end in the run, one pen speed. */
  const paint = (p: number) => {
    for (const [path, len, at, dur] of strokes) {
      path.style.strokeDashoffset = String(len * (1 - clamp(dur ? (p * total - at) / dur : +(p * total >= at))));
    }
  };

  function scrollGate(): void {
    const from = parseTrigger(c.start || 'top 85%');
    const to = parseTrigger(c.end || 'center center');
    let tStart = 0;
    let tEnd = 0;
    const at = () => computeProgress(scrollY, tStart, tEnd, 1);
    const measure = () => {
      ({ tStart, tEnd } = computeTriggers(element.getBoundingClientRect(), scrollY, innerHeight, from, to));
    };
    measure();
    progress = at();
    gate = frameGate(window, [element], at, () => paint((progress = c.once ? Math.max(progress, at()) : at())), measure);
  }

  function render(animated: boolean): void {
    const bs = boxes();
    sizes = key(bs);
    const still = c.animate === false || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const width = bs.reduce((n, b) => n + b.w, 0);
    const duration = c.animationDuration || DURATION;
    const pad = sides(c.padding);
    strokes = [];
    total = 0;
    bs.forEach((b, i) => {
      const share = width ? (duration * b.w) / width : duration / bs.length;
      const paths = shapes(c, b, pad, random(seed + i)).map((d) => {
        const p = svg!.appendChild(document.createElementNS(SVG_NS, 'path'));
        p.setAttribute('d', d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', c.color || 'currentColor');
        p.setAttribute('stroke-width', String(c.type == 'highlight' ? b.h * 0.95 : c.strokeWidth || 2));
        return p;
      });
      const lens = paths.map((p) => p.getTotalLength?.() || 0);
      const sum = lens.reduce((n, l) => n + l, 0);
      paths.forEach((p, j) => {
        const dur = sum ? (share * lens[j]) / sum : share / paths.length;
        strokes.push([p, lens[j], total, dur]);
        total += dur;
      });
    });
    if (still || !(animated || c.scroll)) return stop();
    for (const [p, len, at, dur] of strokes) {
      // The line, then a gap twice as long (core/dash).
      p.style.strokeDasharray = `${len} ${len * 2}`;
      if (!c.scroll) {
        p.animate?.(
          { strokeDashoffset: [len, 0] },
          { duration: dur, delay: self._animationDelay + at, easing: 'ease-out', fill: 'both' },
        );
      }
    }
    if (c.scroll) {
      if (!gate) scrollGate();
      paint(progress);
    }
  }

  /** Redraw a showing annotation at once, where the element is now. */
  const redraw = () => {
    clear();
    render(false);
  };
  const relayout = () => {
    clearTimeout(timer);
    timer = setTimeout(() => state == 2 && key(boxes()) != sizes && redraw(), 150);
  };
  const refresh = () => {
    if (state == 2 && !pending) {
      pending = 1;
      Promise.resolve().then(() => {
        pending = 0;
        if (state == 2) self.show();
      });
    }
  };

  const self = {
    _animationDelay: 0,
    isShowing: () => state != 1,
    show() {
      if (!svg) return;
      if (state == 2) redraw();
      else render(true);
      state = 2;
    },
    hide() {
      stop();
      clear();
      state = 1;
    },
    remove() {
      stop();
      svg?.remove();
      svg = undefined;
      state = 0;
      off.forEach((fn) => fn());
      off = [];
    },
  } as Internal;
  // The config's style fields, live. The first four redraw a showing annotation (on a microtask, once).
  (['color', 'strokeWidth', 'padding', 'brackets', 'animate', 'animationDuration', 'iterations'] as const).forEach((name, i) =>
    Object.defineProperty(self, name, {
      enumerable: true,
      get: () => c[name],
      set(v) {
        if (c[name] !== v) {
          (c as Record<string, unknown>)[name] = v;
          if (i < 4) refresh();
        }
      },
    }),
  );

  if (typeof document != 'undefined' && element?.parentElement) {
    svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'rough-annotation');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;top:0;left:0;overflow:visible;pointer-events:none;width:100px;height:100px';
    // A highlight goes under the text: before it, with the element positioned so it paints on top.
    const under = c.type == 'highlight';
    element.insertAdjacentElement(under ? 'beforebegin' : 'afterend', svg);
    if (under && (getComputedStyle(element).position || 'static') == 'static') element.style.position = 'relative';
    state = 1;
    const fonts = document.fonts;
    addEventListener('resize', relayout, { passive: true });
    fonts?.addEventListener('loadingdone', relayout);
    off = [
      watchLayout([element], relayout),
      // Reduced motion turned on mid-draw: finish now.
      watchReducedMotion((reduced) => reduced && state == 2 && redraw()),
      () => {
        removeEventListener('resize', relayout);
        fonts?.removeEventListener('loadingdone', relayout);
        clearTimeout(timer);
      },
    ];
  }
  return self;
}

/**
 * Play annotations one after another: each one's animation waits for the
 * durations of those before it. As in rough-notation, the wait stays with the
 * annotation, so showing it alone later waits too.
 */
export function annotationGroup(annotations: Annotation[]): AnnotationGroup {
  let delay = 0;
  for (const a of annotations) {
    (a as Internal)._animationDelay = delay;
    delay += a.animationDuration === 0 ? 0 : a.animationDuration || DURATION;
  }
  const list = [...annotations];
  return {
    show: () => list.forEach((a) => a.show()),
    hide: () => list.forEach((a) => a.hide()),
  };
}
