/**
 * `svg-scroll-draw/scrollama`: scrollytelling steps, a drop-in for scrollama 3,
 * that can also draw SVG as each step scrolls past.
 *
 *   import scrollama from 'svg-scroll-draw/scrollama';
 *   scrollama()
 *     .setup({ step: '.step', offset: 0.5, progress: true })
 *     .onStepEnter(({ element, index, direction }) => {})
 *     .onStepExit(({ element, index, direction }) => {})
 *     .onStepProgress(({ element, index, progress }) => {});
 *
 * scrollama 3.2.0's API, names, defaults and callbacks. A step is entered
 * while it holds the offset line (`offset`: 0.5 is halfway down the viewport,
 * `'200px'` is 200px down; a step's `data-offset` overrides it), and its
 * progress runs from 0 when its top reaches the line to 1 when its bottom
 * does: in the library's terms, a trigger window from `top <offset>` to
 * `bottom <offset>`. scrollama finds both with IntersectionObservers; this
 * reads where the steps are on each frame of the library's frame gate (frames
 * only while the page scrolls or its layout moves) and reproduces what those
 * observers report, in the order WebKit delivers them: the enters and exits in
 * step order, then the progress, only when it crosses a `threshold`-pixel
 * mark, a 1 (or 0) just before an exit, nothing for steps a jump goes straight
 * past, and the direction of the last scroll.
 *
 * Ours on top: `draw`. A step with `data-draw="<selector>"` draws those SVG
 * shapes across its own progress, and the `draw` option names shapes the steps
 * draw together, each step its equal share, so a route can be drawn stop by
 * stop. Drawing follows the scroll, not the callbacks: a jump past three steps
 * leaves their shapes drawn. Under `prefers-reduced-motion: reduce` shapes are
 * shown drawn (turned on mid-visit, at once); the callbacks fire as ever.
 *
 * No DOM at import; without a document setup() does nothing.
 */
import { frameGate, type FrameGate } from '../core/frame-gate';
import { watchLayout } from '../core/layout-watch';
import { computeProgress } from '../core/trigger';
import { watchReducedMotion } from '../core/motion-watch';
import { warn } from '../core/env';

// ── Types ─────────────────────────────────────────────────────────────────────

export type ScrollamaDirection = 'up' | 'down';
/** scrollama's offset type, widened: any fraction from 0 to 1. */
export type DecimalType = number;
/** What setup() takes for steps and for `draw`: a selector, an element, or a list of them. */
export type StepTarget = string | Element | ArrayLike<Element>;

export interface ScrollamaOptions {
  /** The step elements: a selector, an element, or a list (NodeList, array). Required. */
  step: StepTarget;
  /** Where the line is: 0 (top) to 1 (bottom) of the viewport, or `'200px'`. A step's `data-offset` wins. Default 0.5. */
  offset?: DecimalType | string;
  /** Report progress through each step to onStepProgress. Default false. */
  progress?: boolean;
  /** Pixels of scroll between progress reports. Default 4. */
  threshold?: number;
  /** onStepEnter fires only the first time each step is entered (exits still fire). Default false. */
  once?: boolean;
  /** Mark the offset line on the page. Default false. */
  debug?: boolean;
  /** Where to look for a `step` selector (a shadow root, say). Default `document`. */
  parent?: ParentNode;
  /** The element that scrolls, when the story scrolls inside one rather than the page. */
  container?: HTMLElement;
  /** Measure `offset` from the top of this element rather than the viewport's. */
  root?: Element | Document | null;
  /** svg-scroll-draw: SVG shapes the steps draw together, each step its equal share. A `<g>` or `<svg>` draws every shape in it. */
  draw?: StepTarget;
}

export interface CallbackResponse {
  element: HTMLElement;
  index: number;
  /** `'down'` or `'up'`; undefined only for a step already entered when a page loads at the very top, as in scrollama. */
  direction: ScrollamaDirection;
}

export interface ProgressCallbackResponse extends CallbackResponse {
  /** 0 when the step's top is on the offset line, 1 when its bottom is. */
  progress: number;
}

export type StepCallback = (response: CallbackResponse) => void;
export type StepProgressCallback = (response: ProgressCallbackResponse) => void;

export interface ScrollamaInstance {
  setup(options: ScrollamaOptions): ScrollamaInstance;
  onStepEnter(callback: StepCallback): ScrollamaInstance;
  onStepExit(callback: StepCallback): ScrollamaInstance;
  onStepProgress(callback: StepProgressCallback): ScrollamaInstance;
  /** Measure the steps again now. Layout changes and window resizes are followed without it. */
  resize(): ScrollamaInstance;
  enable(): ScrollamaInstance;
  disable(): ScrollamaInstance;
  /** Stop, and drop the callbacks. Drawn shapes go back as they were. */
  destroy(): ScrollamaInstance;
  /** The offset (a fraction, or pixels for a `'px'` offset), or set it. */
  offset(): number;
  offset(value: DecimalType | string): ScrollamaInstance;
  /** The same as offset(): the name scrollama's README and types give it. */
  offsetTrigger(): number;
  offsetTrigger(value: DecimalType | string): ScrollamaInstance;
}

/** [value, in pixels]. */
type Offset = [number, boolean];
/** A shape a step draws: the element, its length, and its own inline dash to give back. */
type Ink = [SVGGeometryElement, number, string, string];

interface Step {
  el: HTMLElement;
  i: number;
  off: Offset | null;
  /** Where the line is through the step, from its top (0) to its bottom (1), at the last frame. */
  p: number;
  h: number;
  /** Progress marks: one every `threshold` px. */
  n: number;
  /** The progress band's last mark, as an IntersectionObserver keeps its threshold index: -1 before any. */
  k: number;
  state?: 'enter' | 'exit';
  progress: number;
  ink: Ink[];
  /** How much of `ink` is drawn: -1 for none painted yet. */
  d: number;
}

const SHAPES = 'path,line,polyline,polygon,rect,circle,ellipse';
const noop = () => {};
const err = (msg: string) => warn(`scrollama: ${msg}`);

function parseOffset(x: unknown): Offset | null {
  if (typeof x == 'string' && x.indexOf('px') > 0) {
    const v = +x.replace('px', '');
    if (!isNaN(v)) return [v, true];
    err("offset must be in 'px' format; using 0.5");
    return [0.5, false];
  }
  const v = +(x as number);
  if (isNaN(v)) return null;
  if (v < 0 || v > 1) err('offset must be from 0 to 1');
  return [Math.min(Math.max(0, v), 1), false];
}

function select(t: StepTarget | null | undefined, parent: ParentNode = document): HTMLElement[] {
  return typeof t == 'string'
    ? Array.from(parent.querySelectorAll<HTMLElement>(t))
    : t instanceof Element
      ? [t as HTMLElement]
      : t
        ? Array.from(t as ArrayLike<HTMLElement>)
        : [];
}

/*
 * The shapes to draw for a target, each with its length and the inline dash it
 * had. The length and the dash are core/geometry's and core/dash's (a
 * `pathLength` is the length; the gap is twice the line, so an undrawn round cap
 * paints nothing), written here: importing those two files would move them out
 * of the chunks the engine entries share, and every other entry would change size.
 */
const inks = (t: StepTarget | undefined): Ink[] =>
  select(t)
    .flatMap((el) => (el.matches(SHAPES) ? [el] : Array.from(el.querySelectorAll(SHAPES))))
    .map((el) => {
      const g = el as unknown as SVGGeometryElement;
      const len = parseFloat(g.getAttribute('pathLength') || '') || g.getTotalLength();
      const ink: Ink = [g, len, g.style.strokeDasharray, g.style.strokeDashoffset];
      g.style.strokeDasharray = `${len} ${len * 2}`;
      return ink;
    });

// ── scrollama() ───────────────────────────────────────────────────────────────

function scrollama(): ScrollamaInstance {
  let steps: Step[] = [];
  let cb: { enter: StepCallback; exit: StepCallback; progress: StepProgressCallback };
  let excluded: boolean[];
  let opts: ScrollamaOptions = { step: [] };
  let off: Offset = [0.5, false];
  let threshold = 4;
  let root: Element | null = null;
  /** What scrolls: the container, else the root. */
  let box: Element | null = null;
  let gate: FrameGate | undefined;
  let last = 0;
  let dir: ScrollamaDirection | undefined;
  let story: Ink[] = [];
  let storyD = -1;
  let reduced = false;
  let unwatch = noop;
  let unlayout = noop;
  let marks: HTMLElement[] = [];

  const reset = () => {
    cb = { enter: noop, exit: noop, progress: noop };
    excluded = [];
  };
  reset();

  /** The scroll, for the direction: the page's (unless the line rides on a root) plus the box's. */
  const pos = () => (root ? 0 : scrollY) + (box ? box.scrollTop : 0);
  const kick = () => gate?.hold(false);

  /** Where each step's line is, in the viewport: the root's top (or 0) plus the offset. */
  const lines = () => {
    const r = root?.getBoundingClientRect();
    const top = r ? r.top + root!.clientTop : 0;
    return steps.map((s) => {
      const [v, px] = s.off || off;
      return [top + (px ? v : v * innerHeight), v, px] as const;
    });
  };

  /*
   * Where every step is, read live each frame, as scrollama's observers read
   * it. Windows measured once and kept, the frame gate's usual way, go stale
   * for the 150ms a re-measure waits: content growing above the story scrolls
   * the page with it (scroll anchoring), and with stale windows a step was
   * entered and left that never held the line. A few rect reads a frame.
   */
  const measure = () =>
    lines().forEach(([line], i) => {
      const s = steps[i];
      const r = s.el.getBoundingClientRect();
      s.h = r.height;
      s.p = s.h ? (line - r.top) / s.h : line < r.top ? -1 : 2;
      s.n = Math.ceil(s.h / threshold);
    });

  /** The debug marks: a dashed line, labelled, at each offset in use. */
  const mark = () => {
    marks.forEach((m) => m.remove());
    marks = [];
    const seen: Record<string, 1> = {};
    if (opts.debug)
      for (const [line, v, px] of lines()) {
        if (seen[line]) continue;
        seen[line] = 1;
        const m = document.body.appendChild(document.createElement('div'));
        m.className = 'scrollama__debug-offset';
        m.style.cssText = `position:fixed;left:0;right:0;top:${line}px;border-top:2px dashed;z-index:9999;pointer-events:none;font:12px monospace`;
        m.textContent = `trigger: ${px ? v + 'px' : v}`;
        marks.push(m);
      }
  };

  const notify = (s: Step, progress: number) => {
    s.progress = progress;
    cb.progress({ element: s.el, index: s.i, progress, direction: dir! });
  };

  /** Draw `ink` to `d` (all of it under reduced motion, never back with `once`); the amount painted. */
  const put = (ink: Ink[], was: number, d: number) => {
    d = reduced ? 1 : opts.once && was > d ? was : Math.min(1, Math.max(0, d));
    if (d != was) for (const [g, len] of ink) g.style.strokeDashoffset = String(len * (1 - d));
    return d;
  };
  const draw = () => {
    let sum = 0;
    for (const s of steps) {
      // The step's trigger window, `top <offset>` to `bottom <offset>`, in the library's own arithmetic.
      const p = computeProgress(s.p, 0, 1, 1);
      sum += p;
      if (s.ink.length) s.d = put(s.ink, s.d, p);
    }
    if (story.length) storyD = put(story, storyD, sum / steps.length);
  };

  const frame = () => {
    const y = pos();
    if (y != last) dir = y > last ? 'down' : 'up';
    last = y;
    measure();
    // Enters and exits, in step order, as each step's observer reports in turn.
    for (const s of steps) {
      const { el: element, i: index, p } = s;
      if (p >= 0 && p <= 1) {
        if (s.state == 'enter') continue;
        s.state = 'enter';
        if (!excluded[index]) cb.enter({ element, index, direction: dir! });
        if (opts.once) excluded[index] = true;
      } else if (s.state == 'enter') {
        if (opts.progress) {
          if (dir == 'down' && s.progress < 1) notify(s, 1);
          else if (dir == 'up' && s.progress > 0) notify(s, 0);
        }
        s.state = 'exit';
        cb.exit({ element, index, direction: dir! });
      }
    }
    // Then progress: the band from the line up one step height, reported when
    // the share of the step inside it crosses a mark, and only while entered.
    if (opts.progress) {
      for (const s of steps) {
        const p = s.p;
        const k = p >= 0 && p <= 2 ? Math.floor((p > 1 ? 2 - p : p) * s.n) + 1 : 0;
        if (k != s.k && (s.k = k) && s.state == 'enter') notify(s, p);
      }
    }
    draw();
  };

  const restore = () => {
    for (const [g, , dash, offset] of [...story, ...steps.flatMap((s) => s.ink)]) {
      g.style.strokeDasharray = dash;
      g.style.strokeDashoffset = offset;
    }
    story = [];
    steps.forEach((s) => (s.ink = []));
    marks.forEach((m) => m.remove());
    marks = [];
  };

  const S = {} as ScrollamaInstance;

  S.setup = (options) => {
    S.disable();
    restore();
    if (typeof document == 'undefined') return S;
    const { offset = 0.5, threshold: t = 4, parent, container, root: r = null } = (opts = options);
    steps = select(options.step, parent).map((el, i) => {
      el.setAttribute('data-scrollama-index', String(i));
      return { el, i, off: parseOffset(el.dataset.offset), p: 0, h: 0, n: 0, k: -1, progress: 0, ink: inks(el.dataset.draw), d: -1 };
    });
    if (!steps.length) {
      err('no step elements');
      return S;
    }
    threshold = Math.max(1, +t || 4);
    off = parseOffset(offset) || [0.5, false];
    // `root: document`, as scrollama's iframe example passes it, is the viewport.
    root = r && 'getBoundingClientRect' in r ? r : null;
    box = container || root;
    story = inks(options.draw);
    storyD = -1;
    last = 0;
    dir = undefined;
    reset();
    reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return S.enable();
  };

  S.enable = () => {
    if (gate || !steps.length) return S;
    const els = steps.map((s) => s.el);
    measure();
    mark();
    // Painted now, not on the first frame: drawn shapes never flash in whole.
    draw();
    // Frames on scroll; and on a resize or a layout change, which can move the lines under a still page.
    gate = frameGate(box || window, els, () => -1 - pos(), frame, () => (mark(), kick()));
    unlayout = watchLayout(els, kick);
    // A story in a box on a scrolling page moves under the line with the page too.
    if (box && !root) addEventListener('scroll', kick, { passive: true });
    unwatch = watchReducedMotion((on) => on && ((reduced = true), draw()));
    return S;
  };

  S.disable = () => {
    if (gate) {
      gate.off();
      gate = undefined;
      removeEventListener('scroll', kick);
      unwatch();
      unlayout();
    }
    return S;
  };

  S.destroy = () => {
    S.disable();
    reset();
    restore();
    return S;
  };

  S.resize = () => {
    if (gate) gate.remeasure();
    return S;
  };

  S.offset = ((x?: DecimalType | string) => {
    if (x == null) return off[0];
    off = parseOffset(x) || [0.5, false];
    if (gate) gate.remeasure();
    return S;
  }) as ScrollamaInstance['offset'];
  S.offsetTrigger = S.offset;

  const on = (key: keyof typeof cb) => (f: never) => {
    if (typeof f == 'function') cb[key] = f;
    else err('a step callback must be a function');
    return S;
  };
  S.onStepEnter = on('enter');
  S.onStepExit = on('exit');
  S.onStepProgress = on('progress');

  return S;
}

/* scrollama's own type names under its namespace, so `scrollama.ScrollamaInstance` keeps compiling. */
type Options = ScrollamaOptions;
type Instance = ScrollamaInstance;
type Response = CallbackResponse;
type ProgressResponse = ProgressCallbackResponse;
type Callback = StepCallback;
type ProgressCallback = StepProgressCallback;
type Decimal = DecimalType;
// eslint-disable-next-line @typescript-eslint/no-namespace
declare namespace scrollama {
  export type ScrollamaOptions = Options;
  export type ScrollamaInstance = Instance;
  export type CallbackResponse = Response;
  export type ProgressCallbackResponse = ProgressResponse;
  export type StepCallback = Callback;
  export type StepProgressCallback = ProgressCallback;
  export type DecimalType = Decimal;
}

export { scrollama };
export default scrollama;
