/**
 * `svg-scroll-draw/border`: the outline's geometry (computed radii, CSS's
 * overlapping-curves rule, per-corner and elliptical corners, insets in and
 * out, where it starts and which way it runs, the hand-drawn wobble), then the
 * instance in jsdom (the overlay, the three modes, reduced motion, destroy)
 * and the React, Vue and Svelte wrappers.
 *
 * jsdom has no layout, no getTotalLength and no Web Animations: boxes are
 * stubbed, every path is 100 long, and `animate` is a spy. That the path lies
 * on the border the browser paints, re-measures on a real resize, and that
 * hover, beam and reduced motion look right is e2e/border.spec.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { borderPath, fitRadii, parseRadius, BORDER_STARTS, scrollBorder, type BorderBox, type BorderCorner, type ScrollBorderOptions } from '../border';
import { ScrollBorder } from '../border/react';
import { ScrollBorder as VueScrollBorder } from '../border/vue';
import { scrollBorderAction } from '../border/svelte';

// ── Geometry helpers ─────────────────────────────────────────────────────────

const pts = (d: string) => {
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
};
const box = (width: number, height: number, r: number | BorderCorner | BorderCorner[] = 0, inset: number | number[] = 0): BorderBox => ({
  width,
  height,
  radii: Array.isArray(r) && Array.isArray(r[0]) ? (r as BorderCorner[]) : Array(4).fill(typeof r == 'number' ? [r, r] : r),
  insets: typeof inset == 'number' ? [inset, inset, inset, inset] : inset,
});

/**
 * How far a point is from the outline of a rounded rectangle at x0..x1,
 * y0..y1 with corner radii `rs` (clockwise from top left): exact on the
 * sides, and for the elliptical corners the radial distance scaled by the
 * smaller radius, which is exact for circles and close for ellipses.
 */
function off([x, y]: number[], x0: number, y0: number, x1: number, y1: number, rs: BorderCorner[]): number {
  const corners = [
    [x0 + rs[0][0], y0 + rs[0][1], -1, -1],
    [x1 - rs[1][0], y0 + rs[1][1], 1, -1],
    [x1 - rs[2][0], y1 - rs[2][1], 1, 1],
    [x0 + rs[3][0], y1 - rs[3][1], -1, 1],
  ];
  for (let c = 0; c < 4; c++) {
    const [cx, cy, sx, sy] = corners[c];
    const [rx, ry] = rs[c];
    if (rx && ry && (x - cx) * sx > 1e-9 && (y - cy) * sy > 1e-9) {
      return Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
    }
  }
  return Math.min(Math.abs(x - x0), Math.abs(x - x1), Math.abs(y - y0), Math.abs(y - y1));
}

/** Every point of `d`, and the middle of every segment, within `tol` of the outline. */
function hugs(d: string, x0: number, y0: number, x1: number, y1: number, rs: BorderCorner[], tol = 0.1): number {
  const p = pts(d);
  let worst = 0;
  p.forEach((a, i) => {
    // An open path has no segment from its end back to its start.
    if (i == p.length - 1 && !/Z$/.test(d)) return;
    const b = p[(i + 1) % p.length];
    worst = Math.max(worst, off(a, x0, y0, x1, y1, rs), off([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x0, y0, x1, y1, rs));
  });
  expect(worst).toBeLessThan(tol);
  return worst;
}

const length = (d: string, closed = /Z$/.test(d)) => {
  const p = pts(d);
  let n = 0;
  for (let i = 1; i < p.length + (closed ? 1 : 0); i++) n += Math.hypot(p[i % p.length][0] - p[i - 1][0], p[i % p.length][1] - p[i - 1][1]);
  return n;
};

// ── parseRadius / fitRadii ───────────────────────────────────────────────────

describe('parseRadius: a computed border-radius corner', () => {
  it('reads px, a pair, percentages of the width and of the height, and nothing', () => {
    expect(parseRadius('12px', 200, 100)).toEqual([12, 12]);
    expect(parseRadius('12px 8px', 200, 100)).toEqual([12, 8]);
    expect(parseRadius('50%', 200, 100)).toEqual([100, 50]);
    expect(parseRadius('10% 20%', 200, 100)).toEqual([20, 20]);
    expect(parseRadius('0px', 200, 100)).toEqual([0, 0]);
    expect(parseRadius('', 200, 100)).toEqual([0, 0]);
    expect(parseRadius('-4px', 200, 100)).toEqual([0, 0]);
  });
});

describe('fitRadii: CSS overlapping curves', () => {
  it('leaves radii that fit alone', () => {
    expect(fitRadii(box(200, 100, 12).radii, 200, 100)).toEqual(Array(4).fill([12, 12]));
    expect(fitRadii(box(200, 100, [100, 50]).radii, 200, 100)).toEqual(Array(4).fill([100, 50]));
  });

  it('shrinks every radius by one factor until the tightest side fits: a pill', () => {
    expect(fitRadii(box(200, 40, 9999).radii, 200, 40)).toEqual(Array(4).fill([20, 20]));
  });

  it('uses the tightest side for all four corners', () => {
    // Left side: 60 + 60 on 100 → 100/120; every corner scales by it.
    const r = fitRadii([[60, 60], [10, 10], [10, 10], [60, 60]], 300, 100);
    expect(r[0][0]).toBeCloseTo(50);
    expect(r[1][0]).toBeCloseTo(10 * (100 / 120));
  });

  it('a box of no size has no radius', () => {
    expect(fitRadii(box(0, 0, 10).radii, 0, 0)).toEqual(Array(4).fill([0, 0]));
  });
});

// ── borderPath: the crisp outline ────────────────────────────────────────────

describe('borderPath: the outline on the border box', () => {
  it('a square box is its four corners, from the top left, clockwise, closed', () => {
    expect(borderPath(box(200, 100))).toBe('M0 0L100 0L200 0L200 50L200 100L100 100L0 100L0 50Z');
  });

  it.each([
    ['one radius', 240, 120, 16],
    ['a large radius', 300, 200, 80],
    ['per corner', 240, 160, [[0, 0], [24, 24], [48, 48], [8, 8]]],
    ['elliptical', 300, 120, [60, 24]],
    ['elliptical per corner', 300, 160, [[60, 30], [20, 50], [0, 0], [90, 40]]],
  ] as Array<[string, number, number, number | BorderCorner | BorderCorner[]]>)('%s: every point and segment lies on it', (_, w, h, r) => {
    const b = box(w, h, r);
    hugs(borderPath(b), 0, 0, w, h, fitRadii(b.radii, w, h));
  });

  it('50% on a box is an ellipse, and a pill has round ends', () => {
    hugs(borderPath(box(200, 100, [100, 50])), 0, 0, 200, 100, Array(4).fill([100, 50]));
    hugs(borderPath(box(200, 40, 9999)), 0, 0, 200, 40, Array(4).fill([20, 20]));
  });

  it('a circle is as long as a circle', () => {
    const d = borderPath(box(200, 200, [100, 100]));
    expect(length(d)).toBeCloseTo(2 * Math.PI * 100, 0);
  });

  it('its length is the rounded rectangle perimeter', () => {
    const [w, h, r] = [300, 180, 24];
    expect(length(borderPath(box(w, h, r)))).toBeCloseTo(2 * (w + h) - 8 * r + 2 * Math.PI * r, 0);
  });
});

describe('borderPath: insets', () => {
  it('inward, the box shrinks and every radius with it, as the padding box does', () => {
    hugs(borderPath(box(240, 120, 16, 5)), 5, 5, 235, 115, Array(4).fill([11, 11]));
  });

  it('a radius smaller than the inset leaves a square corner', () => {
    hugs(borderPath(box(240, 120, 3, 5)), 5, 5, 235, 115, Array(4).fill([0, 0]));
  });

  it('per side: each corner shrinks by its own two sides, horizontally and vertically', () => {
    // Top/bottom 1, left/right 4: a 10px radius becomes 6 across and 9 down.
    hugs(borderPath(box(200, 100, 10, [1, 4, 1, 4])), 4, 1, 196, 99, Array(4).fill([6, 9]));
  });

  it('outward, a rounded corner grows by the offset and a square one stays square, as an outline does', () => {
    hugs(borderPath(box(200, 100, [[12, 12], [0, 0], [12, 12], [0, 0]], -3)), -3, -3, 203, 103, [[15, 15], [0, 0], [15, 15], [0, 0]]);
  });

  it('after the inset the radii are fitted again to the smaller box', () => {
    // 2 + 98 fits 100; inset 5, they would be 0 + 93 on 90.
    const d = borderPath(box(100, 100, [[2, 2], [98, 98], [2, 2], [2, 2]], 5));
    hugs(d, 5, 5, 95, 95, [[0, 0], [90, 90], [0, 0], [0, 0]]);
  });

  it('an inset larger than the box does not turn it inside out', () => {
    const d = borderPath(box(20, 10, 4, 30));
    expect(d).not.toMatch(/NaN/);
    const p = pts(d);
    expect(new Set(p.map(String)).size).toBe(1);
  });
});

describe('borderPath: start and direction', () => {
  const b = box(200, 100, 20);
  const c = 20 - 20 * Math.SQRT1_2;
  const where: Record<string, [number, number]> = {
    'top-left': [c, c],
    top: [100, 0],
    'top-right': [200 - c, c],
    right: [200, 50],
    'bottom-right': [200 - c, 100 - c],
    bottom: [100, 100],
    'bottom-left': [c, 100 - c],
    left: [0, 50],
  };

  it.each(BORDER_STARTS)('%s: starts at the middle of that corner or side', (start) => {
    const [x, y] = pts(borderPath(b, { start }))[0];
    expect(x).toBeCloseTo(where[start][0], 1);
    expect(y).toBeCloseTo(where[start][1], 1);
  });

  it('on a square corner the start is the corner itself', () => {
    expect(pts(borderPath(box(200, 100), { start: 'bottom-right' }))[0]).toEqual([200, 100]);
  });

  it('clockwise goes right along the top, counterclockwise left, over the same points', () => {
    const cw = pts(borderPath(b, { start: 'top' }));
    const ccw = pts(borderPath(b, { start: 'top', direction: 'counterclockwise' }));
    expect(cw[1][0]).toBeGreaterThan(100);
    expect(ccw[1][0]).toBeLessThan(100);
    expect(ccw[0]).toEqual(cw[0]);
    expect(new Set(ccw.map(String))).toEqual(new Set(cw.map(String)));
  });

  it('an unknown start falls back to the top left', () => {
    expect(borderPath(b, { start: 'middle' as never })).toBe(borderPath(b));
  });
});

describe('borderPath: roughness', () => {
  const b = box(280, 160, 18);
  const crisp = fitRadii(b.radii, 280, 160);

  it('the same seed draws the same wobble; another seed another', () => {
    expect(borderPath(b, { roughness: 1, seed: 4 })).toBe(borderPath(b, { roughness: 1, seed: 4 }));
    expect(borderPath(b, { roughness: 1, seed: 4 })).not.toBe(borderPath(b, { roughness: 1, seed: 5 }));
  });

  it('wanders off the outline, but no further than about 1.7px × roughness', () => {
    for (const k of [0.5, 1, 2.5]) {
      const worst = hugs(borderPath(b, { roughness: k, seed: 9 }), 0, 0, 280, 160, crisp, 1.75 * k);
      expect(worst).toBeGreaterThan(0.4 * k);
    }
  });

  it('closed, it meets itself, so a beam can run round it', () => {
    const d = borderPath(b, { roughness: 2, seed: 3 });
    expect(d).toMatch(/Z$/);
    const p = pts(d);
    // The step from the last point back to the first is no longer than the others.
    const steps = p.map((a, i) => Math.hypot(p[(i + 1) % p.length][0] - a[0], p[(i + 1) % p.length][1] - a[1]));
    expect(steps[steps.length - 1]).toBeLessThan(Math.max(...steps.slice(0, -1)) + 0.5);
  });

  it('open, it runs a little past the start and lands beside it, as a pen does', () => {
    const closed = borderPath(b, { roughness: 1, seed: 3 });
    const open = borderPath(b, { roughness: 1, seed: 3, open: true });
    expect(open).not.toMatch(/Z$/);
    expect(length(open, false)).toBeGreaterThan(length(closed) * 1.02);
    expect(length(open, false)).toBeLessThan(length(closed) * 1.06);
    const p = pts(open);
    const end = p[p.length - 1];
    const startOn = pts(borderPath(b, { start: 'top-left' }))[0];
    expect(Math.hypot(end[0] - startOn[0], end[1] - startOn[1])).toBeGreaterThan(5);
    // Every point still near the outline, the drift included.
    hugs(open, 0, 0, 280, 160, crisp, 3.4);
  });

  it('roughness 0 is the crisp outline; open makes no difference without it', () => {
    expect(borderPath(b, { roughness: 0, seed: 3, open: true })).toBe(borderPath(b));
  });
});

// ── The instance, in jsdom ───────────────────────────────────────────────────

type Rect = { left: number; top: number; width: number; height: number };
const domRect = ({ left, top, width, height }: Rect) =>
  ({ left, top, width, height, x: left, y: top, right: left + width, bottom: top + height, toJSON() {} }) as DOMRect;

let animateCalls: Array<{ el: Element; keyframes: Record<string, number[]>; options: KeyframeAnimationOptions; anim: Record<string, unknown> }>;
let motionListeners: Array<(e: { matches: boolean }) => void>;
let reduced: boolean;
let frames: FrameRequestCallback[];
let made: Array<{ destroy(): void }>;
/** scrollBorder, destroyed after the test so no instance outlives its page. */
const border = (...args: Parameters<typeof scrollBorder>) => {
  const b = scrollBorder(...args);
  made.push(b);
  return b;
};

const flush = () => {
  for (let i = 0; i < 10 && frames.length; i++) frames.splice(0).forEach((f) => f(0));
};

beforeEach(() => {
  animateCalls = [];
  made = [];
  motionListeners = [];
  frames = [];
  reduced = false;
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduced && q.includes('reduce'),
    media: q,
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => motionListeners.push(cb),
    removeEventListener: () => {},
  }));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  (SVGElement.prototype as unknown as { getTotalLength: () => number }).getTotalLength = () => 100;
  (Element.prototype as unknown as { animate: unknown }).animate = function (this: Element, keyframes: Record<string, number[]>, options: KeyframeAnimationOptions) {
    const anim: Record<string, unknown> = { currentTime: 0, playState: 'running', cancel: vi.fn(), pause: vi.fn(), play: vi.fn() };
    animateCalls.push({ el: this, keyframes, options, anim });
    return anim;
  };
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
});

afterEach(() => {
  made.forEach((b) => b.destroy());
  document.body.innerHTML = '';
  delete (SVGElement.prototype as unknown as { getTotalLength?: unknown }).getTotalLength;
  delete (Element.prototype as unknown as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** A card at `rect` (page coordinates) with a layout size to match. */
function card(rect: Rect = { left: 0, top: 1200, width: 240, height: 120 }, tag = 'div'): HTMLElement {
  const el = document.body.appendChild(document.createElement(tag));
  el.textContent = 'card';
  el.getBoundingClientRect = () => domRect({ ...rect, top: rect.top - window.scrollY });
  Object.defineProperty(el, 'offsetWidth', { get: () => rect.width, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { get: () => rect.height, configurable: true });
  return el;
}
const svgOf = (el: Element) => el.querySelector(':scope > svg[data-scroll-border]') as SVGSVGElement | null;
const pathOf = (el: Element) => svgOf(el)!.querySelector('path')!;
const offset = (el: Element) => parseFloat(pathOf(el).style.strokeDashoffset);
const scrollTo = (y: number) => {
  (window as unknown as { scrollY: number }).scrollY = y;
  window.dispatchEvent(new Event('scroll'));
  flush();
};

describe('scrollBorder: the overlay', () => {
  it('goes in as the first child, over the border box, out of the way of pointers and screen readers', () => {
    const el = card();
    el.style.border = '3px solid red';
    el.style.borderLeftWidth = '5px';
    border(el, { color: '#e11', width: 4 });
    const svg = svgOf(el)!;
    expect(el.firstElementChild).toBe(svg);
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('data-scroll-border')).toBe('draw');
    const s = svg.style;
    expect([s.position, s.left, s.top, s.width, s.height, s.overflow, s.pointerEvents]).toEqual([
      'absolute', '-5px', '-3px', '240px', '120px', 'visible', 'none',
    ]);
    // Its box in full, so a `> *` rule cannot pad, shift or shrink it.
    expect([s.margin, s.padding, s.maxWidth]).toEqual(['0px', '0px', 'none']);
    const p = pathOf(el);
    expect(['fill', 'stroke', 'stroke-width', 'stroke-linecap'].map((a) => p.getAttribute(a))).toEqual(['none', '#e11', '4', 'round']);
  });

  it('inside (the default) runs inside the CSS border; on, in its middle; outside, outside the box; a number, that far in', () => {
    const first = (inset?: ScrollBorderOptions['inset']) => {
      const el = card();
      el.style.border = '4px solid';
      border(el, { width: 2, inset, start: 'top' });
      return pts(pathOf(el).getAttribute('d')!)[0];
    };
    expect(first()).toEqual([120, 5]);
    expect(first('on')).toEqual([120, 2]);
    expect(first('outside')).toEqual([120, -1]);
    expect(first(10)).toEqual([120, 10]);
  });

  it('a static element is positioned to hold it, and put back by destroy() exactly as it was', () => {
    const el = card();
    const before = el.outerHTML;
    const b = border(el);
    expect(el.style.position).toBe('relative');
    b.destroy();
    expect(el.outerHTML).toBe(before);
  });

  it('an element already positioned keeps its position; a second border keeps it relative until the last goes', () => {
    const fixed = card();
    fixed.style.position = 'absolute';
    border(fixed).destroy();
    expect(fixed.style.position).toBe('absolute');

    const el = card();
    const one = border(el);
    const two = border(el, { mode: 'hover' });
    one.destroy();
    expect(el.style.position).toBe('relative');
    two.destroy();
    expect(el.getAttribute('style')).toBeNull();
  });

  it('a list of colours is a gradient from corner to corner', () => {
    const el = card();
    border(el, { color: ['#f0f', '#0ff', '#ff0'] });
    const g = svgOf(el)!.querySelector('linearGradient')!;
    expect(pathOf(el).getAttribute('stroke')).toBe(`url(#${g.id})`);
    expect([g.getAttribute('x2'), g.getAttribute('y2'), g.getAttribute('gradientUnits')]).toEqual(['100%', '100%', 'userSpaceOnUse']);
    expect(Array.from(g.children, (s) => [s.getAttribute('offset'), s.getAttribute('stop-color')])).toEqual([
      ['0', '#f0f'], ['0.5', '#0ff'], ['1', '#ff0'],
    ]);
    // Each border its own gradient.
    const other = card();
    border(other, { color: ['#000', '#fff'] });
    expect(svgOf(other)!.querySelector('linearGradient')!.id).not.toBe(g.id);
  });

  it('warns and does nothing for an element that cannot hold children, or none', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const img = card(undefined, 'img');
    const b = border(img);
    expect(img.children).toHaveLength(0);
    expect(() => { b.seek(0.5); b.destroy(); }).not.toThrow();
    border('#nothing-here');
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('goes back in when the element’s text is replaced (React does that for a lone text child), and stays out after destroy()', async () => {
    const el = card();
    const b = border(el, { mode: 'hover' });
    el.textContent = 'Copied!';
    expect(svgOf(el)).toBeNull();
    await Promise.resolve();
    expect(el.firstElementChild).toBe(svgOf(el));
    expect(el.textContent).toBe('Copied!');
    b.destroy();
    el.textContent = 'Copy';
    await Promise.resolve();
    expect(svgOf(el)).toBeNull();
  });

  it('refresh() redraws the outline when the box changed, and leaves it when it did not', () => {
    const rect = { left: 0, top: 1200, width: 240, height: 120 };
    const el = card(rect);
    const b = border(el, { start: 'right' });
    const d = pathOf(el).getAttribute('d');
    const set = vi.spyOn(pathOf(el), 'setAttribute');
    b.refresh();
    expect(set).not.toHaveBeenCalled();
    rect.width = 400;
    b.refresh();
    expect(pathOf(el).getAttribute('d')).not.toBe(d);
    expect(pts(pathOf(el).getAttribute('d')!)[0][0]).toBe(399);
    expect(svgOf(el)!.style.width).toBe('400px');
  });
});

describe('scrollBorder: draw', () => {
  it('nothing drawn below the window; draws in over `duration` once its top passes 85% of the viewport', () => {
    const el = card();
    border(el, { duration: 900, easing: 'linear' });
    flush();
    expect(pathOf(el).style.strokeDasharray).toBe('100 200');
    expect(offset(el)).toBe(100);
    expect(animateCalls).toHaveLength(0);
    // Top at 1200: the window starts at scroll 1200 - 680 = 520.
    scrollTo(600);
    expect(animateCalls).toHaveLength(1);
    expect(animateCalls[0].keyframes.strokeDashoffset).toEqual([100, 0]);
    expect(animateCalls[0].options).toMatchObject({ duration: 900, easing: 'linear' });
    expect(offset(el)).toBe(0);
    // Further on, nothing new.
    scrollTo(900);
    expect(animateCalls).toHaveLength(1);
  });

  it('scrolled back out below, it undraws at once, to draw again; with once it stays', () => {
    const el = card();
    border(el);
    scrollTo(600);
    scrollTo(0);
    expect(offset(el)).toBe(100);
    scrollTo(600);
    expect(animateCalls).toHaveLength(2);

    const kept = card({ left: 0, top: 3000, width: 100, height: 100 });
    border(kept, { once: true });
    scrollTo(2500);
    scrollTo(0);
    expect(offset(kept)).toBe(0);
  });

  it('scrub: the scroll draws it through the window and undraws it going back', () => {
    const el = card();
    const b = border(el, { scrub: true });
    // Window: 520 (top at 85%) to 1200 + 60 - 400 = 860.
    scrollTo(690);
    expect(offset(el)).toBeCloseTo(50);
    expect(b.getProgress()).toBeCloseTo(0.5);
    scrollTo(520 + 340 * 0.25);
    expect(offset(el)).toBeCloseTo(75);
    expect(animateCalls).toHaveLength(0);
  });

  it('seek() sets the drawn share and holds it; replay() undraws and lets the scroll draw it again', () => {
    const el = card();
    const b = border(el);
    b.seek(0.3);
    expect(offset(el)).toBeCloseTo(70);
    scrollTo(600);
    expect(animateCalls).toHaveLength(0);
    b.replay();
    flush();
    expect(animateCalls).toHaveLength(1);
  });
});

describe('scrollBorder: hover', () => {
  it('draws on pointer enter and focus, undraws on leave and blur, from where it is', () => {
    const el = card();
    border(el, { mode: 'hover' });
    expect(svgOf(el)!.getAttribute('data-scroll-border')).toBe('hover');
    expect(offset(el)).toBe(100);
    el.dispatchEvent(new Event('pointerenter'));
    expect(animateCalls.at(-1)!.keyframes.strokeDashoffset).toEqual([100, 0]);
    expect(animateCalls.at(-1)!.options.duration).toBe(400);
    expect(offset(el)).toBe(0);
    el.dispatchEvent(new Event('pointerleave'));
    expect(offset(el)).toBe(100);
    expect(animateCalls).toHaveLength(2);
    // Focus moving inside keeps it drawn; leaving the element undraws it.
    const inner = el.appendChild(document.createElement('button'));
    el.dispatchEvent(new FocusEvent('focusin'));
    expect(offset(el)).toBe(0);
    el.dispatchEvent(new FocusEvent('focusout', { relatedTarget: inner }));
    expect(offset(el)).toBe(0);
    el.dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body }));
    expect(offset(el)).toBe(100);
  });

  it('hovered and focused at once stays drawn until both are gone', () => {
    const el = card();
    border(el, { mode: 'hover' });
    el.dispatchEvent(new Event('pointerenter'));
    el.dispatchEvent(new FocusEvent('focusin'));
    el.dispatchEvent(new Event('pointerleave'));
    expect(offset(el)).toBe(0);
    el.dispatchEvent(new FocusEvent('focusout'));
    expect(offset(el)).toBe(100);
  });

  it('destroy() stops listening', () => {
    const el = card();
    border(el, { mode: 'hover' }).destroy();
    el.dispatchEvent(new Event('pointerenter'));
    expect(animateCalls).toHaveLength(0);
    expect(svgOf(el)).toBeNull();
  });
});

describe('scrollBorder: beam', () => {
  it('one dash of beamLength, round the outline forever at `speed` px a second', () => {
    const el = card();
    border(el, { mode: 'beam' });
    expect(pathOf(el).style.strokeDasharray).toBe('20 80');
    const { keyframes, options } = animateCalls[0];
    expect(keyframes.strokeDashoffset).toEqual([0, -100]);
    expect(options.iterations).toBe(Infinity);
    expect(options.duration).toBeCloseTo((100 / 240) * 1000);
  });

  it('beamLength over 1 is px; speed sets the lap', () => {
    const el = card();
    border(el, { mode: 'beam', beamLength: 30, speed: 50 });
    expect(pathOf(el).style.strokeDasharray).toBe('30 70');
    expect(animateCalls[0].options.duration).toBe(2000);
  });

  it('seek() puts the beam part way round its lap and holds it there', () => {
    const el = card();
    const b = border(el, { mode: 'beam', speed: 100 });
    b.seek(0.25);
    const anim = animateCalls[0].anim;
    expect(anim.pause).toHaveBeenCalled();
    expect(anim.currentTime).toBe(250);
    expect(b.getProgress()).toBeCloseTo(0.25);
  });

  it('destroy() cancels it and takes the svg out', () => {
    const el = card();
    border(el, { mode: 'beam' }).destroy();
    expect(animateCalls[0].anim.cancel).toHaveBeenCalled();
    expect(svgOf(el)).toBeNull();
  });
});

describe('scrollBorder: reduced motion', () => {
  it('a page loaded under it: draw shows the outline finished, without animating', () => {
    reduced = true;
    const el = card();
    border(el);
    border(card(), { scrub: true });
    flush();
    expect(offset(el)).toBe(0);
    expect(animateCalls).toHaveLength(0);
  });

  it('hover shows and hides it at once', () => {
    reduced = true;
    const el = card();
    border(el, { mode: 'hover' });
    expect(offset(el)).toBe(100);
    el.dispatchEvent(new Event('pointerenter'));
    expect(offset(el)).toBe(0);
    expect(animateCalls).toHaveLength(0);
  });

  it('a beam is off: nothing goes in', () => {
    reduced = true;
    const el = card();
    const before = el.outerHTML;
    border(el, { mode: 'beam' });
    expect(el.outerHTML).toBe(before);
    expect(animateCalls).toHaveLength(0);
  });

  it('turned on mid-visit, a beam goes and a drawing finishes', () => {
    const el = card();
    const other = card();
    border(el, { mode: 'beam' });
    border(other);
    reduced = true;
    motionListeners.forEach((cb) => cb({ matches: true }));
    expect(svgOf(el)).toBeNull();
    expect(offset(other)).toBe(0);
  });
});

// ── Wrappers ─────────────────────────────────────────────────────────────────

describe('wrappers', () => {
  it('React <ScrollBorder> renders its element with the border inside, rebuilds on a change, and leaves on unmount', async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    await act(async () => root.render(createElement(ScrollBorder, { as: 'button', mode: 'hover', className: 'buy', id: 'b' }, 'Buy')));
    const btn = host.querySelector('button#b.buy')!;
    expect(svgOf(btn)!.getAttribute('data-scroll-border')).toBe('hover');
    await act(async () => root.render(createElement(ScrollBorder, { as: 'button', mode: 'beam', id: 'b' }, 'Buy')));
    expect(btn.querySelectorAll('svg')).toHaveLength(1);
    expect(svgOf(btn)!.getAttribute('data-scroll-border')).toBe('beam');
    await act(async () => root.unmount());
    expect(document.querySelector('svg')).toBeNull();
  });

  it('Vue <ScrollBorder> renders its tag with the border inside, follows its props, and leaves on unmount', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const mode = ref<'hover' | 'beam'>('hover');
    const app = createApp({ render: () => h(VueScrollBorder, { tag: 'section', mode: mode.value, color: ['#000', '#fff'] }, () => 'hi') });
    app.mount(host);
    await nextTick();
    const sec = host.querySelector('section')!;
    expect(svgOf(sec)!.getAttribute('data-scroll-border')).toBe('hover');
    expect(sec.querySelector('linearGradient')).not.toBeNull();
    mode.value = 'beam';
    await nextTick();
    expect(sec.querySelectorAll('svg')).toHaveLength(1);
    expect(svgOf(sec)!.getAttribute('data-scroll-border')).toBe('beam');
    app.unmount();
    expect(document.querySelector('svg')).toBeNull();
  });

  it('the Svelte action builds again only when an option changes, and leaves on destroy', () => {
    const el = card();
    const action = scrollBorderAction(el, { mode: 'hover' });
    const svg = svgOf(el);
    action.update({ mode: 'hover' });
    expect(svgOf(el)).toBe(svg);
    action.update({ mode: 'beam' });
    expect(svgOf(el)!.getAttribute('data-scroll-border')).toBe('beam');
    action.destroy();
    expect(svgOf(el)).toBeNull();
  });
});
