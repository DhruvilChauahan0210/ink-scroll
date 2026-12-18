import { describe, expect, it } from 'vitest';
import { createPainter, paintStep, timing } from '../src/core/paint';
import type { DrawStep } from '../src/core/types';
import { data } from './helpers';

const styleOf = () => ({ style: {} as Record<string, string>, getAttribute: () => null });

describe('timing', () => {
  it('runs slots one after another at stagger 1, all at once at 0', () => {
    const plan: DrawStep[] = [[0, 16], [1, 16], [2, 16]];
    const seq = timing(plan, 1);
    expect(seq.start).toEqual([0, 4, 8]);
    expect(seq.total).toBe(12);
    const together = timing(plan, 0);
    expect(together.start).toEqual([0, 0, 0]);
    expect(together.total).toBe(4);
  });

  it('weights a slot by the square root of its longest stroke, with a floor for dots', () => {
    const t = timing([[0, 64], [1, 0.01], [1, 4]], 1);
    expect(t.width).toEqual([8, 2]);
    expect(timing([[0, 0.01]], 1).width).toEqual([1.2]);
  });
});

describe('paintStep', () => {
  it('hides an undrawn stroke (no round-cap dot) and clears a finished one', () => {
    const el = styleOf();
    paintStep(el as never, [0, 10], 0, false);
    expect(el.style.visibility).toBe('hidden');
    paintStep(el as never, [0, 10], 1, false);
    expect(el.style).toMatchObject({ visibility: '', strokeDasharray: '', strokeDashoffset: '' });
  });

  it("draws forward from Lucide's start", () => {
    const el = styleOf();
    paintStep(el as never, [0, 10], 0.3, false);
    expect(el.style).toMatchObject({ strokeDasharray: '3 10', strokeDashoffset: '0' });
  });

  it('draws a reversed stroke from its far end', () => {
    const el = styleOf();
    paintStep(el as never, [0, 10, 1], 0.3, false);
    // dash covers [7, 10]
    expect(el.style).toMatchObject({ strokeDasharray: '3 10', strokeDashoffset: '-7' });
  });

  it('starts a closed shape part-way round, wrapping across its own start', () => {
    const el = styleOf();
    paintStep(el as never, [0, 100, 0, 0.75], 0.5, false);
    // A pattern exactly one length long: 50 on from 75 runs 75→100 and 0→25.
    expect(el.style).toMatchObject({ strokeDasharray: '50 50', strokeDashoffset: '-75' });
    paintStep(el as never, [0, 100, 1, 0.75], 0.5, false);
    expect(el.style.strokeDashoffset).toBe('-25'); // 25→75, ending at 75
  });

  it('fades a filled element in with its stroke', () => {
    const el = styleOf();
    paintStep(el as never, [0, 6.28], 0.4, true);
    expect(el.style.fillOpacity).toBe('0.4');
  });
});

describe('createPainter', () => {
  it('draws slot by slot, and skips writes that would not change anything', () => {
    const els = [styleOf(), styleOf()];
    let writes = 0;
    for (const el of els) {
      el.style = new Proxy({} as Record<string, string>, { set: (t, k, v) => ((t[k as string] = v), writes++, true) });
    }
    const p = createPainter(els as never, [[0, 16], [1, 16]], 1, (t) => t);
    p.paint(0.25);
    expect(els[0].style.strokeDasharray).toBe('8 16');
    expect(els[1].style.visibility).toBe('hidden');
    const before = writes;
    p.paint(0.25);
    expect(writes).toBe(before);
    p.paint(1);
    expect(els[1].style.strokeDasharray).toBe('');
    expect(p.last()).toBe(1);
  });

  it("leaves no dash on any element of any icon at progress 1: the icon at rest is Lucide's", async () => {
    // A slot's own progress at 1 is (total - start) / width, which floating point
    // left at 0.9999999999999998 for 857 elements: they kept a dash, on scroll past
    // the window and at the end of every timed draw.
    const { icons } = await data();
    const dashed: string[] = [];
    for (const i of icons) {
      const els = i.node.map(() => ({ style: { strokeDasharray: 'x', strokeDashoffset: 'x', visibility: 'hidden' } as Record<string, string>, getAttribute: () => null }));
      for (const stagger of [0.85, 1, 0.5]) {
        const p = createPainter(els as never, i.plan!, stagger, (t) => t);
        p.paint(0.5);
        p.paint(1);
        els.forEach((el, k) => {
          if (el.style.strokeDasharray || el.style.strokeDashoffset || el.style.visibility) dashed.push(`${i.name}#${k} stagger ${stagger}: ${el.style.strokeDasharray}`);
        });
      }
    }
    expect(dashed).toEqual([]);
  });
});
