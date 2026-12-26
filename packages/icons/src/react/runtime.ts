import { createElement, forwardRef, type RefAttributes } from 'react';
import { DrawIcon, type DrawIconBaseProps, type DrawIconProps } from './DrawIcon.js';
import type { IconData } from '../core/types.js';
import { toKebab } from '../core/registry.js';

export { DrawIcon, DrawIconProvider };
export { DrawIconProvider as LucideProvider, useDrawIconContext as useLucideContext } from './context.js';
import { DrawIconProvider, useDrawIconContext } from './context.js';
export { useDrawIconContext };
export type { DrawIconProps, DrawIconBaseProps };
export type { DrawIconContextValue } from './context.js';
export type { DrawOptions, IconData, IconNode, DrawStep, Trigger } from '../core/types.js';

export type DrawIconComponent = ReturnType<typeof createDrawIcon>;
/** lucide-react's name for an icon component's type. */
export type LucideIcon = DrawIconComponent;
/** lucide-react's name for an icon's props, `ref` among them. */
export type LucideProps = DrawIconProps & RefAttributes<SVGSVGElement>;

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/**
 * One icon's component. Server-safe: it holds no hooks, and renders the client
 * component `DrawIcon`, so a React Server Component can render it (the same
 * split lucide-react makes).
 */
export function createDrawIcon(icon: IconData) {
  const Component = forwardRef<SVGSVGElement, DrawIconProps>((props, ref) => createElement(DrawIcon, { ...props, icon, ref }));
  Component.displayName = pascal(icon.name);
  return Component;
}

/** lucide-react's `createLucideIcon(name, iconNode)`: a component for your own icon node, drawn in element order. */
export function createLucideIcon(name: string, iconNode: IconData['node']) {
  return createDrawIcon({ name: toKebab(name), node: iconNode });
}

/** lucide-react's `<Icon iconNode={…} />`. */
export const Icon = DrawIcon;
