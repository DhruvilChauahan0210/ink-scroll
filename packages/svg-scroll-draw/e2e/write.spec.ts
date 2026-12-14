import { test, expect, type Page } from '@playwright/test';
import { openFixture, collectErrors, scrollToY, call, settle } from './helpers';

/**
 * `svg-scroll-draw/write` in a real browser (fixtures/write.html): two lines in
 * a face of their own, written in order with a pen tip that rides the ink, real stroke
 * lengths and dashes, the pen's order and pace against penTimes, a jump past
 * the window, scrolling back, `once`, a parent narrower than the line, what a
 * screen reader gets, destroy(), and a page loaded under reduced motion.
 */

async function readAt(page: Page, sel: string, p: number): Promise<number[]> {
  await scrollToY(page, await call<number>(page, 'yAt', sel, p));
  let last = '';
  for (let k = 0; k < 10; k++) {
    await settle(page);
    const r = await call<number[]>(page, 'read', sel);
    if (JSON.stringify(r) === last) return r;
    last = JSON.stringify(r);
  }
  return JSON.parse(last) as number[];
}

function near(actual: number[], expected: number[], tol = 0.02): void {
  expect(actual, `${actual} vs ${expected}`).toHaveLength(expected.length);
  actual.forEach((a, i) => expect(Math.abs(a - expected[i]), `${actual} vs ${expected}`).toBeLessThanOrEqual(tol));
}

/** Written strokes, then at most one part way, then strokes not started. */
function inWritingOrder(fractions: number[]): boolean {
  const first = fractions.findIndex((f) => f < 0.999);
  if (first < 0) return true;
  return fractions.slice(0, first).every((f) => f >= 0.999) && fractions.slice(first + 1).every((f) => f <= 0.001);
}

test.describe('svg-scroll-draw/write, two lines with a pen', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await openFixture(page, 'write.html');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('the second line is written after the first, in order, at the pen speed with the line lift', async ({ page }) => {
    const rows = await call<number[][]>(page, 'lines', '#two');
    // Two lines of ink: the strokes' boxes fall into an upper and a lower group, in that order.
    const mid = (rows[0][0] + rows[rows.length - 1][1]) / 2;
    const upper = rows.filter((r) => (r[0] + r[1]) / 2 < mid).length;
    expect(upper).toBeGreaterThan(5);
    expect(upper).toBeLessThan(rows.length - 5);
    rows.forEach((r, i) => expect((r[0] + r[1]) / 2 < mid, `stroke ${i}`).toBe(i < upper));
    for (const p of [0.1, 0.3, 0.45, 0.5, 0.55, 0.7, 0.9, 1]) {
      const got = await readAt(page, '#two', p);
      expect(inWritingOrder(got), `p ${p}: ${got}`).toBe(true);
      // Strokes here are a few tenths of a percent of the run, so what is expected is worked out at
      // the progress the page really reached (a sub-pixel off the p asked for), not at p.
      near(got, await call<number[]>(page, 'expected', '#two', await call<number>(page, 'progress', '#two')));
      // The lower line has not begun while any stroke of the upper line is unwritten.
      if (got.slice(0, upper).some((f) => f < 0.999)) expect(got.slice(upper).every((f) => f <= 0.001)).toBe(true);
    }
  });

  test('align: center sets each line in the middle of its box', async ({ page }) => {
    const { width, strokes } = await call<{ width: number; strokes: number[][] }>(page, 'inkX', '#two');
    const rows = await call<number[][]>(page, 'lines', '#two');
    const mid = (rows[0][0] + rows[rows.length - 1][1]) / 2;
    const centre = (group: number[][]) => (Math.min(...group.map((r) => r[0])) + Math.max(...group.map((r) => r[1]))) / 2;
    const first = strokes.filter((_, i) => (rows[i][0] + rows[i][1]) / 2 < mid);
    const second = strokes.filter((_, i) => (rows[i][0] + rows[i][1]) / 2 >= mid);
    expect(width).toBe(400);
    // Ink sits a few pixels off its advance box (a comma, a round bowl); left-aligned, the shorter line would be 20 or more off.
    expect(Math.abs(centre(first) - width / 2)).toBeLessThan(10);
    expect(Math.abs(centre(second) - width / 2)).toBeLessThan(10);
  });

  test('the pen tip rides the stroke being written, and is hidden before and after', async ({ page }) => {
    const before = await readAt(page, '#two', -0.2);
    expect(before.every((f) => f <= 0.001)).toBe(true);
    expect(await call<{ visible: boolean }>(page, 'tip', '#two')).toMatchObject({ visible: false, hidden: 'true' });
    let measured = 0;
    for (let p = 0.04; p < 1; p += 0.03) {
      await readAt(page, '#two', p);
      const tip = await call<{ visible: boolean; gap: number | null; hidden: string }>(page, 'tip', '#two');
      expect(tip.visible, `p ${p}`).toBe(true);
      if (tip.gap !== null) {
        measured++;
        expect(tip.gap, `p ${p}`).toBeLessThanOrEqual(2);
      }
    }
    expect(measured).toBeGreaterThan(15);
    await readAt(page, '#two', 1.2);
    expect(await call<{ visible: boolean }>(page, 'tip', '#two')).toMatchObject({ visible: false });
  });

  test('without a pen there is none; destroy() removes the pen with the rest', async ({ page }) => {
    expect(await call(page, 'plain')).toBe(true);
    await readAt(page, '#two', 0.5);
    expect(await call(page, 'destroyTwo')).toEqual({ tip: false, svg: false });
  });
});

test.describe('svg-scroll-draw/write', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await openFixture(page, 'write.html');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('writes the line one stroke at a time in writing order, at the pen speed penTimes gives', async ({ page }) => {
    // 1.5 × the heading's 40px.
    expect(await call(page, 'size', '#sig')).toBe(60);
    near(await call<number[]>(page, 'read', '#sig'), await call<number[]>(page, 'expected', '#sig', 0));
    for (const p of [0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
      const got = await readAt(page, '#sig', p);
      expect(inWritingOrder(got), `p ${p}: ${got}`).toBe(true);
      near(got, await call<number[]>(page, 'expected', '#sig', p));
    }
  });

  test('a jump past the window writes the whole line and fires onComplete once', async ({ page }) => {
    await scrollToY(page, await call<number>(page, 'maxScroll'));
    await settle(page);
    const got = await call<number[]>(page, 'read', '#sig');
    expect(got.every((f) => f >= 0.999), String(got)).toBe(true);
    expect(await call(page, 'completed')).toEqual({ sig: 1 });
  });

  test('scrolling back unwrites it; with once it stays written', async ({ page }) => {
    await readAt(page, '#once', 1.2);
    await readAt(page, '#sig', 1.2);
    const sig = await readAt(page, '#sig', -0.2);
    expect(sig.every((f) => f <= 0.001), String(sig)).toBe(true);
    const once = await call<number[]>(page, 'read', '#once');
    expect(once.every((f) => f >= 0.999), String(once)).toBe(true);
  });

  test('a parent narrower than the line scales it down, and it still writes whole', async ({ page }) => {
    const box = await call<{ w: number; h: number; parent: number }>(page, 'box', '#narrow');
    expect(box.w).toBeLessThanOrEqual(box.parent + 0.5);
    expect(box.h).toBeLessThan(60);
    const mid = await readAt(page, '#narrow', 0.5);
    expect(inWritingOrder(mid), String(mid)).toBe(true);
    const end = await readAt(page, '#narrow', 1.1);
    expect(end.every((f) => f >= 0.999), String(end)).toBe(true);
  });

  test('screen readers get the text, and destroy() puts the content back', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Ada Lovelace' })).toBeVisible();
    await expect(page.locator('#sig svg')).toHaveAttribute('aria-hidden', 'true');
    expect(await call(page, 'destroyKept')).toBe(true);
    await expect(page.locator('#kept b')).toHaveText('here');
  });
});

test('under reduced motion the line is written at once', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFixture(page, 'write.html');
  const got = await call<number[]>(page, 'read', '#sig');
  expect(got.length).toBeGreaterThan(0);
  expect(got.every((f) => f >= 0.999), String(got)).toBe(true);
  expect(await call(page, 'completed')).toEqual({ sig: 1 });
  expect(errors).toEqual([]);
});
