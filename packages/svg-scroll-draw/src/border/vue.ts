/**
 * svg-scroll-draw/border/vue — a border that traces round an element, in Vue 3.
 *
 *   <ScrollBorder class="card">…</ScrollBorder>                      <!-- draws in on scroll -->
 *   <ScrollBorder tag="button" mode="hover" color="#e11">Buy</ScrollBorder>
 *
 *   const el = useScrollBorder(() => ({ mode: 'beam', color: colors.value }));
 *   <div ref="el" class="plan">…</div>
 *
 * A change to any option builds the border again; unmounting takes it away.
 */
import { defineComponent, h, onMounted, onUnmounted, ref, unref, watch, type PropType, type Ref } from 'vue';
import { scrollBorder, type BorderInset, type BorderMode, type BorderStart, type ScrollBorderInstance, type ScrollBorderOptions } from './index';
import type { TriggerConfig } from '../core/types';

export type { ScrollBorderOptions, ScrollBorderInstance, BorderMode, BorderInset, BorderStart } from './index';

/** Options as a plain object, a ref, or a getter: the getter or ref keeps them live. */
export type MaybeRefOrGetter<T> = T | Ref<T> | (() => T);

function useBorder(el: Ref<HTMLElement | null>, options: () => ScrollBorderOptions): void {
  let border: ScrollBorderInstance | undefined;
  const build = () => {
    border?.destroy();
    border = el.value ? scrollBorder(el.value, options()) : undefined;
  };
  onMounted(build);
  watch(() => JSON.stringify(options()), build);
  onUnmounted(() => border?.destroy());
}

/** Composable: bind the returned ref to the element to trace. Pass a getter or a ref to keep the options live. */
export function useScrollBorder(options: MaybeRefOrGetter<ScrollBorderOptions> = {}): Ref<HTMLElement | null> {
  const el = ref<HTMLElement | null>(null);
  useBorder(el, () => (typeof options === 'function' ? options() : unref(options)));
  return el;
}

/** A boolean prop left undefined when absent, so the border's own default applies. */
const flag = { type: Boolean, default: undefined } as unknown as { type: BooleanConstructor };

/** Component: renders a `<div>` (or `tag`) round its slot and traces its border. */
export const ScrollBorder = defineComponent({
  name: 'ScrollBorder',
  props: {
    tag: { type: String, default: 'div' },
    mode: String as PropType<BorderMode>,
    color: [String, Array] as PropType<string | string[]>,
    width: Number,
    start: String as PropType<BorderStart>,
    direction: String as PropType<'clockwise' | 'counterclockwise'>,
    inset: [String, Number] as PropType<BorderInset>,
    duration: Number,
    easing: String,
    scrub: flag,
    trigger: Object as PropType<TriggerConfig>,
    once: flag,
    roughness: Number,
    seed: Number,
    beamLength: Number,
    speed: Number,
  },
  setup(props, { slots }) {
    const el = ref<HTMLElement | null>(null);
    useBorder(el, () => {
      const { tag, ...options } = props;
      return options as ScrollBorderOptions;
    });
    return () => h(props.tag, { ref: el }, slots.default?.());
  },
});
