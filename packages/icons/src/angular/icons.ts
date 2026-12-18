import { InjectionToken, inject, type Provider, type Type } from '@angular/core';
import { getIcon, toKebab } from '../core/registry.js';
import type { IconData, IconNode } from '../core/types.js';

/** One Lucide element. */
export type LucideIconNode = IconNode[number];
/** An icon's data: its name, its elements and (for icons from this package) its draw plan. */
export type LucideIconData = IconData;
/** Icons by name. */
export type LucideIcons = Record<string, IconData>;
/** An icon's component class, `LucideCheck`: its data is `LucideCheck.icon`. */
export interface LucideIcon extends Type<unknown> {
  icon: IconData;
}
/** What names an icon: its component, its data, or its name. */
export type LucideIconInput = LucideIcon | IconData | string;

export function isLucideIconData(icon: unknown): icon is IconData {
  return !!icon && typeof icon === 'object' && !Array.isArray(icon) && Array.isArray((icon as IconData).node);
}

export function isLucideIconComponent(icon: unknown): icon is LucideIcon {
  return typeof icon === 'function' && isLucideIconData((icon as Partial<LucideIcon>).icon);
}

/** A component class, icon data, or lucide-angular's bare element list, as icon data. */
export function iconData(value: unknown, name = ''): IconData | null {
  if (isLucideIconComponent(value)) return value.icon;
  if (isLucideIconData(value)) return value;
  if (Array.isArray(value)) return { name: toKebab(name), node: value as IconNode };
  return null;
}

/**
 * The icons `<svg lucideIcon="name">` and `<lucide-icon name="…">` can name.
 * Provide them with {@link provideLucideIcons} or `LucideAngularModule.pick()`;
 * icons registered with `registerIcons()` (or `import
 * 'svg-scroll-draw-icons/all'`) are found too.
 *
 * A multi provider, as lucide-angular's is: several `provideLucideIcons()`
 * (and `pick()`s) in one providers array add up, and each also carries the
 * icons provided above it.
 */
export const LUCIDE_ICONS = new InjectionToken<LucideIcons | (LucideIcons | LucideIconProvider)[]>('Lucide icons', { providedIn: 'root', factory: () => ({}) });

/** The provider `provideLucideIcons()` and `pick()` add: these icons, and those provided above. */
export function iconsProvider(map: LucideIcons): Provider {
  return {
    provide: LUCIDE_ICONS,
    multi: true,
    useFactory: (): LucideIcons => ({ ...flatten(inject(LUCIDE_ICONS, { skipSelf: true, optional: true })), ...map }),
  };
}

function addTo(map: LucideIcons, data: IconData | null, key?: string): void {
  if (!data) return;
  if (key) map[toKebab(key)] = data;
  if (data.name) map[data.name] = data;
  for (const a of data.aliases ?? []) map[a] ??= data;
}

/** Icons by every name they answer to. */
export function iconMap(...icons: unknown[]): LucideIcons {
  const map: LucideIcons = {};
  for (const item of icons) {
    if (isLucideIconComponent(item) || isLucideIconData(item)) addTo(map, iconData(item));
    else if (item && typeof item === 'object') for (const [k, v] of Object.entries(item)) addTo(map, iconData(v, k), k);
  }
  return map;
}

/**
 * Provide icons by name, as @lucide/angular's provider does: components,
 * data, or a dictionary of either (its keys become kebab-case names).
 * Merged with the icons provided above it.
 *
 *   providers: [provideLucideIcons(LucideCheck, LucideMenu)]
 *   <svg lucideIcon="check"></svg>
 */
export function provideLucideIcons(...icons: (LucideIcon | IconData | Record<string, LucideIcon | IconData | IconNode>)[]): Provider {
  return iconsProvider(iconMap(...icons));
}

/** lucide-angular's icon provider: the icons one `LucideAngularModule.pick()` makes available. */
export class LucideIconProvider {
  private readonly icons: LucideIcons;
  constructor(icons: Record<string, unknown>) {
    this.icons = iconMap(icons);
  }
  hasIcon(name: string): boolean {
    return !!this.getIcon(name);
  }
  getIcon(name: string): IconData | null {
    return this.icons[name] ?? this.icons[toKebab(name)] ?? null;
  }
}

/** The token's value, however it was provided: a map, a provider, or lucide-angular's multi-provider list. */
export function flatten(value: unknown): LucideIcons {
  if (!value) return {};
  if (Array.isArray(value)) return Object.assign({}, ...value.map(flatten));
  if (value instanceof LucideIconProvider) return (value as unknown as { icons: LucideIcons }).icons;
  return value as LucideIcons;
}

/** Find an icon by name: provided ones first, then the registry. */
export function findIcon(provided: unknown, name: string): IconData | null {
  const map = flatten(provided);
  return map[name] ?? map[toKebab(name)] ?? getIcon(name) ?? null;
}

/** lucide-angular's icon node with a name, as icon data: for icons from `@lucide/lab` and the like. */
export function lucideLegacyIcon(name: string, node: IconNode, aliases?: string[]): IconData {
  return aliases ? { name, node, aliases } : { name, node };
}

/** A map of lucide-angular icon nodes as a list of icon data, named by their keys in kebab-case. */
export function lucideLegacyIconMap(icons: Record<string, IconNode>): IconData[] {
  return Object.entries(icons).map(([k, node]) => lucideLegacyIcon(toKebab(k), node));
}
