/** One Lucide element: its tag and attributes, exactly as Lucide writes them. */
export type IconNode = [tag: string, attrs: Record<string, string>][];

/**
 * How one element draws, in the element's Lucide order:
 * `[slot, length, reverse?, start?]`.
 *
 * - `slot`: when it draws; steps sharing a slot draw together, slots in order.
 * - `length`: its length in viewBox units, measured at build time.
 * - `reverse`: 1 to draw from the other end.
 * - `start`: for a closed shape, where it starts, as a fraction of its length
 *   (0.75 puts a circle's start at 12 o'clock).
 */
export type DrawStep = [slot: number, length: number, reverse?: 0 | 1, start?: number];

/** One icon: Lucide's geometry plus its draw plan. */
export interface IconData {
  /** Lucide's kebab-case name, e.g. `circle-check`. */
  name: string;
  node: IconNode;
  /** One step per element of `node`. Missing on a custom icon: it is then measured in the browser and drawn in element order. */
  plan?: DrawStep[];
  /** Lucide's older names for the icon, which Lucide also writes as classes. */
  aliases?: string[];
}

/**
 * What starts the draw.
 *
 * - `scroll` (default): drawn by the scroll position as the icon moves up the screen.
 * - `view`: drawn over `duration` when it scrolls into view.
 * - `hover`: shown whole; redraws when the pointer enters it (or the button or link around it) or it gets keyboard focus.
 * - `click`: shown whole; redraws on click.
 * - `mount`: drawn once, as soon as it is on the page.
 * - `loop`: draws, holds for `repeatDelay`, and draws again, while on screen.
 * - `none`: a static icon, as Lucide renders it.
 */
export type Trigger = 'scroll' | 'view' | 'hover' | 'click' | 'mount' | 'loop' | 'none';

export type EasingName = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

export interface DrawOptions {
  /** What starts the draw. Default `'scroll'`. */
  trigger?: Trigger;
  /** Milliseconds the whole icon takes to draw, for every trigger except `scroll`. Default 800. */
  duration?: number;
  /** Milliseconds to wait before drawing. Default 0. */
  delay?: number;
  /**
   * How much the strokes overlap: the next stroke starts when this fraction of
   * the one before has drawn. 1 draws them one after another, 0 all at once.
   * Default 0.85.
   */
  stagger?: number;
  /** Draw only the first time (scroll: never undraw on scrolling back; view/hover/click: only once). */
  once?: boolean;
  /** Each stroke's easing. Default `'ease-in-out'` (`'linear'` for scroll). */
  easing?: EasingName | ((t: number) => number);
  /** Scroll trigger: when the draw starts, as svg-scroll-draw writes it (`'<icon edge> <viewport edge>'`). Default `'top 95%'`. */
  scrollStart?: string;
  /** Scroll trigger: when the draw is complete. Default `'top 65%'`. */
  scrollEnd?: string;
  /** Loop trigger: milliseconds to hold the drawn icon before drawing again. Default 1200. */
  repeatDelay?: number;
  /** Hover and click triggers: the element that listens. Default: the closest button, link, label or summary around the icon, else the icon. */
  target?: Element | null;
  /** Called each time a draw completes. */
  onComplete?: () => void;
}

export interface DrawController {
  /** Draw from empty (time-based, over `duration`). */
  play(): void;
  /** Show the drawing at progress 0–1 and stop any running draw. */
  seek(progress: number): void;
  /** The current progress, 0–1. */
  progress(): number;
  /** Stop listening and show the icon whole. */
  destroy(): void;
}

/** The props every framework's icon takes: Lucide's, plus the draw options. */
export interface IconProps extends Omit<DrawOptions, 'target'> {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
}
