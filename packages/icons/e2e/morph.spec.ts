import { expect, test, type Page } from '@playwright/test';

const PAIRS = [
  ['menu', 'x'], ['play', 'pause'], ['sun', 'moon'], ['eye', 'eye-off'], ['plus', 'minus'], ['plus', 'x'],
  ['chevron-down', 'chevron-up'], ['check', 'x'], ['copy', 'check'], ['arrow-right', 'check'], ['search', 'x'],
  ['menu', 'arrow-left'], ['volume-2', 'volume-x'], ['lock', 'lock-open'], ['bell', 'bell-off'], ['mic', 'mic-off'],
  ['maximize', 'minimize'], ['list', 'layout-grid'], ['wifi', 'wifi-off'], ['chevron-right', 'chevron-down'],
];

async function open(page: Page) {
  await page.goto('/e2e/fixtures/morph.html');
  await page.waitForFunction(() => (window as any).ready);
  await page.evaluate(async () => {
    (window as any).nodes = await (await fetch('./build/lucide-icon-nodes.json')).json();
    /** The `<svg>`'s own children (not the morph's overlay) in Lucide's node form, attributes sorted. */
    (window as any).own = (svg: Element) =>
      Array.from(svg.children)
        .filter((c) => !c.hasAttribute('data-morph'))
        .map((c) => `${c.tagName.toLowerCase()} ${Array.from(c.attributes).map((a) => `${a.name}=${a.value}`).sort().join(' ')}`);
    (window as any).lucide = (name: string) =>
      (window as any).nodes[name].map(([t, a]: [string, Record<string, string>]) => `${t} ${Object.entries(a).map(([k, v]) => `${k}=${v}`).sort().join(' ')}`);
  });
}

/** Whether the svg rests as Lucide's `name`: its children exactly Lucide's, no overlay, the class. */
const restsAs = (page: Page, selector: string, name: string) =>
  page.evaluate(([selector, name]) => {
    const svg = document.querySelector(selector)!;
    const w = window as any;
    return !svg.querySelector('g[data-morph]') && svg.classList.contains(`lucide-${name}`) && JSON.stringify(w.own(svg)) === JSON.stringify(w.lucide(name));
  }, [selector, name] as const);

test.describe('morph pairs', () => {
  test("every pair morphs on click to Lucide's other icon exactly, and back", async ({ page }) => {
    await open(page);
    const all = (names: 'a' | 'b') =>
      page.evaluate(([pairs, names]) => {
        const w = window as any;
        return (pairs as string[][]).filter(([a, b]) => {
          const svg = document.querySelector(`svg[data-pair="${a}--${b}"]`)!;
          const name = names === 'a' ? a : b;
          return !(!svg.querySelector('g[data-morph]') && svg.classList.contains(`lucide-${name}`) && !svg.querySelector('[style]') &&
            JSON.stringify(w.own(svg)) === JSON.stringify(w.lucide(name)));
        }).map(([a, b]) => `${a}--${b}`);
      }, [PAIRS, names] as const);
    expect(await all('a')).toEqual([]);
    // One real click, then the rest: every pair's button at once.
    await page.locator('#v-menu--x').click();
    const mid = await page.evaluate(async (pairs) => {
      for (const [a, b] of pairs.slice(1)) (document.getElementById(`v-${a}--${b}`) as HTMLButtonElement).click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      // Mid-morph: each one's Lucide elements hidden, its tracks drawn over them.
      return pairs.filter(([a, b]) => !document.querySelector(`svg[data-pair="${a}--${b}"] g[data-morph] path`)).map(([a, b]) => `${a}--${b}`);
    }, PAIRS);
    expect(mid).toEqual([]);
    await expect.poll(() => all('b'), { timeout: 3000 }).toEqual([]);
    await page.evaluate((pairs) => {
      for (const [a, b] of pairs) (document.getElementById(`v-${a}--${b}`) as HTMLButtonElement).click();
    }, PAIRS);
    await expect.poll(() => all('a'), { timeout: 3000 }).toEqual([]);
  });

  test("frames join up: the overlay starts on A's geometry and ends on B's", async ({ page }) => {
    await open(page);
    const result = await page.evaluate((pairs) => {
      const bad: string[] = [];
      const NS = 'http://www.w3.org/2000/svg';
      /** The union box of the visible strokes in `parent` (a faded-out track does not count). */
      const box = (els: Element[]) => {
        let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const el of els) {
          if (el.getAttribute('opacity') === '0') continue;
          const b = (el as SVGGraphicsElement).getBBox();
          [x0, y0, x1, y1] = [Math.min(x0, b.x), Math.min(y0, b.y), Math.max(x1, b.x + b.width), Math.max(y1, b.y + b.height)];
        }
        return [x0, y0, x1, y1];
      };
      const lucideBox = (name: string) => {
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '24');
        document.body.append(svg);
        for (const [t, a] of (window as any).nodes[name]) {
          const el = document.createElementNS(NS, t);
          for (const k in a) el.setAttribute(k, a[k]);
          svg.append(el);
        }
        const b = box(Array.from(svg.children));
        svg.remove();
        return b;
      };
      for (const [a, b] of pairs) {
        const m = (window as any).morph[`${a}--${b}`];
        const svg = document.querySelector(`svg[data-pair="${a}--${b}"]`)!;
        for (const [t, name] of [[0.001, a], [0.999, b]] as const) {
          m.seek(t);
          const got = box(Array.from(svg.querySelector('g[data-morph]')!.children));
          const want = lucideBox(name);
          const off = Math.max(...got.map((v, k) => Math.abs(v - want[k])));
          if (off > 0.1) bad.push(`${a}→${b} at ${t}: off by ${off.toFixed(3)}`);
        }
        m.seek(0);
      }
      return bad;
    }, PAIRS);
    expect(result).toEqual([]);
  });

  test('hover morphs while hovered, and back on leaving', async ({ page }) => {
    await open(page);
    await page.locator('#hover-btn').hover();
    await expect.poll(() => restsAs(page, '#hover-btn svg', 'pause'), { timeout: 2000 }).toBe(true);
    await page.mouse.move(800, 700);
    await expect.poll(() => restsAs(page, '#hover-btn svg', 'play'), { timeout: 2000 }).toBe(true);
  });

  test('React, Vue, Svelte and <draw-icon> morph on click, and React follows a controlled active', async ({ page }) => {
    await open(page);
    for (const [btn, svg] of [['#r-btn', '#r-menu'], ['#v-btn', '#v-menu'], ['#s-btn', '#s-menu'], ['#el-btn', '#el-menu svg']]) {
      await page.locator(btn).click();
      await expect.poll(() => restsAs(page, svg, 'x'), { timeout: 2000, message: btn }).toBe(true);
    }
    expect((await page.evaluate(() => (window as any).events)).sort()).toEqual(['element:true', 'react:true', 'svelte:true', 'vue:true']);
    await page.locator('#r-toggle').click();
    await expect.poll(() => page.locator('#r-copy g[data-morph]').count(), { timeout: 400 }).toBe(1);
    await expect.poll(() => restsAs(page, '#r-copy', 'check'), { timeout: 2000 }).toBe(true);
    // The element's active attribute moves it back.
    await page.evaluate(() => {
      const el = document.getElementById('el-menu')!;
      el.setAttribute('active', '');
      el.removeAttribute('active');
    });
    await expect.poll(() => restsAs(page, '#el-menu svg', 'menu'), { timeout: 2000 }).toBe(true);
  });

  test('scroll maps the morph to the scroll position', async ({ page }) => {
    await open(page);
    const place = (frac: number) =>
      page.evaluate(async (frac) => {
        const top = document.getElementById('scroll-sun')!.getBoundingClientRect().top + scrollY;
        scrollTo(0, top - innerHeight * frac);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return (window as any).morph.scroll.progress();
      }, frac);
    expect(await place(1.1)).toBe(0);
    expect(await restsAs(page, '#scroll-sun', 'sun')).toBe(true);
    const mid = await place(0.8);
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(0.8);
    expect(await page.locator('#scroll-sun g[data-morph]').count()).toBe(1);
    expect(await place(0.4)).toBe(1);
    expect(await restsAs(page, '#scroll-sun', 'moon')).toBe(true);
  });
});

test.describe('morph under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('a click lands at once; scroll shows the end state', async ({ page }) => {
    await open(page);
    await page.locator('#v-menu--x').click();
    expect(await restsAs(page, 'svg[data-pair="menu--x"]', 'x')).toBe(true);
    expect(await restsAs(page, '#scroll-sun', 'moon')).toBe(true);
  });
});

test.describe('the default trigger', () => {
  test('view: an icon waits empty below the fold and draws once it is in view', async ({ page }) => {
    await page.goto('/e2e/fixtures/grid.html?trigger=default');
    await page.waitForFunction(() => (window as any).ready);
    const check = () => page.evaluate(() => (window as any).icons.Check.progress());
    await page.waitForTimeout(300);
    expect(await check()).toBe(0);
    expect(await page.locator('svg[data-name="Check"] path').evaluate((p) => (p as SVGElement).style.visibility)).toBe('hidden');
    await page.locator('svg[data-name="Check"]').scrollIntoViewIfNeeded();
    await expect.poll(check, { timeout: 3000 }).toBe(1);
    expect(await page.locator('svg[data-name="Check"] path').getAttribute('style')).toBeFalsy();
  });
});
