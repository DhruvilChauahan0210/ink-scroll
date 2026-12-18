/**
 * svg-scroll-draw/border/react — a border that traces round an element, in React.
 *
 *   <ScrollBorder className="card">…</ScrollBorder>                  // draws in on scroll
 *   <ScrollBorder as="button" mode="hover" color="#e11">Buy</ScrollBorder>
 *
 *   const ref = useScrollBorder<HTMLDivElement>({ mode: 'beam', color: ['#f0f', '#0ff'] });
 *   <div ref={ref} className="plan">…</div>
 *
 * A change to any option builds the border again; unmounting takes it away.
 */
import { createElement, useEffect, useRef, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { scrollBorder, type ScrollBorderOptions } from './index';

export type { ScrollBorderOptions, ScrollBorderInstance, BorderMode, BorderInset, BorderStart } from './index';

/**
 * Trace the border of the element the returned ref is put on.
 */
// The ref is typed RefObject<T | null>: what useRef<T>(null) returns under @types/react 19, and a
// type @types/react 18 accepts too.
export function useScrollBorder<T extends HTMLElement = HTMLElement>(options: ScrollBorderOptions = {}): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(options);
  latest.current = options;
  useEffect(() => {
    if (!ref.current) return;
    const border = scrollBorder(ref.current, latest.current);
    return () => border.destroy();
  }, [JSON.stringify(options)]);
  return ref;
}

export interface ScrollBorderProps extends ScrollBorderOptions, Omit<HTMLAttributes<HTMLElement>, 'color'> {
  /** The element rendered round the children. Default `'div'`. */
  as?: string;
  children?: ReactNode;
}

/** An element, `div` by default, with a border traced round it. */
export function ScrollBorder({
  as = 'div',
  mode,
  color,
  width,
  start,
  direction,
  inset,
  duration,
  easing,
  scrub,
  trigger,
  once,
  roughness,
  seed,
  beamLength,
  speed,
  children,
  ...rest
}: ScrollBorderProps) {
  const ref = useScrollBorder({ mode, color, width, start, direction, inset, duration, easing, scrub, trigger, once, roughness, seed, beamLength, speed });
  return createElement(as, { ref, ...rest }, children);
}
