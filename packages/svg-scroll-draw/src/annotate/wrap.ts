/**
 * What the React, Vue and Svelte wrappers of `svg-scroll-draw/annotate`
 * share: which option changes need a new annotation, and how the others are
 * handed to a live one.
 */
import type { Annotation, AnnotationConfig } from './index';

/** The options that shape an annotation: when one changes, the wrapper builds a new one. */
export const shapeKey = (c: Partial<AnnotationConfig>): string =>
  JSON.stringify([c.type, c.multiline, c.rtl, c.scroll, c.start, c.end, c.once, c.seed, c.roughness]);

/**
 * The rest, set on the live annotation. Compared by value, so a `padding={[2, 8]}`
 * written inline does not redraw it on every render.
 */
export function syncStyle(a: Annotation, c: Partial<AnnotationConfig>): void {
  for (const name of ['color', 'strokeWidth', 'padding', 'brackets', 'animate', 'animationDuration', 'iterations'] as const) {
    if (String(a[name]) !== String(c[name])) (a as unknown as Record<string, unknown>)[name] = c[name];
  }
}

/** The group's wait plus this annotation's own, before it starts. */
export const setDelay = (a: Annotation, ms: number): void => {
  (a as Annotation & { _animationDelay: number })._animationDelay = ms;
};
