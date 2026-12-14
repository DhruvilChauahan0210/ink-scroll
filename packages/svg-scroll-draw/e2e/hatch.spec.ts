import { test, expect, type Page } from '@playwright/test';
import { openFixture, collectErrors, scrollToY, call, settle } from './helpers';

/**
 * `svg-scroll-draw/hatch` in a real browser (fixtures/hatch.html): the
 * strokes it generates, measured by the browser's own geometry (getTotalLength,
 * getPointAtLength, getBBox, isPointInFill); drawn one after another in sweep
 * order as the page scrolls; a jump past the window; scrolling back; destroy()
 * and hideFill; a page loaded under reduced motion.
 */

type Stroke = { drawn: number; len: number; midInFill: boolean; inBox: boolean; clear: boolean };
type Group = { count: number; ariaHidden: string; cap: string; transform: string | null; shapeFill: string; groups: number } | null;

async function at(page: Page, name: string, p: number): Promise<void> {
  await scrollToY(page, await call<number>(page, 'yAt', name, p));
  await settle(page);
}

const strokes = (page: Page, name: string) => call<Stroke[]>(page, 'strokes', name);

test.describe('svg-scroll-draw/hatch', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await openFixture(page, 'hatch.html');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('a decorative group follows each shape, in its coordinates, with nothing drawn yet', async ({ page }) => {
    const g = await call<Group>(page, 'group', 'circle');
    expect(g).not.toBeNull();
    expect(g!.count).toBeGreaterThan(8);
    expect(g!.ariaHidden).toBe('true');
    expect(g!.cap).toBe('round');
    expect(g!.transform).toBe('translate(5 3)');
    expect(g!.groups).toBe(3);
    for (const name of ['circle', 'letter', 'ell']) expect((await strokes(page, name)).every((s) => s.drawn === 0)).toBe(true);
  });

  test('the strokes lie inside the shape: in its box and, midpoint by midpoint, in its fill', async ({ page }) => {
    // The circle (hatched), the A with its hole (cross-hatched): no stroke crosses the hole.
    for (const name of ['circle', 'letter']) {
      const list = await strokes(page, name);
      expect(list.length).toBeGreaterThan(10);
      expect(list.every((s) => s.inBox)).toBe(true);
      expect(list.every((s) => s.midInFill)).toBe(true);
      // And they stop short of the outline (the inset).
      expect(list.every((s) => s.clear)).toBe(true);
    }
    // Contour rings sit in the box.
    const rings = await strokes(page, 'ell');
    expect(rings.length).toBeGreaterThanOrEqual(2);
    expect(rings.every((s) => s.inBox)).toBe(true);
  });

  test('strokes appear one after another, in sweep order, as the page scrolls', async ({ page }) => {
    await at(page, 'circle', 0.5);
    const list = await strokes(page, 'circle');
    const total = list.reduce((n, s) => n + s.len, 0);
    const drawn = list.reduce((n, s) => n + s.len * s.drawn, 0);
    // Half the window: half the ink, from the first stroke on.
    expect(drawn / total).toBeCloseTo(0.5, 1);
    // In order: fully drawn, then at most one part drawn, then not at all.
    const states = list.map((s) => (s.drawn >= 0.999 ? 'done' : s.drawn <= 0.001 ? 'none' : 'part'));
    expect(states[0]).toBe('done');
    expect(states[states.length - 1]).toBe('none');
    expect(states.filter((s) => s === 'part').length).toBeLessThanOrEqual(1);
    expect(states.join(',')).toMatch(/^(done,)+(part,)?(none,?)+$/);
    // A little later, more is drawn and none of it undrawn.
    await at(page, 'circle', 0.75);
    const later = await strokes(page, 'circle');
    list.forEach((s, i) => expect(later[i].drawn).toBeGreaterThanOrEqual(s.drawn - 0.001));
    expect(later.reduce((n, s) => n + s.len * s.drawn, 0)).toBeGreaterThan(drawn);
  });

  test('a jump past the window draws every stroke and completes once; scrolling back undraws them', async ({ page }) => {
    await scrollToY(page, await call<number>(page, 'maxScroll'));
    await settle(page);
    for (const name of ['circle', 'letter', 'ell']) expect((await strokes(page, name)).every((s) => s.drawn >= 0.999)).toBe(true);
    expect(await call(page, 'completed')).toEqual({ circle: 1, letter: 1, ell: 1 });
    await scrollToY(page, 0);
    await settle(page);
    expect((await strokes(page, 'circle')).every((s) => s.drawn === 0)).toBe(true);
    // `once` stays drawn.
    expect((await strokes(page, 'ell')).every((s) => s.drawn >= 0.999)).toBe(true);
  });

  test('hideFill hides the circle’s fill; destroy() removes the group and puts the fill and the shape back', async ({ page }) => {
    expect((await call<Group>(page, 'group', 'circle'))!.shapeFill).toBe('none');
    expect((await call<Group>(page, 'group', 'letter'))!.shapeFill).not.toBe('none');
    await at(page, 'circle', 0.5);
    const out = await call<{ html: string; was: string; groups: number; fill: string }>(page, 'destroy', 'circle');
    expect(out.groups).toBe(2);
    expect(out.html).toBe(out.was);
    expect(out.fill).not.toBe('none');
    expect(await call<Group>(page, 'group', 'circle')).toBeNull();
    // The others are unharmed.
    expect((await call<Group>(page, 'group', 'letter'))!.count).toBeGreaterThan(10);
  });
});

test('under reduced motion every stroke is shown at once', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFixture(page, 'hatch.html');
  for (const name of ['circle', 'letter', 'ell']) {
    const list = await strokes(page, name);
    expect(list.length).toBeGreaterThan(1);
    expect(list.every((s) => s.drawn >= 0.999)).toBe(true);
  }
  expect(await call(page, 'completed')).toEqual({ circle: 1, letter: 1, ell: 1 });
  expect(errors).toEqual([]);
});
