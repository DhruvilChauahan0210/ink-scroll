/**
 * `svg-scroll-draw/border`: a line that traces round any element's border,
 * following its real shape.
 *
 *   import { scrollBorder } from 'svg-scroll-draw/border';
 *   scrollBorder('.card');                                    // draws in as it scrolls into view
 *   scrollBorder('.card', { scrub: true });                   // follows the scroll, both ways
 *   scrollBorder('button', { mode: 'hover', color: '#e11' }); // draws on hover or focus
 *   scrollBorder('.plan', { mode: 'beam', color: ['#f0f', '#0ff'] }); // a beam runs round it
 *
 * An `<svg data-scroll-border aria-hidden="true">` goes in as the element's
 * first child, absolutely positioned over its border box with
 * `pointer-events: none`, so nothing moves and nothing stops being clickable
 * (a `position: static` element is made `relative` to hold it, and put back
 * on destroy). First, not last: Tailwind 4's `space-y-*` and `divide-y-*`
 * style every child but the last, so a last child would hand the real last
 * one a margin. A framework that replaces the element's text (React does, for
 * a lone text child) takes the svg with it; it goes straight back in. The outline is the border box with its `border-radius`, every
 * corner its own and elliptical ones too (./geometry), re-read when the
 * element or the page around it changes size.
 *
 * Under `prefers-reduced-motion: reduce` the outline is shown finished (on
 * hover, at once) and a beam is off; turned on mid-visit, the same then. No
 * DOM at import; without a window scrollBorder() returns an inert instance.
 */
import { frameGate } from '../core/frame-gate';
import { watchReducedMotion } from '../core/motion-watch';
import { parseTrigger, computeTriggers, computeProgress } from '../core/trigger';
import { dashFor } from '../core/dash';
import { warn } from '../core/env';
import type { ScrollDrawInstance, TriggerConfig } from '../core/types';
import { borderPath, parseRadius, type BorderStart } from './geometry';

export { borderPath, parseRadius, fitRadii, BORDER_STARTS } from './geometry';
export type { BorderBox, BorderCorner, BorderPathOptions, BorderStart } from './geometry';

/**
 * `'draw'` draws the outline in as the element scrolls into view (or with the
 * scroll, `scrub`); `'hover'` draws it while the element is hovered or holds
 * focus, and undraws it after; `'beam'` runs a short stretch of it round and
 * round.
 */
export type BorderMode = 'draw' | 'hover' | 'beam';

/**
 * Where the line runs: `'inside'` the element's CSS border (in its padding
 * box, where an `overflow: hidden` card does not clip it), `'on'` the middle
 * of that border, or `'outside'` the border box. A number is px from the
 * border box's outer edge to the middle of the line, inward.
 */
export type BorderInset = 'inside' | 'on' | 'outside' | number;

export interface ScrollBorderOptions {
  /** Default `'draw'`. */
  mode?: BorderMode;
  /** Ink: a colour, or a list for a gradient from the top-left corner to the bottom-right. Default `currentColor`. */
  color?: string | string[];
  /** Line width in px. Default 2. */
  width?: number;
  /** The corner, or middle of a side, the line starts from. Default `'top-left'`. */
  start?: BorderStart;
  /** Default `'clockwise'`. */
  direction?: 'clockwise' | 'counterclockwise';
  /** Default `'inside'`. */
  inset?: BorderInset;
  /** Milliseconds to draw the whole outline: 1000 for `draw`, 400 for `hover`. */
  duration?: number;
  /** A CSS easing for timed drawing. Default `'ease-out'`. */
  easing?: string;
  /** `draw`: the scroll draws it through the trigger window, and scrolling back undraws it. Default false. */
  scrub?: boolean;
  /**
   * `draw`: the scroll window on the element. It draws in when its top passes
   * `start`; with `scrub`, through to `end`. Default `{ start: 'top 85%', end: 'center center' }`.
   */
  trigger?: TriggerConfig;
  /** `draw`: stay drawn once drawn. Default false: scrolled back out below, it undraws, to draw again. */
  once?: boolean;
  /** A hand-drawn wobble, as `svg-scroll-draw/annotate`'s: px the pen wanders at 1, about 0–3. Default 0. */
  roughness?: number;
  /** The same seed always draws the same wobble. Default: a new one per element. */
  seed?: number;
  /** `beam`: its length, as a share of the outline (up to 1) or in px (over 1). Default 0.2. */
  beamLength?: number;
  /** `beam`: px per second. Default 240. */
  speed?: number;
}

export interface ScrollBorderInstance extends ScrollDrawInstance {
  /** Re-read the element's box and the scroll window now. */
  refresh(): void;
}

const no = () => {};
const NOOP: ScrollBorderInstance = { destroy: no, replay: no, pause: no, resume: no, seek: no, refresh: no, getProgress: () => 0 };
const SVG = 'http://www.w3.org/2000/svg';
const EVENTS = ['pointerenter', 'pointerleave', 'focusin', 'focusout'];
/** Elements this made `position: relative`: how many borders they hold, and the inline position to put back. */
const held = new WeakMap<HTMLElement, [number, string]>();
let uid = 0;

/** An SVG element with its attributes, appended to `parent` if one is given. */
function make(parent: Element | 0, name: string, attrs: Record<string, unknown>): SVGElement {
  const node = document.createElementNS(SVG, name);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  if (parent) parent.appendChild(node);
  return node;
}

/**
 * Trace `element`'s border (an element or a selector). Returns the instance: `pause`, `resume`, `seek`
 * (drawn share, or where the beam is round its lap), `replay`, `getProgress`,
 * `refresh` and `destroy`, which takes the `<svg>` out and puts the element
 * back as it was.
 */
export function scrollBorder(element: string | Element, o: ScrollBorderOptions = {}): ScrollBorderInstance {
  if (typeof window === 'undefined') return NOOP;
  const el = (typeof element === 'string' ? document.querySelector(element) : element) as HTMLElement | null;
  const mode = o.mode || 'draw';
  const hover = mode == 'hover';
  const beam = mode == 'beam';
  let reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // A replaced element paints no children: wrap it, and trace the wrapper.
  if (!el || /^(img|input|textarea|select|video|canvas|iframe)$/.test(el.localName)) {
    warn('scrollBorder: needs an element that can hold an <svg>:', element);
    return NOOP;
  }
  // Under reduced motion a beam is off: nothing goes in.
  if (reduced && beam) return NOOP;
  const scrub = !hover && !beam && o.scrub;
  const lineWidth = o.width ?? 2;
  const duration = o.duration ?? (hover ? 400 : 1000);
  const seed = o.seed ?? (Math.random() * 2 ** 31) | 0;
  const from = parseTrigger(o.trigger?.start || 'top 85%');
  const to = parseTrigger(o.trigger?.end || 'center center');
  const colors = o.color;

  const style = el.style;
  let hold = held.get(el);
  if (!hold && (getComputedStyle(el).position || 'static') == 'static') {
    hold = [0, style.position];
    style.position = 'relative';
  }
  if (hold) held.set(el, ((hold[0] += 1), hold));
  const svg = make(0, 'svg', { 'aria-hidden': true, 'data-scroll-border': mode });
  /**
   * Over the border box, out of the flow: placed before it goes in, or an
   * element sized by its content grows round it for the first measure. Its
   * box is set in full, so a `> *` rule (a reset, Tailwind's `*:` variants)
   * cannot pad, shift or shrink it.
   */
  const place = (left: number, top: number, w: number, h: number) => {
    svg.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${w}px;height:${h}px;margin:0;padding:0;border:0;max-width:none;overflow:visible;pointer-events:none`;
  };
  place(0, 0, 0, 0);
  const attach = () => svg.parentNode || el.prepend(svg);
  attach();
  // Taken out with the element's text: put back.
  const keep = new MutationObserver(attach);
  keep.observe(el, { childList: true });
  const detach = () => {
    keep.disconnect();
    svg.remove();
  };
  let stroke = colors || 'currentColor';
  if (Array.isArray(colors)) {
    // A gradient across the box, corner to corner: percentages of the svg, which is the border box.
    const id = 'scroll-border-' + ++uid;
    stroke = `url(#${id})`;
    const g = make(svg, 'linearGradient', { id, gradientUnits: 'userSpaceOnUse', x2: '100%', y2: '100%' });
    colors.forEach((c, i) => make(g, 'stop', { offset: i / (colors.length - 1 || 1), 'stop-color': c }));
  }
  const path = make(svg, 'path', { fill: 'none', stroke, 'stroke-width': lineWidth, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) as SVGPathElement;

  let len = 0;
  let key = '';
  let tStart = 0;
  let tEnd = 0;
  let anim: Animation | undefined;
  /** One beam lap, in ms. */
  let lap = 1;
  /** Where the line is headed in draw and hover modes: 1 drawn, 0 not. */
  let target = +(reduced && !hover);
  /** With `scrub`, how far the scroll has drawn it. */
  let progress = target;
  let hovered = hover && el.matches(':hover');
  let focused = hover && el.contains(document.activeElement);

  /** Read the element's box; redraw the outline when it changed. */
  const shape = (): boolean => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    // The layout size: the rect's, to the subpixel, unless a transform scales it.
    const w = Math.abs(r.width - el.offsetWidth) < 1 ? r.width : el.offsetWidth;
    const h = Math.abs(r.height - el.offsetHeight) < 1 ? r.height : el.offsetHeight;
    const read = (name: string) => cs.getPropertyValue('border-' + name);
    const b = ['top', 'right', 'bottom', 'left'].map((side) => parseFloat(read(side + '-width')) || 0);
    const radii = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((corner) => parseRadius(read(corner + '-radius'), w, h));
    const next = JSON.stringify([w, h, b, radii]);
    if (next == key) return false;
    key = next;
    const inset = o.inset ?? 'inside';
    const insets = b.map((n) => (typeof inset == 'number' ? inset : inset == 'outside' ? -lineWidth / 2 : inset == 'on' ? n / 2 : n + lineWidth / 2));
    // Over the border box: its corner is the padding box's, less the border.
    place(-b[3], -b[0], w, h);
    path.setAttribute('d', borderPath({ width: w, height: h, radii, insets }, { start: o.start, direction: o.direction, roughness: o.roughness, seed, open: !beam }));
    len = path.getTotalLength();
    return true;
  };

  const paint = (p: number) => {
    path.style.strokeDashoffset = String(len * (1 - p));
  };
  /** How much is drawn now: mid-animation, what the animation shows. */
  const drawn = () => (len ? 1 - (parseFloat((anim ? getComputedStyle(path) : path.style).strokeDashoffset) || 0) / len : target);
  const phase = () => ((Number(anim?.currentTime) || 0) / lap) % 1;
  const stop = () => {
    anim?.cancel();
    anim = undefined;
  };

  /** Draw (1) or undraw (0) from wherever the line is now, in the share of `duration` that is left. */
  const go = (next: number, now?: boolean) => {
    const at = drawn();
    stop();
    paint((target = next));
    if (!now && !reduced && at != next) {
      anim = path.animate?.({ strokeDashoffset: [len * (1 - at), len * (1 - next)] }, { duration: duration * Math.abs(next - at), easing: o.easing || 'ease-out' });
    }
  };

  /** The beam: one dash, a lap long with its gap, round and round. */
  const run = (start: number) => {
    stop();
    const size = o.beamLength ?? 0.2;
    const dash = Math.min(len, size > 1 ? size : size * len);
    path.style.strokeDasharray = `${dash} ${len - dash}`;
    lap = (len / (o.speed || 240)) * 1000 || 1;
    anim = path.animate?.({ strokeDashoffset: [0, -len] }, { duration: lap, iterations: Infinity });
    if (anim) anim.currentTime = start * lap;
  };

  /** After the outline changed: the same state on the new one. */
  const apply = () => {
    if (beam) return reduced || run(phase());
    stop();
    path.style.strokeDasharray = dashFor(len);
    paint(scrub ? progress : target);
  };

  const measure = () => {
    if (shape()) apply();
    if (!hover && !beam) ({ tStart, tEnd } = computeTriggers(el.getBoundingClientRect(), scrollY, innerHeight, from, to));
  };
  const at = () => computeProgress(scrollY, tStart, tEnd, 1);
  const frame = () => {
    if (hover || beam || reduced) return;
    const p = at();
    if (scrub) paint((progress = o.once ? Math.max(progress, p) : p));
    else if (p > 0 && !target) go(1);
    else if (!p && target && !o.once) go(0, true);
  };

  const toggle = (e: Event) => {
    const type = e.type;
    if (type == 'pointerenter' || type == 'pointerleave') hovered = type == 'pointerenter';
    else focused = type == 'focusin' || el.contains((e as FocusEvent).relatedTarget as Node | null);
    if (+(hovered || focused) != target) go(+(hovered || focused));
  };

  if (hover) {
    target = +(hovered || focused);
    EVENTS.forEach((t) => el.addEventListener(t, toggle));
  }
  measure();
  const gate = frameGate(window, [el], hover || beam ? () => 0 : at, frame, measure);
  // Reduced motion turned on mid-visit: a drawing finishes, a beam goes.
  const unwatch = watchReducedMotion((on) => {
    if (!on || reduced) return;
    reduced = true;
    stop();
    if (beam) detach();
    else paint(hover ? target : (target = progress = 1));
  });

  return {
    destroy() {
      gate.off();
      unwatch();
      stop();
      EVENTS.forEach((t) => el.removeEventListener(t, toggle));
      detach();
      // The last border to go puts the position back.
      if (hold && !--hold[0]) {
        held.delete(el);
        style.position = hold[1];
        if (!el.getAttribute('style')) el.removeAttribute('style');
      }
      hold = undefined;
    },
    replay() {
      if (beam) return reduced || run(0);
      progress = 0;
      go(0, true);
      gate.hold(false);
    },
    pause() {
      gate.hold(true);
      anim?.pause();
    },
    resume() {
      gate.hold(false);
      if (anim?.playState == 'paused') anim.play();
    },
    seek(p: number) {
      p = Math.min(1, Math.max(0, p));
      gate.hold(true);
      if (!beam) {
        stop();
        paint((target = progress = p));
      } else if (anim) {
        anim.pause();
        anim.currentTime = p * lap;
      }
    },
    getProgress: () => (beam ? phase() : scrub ? progress : drawn()),
    refresh: () => gate.remeasure(),
  };
}
