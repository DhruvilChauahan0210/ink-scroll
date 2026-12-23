/**
 * `svg-scroll-draw/smooth`: smooth scrolling for the wheel, the keys and
 * in-page links, by moving the page's real scroll position.
 *
 *   import { smoothScroll } from 'svg-scroll-draw/smooth'
 *   const scroll = smoothScroll()
 *
 * Nothing is transformed and no wrapper is needed, so sticky boxes, CSS scroll
 * timelines, IntersectionObserver, find in page and the scrollbar all keep
 * working, and so does every scroll animation on the page.
 *
 * The motion is a critically damped spring, solved exactly for the time that
 * passed. The usual `position += (target - position) * 0.1` starts each notch of
 * the wheel at full speed, a jolt per notch, and ends in a long crawl of single
 * pixels; a spring carries its speed from one notch into the next and settles
 * without the crawl. It is the same curve at 60, 120 or 144 Hz.
 */
import { watchReducedMotion } from '../core/motion-watch';
import { warn } from '../core/env';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SmoothScrollOptions {
  /** The scrolling box. Default: the page. */
  container?: string | Element;
  /** Milliseconds one turn of the wheel takes to come to rest. Default: 800. */
  duration?: number;
  /** How far the wheel moves the page, as a multiple of the browser's own distance. Default: 1. */
  wheel?: number;
  /** Ease the arrow keys, Page Up and Down, Space, Home and End too. Default: true. */
  keys?: boolean;
  /** Ease clicks on links to a place on this page (`#id`). A number is an offset in px. Default: true. */
  anchors?: boolean | number;
  /** Run its own animation frames. With `false`, call `raf(time)` from your own loop. Default: true. */
  autoRaf?: boolean;
  /** Called whenever the position changes, whoever moved it. */
  onScroll?: (state: SmoothScrollState) => void;
}

export interface SmoothScrollState {
  /** The scroll position, in px. */
  scroll: number;
  /** The furthest it can go, in px. */
  limit: number;
  /** `scroll / limit`, 0 to 1. */
  progress: number;
  /** Speed in px a second; negative going up. 0 when something else moved the page. */
  velocity: number;
  /** Whether it is easing right now. */
  moving: boolean;
}

export interface SmoothScrollToOptions {
  /** Added to the destination, in px; `-80` leaves room for a fixed header. Default: 0. */
  offset?: number;
  /** Milliseconds to come to rest. Default: the instance's, and half as long again over a long way. */
  duration?: number;
  /** Go there at once. */
  immediate?: boolean;
  /** Called on arrival; not when the reader scrolls away first. */
  onComplete?: () => void;
}

export interface SmoothScrollInstance {
  /** Ease to a position in px, an element, a selector, `'top'` or `'bottom'`. */
  scrollTo: (target: number | string | Element, options?: SmoothScrollToOptions) => void;
  /** Ease by so many px from where it is heading. */
  scrollBy: (px: number) => void;
  /** Hold the page still, for instance behind an open menu. Boxes that scroll by themselves still do. */
  stop: () => void;
  /** Let it scroll again. */
  start: () => void;
  /** One frame, for `autoRaf: false`; pass the time requestAnimationFrame gives. */
  raf: (time: number) => void;
  /** Where it is, how fast and how far there is to go. */
  getState: () => SmoothScrollState;
  /** Remove every listener and leave the page where it is. */
  destroy: () => void;
}

// ── Implementation ────────────────────────────────────────────────────────────

const NOOP: SmoothScrollInstance = {
  scrollTo: () => {}, scrollBy: () => {}, stop: () => {}, start: () => {}, raf: () => {}, destroy: () => {},
  getState: () => ({ scroll: 0, limit: 0, progress: 0, velocity: 0, moving: false }),
};

/** A critically damped spring is within 1% of its goal after this many of its time constants. */
const SETTLE = 6.64;
/** A frame that took longer than this eases on from where it was, instead of leaping. */
const LONGEST = 0.05;
/** Wheel events closer together than this are one gesture, and belong to the box it began in. */
const GESTURE = 180;

/** Keys mean something else in these. */
const TYPING = 'input,textarea,select,dialog,video,audio,[contenteditable]:not([contenteditable="false"]),[role="menu"],[role="listbox"],[role="slider"],[role="tablist"],[role="dialog"],[role="grid"],[role="tree"],[role="application"]';

/**
 * Smooth scrolling for the page, or for one scrolling box.
 *
 * Touch is left to the browser, whose own momentum is better than any script's.
 * Under `prefers-reduced-motion: reduce` nothing is eased.
 */
export function smoothScroll(options: SmoothScrollOptions = {}): SmoothScrollInstance {
  if (typeof window === 'undefined') return NOOP;

  const { container, duration = 800, wheel = 1, keys = true, anchors = true, autoRaf = true, onScroll } = options;
  const page = document.scrollingElement ?? document.documentElement;
  const found = typeof container === 'string' ? document.querySelector(container) : container;
  if (container && !found) {
    warn('smoothScroll: container not found:', container);
    return NOOP;
  }
  const box = found ?? page;
  const whole = box === page || box === document.body || box === document.documentElement;
  const root = whole ? page : box;
  const source: Window | Element = whole ? window : box;

  let reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let held = false;
  let moving = false;
  /** Where it is, unrounded, where it is going, and how fast (px a second). */
  let [at, goal, speed] = [root.scrollTop, 0, 0];
  /** Speed of the spring: `SETTLE` over the seconds it has. */
  let pull = 0;
  /** What the browser said the position was after our last write, to notice when something else moves it. */
  let seen = at;
  let limit = 0;
  /** Works out a scrollTo's destination again if the page grows on the way; null when the reader leads. */
  let aim: (() => number) | null = null;
  let arrived: (() => void) | undefined;
  let frame = 0;
  let before = 0;
  /** A `scrollend` was kept from the page, and it has had none since. */
  let owed = false;

  const measure = () => (limit = Math.max(0, root.scrollHeight - root.clientHeight));
  const clamp = (y: number) => Math.min(limit, Math.max(0, y));
  const getState = (): SmoothScrollState => {
    const scroll = root.scrollTop;
    if (!moving) measure();
    return { scroll, limit, progress: limit ? Math.min(1, scroll / limit) : 0, velocity: speed, moving };
  };
  const write = (y: number) => {
    // 'instant', or a `scroll-behavior: smooth` in the page's CSS would ease each step again.
    root.scrollTo({ top: y, behavior: 'instant' });
    seen = root.scrollTop;
  };
  const halt = () => {
    moving = false;
    speed = 0;
    aim = null;
    arrived = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const step = (time: number) => {
    if (!moving) return;
    const real = root.scrollTop;
    const was = limit;
    measure();
    if (Math.abs(real - seen) > 1.5) {
      if (limit === was) {
        // Moved by the scrollbar, by find in page or by a script: it is theirs now.
        halt();
        onScroll?.(getState());
        return;
      }
      // Content above changed size and the browser kept our place: so does the spring.
      at += real - seen;
      goal += real - seen;
    }
    if (aim && limit !== was) goal = aim();
    goal = clamp(goal);

    const dt = Math.min(LONGEST, before ? Math.max(0, (time - before) / 1000) : 1 / 60);
    before = time;
    const away = at - goal;
    const pushed = (speed + pull * away) * dt;
    const fade = Math.exp(-pull * dt);
    at = goal + (away + pushed) * fade;
    speed = (speed - pull * pushed) * fade;

    const there = Math.abs(at - goal) < 0.4 && Math.abs(speed) < 12;
    if (there) at = goal;
    // The spring can run past the end of the page; the page cannot.
    else if (at !== clamp(at)) [at, speed] = [clamp(at), 0];
    write(at);
    if (there) {
      const done = arrived;
      halt();
      // The last step may be less than a pixel, and then the browser has no scroll to call finished.
      setTimeout(() => { if (owed && !moving) (whole ? document : box).dispatchEvent(new Event('scrollend', { bubbles: whole })); }, 60);
      onScroll?.(getState());
      done?.();
    } else onScroll?.(getState());
  };

  const loop = (time: number) => {
    frame = 0;
    step(time);
    if (moving && !frame) frame = requestAnimationFrame(loop);
  };

  const go = (to: number, ms: number) => {
    if (!moving) {
      at = seen = root.scrollTop;
      speed = before = 0;
    }
    goal = clamp(to);
    if (!moving && Math.abs(goal - at) < 0.5) return false;
    pull = (SETTLE * 1000) / Math.max(1, ms);
    moving = true;
    if (autoRaf && !frame) frame = requestAnimationFrame(loop);
    return true;
  };

  /** The reader moves it by `px`. False when there is nowhere to go. */
  const push = (px: number, ms = duration) => {
    measure();
    const now = moving ? at : root.scrollTop;
    // From where it was heading; but a scrollTo is given up, and a turn back is taken at once.
    const from = moving && !aim && (goal - now) * px >= 0 ? goal : now;
    aim = null;
    arrived = undefined;
    return go(from + px, ms) || moving;
  };

  const scrollTo: SmoothScrollInstance['scrollTo'] = (target, { offset = 0, duration: ms, immediate, onComplete } = {}) => {
    if (held) return;
    let where: () => number;
    if (typeof target === 'number') where = () => target + offset;
    else if (target === 'top') where = () => offset;
    else if (target === 'bottom') where = () => limit + offset;
    else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (!el) {
        warn('smoothScroll: scrollTo target not found:', target);
        return;
      }
      where = () => {
        const px = (of: Element, prop: 'scrollMarginTop' | 'scrollPaddingTop') => parseFloat(getComputedStyle(of)[prop]) || 0;
        const edge = whole ? 0 : root.getBoundingClientRect().top + root.clientTop;
        return el.getBoundingClientRect().top - edge + root.scrollTop - px(el, 'scrollMarginTop') - px(root, 'scrollPaddingTop') + offset;
      };
    }
    measure();
    const to = clamp(where());
    if (immediate || reduced) {
      halt();
      write(to);
      onScroll?.(getState());
      onComplete?.();
      return;
    }
    aim = where;
    arrived = onComplete;
    const far = Math.min(1, Math.abs(to - root.scrollTop) / (root.clientHeight * 3 || 1));
    if (!go(to, ms ?? duration * (1 + far / 2))) {
      halt();
      onComplete?.();
    }
  };

  // ── What the reader does ────────────────────────────────────────────────────

  /** Whether something between `from` and our box takes a scroll of this sign for itself. */
  const taken = (from: EventTarget | null, sign: number): boolean => {
    for (let el = from instanceof Element ? from : null; el && el !== root && el !== document.body; el = el.parentElement ?? ((el.getRootNode() as ShadowRoot).host ?? null)) {
      if (el.hasAttribute('data-smooth-ignore')) return true;
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const { overflowY, overscrollBehaviorY } = getComputedStyle(el);
      if (!/auto|scroll|overlay/.test(overflowY)) continue;
      if (overscrollBehaviorY !== 'auto' && overscrollBehaviorY) return true;
      if (sign < 0 ? el.scrollTop > 0 : el.scrollTop < el.scrollHeight - el.clientHeight - 1) return true;
    }
    return false;
  };
  /** A page whose overflow is hidden, as behind a dialog, does not scroll for the reader; a script could still move it. */
  const locked = () => {
    const of = (el: Element) => /hidden|clip/.test(getComputedStyle(el).overflowY);
    return of(root) || (whole && getComputedStyle(document.documentElement).overflowY === 'visible' && of(document.body));
  };

  let last = { time: -Infinity, sign: 0, on: null as EventTarget | null, theirs: false };
  const onWheel = (e: Event) => {
    // deltaY before deltaMode: Firefox then answers in pixels.
    const { deltaY, deltaX, deltaMode, ctrlKey, shiftKey, timeStamp } = e as WheelEvent;
    // Zooming, sideways, or somebody else's.
    if (e.defaultPrevented || ctrlKey || shiftKey || !deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;
    const sign = Math.sign(deltaY);
    const on = e.composedPath()[0] ?? e.target;
    // One look at the boxes under the pointer per gesture: styles are not free, and browsers latch the same way.
    if (timeStamp - last.time > GESTURE || sign !== last.sign || on !== last.on) last.theirs = taken(on, sign) || (!held && locked());
    last = { time: timeStamp, sign, on, theirs: last.theirs };
    if (last.theirs) return;
    if (held) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (reduced || !e.cancelable) return;
    const px = deltaY * (deltaMode === 1 ? 100 / 3 : deltaMode === 2 ? root.clientHeight * 0.875 : 1) * wheel;
    // A trackpad has momentum of its own: that is followed closely, not smoothed over again.
    const turned = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
    const notch = deltaMode !== 0 || turned === undefined || (turned !== 0 && turned % 120 === 0);
    // At the end of the page the browser may have its bounce, or the page outside this frame.
    if (push(px, notch ? duration : duration / 4)) e.preventDefault();
  };

  const onKey = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || reduced) return;
    const most = root.clientHeight * 0.875;
    const by = ({ ArrowDown: 80, ArrowUp: -80, PageDown: most, PageUp: -most, ' ': e.shiftKey ? -most : most, Home: -Infinity, End: Infinity } as Record<string, number>)[e.key];
    if (!by) return;
    const on = e.composedPath()[0];
    if (on instanceof Element && (on.closest(TYPING) || (e.key === ' ' && on.closest('button,summary,[role="button"],[role="checkbox"],[role="switch"]')))) return;
    if (taken(on, Math.sign(by))) return;
    if (held) {
      e.preventDefault();
      return;
    }
    if (locked()) return;
    if (Number.isFinite(by)) {
      if (push(by)) e.preventDefault();
    } else {
      e.preventDefault();
      scrollTo(by < 0 ? 'top' : 'bottom');
    }
  };

  const onClick = (event: Event) => {
    const e = event as MouseEvent;
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || reduced || held) return;
    const link = e.composedPath().find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
    if (!link || !link.hash || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    if (link.href.split('#')[0] !== location.href.split('#')[0]) return;
    let id = link.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* a stray % in the address */ }
    const el = document.getElementById(id);
    if (!el || (!whole && !root.contains(el))) return;
    e.preventDefault();
    // The browser's own jump, for what comes with it (the address, history, :target, where Tab goes
    // on from), and back again before anything is painted.
    const here = root.scrollTop;
    if (location.hash !== link.hash) location.hash = link.hash;
    write(here);
    scrollTo(el, { offset: typeof anchors === 'number' ? anchors : 0 });
  };

  /** A finger, or the middle button's own scrolling, takes the page as it is. */
  const onDown = (e: Event) => { if (e.type === 'touchstart' || (e as MouseEvent).button === 1) halt(); };
  const onTouchMove = (e: Event) => { if (held && e.cancelable && !taken(e.target, 0) && !taken(e.target, -1)) e.preventDefault(); };
  /** Scrolled by somebody else. Our own steps have been told of already. */
  const onNative = () => { if (!moving && Math.abs(root.scrollTop - seen) > 0.01) { seen = root.scrollTop; onScroll?.(getState()); } };
  /** Each step of ours is a finished scroll to the browser. Only the last one is to the page. */
  const onEnd = (e: Event) => {
    if (e.target !== (whole ? document : box)) return;
    owed = moving;
    if (moving) e.stopImmediatePropagation();
  };

  const listeners: [EventTarget, string, (e: Event) => void, AddEventListenerOptions?][] = [
    [source, 'wheel', onWheel, { passive: false }],
    [source, 'touchstart', onDown, { passive: true }],
    [source, 'touchmove', onTouchMove, { passive: false }],
    [source, 'mousedown', onDown],
    [source, 'scroll', onNative, { passive: true }],
    [source, 'scrollend', onEnd, { capture: true }],
  ];
  if (keys) listeners.push([source, 'keydown', onKey]);
  if (anchors !== false) listeners.push([whole ? document : box, 'click', onClick]);
  listeners.forEach(([on, type, fn, opts]) => on.addEventListener(type, fn, opts));

  const unwatch = watchReducedMotion((now) => {
    reduced = now;
    if (now && moving) {
      const [to, done] = [goal, arrived];
      halt();
      write(to);
      done?.();
    }
  });
  measure();

  return {
    scrollTo,
    scrollBy: (px) => {
      if (held) return;
      if (reduced) write(clamp(root.scrollTop + px));
      else push(px);
    },
    stop() { held = true; halt(); },
    start() { held = false; },
    raf: step,
    getState,
    destroy() {
      halt();
      owed = false;
      unwatch();
      listeners.forEach(([on, type, fn, opts]) => on.removeEventListener(type, fn, opts));
    },
  };
}
