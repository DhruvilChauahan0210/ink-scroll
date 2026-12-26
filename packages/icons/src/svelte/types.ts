import type { Snippet } from 'svelte';
import type { IconData, IconNode, IconProps, MorphOptions } from '../core/types.js';

/** One icon component's props. */
export interface IconSvelteProps extends IconProps {
  class?: string;
  onDrawComplete?: () => void;
  children?: Snippet;
  [attr: string]: unknown;
}

/** `<Icon>`'s props: any icon's data, or your own icon node. */
export interface DrawIconSvelteProps extends IconSvelteProps {
  icon?: IconData;
  iconNode?: IconNode;
}

/** An icon from `svg-scroll-draw-icons/svelte/morph`: the drawing icon's props, plus `morphTo`, `active` and `onActiveChange`. */
export interface MorphSvelteProps<N extends string = string> extends IconSvelteProps, MorphOptions<N> {}

/** `<MorphIcon>`'s props. */
export interface MorphIconSvelteProps extends MorphSvelteProps {
  /** An icon from `svg-scroll-draw-icons/morph`. */
  icon: IconData;
}
