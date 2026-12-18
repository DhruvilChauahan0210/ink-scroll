/**
 * svg-scroll-draw/annotate/svelte — a Svelte action for hand-drawn annotations.
 *
 *   <span use:annotateAction={{ type: 'circle', show: visible }}>forty</span>
 *   <span use:annotateAction={{ type: 'underline', scroll: true }}>drawn as it scrolls in</span>
 *
 * A plain function, so it needs no Svelte at runtime and works in Svelte 3, 4
 * and 5. A change to `type`, `multiline`, `rtl` or a scroll option builds a
 * new annotation; the style options are set on the live one.
 */
import { annotate, type AnnotationConfig } from './index';
import { setDelay, shapeKey, syncStyle } from './wrap';

export type { Annotation, AnnotationConfig, AnnotationType, BracketType, AnnotationPadding } from './index';

export interface AnnotateActionOptions extends AnnotationConfig {
  /** Draw it, or take it away. Default false; with `scroll`, true. */
  show?: boolean;
  /** Milliseconds to wait before drawing. Default 0. */
  animationDelay?: number;
}

const showing = (o: AnnotateActionOptions) => `${!!(o.show ?? o.scroll)} ${o.animationDelay || 0}`;

/** Svelte action: annotate the node it is used on. */
export function annotateAction(node: HTMLElement, options: AnnotateActionOptions) {
  let o = options;
  let a = annotate(node, o);
  const toggle = () => {
    setDelay(a, o.animationDelay || 0);
    if (o.show ?? o.scroll) a.show();
    else a.hide();
  };
  toggle();
  return {
    update(next: AnnotateActionOptions) {
      const was = o;
      o = next;
      if (shapeKey(next) !== shapeKey(was)) {
        a.remove();
        a = annotate(node, next);
        return toggle();
      }
      syncStyle(a, next);
      if (showing(next) !== showing(was)) toggle();
    },
    destroy() {
      a.remove();
    },
  };
}
