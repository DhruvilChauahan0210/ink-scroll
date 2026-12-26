import { vi } from 'vitest';
import type { IconData } from '../src/core/types';

/** Two icons written out, for tests that need no Lucide data. */
export const CHECK: IconData = { name: 'check', node: [['path', { d: 'M20 6 9 17l-5-5' }]], plan: [[0, 22.6, 1]] };
export const LINE: IconData = { name: 'minus', node: [['path', { d: 'M5 12h14' }]], plan: [[0, 14]] };

/** Frames by hand: `flush(ms)` runs them 16 ms apart. */
export function fakeFrames() {
  let now = 0;
  let id = 0;
  const frames = new Map<number, (t: number) => void>();
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => (frames.set(++id, f), id));
  vi.stubGlobal('cancelAnimationFrame', (n: number) => void frames.delete(n));
  return (ms: number): void => {
    for (let t = 0; t < ms; t += 16) {
      now += 16;
      const run = [...frames.values()];
      frames.clear();
      for (const f of run) f(now);
    }
  };
}

/**
 * An IntersectionObserver that reports what `see()` tells it. The runtime keeps
 * its observers for the life of the page, so the class keeps every one made.
 */
type Entry = { target: Element; isIntersecting: boolean };
export class FakeObserver {
  static all: FakeObserver[] = [];
  watching = new Set<Element>();
  constructor(private cb: (entries: Entry[]) => void) {
    FakeObserver.all.push(this);
  }
  observe(el: Element) {
    this.watching.add(el);
  }
  unobserve(el: Element) {
    this.watching.delete(el);
  }
  disconnect() {
    this.watching.clear();
  }
  /** Tell every observer watching `target` whether it is on screen. */
  static see(target: Element, isIntersecting: boolean) {
    for (const o of FakeObserver.all) if (o.watching.has(target)) o.cb([{ target, isIntersecting }]);
  }
}
