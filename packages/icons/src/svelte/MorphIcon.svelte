<script>
  import { untrack } from 'svelte';
  import Icon from './Icon.svelte';
  import { svgAttributes } from '../core/svg.js';
  import { findPair, morphIcon, warnNoPair } from '../morph/runtime.js';

  /** @type {import('./types').MorphIconSvelteProps} */
  let {
    icon,
    morphTo = undefined,
    active = undefined,
    onActiveChange = undefined,
    size = undefined,
    color = undefined,
    strokeWidth = undefined,
    absoluteStrokeWidth = undefined,
    trigger = undefined,
    duration = undefined,
    delay = undefined,
    stagger = undefined,
    once = undefined,
    easing = undefined,
    scrollStart = undefined,
    scrollEnd = undefined,
    repeatDelay = undefined,
    onDrawComplete = undefined,
    class: className = undefined,
    children = undefined,
    ...rest
  } = $props();

  const pair = $derived(findPair(icon, morphTo));
  let on = $state(false);
  const controlled = $derived(active !== undefined);
  const morphed = $derived(controlled ? !!active : on);
  const shown = $derived(morphed && pair ? (pair.a.name === icon.name ? pair.b : pair.a) : icon);
  const attrs = $derived(svgAttributes(shown, { size, color, strokeWidth, absoluteStrokeWidth, trigger: 'none', className, rest }));

  /** @type {SVGSVGElement | undefined} */
  let svg = $state();
  /** @type {import('../core/types').MorphController | null} */
  let controller = null;

  $effect(() => {
    if (morphTo && !pair) warnNoPair(icon, morphTo);
    if (!svg || !pair) return;
    const options = { morphTo, trigger, duration, delay, once, easing, scrollStart, scrollEnd, repeatDelay, controlled };
    const c = morphIcon(svg, icon, {
      ...options,
      // The state to start in; later changes go through set() below.
      active: untrack(() => morphed),
      rendered: true,
      onActiveChange(next) {
        if (!controlled) on = next;
        onActiveChange?.(next);
      },
      onComplete: () => onDrawComplete?.(),
    });
    controller = c;
    return () => {
      controller = null;
      c.destroy();
    };
  });

  // After the DOM has the new state's elements: morph to it.
  $effect(() => {
    const m = morphed;
    untrack(() => controller?.set(m));
  });
</script>

{#if pair}
  <svg bind:this={svg} {...attrs} {...rest}>
    {#each shown.node as [tag, a], i (`${shown.name}-${i}`)}
      <svelte:element this={tag} {...a} />
    {/each}
    {@render children?.()}
  </svg>
{:else}
  <Icon
    {icon}
    {size}
    {color}
    {strokeWidth}
    {absoluteStrokeWidth}
    {trigger}
    {duration}
    {delay}
    {stagger}
    {once}
    {easing}
    {scrollStart}
    {scrollEnd}
    {repeatDelay}
    {onDrawComplete}
    class={className}
    {children}
    {...rest}
  />
{/if}
