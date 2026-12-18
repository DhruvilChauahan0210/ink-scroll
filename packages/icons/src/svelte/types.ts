import type { Snippet } from 'svelte';
import type { IconData, IconNode, IconProps } from '../core/types.js';

export interface DrawIconSvelteProps extends IconProps {
  icon?: IconData;
  iconNode?: IconNode;
  class?: string;
  onDrawComplete?: () => void;
  children?: Snippet;
  [attr: string]: unknown;
}
