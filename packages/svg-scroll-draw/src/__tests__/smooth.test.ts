import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { smoothScroll, type SmoothScrollInstance } from '../smooth';

/**
 * jsdom has no layout and no scrolling, so the page here is a stand-in with a
 * height and a position: this suite covers who gets the wheel, and the sums.
 * Real scrolling, keys and links are in e2e/smooth.spec.ts.
 */
let top = 0;
let height = 5000;
let reduced = false;
let scroll: SmoothScrollInstance | null = null;
const root = document.documentElement;

beforeEach(() => {
  [top, height, reduced, scroll] = [0, 5000, false, null];
  Object.defineProperty(document, 'scrollingElement', { value: root, configurable: true });
  Object.defineProperty(root, 'scrollTop', { get: () => top, set: (y) => { top = y; }, configurable: true });
  Object.defineProperty(root, 'scrollHeight', { get: () => height, configurable: true });
  Object.defineProperty(root, 'clientHeight', { get: () => 800, configurable: true });
  root.scrollTo = ((o: ScrollToOptions) => { top = Math.min(height - 800, Math.max(0, o.top!)); }) as typeof root.scrollTo;
  window.matchMedia = ((q: string) => ({ matches: reduced, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
});
afterEach(() => { scroll?.destroy(); document.body.innerHTML = ''; });

const wheel = (init: WheelEventInit & { wheelDeltaY?: number }, on: Element = document.body) => {
  const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, composed: true, ...init });
  if (init.wheelDeltaY !== undefined) Object.defineProperty(e, 'wheelDeltaY', { value: init.wheelDeltaY });
  on.dispatchEvent(e);
  return e.defaultPrevented;
};
let clock = 0;
const run = (frames: number, ms = 1000 / 60) => {
  const seen: number[] = [];
  for (let i = 0; i < frames; i++) { scroll!.raf((clock += ms)); seen.push(top); }
  return seen;
};
const make = (o = {}) => (scroll = smoothScroll({ autoRaf: false, ...o }));

describe('smoothScroll', () => {
  it('eases a turn of the wheel, softly at first, and arrives', () => {
    make();
    expect(wheel({ deltaY: 100, wheelDeltaY: -120 })).toBe(true);
    const seen = run(120);
    const steps = seen.map((y, i) => y - (seen[i - 1] ?? 0));
    expect(steps[0]).toBeLessThan(Math.max(...steps) * 0.6);
    expect(top).toBe(100);
    expect(scroll!.getState()).toMatchObject({ moving: false, velocity: 0, limit: 4200 });
  });

  it('carries its speed into the next notch', () => {
    make();
    wheel({ deltaY: 100, wheelDeltaY: -120 });
    run(8);
    const before = scroll!.getState().velocity;
    wheel({ deltaY: 100, wheelDeltaY: -120 });
    expect(scroll!.getState().velocity).toBe(before);
    run(150);
    expect(top).toBe(200);
  });

  it('follows a trackpad far more closely than a wheel', () => {
    make();
    wheel({ deltaY: 100, wheelDeltaY: -120 });
    const notch = run(6).at(-1)!;
    scroll!.destroy();
    top = 0;
    make();
    wheel({ deltaY: 100, wheelDeltaY: -301 });
    expect(run(6).at(-1)!).toBeGreaterThan(notch * 1.8);
  });

  it('a long frame does not make it leap', () => {
    make();
    wheel({ deltaY: 1000, wheelDeltaY: -1200 });
    run(3);
    const y = top;
    run(1, 900);
    expect(top - y).toBeLessThan(250);
  });

  it.each([
    ['a zoom', { deltaY: 100, ctrlKey: true }],
    ['a sideways turn', { deltaY: 5, deltaX: 80 }],
    ['shift and the wheel', { deltaY: 100, shiftKey: true }],
    ['up at the top', { deltaY: -100 }],
  ])('leaves %s to the browser', (_, init) => {
    make();
    expect(wheel(init)).toBe(false);
    expect(scroll!.getState().moving).toBe(false);
  });

  it('leaves the wheel alone under reduced motion, and scrollTo goes at once', () => {
    reduced = true;
    make();
    expect(wheel({ deltaY: 100 })).toBe(false);
    const done = vi.fn();
    scroll!.scrollTo(900, { onComplete: done });
    expect(top).toBe(900);
    expect(done).toHaveBeenCalledTimes(1);
    scroll!.scrollBy(50);
    expect(top).toBe(950);
  });

  it('counts lines and pages as well as pixels', () => {
    make({ wheel: 2 });
    wheel({ deltaY: 3, deltaMode: 1 });
    run(150);
    expect(top).toBe(200);
    wheel({ deltaY: 1, deltaMode: 2 });
    run(200);
    expect(top).toBe(200 + 1400);
  });

  it('leaves it to a box that scrolls, contains its scroll, or asks to be ignored', () => {
    make();
    document.body.innerHTML = '<div id="a" style="overflow-y:auto"><p></p></div><div id="b" data-smooth-ignore><p></p></div><div id="c" style="overflow-y:auto;overscroll-behavior-y:contain"><p></p></div>';
    for (const el of Array.from(document.body.children)) {
      Object.defineProperty(el, 'scrollHeight', { value: 500 });
      Object.defineProperty(el, 'clientHeight', { value: 100 });
    }
    const [a, b, c] = Array.from(document.body.children);
    expect(wheel({ deltaY: 100 }, a.firstElementChild!)).toBe(false);
    expect(wheel({ deltaY: 100 }, b.firstElementChild!)).toBe(false);
    c.scrollTop = 400;
    expect(wheel({ deltaY: 100 }, c.firstElementChild!)).toBe(false);
  });

  it('is held by stop(): the wheel does nothing, and neither does scrollTo', () => {
    make();
    scroll!.stop();
    expect(wheel({ deltaY: 100 })).toBe(true);
    scroll!.scrollTo(500);
    scroll!.scrollBy(500);
    run(20);
    expect(top).toBe(0);
    scroll!.start();
    scroll!.scrollBy(60);
    run(120);
    expect(top).toBe(60);
  });

  it('a wheel turn during scrollTo takes over, and its onComplete never comes', () => {
    make();
    const done = vi.fn();
    scroll!.scrollTo(3000, { onComplete: done });
    run(10);
    wheel({ deltaY: 100, wheelDeltaY: -120 });
    run(200);
    expect(top).toBeLessThan(1500);
    expect(done).not.toHaveBeenCalled();
  });

  it('tells onScroll of each step', () => {
    const onScroll = vi.fn();
    make({ onScroll });
    scroll!.scrollTo(420);
    run(150);
    expect(onScroll.mock.calls.length).toBeGreaterThan(10);
    expect(onScroll.mock.calls.at(-1)![0]).toEqual({ scroll: 420, limit: 4200, progress: 0.1, velocity: 0, moving: false });
  });

  it('warns and does nothing for a container or a target that is not there', () => {
    const say = vi.spyOn(console, 'warn').mockImplementation(() => {});
    smoothScroll({ container: '#none' }).scrollTo(10);
    make();
    scroll!.scrollTo('#none');
    expect(say).toHaveBeenCalledTimes(2);
    expect(top).toBe(0);
    say.mockRestore();
  });
});
