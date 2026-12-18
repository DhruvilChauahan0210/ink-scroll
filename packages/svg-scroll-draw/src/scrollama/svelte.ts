/**
 * svg-scroll-draw/scrollama/svelte — a Svelte action for scrollytelling steps.
 *
 *   <div use:scrollamaAction={{ offset: 0.5, onStepEnter: ({ index }) => (step = index) }}>
 *     <section data-draw="#line-a">…</section>
 *     <section>…</section>
 *   </div>
 *
 * The node's children are the steps, or the elements in it matching `step`.
 * The callbacks are read live, and the node also dispatches `stepenter`,
 * `stepexit` and `stepprogress` events with the payload as `detail` (Svelte 4
 * `on:stepenter`, Svelte 5 `onstepenter`). A change to any other option sets
 * the steps up again. A plain function: no Svelte at runtime, Svelte 3, 4, 5.
 */
import scrollama, { type CallbackResponse, type ProgressCallbackResponse, type ScrollamaInstance, type ScrollamaOptions } from './index';
import { changed } from './wrap';

export type { CallbackResponse, ProgressCallbackResponse, ScrollamaInstance, ScrollamaOptions, StepTarget } from './index';

export interface ScrollamaActionOptions extends Partial<ScrollamaOptions> {
  onStepEnter?: (response: CallbackResponse) => void;
  onStepExit?: (response: CallbackResponse) => void;
  /** Turns progress on. */
  onStepProgress?: (response: ProgressCallbackResponse) => void;
}

/** Svelte action: the node's steps, set up until the node goes. */
export function scrollamaAction(node: HTMLElement, options: ScrollamaActionOptions = {}) {
  let o = options;
  let s: ScrollamaInstance;
  const fire = (name: 'Enter' | 'Exit' | 'Progress') => (r: CallbackResponse) => {
    (o[`onStep${name}`] as ((r: CallbackResponse) => void) | undefined)?.(r);
    node.dispatchEvent(new CustomEvent(`step${name.toLowerCase()}`, { detail: r }));
  };
  const make = () => {
    s = scrollama()
      .setup({
        ...o,
        step: typeof o.step == 'string' ? node.querySelectorAll(o.step) : o.step || node.children,
        progress: !!(o.progress || o.onStepProgress),
      })
      .onStepEnter(fire('Enter'))
      .onStepExit(fire('Exit'))
      .onStepProgress(fire('Progress'));
  };
  make();
  return {
    update(next: ScrollamaActionOptions = {}) {
      const was = o;
      o = next;
      if (changed(was, next) || was.step !== next.step || !was.onStepProgress != !next.onStepProgress) {
        s.destroy();
        make();
      }
    },
    destroy() {
      s.destroy();
    },
  };
}
