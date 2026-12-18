import { drawIcon } from '../core/draw.js';
import type { DrawController, DrawOptions, IconData } from '../core/types.js';

export interface DrawActionParams extends DrawOptions {
  icon: Pick<IconData, 'plan' | 'node'> | null;
}

/** `use:draw={{ icon, trigger }}` on an icon's `<svg>`. Used by Icon.svelte; usable on your own markup. */
export function draw(node: SVGSVGElement, params: DrawActionParams) {
  let c: DrawController = drawIcon(node, params.icon, params);
  let key = JSON.stringify({ ...params, icon: undefined, onComplete: undefined });
  return {
    update(next: DrawActionParams) {
      const k = JSON.stringify({ ...next, icon: undefined, onComplete: undefined });
      if (k === key && next.icon === params.icon) return;
      key = k;
      params = next;
      c.destroy();
      c = drawIcon(node, next.icon, next);
    },
    destroy() {
      c.destroy();
    },
  };
}
