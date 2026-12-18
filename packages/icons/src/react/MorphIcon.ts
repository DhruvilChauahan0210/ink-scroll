'use client';
import { createElement, forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { mergeClasses, svgAttributes } from '../core/svg.js';
import type { IconData, MorphController, MorphOptions, MorphPair } from '../core/types.js';
import { findPair, morphIcon } from '../morph/runtime.js';
import { DrawIcon, type DrawIconProps } from './DrawIcon.js';
import { useDrawIconContext } from './context.js';

export interface MorphIconProps extends DrawIconProps, MorphOptions {}

export interface MorphIconBaseProps extends MorphIconProps {
  /** An icon from `svg-scroll-draw-icons/morph`. */
  icon: IconData;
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
    easing,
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
  const easingKey = typeof easing === 'function' ? easing : String(easing);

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
  }, [icon.name, morphTo, trigger, duration, delay, once, easingKey, scrollStart, scrollEnd, repeatDelay, controlled]);

  useIsoLayoutEffect(() => {
    controller.current?.set(state);
  }, [state]);

  return createElement(
    'svg',
    {
      ...svgProps,
      ...rest,
      ref: (el: SVGSVGElement | null) => {
        inner.current = el;
        setRef(ref, el);
      },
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
    if (morphTo && typeof console !== 'undefined') {
      console.warn(`[svg-scroll-draw-icons] <${props.icon.name}>: no morph to "${morphTo}".`);
    }
    return createElement(DrawIcon, { ...rest, ref });
  }
  return createElement(Morphing, { ...props, pair, ref });
});
