/**
 * `svg-scroll-draw/annotate`: rough-notation's API and behaviour (the svg it
 * adds, strokes per type, padding, rtl, timing, groups, the live style
 * fields, its isShowing quirk), and what the library adds on top (seed,
 * roughness, scroll drawing, reduced motion, re-layout), plus the React, Vue
 * and Svelte wrappers.
 *
 * jsdom has no layout, no getTotalLength and no Web Animations: the element's
 * boxes are stubbed, every path is 100 long, and `animate` is a spy. What a
 * real browser paints, and rough-notation 0.5.1 beside it, is in
 * e2e/annotate.spec.ts; no DOM at all in ssr.test.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { annotate, annotationGroup, type Annotation, type AnnotationConfig } from '../annotate';
import { Annotate, AnnotateGroup, RoughNotation, RoughNotationGroup } from '../annotate/react';
import { Annotate as VueAnnotate } from '../annotate/vue';
import { annotateAction } from '../annotate/svelte';

// ── Helpers ───────────────────────────────────────────────────────────────────

type Rect = { left: number; top: number; width: number; height: number };
const domRect = ({ left, top, width, height }: Rect) =>
  ({ left, top, width, height, x: left, y: top, right: left + width, bottom: top + height, toJSON() {} }) as DOMRect;

let animateCalls: Array<{ el: Element; keyframes: unknown; options: KeyframeAnimationOptions }>;
let motionListeners: Array<(e: { matches: boolean }) => void>;
let reduced: boolean;

beforeEach(() => {
  animateCalls = [];
  motionListeners = [];
  reduced = false;
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduced && q.includes('reduce'),
    media: q,
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => motionListeners.push(cb),
    removeEventListener: () => {},
  }));
  (SVGElement.prototype as unknown as { getTotalLength: () => number }).getTotalLength = () => 100;
  (Element.prototype as unknown as { animate: unknown }).animate = function (this: Element, keyframes: unknown, options: KeyframeAnimationOptions) {
    animateCalls.push({ el: this, keyframes, options });
    return { finish() {}, cancel() {} };
  };
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
});

afterEach(() => {
  document.body.innerHTML = '';
  delete (SVGElement.prototype as unknown as { getTotalLength?: unknown }).getTotalLength;
  delete (Element.prototype as unknown as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** A span at `box` (viewport coordinates); the svg sits at the origin unless `svgAt` says otherwise. */
function target(box: Rect = { left: 100, top: 50, width: 200, height: 20 }, lines?: Rect[]): HTMLSpanElement {
  const el = document.body.appendChild(document.createElement('span'));
  el.textContent = 'annotated';
  el.getBoundingClientRect = () => domRect(box);
  el.getClientRects = () => (lines ?? [box]).map(domRect) as unknown as DOMRectList;
  return el;
}

const svgOf = (el: Element) =>
  (el.nextElementSibling?.matches('svg.rough-annotation') ? el.nextElementSibling : el.previousElementSibling) as SVGSVGElement;
const paths = (el: Element) => Array.from(svgOf(el).querySelectorAll('path'));
const nums = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
/** Every point in a path's data, as [x, y]. */
const points = (d: string) => {
  const n = nums(d);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
};
const ends = (d: string) => {
  const p = points(d);
  return [p[0], p[p.length - 1]];
};
const make = (config: AnnotationConfig, el = target()) => ({ el, a: annotate(el, { seed: 7, ...config }) });

// ── The svg ───────────────────────────────────────────────────────────────────

describe('annotate(): the svg, as rough-notation adds it', () => {
  it('goes in after the element, absolutely placed at 0 0, 100px square, hidden from pointers and screen readers', () => {
    const { el } = make({ type: 'underline' });
    const svg = el.nextElementSibling as SVGSVGElement;
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.getAttribute('class')).toBe('rough-annotation');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    const s = svg.style;
    expect([s.position, s.top, s.left, s.overflow, s.pointerEvents, s.width, s.height]).toEqual([
      'absolute', '0px', '0px', 'visible', 'none', '100px', '100px',
    ]);
    expect(svg.childNodes).toHaveLength(0);
  });

  it('highlight goes in before the element, and a static element is positioned so the text paints on top', () => {
    const { el } = make({ type: 'highlight' });
    expect(el.previousElementSibling?.getAttribute('class')).toBe('rough-annotation');
    expect(el.style.position).toBe('relative');

    const placed = target();
    placed.style.position = 'absolute';
    annotate(placed, { type: 'highlight' });
    expect(placed.style.position).toBe('absolute');
  });

  it('does nothing for an element without a parent: no svg, show() a no-op, and isShowing() true (unattached)', () => {
    const loose = document.createElement('span');
    const a = annotate(loose, { type: 'box' });
    a.show();
    expect(a.isShowing()).toBe(true);
    expect(document.querySelector('svg')).toBeNull();
  });
});

// ── State ─────────────────────────────────────────────────────────────────────

describe('show / hide / remove / isShowing', () => {
  it('follows rough-notation: false until shown, true while showing, false when hidden, true again after remove()', () => {
    const { el, a } = make({ type: 'underline' });
    expect(a.isShowing()).toBe(false);
    a.show();
    expect(a.isShowing()).toBe(true);
    expect(paths(el)).toHaveLength(2);
    a.hide();
    expect(a.isShowing()).toBe(false);
    expect(paths(el)).toHaveLength(0);
    a.show();
    expect(paths(el)).toHaveLength(2);
    a.remove();
    expect(el.nextElementSibling).toBeNull();
    expect(a.isShowing()).toBe(true);
    a.show();
    expect(document.querySelector('svg')).toBeNull();
  });

  it('show() while showing redraws at once, without animating again', () => {
    const { el, a } = make({ type: 'box' });
    a.show();
    const first = paths(el);
    const calls = animateCalls.length;
    a.show();
    expect(paths(el)).toHaveLength(first.length);
    expect(paths(el)[0]).not.toBe(first[0]);
    expect(animateCalls.length).toBe(calls);
    expect(paths(el)[0].style.strokeDasharray).toBe('');
  });

  it('hide() after remove() still says not showing, and show() stays a no-op', () => {
    const { a } = make({ type: 'underline' });
    a.remove();
    a.hide();
    expect(a.isShowing()).toBe(false);
    a.show();
    expect(a.isShowing()).toBe(false);
  });
});

// ── Strokes ───────────────────────────────────────────────────────────────────

describe('strokes per type, as many as rough-notation draws', () => {
  const count = (config: Omit<AnnotationConfig, 'seed'>) => {
    const { el, a } = make(config as AnnotationConfig);
    a.show();
    return paths(el).length;
  };

  it('two passes by default, and `iterations` more or fewer', () => {
    expect(count({ type: 'underline' })).toBe(2);
    expect(count({ type: 'strike-through' })).toBe(2);
    expect(count({ type: 'highlight' })).toBe(2);
    expect(count({ type: 'crossed-off' })).toBe(4);
    expect(count({ type: 'box' })).toBe(8);
    expect(count({ type: 'circle' })).toBe(2);
    expect(count({ type: 'bracket' })).toBe(3);
    expect(count({ type: 'underline', iterations: 3 })).toBe(3);
    expect(count({ type: 'box', iterations: 1 })).toBe(4);
    expect(count({ type: 'circle', iterations: 3 })).toBe(3);
    expect(count({ type: 'crossed-off', iterations: 1 })).toBe(2);
  });

  it('brackets: three strokes per side, any sides, none for an empty list', () => {
    expect(count({ type: 'bracket', brackets: ['left', 'right', 'top', 'bottom'] })).toBe(12);
    expect(count({ type: 'bracket', brackets: 'top' })).toBe(3);
    expect(count({ type: 'bracket', brackets: [] })).toBe(0);
  });

  it('each path: no fill, the colour, the width (2 by default; 95% of the line for highlight)', () => {
    const { el, a } = make({ type: 'underline' });
    a.show();
    const p = paths(el)[0];
    expect([p.getAttribute('fill'), p.getAttribute('stroke'), p.getAttribute('stroke-width')]).toEqual(['none', 'currentColor', '2']);

    const hl = make({ type: 'highlight', color: '#ff0', strokeWidth: 9 });
    hl.a.show();
    expect(paths(hl.el)[0].getAttribute('stroke')).toBe('#ff0');
    expect(paths(hl.el)[0].getAttribute('stroke-width')).toBe('19');
  });
});

describe('geometry', () => {
  // The element at 100,50, 200 × 20; the svg at the viewport origin.
  it('underline: under the box by the bottom padding, left to right then back', () => {
    const { el, a } = make({ type: 'underline', roughness: 0 });
    a.show();
    const [first, second] = paths(el).map((p) => ends(p.getAttribute('d')!));
    expect(first).toEqual([[100, 75], [300, 75]]);
    expect(second).toEqual([[300, 75], [100, 75]]);
  });

  it('roughness 0 rules a straight line; the default wobbles within a few pixels', () => {
    const ruled = make({ type: 'strike-through', roughness: 0 });
    ruled.a.show();
    for (const [, y] of points(paths(ruled.el)[0].getAttribute('d')!)) expect(y).toBe(60);

    const rough = make({ type: 'strike-through' });
    rough.a.show();
    const ys = points(paths(rough.el)[0].getAttribute('d')!).map(([, y]) => y);
    expect(ys.some((y) => y !== 60)).toBe(true);
    for (const y of ys) expect(Math.abs(y - 60)).toBeLessThan(5);
  });

  it('rtl starts from the right', () => {
    const { el, a } = make({ type: 'underline', roughness: 0, rtl: true });
    a.show();
    expect(ends(paths(el)[0].getAttribute('d')!)).toEqual([[300, 75], [100, 75]]);
  });

  it('padding: a number, [all], [top & bottom, sides], [top, sides, bottom] and [top, right, bottom, left]', () => {
    const corners = (padding?: AnnotationConfig['padding']) => {
      const { el, a } = make({ type: 'box', roughness: 0, iterations: 1, padding });
      a.show();
      // top edge: left,top -> right,top; right edge: right,top -> right,bottom
      const [top, right] = paths(el).map((p) => ends(p.getAttribute('d')!));
      return [top[0][0], top[0][1], right[1][0], right[1][1]]; // left, top, right, bottom
    };
    expect(corners()).toEqual([95, 45, 305, 75]);
    expect(corners(0)).toEqual([100, 50, 300, 70]);
    expect(corners([3])).toEqual([97, 47, 303, 73]);
    expect(corners([2, 8])).toEqual([92, 48, 308, 72]);
    expect(corners([1, 2, 3])).toEqual([98, 49, 302, 73]);
    expect(corners([1, 2, 3, 4])).toEqual([96, 49, 302, 73]);
  });

  it('crossed-off: corner to corner, then the other diagonal', () => {
    const { el, a } = make({ type: 'crossed-off', roughness: 0, iterations: 1 });
    a.show();
    expect(paths(el).map((p) => ends(p.getAttribute('d')!))).toEqual([
      [[100, 50], [300, 70]],
      [[300, 50], [100, 70]],
    ]);
  });

  it('bracket: twice the padding out from the box, on the right by default', () => {
    const { el, a } = make({ type: 'bracket', roughness: 0 });
    a.show();
    expect(paths(el).map((p) => ends(p.getAttribute('d')!))).toEqual([
      [[300, 40], [310, 40]],
      [[310, 40], [310, 80]],
      [[310, 80], [300, 80]],
    ]);
  });

  it('circle: a loop round the padded box, a little over once, ending outside its start', () => {
    const { el, a } = make({ type: 'circle', iterations: 1 });
    a.show();
    const pts = points(paths(el)[0].getAttribute('d')!);
    const xs = pts.map(([x]) => x);
    const ys = pts.map(([, y]) => y);
    // The padded box is 95..305 × 45..75: the loop stays near it.
    expect(Math.min(...xs)).toBeGreaterThan(85);
    expect(Math.max(...xs)).toBeLessThan(315);
    expect(Math.min(...ys)).toBeGreaterThan(40);
    expect(Math.max(...ys)).toBeLessThan(80);
    const [start, end] = ends(paths(el)[0].getAttribute('d')!);
    expect(Math.hypot(end[0] - start[0], end[1] - start[1])).toBeGreaterThan(1);
  });

  it('measures from the svg: a svg placed elsewhere moves the marks by the difference', () => {
    const { el, a } = make({ type: 'underline', roughness: 0 });
    svgOf(el).getBoundingClientRect = () => domRect({ left: 40, top: 10, width: 100, height: 100 });
    a.show();
    expect(ends(paths(el)[0].getAttribute('d')!)).toEqual([[60, 65], [260, 65]]);
  });
});

describe('seed', () => {
  it('the same seed draws the same marks; another seed, other marks', () => {
    const d = (seed?: number) => {
      const el = target();
      const a = annotate(el, { type: 'circle', seed });
      a.show();
      return paths(el).map((p) => p.getAttribute('d')).join();
    };
    expect(d(3)).toBe(d(3));
    expect(d(3)).not.toBe(d(4));
    // Without one, each annotation gets its own, like rough-notation.
    expect(d()).not.toBe(d());
  });

  it('the marks keep their wobble when redrawn', () => {
    const { el, a } = make({ type: 'box' });
    a.show();
    const before = paths(el).map((p) => p.getAttribute('d'));
    a.show();
    expect(paths(el).map((p) => p.getAttribute('d'))).toEqual(before);
  });
});

// ── Timing ────────────────────────────────────────────────────────────────────

describe('timing, as rough-notation: each stroke eases out over its share, one after another', () => {
  it('shares animationDuration between the strokes by length, back to back', () => {
    const { el, a } = make({ type: 'underline', animationDuration: 1000 });
    a.show();
    expect(animateCalls.map((c) => [c.options.delay, c.options.duration])).toEqual([[0, 500], [500, 500]]);
    for (const c of animateCalls) {
      expect(c.options.easing).toBe('ease-out');
      expect(c.options.fill).toBe('both');
      expect(c.keyframes).toEqual({ strokeDashoffset: [100, 0] });
    }
    expect(paths(el)[0].style.strokeDasharray).toBe('100 200');
  });

  it('800ms by default, and 0 means the default too (rough-notation reads it with ||)', () => {
    make({ type: 'box', iterations: 1 }).a.show();
    expect(animateCalls.map((c) => c.options.duration)).toEqual([200, 200, 200, 200]);
    animateCalls = [];
    make({ type: 'underline', iterations: 1, animationDuration: 0 }).a.show();
    expect(animateCalls[0].options.duration).toBe(800);
  });

  it('multiline: a stroke set per line box, the time shared by their widths', () => {
    const el = target({ left: 0, top: 0, width: 300, height: 40 }, [
      { left: 100, top: 0, width: 200, height: 20 },
      { left: 0, top: 20, width: 100, height: 20 },
    ]);
    const a = annotate(el, { type: 'underline', multiline: true, iterations: 1, roughness: 0, animationDuration: 900 });
    a.show();
    expect(paths(el).map((p) => ends(p.getAttribute('d')!))).toEqual([
      [[100, 25], [300, 25]],
      [[0, 45], [100, 45]],
    ]);
    expect(animateCalls.map((c) => [c.options.delay, c.options.duration])).toEqual([[0, 600], [600, 300]]);
  });

  it('animate: false draws at once', () => {
    const { el, a } = make({ type: 'box', animate: false });
    a.show();
    expect(animateCalls).toHaveLength(0);
    expect(paths(el)[0].style.strokeDasharray).toBe('');
  });

  it('draws finished where there are no Web Animations', () => {
    delete (Element.prototype as unknown as { animate?: unknown }).animate;
    const { el, a } = make({ type: 'underline' });
    expect(() => a.show()).not.toThrow();
    expect(paths(el)[0].style.strokeDashoffset).toBe('');
  });
});

describe('annotationGroup', () => {
  it('starts each annotation when the ones before it have finished', () => {
    const a = make({ type: 'underline', iterations: 1 }).a;
    const b = make({ type: 'box', iterations: 1, animationDuration: 400 }).a;
    const c = make({ type: 'circle', iterations: 1, animationDuration: 0 }).a;
    const d = make({ type: 'underline', iterations: 1 }).a;
    const group = annotationGroup([a, b, c, d]);
    group.show();
    // a at 0 (800); b at 800 (400); c at 1200 (counts 0 for the group, as in rough-notation); d at 1200.
    const starts = animateCalls.map((x) => x.options.delay);
    expect(starts).toEqual([0, 800, 900, 1000, 1100, 1200, 1200]);
    expect([a, b, c, d].every((x) => x.isShowing())).toBe(true);
    group.hide();
    expect([a, b, c, d].some((x) => x.isShowing())).toBe(false);
  });

  it('the wait stays with the annotation, as in rough-notation', () => {
    const a = make({ type: 'underline', iterations: 1 }).a;
    const b = make({ type: 'underline', iterations: 1 }).a;
    annotationGroup([a, b]);
    b.show();
    expect(animateCalls[0].options.delay).toBe(800);
  });
});

// ── Live fields ───────────────────────────────────────────────────────────────

describe('the config fields, live on the annotation', () => {
  it('reads back what it was given', () => {
    const { a } = make({ type: 'box', color: 'red', strokeWidth: 3, padding: [1, 2], iterations: 4, animate: false, animationDuration: 500, brackets: 'left' });
    expect([a.color, a.strokeWidth, a.padding, a.iterations, a.animate, a.animationDuration, a.brackets]).toEqual(['red', 3, [1, 2], 4, false, 500, 'left']);
  });

  it('color, strokeWidth and padding redraw a showing annotation once, on a microtask', async () => {
    const { el, a } = make({ type: 'underline' });
    a.show();
    a.color = 'green';
    a.strokeWidth = 4;
    expect(paths(el)[0].getAttribute('stroke')).toBe('currentColor');
    await Promise.resolve();
    expect(paths(el)[0].getAttribute('stroke')).toBe('green');
    expect(paths(el)[0].getAttribute('stroke-width')).toBe('4');
    expect(animateCalls).toHaveLength(2);
  });

  it('a hidden annotation is not drawn by a change; iterations wait for the next show()', async () => {
    const { el, a } = make({ type: 'underline' });
    a.color = 'blue';
    a.iterations = 3;
    await Promise.resolve();
    expect(paths(el)).toHaveLength(0);
    a.show();
    expect(paths(el)).toHaveLength(3);
    expect(paths(el)[0].getAttribute('stroke')).toBe('blue');
  });
});

// ── Ours: reduced motion, re-layout, scroll ───────────────────────────────────

describe('reduced motion', () => {
  it('shows finished at once under prefers-reduced-motion: reduce', () => {
    reduced = true;
    const { el, a } = make({ type: 'circle' });
    a.show();
    expect(animateCalls).toHaveLength(0);
    expect(paths(el)).toHaveLength(2);
    expect(paths(el)[0].style.strokeDasharray).toBe('');
  });

  it('turned on mid-draw: finishes at once', () => {
    const { el, a } = make({ type: 'underline' });
    a.show();
    expect(paths(el)[0].style.strokeDasharray).not.toBe('');
    reduced = true;
    motionListeners.forEach((cb) => cb({ matches: true }));
    expect(paths(el)).toHaveLength(2);
    expect(paths(el)[0].style.strokeDasharray).toBe('');
    expect(animateCalls).toHaveLength(2);
  });
});

describe('re-layout', () => {
  it('redraws where the element now is after a resize, and only if it moved', () => {
    vi.useFakeTimers();
    const box = { left: 100, top: 50, width: 200, height: 20 };
    const el = target(box);
    const a = annotate(el, { type: 'underline', roughness: 0 });
    a.show();
    const first = paths(el)[0];
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(200);
    expect(paths(el)[0]).toBe(first);
    box.width = 260;
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(200);
    expect(ends(paths(el)[0].getAttribute('d')!)).toEqual([[100, 75], [360, 75]]);
  });

  it('redraws when a web font has loaded', () => {
    vi.useFakeTimers();
    const fonts = new EventTarget();
    Object.defineProperty(document, 'fonts', { value: fonts, configurable: true });
    const box = { left: 100, top: 50, width: 200, height: 20 };
    const el = target(box);
    const a = annotate(el, { type: 'underline', roughness: 0 });
    a.show();
    box.left = 140;
    fonts.dispatchEvent(new Event('loadingdone'));
    vi.advanceTimersByTime(200);
    expect(ends(paths(el)[0].getAttribute('d')!)[0]).toEqual([140, 75]);
    a.remove();
    box.left = 0;
    fonts.dispatchEvent(new Event('loadingdone'));
    vi.advanceTimersByTime(200);
    delete (document as unknown as { fonts?: unknown }).fonts;
  });
});

describe('scroll: true', () => {
  /** The element 1000px down the page: the window runs from scroll 320 (top at 85%) to 610 (centre at the centre). */
  function scrolled(config: Partial<AnnotationConfig> = {}) {
    const box = { left: 100, top: 1000, width: 200, height: 20 };
    const el = target(box);
    el.getBoundingClientRect = () => domRect({ ...box, top: box.top - window.scrollY });
    const svg = () => svgOf(el);
    const a = annotate(el, { type: 'underline', iterations: 1, seed: 1, scroll: true, ...config });
    svg().getBoundingClientRect = () => domRect({ left: 0, top: -window.scrollY, width: 100, height: 100 });
    return { el, a };
  }
  const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
  const scrollTo = async (y: number) => {
    window.scrollY = y;
    window.dispatchEvent(new Event('scroll'));
    await frame();
    await frame();
  };
  const offset = (el: Element) => Number(paths(el)[0].style.strokeDashoffset);

  it('show() hands the drawing to the scroll: undrawn before the window, part drawn in it, drawn after, and back', async () => {
    const { el, a } = scrolled();
    a.show();
    expect(animateCalls).toHaveLength(0);
    expect(offset(el)).toBe(100);
    await scrollTo(320 + 290 / 2);
    expect(offset(el)).toBeCloseTo(50, 0);
    await scrollTo(2000);
    expect(offset(el)).toBe(0);
    await scrollTo(0);
    expect(offset(el)).toBe(100);
    a.remove();
  });

  it('a page loaded past the window shows it drawn at once', () => {
    window.scrollY = 3000;
    const { el, a } = scrolled();
    a.show();
    expect(offset(el)).toBe(0);
    a.remove();
  });

  it('start and end move the window; once holds it drawn', async () => {
    const { el, a } = scrolled({ start: 'top bottom', end: 'top top', once: true });
    a.show();
    await scrollTo(600);
    expect(offset(el)).toBeCloseTo(50, 0);
    await scrollTo(0);
    expect(offset(el)).toBeCloseTo(50, 0);
    a.remove();
  });

  it('under reduced motion it is shown finished, with no scroll drawing', () => {
    reduced = true;
    const { el, a } = scrolled();
    a.show();
    expect(paths(el)[0].style.strokeDashoffset).toBe('');
    a.remove();
  });

  it('hide() stops following the scroll', async () => {
    const { el, a } = scrolled();
    a.show();
    a.hide();
    await scrollTo(2000);
    expect(paths(el)).toHaveLength(0);
    a.remove();
  });
});

// ── Wrappers ──────────────────────────────────────────────────────────────────

describe('React: <Annotate> and react-rough-notation names', () => {
  let root: Root | null = null;
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });
  afterEach(() => {
    act(() => root?.unmount());
    root = null;
  });
  const render = (node: ReturnType<typeof createElement>) => {
    const host = document.body.appendChild(document.createElement('div'));
    root ??= createRoot(host);
    act(() => root!.render(node));
    return host;
  };

  it('wraps the children in a span, shows when `show`, hides when not, removes the svg on unmount', () => {
    const got: Annotation[] = [];
    const host = render(createElement(Annotate, { type: 'box', show: true, getAnnotationObject: (a: Annotation) => got.push(a), className: 'note' }, 'words'));
    const span = host.querySelector('span.note')!;
    expect(span.textContent).toBe('words');
    expect(paths(span)).toHaveLength(8);
    expect(got).toHaveLength(1);
    expect(paths(span)[0].getAttribute('stroke-width')).toBe('1');
    render(createElement(Annotate, { type: 'box', show: false, className: 'note' }, 'words'));
    expect(paths(span)).toHaveLength(0);
    act(() => root!.unmount());
    root = null;
    expect(document.querySelector('svg')).toBeNull();
  });

  it('RoughNotation is the same component, with its defaults and customElement', () => {
    const host = render(createElement(RoughNotation, { customElement: 'mark', show: true }, 'hi'));
    expect(host.querySelector('mark')).not.toBeNull();
    expect(paths(host.querySelector('mark')!)).toHaveLength(2); // underline by default
    expect(RoughNotationGroup).toBe(AnnotateGroup);
  });

  it('a group plays ordered members first, then the rest as they mounted, each after the one before', async () => {
    const host = render(
      createElement(
        AnnotateGroup,
        { show: true },
        createElement(Annotate, { type: 'underline', iterations: 1, className: 'a' }, 'a'),
        createElement(Annotate, { type: 'underline', iterations: 1, order: 2, className: 'b' }, 'b'),
        createElement(Annotate, { type: 'underline', iterations: 1, order: '1', animationDuration: 300, className: 'c' }, 'c'),
      ),
    );
    await act(async () => {
      await Promise.resolve();
    });
    const delayOf = (cls: string) => animateCalls.find((c) => c.el.parentElement?.previousElementSibling?.classList.contains(cls))!.options.delay;
    expect([delayOf('c'), delayOf('b'), delayOf('a')]).toEqual([0, 300, 1100]);
    expect(host.querySelectorAll('svg path')).toHaveLength(3);
  });
});

describe('Vue: <Annotate>', () => {
  it('annotates its slot, follows `show`, emits init, removes the svg on unmount', async () => {
    const show = ref(true);
    const inits: Annotation[] = [];
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      render: () => h(VueAnnotate, { type: 'circle', show: show.value, onInit: (a: Annotation) => inits.push(a) }, () => 'forty'),
    });
    app.mount(host);
    await nextTick();
    const span = host.querySelector('span')!;
    expect(span.textContent).toBe('forty');
    expect(paths(span)).toHaveLength(2);
    expect(inits).toHaveLength(1);
    show.value = false;
    await nextTick();
    expect(paths(span)).toHaveLength(0);
    app.unmount();
    expect(document.querySelector('svg')).toBeNull();
  });
});

describe('Svelte: annotateAction', () => {
  it('shows on `show`, updates live fields, rebuilds on a new type, and removes on destroy', () => {
    const el = target();
    const action = annotateAction(el, { type: 'underline', show: true, seed: 2 });
    expect(paths(el)).toHaveLength(2);
    action.update({ type: 'underline', show: false, seed: 2 });
    expect(paths(el)).toHaveLength(0);
    action.update({ type: 'box', show: true, seed: 2 });
    expect(document.querySelectorAll('svg.rough-annotation')).toHaveLength(1);
    expect(paths(el)).toHaveLength(8);
    action.destroy();
    expect(document.querySelector('svg')).toBeNull();
  });
});
