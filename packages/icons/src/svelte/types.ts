import type { Snippet } from 'svelte';
import type { IconData, IconNode, IconProps, MorphOptions } from '../core/types.js';

export interface DrawIconSvelteProps extends IconProps {
  icon?: IconData;
  iconNode?: IconNode;
  class?: string;
  onDrawComplete?: () => void;
  children?: Snippet;
  [attr: string]: unknown;
}

/** An icon from `svg-scroll-draw-icons/svelte/morph`: the drawing icon's props, plus `morphTo`, `active` and `onActiveChange`. */
export interface MorphIconSvelteProps extends IconProps, MorphOptions {
  /** An icon from `svg-scroll-draw-icons/morph`. */
  icon: IconData;
  class?: string;
  onDrawComplete?: () => void;
  children?: Snippet;
  [attr: string]: unknown;
}
