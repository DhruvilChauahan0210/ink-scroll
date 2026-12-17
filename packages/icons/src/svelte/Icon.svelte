<script>
  import { draw } from './action.js';
  import { mergeClasses, svgAttributes } from '../core/svg.js';

  /** @type {import('./types').DrawIconSvelteProps} */
  let {
    icon = undefined,
    iconNode = undefined,
    size = undefined,
    color = undefined,
    strokeWidth = undefined,
    absoluteStrokeWidth = undefined,
    trigger = 'scroll',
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

  const data = $derived(icon ?? { name: '', node: iconNode ?? [] });
  const attrs = $derived.by(() => {
    const a = svgAttributes(data, { size, color, strokeWidth, absoluteStrokeWidth, trigger, className, rest });
    if (!data.name) a.class = mergeClasses('lucide', className);
    return a;
  });
</script>

<svg
  {...attrs}
  {...rest}
  use:draw={{ icon: data, trigger, duration, delay, stagger, once, easing, scrollStart, scrollEnd, repeatDelay, onComplete: onDrawComplete }}
>
  {#each data.node as [tag, a]}
    <svelte:element this={tag} {...a} />
  {/each}
  {@render children?.()}
</svg>
