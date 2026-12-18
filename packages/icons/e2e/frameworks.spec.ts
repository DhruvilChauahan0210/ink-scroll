import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/e2e/fixtures/frameworks.html');
  await page.waitForFunction(() => (window as any).ready);
});

test('React, Vue, Svelte and <draw-icon> each render the icon and draw it on mount', async ({ page }) => {
  for (const id of ['r-check', 'v-check', 's-check']) {
    const cls = await page.locator(`#${id}`).getAttribute('class');
    expect(cls, id).toBe('lucide lucide-check');
    expect(await page.locator(`#${id} path`).getAttribute('d')).toBe('M20 6 9 17l-5-5');
  }
  expect(await page.locator('#el-check svg').getAttribute('class')).toBe('lucide lucide-check');
  await expect.poll(() => page.evaluate(() => (window as any).events.sort()), { timeout: 3000 }).toEqual(['element', 'react', 'svelte', 'vue']);
  // React's provider set the size.
  expect(await page.locator('#r-check').getAttribute('width')).toBe('32');
});

test('hover redraws in every framework', async ({ page }) => {
  for (const [btn, icon] of [['r-btn', '#r-bell'], ['v-btn', '#v-bell'], ['s-btn', '#s-bell'], ['el-btn', '#el-bell svg']]) {
    const first = page.locator(`${icon} > *`).first();
    expect(await first.evaluate((el) => (el as SVGElement).style.strokeDasharray), btn).toBe('');
    await page.locator(`#${btn}`).hover();
    await expect
      .poll(() => first.evaluate((el) => (el as SVGElement).style.strokeDasharray || (el as SVGElement).style.visibility), { timeout: 1000 })
      .not.toBe('');
  }
});

test('<draw-icon> resolves Lucide aliases', async ({ page }) => {
  expect(await page.locator('#el-alias svg').getAttribute('class')).toContain('lucide-square-pen');
});
