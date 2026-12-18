/**
 * svg-scroll-draw/annotate/vue — hand-drawn annotations for Vue 3.
 *
 *   <Annotate type="box" :show="seen">forty</Annotate>
 *   <Annotate type="underline" scroll>drawn as it scrolls into view</Annotate>
 *
 *   const el = useAnnotate(() => ({ type: 'circle', show: seen.value }));
 *   <span ref="el">forty</span>
 *
 * A change to `type`, `multiline`, `rtl` or a scroll option builds a new
 * annotation; the style options are set on the live one.
 */
import { defineComponent, h, onMounted, onUnmounted, ref, unref, watch, type PropType, type Ref } from 'vue';
import { annotate, type Annotation, type AnnotationConfig, type AnnotationPadding, type AnnotationType, type BracketType } from './index';
import { setDelay, shapeKey, syncStyle } from './wrap';

export type { Annotation, AnnotationConfig, AnnotationType, BracketType, AnnotationPadding } from './index';

/** Options as a plain object, a ref, or a getter: the getter or ref keeps them live. */
export type MaybeRefOrGetter<T> = T | Ref<T> | (() => T);

export interface UseAnnotateOptions extends AnnotationConfig {
  /** Draw it, or take it away. Default false; with `scroll`, true. */
  show?: boolean;
  /** Milliseconds to wait before drawing. Default 0. */
  animationDelay?: number;
}

function useAnnotation(el: Ref<HTMLElement | null>, options: () => UseAnnotateOptions, made?: (a: Annotation) => void): void {
  let a: Annotation | null = null;
  const toggle = () => {
    if (!a) return;
    const o = options();
    setDelay(a, o.animationDelay || 0);
    if (o.show ?? o.scroll) a.show();
    else a.hide();
  };
  const build = () => {
    a?.remove();
    a = el.value ? annotate(el.value, options()) : null;
    if (a) made?.(a);
    toggle();
  };
  onMounted(build);
  watch(() => shapeKey(options()), build);
  watch(
    () => {
      const o = options();
      return [o.color, o.strokeWidth, o.padding, o.brackets, o.animate, o.animationDuration, o.iterations].map(String).join('|');
    },
    () => a && syncStyle(a, options()),
  );
  watch(() => {
    const o = options();
    return `${o.show ?? o.scroll} ${o.animationDelay}`;
  }, toggle);
  onUnmounted(() => {
    a?.remove();
    a = null;
  });
}

/** Composable: bind the returned ref to the element to annotate. Pass a getter or a ref to keep the options live. */
export function useAnnotate(options: MaybeRefOrGetter<UseAnnotateOptions>): Ref<HTMLElement | null> {
  const el = ref<HTMLElement | null>(null);
  useAnnotation(el, () => (typeof options === 'function' ? options() : unref(options)));
  return el;
}

/** A boolean prop left undefined when absent, so the annotation's own default applies. */
const flag = { type: Boolean, default: undefined } as unknown as { type: BooleanConstructor };

/** Component: wraps its slot in a `<span>` (or `tag`) and annotates it. Emits `init` with the annotation. */
export const Annotate = defineComponent({
  name: 'Annotate',
  props: {
    type: { type: String as PropType<AnnotationType>, default: 'underline' },
    tag: { type: String, default: 'span' },
    show: flag,
    animate: flag,
    multiline: flag,
    rtl: flag,
    scroll: flag,
    once: flag,
    animationDelay: Number,
    animationDuration: Number,
    color: String,
    strokeWidth: Number,
    iterations: Number,
    seed: Number,
    roughness: Number,
    padding: [Number, Array] as PropType<AnnotationPadding>,
    brackets: [String, Array] as PropType<BracketType | BracketType[]>,
    start: String,
    end: String,
  },
  emits: ['init'],
  setup(props, { slots, emit }) {
    const el = ref<HTMLElement | null>(null);
    useAnnotation(el, () => ({ ...props }) as UseAnnotateOptions, (a) => emit('init', a));
    return () => h(props.tag, { ref: el }, slots.default?.());
  },
});
