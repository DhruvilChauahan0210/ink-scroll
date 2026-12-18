/**
 * svg-scroll-draw-icons/solid — the icons as Solid components, with
 * lucide-solid's names and props, that draw themselves:
 *
 *   import { Check, Bell } from 'svg-scroll-draw-icons/solid';
 *   <Check />                      // draws once as it comes into view
 *   <Bell trigger="hover" />       // redraws when its button is hovered
 *
 * Written with Solid's runtime functions (createComponent, Dynamic,
 * mergeProps), not JSX, so the same file runs in the browser and in Solid's
 * server build (`solid-js/web` resolves to it under Node): no compiler step,
 * and `renderToString` writes Lucide's markup.
 */
import {
  createComponent,
  createContext,
  createEffect,
  createMemo,
  For,
  mergeProps,
  on,
  onCleanup,
  splitProps,
  untrack,
  useContext,
  type Context,
  type JSX,
} from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { drawIcon } from '../core/draw.js';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import { toKebab } from '../core/registry.js';
import type { DrawController, DrawOptions, IconData, IconNode, IconProps, Trigger } from '../core/types.js';

export type { DrawOptions, IconData, IconNode, IconProps, Trigger };

/** lucide-solid's `SVGAttributes`. */
export type SVGAttributes = Partial<JSX.SvgSVGAttributes<SVGSVGElement>>;
/** One Lucide element, as lucide-solid types it. */
export type LucideIconNode = IconNode[number];
/** An icon's data, as lucide-solid's `Icon` takes it. */
export type LucideIconData = IconData;

/** The props of every icon: lucide-solid's, plus the draw. */
export interface LucideProps extends Omit<SVGAttributes, keyof IconProps | 'onComplete'>, IconProps {
  key?: string | number;
  class?: string;
  width?: string | number;
  height?: string | number;
  /** Adds `vector-effect="non-scaling-stroke"` to the icon's elements. */
  nonScalingStroke?: boolean;
  /** Called each time a draw completes. */
  onDrawComplete?: () => void;
  ref?: SVGSVGElement | ((el: SVGSVGElement) => void);
  children?: JSX.Element;
}

/** lucide-solid's `Icon` props: an icon's data, or any icon node (measured in the browser, drawn in element order). */
export interface IconComponentProps extends LucideProps {
  icon?: IconData;
  iconNode?: IconNode;
}

export type LucideIcon = (props: LucideProps) => JSX.Element;
/** @deprecated lucide-solid's old name: use `LucideIconNode[]`. */
export type IconNodeList = IconNode;

/** Defaults for every icon below a `LucideProvider`: Lucide's, and the draw's. */
export interface LucideContextValue extends IconProps {
  class?: string;
  nonScalingStroke?: boolean;
}

/** lucide-solid's context, with the same defaults. Read with `useContext(LucideContext)`. */
export const LucideContext: Context<LucideContextValue> = createContext<LucideContextValue>({
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  nonScalingStroke: false,
  class: '',
});

const CONTEXT_KEYS = [
  'size', 'color', 'strokeWidth', 'absoluteStrokeWidth', 'nonScalingStroke', 'class',
  'trigger', 'duration', 'delay', 'stagger', 'once', 'easing', 'scrollStart', 'scrollEnd', 'repeatDelay',
] as const;

/**
 * Defaults for every icon below it, as lucide-solid's provider gives them
 * (size, color, strokeWidth, absoluteStrokeWidth, nonScalingStroke, class),
 * plus the draw options (trigger, duration, …).
 */
export function LucideProvider(props: LucideContextValue & { children?: JSX.Element }): JSX.Element {
  const [value, rest] = splitProps(props, CONTEXT_KEYS);
  return createComponent(LucideContext.Provider, {
    value,
    get children() {
      return rest.children;
    },
  });
}

/** The draw's own options, in the order the runtime reads them. */
export const DRAW_KEYS = ['trigger', 'duration', 'delay', 'stagger', 'once', 'easing', 'scrollStart', 'scrollEnd', 'repeatDelay'] as const;

const LOCAL = [
  'icon', 'iconNode', 'size', 'width', 'height', 'color', 'strokeWidth', 'absoluteStrokeWidth', 'nonScalingStroke',
  'class', 'children', 'ref', 'onDrawComplete', ...DRAW_KEYS,
] as const;

type Local = Pick<IconComponentProps, (typeof LOCAL)[number]>;

/**
 * The `<svg>` attributes lucide-solid writes, in its order, plus the
 * no-flash marker: `lucide lucide-<name> lucide-icon` and the classes after.
 */
export function solidAttributes(icon: IconData, local: Local, ctx: LucideContextValue, rest: Record<string, unknown>, trigger: Trigger): Record<string, string | number> {
  const width = local.width ?? local.size ?? ctx.size;
  const height = local.height ?? local.size ?? ctx.size;
  const className = mergeClasses('lucide-icon', ctx.class, local.class);
  const a = svgAttributes(icon, {
    size: width,
    color: local.color ?? ctx.color,
    strokeWidth: local.strokeWidth ?? ctx.strokeWidth,
    absoluteStrokeWidth: local.absoluteStrokeWidth ?? ctx.absoluteStrokeWidth,
    trigger,
    className,
    rest,
  });
  if (height != null) a.height = height;
  if (!icon.name) a.class = mergeClasses('lucide', className);
  // lucide-solid writes the stroke only when a colour is set: `currentColor` is the default either way.
  return a;
}

/** `<Dynamic component="tag" {...props} />`: an element Solid renders in the browser and on the server alike. */
export const element = (props: Record<string, unknown>): JSX.Element =>
  createComponent(Dynamic as unknown as (p: Record<string, unknown>) => JSX.Element, props);

/** The icon's elements, as Solid renders them: one `Dynamic` per Lucide element. */
export function renderNode(node: () => IconNode, nonScaling: () => boolean | undefined): JSX.Element {
  return createComponent(For, {
    get each() {
      return node();
    },
    children: ([tag, attrs]: IconNode[number]) =>
      element(mergeProps({ component: tag }, nonScaling() ? { 'vector-effect': 'non-scaling-stroke' } : {}, attrs)),
  });
}

export function setRef(ref: unknown, el: SVGSVGElement): void {
  if (typeof ref === 'function') ref(el);
}

/**
 * The component every icon renders: lucide-solid's `Icon`, drawing. Pass
 * `icon` (data from `svg-scroll-draw-icons`) or `iconNode` (your own,
 * measured in the browser and drawn in element order).
 */
export function Icon(props: IconComponentProps): JSX.Element {
  const [local, rest] = splitProps(props, LOCAL);
  const ctx = useContext(LucideContext);
  const icon = createMemo((): IconData => local.icon ?? { name: '', node: local.iconNode ?? [] });
  const pick = <K extends (typeof DRAW_KEYS)[number]>(k: K): DrawOptions[K] => (local[k] ?? ctx[k]) as DrawOptions[K];
  const trigger = (): Trigger => pick('trigger') ?? 'view';
  const attrs = createMemo(() => solidAttributes(icon(), local, ctx, rest as Record<string, unknown>, trigger()));

  let svg: SVGSVGElement | undefined;
  let controller: DrawController | null = null;
  const start = (): void => {
    controller?.destroy();
    controller = null;
    if (!svg) return;
    const o: DrawOptions = {};
    for (const k of DRAW_KEYS) (o as Record<string, unknown>)[k] = pick(k);
    o.trigger = trigger();
    o.onComplete = () => local.onDrawComplete?.();
    controller = drawIcon(svg, icon(), o);
  };
  // Runs once the icon is in the page (effects never run on the server), and again when the icon or a draw option changes.
  createEffect(on(() => [icon(), ...DRAW_KEYS.map(pick)], () => untrack(start)));
  onCleanup(() => {
    controller?.destroy();
    controller = null;
  });

  return element(
    mergeProps({ component: 'svg' }, attrs, rest, {
      ref(el: SVGSVGElement) {
        svg = el;
        setRef(local.ref, el);
      },
      get children() {
        return [renderNode(() => icon().node, () => local.nonScalingStroke ?? ctx.nonScalingStroke), local.children];
      },
    }),
  );
}

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** One icon's component: `<Icon {...props} icon={data} />`, as lucide-solid writes each icon. */
export function createSolidIcon(icon: IconData): LucideIcon {
  const C = (props: LucideProps): JSX.Element => createComponent(Icon, mergeProps(props, { icon }));
  Object.defineProperty(C, 'name', { value: pascal(icon.name) });
  return C;
}

/** A component for your own icon node, drawn in element order (lucide-react's `createLucideIcon`). */
export function createLucideIcon(name: string, iconNode: IconNode): LucideIcon {
  return createSolidIcon({ name: toKebab(name), node: iconNode });
}
