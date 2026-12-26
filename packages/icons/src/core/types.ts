/**
 * One Lucide element: its tag and attributes, exactly as Lucide writes them.
 * Takes Lucide's own `IconNode` type too, whose attributes are any type and
 * whose third item (nested elements, which no Lucide icon has) is not drawn.
 */
export type IconNode = [tag: string, attrs: Record<string, any>, children?: unknown][];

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
  /** The icon from a `/morph` entry: its morph pairs, by the other icon's name. */
  morphs?: Record<string, MorphPair>;
  /**
   * The icon from a `/morph` entry: the morph runtime, which `<draw-icon morph-to>`
   * hands over to (`host`: the element, whose `active` attribute is the state).
   */
  morph?: (svg: Element, icon: IconData, options: DrawOptions & MorphOptions & { host?: Element }) => MorphController;
}

/** An icon's data from a `/morph` entry. `N`: the names it can morph to. */
export interface MorphIconData<N extends string = string> extends IconData {
  morphs: { [K in N]: MorphPair };
}

/**
 * One stroke of a morph pair, worked out at build time: `[from, to?, opts?]`.
 * `from` and `to` are the stroke in the two icons as the same number of cubics
 * (start point, then three points per cubic, viewBox units); `to` is 0 when
 * it is `from`. opts: `r`, a turn in degrees on the way (`to` is stored turned
 * back by it); `c`, the turn's centre (default 12, 12); `f`, 1 when the
 * stroke shrinks away (fading out), 2 when it grows from a point (fading in);
 * `w`, 1 when the stroke draws itself out (back to its start), 2 when it
 * draws itself in, with `l` its length for the dash.
 */
export type MorphTrack = [from: number[], to?: number[] | 0, opts?: { r?: number; c?: [number, number]; f?: 1 | 2; w?: 1 | 2; l?: number }];

/** Two icons that morph into each other, and how each stroke becomes the other's. */
export interface MorphPair {
  a: IconData;
  b: IconData;
  t: MorphTrack[];
}

/**
 * What starts the draw.
 *
 * - `view` (default): drawn over `duration` the first time it scrolls into view (`once: false`: every time).
 * - `scroll`: drawn by the scroll position as the icon moves up the screen.
 * - `hover`: shown whole; redraws when the pointer enters it (or its host: see `target`) or it gets keyboard focus.
 * - `click`: shown whole; redraws on click.
 * - `mount`: drawn once, as soon as it is on the page.
 * - `loop`: draws, holds for `repeatDelay`, and draws again, while on screen.
 * - `none`: a static icon, as Lucide renders it.
 */
export type Trigger = 'scroll' | 'view' | 'hover' | 'click' | 'mount' | 'loop' | 'none';

export type EasingName = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

/**
 * `N`, offered by an editor, or any string: a name can come from data. Written
 * as a condition so that TypeScript compares what it comes to, and not the two
 * `N`s: every morph icon is a `MorphIconComponent`, whatever its names.
 */
export type MorphName<N extends string = string> = (N extends string ? N : never) | (string & {});

/**
 * The morph props, for an icon from a `/morph` entry. With `morphTo` the
 * trigger starts the morph instead of the draw: `click` (the default) toggles,
 * `hover` morphs while hovered or focused, `scroll` follows the scroll window,
 * `view` and `mount` morph once, `loop` morphs back and forth, `none` waits
 * for `active` to change. The default is `click` with `active` given too: it
 * then asks `onActiveChange` for the other state, and without one does nothing.
 */
export interface MorphOptions<N extends string = string> {
  /** The icon to morph into: `'x'`, `'arrow-left'`, `'ArrowLeft'`. An editor offers the names the icon has a pair with; any other string is allowed, and warned about when it runs. */
  morphTo?: MorphName<N>;
  /**
   * The state: `true` shows the `morphTo` icon, `false` this one; changing it
   * morphs. Given, it is controlled: a trigger (still `click` by default) only calls `onActiveChange`.
   */
  active?: boolean;
  /** Called when a trigger morphs the icon, with the state it morphs to. */
  onActiveChange?: (active: boolean) => void;
}

export interface DrawOptions {
  /** What starts the draw. Default `'view'`. */
  trigger?: Trigger;
  /** Milliseconds the whole icon takes to draw, for every trigger except `scroll`. Default 800 (a morph: 400). */
  duration?: number;
  /** Milliseconds to wait before drawing. Default 0. */
  delay?: number;
  /**
   * How much the strokes overlap: the next stroke starts when this fraction of
   * the one before has drawn. 1 draws them one after another, 0 all at once.
   * Default 0.85.
   */
  stagger?: number;
  /**
   * Draw only the first time (scroll: never undraw on scrolling back).
   * Default `true` for `view`, `false` for every other trigger.
   */
  once?: boolean;
  /** Each stroke's easing. Default `'ease-in-out'` (`'linear'` for scroll). */
  easing?: EasingName | ((t: number) => number);
  /** Scroll trigger: when the draw starts, as svg-scroll-draw writes it (`'<icon edge> <viewport edge>'`). Default `'top 95%'`. */
  scrollStart?: string;
  /** Scroll trigger: when the draw is complete. Default `'top 65%'`. */
  scrollEnd?: string;
  /** Loop trigger: milliseconds to hold the drawn icon before drawing again. Default 1200. */
  repeatDelay?: number;
  /**
   * Hover and click triggers: the element that listens. Default: the nearest element around the icon marked
   * `data-draw-host`, else the button, link, label, summary, tab, option or menu item it sits in, else the icon.
   */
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

/** A drawing icon that morphs: `play()` toggles, `set()` morphs to a state. */
export interface MorphController extends DrawController {
  /** Morph to this state (`true`: the `morphTo` icon). */
  set(active: boolean): void;
  /** The state it is morphing to, or rests at. */
  active(): boolean;
}

/** The props every framework's icon takes: Lucide's, plus the draw options. */
export interface IconProps extends Omit<DrawOptions, 'target'> {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
}

/** The props of an icon from a `/morph` entry: an icon's, plus `morphTo`, `active` and `onActiveChange`. */
export interface MorphIconProps<N extends string = string> extends IconProps, MorphOptions<N> {}
