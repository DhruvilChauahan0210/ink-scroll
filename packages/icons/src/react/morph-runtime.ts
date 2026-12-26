/**
 * svg-scroll-draw-icons/react/morph — the icons that come in morph pairs, as
 * React components that take `morphTo`, `active` and `onActiveChange` on top
 * of every prop the drawing icons take:
 *
 *   import { Menu } from 'svg-scroll-draw-icons/react/morph';
 *   <Menu morphTo="x" active={open} />
 *
 * Its own entry, so an app that never morphs never bundles the morph code.
 */
import { createElement, forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import type { IconData } from '../core/types.js';
import { MorphIcon, type MorphIconBaseProps, type MorphIconProps } from './MorphIcon.js';

export { MorphIcon };
export type { MorphIconProps, MorphIconBaseProps };
export type { IconData, MorphController, MorphOptions, MorphPair, Trigger } from '../core/types.js';

/** One morph icon's component. `N`: the names it can morph to. */
export type MorphIconComponent<N extends string = string> = ForwardRefExoticComponent<MorphIconProps<N> & RefAttributes<SVGSVGElement>>;

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** One morph icon's component. Server-safe, like the drawing icons: the hooks are in `MorphIcon`, a client component. */
export function createMorphIcon<N extends string = string>(icon: IconData): MorphIconComponent<N> {
  // Without the runtime function <draw-icon> uses: a Server Component cannot pass a function to a client one.
  const { morph: _morph, ...data } = icon;
  const Component = forwardRef<SVGSVGElement, MorphIconProps<N>>((props, ref) => createElement(MorphIcon, { ...props, icon: data, ref }));
  Component.displayName = pascal(icon.name);
  return Component as unknown as MorphIconComponent<N>;
}
