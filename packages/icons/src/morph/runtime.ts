/**
 * The morph runtime: an icon from a `/morph` entry turning into its pair,
 * stroke by stroke, along tracks worked out when the package was built
 * (scripts/lib/morph.mjs, on svg-scroll-draw's morph engine). Here only
 * numbers are mixed: each track is the same cubics in both icons, so a frame
 * is one straight-line blend per number, and a turn when the pair has one.
 *
 * The icon's own `<svg>` children are the state it rests in (Lucide's
 * elements, exactly). While it morphs, they are hidden and a `<g data-morph>`
 * drawn after them shows the tracks; at either end it is gone again. A
 * framework that renders the children itself (`rendered`) re-renders them
 * for the new state; otherwise the runtime swaps them when the morph lands.
 * Which state the children are is read from the `<svg>`'s `lucide-<name>`
 * class, which every renderer here writes.
 *
 * Only an icon from a `/morph` entry imports this file, so an app that never
 * morphs never bundles it.
 */
import { scrollProgress } from 'svg-scroll-draw/progress';
import { DEFAULTS, PENDING, drawIcon, hostOf, observe, reducedMotion, staysInside } from '../core/draw.js';
import { resolveEasing } from '../core/paint.js';
import { lookUp } from '../core/registry.js';
import type { DrawOptions, IconData, MorphController, MorphOptions, MorphPair } from '../core/types.js';

const NS = 'http://www.w3.org/2000/svg';

/** A morph's default duration: quicker than a draw, as a toggle should be. */
export const MORPH_DURATION = 400;

export interface MorphRuntimeOptions extends DrawOptions, MorphOptions {
  /** A framework renders the `<svg>`'s children, and re-renders them when the state changes: never replace them. */
  rendered?: boolean;
  /** The parent owns the state: click and hover only call `onActiveChange`. */
  controlled?: boolean;
  /**
   * A `<draw-icon>`: its `active` attribute is the state (setting or removing
   * it morphs), and a trigger fires `activechange` on it (`detail`: the state).
   */
  host?: Element;
}

/** One track seen from the icon it starts on. */
interface Track {
  a: number[];
  b: number[];
  /** The turn on the way, in degrees, about (cx, cy). */
  r: number;
  cx: number;
  cy: number;
  /** 1 fades out, 2 fades in. */
  f: number;
  /** 1 draws itself out (back to its start), 2 draws itself in; `l` is its length. */
  w: number;
  l: number;
}

const clamp = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const fmt = (v: number): string => String(Math.round(v * 100) / 100);

function turn(pts: number[], deg: number, cx: number, cy: number): number[] {
  if (!deg) return pts;
  const th = (deg * Math.PI) / 180;
  const c = Math.cos(th);
  const s = Math.sin(th);
  return pts.map((v, k) => (k % 2 ? cy + (pts[k - 1] - cx) * s + (v - cy) * c : cx + (v - cx) * c - (pts[k + 1] - cy) * s));
}

/**
 * The pair as seen from `icon`: its tracks run from `icon` to the other icon.
 * Stored the other way round, each track is turned around: a track mixes A
 * with B turned back by its turn r, then turns by r·t, so backwards it mixes B
 * with A turned on by r, and turns by −r·t.
 */
export function orient(icon: Pick<IconData, 'name'>, pair: MorphPair): { from: IconData; to: IconData; tracks: Track[] } {
  const forward = pair.a.name === icon.name;
  const tracks = pair.t.map(([a, b, o]): Track => {
    const r = o?.r ?? 0;
    const [cx, cy] = o?.c ?? [12, 12];
    const to = b || a;
    const w = o?.w ?? 0;
    const l = o?.l ?? 0;
    return forward
      ? { a, b: to, r, cx, cy, f: o?.f ?? 0, w, l }
      : { a: turn(to, r, cx, cy), b: turn(a, r, cx, cy), r: -r, cx, cy, f: o?.f ? 3 - o.f : 0, w: w && 3 - w, l };
  });
  return forward ? { from: pair.a, to: pair.b, tracks } : { from: pair.b, to: pair.a, tracks };
}

/** One track's path data at t. */
export function trackPath(tr: Track, t: number): string {
  const th = (tr.r * t * Math.PI) / 180;
  const c = Math.cos(th);
  const s = Math.sin(th);
  let d = '';
  for (let k = 0; k < tr.a.length; k += 2) {
    let x = tr.a[k] + (tr.b[k] - tr.a[k]) * t;
    let y = tr.a[k + 1] + (tr.b[k + 1] - tr.a[k + 1]) * t;
    if (th) [x, y] = [tr.cx + (x - tr.cx) * c - (y - tr.cy) * s, tr.cy + (x - tr.cx) * s + (y - tr.cy) * c];
    d += `${k ? (k === 2 ? 'C' : ' ') : 'M'}${fmt(x)} ${fmt(y)}`;
  }
  return d;
}

/** A stroke that grows from a point fades in over the middle of the morph; one that shrinks away fades out. */
export const trackOpacity = (f: number, t: number): number => (f === 1 ? clamp((0.8 - t) / 0.5) : f === 2 ? clamp((t - 0.2) / 0.5) : 1);

/** How much of a stroke that draws itself in (w 2) or out (w 1) shows at t: a share of its length. */
export const trackDrawn = (w: number, t: number): number => clamp(w === 2 ? t : 1 - t);

/** The pair for `icon` and the name `morphTo`, if it has one. */
export function findPair(icon: Pick<IconData, 'morphs'>, morphTo: string | undefined): MorphPair | undefined {
  const { morphs } = icon;
  if (!morphTo || !morphs) return undefined;
  // The name can come from data: 'constructor' is on every object, and no pair.
  return lookUp(morphTo, (n) => (Object.prototype.hasOwnProperty.call(morphs, n) ? morphs[n] : undefined));
}

const warned = new Set<string>();
/** Say once, not on every render, that `icon` has no such pair. */
export function warnNoPair(icon: IconData, morphTo: string): void {
  const text = `[svg-scroll-draw-icons] ${icon.name} has no morph to "${morphTo}". Pairs: ${Object.keys(icon.morphs ?? {}).join(', ') || 'none'}.`;
  if (warned.has(text)) return;
  warned.add(text);
  console.warn(text);
}

/**
 * A click on a label comes twice where its control is: the click itself, then
 * the one the browser gives the control. The first is not a second press.
 */
function comesAgain(host: Element, e: Event): boolean {
  const target = e.target as Element;
  const control = target.closest('label')?.control;
  return !!control && host.contains(control) && !control.contains(target);
}

const elements = (icon: IconData): SVGElement[] =>
  icon.node.map(([tag, a]) => {
    const el = document.createElementNS(NS, tag);
    for (const k in a) el.setAttribute(k, a[k]);
    return el;
  });

/** Hide or show one of the `<svg>`'s own children, leaving no empty `style` behind. */
function hide(el: SVGElement, hidden: boolean): void {
  if (hidden) el.style.visibility = 'hidden';
  else if (el.style.visibility) {
    el.style.visibility = '';
    if (!el.style.cssText) el.removeAttribute('style');
  }
}

const NOOP: MorphController = { play() {}, seek() {}, progress: () => 0, set() {}, active: () => false, destroy() {} };

/**
 * Make `svg`, rendered as `icon` (or, with `active`, as the icon it morphs
 * to), morph into `options.morphTo` on its trigger. `icon` is an icon from a
 * `/morph` entry, which carries this function as `icon.morph`.
 */
export function morphIcon(svg: Element, icon: IconData, options: MorphRuntimeOptions = {}): MorphController {
  if (typeof window === 'undefined' || !svg) return NOOP;
  // No morphTo (a <draw-icon> without morph-to): the drawing icon.
  if (!options.morphTo) return { ...NOOP, ...drawIcon(svg, icon, options) };
  const pair = findPair(icon, options.morphTo);
  if (!pair) {
    // As the framework components do: the drawing icon.
    warnNoPair(icon, options.morphTo);
    return { ...NOOP, ...drawIcon(svg, icon, options) };
  }
  const { from, to, tracks } = orient(icon, pair);
  const trigger = options.trigger ?? 'click';
  const duration = Math.max(1, options.duration ?? MORPH_DURATION);
  const delay = Math.max(0, options.delay ?? 0);
  const once = options.once ?? trigger === 'view';
  const ease = resolveEasing(options.easing, trigger === 'scroll' ? 'linear' : 'ease-in-out');
  const reduced = reducedMotion();
  const doc = svg.ownerDocument;

  const overlay = doc.createElementNS(NS, 'g');
  overlay.setAttribute('data-morph', '');
  // The property, not a style attribute: a strict Content-Security-Policy refuses that.
  overlay.style.visibility = 'visible';
  const paths = tracks.map(() => doc.createElementNS(NS, 'path'));
  /** What the overlay holds: -1 the tracks, 0 or 1 that state's elements. */
  let holds = NaN;

  /** The state the `<svg>`'s own children are. */
  const rendered = (): number => (svg.classList.contains(`lucide-${to.name}`) ? 1 : 0);
  const own = (): SVGElement[] => Array.from(svg.children).filter((c) => c !== overlay) as SVGElement[];

  /** Replace the children with the state's elements, and the `lucide-<name>` classes with its own. */
  const swap = (end: number): void => {
    const [now, was] = end ? [to, from] : [from, to];
    for (const el of own()) el.remove();
    svg.prepend(...elements(now));
    const drop = new Set([was.name, ...(was.aliases ?? [])].map((n) => `lucide-${n}`));
    const cls = (svg.getAttribute('class') ?? '').split(/\s+/).filter((c) => c && !drop.has(c));
    const at = cls.indexOf('lucide') + 1;
    cls.splice(at, 0, ...[now.name, ...(now.aliases ?? [])].map((n) => `lucide-${n}`));
    svg.setAttribute('class', cls.join(' '));
  };

  let shown = NaN;
  const paint = (t: number): void => {
    shown = t;
    const end = t <= 0 ? 0 : t >= 1 ? 1 : -1;
    if (end >= 0 && !options.rendered && end !== rendered()) swap(end);
    const rest = end >= 0 && end === rendered();
    for (const el of own()) hide(el, !rest);
    if (rest) {
      overlay.remove();
      return;
    }
    if (overlay.parentNode !== svg) svg.appendChild(overlay);
    if (end >= 0) {
      // At an end the children do not show yet (a framework re-renders after): Lucide's elements, exactly.
      if (holds !== end) overlay.replaceChildren(...elements(end ? to : from));
      holds = end;
      return;
    }
    if (holds !== -1) overlay.replaceChildren(...paths);
    holds = -1;
    tracks.forEach((tr, i) => {
      const p = paths[i];
      p.setAttribute('d', trackPath(tr, t));
      if (tr.f) p.setAttribute('opacity', fmt(trackOpacity(tr.f, t)));
      if (tr.w) {
        // Drawn from its start as far as it has got: a dash that long, then a gap past its end.
        const v = trackDrawn(tr.w, t);
        p.setAttribute('stroke-dasharray', `${fmt(v * tr.l)} ${fmt(tr.l)}`);
        // Nothing drawn yet: hidden, or a zero-length dash shows its round cap as a dot.
        p.setAttribute('opacity', v > 0.005 ? '1' : '0');
      }
    });
  };

  const host = options.host;
  // u: linear progress from this icon (0) to the other (1); goal: where it is heading.
  let u = (options.active ?? host?.hasAttribute('active')) ? 1 : 0;
  let goal = u;
  let raf = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let destroyed = false;
  let used = false;
  const cleanups: (() => void)[] = [];
  const eased = (): number => (u <= 0 ? 0 : u >= 1 ? 1 : ease(u));

  const stop = (): void => {
    if (raf) cancelAnimationFrame(raf);
    if (timer) clearTimeout(timer);
    raf = 0;
    timer = undefined;
  };

  /** Morph to `target` over the share of `duration` still to go. */
  const go = (target: number, done?: () => void): void => {
    stop();
    goal = target;
    if (reduced || u === target) {
      u = target;
      paint(target);
      done?.();
      return;
    }
    const u0 = u;
    const span = duration * Math.abs(target - u0);
    let t0 = -1;
    const tick = (now: number): void => {
      if (destroyed) return;
      if (t0 < 0) t0 = now + delay;
      const k = now < t0 ? 0 : clamp((now - t0) / span);
      u = u0 + (target - u0) * k;
      paint(eased());
      if (k >= 1) {
        raf = 0;
        options.onComplete?.();
        done?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const tell = (next: boolean): void => {
    options.onActiveChange?.(next);
    host?.dispatchEvent(new CustomEvent('activechange', { detail: next }));
  };

  /** A trigger asks for a state: say so, and morph unless the parent owns the state. */
  const want = (next: boolean, user = false): void => {
    if (user && once && used) return;
    used = true;
    tell(next);
    if (!(user && options.controlled)) go(next ? 1 : 0);
  };

  const listen = (target: EventTarget, type: string, fn: EventListener): void => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };

  svg.removeAttribute(PENDING);
  paint(u);

  const auto = trigger === 'mount' || trigger === 'view' || trigger === 'loop' || trigger === 'scroll';
  if (reduced && auto) {
    // Reduced motion: the end state, at once.
    if (!u) want(true);
  } else {
    const host = options.target ?? hostOf(svg);
    switch (trigger) {
      case 'click':
        listen(host, 'click', (e) => comesAgain(host, e) || want(goal !== 1, true));
        break;
      case 'hover':
        for (const [type, v] of [['pointerenter', true], ['focusin', true], ['pointerleave', false], ['focusout', false]] as const) {
          listen(host, type, (e) => {
            if (goal !== (v ? 1 : 0) && !staysInside(host, e)) want(v, true);
          });
        }
        break;
      case 'mount':
        if (!u) want(true);
        break;
      case 'view':
        cleanups.push(observe(svg, (v) => {
          if (v && !goal && !(once && used)) want(true);
          else if (!v && goal && !once) {
            // Off screen: back to the start at once, to morph again on the way back in.
            stop();
            u = goal = 0;
            paint(0);
            tell(false);
          }
        }, 0.25));
        break;
      case 'loop': {
        let visible = false;
        // There and back, holding `repeatDelay` at each end, while on screen.
        const cycle = (): void => {
          const next = goal !== 1;
          tell(next);
          go(next ? 1 : 0, () => {
            timer = setTimeout(() => visible && cycle(), options.repeatDelay ?? DEFAULTS.repeatDelay);
          });
        };
        cleanups.push(observe(svg, (v) => {
          if (v === visible) return;
          visible = v;
          if (v) cycle();
          else stop();
        }));
        break;
      }
      case 'scroll': {
        let best = 0;
        let end = u;
        const sp = scrollProgress(svg, {
          trigger: { start: options.scrollStart ?? DEFAULTS.scrollStart, end: options.scrollEnd ?? DEFAULTS.scrollEnd },
          variable: '--draw-icon-progress',
          easedVariable: null,
          onProgress(raw) {
            const p = once ? (best = Math.max(best, raw)) : raw;
            stop();
            u = p;
            goal = p >= 1 ? 1 : 0;
            paint(eased());
            const at = p >= 1 ? 1 : p <= 0 ? 0 : -1;
            if (at >= 0 && at !== end) {
              end = at;
              tell(!!at);
              if (at) options.onComplete?.();
            }
          },
        });
        cleanups.push(() => sp.destroy());
        break;
      }
    }
  }

  const controller: MorphController = {
    play: () => want(goal !== 1),
    seek(p) {
      stop();
      u = clamp(p);
      goal = u >= 1 ? 1 : 0;
      paint(u);
    },
    progress: () => u,
    set(active) {
      const target = active ? 1 : 0;
      if (trigger !== 'scroll' && (target !== goal || (!raf && u !== target))) go(target);
      // The children may just have been re-rendered for the new state: show what is due in their place, now.
      // The morph's first frame is too late when this runs inside a frame callback: that comes after the paint.
      paint(shown);
    },
    active: () => goal === 1,
    destroy() {
      destroyed = true;
      stop();
      for (const c of cleanups) c();
      if (!options.rendered && shown !== goal) paint(goal);
      overlay.remove();
      for (const el of own()) hide(el, false);
    },
  };
  if (host) {
    const mo = new MutationObserver(() => controller.set(host.hasAttribute('active')));
    mo.observe(host, { attributes: true, attributeFilter: ['active'] });
    cleanups.push(() => mo.disconnect());
  }
  return controller;
}
