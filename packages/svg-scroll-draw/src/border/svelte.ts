/**
 * svg-scroll-draw/border/svelte — a Svelte action that traces an element's border.
 *
 *   <div class="card" use:scrollBorderAction>…</div>
 *   <button use:scrollBorderAction={{ mode: 'hover', color: '#e11' }}>Buy</button>
 *
 * A plain function, so it needs no Svelte at runtime and works in Svelte 3, 4
 * and 5. A change to any option builds the border again.
 */
import { scrollBorder, type ScrollBorderOptions } from './index';

export type { ScrollBorderOptions, ScrollBorderInstance, BorderMode, BorderInset, BorderStart } from './index';

/** Svelte action: trace the border of the node it is used on. */
export function scrollBorderAction(node: HTMLElement, options: ScrollBorderOptions = {}) {
  let key = JSON.stringify(options);
  let border = scrollBorder(node, options);
  return {
    update(next: ScrollBorderOptions = {}) {
      if (JSON.stringify(next) === key) return;
      key = JSON.stringify(next);
      border.destroy();
      border = scrollBorder(node, next);
    },
    destroy() {
      border.destroy();
    },
  };
}
