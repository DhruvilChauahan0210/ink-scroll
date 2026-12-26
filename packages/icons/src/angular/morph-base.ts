import { Directive, booleanAttribute, computed, effect, input, output, signal, untracked } from '@angular/core';
import { findPair, morphIcon, warnNoPair } from '../morph/runtime.js';
import type { IconData, MorphController, MorphName, MorphPair } from '../core/types.js';
import { LucideIconBase } from './base.js';

/**
 * What every icon from `svg-scroll-draw-icons/angular/morph` adds to a
 * drawing icon: `morphTo` (the other icon's name), `active` (the state:
 * `true` shows the `morphTo` icon) and `activeChange`, so `[(active)]`
 * binds both ways.
 *
 * Without `active` the icon keeps its own state and a trigger (`click` by
 * default) toggles it. With `active` the state is yours: a trigger only
 * emits `activeChange`. Without `morphTo` the icon draws like any other.
 */
@Directive()
export abstract class LucideMorphIconBase<N extends string = string> extends LucideIconBase {
  /** The icon to morph into: `'x'`, `'arrow-left'` or `'ArrowLeft'`. */
  readonly morphTo = input<MorphName<N> | undefined>();
  /** The state: `true` shows the `morphTo` icon. Given, it is controlled. */
  readonly active = input<boolean | undefined, unknown>(undefined, { transform: (v) => (v == null ? undefined : booleanAttribute(v)) });
  /** A trigger asks for this state (with `[(active)]`, it sets it). */
  readonly activeChange = output<boolean>();

  private readonly own = signal(false);
  protected readonly controlled = computed(() => this.active() !== undefined);
  protected readonly state = computed(() => (this.controlled() ? !!this.active() : this.own()));
  protected readonly pair = computed((): MorphPair | undefined => {
    const icon = this.icon();
    return icon ? findPair(icon, this.morphTo()) : undefined;
  });

  protected override display(): IconData | null | undefined {
    const icon = this.icon();
    const p = this.pair();
    if (!icon || !p || !this.state()) return icon;
    return p.a.name === icon.name ? p.b : p.a;
  }

  /** A morph renders the state it is in, whole: never pending. */
  protected override startsEmpty(): boolean {
    return this.pair() ? false : super.startsEmpty();
  }

  protected override restartKey(): unknown[] {
    if (!this.pair()) return super.restartKey();
    return [this.icon(), this.morphTo(), this.controlled(), this.trigger(), this.duration(), this.delay(), this.once(), this.easing(), this.scrollStart(), this.scrollEnd(), this.repeatDelay()];
  }

  protected override start(): void {
    const icon = this.icon();
    if (!this.pair() || !icon) {
      const name = this.morphTo();
      if (icon && name) warnNoPair(icon, name);
      return super.start();
    }
    this.controller?.destroy();
    this.controller = morphIcon(this.svgElement(), icon, {
      // The morph's trigger and timing are its own, not the provided draw defaults.
      trigger: this.trigger() ?? undefined,
      duration: this.duration(),
      delay: this.delay(),
      once: this.once(),
      easing: this.easing(),
      scrollStart: this.scrollStart() ?? undefined,
      scrollEnd: this.scrollEnd() ?? undefined,
      repeatDelay: this.repeatDelay(),
      morphTo: this.morphTo(),
      // The state to start in; later changes go through set() below.
      active: untracked(this.state),
      rendered: true,
      controlled: untracked(this.controlled),
      onActiveChange: (next) => {
        if (!untracked(this.controlled)) this.own.set(next);
        this.activeChange.emit(next);
      },
      onComplete: () => this.drawComplete.emit(),
    });
  }

  constructor() {
    super();
    // After the render that put in the new state's elements: morph to it.
    effect(() => {
      const s = this.state();
      untracked(() => this.afterRender(() => (this.controller as MorphController | null)?.set?.(s)));
    });
  }
}
