/**
 * svg-scroll-draw-icons — the framework-free entry.
 *
 * Lucide-compatible icons that draw themselves. The icon data (`Check`,
 * `CircleCheck`, …) is exported from this entry too, one module per icon, so a
 * bundler keeps only the icons you import.
 */
import { drawIcon, PENDING } from './core/draw.js';
import { svgAttributes, toSvg } from './core/svg.js';
import { getIcon, registerIcons, registeredNames, toKebab } from './core/registry.js';
import type { DrawController, DrawOptions, IconData, IconProps, Trigger } from './core/types.js';

export { drawIcon, svgAttributes, toSvg, getIcon, registerIcons, registeredNames, toKebab, PENDING };
export { DEFAULTS, startsHidden } from './core/draw.js';
export { timing, paintStep, EASINGS } from './core/paint.js';
export type { DrawController, DrawOptions, DrawStep, IconData, IconNode, IconProps, Trigger, EasingName, MorphController, MorphIconProps, MorphOptions, MorphPair, MorphTrack } from './core/types.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface CreateIconOptions extends IconProps, Omit<DrawOptions, keyof IconProps> {
  className?: string;
  /** Extra attributes for the `<svg>` (id, aria-label, data-*, …). */
  attributes?: Record<string, string | number>;
}

export interface CreatedIcon extends DrawController {
  element: SVGSVGElement;
}

function resolve(icon: IconData | string): IconData {
  if (typeof icon !== 'string') return icon;
  const found = getIcon(icon);
  if (!found) {
    throw new Error(
      `[svg-scroll-draw-icons] No icon "${icon}". Import it and pass it in, register it with registerIcons({ ${icon} }), or import 'svg-scroll-draw-icons/all' to register every icon.`,
    );
  }
  return found;
}

/** Build the icon's `<svg>` element (not yet drawing). */
export function createIconElement(icon: IconData | string, options: CreateIconOptions = {}): SVGSVGElement {
  const data = resolve(icon);
  const svg = document.createElementNS(SVG_NS, 'svg');
  const attrs = { ...svgAttributes(data, { ...options, rest: options.attributes }), ...options.attributes };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, String(v));
  for (const [tag, a] of data.node) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(a)) el.setAttribute(k, v);
    svg.appendChild(el);
  }
  return svg;
}

/**
 * Put a drawing icon into `target` (appended) and start its trigger.
 *
 *   createIcon('check', document.querySelector('#done'), { trigger: 'hover' })
 *   createIcon(Check, el)      // imported data: no registry needed
 */
export function createIcon(icon: IconData | string, target?: Element | null, options: CreateIconOptions = {}): CreatedIcon {
  const data = resolve(icon);
  const element = createIconElement(data, options);
  target?.appendChild(element);
  // The draw measures where the icon sits (scroll) and what it sits in (hover,
  // click), so an icon made without a target starts once it is in the page: on
  // the next frame, which runs before the browser paints.
  let c: DrawController | null = null;
  const start = (): DrawController => (c ??= drawIcon(element, data, options));
  if (element.isConnected || typeof requestAnimationFrame !== 'function') start();
  else requestAnimationFrame(() => start());
  return {
    element,
    play: () => start().play(),
    seek: (p) => start().seek(p),
    progress: () => (c ? c.progress() : 0),
    destroy: () => start().destroy(),
  };
}

const DRAW_ATTRS: [string, keyof CreateIconOptions, (v: string) => unknown][] = [
  ['data-trigger', 'trigger', String],
  ['data-duration', 'duration', Number],
  ['data-delay', 'delay', Number],
  ['data-stagger', 'stagger', Number],
  ['data-once', 'once', (v) => v !== 'false'],
  ['data-size', 'size', String],
];

export interface CreateIconsOptions extends CreateIconOptions {
  /** Icons to look names up in, besides the registry: `{ Check, Menu }`. */
  icons?: Record<string, IconData>;
  /** Where to look. Default `document`. */
  root?: ParentNode;
  /** The attribute naming the icon on a placeholder. Default `data-lucide`, so Lucide's markup works as it is. */
  nameAttr?: string;
}

/**
 * Lucide's `createIcons()`, drawing: replaces every `<i data-lucide="check">`
 * placeholder with the icon, and starts every `<svg data-draw-icon>` that
 * `toSvg()` wrote on the server. Per-element options come from data-trigger,
 * data-duration, data-delay, data-stagger, data-once and data-size.
 */
export function createIcons(options: CreateIconsOptions = {}): CreatedIcon[] {
  if (typeof document === 'undefined') return [];
  const { icons, root = document, nameAttr = 'data-lucide', ...shared } = options;
  if (icons) registerIcons(icons);
  const made: CreatedIcon[] = [];
  const own = (el: Element): CreateIconOptions => {
    const o: Record<string, unknown> = { ...shared };
    for (const [attr, key, parse] of DRAW_ATTRS) {
      const v = el.getAttribute(attr);
      if (v != null) o[key] = parse(v);
    }
    return o as CreateIconOptions;
  };
  for (const ph of Array.from(root.querySelectorAll(`[${nameAttr}]`))) {
    if (ph.tagName.toLowerCase() === 'svg') continue;
    const name = ph.getAttribute(nameAttr)!;
    const data = getIcon(name);
    if (!data) {
      console.warn(`[svg-scroll-draw-icons] No icon "${name}" registered`);
      continue;
    }
    const attributes: Record<string, string> = {};
    for (const a of Array.from(ph.attributes)) {
      if (a.name === nameAttr || a.name === 'class' || a.name.startsWith('data-')) continue;
      attributes[a.name] = a.value;
    }
    const o = own(ph);
    const element = createIconElement(data, { ...o, className: ph.getAttribute('class') ?? undefined, attributes });
    ph.replaceWith(element);
    made.push({ element, ...drawIcon(element, data, o) });
  }
  for (const svg of Array.from(root.querySelectorAll('svg[data-draw-icon]'))) {
    const name = Array.from(svg.classList).find((c) => c.startsWith('lucide-') && getIcon(c.slice(7)));
    const data = name ? getIcon(name.slice(7)) : undefined;
    const trigger = svg.getAttribute('data-draw-icon') as Trigger;
    svg.removeAttribute('data-draw-icon');
    made.push({ element: svg as SVGSVGElement, ...drawIcon(svg, data ?? null, { ...own(svg), trigger: (own(svg).trigger as Trigger) ?? trigger }) });
  }
  return made;
}
