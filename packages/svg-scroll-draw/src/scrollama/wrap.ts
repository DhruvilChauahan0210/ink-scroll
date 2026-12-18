import type { ScrollamaOptions } from './index';

/** The options that need a new setup() when they change. Callbacks are read live instead. */
const KEYS = ['offset', 'threshold', 'once', 'debug', 'root', 'container', 'draw', 'progress', 'parent'] as const;

/** Whether `a` and `b` differ in anything setup() reads, besides the steps. */
export const changed = (a: Partial<ScrollamaOptions>, b: Partial<ScrollamaOptions>): boolean =>
  KEYS.some((k) => a[k] !== b[k]);
