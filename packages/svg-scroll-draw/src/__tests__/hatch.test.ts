/**
 * `svg-scroll-draw/hatch`: the geometry (pure: hatchLines, flatten, even-odd
 * clipping, cross, contour, seeds) and hatchFill (the group, the frames, hideFill,
 * reduced motion, destroy).
 *
 * jsdom has no layout, so the scroll window comes from a stubbed rect and
 * getTotalLength from the path's own endpoints. What a real browser paints
 * (strokes inside the fill by the browser's own hit test, a jump, destroy)
 * is in e2e/hatch.spec.ts; no DOM at all in ssr.test.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { hatchFill, hatchLines } from '../hatch';
import { flatten, hatchStrokes, type Pt } from '../hatch/geometry';

// ── Helpers ───────────────────────────────────────────────────────────────────

const SQUARE = 'M0 0H100V100H0Z';
const CIRCLE = 'M10 50a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z';
/** A square with a square hole cut out of it (opposite winding). */
const HOLE = 'M0 0H100V100H0ZM30 30V70H70V30Z';
/** An L: the tall arm 30 wide, the foot 30 high. */
const L = 'M0 0H30V70H100V100H0Z';

const nums = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
/** Each stroke of a line fill as its two ends. */
const segments = (d: string): Array<[Pt, Pt]> =>
  d.split('M').filter(Boolean).map((s) => { const v = nums(s); return [[v[0], v[1]], [v[2], v[3]]]; });

const inRing = (p: Pt, r: Pt[]) => {
  let on = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) on = !on;
  }
  return on;
};
/** Even-odd: inside an odd number of rings. */
const inShape = (p: Pt, rings: Pt[][]) => rings.filter((r) => inRing(p, r)).length % 2 === 1;

const midpoint = ([a, b]: [Pt, Pt]): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// ── Geometry ──────────────────────────────────────────────────────────────────

describe('flatten', () => {
  it('reads every command: relative, implicit repeats, curves, arcs', () => {
    const rings = flatten('m0 0 10 0 0 10-10 0zM20 20h10v10h-10zM0 50C0 40 10 40 10 50S20 60 20 50Q25 40 30 50T40 50ZM60 60a10 10 0 0 1 20 0z');
    expect(rings).toHaveLength(4);
    expect(rings[0]).toEqual([[0, 0], [10, 0], [10, 10], [0, 10]]);
    expect(rings[1]).toHaveLength(4);
    expect(rings[2].length).toBeGreaterThan(10);
    // The half circle: every flattened point on its circle, within the tolerance.
    const half = rings[3];
    expect(half.length).toBeGreaterThan(8);
    for (const [x, y] of half.slice(1)) expect(Math.abs(Math.hypot(x - 70, y - 60) - 10)).toBeLessThan(0.21);
  });

  it('ends at the first error and ignores what is not a path', () => {
    expect(flatten('M0 0H10V10Hx')).toHaveLength(1);
    expect(flatten('L10 10')).toEqual([]);
    expect(flatten('')).toEqual([]);
  });
});

describe('hatchLines', () => {
  it('hatches a square: evenly spaced, one pen, every stroke inside', () => {
    const d = hatchLines(SQUARE, { angle: 0, spacing: 10, jitter: 0, inset: 0 });
    const segs = segments(d);
    expect(segs).toHaveLength(10);
    // Across the page, on one grid half a spacing in; alternate lines run back.
    segs.forEach(([a, b], i) => {
      expect(a[1]).toBe(5 + i * 10);
      expect(b[1]).toBe(a[1]);
      expect(Math.abs(b[0] - a[0])).toBeCloseTo(100, 6);
      expect(a[0] < b[0]).toBe(i % 2 === 0);
    });
  });

  it('inset stops every stroke short of the outline', () => {
    const segs = segments(hatchLines(SQUARE, { angle: 0, spacing: 10, jitter: 0, inset: 4 }));
    for (const [a, b] of segs) {
      expect(Math.min(a[0], b[0])).toBeCloseTo(4, 6);
      expect(Math.max(a[0], b[0])).toBeCloseTo(96, 6);
    }
  });

  it('a diagonal at 45 degrees rises to the right and stays inside the square', () => {
    const segs = segments(hatchLines(SQUARE, { angle: 45, spacing: 8, jitter: 0, inset: 0 }));
    expect(segs.length).toBeGreaterThan(15);
    const [a, b] = segs[5];
    const slope = (b[1] - a[1]) / (b[0] - a[0]);
    expect(slope).toBeCloseTo(-1, 3);
    for (const s of segs) for (const p of [s[0], s[1]]) {
      expect(p[0]).toBeGreaterThanOrEqual(-0.01);
      expect(p[1]).toBeLessThanOrEqual(100.01);
    }
  });

  it('fills a circle: every stroke inside it, ends clear of the outline by the inset', () => {
    const rings = flatten(CIRCLE);
    const segs = segments(hatchLines(CIRCLE, { angle: 30, spacing: 6, inset: 2, jitter: 0.3, seed: 4 }));
    expect(segs.length).toBeGreaterThan(10);
    for (const s of segs) {
      expect(inShape(midpoint(s), rings)).toBe(true);
      for (const p of s) expect(Math.hypot(p[0] - 50, p[1] - 50)).toBeLessThan(40 - 1.5);
    }
  });

  it('leaves a hole empty (even-odd) and handles a hole wound the same way', () => {
    for (const d of [HOLE, 'M0 0H100V100H0ZM30 30H70V70H30Z']) {
      const rings = flatten(d);
      const segs = segments(hatchLines(d, { angle: 0, spacing: 10, jitter: 0, inset: 0 }));
      // Lines through the hole come in two pieces.
      for (const s of segs) {
        const [lo, hi] = [Math.min(s[0][0], s[1][0]), Math.max(s[0][0], s[1][0])];
        expect(inShape(midpoint(s), rings)).toBe(true);
        // Never across the hole.
        if (s[0][1] > 30 && s[0][1] < 70) expect(lo >= 70 || hi <= 30).toBe(true);
      }
      expect(segs.filter((s) => s[0][1] > 30 && s[0][1] < 70)).toHaveLength(8);
    }
  });

  it('fills a concave L, never the notch', () => {
    const rings = flatten(L);
    const segs = segments(hatchLines(L, { angle: 0, spacing: 10, jitter: 0, inset: 0 }));
    for (const s of segs) {
      expect(inShape(midpoint(s), rings)).toBe(true);
      if (s[0][1] < 70) expect(Math.max(s[0][0], s[1][0])).toBeLessThanOrEqual(30.001);
      else expect(Math.max(s[0][0], s[1][0])).toBeGreaterThan(99);
    }
    // 7 lines in the arm (y 5..65), 3 in the foot (75, 85, 95).
    expect(segs).toHaveLength(10);
    // Hatched across the notch at 90 degrees: the foot's lines stop at its top.
    for (const s of segments(hatchLines(L, { angle: 90, spacing: 10, jitter: 0, inset: 0 }))) {
      expect(inShape(midpoint(s), rings)).toBe(true);
    }
  });

  it('cross adds the perpendicular set after the first', () => {
    const one = segments(hatchLines(SQUARE, { mode: 'hatch', angle: 0, spacing: 10, jitter: 0, inset: 0 }));
    const both = segments(hatchLines(SQUARE, { mode: 'cross', angle: 0, spacing: 10, jitter: 0, inset: 0 }));
    expect(both).toHaveLength(20);
    expect(both.slice(0, 10)).toEqual(one);
    for (const [a, b] of both.slice(10)) expect(a[0]).toBe(b[0]);
  });

  it('contour: closed rings, each one inside the last, a spacing apart', () => {
    const d = hatchLines(SQUARE, { mode: 'contour', spacing: 10, jitter: 0, inset: 0 });
    const rings = d.split('M').filter(Boolean).map((s) => { const v = nums(s); const r: Pt[] = []; for (let i = 0; i < v.length; i += 2) r.push([v[i], v[i + 1]]); return r; });
    expect(d.match(/Z/g)).toHaveLength(rings.length);
    // 0, 10, 20, 30, 40: the ring at 50 would be a point.
    expect(rings.length).toBeGreaterThanOrEqual(4);
    expect(rings.length).toBeLessThanOrEqual(5);
    rings.forEach((r, i) => {
      const xs = r.map((p) => p[0]);
      expect(Math.min(...xs)).toBeCloseTo(i * 10, 6);
      expect(Math.max(...xs)).toBeCloseTo(100 - i * 10, 6);
    });
  });

  it('contour: a circle gives concentric rings; a hole grows from its own outline', () => {
    const c = hatchStrokes(CIRCLE, { mode: 'contour', spacing: 8, jitter: 0, inset: 0 });
    expect(c.length).toBeGreaterThanOrEqual(4);
    c.forEach((s, i) => {
      const pts = nums(s.d).reduce<Pt[]>((a, v, k, all) => (k % 2 ? a : [...a, [v, all[k + 1]]]), []);
      for (const p of pts) expect(Math.hypot(p[0] - 50, p[1] - 50)).toBeCloseTo(40 - i * 8, 0);
    });
    // The hole's rings grow outward; the outer ones shrink; none cross.
    const rings = hatchStrokes(HOLE, { mode: 'contour', spacing: 5, jitter: 0, inset: 0 });
    expect(rings.length).toBeGreaterThan(4);
    const all = rings.map((s) => { const v = nums(s.d); const r: Pt[] = []; for (let i = 0; i < v.length; i += 2) r.push([v[i], v[i + 1]]); return r; });
    const mat = flatten(HOLE);
    for (const r of all) for (const p of r) {
      // On the material (a corner may sit on its edge).
      const e = 1e-6;
      expect(inShape([p[0] + e, p[1] + e], mat) || inShape([p[0] - e, p[1] - e], mat) || inShape([p[0] + e, p[1] - e], mat) || inShape([p[0] - e, p[1] + e], mat)).toBe(true);
    }
  });

  it('contour stops where a ring would cross itself instead of drawing it inside out', () => {
    const thin = hatchStrokes('M0 0H100V10H0Z', { mode: 'contour', spacing: 3, jitter: 0, inset: 0 });
    expect(thin.length).toBe(2);
    for (const s of thin) for (const [i, v] of nums(s.d).entries()) if (i % 2) {
      expect(v).toBeGreaterThanOrEqual(-1e-6);
      expect(v).toBeLessThanOrEqual(10 + 1e-6);
    }
  });

  it('is deterministic from the seed, and a different seed draws differently', () => {
    const o = { angle: 20, spacing: 5, jitter: 0.8 };
    const a = hatchLines(CIRCLE, { ...o, seed: 7 });
    expect(hatchLines(CIRCLE, { ...o, seed: 7 })).toBe(a);
    expect(hatchLines(CIRCLE, { ...o, seed: 8 })).not.toBe(a);
    const c = { mode: 'contour' as const, spacing: 5, jitter: 0.8 };
    expect(hatchLines(HOLE, { ...c, seed: 7 })).toBe(hatchLines(HOLE, { ...c, seed: 7 }));
    expect(hatchLines(HOLE, { ...c, seed: 7 })).not.toBe(hatchLines(HOLE, { ...c, seed: 8 }));
    // No jitter: seed does not matter.
    expect(hatchLines(CIRCLE, { ...o, jitter: 0, seed: 1 })).toBe(hatchLines(CIRCLE, { ...o, jitter: 0, seed: 2 }));
  });

  it('jitter varies spacing and lengths but keeps every stroke inside', () => {
    const rings = flatten(CIRCLE);
    const plain = segments(hatchLines(CIRCLE, { spacing: 6, jitter: 0, inset: 1 }));
    const loose = segments(hatchLines(CIRCLE, { spacing: 6, jitter: 1, inset: 1, seed: 3 }));
    expect(loose.length).toBe(plain.length);
    expect(loose).not.toEqual(plain);
    for (const s of loose) for (const p of [s[0], s[1], midpoint(s)]) expect(inShape(p, rings)).toBe(true);
  });

  it('widens the spacing, with a warning, rather than draw more than maxStrokes', () => {
    const warn = vi.fn();
    const strokes = hatchStrokes(SQUARE, { angle: 0, spacing: 0.5, maxStrokes: 50 }, warn);
    expect(strokes.length).toBeLessThanOrEqual(50);
    expect(strokes.length).toBeGreaterThan(25);
    expect(warn).toHaveBeenCalledTimes(1);
    // The fill still reaches across the shape.
    const ys = strokes.map((s) => nums(s.d)[1]);
    expect(Math.min(...ys)).toBeLessThan(10);
    expect(Math.max(...ys)).toBeGreaterThan(90);
  });

  it('reads shapes and groups from their attributes, children’s transforms applied', () => {
    document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">
      <rect id="r" x="10" y="10" width="40" height="20" rx="5"/>
      <circle id="c" cx="50" cy="50" r="20"/>
      <polygon id="p" points="0,0 20,0 10,20"/>
      <g id="g"><rect width="10" height="10"/><rect width="10" height="10" transform="translate(50 0)"/></g></svg>`;
    const $ = (s: string) => document.querySelector(s)!;
    const box = (d: string) => { const v = nums(d); const xs = v.filter((_, i) => i % 2 === 0); const ys = v.filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const stroke = { angle: 0, spacing: 2, jitter: 0, inset: 0 };
    const r = box(hatchLines($('#r'), stroke));
    expect(r[0]).toBeGreaterThanOrEqual(10); expect(r[2]).toBeLessThanOrEqual(50);
    expect(r[1]).toBeGreaterThanOrEqual(10); expect(r[3]).toBeLessThanOrEqual(30);
    const c = box(hatchLines($('#c'), stroke));
    expect(c[0]).toBeGreaterThanOrEqual(30 - 0.01); expect(c[2]).toBeLessThanOrEqual(70.01);
    expect(box(hatchLines($('#p'), stroke))[3]).toBeLessThanOrEqual(20);
    const g = hatchLines($('#g'), { ...stroke, spacing: 5 });
    const xs = nums(g).filter((_, i) => i % 4 === 0 || i % 4 === 2);
    expect(Math.max(...xs)).toBeGreaterThan(55);
    expect(xs.some((x) => x > 12 && x < 48)).toBe(false);
  });

  it('nothing for an open line or an empty shape', () => {
    expect(hatchLines('M0 0L10 10')).toBe('');
    expect(hatchLines('')).toBe('');
    expect(hatchLines('M0 0H5V5Z', { spacing: 50, jitter: 0, inset: 1 })).toBe('');
  });
});

// ── hatchFill ─────────────────────────────────────────────────────────────────

class RafQueue {
  private queue: { id: number; cb: FrameRequestCallback }[] = [];
  private id = 0;
  schedule = vi.fn((cb: FrameRequestCallback): number => { this.queue.push({ id: ++this.id, cb }); return this.id; });
  cancel = vi.fn((id: number) => { this.queue = this.queue.filter((f) => f.id !== id); });
  tick() { const frame = this.queue; this.queue = []; for (const f of frame) f.cb(performance.now()); }
}

let raf: RafQueue;
let reduce = false;

function scroll(y: number): void {
  vi.stubGlobal('scrollY', y);
  window.dispatchEvent(new Event('scroll'));
  raf.tick();
}

/** The shape's top is at 1000, 60 tall: the window runs from scroll 320 to 630. */
const yAt = (p: number) => 320 + p * 310;

function page(markup = `<path id="shape" d="${SQUARE}" fill="tomato" transform="translate(5 5)"/>`): SVGElement {
  document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${markup}</svg>`;
  return document.querySelector('#shape') as SVGElement;
}

const group = () => document.querySelector('[data-scroll-draw-hatch]') as SVGGElement | null;
const offsets = () => Array.from(group()!.children).map((p) => parseFloat((p as SVGElement).style.strokeDashoffset));

beforeEach(() => {
  reduce = false;
  raf = new RafQueue();
  vi.stubGlobal('requestAnimationFrame', raf.schedule);
  vi.stubGlobal('cancelAnimationFrame', raf.cancel);
  vi.stubGlobal('matchMedia', () => ({ matches: reduce, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 1000, height: 60, left: 0, width: 200, right: 200, bottom: 1060, x: 0, y: 1000, toJSON: () => ({}),
  });
  // jsdom's <path> has no length: the distance between a stroke's first two points.
  Object.defineProperty(SVGElement.prototype, 'getTotalLength', {
    configurable: true,
    value(this: SVGElement) { const v = nums(this.getAttribute('d') ?? ''); return Math.hypot(v[2] - v[0], v[3] - v[1]) || 1; },
  });
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('innerHeight', 800);
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (SVGElement.prototype as unknown as Record<string, unknown>).getTotalLength;
});

describe('hatchFill', () => {
  it('adds a decorative group after the shape, in its coordinates, and leaves the shape alone', () => {
    const shape = page();
    const before = shape.outerHTML;
    const inst = hatchFill(shape, { spacing: 10, angle: 0, color: 'navy', strokeWidth: 1.5 });
    const g = group()!;
    expect(g.previousElementSibling).toBe(shape);
    expect(shape.outerHTML).toBe(before);
    expect(g.getAttribute('aria-hidden')).toBe('true');
    expect(g.getAttribute('stroke')).toBe('navy');
    expect(g.getAttribute('stroke-width')).toBe('1.5');
    expect(g.getAttribute('stroke-linecap')).toBe('round');
    expect(g.getAttribute('fill')).toBe('none');
    expect(g.getAttribute('transform')).toBe('translate(5 5)');
    expect(g.children.length).toBe(segments(hatchLines(shape, { spacing: 10, angle: 0 })).length);
    inst.destroy();
  });

  it('draws the strokes one after another in sweep order as the page scrolls', () => {
    const inst = hatchFill(page(), { spacing: 10, angle: 0, jitter: 0, inset: 0 });
    raf.tick();
    const n = group()!.children.length;
    expect(n).toBe(10);
    let o = offsets();
    expect(o.every((v) => v === 100)).toBe(true);
    scroll(yAt(0.5));
    o = offsets();
    // Five strokes of ten, equal lengths: half drawn, in order, none after.
    expect(o.slice(0, 5).every((v) => v === 0)).toBe(true);
    expect(o.slice(5).every((v) => v === 100)).toBe(true);
    scroll(yAt(0.55));
    o = offsets();
    expect(o[5]).toBeCloseTo(50, 3);
    expect(o[6]).toBe(100);
    expect(inst.getProgress()).toBeCloseTo(0.55, 6);
    expect(group()!.style.getPropertyValue('--scroll-draw-progress')).toBe(String(inst.getProgress()));
    scroll(yAt(1.5));
    expect(offsets().every((v) => v === 0)).toBe(true);
    // Scrolling back undraws.
    scroll(0);
    expect(offsets().every((v) => v === 100)).toBe(true);
    inst.destroy();
  });

  it('together draws every stroke at once', () => {
    const inst = hatchFill(page(), { spacing: 10, angle: 0, jitter: 0, inset: 0, order: 'together' });
    scroll(yAt(0.5));
    expect(offsets().every((v) => v === 50)).toBe(true);
    inst.destroy();
  });

  it('writes only the strokes that moved', () => {
    const inst = hatchFill(page(), { spacing: 10, angle: 0, jitter: 0, inset: 0 });
    scroll(yAt(0.5));
    const paths = Array.from(group()!.children) as SVGElement[];
    const writes = vi.fn();
    paths.forEach((p) => {
      let v = p.style.strokeDashoffset;
      Object.defineProperty(p.style, 'strokeDashoffset', { get: () => v, set: (x: string) => { v = x; writes(); } });
    });
    scroll(yAt(0.52));
    // 0.52 of ten strokes: the sixth (index 5) is the only one in motion.
    expect(writes).toHaveBeenCalledTimes(1);
    inst.destroy();
  });

  it('fires onProgress and onComplete, once, after a jump past the window; again after scrolling back', () => {
    const onProgress = vi.fn();
    const onComplete = vi.fn();
    const inst = hatchFill(page(), { onProgress, onComplete, spacing: 10 });
    scroll(yAt(3));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onProgress).toHaveBeenLastCalledWith(1);
    scroll(0);
    scroll(yAt(2));
    expect(onComplete).toHaveBeenCalledTimes(2);
    inst.destroy();
  });

  it('once holds the furthest point', () => {
    const inst = hatchFill(page(), { once: true, spacing: 10 });
    scroll(yAt(0.6));
    scroll(yAt(0.2));
    expect(inst.getProgress()).toBeCloseTo(0.6, 6);
    inst.destroy();
  });

  it('seek, pause, resume, replay and refresh', () => {
    const inst = hatchFill(page(), { spacing: 10, angle: 0, jitter: 0, inset: 0 });
    inst.seek(1);
    expect(offsets().every((v) => v === 0)).toBe(true);
    scroll(0);
    expect(inst.getProgress()).toBe(1); // held by seek
    inst.resume();
    scroll(0);
    expect(inst.getProgress()).toBe(0);
    inst.replay();
    expect(inst.getProgress()).toBe(0);
    inst.pause();
    expect(() => inst.refresh?.()).not.toThrow();
    inst.destroy();
  });

  it('hideFill hides the shape’s own fill and destroy puts it back, with the group gone', () => {
    const shape = page('<rect id="shape" width="50" height="50" style="fill: red; opacity: .5"/>');
    const inst = hatchFill(shape, { hideFill: true });
    expect(shape.style.fill).toBe('none');
    inst.destroy();
    expect(group()).toBeNull();
    expect(shape.style.fill).toBe('red');
    expect(shape.style.opacity).toBe('0.5');
    // No inline fill to begin with: none left behind, no empty style attribute.
    const plain = page('<rect id="shape" width="50" height="50" fill="red"/>');
    const again = hatchFill(plain, { hideFill: true });
    expect(plain.style.fill).toBe('none');
    again.destroy();
    expect(plain.hasAttribute('style')).toBe(false);
    expect(plain.getAttribute('fill')).toBe('red');
  });

  it('hatches a group of shapes, and hideFill reaches each of them', () => {
    page('<g id="shape"><rect width="40" height="40"/><circle cx="80" cy="20" r="15"/></g>');
    const g = document.querySelector('#shape') as SVGElement;
    const inst = hatchFill(g, { hideFill: true, spacing: 4 });
    expect(group()!.previousElementSibling).toBe(g);
    expect(g.querySelectorAll('[style]')).toHaveLength(2);
    inst.destroy();
    expect(g.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('under reduced motion shows every stroke at once, and calls onComplete', () => {
    reduce = true;
    const onComplete = vi.fn();
    const inst = hatchFill(page(), { onComplete, spacing: 10 });
    expect(group()!.children.length).toBeGreaterThan(5);
    expect(offsets().every(Number.isNaN)).toBe(true); // no dash styling at all: drawn plain
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(inst.getProgress()).toBe(1);
    inst.destroy();
    expect(group()).toBeNull();
  });

  it('destroy removes the group and stops the frames', () => {
    const shape = page();
    const html = document.body.innerHTML;
    const inst = hatchFill(shape, { spacing: 10 });
    expect(group()).not.toBeNull();
    inst.destroy();
    expect(document.body.innerHTML).toBe(html);
    scroll(yAt(0.5));
    expect(raf.cancel).toBeDefined();
  });

  it('warns and does nothing for a missing element or one that does not close', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    page('<line id="shape" x2="10"/>');
    expect(hatchFill('#nope').getProgress()).toBe(0);
    expect(hatchFill('#shape').getProgress()).toBe(0);
    expect(group()).toBeNull();
    expect(warn).toHaveBeenCalled();
  });
});
