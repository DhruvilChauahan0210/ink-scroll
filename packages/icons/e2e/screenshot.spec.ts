import { test } from '@playwright/test';

// Not an assertion: the README's picture. 30 icons frozen at 55% of their draw.
test('30 icons mid-draw', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.goto('/e2e/fixtures/grid.html?trigger=click');
  await page.waitForFunction(() => (window as any).ready);
  await page.evaluate(() => {
    for (const c of Object.values((window as any).icons) as { seek(p: number): void }[]) c.seek(0.55);
    document.getElementById('grid')!.scrollIntoView();
  });
  await page.locator('#grid').screenshot({ path: info.outputPath('icons-mid-draw.png') });
  const out = process.env.ICONS_SHOT;
  if (out) await page.locator('#grid').screenshot({ path: out });
});
