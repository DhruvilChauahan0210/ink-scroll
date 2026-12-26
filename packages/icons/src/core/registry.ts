import type { IconData } from './types.js';

/**
 * Icons a name can be looked up by: `createIcon('check', el)`, `<draw-icon name="check">`.
 * Empty until you register some, so a bundle carries only the icons it names;
 * `import 'svg-scroll-draw-icons/all'` registers every one.
 */
const registry = new Map<string, IconData>();

/** `CircleCheck`, `circle-check`, `circleCheck` and `CircleCheckIcon` all become `circle-check`. */
export function toKebab(name: string): string {
  return name
    .replace(/^Lucide(?=[A-Z])/, '')
    .replace(/Icon$/, '')
    .replace(/(\d+)[xX](\d+)/g, '-$1x$2-')
    .replace(/([a-z])([A-Z0-9])/g, '$1-$2')
    .replace(/([0-9])([A-Za-z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function registerIcons(icons: Record<string, IconData> | IconData[]): void {
  const list = Array.isArray(icons) ? icons : Object.values(icons);
  for (const icon of list) {
    registry.set(icon.name, icon);
    for (const a of icon.aliases ?? []) if (!registry.has(a)) registry.set(a, icon);
  }
}

/** Find `name` as it is, in kebab case, or with each capital a word: `XCircle` is `x-circle`, `CalendarX2` `calendar-x-2`. */
export function lookUp<T>(name: string, get: (name: string) => T | undefined): T | undefined {
  return get(name) ?? get(toKebab(name)) ?? get(toKebab(name.replace(/([A-Z])(?=[A-Z0-9])/g, '$1-')));
}

export function getIcon(name: string): IconData | undefined {
  return lookUp(name, (n) => registry.get(n));
}

export function registeredNames(): string[] {
  return [...registry.keys()];
}
