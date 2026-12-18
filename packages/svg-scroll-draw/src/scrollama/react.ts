/**
 * svg-scroll-draw/scrollama/react — scrollytelling steps in React, a drop-in
 * for react-scrollama 2.4.
 *
 *   <Scrollama offset={0.5} onStepEnter={({ data }) => setStep(data)}>
 *     {items.map((item, i) => (
 *       <Step data={i} key={i}>
 *         <div data-draw={`#line-${i}`}>{item}</div>
 *       </Step>
 *     ))}
 *   </Scrollama>
 *
 * react-scrollama's components and props: `offset` (default 0.3, as
 * react-scrollama has it, not scrollama's 0.5), `threshold`, `debug`, and the
 * three callbacks, which receive `{ element, data, direction }` (and
 * `progress`), plus `index`. Each `<Step>` wraps one DOM element. The steps
 * run on svg-scroll-draw/scrollama, so `once`, `draw` and a step's
 * `data-offset` and `data-draw` work here too. There is no IntersectionObserver
 * `entry` in the payload: nothing here observes intersections.
 *
 * The built file starts with "use client".
 */
import { Children, cloneElement, createElement, Fragment, isValidElement, useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import scrollama, { type ScrollamaDirection, type ScrollamaInstance, type ScrollamaOptions, type StepTarget } from './index';
import { changed } from './wrap';

export type { ScrollamaDirection, ScrollamaInstance, ScrollamaOptions, StepTarget } from './index';

export interface StepResponse<T = unknown> {
  element: HTMLElement;
  /** The `data` prop of the step. */
  data: T;
  index: number;
  direction: ScrollamaDirection;
}

export interface StepProgressResponse<T = unknown> extends StepResponse<T> {
  progress: number;
}

export interface ScrollamaProps<T = unknown> {
  children?: ReactNode;
  /** Where the line is: 0 to 1 of the viewport height, or `'300px'`. Default 0.3. */
  offset?: number | string;
  /** Pixels of scroll between progress reports. Default 4. */
  threshold?: number;
  /** Mark the offset line on the page. Default false. */
  debug?: boolean;
  onStepEnter?: (response: StepResponse<T>) => void;
  onStepExit?: (response: StepResponse<T>) => void;
  /** Progress is tracked only while this is set. */
  onStepProgress?: (response: StepProgressResponse<T>) => void;
  /** svg-scroll-draw/scrollama: enter fires once per step. Default false. */
  once?: boolean;
  /** svg-scroll-draw/scrollama: SVG shapes the steps draw together. Pass a selector, or a stable element. */
  draw?: StepTarget;
  /** svg-scroll-draw/scrollama: the element that scrolls, when it is not the page. */
  container?: HTMLElement;
  /** svg-scroll-draw/scrollama: measure the offset from this element's top. */
  root?: Element | null;
}

export interface StepProps<T = unknown> {
  /** Handed to the callbacks when this step triggers. */
  data?: T;
  /** One DOM element (wrap a component in a `<div>`). */
  children: ReactElement;
}

/** Set by <Scrollama> on each child: where to report the step's element. */
type Internal = { _step?: (el: HTMLElement | null) => void };

export function Scrollama<T = unknown>(props: ScrollamaProps<T>): ReactElement {
  const latest = useRef(props);
  latest.current = props;
  const els = useRef<Array<HTMLElement | null>>([]);
  const data = useRef<unknown[]>([]);
  const refs = useRef<Array<(el: HTMLElement | null) => void>>([]);
  const live = useRef<{ s: ScrollamaInstance; o: Partial<ScrollamaOptions>; steps: HTMLElement[]; data: unknown[] } | null>(null);
  let count = 0;

  const children = Children.map(props.children, (child) => {
    if (!isValidElement(child)) return child;
    const i = count++;
    data.current[i] = (child.props as StepProps).data;
    // One callback per step, kept: a new one each render would detach and attach the step every time.
    const ref = (refs.current[i] ??= (el) => {
      els.current[i] = el;
    });
    return cloneElement(child as ReactElement<Internal>, { _step: ref });
  });

  // After every commit: set up again only when the steps or an option setup() reads changed.
  useEffect(() => {
    const { offset = 0.3, threshold = 4, debug, once, draw, container, root, onStepProgress } = latest.current;
    const o: Partial<ScrollamaOptions> = { offset, threshold, debug, once, draw, container, root, progress: !!onStepProgress };
    const steps: HTMLElement[] = [];
    const stepData: unknown[] = [];
    els.current.slice(0, count).forEach((el, i) => el && (steps.push(el), stepData.push(i)));
    const was = live.current;
    if (was && !changed(was.o, o) && was.steps.length == steps.length && was.steps.every((el, i) => el == steps[i])) return;
    was?.s.destroy();
    if (!steps.length) return void (live.current = null);
    // Payloads carry the data the step has now, not the data it had at setup.
    const withData = <R extends { index: number }>(r: R) => ({ ...r, data: data.current[stepData[r.index] as number] as T });
    const s = scrollama()
      .setup({ ...o, step: steps } as ScrollamaOptions)
      .onStepEnter((r) => latest.current.onStepEnter?.(withData(r)))
      .onStepExit((r) => latest.current.onStepExit?.(withData(r)))
      .onStepProgress((r) => latest.current.onStepProgress?.(withData(r)));
    live.current = { s, o, steps, data: stepData };
  });

  useEffect(
    () => () => {
      live.current?.s.destroy();
      live.current = null;
    },
    [],
  );

  return createElement(Fragment, null, children);
}

/** One step: renders its child, which must be a DOM element, and reports it to <Scrollama>. */
export function Step<T = unknown>(props: StepProps<T>): ReactElement {
  return cloneElement(Children.only(props.children) as ReactElement<{ ref?: unknown }>, { ref: (props as Internal)._step });
}
