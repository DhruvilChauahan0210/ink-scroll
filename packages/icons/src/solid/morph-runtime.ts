/**
 * svg-scroll-draw-icons/solid/morph — the icons that come in morph pairs, as
 * Solid components that take `morphTo`, `active` and `onActiveChange` on top
 * of every prop the drawing icons take:
 *
 *   import { Menu } from 'svg-scroll-draw-icons/solid/morph';
 *   <Menu morphTo="x" active={open()} />
 *
 * Its own entry, so an app that never morphs never bundles the morph code.
 */
import { createComponent, createEffect, createMemo, createSignal, mergeProps, on, onCleanup, splitProps, untrack, useContext, type JSX } from 'solid-js';
import { findPair, morphIcon, warnNoPair } from '../morph/runtime.js';
import type { IconData, MorphController, MorphOptions, MorphPair } from '../core/types.js';
import { Icon, LucideContext, element, renderNode, setRef, solidAttributes, type LucideProps } from './runtime.js';

export type { IconData, MorphController, MorphOptions, MorphPair, Trigger } from '../core/types.js';

/** The props of an icon from `/solid/morph`: a drawing icon's, plus `morphTo`, `active` and `onActiveChange`. */
export interface MorphIconProps<N extends string = string> extends LucideProps, MorphOptions<N> {}

export interface MorphIconBaseProps extends MorphIconProps {
  /** An icon from `svg-scroll-draw-icons/morph`. */
  icon: IconData;
}

/** One morph icon's component. `N`: the names it can morph to. */
export type MorphIconComponent<N extends string = string> = (props: MorphIconProps<N>) => JSX.Element;

const MORPH_KEYS = ['trigger', 'duration', 'delay', 'once', 'easing', 'scrollStart', 'scrollEnd', 'repeatDelay'] as const;

const LOCAL = [
  'icon', 'morphTo', 'active', 'onActiveChange', 'size', 'width', 'height', 'color', 'strokeWidth', 'absoluteStrokeWidth',
  'nonScalingStroke', 'class', 'children', 'ref', 'onDrawComplete', 'stagger', ...MORPH_KEYS,
] as const;

function Morphing(props: MorphIconBaseProps & { pair: MorphPair }): JSX.Element {
  const [local, rest] = splitProps(props, [...LOCAL, 'pair']);
  const ctx = useContext(LucideContext);
  const [on_, setOn] = createSignal(false);
  const controlled = (): boolean => local.active !== undefined;
  const state = (): boolean => (controlled() ? !!local.active : on_());
  const shown = createMemo((): IconData => (state() ? (local.pair.a.name === local.icon.name ? local.pair.b : local.pair.a) : local.icon));
  // The draw's own props: the morph's trigger and timing are its own, not the provider's.
  const attrs = createMemo(() => solidAttributes(shown(), local, ctx, rest as Record<string, unknown>, 'none'));

  let svg: SVGSVGElement | undefined;
  let controller: MorphController | null = null;
  const start = (): void => {
    controller?.destroy();
    controller = null;
    if (!svg) return;
    const o: Record<string, unknown> = {};
    for (const k of MORPH_KEYS) o[k] = local[k];
    controller = morphIcon(svg, local.icon, {
      ...o,
      morphTo: local.morphTo,
      // The state to start in; later changes go through set() below.
      active: state(),
      rendered: true,
      controlled: controlled(),
      onActiveChange(next) {
        if (!untrack(controlled)) setOn(next);
        local.onActiveChange?.(next);
      },
      onComplete: () => local.onDrawComplete?.(),
    });
  };
  // Compared by value: reading `active` to see whether it is given must not start the icon over, in its new state, whenever it changes.
  const setup = createMemo(() => [local.icon, local.morphTo, controlled(), ...MORPH_KEYS.map((k) => local[k])], undefined, {
    equals: (a: unknown[], b: unknown[]) => a.every((v, i) => v === b[i]),
  });
  createEffect(on(setup, () => untrack(start)));
  // Effects run after the render: the children are the new state's by now.
  createEffect(on(state, (s) => controller?.set(s), { defer: true }));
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
        return [renderNode(() => shown().node, () => local.nonScalingStroke ?? ctx.nonScalingStroke), local.children];
      },
    }),
  );
}

/**
 * An icon that morphs into its pair: `<MorphIcon icon={Menu} morphTo="x" />`,
 * with `Menu` from `svg-scroll-draw-icons/morph`. Without `morphTo` it is the
 * drawing icon, as from `svg-scroll-draw-icons/solid`. The server renders the
 * current state's static SVG: this icon, or with `active` the other.
 */
export function MorphIcon(props: MorphIconBaseProps): JSX.Element {
  const pair = createMemo(() => findPair(props.icon, props.morphTo));
  return createMemo(() => {
    const p = pair();
    if (p) return untrack(() => createComponent(Morphing, mergeProps(props, { pair: p })));
    if (props.morphTo) warnNoPair(props.icon, props.morphTo);
    const [, plain] = splitProps(props, ['morphTo', 'active', 'onActiveChange']);
    return untrack(() => createComponent(Icon, plain));
  }) as unknown as JSX.Element;
}

const pascal = (s: string): string => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

/** One morph icon's component. */
export function createSolidMorphIcon(icon: IconData): MorphIconComponent {
  const C = (props: MorphIconProps): JSX.Element => createComponent(MorphIcon, mergeProps(props, { icon }));
  Object.defineProperty(C, 'name', { value: pascal(icon.name) });
  return C;
}
