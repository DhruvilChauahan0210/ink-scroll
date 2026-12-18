import { expect, test, type Page } from '@playwright/test';

/**
 * Per element of the icon named `name`: how much of it shows (0–1), and
 * whether given points of Lucide's path (as fractions of its length) are inside
 * the drawn part. Read from the inline dash styles the runtime writes.
 */
async function strokes(page: Page, name: string, probes: number[] = []) {
  return page.evaluate(([name, probes]) => {
    const svg = document.querySelector(`svg[data-name="${name}"]`)!;
    return Array.from(svg.children).map((el) => {
      const g = el as SVGGeometryElement & { style: CSSStyleDeclaration };
      if (g.style.visibility === 'hidden') return { shown: 0, at: (probes as number[]).map(() => false) };
      const dash = g.style.strokeDasharray;
      if (!dash) return { shown: 1, at: (probes as number[]).map(() => true) };
      const [on, off] = dash.split(/[\s,]+/).map(parseFloat);
      const offset = parseFloat(g.style.strokeDashoffset || '0');
      const period = on + off;
      const L = (window as any).lib[name].plan[Array.from(svg.children).indexOf(el)][1];
      const inside = (x: number) => ((((x + offset) % period) + period) % period) < on;
      return { shown: on / L, at: (probes as number[]).map((f) => inside(f * L)) };
    });
  }, [name, probes] as const);
}

async function open(page: Page, query = '') {
  await page.goto(`/e2e/fixtures/grid.html${query}`);
  await page.waitForFunction(() => (window as any).ready);
  await page.evaluate(() => {
    (window as any).planLength = (name: string, i: number) => (window as any).lib[name] ? (window as any).lib[name].plan[i][1] : NaN;
  });
}

/** Scroll so the icon `name` (default: the first row) sits `frac` of the way down the viewport. */
async function rowAt(page: Page, frac: number, name = 'Check') {
  await page.evaluate(([frac, name]) => {
    const top = document.querySelector(`svg[data-name="${name}"]`)!.getBoundingClientRect().top + scrollY;
    scrollTo(0, top - innerHeight * (frac as number));
  }, [frac, name] as const);
  // Two frames for the scroll engine to paint.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

test.describe('scroll trigger', () => {
  test('draws each icon in its order, as the row moves up the screen', async ({ page }) => {
    await open(page);
    // Below its window: nothing drawn.
    await rowAt(page, 1.2);
    expect((await strokes(page, 'ArrowRight')).map((s) => s.shown)).toEqual([0, 0]);

    // Half way through its window ('top 95%' → 'top 65%').
    await rowAt(page, 0.8);
    const arrow = await strokes(page, 'ArrowRight');
    expect(arrow[0].shown).toBe(1); // the shaft is done…
    expect(arrow[1].shown).toBeGreaterThan(0); // …the head has started
    expect(arrow[1].shown).toBeLessThan(0.5);

    // The check draws from its short stroke: Lucide's path ends there.
    const [check] = await strokes(page, 'Check', [0.02, 0.98]);
    expect(check.at).toEqual([false, true]);

    // circle-check: the circle first, from 12 o'clock clockwise; the tick waits.
    await rowAt(page, 0.8, 'CircleCheck');
    const [circle, tick] = await strokes(page, 'CircleCheck', [0.76, 0.0, 0.5, 0.74]);
    expect(circle.shown).toBeGreaterThan(0.4);
    expect(circle.shown).toBeLessThan(1);
    // 0.76 is just past 12 o'clock, 0 is 3 o'clock, 0.5 is 9 o'clock, 0.74 just before 12.
    expect(circle.at).toEqual([true, true, false, false]);
    expect(tick.shown).toBe(0);

    // Past its window: every icon is whole, with no dash styles left.
    await rowAt(page, 0.4, 'CircleCheck');
    for (const name of ['ArrowRight', 'Check', 'CircleCheck', 'Settings', 'Calendar']) {
      expect((await strokes(page, name)).every((s) => s.shown === 1), name).toBe(true);
    }

    // Scrolling back undraws (once is off).
    await rowAt(page, 1.2);
    expect((await strokes(page, 'Check'))[0].shown).toBe(0);
  });

  test("past its window an icon is exactly Lucide's: no dash styles left on any element", async ({ page }) => {
    // The strokes() check above reads the dash pattern, and a dash a hair short of
    // whole reads as drawn: floating point left 857 elements at 0.9999999999999998
    // of their stroke at progress 1, which kept a dash on an icon at rest.
    await open(page);
    const styled = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('#grid svg > *'))
          .filter((el) => { const s = (el as SVGElement).style; return s.strokeDasharray || s.strokeDashoffset || s.visibility; })
          .map((el) => `${el.closest('svg')!.getAttribute('data-name')} ${(el as SVGElement).style.strokeDasharray}`),
      );
    // Mid-window first, so every icon carries dashes, then the whole grid past its windows.
    await rowAt(page, 0.8);
    expect((await styled()).length).toBeGreaterThan(0);
    await rowAt(page, 0.2, 'ShoppingCart');
    expect(await styled()).toEqual([]);
  });

  test('an icon the page ends before its window finishes is finished at the bottom', async ({ page }) => {
    await open(page);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => page.evaluate(() => (window as any).footer.progress()), { timeout: 3000 }).toBe(1);
    // Finished, it is Lucide's icon: no dash styles left.
    expect(await page.evaluate(() => Array.from(document.querySelectorAll('#footer-icon > *')).map((el) => (el as SVGElement).style.cssText).filter(Boolean))).toEqual([]);
  });

  test('the no-flash marker is gone once the script has set the start state', async ({ page }) => {
    await open(page);
    expect(await page.locator('[data-scroll-draw-pending]').count()).toBe(0);
  });
});

test.describe('hover trigger', () => {
  test('rests drawn, redraws from the button around it', async ({ page }) => {
    await open(page);
    await page.locator('#btn-Check').scrollIntoViewIfNeeded();
    const state = () =>
      page.evaluate(() => {
        const p = document.querySelector('#btn-Check path') as SVGPathElement;
        return { hidden: p.style.visibility === 'hidden', dash: p.style.strokeDasharray };
      });
    expect(await state()).toEqual({ hidden: false, dash: '' });
    await page.locator('#btn-Check').hover({ position: { x: 60, y: 10 } }); // on the label, not the icon
    await page.waitForTimeout(150);
    const mid = await state();
    expect(mid.hidden || mid.dash !== '').toBe(true);
    await expect.poll(state, { timeout: 2000 }).toEqual({ hidden: false, dash: '' });
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('every icon just shows, whole, with no dash styles', async ({ page }) => {
    await open(page, '?trigger=mount');
    await rowAt(page, 0.5);
    const all = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#grid svg > *')).map((el) => (el as SVGElement).getAttribute('style') ?? ''),
    );
    expect(all.length).toBeGreaterThan(60);
    expect(all.filter(Boolean)).toEqual([]);
    expect(await page.locator('[data-scroll-draw-pending]').count()).toBe(0);
  });
});

test.describe('geometry', () => {
  test("every icon renders Lucide's geometry", async ({ page }) => {
    await page.goto('/e2e/fixtures/lengths.html');
    await page.waitForFunction(() => (window as any).ready, null, { timeout: 30_000 });
    const result = await page.evaluate(() => {
      const plans = (window as any).plans;
      const theirs = new Map(Array.from(document.querySelectorAll('#theirs svg')).map((s) => [s.getAttribute('data-name'), s]));
      const bad: string[] = [];
      let elements = 0;
      for (const svg of Array.from(document.querySelectorAll('#ours svg'))) {
        const name = svg.getAttribute('data-name')!;
        const other = theirs.get(name)!;
        const a = Array.from(svg.children) as SVGGeometryElement[];
        const b = Array.from(other.children) as SVGGeometryElement[];
        if (a.length !== b.length) bad.push(`${name}: ${a.length} vs ${b.length} elements`);
        a.forEach((el, i) => {
          elements++;
          const x = el.getBBox(), y = b[i].getBBox();
          if (Math.abs(x.x - y.x) + Math.abs(x.y - y.y) + Math.abs(x.width - y.width) + Math.abs(x.height - y.height) > 0.01) bad.push(`${name}[${i}] bbox`);
        });
      }
      return { bad, elements, icons: document.querySelectorAll('#ours svg').length };
    });
    expect(result.icons).toBeGreaterThan(2000);
    expect(result.bad).toEqual([]);
  });
});

/**
 * Rasterise one icon (with the dash styles the runtime wrote) and report how
 * many dark pixels fall in small boxes around the given points (viewBox units).
 */
async function inkAt(page: Page, name: string, points: [number, number][]) {
  return page.evaluate(async ([name, points]) => {
    const svg = document.querySelector(`svg[data-name="${name}"]`)!.cloneNode(true) as SVGSVGElement;
    svg.setAttribute('width', '240');
    svg.setAttribute('height', '240');
    svg.setAttribute('stroke', '#000');
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 240;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return (points as [number, number][]).map(([x, y]) => {
      const d = ctx.getImageData(x * 10 - 6, y * 10 - 6, 12, 12).data;
      let ink = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 128) ink++;
      return ink;
    });
  }, [name, points] as const);
}

test.describe('what the dashes show', () => {
  test("a circle starts at 12 o'clock and closes with no gap", async ({ page }) => {
    await open(page, '?trigger=click');
    // circle-check's circle is r=10 around (12, 12): 12 o'clock is (12, 2), 3 o'clock (22, 12), 9 o'clock (2, 12).
    await page.evaluate(() => (window as any).icons.CircleCheck.seek(0.3));
    const [top, right, left] = await inkAt(page, 'CircleCheck', [[12, 2], [22, 12], [2, 12]]);
    expect(top).toBeGreaterThan(20);
    expect(right).toBeGreaterThan(20);
    expect(left).toBe(0);
    // The circle's own slot ends at 0.785 of the whole draw: just before, the
    // pen is back near 12 o'clock and only a sliver short of it.
    await page.evaluate(() => (window as any).icons.CircleCheck.seek(0.78));
    const [top2, left2] = await inkAt(page, 'CircleCheck', [[12, 2], [2, 12]]);
    expect(left2).toBeGreaterThan(20);
    expect(top2).toBeGreaterThan(20);
  });

  test('a dash of the build-time length covers each shape whole', async ({ page }) => {
    await open(page, '?trigger=click');
    // Every element at 99.9% of its own stroke against the finished icon.
    for (const name of ['CircleCheck', 'Calendar', 'Settings', 'Clock', 'Info', 'Search', 'Heart']) {
      await page.evaluate((name) => (window as any).icons[name].seek(1), name);
      const full = await inkAt(page, name, [[12, 2], [12, 22], [2, 12], [22, 12], [3, 5], [21, 19]]);
      await page.evaluate((name) => {
        const svg = document.querySelector(`svg[data-name="${name}"]`)!;
        const plan = (window as any).lib[name].plan;
        Array.from(svg.children).forEach((el, i) => {
          const [, L, r, s] = plan[i];
          (window as any).lib.paintStep(el, [0, L, r, s], 0.999, false);
        });
      }, name);
      const almost = await inkAt(page, name, [[12, 2], [12, 22], [2, 12], [22, 12], [3, 5], [21, 19]]);
      almost.forEach((ink, k) => expect(Math.abs(ink - full[k]), `${name} point ${k}`).toBeLessThanOrEqual(6));
    }
  });
});
