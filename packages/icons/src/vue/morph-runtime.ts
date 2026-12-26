/**
 * svg-scroll-draw-icons/vue/morph — the icons that come in morph pairs, as Vue
 * components that take `morph-to` and `active` (with `v-model:active`) on top
 * of every prop the drawing icons take:
 *
 *   <Menu morph-to="x" v-model:active="open" />
 *
 * Its own entry, so an app that never morphs never bundles the morph code.
 */
import { computed, defineComponent, h, inject, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import type { DrawOptions, IconData, MorphController, MorphIconProps, MorphName } from '../core/types.js';
import { findPair, morphIcon, warnNoPair } from '../morph/runtime.js';
import { DRAW_ICON_DEFAULTS, createVueIcon, iconProps, steadyEasing } from './runtime.js';

export type { IconData, MorphController, MorphIconProps, MorphOptions, MorphPair, Trigger } from '../core/types.js';

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

const MORPH_KEYS = ['trigger', 'duration', 'delay', 'once', 'easing', 'scrollStart', 'scrollEnd', 'repeatDelay'] as const;

/** One morph icon's component (`N`: the names it can morph to). Without `morph-to` it is the drawing icon, as from `svg-scroll-draw-icons/vue`. */
export function createMorphVueIcon<N extends string = string>(icon: IconData) {
  const Plain = createVueIcon(icon);
  return defineComponent({
    name: pascal(icon.name),
    inheritAttrs: false,
    props: { ...iconProps, morphTo: String as unknown as PropType<MorphName<N>>, active: { type: Boolean, default: undefined } },
    emits: ['drawComplete', 'update:active'],
    setup(p, { attrs, slots, emit, expose }) {
      const defaults = inject(DRAW_ICON_DEFAULTS, {});
      const el = ref<SVGSVGElement | null>(null);
      const on = ref(false);
      const pair = computed(() => findPair(icon, p.morphTo));
      const controlled = computed(() => p.active !== undefined);
      const state = computed(() => (controlled.value ? !!p.active : on.value));
      let controller: MorphController | null = null;

      const option = steadyEasing((k: (typeof MORPH_KEYS)[number]) => p[k]);
      const start = (): void => {
        controller?.destroy();
        controller = null;
        if (!el.value || !pair.value) return;
        const o: DrawOptions = {};
        for (const k of MORPH_KEYS) (o as Record<string, unknown>)[k] = option(k);
        controller = morphIcon(el.value, icon, {
          ...o,
          morphTo: p.morphTo,
          active: state.value,
          rendered: true,
          controlled: controlled.value,
          onActiveChange(next) {
            if (!controlled.value) on.value = next;
            emit('update:active', next);
          },
          onComplete: () => emit('drawComplete'),
        });
      };
      onMounted(start);
      watch([() => p.morphTo, controlled, ...MORPH_KEYS.map((k) => () => option(k))], start, { flush: 'post' });
      // After the DOM has the new state's elements: morph to it.
      watch(state, (s) => controller?.set(s), { flush: 'post' });
      onBeforeUnmount(() => controller?.destroy());
      expose({ play: () => controller?.play(), set: (v: boolean) => controller?.set(v) });

      return () => {
        if (!pair.value) {
          if (p.morphTo) warnNoPair(icon, p.morphTo);
          const { morphTo: _m, active: _a, ...plain } = p;
          return h(Plain, { ...attrs, ...plain, onDrawComplete: () => emit('drawComplete') }, slots);
        }
        const pr = pair.value;
        const shown = state.value ? (pr.a.name === icon.name ? pr.b : pr.a) : icon;
        const pick = <K extends keyof MorphIconProps>(k: K) => (p[k as keyof typeof p] ?? defaults[k as keyof typeof defaults]) as never;
        const a = svgAttributes(shown, {
          size: pick('size'),
          color: pick('color'),
          strokeWidth: pick('strokeWidth'),
          absoluteStrokeWidth: pick('absoluteStrokeWidth'),
          trigger: 'none',
          className: mergeClasses(defaults.class, attrs.class as string | undefined),
          rest: attrs,
        });
        return h('svg', { ...a, ...attrs, class: a.class, ref: el }, [
          ...shown.node.map(([tag, at], i) => h(tag, { ...at, key: `${shown.name}-${i}` })),
          slots.default?.(),
        ]);
      };
    },
  });
}

/** The type of one morph icon's Vue component. */
export type MorphVueComponent<N extends string = string> = ReturnType<typeof createMorphVueIcon<N>>;
