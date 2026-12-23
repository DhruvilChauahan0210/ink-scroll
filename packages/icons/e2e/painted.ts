import type { Page } from '@playwright/test';

/**
 * Sets the page's `copied` state and says what the frames around it paint, in order: `copy` or `to` when the icon
 * itself shows, whole, and `morph` for the shapes in between. The state is set inside a frame callback, the hardest
 * place: what a framework puts on the page there is painted before the next callback can cover it.
 *
 * A resize observer runs after a frame's callbacks and right before its paint, so it sees what is about to be shown,
 * where asking from outside the page can look too early or too late.
 */
export const paintedBy = (page: Page, selector: string, to: string): Promise<string[]> =>
  page.evaluate(async ([selector, to]) => {
    const svg = document.querySelector(selector)!;
    const seen: string[] = [];
    const probe = document.body.appendChild(document.createElement('div'));
    probe.style.cssText = 'position:fixed;width:1px;height:1px';
    new ResizeObserver(() => {
      const now = svg.querySelector('g[data-morph]') ? 'morph' : svg.classList.contains(`lucide-${to}`) ? to : 'copy';
      if (seen[seen.length - 1] !== now) seen.push(now);
    }).observe(probe);
    await new Promise<void>((done) => {
      let n = 0;
      let set = Infinity;
      const frame = (): void => {
        if (++n === 3) {
          (window as any).setCopied(true);
          set = performance.now();
        }
        probe.style.width = `${1 + (n % 2)}px`;
        // The morph takes 400 ms; then a while to see that the icon stays.
        if (performance.now() - set > 800) done();
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    probe.remove();
    return seen;
  }, [selector, to]);
