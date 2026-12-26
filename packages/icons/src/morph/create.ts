import { createIcon as drawingIcon, createIconElement, type CreateIconOptions, type CreatedIcon } from '../runtime.js';
import { getIcon } from '../core/registry.js';
import type { IconData, MorphController, MorphOptions } from '../core/types.js';
import { morphIcon } from './runtime.js';

export interface CreateMorphIconOptions<N extends string = string> extends CreateIconOptions, MorphOptions<N> {}

export interface CreatedMorphIcon extends CreatedIcon {
  /** Morph to this state (`true`: the `morphTo` icon). Without `morphTo`, does nothing. */
  set(active: boolean): void;
  /** The state it is morphing to, or rests at. */
  active(): boolean;
}

/** The names an icon can morph to: its pairs, or any name when its type does not list them. */
export type MorphNames<I> = I extends { morphs: infer M } ? keyof M & string : string;

/**
 * The main entry's `createIcon`, with `morphTo`: put an icon that morphs into
 * `target` and start its trigger (`click` by default).
 *
 *   import { createIcon, Menu } from 'svg-scroll-draw-icons/morph';
 *   const menu = createIcon(Menu, button, { morphTo: 'x' });
 *   menu.set(true);   // morph to the x
 *
 * Without `morphTo` it is the drawing icon, exactly as the main entry's.
 */
export function createIcon<I extends IconData | string>(icon: I, target?: Element | null, options?: CreateMorphIconOptions<MorphNames<I>>): CreatedMorphIcon;
export function createIcon(icon: IconData | string, target?: Element | null, options: CreateMorphIconOptions = {}): CreatedMorphIcon {
  const data = typeof icon === 'string' ? getIcon(icon) : icon;
  if (!options.morphTo || !data?.morphs) {
    const drawing = drawingIcon(icon, target, options);
    return { ...drawing, set() {}, active: () => false };
  }
  const element = createIconElement(data, { ...options, trigger: 'none' });
  target?.appendChild(element);
  // As the drawing icon: it reads what it sits in (the button it listens on), so it starts once in the page.
  let c: MorphController | null = null;
  const start = (): MorphController => (c ??= morphIcon(element, data, options));
  if (element.isConnected || typeof requestAnimationFrame !== 'function') start();
  else requestAnimationFrame(() => start());
  return {
    element,
    play: () => start().play(),
    seek: (p) => start().seek(p),
    progress: () => (c ? c.progress() : options.active ? 1 : 0),
    destroy: () => start().destroy(),
    set: (active) => start().set(active),
    active: () => (c ? c.active() : !!options.active),
  };
}
