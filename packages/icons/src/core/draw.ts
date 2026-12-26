import { scrollProgress } from 'svg-scroll-draw/progress';
import { createPainter, resolveEasing, type Painter } from './paint.js';
import type { DrawController, DrawOptions, DrawStep, IconData } from './types.js';

const GEOMETRY = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect']);

/** The attribute svg-scroll-draw's no-flash.css hides strokes under until the script has set the start state. */
export const PENDING = 'data-scroll-draw-pending';

/** The triggers whose first frame is not the finished icon: the server marks them pending. */
export function startsHidden(trigger: DrawOptions['trigger']): boolean {
  return trigger !== 'hover' && trigger !== 'click' && trigger !== 'none';
}

const HOVER_HOST = 'button, a, [role="button"], [role^="menuitem"], [role="tab"], [role="option"], label, summary';

/**
 * What hover and click listen on: the nearest element marked `data-draw-host`
 * (a table row, a card), else the control the icon sits in, else `own`.
 */
export const hostOf = (icon: Element, own: Element = icon): Element => icon.closest('[data-draw-host]') ?? icon.closest(HOVER_HOST) ?? own;

/** Focus going from one control inside `host` to another: not an arrival at it, nor a departure. */
export const staysInside = (host: Element, e: Event): boolean => host.contains((e as FocusEvent).relatedTarget as Node | null);

export const DEFAULTS = {
  duration: 800,
  delay: 0,
  stagger: 0.85,
  repeatDelay: 1200,
  scrollStart: 'top 95%',
  scrollEnd: 'top 65%',
} as const;

export function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** One observer per threshold for every icon on the page, however many there are. */
const observers = new Map<number, IntersectionObserver>();
const watched = new WeakMap<Element, (visible: boolean) => void>();

/** Report when `svg` comes on and goes off screen; returns the way to stop. */
export function observe(svg: Element, onChange: (visible: boolean) => void, threshold = 0): () => void {
  if (typeof IntersectionObserver !== 'function') {
    onChange(true);
    return () => {};
  }
  if (watched.has(svg)) {
    // A second draw on the same icon: the shared observer reports to one, and only once for what is on screen already.
    const own = new IntersectionObserver((entries) => {
      for (const e of entries) onChange(e.isIntersecting);
    }, { threshold });
    own.observe(svg);
    return () => own.disconnect();
  }
  let io = observers.get(threshold);
  if (!io) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) watched.get(e.target)?.(e.isIntersecting);
    }, { threshold });
    observers.set(threshold, io);
  }
  watched.set(svg, onChange);
  io.observe(svg);
  return () => {
    watched.delete(svg);
    io.unobserve(svg);
  };
}

/**
 * The icons to show whole on paper, seen on screen yet or not, with the progress
 * each goes back to. Weak: an icon taken off the page without destroy() is let go.
 */
const onPaper = new Map<WeakRef<Painter>, number>();
let listening = false;

function showInPrint(painter: Painter): () => void {
  if (typeof WeakRef !== 'function') return () => {};
  if (!listening) {
    listening = true;
    window.addEventListener('beforeprint', () => {
      for (const ref of onPaper.keys()) {
        const p = ref.deref();
        if (!p) onPaper.delete(ref);
        else {
          onPaper.set(ref, p.last());
          p.paint(1);
        }
      }
    });
    window.addEventListener('afterprint', () => onPaper.forEach((held, ref) => ref.deref()?.paint(held)));
  }
  const ref = new WeakRef(painter);
  onPaper.set(ref, 1);
  return () => onPaper.delete(ref);
}

/** A plan for an icon that came without one: measured here, drawn in element order. */
function measuredPlan(els: SVGElement[]): DrawStep[] {
  return els.map((el, i) => {
    let len = 0;
    try {
      len = (el as SVGGeometryElement).getTotalLength();
    } catch {
      /* no layout (jsdom) */
    }
    const tag = el.tagName.toLowerCase();
    const step: DrawStep = [i, Math.max(len, 0.01)];
    if (tag === 'circle' || tag === 'ellipse') step.push(0, 0.75);
    return step;
  });
}

function geometryChildren(svg: Element, count: number): SVGElement[] {
  const out: SVGElement[] = [];
  for (const child of Array.from(svg.children)) {
    if (GEOMETRY.has(child.tagName.toLowerCase())) out.push(child as SVGElement);
    if (out.length === count) break;
  }
  return out;
}

const NOOP: DrawController = { play() {}, seek() {}, progress: () => 1, destroy() {} };

/**
 * Make one rendered icon draw itself. `svg` is the icon's `<svg>`, its first
 * children the icon's elements in Lucide's order, as every renderer here (and
 * Lucide's own) writes them.
 */
export function drawIcon(svg: SVGSVGElement | Element, icon: Pick<IconData, 'plan' | 'node'> | null, options: DrawOptions = {}): DrawController {
  if (typeof window === 'undefined' || !svg) return NOOP;
  const trigger = options.trigger ?? 'view';
  const count = icon?.plan?.length ?? icon?.node.length ?? Infinity;
  const els = geometryChildren(svg, count);
  const plan = icon?.plan ?? measuredPlan(els);

  if (trigger === 'none' || reducedMotion() || !els.length) {
    // Reduced motion: the icon just shows.
    svg.removeAttribute(PENDING);
    return NOOP;
  }

  const duration = Math.max(1, options.duration ?? DEFAULTS.duration);
  const delay = Math.max(0, options.delay ?? 0);
  const once = options.once ?? trigger === 'view';
  const ease = resolveEasing(options.easing, trigger === 'scroll' ? 'linear' : 'ease-in-out');
  const painter = createPainter(els as (SVGElement & { style: CSSStyleDeclaration })[], plan, options.stagger ?? DEFAULTS.stagger, ease);

  let raf = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let destroyed = false;
  const cleanups: (() => void)[] = [];

  const stop = (): void => {
    if (raf) cancelAnimationFrame(raf);
    if (timer) clearTimeout(timer);
    raf = 0;
    timer = undefined;
  };

  /** Run the progress from `from` to 1 over the part of `duration` that is left. */
  const run = (from: number, wait: number, done?: () => void): void => {
    stop();
    const span = duration * (1 - from);
    let t0 = -1;
    const tick = (now: number): void => {
      if (destroyed) return;
      if (t0 < 0) t0 = now + wait;
      const p = now < t0 ? from : from + ((now - t0) / span) * (1 - from);
      painter.paint(p);
      if (p >= 1) {
        raf = 0;
        options.onComplete?.();
        done?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const play = (): void => {
    painter.paint(0);
    run(0, delay);
  };

  const listen = (target: EventTarget, type: string, fn: EventListener): void => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };

  switch (trigger) {
    case 'mount':
      play();
      break;

    case 'loop': {
      let visible = false;
      const cycle = (): void => {
        painter.paint(0);
        run(0, delay, () => {
          timer = setTimeout(() => visible && cycle(), options.repeatDelay ?? DEFAULTS.repeatDelay);
        });
      };
      painter.paint(0);
      cleanups.push(observe(svg, (v) => {
        if (v === visible) return;
        visible = v;
        if (v) cycle();
        else stop();
      }));
      break;
    }

    case 'view': {
      painter.paint(0);
      let done = false;
      cleanups.push(observe(svg, (v) => {
        if (v && !done) {
          if (once) done = true;
          play();
        } else if (!v && !done) {
          stop();
          painter.paint(0);
        }
      }, 0.25));
      break;
    }

    case 'hover':
    case 'click': {
      painter.paint(1);
      const host = options.target ?? hostOf(svg);
      let used = false;
      const go = (e: Event): void => {
        if ((once && used) || staysInside(host, e)) return;
        used = true;
        play();
      };
      if (trigger === 'hover') {
        listen(host, 'pointerenter', go);
        // Under the pointer it has drawn already: a click there also brings focus.
        listen(host, 'focusin', (e) => host.matches(':hover') || go(e));
      } else {
        listen(host, 'click', go);
      }
      break;
    }

    default: {
      // scroll: svg-scroll-draw's scroll engine supplies the progress; this paints it.
      let best = 0;
      let finishing = false;
      let complete = false;
      const atPageEnd = (): boolean => {
        const doc = document.documentElement;
        return window.scrollY + window.innerHeight >= doc.scrollHeight - 2;
      };
      const sp = scrollProgress(svg, {
        trigger: { start: options.scrollStart ?? DEFAULTS.scrollStart, end: options.scrollEnd ?? DEFAULTS.scrollEnd },
        variable: '--draw-icon-progress',
        easedVariable: null,
        onProgress(raw) {
          const p = once ? Math.max(best, raw) : raw;
          best = Math.max(best, p);
          // A page that ends before the window does would leave the icon part-drawn
          // for good: at the very bottom, finish it over the time that is left.
          if (p > 0 && p < 1 && atPageEnd()) {
            if (!finishing) {
              finishing = true;
              run(painter.last() || p, 0, () => {
                best = 1;
                complete = true;
              });
            }
            return;
          }
          if (finishing && p < best) finishing = false;
          if (finishing) return;
          stop();
          painter.paint(p);
          // Once per arrival at 1, not on every frame spent there.
          if (p >= 1 && !complete) {
            complete = true;
            options.onComplete?.();
          } else if (p < 1) complete = false;
        },
      });
      cleanups.push(() => sp.destroy());
      break;
    }
  }

  svg.removeAttribute(PENDING);
  cleanups.push(showInPrint(painter));

  return {
    play,
    seek(p) {
      stop();
      painter.paint(p);
    },
    progress: () => painter.last(),
    destroy() {
      destroyed = true;
      stop();
      for (const c of cleanups) c();
      painter.paint(1);
    },
  };
}
