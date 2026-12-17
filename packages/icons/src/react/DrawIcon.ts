'use client';
import { createElement, forwardRef, useEffect, useLayoutEffect, useRef, type ReactNode, type SVGProps } from 'react';
import { drawIcon } from '../core/draw.js';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import type { DrawController, IconData, IconNode, IconProps } from '../core/types.js';
import { useDrawIconContext } from './context.js';

export interface DrawIconProps extends IconProps, Omit<SVGProps<SVGSVGElement>, keyof IconProps | 'ref'> {
  nonScalingStroke?: boolean;
  /** Called each time a draw completes. */
  onDrawComplete?: () => void;
  children?: ReactNode;
}

export interface DrawIconBaseProps extends DrawIconProps {
  icon?: IconData;
  /** Lucide's `<Icon iconNode={…} />`: any icon node, measured in the browser and drawn in element order. */
  iconNode?: IconNode;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const RENAME: Record<string, string> = {
  class: 'className',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
};

function setRef<T>(ref: unknown, value: T | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref && typeof ref === 'object') (ref as { current: T | null }).current = value;
}

/** The component every icon renders. Lucide's markup, plus the draw. */
export const DrawIcon = forwardRef<SVGSVGElement, DrawIconBaseProps>(function DrawIcon(props, ref) {
  const ctx = useDrawIconContext() ?? {};
  const {
    icon: iconProp,
    iconNode,
    size = ctx.size,
    color = ctx.color,
    strokeWidth = ctx.strokeWidth,
    absoluteStrokeWidth = ctx.absoluteStrokeWidth,
    nonScalingStroke = ctx.nonScalingStroke,
    className,
    trigger = ctx.trigger ?? 'scroll',
    duration = ctx.duration,
    delay = ctx.delay,
    stagger = ctx.stagger,
    once = ctx.once,
    easing = ctx.easing,
    scrollStart = ctx.scrollStart,
    scrollEnd = ctx.scrollEnd,
    repeatDelay = ctx.repeatDelay,
    onDrawComplete,
    children,
    ...rest
  } = props;
  const icon: IconData = iconProp ?? { name: '', node: iconNode ?? [] };
  const inner = useRef<SVGSVGElement | null>(null);
  const controller = useRef<DrawController | null>(null);
  const onDone = useRef(onDrawComplete);
  onDone.current = onDrawComplete;

  const attrs = svgAttributes(icon, {
    size,
    color,
    strokeWidth,
    absoluteStrokeWidth,
    trigger,
    className: mergeClasses(ctx.className, className),
    rest,
  });
  const svgProps: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(attrs)) svgProps[RENAME[k] ?? k] = v;
  if (!icon.name) svgProps.className = mergeClasses('lucide', ctx.className, className);

  // Stable across renders while the node is the same: an inline iconNode array would otherwise restart the draw.
  const nodeKey = iconProp ? icon.name : JSON.stringify(iconNode ?? []);
  const easingKey = typeof easing === 'function' ? easing : String(easing);

  useIsoLayoutEffect(() => {
    if (!inner.current) return;
    const c = drawIcon(inner.current, icon, {
      trigger, duration, delay, stagger, once, easing, scrollStart, scrollEnd, repeatDelay,
      onComplete: () => onDone.current?.(),
    });
    controller.current = c;
    return () => {
      controller.current = null;
      c.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeKey, trigger, duration, delay, stagger, once, easingKey, scrollStart, scrollEnd, repeatDelay]);

  return createElement(
    'svg',
    {
      ...svgProps,
      ...rest,
      ref: (el: SVGSVGElement | null) => {
        inner.current = el;
        setRef(ref, el);
      },
      // The runtime removes the no-flash marker; React must not warn when it is gone on hydration.
      suppressHydrationWarning: true,
    },
    ...icon.node.map(([tag, a], i) =>
      createElement(tag, nonScalingStroke ? { vectorEffect: 'non-scaling-stroke', ...a, key: i } : { ...a, key: i }),
    ),
    ...(Array.isArray(children) ? children : [children]),
  );
});
