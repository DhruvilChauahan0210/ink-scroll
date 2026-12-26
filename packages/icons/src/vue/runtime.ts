import { defineComponent, h, inject, onBeforeUnmount, onMounted, ref, watch, type InjectionKey, type PropType } from 'vue';
import { drawIcon } from '../core/draw.js';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import { toKebab } from '../core/registry.js';
import type { DrawController, DrawOptions, IconData, IconNode, IconProps, Trigger } from '../core/types.js';

export type { DrawOptions, IconData, IconNode, IconProps, Trigger };

/** Defaults for every icon below a component that provides them: `provide(DRAW_ICON_DEFAULTS, { trigger: 'hover' })`. */
export const DRAW_ICON_DEFAULTS: InjectionKey<IconProps & { class?: string }> = Symbol('draw-icon-defaults');

/** Every icon component's props. */
export const iconProps = {
  size: [Number, String] as PropType<number | string>,
  color: String,
  strokeWidth: [Number, String] as PropType<number | string>,
  absoluteStrokeWidth: { type: Boolean, default: undefined },
  trigger: String as PropType<Trigger>,
  duration: Number,
  delay: Number,
  stagger: Number,
  once: { type: Boolean, default: undefined },
  easing: [String, Function] as PropType<DrawOptions['easing']>,
  scrollStart: String,
  scrollEnd: String,
  repeatDelay: Number,
  iconNode: Array as PropType<IconNode>,
};

const DRAW_KEYS = ['trigger', 'duration', 'delay', 'stagger', 'once', 'easing', 'scrollStart', 'scrollEnd', 'repeatDelay'] as const;

/**
 * Read a draw option, an easing function as one stand-in for whichever is the
 * latest: written inline it is a new function on every render, and would start the draw over.
 */
export function steadyEasing<K extends string>(read: (k: K) => unknown): (k: K) => unknown {
  let latest: (t: number) => number;
  const standIn = (t: number): number => latest(t);
  return (k) => {
    const v = read(k);
    if (k !== 'easing' || typeof v !== 'function') return v;
    latest = v as typeof latest;
    return standIn;
  };
}

function makeComponent(fixed: IconData | null, displayName: string) {
  return defineComponent({
    name: displayName,
    inheritAttrs: false,
    props: iconProps,
    emits: ['drawComplete'],
    setup(p, { attrs, slots, emit, expose }) {
      const defaults = inject(DRAW_ICON_DEFAULTS, {});
      const el = ref<SVGSVGElement | null>(null);
      let controller: DrawController | null = null;
      const pick = <K extends keyof IconProps>(k: K): IconProps[K] => (p[k as keyof typeof p] ?? defaults[k]) as IconProps[K];
      const icon = (): IconData => fixed ?? { name: '', node: p.iconNode ?? [] };

      const option = steadyEasing(pick);
      const start = (): void => {
        controller?.destroy();
        if (!el.value) return;
        const o: DrawOptions = {};
        for (const k of DRAW_KEYS) (o as Record<string, unknown>)[k] = option(k);
        o.onComplete = () => emit('drawComplete');
        controller = drawIcon(el.value, icon(), o);
      };
      onMounted(start);
      // Each compared by value, and after the render: the new elements are in the page by then.
      watch([...DRAW_KEYS.map((k) => () => option(k)), () => JSON.stringify(p.iconNode)], start, { flush: 'post' });
      onBeforeUnmount(() => controller?.destroy());
      expose({ play: () => controller?.play(), seek: (v: number) => controller?.seek(v) });

      return () => {
        const data = icon();
        const a = svgAttributes(data, {
          size: pick('size'),
          color: pick('color'),
          strokeWidth: pick('strokeWidth'),
          absoluteStrokeWidth: pick('absoluteStrokeWidth'),
          trigger: pick('trigger'),
          className: mergeClasses(defaults.class, attrs.class as string | undefined),
          rest: attrs,
        });
        if (!data.name) a.class = mergeClasses('lucide', defaults.class, attrs.class as string | undefined);
        return h('svg', { ...a, ...attrs, class: a.class, ref: el }, [
          ...data.node.map(([tag, at]) => h(tag, at)),
          slots.default?.(),
        ]);
      };
    },
  });
}

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** One icon's component. */
export function createVueIcon(icon: IconData) {
  return makeComponent(icon, pascal(icon.name));
}

/** `<Icon :icon-node="…" />` for your own icon node, drawn in element order. */
export const Icon = makeComponent(null, 'Icon');

/** Lucide's `createLucideIcon(name, iconNode)`. */
export function createLucideIcon(name: string, iconNode: IconNode) {
  return makeComponent({ name: toKebab(name), node: iconNode }, pascal(toKebab(name)));
}

/** The type of one icon's Vue component. */
export type DrawIconVueComponent = ReturnType<typeof createVueIcon>;
