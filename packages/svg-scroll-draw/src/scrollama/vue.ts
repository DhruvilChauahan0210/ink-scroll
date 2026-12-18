/**
 * svg-scroll-draw/scrollama/vue — scrollytelling steps in Vue 3, a drop-in for
 * vue-scrollama 3.
 *
 *   <Scrollama :offset="0.5" @step-enter="({ index }) => (step = index)">
 *     <div class="step" data-draw="#line-a">…</div>
 *     <div class="step">…</div>
 *   </Scrollama>
 *
 *   const { resize, destroy, rebuild, isReady } = useScrollama({ container: el, onStepEnter });
 *
 * vue-scrollama's component and composable: every direct child of
 * `<Scrollama>` (a `div.scrollama__steps`) is a step, or those matching
 * `stepSelector`; `step-progress` turns progress on when something listens
 * to it; steps added or removed are picked up. The steps run on
 * svg-scroll-draw/scrollama, so `draw` and `data-draw` work here too, and a
 * change to an option sets the steps up again.
 */
import { defineComponent, getCurrentInstance, h, onBeforeUnmount, onMounted, readonly, ref, unref, watch, type PropType, type Ref } from 'vue';
import scrollama, { type CallbackResponse, type ProgressCallbackResponse, type ScrollamaInstance, type ScrollamaOptions, type StepTarget } from './index';

export type { CallbackResponse, ProgressCallbackResponse, ScrollamaInstance, ScrollamaOptions, StepTarget } from './index';
/** vue-scrollama's names for the payloads. */
export type ScrollamaCallbackPayload = CallbackResponse;
export type ScrollamaProgressPayload = ProgressCallbackResponse;

export interface ScrollamaSetupOptions {
  offset?: number | string;
  progress?: boolean;
  once?: boolean;
  threshold?: number;
  debug?: boolean;
  /** A selector or an element: measure the offset from its top. */
  root?: string | Element;
  /** svg-scroll-draw/scrollama: SVG shapes the steps draw together. */
  draw?: StepTarget;
}

export interface UseScrollamaOptions extends ScrollamaSetupOptions {
  /** The element whose children are the steps. */
  container: HTMLElement | Ref<HTMLElement | null>;
  /** Steps are the container's elements matching this, instead of its direct children. */
  stepSelector?: string;
  onStepEnter?: (payload: CallbackResponse) => void;
  onStepExit?: (payload: CallbackResponse) => void;
  onStepProgress?: (payload: ProgressCallbackResponse) => void;
}

export interface UseScrollamaControls {
  /** Measure the steps again. False before the steps are set up. */
  resize: () => boolean;
  destroy: () => void;
  /** Find the steps again and set them up. */
  rebuild: () => boolean;
  isReady: Readonly<Ref<boolean>>;
}

/** Set the container's steps up when it mounts, and stop on unmount. Options are read on each (re)build. */
export function useScrollama(options: UseScrollamaOptions | (() => UseScrollamaOptions)): UseScrollamaControls {
  const read = () => (typeof options == 'function' ? options() : options);
  const ready = ref(false);
  let s: ScrollamaInstance | null = null;

  const destroy = () => {
    s?.destroy();
    s = null;
    ready.value = false;
  };
  const rebuild = () => {
    destroy();
    const o = read();
    const box = unref(o.container);
    if (!box) return false;
    const { offset, threshold, once, debug, draw } = o;
    const root = typeof o.root == 'string' ? document.querySelector(o.root) : o.root;
    s = scrollama()
      .setup({
        step: o.stepSelector ? box.querySelectorAll(o.stepSelector) : box.children,
        offset, threshold, once, debug, draw, root,
        progress: !!(o.progress || o.onStepProgress),
      })
      .onStepEnter((r) => read().onStepEnter?.(r))
      .onStepExit((r) => read().onStepExit?.(r))
      .onStepProgress((r) => read().onStepProgress?.(r));
    return (ready.value = true);
  };

  onMounted(rebuild);
  onBeforeUnmount(destroy);
  return { resize: () => !!s?.resize(), destroy, rebuild, isReady: readonly(ready) };
}

/** A boolean prop left undefined when absent. */
const flag = { type: Boolean, default: undefined } as unknown as { type: BooleanConstructor };

/** The steps' parent: a `div.scrollama__steps` whose children are the steps. */
export const Scrollama = defineComponent({
  name: 'Scrollama',
  props: {
    stepSelector: String,
    offset: [Number, String] as PropType<number | string>,
    progress: flag,
    once: flag,
    threshold: Number,
    debug: flag,
    root: [String, Object] as PropType<string | Element>,
    draw: [String, Object] as PropType<StepTarget>,
  },
  emits: ['step-enter', 'step-exit', 'step-progress'],
  setup(props, { slots, emit }) {
    const el = ref<HTMLElement | null>(null);
    // Progress is on when something listens to step-progress, as in vue-scrollama.
    const listens = !!getCurrentInstance()?.vnode.props?.['onStepProgress'];
    const { rebuild } = useScrollama(() => ({
      ...props,
      container: el,
      progress: props.progress || listens,
      onStepEnter: (r) => emit('step-enter', r),
      onStepExit: (r) => emit('step-exit', r),
      onStepProgress: (r) => emit('step-progress', r),
    }));
    let mo: MutationObserver | undefined;
    onMounted(() => {
      if (typeof MutationObserver == 'undefined' || !el.value) return;
      mo = new MutationObserver(() => rebuild());
      mo.observe(el.value, { childList: true });
    });
    onBeforeUnmount(() => mo?.disconnect());
    watch(() => [props.stepSelector, props.offset, props.progress, props.once, props.threshold, props.debug, props.root, props.draw], () => rebuild());
    return () => h('div', { ref: el, class: 'scrollama__steps' }, slots.default?.());
  },
});

export default Scrollama;
