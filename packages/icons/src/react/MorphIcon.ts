'use client';
import { createElement, forwardRef, useRef, useState } from 'react';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import type { IconData, MorphController, MorphOptions, MorphPair } from '../core/types.js';
import { findPair, morphIcon, warnNoPair } from '../morph/runtime.js';
import { DrawIcon, RENAME, useEasing, useIsoLayoutEffect, useSvgRef, type DrawIconProps } from './DrawIcon.js';
import { useDrawIconContext } from './context.js';

/** `N`: the names it can morph to, which each icon's own component gives. */
export interface MorphIconProps<N extends string = string> extends DrawIconProps, MorphOptions<N> {}

export interface MorphIconBaseProps extends MorphIconProps {
  /** An icon from `svg-scroll-draw-icons/morph`. */
  icon: IconData;
}

const Morphing = forwardRef<SVGSVGElement, MorphIconBaseProps & { pair: MorphPair }>(function Morphing(props, ref) {
  const ctx = useDrawIconContext() ?? {};
  const {
    icon,
    pair,
    morphTo,
    active,
    onActiveChange,
    size = ctx.size,
    color = ctx.color,
    strokeWidth = ctx.strokeWidth,
    absoluteStrokeWidth = ctx.absoluteStrokeWidth,
    nonScalingStroke = ctx.nonScalingStroke,
    className,
    // The draw's own props: the morph's trigger and timing are its own, not the provider's.
    trigger,
    duration,
    delay,
    stagger: _stagger,
    once,
    easing: easingProp,
    scrollStart,
    scrollEnd,
    repeatDelay,
    onDrawComplete,
    children,
    ...rest
  } = props;
  const controlled = active !== undefined;
  const [on, setOn] = useState(false);
  const state = controlled ? !!active : on;
  const shown = state ? (pair.a.name === icon.name ? pair.b : pair.a) : icon;

  const inner = useRef<SVGSVGElement | null>(null);
  const controller = useRef<MorphController | null>(null);
  const latest = useRef({ onActiveChange, onDrawComplete, controlled });
  latest.current = { onActiveChange, onDrawComplete, controlled };

  const attrs = svgAttributes(shown, {
    size,
    color,
    strokeWidth,
    absoluteStrokeWidth,
    trigger: 'none',
    className: mergeClasses(ctx.className, className),
    rest,
  });
  const svgProps: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(attrs)) svgProps[RENAME[k] ?? k] = v;
  const easing = useEasing(easingProp);
  const svgRef = useSvgRef(inner, ref);

  useIsoLayoutEffect(() => {
    if (!inner.current) return;
    const c = morphIcon(inner.current, icon, {
      morphTo,
      active: state,
      trigger,
      duration,
      delay,
      once,
      easing,
      scrollStart,
      scrollEnd,
      repeatDelay,
      rendered: true,
      controlled,
      onActiveChange: (next) => {
        if (!latest.current.controlled) setOn(next);
        latest.current.onActiveChange?.(next);
      },
      onComplete: () => latest.current.onDrawComplete?.(),
    });
    controller.current = c;
    return () => {
      controller.current = null;
      c.destroy();
    };
    // `state` is read once, as the state to start in: later changes go through set() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icon.name, morphTo, trigger, duration, delay, once, easing, scrollStart, scrollEnd, repeatDelay, controlled]);

  useIsoLayoutEffect(() => {
    controller.current?.set(state);
  }, [state]);

  return createElement(
    'svg',
    {
      ...svgProps,
      ...rest,
      ref: svgRef,
      suppressHydrationWarning: true,
    },
    ...shown.node.map(([tag, a], i) =>
      createElement(tag, nonScalingStroke ? { vectorEffect: 'non-scaling-stroke', ...a, key: `${shown.name}-${i}` } : { ...a, key: `${shown.name}-${i}` }),
    ),
    ...(Array.isArray(children) ? children : [children]),
  );
});

/**
 * An icon that morphs into its pair: `<MorphIcon icon={Menu} morphTo="x" />`,
 * with `Menu` from `svg-scroll-draw-icons/morph`. Without `morphTo` it is the
 * drawing icon, as from `svg-scroll-draw-icons/react`. The server renders the
 * current state's static SVG: this icon, or with `active` the other.
 */
export const MorphIcon = forwardRef<SVGSVGElement, MorphIconBaseProps>(function MorphIcon(props, ref) {
  const { morphTo, active, onActiveChange, ...rest } = props;
  const pair = findPair(props.icon, morphTo);
  if (!pair) {
    if (morphTo) warnNoPair(props.icon, morphTo);
    return createElement(DrawIcon, { ...rest, ref });
  }
  return createElement(Morphing, { ...props, pair, ref });
});
