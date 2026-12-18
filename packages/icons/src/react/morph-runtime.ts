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
import { createElement, forwardRef } from 'react';
import type { IconData } from '../core/types.js';
import { MorphIcon, type MorphIconBaseProps, type MorphIconProps } from './MorphIcon.js';

export { MorphIcon };
export type { MorphIconProps, MorphIconBaseProps };
export type { IconData, MorphController, MorphOptions, MorphPair, Trigger } from '../core/types.js';

export type MorphIconComponent = ReturnType<typeof createMorphIcon>;

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** One morph icon's component. Server-safe, like the drawing icons: the hooks are in `MorphIcon`, a client component. */
export function createMorphIcon(icon: IconData) {
  const Component = forwardRef<SVGSVGElement, MorphIconProps>((props, ref) => createElement(MorphIcon, { ...props, icon, ref }));
  Component.displayName = pascal(icon.name);
  return Component;
}
