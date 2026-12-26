import type { IconData, IconProps } from './types.js';
import { PENDING, startsHidden } from './draw.js';

/** Lucide's default `<svg>` attributes. */
export const DEFAULT_ATTRIBUTES = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const;

export function mergeClasses(...classes: (string | undefined | null | false)[]): string {
  const tokens = new Set<string>();
  for (const c of classes) {
    if (typeof c !== 'string') continue;
    for (const t of c.split(/\s+/)) if (t) tokens.add(t);
  }
  return [...tokens].join(' ');
}

export function hasA11yProp(props: Record<string, unknown>): boolean {
  for (const k in props) {
    if ((k.startsWith('aria-') || k === 'role' || k === 'title') && props[k] != null) return true;
  }
  return false;
}

export interface SvgAttributeInput extends Pick<IconProps, 'size' | 'color' | 'strokeWidth' | 'absoluteStrokeWidth' | 'trigger'> {
  className?: string;
  /** The rest of the props, checked for aria-*, role and title as Lucide does. */
  rest?: Record<string, unknown>;
}

/**
 * The `<svg>` attributes Lucide writes for these props, in kebab-case, plus the
 * no-flash marker when the icon's first frame is not the finished icon. Each
 * framework renames the few it spells differently (React's className and
 * strokeWidth).
 */
export function svgAttributes(icon: IconData, p: SvgAttributeInput): Record<string, string | number> {
  const size = p.size ?? DEFAULT_ATTRIBUTES.width;
  let strokeWidth: number | string = p.strokeWidth ?? DEFAULT_ATTRIBUTES['stroke-width'];
  if (p.absoluteStrokeWidth) {
    // As Lucide: a width of its own sets the scale, before size does.
    const scaled = (Number(strokeWidth) * 24) / Number(p.rest?.width ?? size);
    if (Number.isFinite(scaled)) strokeWidth = scaled;
  }
  const aliasClasses = (icon.aliases ?? []).map((a) => `lucide-${a}`);
  const attrs: Record<string, string | number> = {
    ...DEFAULT_ATTRIBUTES,
    width: size,
    height: size,
    'stroke-width': strokeWidth,
    class: mergeClasses('lucide', `lucide-${icon.name}`, ...aliasClasses, p.className),
  };
  if (p.color) attrs.stroke = p.color;
  if (!hasA11yProp(p.rest ?? {})) attrs['aria-hidden'] = 'true';
  if (startsHidden(p.trigger ?? 'view')) attrs[PENDING] = '';
  return attrs;
}

const esc = (v: unknown): string =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const attrString = (attrs: Record<string, unknown>): string =>
  Object.entries(attrs)
    .filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join('');

/**
 * The icon as an SVG string, for server templates, Markdown, or anywhere a
 * framework is not rendering it. Pass `trigger` to mark it for the draw script
 * (`drawIcons()`, or the `data-draw-icon` attribute this writes).
 */
export function toSvg(icon: IconData, props: SvgAttributeInput & { attributes?: Record<string, unknown> } = {}): string {
  const attrs: Record<string, unknown> = { ...svgAttributes(icon, { rest: props.attributes, ...props, trigger: props.trigger ?? 'none' }), ...props.attributes };
  if (props.trigger && props.trigger !== 'none') attrs['data-draw-icon'] = props.trigger;
  const children = icon.node.map(([tag, a]) => `<${tag}${attrString(a)}/>`).join('');
  return `<svg${attrString(attrs)}>${children}</svg>`;
}
