import { expect, test, type Page } from '@playwright/test';

// The page is Solid's server render of e2e/fixtures/solid-app.mjs, hydrated by its browser build.
async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/e2e/fixtures/build/solid.html');
  await page.waitForFunction(() => (window as any).ready);
  return errors;
}

/** The first element's inline dash: set while a draw runs, gone at rest. */
const dash = (page: Page, sel: string) => page.locator(`${sel} > *`).first().evaluate((el) => (el as SVGElement).style.strokeDasharray || (el as SVGElement).style.visibility);

test.describe('Solid', () => {
  test('hydrates the server-rendered icons in place and draws on mount', async ({ page }) => {
    const ssr = await (await page.request.get('/e2e/fixtures/build/solid.html')).text();
    // The server wrote the icon, marked for the no-flash stylesheet.
    const tag = ssr.match(/<svg\b[^>]*id="sd-check"[^>]*>/)![0];
    expect(tag).toMatch(/^<svg data-hk="/);
    expect(tag).toContain('data-scroll-draw-pending=""');
    const errors = await open(page);
    // Hydration kept the server's elements: one <svg> each, its paths once.
    expect(await page.locator('#solid-ssr svg').count()).toBe(6);
    expect(await page.locator('#sd-check path').count()).toBe(1);
    // Solid's server renderer ends a class with a space; hydration keeps the server's attribute.
    expect((await page.locator('#sd-check').getAttribute('class'))!.trim()).toBe('lucide lucide-check lucide-icon');
    expect(await page.locator('#sd-check path').getAttribute('d')).toBe('M20 6 9 17l-5-5');
    expect(await page.locator('#sd-check').getAttribute('width')).toBe('32');
    // The provider's size and class.
    expect(await page.locator('#sd-provided').getAttribute('width')).toBe('40');
    expect((await page.locator('#sd-provided').getAttribute('class'))!.trim()).toBe('lucide lucide-check lucide-icon provided');
    // Drawn on mount: the marker is gone and onDrawComplete fired.
    await expect.poll(() => page.evaluate(() => (window as any).events), { timeout: 3000 }).toContain('solid:check');
    expect(await page.locator('#sd-check').getAttribute('data-scroll-draw-pending')).toBeNull();
    expect(errors).toEqual([]);
  });

  test('hover redraws', async ({ page }) => {
    await open(page);
    expect(await dash(page, '#sd-bell')).toBe('');
    await page.locator('#sd-btn').hover();
    await expect.poll(() => dash(page, '#sd-bell'), { timeout: 1000 }).not.toBe('');
  });

  test('morphs a pair: a click toggles menu ↔ x, and `active` drives copy ↔ check', async ({ page }) => {
    await open(page);
    expect(await page.locator('#sd-menu').getAttribute('class')).toContain('lucide-menu');
    await page.locator('#sd-menu-btn').click();
    // Mid-morph the overlay draws the in-between shapes.
    await expect.poll(() => page.locator('#sd-menu g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#sd-menu').getAttribute('class'), { timeout: 2000 }).toContain('lucide-x');
    await expect.poll(() => page.locator('#sd-menu g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await page.locator('#sd-menu path').evaluateAll((ps) => ps.map((p) => p.getAttribute('d')))).toEqual(['M18 6 6 18', 'm6 6 12 12']);
    expect(await page.evaluate(() => (window as any).events)).toContain('solid:menu:true');
    await page.evaluate(() => (window as any).setCopied(true));
    await expect.poll(() => page.locator('#sd-copy').getAttribute('class'), { timeout: 2000 }).toContain('lucide-check');
    await expect.poll(() => page.locator('#sd-copy g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await page.locator('#sd-copy path').getAttribute('d')).toBe('M20 6 9 17l-5-5');
  });

  test('morphs a 0.4.0 pair on click: loader-circle ↔ circle-check, landing on Lucide\'s elements', async ({ page }) => {
    await open(page);
    const nodes = await page.evaluate(async () => (await fetch('/e2e/fixtures/build/lucide-icon-nodes.json')).json());
    const want = (name: string) => nodes[name].map(([t, a]: [string, Record<string, string>]) => `${t} ${Object.entries(a).map(([k, v]) => `${k}=${v}`).sort().join(' ')}`);
    // Solid's hydration keys (data-hk) are Solid's, not the icon's.
    const got = () => page.locator('#sd-new > :not(g)').evaluateAll((els) => els.map((c) => `${c.tagName.toLowerCase()} ${Array.from(c.attributes).filter((x) => x.name !== 'data-hk').map((x) => `${x.name}=${x.value}`).sort().join(' ')}`));
    expect(await got()).toEqual(want('loader-circle'));
    await page.locator('#sd-new-btn').click();
    await expect.poll(() => page.locator('#sd-new g[data-morph]').count(), { timeout: 500 }).toBe(1);
    await expect.poll(() => page.locator('#sd-new').getAttribute('class'), { timeout: 2000 }).toContain('lucide-circle-check');
    await expect.poll(() => page.locator('#sd-new g[data-morph]').count(), { timeout: 2000 }).toBe(0);
    expect(await got()).toEqual(want('circle-check'));
  });

  test("renders lucide-solid's markup, attribute for attribute", async ({ page }) => {
    await open(page);
    const pairs = await page.locator('#solid-parity > svg').evaluateAll((svgs) =>
      svgs.map((s) => {
        const attrs = Array.from(s.attributes).map((a) => `${a.name}=${a.value}`).sort();
        // lucide-solid also writes its data's `key` on each element (not an SVG attribute); this package does not.
        return { attrs, kids: Array.from(s.children).map((c) => c.outerHTML.replace(/ key="[^"]*"/, '')) };
      }),
    );
    expect(pairs.length).toBe(6);
    for (let k = 0; k < 6; k += 2) expect(pairs[k], `pair ${k / 2}`).toEqual(pairs[k + 1]);
  });
});
