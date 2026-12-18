import { InjectionToken, type Provider } from '@angular/core';
import type { DrawOptions, Trigger } from '../core/types.js';

/** Defaults for every icon: @lucide/angular's, plus the draw options. */
export interface LucideConfig {
  /** Stroke colour. Default `currentColor`. */
  color: string;
  /** Width and height. Default 24. */
  size: string | number;
  /** Default 2. */
  strokeWidth: string | number;
  /** Keep the stroke width the same at any size. */
  absoluteStrokeWidth: boolean;
  /** Add `vector-effect="non-scaling-stroke"` to the icon's elements. */
  nonScalingStroke: boolean;
  /** What starts the draw. Default `'view'`. */
  trigger?: Trigger;
  duration?: number;
  delay?: number;
  stagger?: number;
  once?: boolean;
  easing?: DrawOptions['easing'];
  scrollStart?: string;
  scrollEnd?: string;
  repeatDelay?: number;
}

export const lucideDefaultConfig: LucideConfig = {
  color: 'currentColor',
  size: 24,
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  nonScalingStroke: false,
};

/** The icons' defaults. Set them with {@link provideLucideConfig}. */
export const LUCIDE_CONFIG = new InjectionToken<LucideConfig>('Lucide icon config', { providedIn: 'root', factory: () => lucideDefaultConfig });

/**
 * Defaults for every icon below where it is provided, as @lucide/angular's
 * provider gives them, plus the draw's:
 *
 *   providers: [provideLucideConfig({ size: 20, trigger: 'hover' })]
 */
export function provideLucideConfig(config: Partial<LucideConfig>): Provider {
  return { provide: LUCIDE_CONFIG, useValue: { ...lucideDefaultConfig, ...config } };
}
