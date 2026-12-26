# svg-scroll-draw

[![CI](https://github.com/DhruvilChauahan0210/ink-scroll/actions/workflows/ci.yml/badge.svg)](https://github.com/DhruvilChauahan0210/ink-scroll/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/svg-scroll-draw)](https://www.npmjs.com/package/svg-scroll-draw)
[![downloads](https://img.shields.io/npm/dw/svg-scroll-draw)](https://www.npmjs.com/package/svg-scroll-draw)
[![bundle size](https://img.shields.io/bundlephobia/minzip/svg-scroll-draw)](https://bundlephobia.com/package/svg-scroll-draw)
[![license](https://img.shields.io/npm/l/svg-scroll-draw)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/DhruvilChauahan0210/ink-scroll?style=flat)](https://github.com/DhruvilChauahan0210/ink-scroll/stargazers)

<a href="https://svg-scroll-draw.vercel.app"><img src="https://raw.githubusercontent.com/DhruvilChauahan0210/ink-scroll/main/.github/media/hero-line-drawing.gif" width="720" alt="The svg-scroll-draw homepage: a fountain pen's parts draw themselves in line by line, then assemble into one pen as the page scrolls"></a>

> SVG line drawing on scroll, done right: correct path lengths, stagger across many paths, and `morphTo`. Where the browser supports `animation-timeline: view()` the draw runs on its own scroll timeline in CSS, with no per-frame JavaScript; in other browsers, and for options CSS can't express, a JavaScript engine draws it, and a parity suite checks in Chromium, Firefox and WebKit that both draw the same frame. **11.4 KB gzipped for every API, from 1.6 KB if you import one**, against 47.5 KB for GSAP + ScrollTrigger + DrawSVG. Zero dependencies, MIT.

```bash
npm i svg-scroll-draw
```

```js
import { scrollDraw } from 'svg-scroll-draw';
scrollDraw('#logo'); // every path inside #logo draws as you scroll past it
```

**Switch in one line.** Already on AOS, ScrollReveal, vivus, rough-notation or scrollama? Change the import and keep your markup and calls:

```diff
- import AOS from 'aos';
+ import AOS from 'svg-scroll-draw/aos';           // and delete aos.css: the styles ship inside
- import ScrollReveal from 'scrollreveal';
+ import ScrollReveal from 'svg-scroll-draw/scrollreveal';
- import Vivus from 'vivus';
+ import Vivus from 'svg-scroll-draw/vivus';
- import { annotate } from 'rough-notation';
+ import { annotate } from 'svg-scroll-draw/annotate';  // and add scroll: true to draw on scroll
- import scrollama from 'scrollama';
+ import scrollama from 'svg-scroll-draw/scrollama';     // and data-draw="#line" draws SVG by steps
```

Each drop-in is tested side by side against the original in real browsers (AOS 2.3.4, which has had no release since; ScrollReveal 4.0.9, which is GPL-3.0 where this is MIT; vivus 0.4.6; rough-notation 0.5.1; scrollama 3.2.0). `npx svg-scroll-draw migrate` makes the change across a project.

**And the rest of scroll animation.** Reveal, pin, snap, parallax, counters, video and image-sequence scrub and text splitting, each its own entry point, so you load only what you import. Works in React, Next.js, Vue, Svelte, Solid, Angular, Astro, Nuxt and vanilla JS. Plus [free in-browser tools](https://svg-scroll-draw.vercel.app/tools) — generators, editors and converters — that write the code for you.

**[Live Demo](https://svg-scroll-draw.vercel.app)** · [npm](https://www.npmjs.com/package/svg-scroll-draw) · [Docs](https://svg-scroll-draw.vercel.app/docs) · [Examples](https://svg-scroll-draw.vercel.app/examples) · [Report a bug](https://github.com/DhruvilChauahan0210/ink-scroll/issues)

**Guides by framework:** [React](https://svg-scroll-draw.vercel.app/react-scroll-animation) · [Next.js](https://svg-scroll-draw.vercel.app/nextjs-scroll-animation) · [Vue](https://svg-scroll-draw.vercel.app/vue-scroll-animation) · [Nuxt](https://svg-scroll-draw.vercel.app/nuxt-scroll-animation) · [Svelte](https://svg-scroll-draw.vercel.app/svelte-scroll-animation) · [Solid](https://svg-scroll-draw.vercel.app/solid-scroll-animation) · [Angular](https://svg-scroll-draw.vercel.app/angular-scroll-animation) · [Astro](https://svg-scroll-draw.vercel.app/astro-scroll-animation)

**Compared with:** [GSAP](https://svg-scroll-draw.vercel.app/vs-gsap) · [Framer Motion](https://svg-scroll-draw.vercel.app/vs-framer-motion) · [Motion](https://svg-scroll-draw.vercel.app/vs-motion) · [AOS](https://svg-scroll-draw.vercel.app/vs-aos) · [Locomotive Scroll](https://svg-scroll-draw.vercel.app/vs-locomotive-scroll) · [ScrollMagic](https://svg-scroll-draw.vercel.app/vs-scrollmagic) · [Vivus](https://svg-scroll-draw.vercel.app/vs-vivus) · [rough-notation](https://svg-scroll-draw.vercel.app/vs-rough-notation) · [scrollama](https://svg-scroll-draw.vercel.app/vs-scrollama)

**Try it in your browser, no install** (StackBlitz): [Vanilla JS](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vanilla) · [React](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/react) · [Vue](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vue) · [Nuxt](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/nuxt) · [SvelteKit](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/sveltekit) · [Solid](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/solid)

**Animated icons:** [svg-scroll-draw-icons](https://www.npmjs.com/package/svg-scroll-draw-icons) is all 2,199 Lucide icons drawing themselves as they come into view, on hover or click, plus [105 morph pairs](https://svg-scroll-draw.vercel.app/morphing-icons) (menu ↔ x, play ↔ pause, sun ↔ moon, copy ↔ check), built on this library. It has lucide-react's names and props, so switching from `lucide-react` is a search-and-replace. [Browse the icons](https://svg-scroll-draw.vercel.app/icons).

**Ready-made sections:** [scrollfx](https://github.com/DhruvilChauahan0210/scrollfx) is a folio of generative sections for React and Tailwind built on this library: pen-plotter drawings (a flow field, a contour map, a hatched chart, a globe) that ink themselves in as the reader scrolls, installed with the shadcn CLI.

**Want something explained?** The [explain-by-scrolling skill](https://github.com/DhruvilChauahan0210/ink-scroll/blob/main/skills/explain-by-scrolling/SKILL.md) lets a coding agent turn "explain how X works" into a page that explains it as you scroll.

**Using an AI coding agent?** Give it the [svg-scroll-draw skill](https://github.com/DhruvilChauahan0210/ink-scroll/blob/main/skills/svg-scroll-draw/SKILL.md) or point it at [llms.txt](https://svg-scroll-draw.vercel.app/llms.txt).

If this saves you time, a ⭐ [on GitHub](https://github.com/DhruvilChauahan0210/ink-scroll) helps others find it.

---

## What's in v2

| API | Import | What it does |
|---|---|---|
| `scrollAnimate` | `svg-scroll-draw` | Animate **any CSS property** on any element driven by scroll. Replaces `gsap.to + ScrollTrigger`. |
| `scrollCounter` | `svg-scroll-draw` | Animate a number from `from` to `to` as it scrolls into view. Custom format, decimals, easing. |
| `scrollParallax` | `svg-scroll-draw` | Move any element at a different rate than scroll. Speed multiplier, reverse direction. |
| `scrollDraw` | `svg-scroll-draw` | The original — scroll-driven SVG path drawing via `stroke-dashoffset`. |
| `scrollVideo` | `svg-scroll-draw/video` | Tie `<video>.currentTime` to scroll. The Apple/Stripe product-page pattern. |
| `scrollFrames` | `svg-scroll-draw/frames` | Scrub an image sequence on a `<canvas>` with the scroll: the frame-by-frame version of the same pattern, for footage a video decoder cannot seek smoothly. |
| `scrollText` | `svg-scroll-draw/text` | Split text into chars/words/lines and stagger-animate each on scroll. 3.9 KB, nothing else to load. |
| `scrollFollow` | `svg-scroll-draw/follow` | Move any element, HTML or SVG, along an SVG path as the page scrolls, turned to its direction, optionally drawing the path behind it. |
| `scrollBorder` | `svg-scroll-draw/border` | Trace a line round any element's border, its real `border-radius` followed: drawn in on scroll, on hover, or as a beam running round it. |
| `devtools` | `svg-scroll-draw/devtools` | Visual overlay showing every active animation's triggers and progress. Dev-only. |
| `AOS` | `svg-scroll-draw/aos` | Drop-in replacement for AOS: same `AOS.init()`, same `data-aos` markup, no `aos.css`. |
| `ScrollReveal` | `svg-scroll-draw/scrollreveal` | Drop-in replacement for ScrollReveal.js 4, MIT instead of GPL-3.0. |
| `Vivus` | `svg-scroll-draw/vivus` | Drop-in replacement for vivus 0.4: same `new Vivus()` API and output. |
| `annotate` | `svg-scroll-draw/annotate` | Drop-in replacement for rough-notation 0.5: hand-drawn underlines, boxes, circles and highlights on text, which can also draw on scroll. |
| `scrollama` | `svg-scroll-draw/scrollama` | Drop-in replacement for scrollama 3: scrollytelling steps (enter, exit, progress), which can also draw SVG step by step. |

All APIs return the same instance object: `{ destroy, replay, pause, resume, seek, getProgress }`.

Under `prefers-reduced-motion: reduce` each one shows its finished state instead of animating. If the reader turns the setting on while the page is open, everything still moving finishes at once, as if the page had loaded that way; turning it off again leaves it finished until the next load.

---

## Install

```bash
npm i svg-scroll-draw
# pnpm add svg-scroll-draw
# yarn add svg-scroll-draw
# bun add svg-scroll-draw
```

---

## scrollAnimate — any CSS property on scroll

```js
import { scrollAnimate } from 'svg-scroll-draw';

// Fade + slide in
scrollAnimate('#hero-text', {
  props: {
    opacity:   [0, 1],
    transform: ['translateY(40px)', 'translateY(0px)'],
  },
  easing: 'ease-out',
  once:   true,
});

// Color transition
scrollAnimate('#section', {
  props: {
    backgroundColor: ['#ffffff', '#0d0d0d'],
    color:           ['#000000', '#ffffff'],
  },
  trigger: { start: 'top 60%', end: 'top 20%' },
});

// Multiple elements with stagger
document.querySelectorAll('.card').forEach((el, i) => {
  scrollAnimate(el, {
    props: { opacity: [0, 1], transform: ['translateY(32px)', 'translateY(0)'] },
    trigger: { start: `top ${85 - i * 5}%`, end: `top ${50 - i * 5}%` },
    easing: 'ease-out',
    once:   true,
  });
});
```

#### React

```tsx
import { ScrollAnimate } from 'svg-scroll-draw/react';

<ScrollAnimate
  props={{ opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0)'] }}
  easing="ease-out"
  once
>
  <div>Any content — HTML or SVG</div>
</ScrollAnimate>
```

#### scrollAnimate options

| Option | Type | Default | Description |
|---|---|---|---|
| `props` | `Record<string, [from, to]>` | — | CSS properties to animate. Supports numbers, hex/rgb colors, transform functions, and unit values like `40px`. |
| `trigger.start` | `string` | `"top bottom"` | When animation begins |
| `trigger.end` | `string` | `"bottom top"` | When animation ends |
| `easing` | `string \| fn` | `"ease-out"` | Same easing system as `scrollDraw` |
| `speed` | `number` | `1` | Animation scale factor |
| `once` | `boolean` | `false` | Freeze at max progress — doesn't reverse on scroll back |
| `axis` | `"x" \| "y"` | `"y"` | Scroll axis |
| `native` | `boolean` | `true` | Use CSS `animation-timeline: view()` fast path when eligible |
| `onProgress` | `(n: number) => void` | — | Called as the scroll moves, with alpha 0–1 (the first path’s, under `stagger`) |
| `onComplete` | `() => void` | — | Fires when alpha reaches 1 |

---

## scrollCounter — animated number on scroll

```js
import { scrollCounter } from 'svg-scroll-draw';

// Simple count-up
scrollCounter('#users', { to: 50_000, once: true });

// Formatted currency
scrollCounter('#revenue', {
  to:     1_250_000,
  format: n => '$' + Math.round(n).toLocaleString(),
  easing: 'ease-out',
  once:   true,
});

// Percentage with one decimal. decimals replaces format, so the % goes in format.
scrollCounter('#rate', {
  from:   0,
  to:     94.7,
  format: n => n.toFixed(1) + '%',
});
```

#### React

```tsx
import { ScrollCounter } from 'svg-scroll-draw/react';

<ScrollCounter to={50000} format={n => n.toLocaleString()} once />
```

#### scrollCounter options

| Option | Type | Default | Description |
|---|---|---|---|
| `to` | `number` | — | Target value **(required)** |
| `from` | `number` | `0` | Starting value. Set higher than `to` to count down. |
| `format` | `(n: number) => string` | `String(Math.round(n))` | Custom formatter |
| `decimals` | `number` | — | Shorthand for `format: n => n.toFixed(decimals)`; replaces `format` when both are set |
| `easing` | `string \| fn` | `"ease-out"` | — |
| `trigger` | `TriggerConfig` | `{ start: 'top 80%', end: 'top 20%' }` | — |
| `once` | `boolean` | `true` | — |
| `onComplete` | `() => void` | — | — |

---

## scrollParallax — parallax in one line

```js
import { scrollParallax } from 'svg-scroll-draw';

scrollParallax('#hero-bg', { speed: 0.4 });           // up 40% of its height: ahead of the page
scrollParallax('#floating-badge', { speed: -0.3 });   // down 30%: lags behind the page
scrollParallax('#sidebar', { speed: 0.3, axis: 'x' }); // horizontal
```

`speed` is how far the element travels while it crosses the viewport, as a fraction of its own height (its width on `axis: 'x'`). A positive speed moves it up as you scroll down, so it runs ahead of the page: `0.5` = up half its height. A negative one moves it down, so it lags behind, as a background does: `-0.2` = down a fifth.

---

## scrollVideo — video scrubbing on scroll

```js
import { scrollVideo } from 'svg-scroll-draw/video';

// Scrub the full video as user scrolls through the section
scrollVideo('#hero-video', {
  trigger: { start: 'top top', end: 'bottom top' },
});

// Scrub only the first 3 seconds
scrollVideo('#product-reveal', {
  from:    0,
  to:      3,
  trigger: { start: 'top 80%', end: 'top 20%' },
  easing:  'ease-in-out',
});
```

```html
<!-- Recommended attributes for smooth scrubbing -->
<video id="hero-video" src="hero.mp4" muted playsinline preload="auto"></video>
```

#### React

```tsx
import { ScrollVideo } from 'svg-scroll-draw/react';

<ScrollVideo src="/hero.mp4" poster="/hero.jpg" trigger={{ start: 'top top', end: 'bottom top' }} />
```

#### scrollVideo options

| Option | Type | Default | Description |
|---|---|---|---|
| `from` | `number` | `0` | Start time in seconds |
| `to` | `number` | `video.duration` | End time in seconds |
| `trigger` | `TriggerConfig` | `{ start: 'top top', end: 'bottom top' }` | — |
| `easing` | `string \| fn` | `"linear"` | — |
| `once` | `boolean` | `false` | — |
| `preload` | `"auto" \| "metadata"` | `"auto"` | Sets `preload` attribute if not already present. The React `<ScrollVideo>` renders it from this option (2.23.4), and passes `poster` through to the `<video>` |
| `triggerElement` | `Element` | the video | Measure the trigger window from this element — the tall track behind a `position: sticky` stage, so a pinned film scrubs the length of the pin (2.18.0) |
| `onReady` | `() => void` | — | Fires when video metadata is loaded |
| `onProgress` | `(n: number) => void` | — | — |
| `onComplete` | `() => void` | — | — |

---

## scrollFrames — image-sequence scrubbing on a canvas

The product-page film drawn one still at a time: frame `round(progress × (count − 1))` of a numbered image sequence, painted on a `<canvas>` as you scroll. A video seeks to a keyframe and decodes forward, so a fast scrub stutters; a sequence of decoded images shows any frame at once, in every browser.

```js
import { scrollFrames } from 'svg-scroll-draw/frames';

// 120 frames: /film/0001.jpg … /film/0120.jpg
scrollFrames('#film', {
  frames: (i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`,
  count: 120,
  trigger: { start: 'top top', end: 'bottom top' },
});

// Or a list of URLs, and the whole picture inside the box
scrollFrames('#turntable', { frames: urls, fit: 'contain' });
```

```html
<!-- The library adds no ARIA: say what the film shows. -->
<canvas id="film" role="img" aria-label="The headphones turning to show the hinge" style="width:100%;height:100vh"></canvas>
```

Size the canvas with CSS. The library sets its drawing buffer to that box × `devicePixelRatio` (capped at 2) and redraws when the box changes size.

Frame 0 loads first, then the last frame, then the midpoints of every gap, coarse to fine, so a reader who scrolls fast has a frame near wherever they land early on; at most `concurrency` images load at once. Until the frame the scroll calls for arrives, the nearest loaded one shows, and the canvas redraws as closer ones come in. A frame that fails to load is skipped the same way, with one console warning naming its URL. The canvas is redrawn only when the frame to show changes, not on every animation frame.

Under `prefers-reduced-motion: reduce` only the last frame is loaded and drawn. Turned on mid-visit, the scrub stops on the last frame and nothing more is loaded. Only that frame exists then, so `seek()` and `replay()` do not change the picture.

Every frame stays decoded in memory for the life of the instance, at its full pixel size, so keep the budget modest: as few frames as the motion needs, each no larger than the canvas shows it (WebP or JPEG at the display size, not camera originals). A hundred 1920×1080 frames hold about 800 MB decoded.

If the canvas has no CSS size of its own (it takes its box from its `width` and `height` attributes), the library holds that box with an inline size or `aspect-ratio` the first time it writes the drawing buffer, so the buffer cannot resize the box it is measured from.

For the pinned-film pattern, put the canvas in a `position: sticky` stage and point `triggerElement` at the tall track around it, as with `scrollVideo`.

#### React

```tsx
'use client';
import { useRef } from 'react';
import { ScrollFrames } from 'svg-scroll-draw/react';

export function Film() {
  const track = useRef<HTMLElement>(null);
  return (
    <section ref={track} style={{ height: '400vh' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh' }}>
        <ScrollFrames
          frames={(i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`}
          count={120}
          triggerElement={track}
          trigger={{ start: 'top top', end: 'bottom bottom' }}
          aria-label="The headphones turning"
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </section>
  );
}
```

`<ScrollFrames>` renders a `<canvas role="img">`. Every scrollFrames option is a prop, and `className`, `style`, `id`, `role`, `title` and `aria-*` / `data-*` go on the canvas. Pass an `aria-label` saying what the film shows (it warns in development without one, unless the canvas is `aria-hidden` or `role="presentation"`). `triggerElement` takes an element or a ref, read when the film starts, so the track can be an ancestor in the same component. The 'use client' line is only needed because `frames` is a function; the entry itself is marked `"use client"`.

The film is rebuilt only when an option that needs it changes: a `frames` function is compared by the URLs it gives, so an inline `frames={(i) => …}` re-created on every render keeps the film and its loaded images, and new URLs (or a new `count`, `fit`, `trigger`…) start a new one. Callbacks are read live: a new `onProgress` takes effect without a rebuild. A `style` prop leaves alone the inline size the library holds on a canvas sized by its attributes, as React writes only the style keys that changed.

#### Vue

```vue
<script setup>
import { ScrollFrames } from 'svg-scroll-draw/vue';
</script>

<template>
  <section id="track" style="height: 400vh">
    <div style="position: sticky; top: 0; height: 100vh">
      <ScrollFrames
        :frames="(i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`"
        :count="120"
        trigger-element="#track"
        :trigger="{ start: 'top top', end: 'bottom bottom' }"
        aria-label="The headphones turning"
        :style="{ width: '100%', height: '100%' }"
      />
    </div>
  </section>
</template>
```

The same component as React's, with the same rebuild and live-callback rules: every option is a prop, `class`, `style` and `aria-label` fall through to the `<canvas role="img">`, and `trigger-element` also takes a selector, looked up when the film starts. Pass a `style` that changes as an object: Vue rewrites a changed style string whole. The composable binds to a canvas of your own, its options a getter or a ref to keep them live:

```ts
import { useScrollFrames } from 'svg-scroll-draw/vue';

const film = useScrollFrames(() => ({ frames: (i) => `/film/${i + 1}.jpg`, count: count.value }));
// <canvas ref="film" role="img" aria-label="The headphones turning" />
```

Nuxt exports both, and `createScrollDrawPlugin()` registers `<ScrollFrames>` globally.

#### Nuxt module (2.27.0+)

```ts
// nuxt.config.ts
export default defineNuxtConfig({ modules: ['svg-scroll-draw/nuxt'] });
```

`<ScrollDraw>`, `<ScrollAnimate>`, `<ScrollCounter>`, `<ScrollVideo>`, `<ScrollFrames>`,
`<ScrollText>` and their `useScroll…` composables are then auto-imported, from
`svg-scroll-draw/vue`. Options go under `svgScrollDraw` in nuxt.config, or inline as
`['svg-scroll-draw/nuxt', { … }]`: `prefix` (`'Ink'` gives `<InkScrollDraw>`), and
`components` / `composables` (default `true`) to leave either half out. Nuxt 3 and 4,
no extra dependency: it is a plain module that adds entries through Nuxt's own hooks.

#### Svelte, Solid and Angular (2.26.0+)

Each binds to a `<canvas>` you write, the way their `scrollVideo` does to a `<video>`, so the canvas's `role="img"` and `aria-label` are yours to set (each warns in development when the canvas has no name, unless it is `aria-hidden="true"` or `role="presentation"`). The rules are React's and Vue's: a `frames` function is read by the URLs it gives, so a fresh equal one keeps the film and its loaded images; new URLs or another option start a new one; callbacks are read live. `triggerElement` takes an element or a selector, found when the film starts.

```svelte
<script>
  import { scrollFramesAction } from 'svg-scroll-draw/svelte';
</script>

<section id="track" style="height: 400vh">
  <div style="position: sticky; top: 0; height: 100vh">
    <canvas
      role="img"
      aria-label="The headphones turning"
      style="width: 100%; height: 100%"
      use:scrollFramesAction={{
        frames: (i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`,
        count: 120,
        triggerElement: '#track',
        trigger: { start: 'top top', end: 'bottom bottom' },
      }}
    />
  </div>
</section>
```

An inline parameter is fine: Svelte calls `update()` with a new object whenever the expression re-runs, and the film is kept unless something in it changed. `createScrollFrames(options)` returns `{ action, getInstance }`, its options read once.

```tsx
// Solid
import { useScrollFrames } from 'svg-scroll-draw/solid';

function Film(props) {
  const ref = useScrollFrames(() => ({
    frames: (i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`,
    count: props.count,
    triggerElement: '#track',
    trigger: { start: 'top top', end: 'bottom bottom' },
  }));
  return <canvas ref={ref} role="img" aria-label="The headphones turning" />;
}
```

Pass an accessor to keep the options live: the `frames` function is called inside the effect, so a signal it reads is tracked, and a new URL pattern starts a new film. `createScrollFrames(options)` returns `{ ref, getInstance }`.

```ts
// Angular
import { ScrollFramesRef } from 'svg-scroll-draw/angular';

@Component({
  template: `
    <section #track style="height: 400vh">
      <div style="position: sticky; top: 0; height: 100vh">
        <canvas #film role="img" aria-label="The headphones turning"></canvas>
      </div>
    </section>`,
})
export class FilmComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('film') filmRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('track') trackRef!: ElementRef<HTMLElement>;
  @Input() count = 120;
  private film = new ScrollFramesRef();

  ngAfterViewInit() { this.film.init(this.filmRef.nativeElement, this.options()); }
  ngOnChanges() { this.film.update(this.options()); }  // a no-op before init
  ngOnDestroy() { this.film.destroy(); }

  private options() {
    return {
      frames: (i: number) => `/film/${String(i + 1).padStart(4, '0')}.jpg`,
      count: this.count,
      triggerElement: this.trackRef?.nativeElement,
      trigger: { start: 'top top', end: 'bottom bottom' },
    };
  }
}
```

#### scrollFrames options

| Option | Type | Default | Description |
|---|---|---|---|
| `frames` | `string[] \| (index: number) => string` | — | The image URLs in order, or a function from a 0-based index to a URL. Required |
| `count` | `number` | `frames.length` | How many frames. Required when `frames` is a function |
| `trigger` | `TriggerConfig` | `{ start: 'top top', end: 'bottom top' }` | — |
| `easing` | `string \| fn` | `"linear"` | — |
| `once` | `boolean` | `false` | Hold the furthest frame reached when scrolling back |
| `axis` | `"x" \| "y"` | `"y"` | — |
| `triggerElement` | `Element` | the canvas | Measure the trigger window from this element: the tall track behind a `position: sticky` stage |
| `fit` | `"cover" \| "contain"` | `"cover"` | How each frame fills the canvas: `cover` fills it and crops, `contain` shows the whole frame; both centred |
| `concurrency` | `number` | `6` | How many images load at once |
| `onReady` | `() => void` | — | The first frame is drawn |
| `onLoad` | `() => void` | — | Every frame has loaded or failed |
| `onProgress` | `(alpha: number, frame: number) => void` | — | Progress, and the index of the frame it calls for |
| `onComplete` | `() => void` | — | — |

It returns the same instance as every other API: `{ destroy, replay, pause, resume, seek, getProgress }`. `destroy()` stops the loads still in flight.

---

## scrollText — text reveal on scroll

A 3.9 KB alternative to GSAP SplitText. SplitText is free and 3.6 KB, but it only splits — animating the pieces needs GSAP core (27.7 KB) on top.

```js
import { scrollText } from 'svg-scroll-draw/text';

// Words fade up one by one
scrollText('#headline', {
  split:   'words',
  stagger: 0.05,
  from:    { opacity: 0, y: 24 },
  easing:  'ease-out',
  once:    true,
});

// Characters with rotation
scrollText('#tagline', {
  split:   'chars',
  stagger: 0.025,
  from:    { opacity: 0, y: 32, rotate: 8 },
  once:    true,
});
```

#### React

```tsx
import { ScrollText } from 'svg-scroll-draw/react';

<ScrollText split="words" stagger={0.05} from={{ opacity: 0, y: 24 }} once>
  Animate this headline word by word.
</ScrollText>
```

#### scrollText options

| Option | Type | Default | Description |
|---|---|---|---|
| `split` | `"chars" \| "words" \| "lines"` | `"words"` | How to split the text |
| `stagger` | `number` | `0.04` | Delay between each unit (0–1 fraction of the animation range) |
| `from` | `{ opacity?, y?, x?, rotate?, scale? }` | `{ opacity: 0, y: 24 }` | Starting state of each unit |
| `easing` | `string \| fn` | `"ease-out"` | — |
| `trigger` | `TriggerConfig` | `{ start: 'top 85%', end: 'top 40%' }` | — |
| `once` | `boolean` | `true` | — |
| `onComplete` | `() => void` | — | — |

> **Accessibility:** `scrollText` adds `aria-hidden="true"` to every split piece and keeps the whole text once in a visually hidden span, which a screen reader reads as part of the element (ARIA does not allow an `aria-label` on a `<p>`, `<span>` or `<div>`). `destroy()` fully restores the original HTML.

---

## scrollWrite — handwriting on scroll

`svg-scroll-draw/write` (2.31.0) writes text with a pen as the page scrolls: one stroke after another
in writing order, the pen moving at one speed, lifting between letters, longer at a space and between
lines. Scrolling back unwrites it. (2.33.0) It also sets several lines, word-wraps, aligns,
loads more faces and can ride a pen tip along the ink.

```js
import { scrollWrite } from 'svg-scroll-draw/write';

scrollWrite('#signature');                                  // writes the element's own text
scrollWrite('#hello', { text: 'Hello', font: 'roman', once: true });
scrollWrite('#letter', { text: 'Dear Ada,\nthank you', align: 'center' });   // two lines
scrollWrite('#note', { text: 'A longer note that wraps at four hundred pixels', width: 400 });
```

The text is set in a Hershey single-stroke font, so every path is the pen's centre line, drawn once.
An outline font's letters are filled shapes: a line-drawing animation traces their edges, both sides
of every stroke, and the word comes out as a double line. Three faces come with the entry: `script`
(joined up, the default), `roman` (upright print) and `italic` (roman slanted). ASCII only: accents
are dropped (é → e), curly quotes and dashes straightened, anything else left out with a warning in
development.

**Several lines.** A `\n` in `text` starts a line, and `width` (px) wraps at spaces, greedily; a word
wider than `width` keeps a line of its own. `align` sets each line in the block (`'left'`, the
default, `'center'` or `'right'`; with a `width`, the block is that wide), and `lineHeight` is the
distance between baselines in em (default 1.4). The pen goes line by line and lifts for
`lineBreakPause` between them. An element's own text is HTML, where a newline is just a space, so
give `text` to break lines.

**More faces, each its own import.** A face is data (95 glyphs), so it costs only the page that loads
it. Import it and pass it as `font`:

```js
import { scrollWrite } from 'svg-scroll-draw/write';
import { gothic } from 'svg-scroll-draw/write/fonts/gothic';

scrollWrite('#title', { text: 'Ada Lovelace', font: gothic });
```

| Import | Face | Gzipped |
|---|---|---|
| `svg-scroll-draw/write/fonts/gothic` | `gothic`: English blackletter | **3.9 KB** |
| `svg-scroll-draw/write/fonts/sans` | `sans`: Futura-light geometric sans | **1.6 KB** |
| `svg-scroll-draw/write/fonts/formal` | `formal`: a copperplate hand, ornate next to `script` | **2.6 KB** |
| `svg-scroll-draw/write/fonts/serif` | `serif`: Times roman | **2.1 KB** |

A face is `{ glyphs, slant? }`, so `{ ...sans, slant: 0.2 }` slants one and you can bring your own
(`writePaths` and `scrollWrite` take it the same way).

**A pen tip.** `pen: writePen()` puts a small marker in the `<svg>` that rides the stroke being
written. It glides from stroke to stroke while the pen is lifted, is hidden before the first stroke
and after the last, is `aria-hidden`, and goes with `destroy()`:

```js
import { writePen } from 'svg-scroll-draw/write/pen';

scrollWrite('#title', { pen: writePen() });                        // a dot in the ink's colour
scrollWrite('#title', { pen: writePen({ radius: 5, color: '#c2410c' }) });
scrollWrite('#title', { pen: writePen({ marker: nibElement }) });   // an SVG element, copied; its (0, 0) is the tip
```

The pen is its own import (`svg-scroll-draw/write/pen`, 0.6 KB), so a page that does not ask for
one does not load it. It places the marker with `getPointAtLength` in the line's own units, not with
`scrollFollow`, which would add its whole engine (4 KB) to move one circle. With reduced motion the
text is written at once and there is no pen.

The element's content becomes an `<svg>` the size of the block, in `currentColor`, which scales down
in a narrower parent. The `<svg>` is `aria-hidden` and the text stays readable in a visually hidden
span, as with `scrollText`; `destroy()` puts the element's content back exactly. Under
`prefers-reduced-motion: reduce` the text is written at once.

It replaces the element's content, so in React, Vue or another framework call it on an element the
framework renders empty and pass `text`:

```tsx
function Signature() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const write = scrollWrite(ref.current!, { text: 'Ada Lovelace', size: 64 });
    return () => write.destroy();
  }, []);
  return <span ref={ref} />;
}
```

(There is no `<ScrollWrite>` component: it would have to import the whole entry, 7.4 KB, into
`svg-scroll-draw/react` and `/vue`, which would grow them by that much for everyone.)

| Option | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | the element's text | What to write; `\n` starts a new line |
| `font` | `"script" \| "roman" \| "italic" \| WriteFace` | `"script"` | The face: a built-in name, or one imported from `svg-scroll-draw/write/fonts/…` |
| `size` | `number` | 1.5 × the element's font size | Pixels to the em; at 1.5× the capitals are about as tall as the type they replace |
| `width` | `number` | — | Wrap lines at this width in px (and the block's width when `align` is not `"left"`) |
| `align` | `"left" \| "center" \| "right"` | `"left"` | Where each line sits in the block |
| `lineHeight` | `number` | `1.4` | Distance between baselines, in em |
| `strokeWidth` | `number` | `size / 28` | Line width in px |
| `color` | `string` | `"currentColor"` | Ink colour |
| `letterPause` | `number` | `0.3` | How long the pen lifts between letters, as the scroll it takes to write that many em of line |
| `wordPause` | `number` | `2` | How long it lifts at a space, in the same em |
| `lineBreakPause` | `number` | `wordPause` | How long it lifts between lines, in the same em |
| `pen` | `WritePen` | — | A pen tip: `writePen()` from `svg-scroll-draw/write/pen` |
| `trigger` | `TriggerConfig` | `{ start: 'top 85%', end: 'top 35%' }` | The window, on the written block: the last stroke lands at its end |
| `once` | `boolean` | `false` | Stay written once written |
| `onComplete` | `() => void` | — | Fires when the last stroke is written |
| `progressVar` | `boolean` | `true` | Write `--scroll-draw-progress` on the `<svg>` |

`writePen` takes `{ marker?, radius?, color? }`: `marker` an SVG element (copied, its `(0, 0)` at the
tip), `radius` the built-in dot's (default 1.5 × the stroke width) and `color` its fill (default the
ink's).

It returns the usual instance (`pause`, `resume`, `seek`, `replay`, `getProgress`, `destroy`).
`writePaths(text, { font, size, width, align, lineHeight })` is the layout on its own, with no DOM:
`strokes` in reading order, each with its path data, `length`, and its `letter`, `word` and `line`;
`lines`, the block's `width` and `height`, and the first line's `baseline`. Use it to render the `<svg>`
on a server, or to draw it with `scrollDraw` yourself.

The entry is 7.4 KB gzipped (7.0 KB before it set lines), the fonts of `script` and `roman` most
of it, and the main entry carries none of it. The Hershey fonts were created by Dr. A. V. Hershey at
the U.S. National Bureau of Standards; the data format is James Hurt's (Cognition, Inc.). Both
acknowledgements ship with every face's data.

---

## scrollFollow — an element along a path

`svg-scroll-draw/follow` moves an element along an SVG path as the page scrolls, from the path's
start to its end over the scroll window, the way GSAP's MotionPathPlugin does on a ScrollTrigger.
Scrolling back runs it back.

```js
import { scrollFollow } from 'svg-scroll-draw/follow';

scrollFollow('#plane', '#route');                                  // its centre on the path
scrollFollow('#pen', '#route', { rotate: true, draw: true });      // turned along it, drawing it
```

The element can be HTML (a marker, an image, a card beside the `<svg>`) or an SVG element inside
an `<svg>`. An HTML element is moved with a CSS `transform`: the path's point is mapped through the
`<svg>`'s viewBox, its groups' transforms and its CSS size (`getScreenCTM()`), and taken from where
the element's own box is, so a responsive `<svg>` and an element positioned over it line up at any
width, and a sticky stage holding both works too. An SVG element is moved in its parent's user units
through its `transform` attribute, so it can sit in a scaled group. Either way the layout is
re-measured after a resize or a layout change.

With `draw: true` the path is drawn up to the element as it travels (the same dash the draw engine
writes), so the element reads as the tip of a pen. `destroy()` puts back the element's inline style
(or its `transform` attribute) and the path's exactly. Under `prefers-reduced-motion: reduce` the
element is placed at the end at once, the path drawn.

| Option | Type | Default | Description |
|---|---|---|---|
| `rotate` | `boolean` | `false` | Turn the element to the path's direction (its right side leads), as CSS `offset-rotate: auto` |
| `angle` | `number` | `0` | Degrees added: on top of the direction with `rotate` (an arrow drawn pointing up wants `90`), a fixed turn without it |
| `anchor` | `[number, number]` | `[0.5, 0.5]` | The point of the element that sits on the path, as fractions of its box (`[0, 0]` top left); of its bounding box for an SVG element |
| `draw` | `boolean` | `false` | Draw the path up to the element |
| `start` | `number` | `0` | Where on the path the run starts, as a fraction of its length |
| `end` | `number` | `1` | Where it ends; less than `start` runs the path backwards |
| `easing` | `Easing` | `'linear'` | From the scroll to the distance travelled: a name, a CSS `cubic-bezier()` or a function |
| `trigger` | `TriggerConfig` | `{ start: 'top center', end: 'bottom center' }` | The window, on the path's `<svg>`: by default the element keeps near the middle of the screen as a tall route scrolls past |
| `once` | `boolean` | `false` | Stay at the furthest point reached |
| `onProgress` | `(progress: number) => void` | — | Progress through the window, 0–1, each frame it moves |
| `onComplete` | `() => void` | — | When the element reaches the end; again after scrolling back and forward, unless `once` |
| `progressVar` | `boolean` | `true` | Write `--scroll-draw-progress` on the element |

It returns the usual instance (`pause`, `resume`, `seek`, `replay`, `getProgress`, `refresh`,
`destroy`). A jump past the window (the End key, an anchor link) lands the element at the end and
fires `onComplete`.

JavaScript only, one transform write per frame. CSS `offset-path` with a scroll-driven animation was
left out: `path()` is in the containing block's CSS pixels, so a path in a scaled viewBox would need
its data rewritten on every resize, and its `rotate`, anchor and easing would each have to be matched
across browsers. The entry is 4.0 KB gzipped and the main entry carries none of it.

---

## scrollMorph — any shape into any other

`svg-scroll-draw/morph` morphs an SVG shape into another as the page scrolls, and back when it
scrolls back. The two shapes need nothing in common: different commands, curves against corners,
open or closed, one outline or several.

```js
import { scrollMorph } from 'svg-scroll-draw/morph';

scrollMorph('#icon', { to: '#star' });                      // a selector, an element or path data
scrollMorph('#blob', { to: ['#star', '#logo-letter'] });    // a sequence: circle → star → letter
```

The main entry's `morphTo` pairs the numbers of two `d` strings in order, so it only works when both
are drawn with the same commands. This entry matches the outlines instead:

- every shape becomes rings of cubic Béziers — `<rect>` (rounded too), `<circle>`, `<ellipse>`,
  `<line>`, `<polyline>`, `<polygon>`, every path command including arcs, or a `<g>` of them;
- rings are paired by place and size; a closed ring with no partner (the hole of an A) grows from a
  point at its own middle, or shrinks to one, and an open line with no partner splits from, or joins,
  the line nearest it, so a stroke leaves no dot behind;
- each pair is cut at the same fractions of its length — every corner of either shape, plus `points`
  cuts spaced evenly — then run the same way round (windings matched) and turned to the starting
  point that moves the points least;
- every point travels a straight line to its partner.

Cutting a cubic does not change the curve, so the first and last frames are the shapes themselves,
every corner kept; at exactly 0 and 1 the element gets the `d` strings as given.

The target is a `<path>` or any basic shape: a `<circle>` has no `d`, so it is swapped for a `<path>`
with the same attributes while the morph runs, and `destroy()` puts the original element back. Shapes
to morph into can sit in a hidden `<defs>`: only their attributes are read, in their own coordinates
(a `transform` is not applied). Under `prefers-reduced-motion: reduce` the last shape shows at once.

| Option | Type | Default | Description |
|---|---|---|---|
| `to` | `string \| Element \| Array` | — | The shape to morph into: path data (a string starting with `M`), a selector, or an element. A list morphs through each in turn, an equal share of the window each |
| `points` | `number` | `24` | Cuts spaced evenly along each outline, besides its corners; more make the in-between shapes follow each outline's length more closely |
| `precision` | `number` | `2` | Decimal places in the path data written |
| `trigger` | `TriggerConfig` | `{ start: 'top 85%', end: 'center center' }` | The window, on the shape's `<svg>`: the last shape lands when its centre reaches the viewport's |
| `easing` | `Easing` | `'linear'` | On each step of a sequence |
| `once` | `boolean` | `false` | Stay morphed once there |
| `onProgress` | `(progress: number) => void` | — | Every frame the progress through the window changes |
| `onComplete` | `() => void` | — | When the last shape is reached |
| `progressVar` | `boolean` | `true` | Write `--scroll-draw-progress` on the shape |

It returns the usual instance (`pause`, `resume`, `seek`, `replay`, `getProgress`, `destroy`, and
`refresh` to re-measure the window). `destroy()` puts the original `d` back exactly.

The interpolation is exported on its own, with no DOM and no scroll, for a hover, a timer, a canvas
or a server:

```js
import { interpolatePaths, shapeToPath } from 'svg-scroll-draw/morph';

const at = interpolatePaths(circleD, [starD, letterD], { points: 32 });
path.setAttribute('d', at(0.25));      // halfway from the circle to the star
shapeToPath(document.querySelector('rect'));   // 'M0 0H100V40H0Z'
```

In React, call it in an effect on a shape the component renders, and destroy it in the cleanup:

```tsx
function MorphingIcon() {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => {
    const morph = scrollMorph(ref.current!, { to: STAR });
    return () => morph.destroy();
  }, []);
  return <svg viewBox="0 0 100 100"><path ref={ref} d={CIRCLE} /></svg>;
}
```

The entry is 7.0 KB gzipped, and the main entry carries none of it.

---

## hatchFill — plotter hatching on scroll

`svg-scroll-draw/hatch` fills any closed SVG shape with pen strokes — parallel hatching, cross-hatching
or contour rings — and draws them one after another as the page scrolls, so a flat icon or
illustration becomes plotter art.

```js
import { hatchFill } from 'svg-scroll-draw/hatch';

hatchFill('#heart', { spacing: 5, angle: 45 });                       // hatching
hatchFill('#letter', { mode: 'cross', spacing: 6, hideFill: true });  // cross-hatching, the fill hidden
hatchFill('#moon', { mode: 'contour', spacing: 4 });                  // rings, outline inward
```

The strokes go in a `<g data-scroll-draw-hatch aria-hidden="true">` right after the shape, in the
shape's own coordinates (its `transform` is copied onto the group). The shape stays as it was.

- **Any outline.** A `<path>` with any command (arcs and curves included), `<rect>` (rounded too),
  `<circle>`, `<ellipse>`, `<polygon>`, `<polyline>`, or a `<g>` of them with each child's own
  `transform` applied. Curves are flattened to straight pieces no further than `tolerance` from them.
- **Holes stay empty.** Lines are clipped even-odd, so the hole of an A or an O is not hatched,
  whichever way its ring is wound.
- **A hand, not a ruler.** Lines sit on one grid across the page (two shapes hatched alike line up),
  the pen runs along one and back along the next, and `jitter` makes spacing and line ends wander a
  little, from `seed` — the same seed draws the same fill on every visit and on the server.
- **`inset`** stops every stroke short of the outline, further where a line meets it at a shallow
  angle, so the outline drawn round the fill stands free.
- **`contour`** moves the outline inward by `spacing` again and again, each corner mitred. A ring stops
  when it would cross itself or its neighbour, turn inside out or shrink away, and a hole's rings grow
  into the material until they meet the outer ones. It does not split a ring where a shape pinches: a
  dumbbell is ringed as far as its neck, and a long thin arm gets no rings beyond where it is narrower
  than twice the spacing. Hatch and cross have no such limit.

| Option | Type | Default | Description |
|---|---|---|---|
| `mode` | `'hatch' \| 'cross' \| 'contour'` | `'hatch'` | Parallel lines; a second set across them; or the outline offset inward ring by ring |
| `angle` | `number` | `45` | Direction of the lines in degrees: 0 runs across, 90 up the page (`cross` adds `angle + 90`) |
| `spacing` | `number` | `6` | Distance between lines, in the shape's own units |
| `jitter` | `number` | `0.25` | 0–1: how far spacing, line ends and rings wander, from `seed` |
| `seed` | `number` | `1` | The same seed always draws the same strokes |
| `inset` | `number` | `1` | How far strokes stop short of the outline |
| `strokeWidth` | `number` | `spacing / 5` | Pen width |
| `color` | `string` | `'currentColor'` | Ink |
| `order` | `'sweep' \| 'together'` | `'sweep'` | One stroke after another at one pen speed, in the order they were generated; or all at once |
| `hideFill` | `boolean` | `false` | Set the shape's own fill to none while the hatch draws; put back on `destroy()` |
| `maxStrokes` | `number` | `2000` | Past it the spacing widens to fit, with a warning, so a fill is never drawn half |
| `tolerance` | `number` | `0.2` | How closely curves are followed |
| `trigger` | `TriggerConfig` | `{ start: 'top 85%', end: 'center center' }` | The window, on the shape |
| `once` | `boolean` | `false` | Stay drawn once drawn |
| `onProgress` | `(progress: number) => void` | — | Every frame the progress through the window changes |
| `onComplete` | `() => void` | — | When the last stroke is drawn |
| `progressVar` | `boolean` | `true` | Write `--scroll-draw-progress` on the generated group |

It returns the usual instance (`pause`, `resume`, `seek`, `replay`, `getProgress`, `destroy`, and
`refresh`). `destroy()` removes the generated group exactly and puts back any fill `hideFill` hid.
Under `prefers-reduced-motion: reduce` every stroke shows at once. Without a DOM it does nothing.

The geometry is exported on its own, with no DOM and no scroll, for a server render or to draw the
strokes with plain `scrollDraw`:

```js
import { hatchLines } from 'svg-scroll-draw/hatch';

const d = hatchLines('M10 50a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z', { angle: 30, spacing: 5, seed: 4 });
// 'M…L…M…L…': one line per stroke; a contour ring is a closed polygon
```

The entry is 6.9 KB gzipped, and the main entry carries none of it.

---

## scrollBorder — a border traced round any element

`svg-scroll-draw/border` draws a line round any HTML element's border, following its real shape: the
border box with its `border-radius`, every corner its own, elliptical and percentage radii included.
One line on a card or a button, with no wrapper to add and nothing about its layout to change.

```js
import { scrollBorder } from 'svg-scroll-draw/border';

scrollBorder('.card');                                           // draws in as it scrolls into view
scrollBorder('.card', { scrub: true });                          // follows the scroll, both ways
scrollBorder('.cta', { mode: 'hover', color: '#e11' });          // draws on hover or focus
scrollBorder('.pro', { mode: 'beam', color: ['#f0f', '#0ff'] }); // a beam of light runs round it
scrollBorder('.note', { mode: 'hover', roughness: 1.5 });        // hand-drawn, like annotate
```

- **Three modes.** `draw` traces the outline in over `duration` once the element's top passes the
  trigger start, and undraws it when it leaves below (`once` keeps it), or with `scrub: true`
  follows the scroll through the window. `hover` draws while the element is hovered or holds focus
  and undraws after, from wherever the line is. `beam` runs one stretch of the outline round and
  round, the "border beam" or "shine border" of component galleries, at `speed` px a second.
- **The real shape.** The radii are read from the computed style and fitted the way CSS fits them,
  so a pill's `9999px` and `50%` on a box come out as the browser paints them. The browser suite
  checks the path against Chromium's and WebKit's own hit test of the rounded box, point by point.
- **Out of the way.** The line is in an `<svg data-scroll-border aria-hidden="true">` added as the
  element's first child, absolutely placed over its border box with `pointer-events: none`. A
  `position: static` element is made `relative` to hold it; nothing else on the page moves.
  First, not last, because Tailwind 4's `space-y-*` and `divide-y-*` style every child but the last;
  a `:first-child` rule of your own on the element's children now reaches the second. If a framework
  replaces the element's text (React does, for a lone text child), the svg goes straight back in.
  `inset` puts the line inside the CSS border (the default, where an `overflow: hidden` card cannot
  clip it), on it, or outside the box.
- **It follows the element.** A change in size, the element's or the page's around it, redraws it
  (ResizeObserver, as every engine here). `destroy()` takes the svg out and puts the element back.

| Option | Type | Default | Description |
|---|---|---|---|
| `mode` | `'draw' \| 'hover' \| 'beam'` | `'draw'` | Draw in on scroll, draw on hover or focus, or run a beam round it |
| `color` | `string \| string[]` | `'currentColor'` | Ink; a list is a gradient from the top-left corner to the bottom-right |
| `width` | `number` | `2` | Line width in px |
| `start` | `'top-left' \| 'top' \| 'top-right' \| 'right' \| 'bottom-right' \| 'bottom' \| 'bottom-left' \| 'left'` | `'top-left'` | The corner, or middle of a side, the line starts from |
| `direction` | `'clockwise' \| 'counterclockwise'` | `'clockwise'` | Which way round |
| `inset` | `'inside' \| 'on' \| 'outside' \| number` | `'inside'` | Inside the CSS border, on its middle, or outside the box; a number is px in from the outer edge |
| `duration` | `number` | `1000` (`hover`: `400`) | Milliseconds to draw the whole outline |
| `easing` | `string` | `'ease-out'` | A CSS easing for the timed drawing |
| `scrub` | `boolean` | `false` | `draw`: follow the scroll through the window instead, and undraw scrolling back |
| `trigger` | `TriggerConfig` | `{ start: 'top 85%', end: 'center center' }` | `draw`: the scroll window. It draws in when the top passes `start`; with `scrub`, through to `end` |
| `once` | `boolean` | `false` | `draw`: stay drawn once drawn |
| `roughness` | `number` | `0` | A hand-drawn wobble, as `annotate` draws: px the pen wanders at 1, about 0–3 |
| `seed` | `number` | random | The same seed draws the same wobble |
| `beamLength` | `number` | `0.2` | `beam`: a share of the outline (up to 1) or px (over 1) |
| `speed` | `number` | `240` | `beam`: px per second |

It returns the usual instance: `pause`, `resume`, `seek` (the drawn share, or where the beam is round
its lap), `replay`, `getProgress`, `refresh` and `destroy`. Under `prefers-reduced-motion: reduce` the
outline shows finished (on hover, at once) and a beam is off; turned on while the page is open, the
same then. Without a DOM it does nothing, and `borderPath(box, options)` gives the outline's path
data for a box and radii with no DOM at all.

**React, Vue and Svelte.**

```tsx
'use client';
import { ScrollBorder, useScrollBorder } from 'svg-scroll-draw/border/react';

<ScrollBorder className="card">Traced as it scrolls in</ScrollBorder>
<ScrollBorder as="button" mode="hover" color="#e11">Buy</ScrollBorder>

const ref = useScrollBorder<HTMLDivElement>({ mode: 'beam', color: ['#f0f', '#0ff'] });
<div ref={ref} className="plan">…</div>
```

```vue
<script setup>
import { ScrollBorder } from 'svg-scroll-draw/border/vue';
</script>

<template>
  <ScrollBorder tag="button" mode="hover" color="#e11">Buy</ScrollBorder>
</template>
```

```svelte
<script>
  import { scrollBorderAction } from 'svg-scroll-draw/border/svelte';
</script>

<div class="plan" use:scrollBorderAction={{ mode: 'beam' }}>…</div>
```

Vue also has `useScrollBorder(() => options)`, which returns the ref to bind. A change to any option
builds the border again. Gzipped, the entry is 4.4 KB, and the main entry carries none of it.

---

## scrollDraw — SVG path drawing (v1 API, unchanged)

```js
import { scrollDraw } from 'svg-scroll-draw';

scrollDraw('#my-svg', {
  easing:    'ease-out',
  speed:     1.2,
  fade:      true,
  once:      true,
  stagger:   0.15,
  trigger:   { start: 'top 80%', end: 'top 20%' },
});
```

#### React / Next.js

```tsx
import { ScrollDraw } from 'svg-scroll-draw/react';

export default function Hero() {
  return (
    <ScrollDraw speed={1.2} fade easing="ease-out" once>
      <svg width="500" height="500" viewBox="0 0 500 500">
        <path d="M10 80 C 40 10, 60 10, 95 80" stroke="black" fill="none" />
      </svg>
    </ScrollDraw>
  );
}
```

> **Next.js App Router:** `svg-scroll-draw/react` is marked `"use client"` (from 2.16.1), so a Server
> Component can render these components directly. Options that are functions, such as `onProgress`,
> cannot cross from server to client: put those in a `'use client'` component of your own.

> **No flash on load (2.28.0):** until the script runs, an SVG in server HTML is drawn in full, so a
> drawing on screen at load shows finished, then jumps back to empty. Import
> `svg-scroll-draw/no-flash.css` once (e.g. in your root layout) and it stays hidden until the engine
> has set its starting state. `<ScrollDraw>` (React and Vue) marks its element
> `data-scroll-draw-pending`; with `scrollDraw()`, the Svelte action or plain HTML, add that attribute
> to the container yourself. Without JavaScript the drawing still shows whole.

#### Vue 3

```vue
<script setup>
import { ScrollDraw } from 'svg-scroll-draw/vue';
</script>

<template>
  <ScrollDraw easing="ease-out" :speed="1.2">
    <svg>...</svg>
  </ScrollDraw>
</template>
```

> **Options are live** (from 2.17.0): React and Vue component props, Vue composable options passed as
> a getter or ref, Solid options passed as an accessor, Svelte action parameters and Angular's
> `update()` from `ngOnChanges` all rebuild the animation when an option really changes. Equal
> options — an inline object recreated each render, a new callback — keep the running one.

#### scrollDraw options

| Option | Type | Default | Description |
|---|---|---|---|
| `selector` | `string` | `"path, polyline…"` | CSS selector for child elements to animate |
| `speed` | `number` | `1` | Scale factor relative to scroll distance |
| `fade` | `boolean` | `false` | Animate `opacity 0 → 1` simultaneously |
| `easing` | `string \| fn` | `"linear"` | `linear`, `ease-in`, `ease-out`, `ease-in-out`, `spring`, `bounce`, `elastic`, a CSS `cubic-bezier(…)` or `ease` (2.26.0+), or `(t) => t` |
| `stagger` | `number` | `0` | Offset between each path starting (fraction of scroll range). The last path ends that much after `trigger.end`; where the page ends first, the stagger tightens so it finishes at the bottom |
| `direction` | `"forward" \| "reverse"` | `"forward"` | `reverse` erases the path as you scroll |
| `trigger.start` | `string` | `"top bottom"` | When animation begins |
| `trigger.end` | `string` | `"bottom top"` | When animation ends |
| `once` | `boolean` | `false` | Lock at max progress |
| `debug` | `boolean` | `false` | Show trigger zone overlay (dev only) |
| `axis` | `"x" \| "y"` | `"y"` | Scroll axis |
| `scrollContainer` | `string \| Element` | `window` | Custom scroll container |
| `autoReverse` | `boolean` | `false` | Reverse when scrolling back up |
| `delay` | `number` | `0` | ms before the engine starts observing |
| `strokeColor` | `string \| [string, string]` | — | Static color or `[from, to]` animation |
| `strokeWidth` | `number \| [number, number]` | — | Static width or `[from, to]` animation |
| `fillOpacity` | `number \| [number, number]` | — | Animate fill opacity in sync with the draw |
| `clip` | `boolean \| "left" \| "right" \| "top" \| "bottom" \| "center"` | `false` | Reveal via CSS `clip-path` instead of stroke-dashoffset |
| `morphTo` | `string` | — | SVG path `d` value to morph toward; both paths drawn with the same commands. For any two shapes, [`svg-scroll-draw/morph`](#scrollmorph--any-shape-into-any-other) |
| `waypoints` | `Record<number, () => void>` | — | Callbacks at specific progress thresholds (0–1), in order |
| `velocityScale` | `boolean \| number` | `false` | Scale draw speed by scroll velocity |
| `repeat` | `number \| "infinite"` | `0` | Replay N times after completion |
| `repeatDelay` | `number` | `0` | ms between repeats |
| `autoplay` | `boolean` | `false` | Trigger on viewport entry instead of scroll |
| `duration` | `number` | `1000` | Duration in ms for `autoplay` mode |
| `native` | `boolean` | `true` | Use CSS `animation-timeline: view()` when eligible |
| `preset` | `"sketch" \| "reveal" \| "typewriter" \| "cinematic" \| "spring"` | — | Apply a named option preset as the base config |
| `onProgress` | `(alpha: number) => void` | — | Called as the scroll moves, with draw progress (0–1); under `stagger`, the first path’s, as `getProgress()` |
| `onStart` | `() => void` | — | Fires on the first frame |
| `onComplete` | `() => void` | — | Fires when all paths reach 100% |

#### Paths with several subpaths

Browsers restart the dash at every subpath (every `M`), so one `<path>` with several draws them all
at once, each from its own start. `svg-scroll-draw/subpaths` (2.30.0, 0.8 KB) splits them into one
`<path>` per subpath, and the pieces draw as ordinary paths, `stagger` ordering them:

```js
import { splitSubpaths, joinSubpaths } from 'svg-scroll-draw/subpaths';

const draw = scrollDraw(splitSubpaths('#signature'), { stagger: 1 });
// draw.destroy(); joinSubpaths('#signature'); puts the markup back exactly
```

`splitSubpaths` takes a selector, an element or a list and returns it. The path keeps its first
subpath (a framework still finds its node); the rest are copies after it, same attributes, no `id`,
marked `data-scroll-draw-piece`; relative movetos are made absolute. It is a plain function that works
with every wrapper: call it before the drawing starts (React: a `useLayoutEffect` in the component
that renders the `<svg>`; Vue: a function ref on the `<svg>`).

---

## AOS drop-in — switch from AOS in one line

Already using [AOS](https://github.com/michalsnik/aos)? `svg-scroll-draw/aos` speaks its API and
reads its markup, so the move is an import change — or one command: `npx svg-scroll-draw migrate`. Keep every `data-aos`, `data-aos-offset`,
`data-aos-delay`, `data-aos-anchor-placement` and custom animation; delete `aos.css` — the styles ship
inside the module. 3.2 KB gzipped with the styles, against 6.7 KB for AOS 2.3.4 with its stylesheet.

```diff
- import AOS from 'aos';
- import 'aos/dist/aos.css';
+ import AOS from 'svg-scroll-draw/aos';

  AOS.init({ once: true });
```

[Try it on StackBlitz](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/aos) — a page written for the original library, with only the import changed.

No bundler? Swap the script tag, and drop the stylesheet link:

```html
<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/aos.global.js"></script>
<script>AOS.init();</script>
```

Step-by-step guides: [AOS in Next.js](https://svg-scroll-draw.vercel.app/guides/aos-nextjs) · [AOS in React](https://svg-scroll-draw.vercel.app/guides/aos-react).

**React and Next.js.** `svg-scroll-draw/aos/react` owns the lifecycle AOS never had: it initialises on mount,
destroys on unmount (so StrictMode's double mount is safe), and new `[data-aos]` content from a route change is
picked up automatically. The file is marked `"use client"`, so it drops straight into an App Router layout:

```tsx
// app/layout.tsx — a Server Component
import { AOSInit } from 'svg-scroll-draw/aos/react';

export default function RootLayout({ children }) {
  return <html lang="en"><body><AOSInit once duration={600} />{children}</body></html>;
}
```

Or call `useAOS(options, refreshKey)` in any client component; changing `refreshKey` (say, the pathname)
re-measures positions.

`init`, `refresh` and `refreshHard` behave as in AOS 2.3.4: the same trigger positions (anchor
placements, `data-aos-anchor`, offsets — including AOS's rule that an inline anchor placement without an
inline offset uses 0), the same `aos-init` / `aos-animate` classes, the same transforms and end states.
The browser suite runs AOS 2.3.4 and the drop-in side by side on one page in Chromium, Firefox and
WebKit and fails if any element differs at any scroll stop. AOS 3's `mirror`, `anchorPlacement`,
`initClassName`, `animatedClassName`, `useClassNames` and the `aos:in` / `aos:out` events work too.

Differences, on purpose:

- `prefers-reduced-motion: reduce` shows every element in its final state, with no transition, also when the reader turns it on while the page is open.
- `disable: 'phone' | 'tablet' | 'mobile'` checks the viewport width, not the user agent.
- Trigger positions are re-measured on `load`, so images that finish late do not shift them.
- `AOS.destroy()` stops everything, for single-page apps that unmount the page.
- `throttleDelay` / `debounceDelay` are accepted and ignored: scroll work is batched per frame.

---

## ScrollReveal drop-in — MIT instead of GPL

On [ScrollReveal](https://scrollrevealjs.org)? It is GPL-3.0 (with a paid licence for commercial work)
and has not shipped since 4.0.9. `svg-scroll-draw/scrollreveal` is an independent, MIT-licensed
implementation of the same API, so the move is an import change — or one command: `npx svg-scroll-draw migrate`.
4.7 KB gzipped, against 5.6 KB.

```diff
- import ScrollReveal from 'scrollreveal';
+ import ScrollReveal from 'svg-scroll-draw/scrollreveal';

  ScrollReveal({ distance: '40px', duration: 800 }).reveal('.card', { interval: 80 });
```

[Try it on StackBlitz](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/scrollreveal) — a page written for the original library, with only the import changed.

No bundler? `<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/scrollreveal.global.js"></script>`
defines `window.ScrollReveal` as the function, like ScrollReveal's own file. With CommonJS,
`require('svg-scroll-draw/scrollreveal').default` is the function.

Step-by-step guide: [ScrollReveal in React and Next.js](https://svg-scroll-draw.vercel.app/guides/scrollreveal-react).

**React and Next.js.** `useScrollReveal()` from `svg-scroll-draw/scrollreveal/react` reveals the element its
ref is on — or its children matching `selector`, for `interval` sequences — and cleans up on unmount, so
components that mount later (a route change, a list that loads) are revealed too:

```tsx
'use client';
import { useScrollReveal } from 'svg-scroll-draw/scrollreveal/react';

export function Cards() {
  const ref = useScrollReveal({ selector: '.card', interval: 80, distance: '30px' });
  return <div ref={ref}>{/* .card children */}</div>;
}
```

Every option behaves as in 4.0.9 — `distance` / `origin`, `opacity`, `scale`, `rotate`, `duration`,
`delay`, `easing`, `interval` sequences, `reset`, `useDelay`, `viewFactor`, `viewOffset`,
`container`, `mobile` / `desktop`, `cleanup` and the four callbacks — as do `reveal`, `clean`, `sync`,
`destroy`, `data-sr-id` and the `sr` class on `<html>` for FOUC-hiding CSS. The browser suite runs
ScrollReveal 4.0.9 beside it in Chromium, Firefox and WebKit and fails if any element's inline `style`
differs by a character at any scroll stop, or if any callback fires differently.

Differences, on purpose:

- Nothing happens on import. ScrollReveal adds the `sr` class and `body { height: 100% }` as soon as its
  script loads; this does both on the first `ScrollReveal()` call, keeping the import SSR-safe.
- `prefers-reduced-motion: reduce` shows every element in its final state, with no transition, also when the reader turns it on while the page is open.

---

## vivus drop-in — keep your `new Vivus()` code

On [vivus](https://github.com/maxwellito/vivus)? It has not shipped since 0.4.6 (April 2021).
`svg-scroll-draw/vivus` runs the same API, so the move is an import change — or one command:
`npx svg-scroll-draw migrate`. 4.0 KB gzipped, against 4.1 KB.

```diff
- import Vivus from 'vivus';
+ import Vivus from 'svg-scroll-draw/vivus';

  new Vivus('my-svg', { type: 'oneByOne', duration: 200 }, () => console.log('drawn'));
```

[Try it on StackBlitz](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vivus) — a page written for the original library, with only the import changed.

No bundler? `<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/vivus.global.js"></script>`
defines `window.Vivus`. With CommonJS, `require('svg-scroll-draw/vivus').default` is the class.

Step-by-step guide: [vivus in React](https://svg-scroll-draw.vercel.app/guides/vivus-react).

**React and Next.js.** `useVivus()` from `svg-scroll-draw/vivus/react` creates the instance on the mounted
`<svg>`, destroys it on unmount, and hands it back for `play()`, `reset()` and the rest:

```tsx
'use client';
import { useVivus } from 'svg-scroll-draw/vivus/react';

export function Logo() {
  const [ref, vivus] = useVivus<SVGSVGElement>({ type: 'oneByOne', duration: 120 });
  return <svg ref={ref} onClick={() => vivus?.reset().play()}>{/* paths */}</svg>;
}
```

Every option, every animation type (`delayed`, `sync`, `async`, `nsync`, `oneByOne`, `scenario`,
`scenario-sync`), the `start` modes, `file` and `<object>` loading, the `data-start` / `data-duration` /
`data-delay` / `data-async` / `data-ignore` attributes, `Vivus.EASE` and the other timing functions, and
`play` / `stop` / `reset` / `finish` / `setFrameProgress` / `getStatus` / `destroy` / `recalc` behave as
in 0.4.6. Shapes become `<path>`s with the same `d` strings, and dashes get the same values: the browser
suite runs vivus 0.4.6 beside it across nine configurations and requires the SVG markup to match exactly
at every point of the animation. Like vivus, the clock is the animation frame.

One difference, on purpose: under `prefers-reduced-motion: reduce` (including when it is turned on mid-play), `play()` jumps to the end and still
fires its callbacks. When you want the stroke to follow the scroll instead of a clock, use
[`scrollDraw`](#scrolldraw--svg-path-drawing-v1-api-unchanged) from the same package.

---

## rough-notation drop-in — hand-drawn annotations that draw on scroll

On [rough-notation](https://github.com/rough-stuff/rough-notation)? Its last release is 0.5.1, from
October 2020. `svg-scroll-draw/annotate` runs the same API, so the move is an import change, or
`npx svg-scroll-draw migrate`. 3.7 KB gzipped (the script-tag build 3.5 KB), against 3.9 KB.

```diff
- import { annotate, annotationGroup } from 'rough-notation';
+ import { annotate, annotationGroup } from 'svg-scroll-draw/annotate';

  annotate(document.querySelector('#price'), { type: 'circle', color: '#e11' }).show();
```

What it adds: the drawing can follow the scroll instead of a clock, and a seed makes the marks repeatable.

```js
// Drawn as the text comes up the page, and undrawn scrolling back.
annotate(el, { type: 'underline', scroll: true }).show();
// Its own window, and it stays drawn.
annotate(el, { type: 'highlight', color: '#fd4', scroll: true, start: 'top 90%', end: 'top 55%', once: true }).show();
// The same marks on every visit.
annotate(el, { type: 'box', seed: 7 }).show();
```

- **Every type.** `underline`, `box`, `circle`, `highlight`, `strike-through`, `crossed-off` and
  `bracket` (`brackets`: `'left'`, `'right'`, `'top'`, `'bottom'`, or several).
- **The same config and defaults.** `animate` (true), `animationDuration` (800), `color`
  (`currentColor`), `strokeWidth` (2: what rough-notation draws, though its README says 1), `padding`
  (5, or `[top & bottom, sides]`, `[top, sides, bottom]`, `[top, right, bottom, left]`), `multiline`,
  `iterations` (2), `brackets` (`'right'`) and `rtl`. The style fields are live on the annotation:
  setting `color`, `strokeWidth`, `padding` or `brackets` redraws a showing one.
- **The same output.** An `<svg class="rough-annotation">` beside the element (before it for a highlight,
  with the element positioned so the text stays on top), as many `<path>` strokes per type as
  rough-notation draws, each easing out over its share of the duration, and a group that starts each
  annotation when the one before it has finished.
- **Follows the text.** It redraws where the text now is after a resize, a layout change around it, or a
  web font loading.
- **Reduced motion.** Under `prefers-reduced-motion: reduce` it is shown finished, also when the setting
  is turned on mid-draw. Nothing touches the DOM on import, so it is safe to import on a server.

| Option | Type | Default | Description |
|---|---|---|---|
| `scroll` | `boolean` | `false` | After `show()`, draw with the scroll through the window, and undraw scrolling back |
| `start` | `string` | `'top 85%'` | Where the window starts, as `trigger.start` elsewhere in the library |
| `end` | `string` | `'center center'` | Where it ends |
| `once` | `boolean` | `false` | With `scroll`: stay drawn once drawn |
| `seed` | `number` | random | The same seed draws the same wobble on every visit |
| `roughness` | `number` | `1` | How far the pen wanders: `0` rules straight lines, `2` is rougher |

No bundler? `<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/annotate.global.js"></script>`
defines `window.RoughNotation` with `annotate` and `annotationGroup`, like rough-notation's IIFE file.

**React, Vue and Svelte.** `svg-scroll-draw/annotate/react` has `<Annotate>`, `<AnnotateGroup>` and
`useAnnotate()`. The two components are also exported as `RoughNotation` and `RoughNotationGroup`, with
react-rough-notation's props and defaults (`strokeWidth` 1, `customElement`, `animationDelay`, `order`,
`getAnnotationObject`), so that import switches too:

```tsx
'use client';
import { Annotate } from 'svg-scroll-draw/annotate/react';

export function Pitch({ seen }: { seen: boolean }) {
  return (
    <p>
      Pay <Annotate type="circle" show={seen} color="#e11">once</Annotate>, keep it{' '}
      <Annotate type="underline" scroll>forever</Annotate>.
    </p>
  );
}
```

```vue
<script setup>
import { Annotate } from 'svg-scroll-draw/annotate/vue';
</script>

<template>
  <p>Keep it <Annotate type="highlight" color="#fd4" scroll>forever</Annotate>.</p>
</template>
```

```svelte
<script>
  import { annotateAction } from 'svg-scroll-draw/annotate/svelte';
</script>

<p>Pay <span use:annotateAction={{ type: 'box', show: true }}>once</span>.</p>
```

`show` is false by default, as in react-rough-notation, and true with `scroll`. Changing `type`,
`multiline`, `rtl` or a scroll option builds a new annotation; the style options update the live one.

The browser suite runs rough-notation 0.5.1 beside it on the same page with the same calls and requires
the same svg in the same place, the same number of strokes with the same attributes, marks within a few
pixels of rough-notation's, each annotation's first stroke starting and last stroke ending at the same
moments, as much drawn at every point in between, and the same group timing, live fields, redraw after
a resize, and `show` / `hide` / `remove` / `isShowing` states (its quirk included: `isShowing()` is true
again after `remove()`).

Differences, on purpose:

- The strokes are drawn by this library, a seeded pen wobble rather than rough.js, so they look alike but
  are not the same lines. Without a `seed` each annotation gets its own, as in rough-notation; with one,
  the marks are the same on every visit.
- The svg carries `aria-hidden="true"`: it is decoration.
- Reduced motion and web fonts, as above.
- The React components build a new annotation when `type`, `multiline` or `rtl` changes;
  react-rough-notation reads them once, on mount.

---

## Instance API

Every function returns the same instance object:

```ts
const inst = scrollAnimate('#el', { props: { opacity: [0, 1] } });
// Same for scrollDraw, scrollCounter, scrollVideo, scrollText, scrollParallax

inst.pause();           // pause at current frame
inst.resume();          // resume from paused state
inst.seek(0.5);         // jump to 50% and pause
inst.replay();          // reset and replay from the beginning
inst.getProgress();     // → number 0–1
inst.destroy();         // remove all listeners and clean up
```

---

## Easing

All APIs share the same easing system:

```js
// Named strings
easing: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'spring' | 'bounce' | 'elastic'

// CSS timing functions (2.26.0+); steps() is not parsed: pass a function
easing: 'cubic-bezier(.2, .8, .2, 1)'   // x1 and x2 in [0, 1]; y may overshoot
easing: 'ease'                          // the CSS keyword, cubic-bezier(.25, .1, .25, 1)

// Custom function
easing: (t: number) => number

// Factory functions for parameterized physics easings
import { createSpring, createBounce, createElastic } from 'svg-scroll-draw';

easing: createSpring({ tension: 3, friction: 1.8 })
easing: createBounce({ bounces: 4, decay: 0.4 })
easing: createElastic({ amplitude: 1.5, period: 0.3 })
```

The library's own names win: `ease-in`, `ease-out` and `ease-in-out` are its
quadratics, not the CSS keywords of the same name (write
`cubic-bezier(.42, 0, 1, 1)` and friends for those). Any other string, a typo
like `'easeOut'`, a `cubic-bezier()` with an `x` outside [0, 1] or a `steps()`,
warns in development, naming the value and the valid forms, and runs as the
API's default easing. On the native CSS path a `cubic-bezier()` string goes to
CSS as written, so both engines draw the same curve.

---

## Presets

Named option bags for `scrollDraw`:

```js
import { scrollDraw, PRESETS } from 'svg-scroll-draw';

scrollDraw('#logo', { preset: 'sketch' });    // staggered ease-in, pencil feel
scrollDraw('#hero', { preset: 'reveal' });    // fade + ease-out, once
scrollDraw('#type', { preset: 'typewriter' }); // fast linear stagger
scrollDraw('#film', { preset: 'cinematic' }); // slow ease-in-out + fade
scrollDraw('#icon', { preset: 'spring' });    // spring easing

// Inspect or extend
console.log(PRESETS.sketch);
```

---

## DevTools

Visual debug overlay — shows every active animation's trigger window, progress bar, and type. Zero production bytes.

```js
import { devtools } from 'svg-scroll-draw/devtools';

devtools.enable();    // Cmd/Ctrl+Shift+S to toggle
devtools.disable();
devtools.highlight('#my-element'); // outline for 2 seconds
```

---

## Sub-path exports

| Import | Contents |
|---|---|
| `svg-scroll-draw` | `scrollDraw`, `scrollAnimate`, `scrollCounter`, `scrollParallax`, `PRESETS`, easing factories |
| `svg-scroll-draw/react` | `ScrollDraw`, `ScrollAnimate`, `ScrollCounter`, `ScrollVideo`, `ScrollFrames`, `ScrollText`, `useScrollDrawProgress` |
| `svg-scroll-draw/vue` | `ScrollDraw`, `useScrollDraw` · **v2:** `ScrollAnimate`, `ScrollCounter`, `ScrollVideo`, `ScrollFrames`, `ScrollText`, `useScrollAnimate`, `useScrollCounter`, `useScrollVideo`, `useScrollFrames`, `useScrollText` |
| `svg-scroll-draw/svelte` | `scrollDraw` action, `createScrollDraw` · **v2:** `scrollAnimate`, `scrollCounterAction`, `scrollVideoAction`, `scrollFramesAction`, `scrollTextAction`, `createScrollAnimate`, `createScrollCounter`, `createScrollVideo`, `createScrollFrames`, `createScrollText` |
| `svg-scroll-draw/solid` | `useScrollDraw`, `createScrollDraw` · **v2:** `useScrollAnimate`, `useScrollCounter`, `useScrollVideo`, `useScrollFrames`, `useScrollText`, `createScrollAnimate`, `createScrollCounter`, `createScrollVideo`, `createScrollFrames`, `createScrollText` |
| `svg-scroll-draw/angular` | `ScrollDrawRef` · **v2:** `ScrollAnimateRef`, `ScrollCounterRef`, `ScrollVideoRef`, `ScrollFramesRef`, `ScrollTextRef` |
| `svg-scroll-draw/astro` | `initScrollDraw()` · **v2:** `initScrollAnimate()`, `initScrollCounter()`, `initScrollText()`, `initAll()` |
| `svg-scroll-draw/nuxt` | The Nuxt module (`modules: ['svg-scroll-draw/nuxt']`, auto-imports every component and composable), all Vue v1+v2 composables and components, `createScrollDrawPlugin()` |
| `svg-scroll-draw/video` | `scrollVideo` |
| `svg-scroll-draw/frames` | `scrollFrames` |
| `svg-scroll-draw/text` | `scrollText` |
| `svg-scroll-draw/group` | `scrollDrawGroup`, `scrollDrawSequence` · **v2:** `scrollAnimateGroup`, `scrollAnimateSequence`, `scrollParallaxGroup` |
| `svg-scroll-draw/timeline` | `scrollDrawTimeline` |
| `svg-scroll-draw/cinematic` | `Cinematic` |
| `svg-scroll-draw/devtools` | `devtools` (dev-only) |
| `svg-scroll-draw/subpaths` | `splitSubpaths`, `joinSubpaths` (2.30.0) |
| `svg-scroll-draw/write` | `scrollWrite`, `writePaths` (2.31.0) |
| `svg-scroll-draw/follow` | `scrollFollow` (2.32.0) |
| `svg-scroll-draw/morph` | `scrollMorph`, `interpolatePaths`, `shapeToPath` (2.32.0) |
| `svg-scroll-draw/hatch` | `hatchFill`, `hatchLines` (2.33.0) |
| `svg-scroll-draw/border` | `scrollBorder`, `borderPath` (2.35.0) |
| `svg-scroll-draw/border/react` | `ScrollBorder`, `useScrollBorder` (`"use client"`) |
| `svg-scroll-draw/border/vue` | `ScrollBorder`, `useScrollBorder` |
| `svg-scroll-draw/border/svelte` | `scrollBorderAction` |
| `svg-scroll-draw/annotate` | `annotate`, `annotationGroup` |
| `svg-scroll-draw/aos` | `AOS` (default), `init`, `refresh`, `refreshHard`, `destroy` |
| `svg-scroll-draw/scrollreveal` | `ScrollReveal` (default and named) |
| `svg-scroll-draw/vivus` | `Vivus` (default and named) |
| `svg-scroll-draw/aos/react` | `useAOS`, `AOSInit` (`"use client"`) |
| `svg-scroll-draw/scrollreveal/react` | `useScrollReveal` (`"use client"`) |
| `svg-scroll-draw/vivus/react` | `useVivus` (`"use client"`) |
| `svg-scroll-draw/annotate/react` | `Annotate`, `AnnotateGroup`, `useAnnotate`, and the same as `RoughNotation`, `RoughNotationGroup` (`"use client"`) |
| `svg-scroll-draw/annotate/vue` | `Annotate`, `useAnnotate` |
| `svg-scroll-draw/annotate/svelte` | `annotateAction` |
| `svg-scroll-draw/scrollama` | `scrollama` (default and named) |
| `svg-scroll-draw/scrollama/react` | `Scrollama`, `Step` (`"use client"`) |
| `svg-scroll-draw/scrollama/vue` | `Scrollama` (default and named), `useScrollama` |
| `svg-scroll-draw/scrollama/svelte` | `scrollamaAction` |

---

## smoothScroll — smooth scrolling on the real scroll position

`svg-scroll-draw/smooth` eases the wheel, the keys and links to a place on the page. It does the job of
[Lenis](https://github.com/darkroomengineering/lenis) or [Locomotive Scroll](https://github.com/locomotivemtl/locomotive-scroll)
in 3.0 KB, with no wrapper element and no stylesheet.

```js
import { smoothScroll } from 'svg-scroll-draw/smooth';

const scroll = smoothScroll();

scroll.scrollTo('#pricing', { offset: -80 });  // a selector, an element, px, 'top' or 'bottom'
scroll.stop();                                 // hold the page behind an open menu
scroll.start();
scroll.destroy();
```

- **It moves the real page.** Nothing is transformed, so `position: sticky`, CSS scroll timelines,
  `IntersectionObserver`, find in page, the scrollbar and every engine here keep working, with no adapter.
- **A spring, not a lerp.** `position += (target - position) * 0.1` sets off at full speed at every notch of
  the wheel and ends in a crawl of single pixels. This is a critically damped spring, solved exactly for the
  time that passed: it carries its speed from one notch into the next, settles cleanly, and draws the same
  curve at 60, 120 or 144 Hz. A slow frame does not make it leap.
- **It leaves alone what is not its own.** Touch and pinch zoom stay the browser's. A box that scrolls keeps
  its wheel until its end, `data-smooth-ignore` keeps all of it, and a page locked with `overflow: hidden`
  stays locked. A trackpad, which has momentum already, is followed closely and not smoothed twice.
- **Somebody else moving the page wins.** Drag the scrollbar mid-ease and it lets go. If the page grows on
  the way to an element, it still arrives at the element.
- **Idle costs nothing.** Animation frames run only while it is easing. The page gets one `scrollend` per
  ease. Under `prefers-reduced-motion: reduce` nothing is eased, also when that is turned on mid-scroll.

| Option | Type | Default | Description |
|---|---|---|---|
| `duration` | `number` | `800` | Milliseconds one turn of the wheel takes to come to rest |
| `wheel` | `number` | `1` | How far the wheel moves the page, as a multiple of the browser's distance |
| `keys` | `boolean` | `true` | Ease the arrows, Page Up and Down, Space, Home and End |
| `anchors` | `boolean \| number` | `true` | Ease clicks on `#id` links; a number is an offset in px. The address, history and `:target` change as ever, and `scroll-margin` counts |
| `container` | `string \| Element` | the page | A scrolling box instead of the page |
| `onScroll` | `(state) => void` | — | `{ scroll, limit, progress, velocity, moving }` at every change, whoever moved it |
| `autoRaf` | `boolean` | `true` | `false` to drive it with `raf(time)` from a loop of your own |

`scrollTo(target, { offset, duration, immediate, onComplete })`, `scrollBy(px)` and `getState()` are on the
instance too. In React, start it once in an effect and return its `destroy`:

```tsx
useEffect(() => smoothScroll().destroy, []);
```

It scrolls vertically and has no endless loop; do not combine it with `scroll-snap-type: y mandatory`, which
pulls against every step.

---

## scrollama drop-in — scrollytelling steps that draw SVG

On [scrollama](https://github.com/russellgoldenberg/scrollama)? Its last release is 3.2.0, from June
2022. `svg-scroll-draw/scrollama` runs the same API, so the move is an import change, or
`npx svg-scroll-draw migrate`:

```diff
- import scrollama from 'scrollama';
+ import scrollama from 'svg-scroll-draw/scrollama';

  scrollama()
    .setup({ step: '.step', offset: 0.5, progress: true })
    .onStepEnter(({ element, index, direction }) => {})
    .onStepExit(({ element, index, direction }) => {})
    .onStepProgress(({ element, index, progress }) => {});
```

**Drawing by steps** is what it adds. A step's `data-draw` names SVG shapes it draws across its own
progress, from the moment its top reaches the line to the moment its bottom does, and undraws scrolling
back. The `draw` option names shapes the steps draw together, each step its equal share, so a route can
be drawn stop by stop. A `<g>` or an `<svg>` draws every shape in it.

```html
<svg viewBox="0 0 400 300"><path id="axes" d="…"/><path id="line-a" d="…"/><path id="route" d="…"/></svg>

<div class="step" data-draw="#axes">…</div>
<div class="step" data-draw="#line-a" data-offset="0.3">…</div>

<script type="module">
  import scrollama from 'svg-scroll-draw/scrollama';
  scrollama().setup({ step: '.step', draw: '#route' });
</script>
```

The drawing follows the scroll, not the callbacks: a jump straight past three steps leaves their shapes
drawn, though no callback fires for them. With `once` what is drawn stays drawn. Under
`prefers-reduced-motion: reduce` every shape shows drawn, also when it is turned on mid-visit, and the
callbacks fire as ever. Shapes are painted at setup, so none flashes in whole first.

- **The API.** `scrollama()` returns scrollama 3.2.0's instance: `setup(options)`, `onStepEnter`,
  `onStepExit`, `onStepProgress`, `resize()`, `enable()`, `disable()`, `destroy()`, and `offset()` (the
  getter and setter scrollama's code has), also as `offsetTrigger()` (the name its README and types
  give it, which its build does not define). Options and defaults are scrollama's: `step` (required),
  `offset` 0.5 (or `'200px'`), `progress` false, `threshold` 4, `once` false, `debug` false, `parent`,
  `container` and `root` (`document` too, as its iframe example passes). A step's `data-offset` overrides
  the offset, and every step gets `data-scrollama-index`. Callbacks receive `{ element, index, direction }`,
  and `progress` too for onStepProgress. Its TypeScript names are exported, and under `scrollama.` as in
  its typings.
- **The same callbacks.** A step is entered while it holds the line, both edges included, and its
  progress runs from 0 at its top to 1 at its bottom. Progress is reported when it crosses a
  `threshold`-pixel mark, with a 1 (or 0) just before an exit; coming back into a step reports none until
  the line crosses a mark, as scrollama's progress observer does. A jump straight past steps fires
  nothing for them. The direction is the last scroll's.
- **How.** scrollama asks IntersectionObservers; this reads where the steps are on each frame of the
  library's frame gate, which runs frames only while the page scrolls or its layout changes, and applies
  the same rules. Content growing above the story is followed at once, and a step changing size does not
  repeat its enter.

No bundler? `<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/scrollama.global.js"></script>`
defines `window.scrollama`, like scrollama's own build.

**React, Vue and Svelte.** `svg-scroll-draw/scrollama/react` has react-scrollama 2.4's `<Scrollama>` and
`<Step>` with its props: `offset` (0.3 by default, as react-scrollama has it), `threshold`, `debug`,
`onStepEnter`, `onStepExit` and `onStepProgress` (progress is tracked while it is set), and each step's
`data`, which the callbacks receive with `element`, `index` and `direction`. `once`, `draw`, `container`
and `root` work too. There is no IntersectionObserver `entry` in the payload. The built file starts with
"use client".

```jsx
import { Scrollama, Step } from 'svg-scroll-draw/scrollama/react';

<Scrollama offset={0.5} onStepEnter={({ data }) => setStep(data)}>
  {items.map((item, i) => (
    <Step data={i} key={i}>
      <div data-draw={`#line-${i}`}>{item}</div>
    </Step>
  ))}
</Scrollama>
```

`svg-scroll-draw/scrollama/vue` has vue-scrollama 3's `<Scrollama>`, a `div.scrollama__steps` whose
direct children (or the elements matching `stepSelector`) are the steps, with `step-enter`, `step-exit`
and `step-progress` events (progress is on when something listens to it); steps added or removed are
picked up. And `useScrollama({ container, ... })`, which returns `{ resize, destroy, rebuild, isReady }`.

```vue
<script setup>
import Scrollama from 'svg-scroll-draw/scrollama/vue';
</script>

<template>
  <Scrollama :offset="0.5" @step-enter="({ index }) => (step = index)">
    <div class="step" data-draw="#line-a">…</div>
    <div class="step">…</div>
  </Scrollama>
</template>
```

Svelte: `use:scrollamaAction` from `svg-scroll-draw/scrollama/svelte` on the steps' parent. Its children
are the steps (or the elements in it matching `step`); the callbacks go in the options, and the node
also dispatches `stepenter`, `stepexit` and `stepprogress` events.

```svelte
<script>
  import { scrollamaAction } from 'svg-scroll-draw/scrollama/svelte';
  let step = 0;
</script>

<div use:scrollamaAction={{ offset: 0.5, onStepEnter: ({ index }) => (step = index) }}>
  <section>…</section>
  <section>…</section>
</div>
```

The browser suite runs scrollama 3.2.0 beside it on the same six steps in the same page, set up with
the same options, so both see the same frames, and requires the same callbacks through slow scrolls
down and up, jumps over one step and over several, smooth scrolls, a page already scrolled at setup, a
line exactly on a step's edge and on the edge two steps share, `data-offset`, `once`, `threshold`,
offset 1, `offset()` changed live, a step growing under a still page, a scrolling box and the
script-tag build, in Chromium and WebKit.

Differences, on purpose:

- **Order within a frame.** scrollama reports in the order the browser delivers its observers. WebKit
  delivers them in the order they were made: every enter and exit in step order, then every progress.
  Chromium delivers them from a hash set, in an order that changes from one page load to the next, so
  there scrollama's order within a frame varies, and a step's progress observer heard before its own
  step observer adds a report to an exit or drops one from an enter. Ours always keeps WebKit's order:
  the logs match line for line in WebKit, and frame by frame in Chromium.
- **`resize()` and `enable()`** do not repeat an enter for the step you are in, or an exit for steps you
  have left: scrollama makes its observers again, which reports them again. Window resizes are followed
  without `resize()`.
- **In a scrolling box** (`container`) the whole step counts and the direction is the last scroll's.
  scrollama's observers count only the part of a step inside the box, so a step taller than its line is
  low leaves early and its progress stops short of 1, and it reads the box's scroll only when a step
  changes.
- A step moved by CSS alone (a transform, a new `top`), with no scroll and no size change anywhere, is
  noticed at the next scroll; scrollama's observers notice it at the next frame.
- `debug` marks each offset line with a dashed rule and its value, rather than scrollama's box per step.

---
## Bundle sizes

<!-- size-table:start -->
| Entry | Gzipped |
|---|---|
| `svg-scroll-draw` (main, every core API) | 11.9 KB |
| `svg-scroll-draw/react` (includes the engine) | 15.4 KB |
| `svg-scroll-draw` + `svg-scroll-draw/react` (together; the engine ships once) | 17.0 KB |
| `svg-scroll-draw/reveal` | 6.1 KB |
| `svg-scroll-draw/text` | 3.9 KB |
| `svg-scroll-draw/video` | 3.3 KB |
| `svg-scroll-draw/frames` | 4.5 KB |
| `svg-scroll-draw/scrollreveal` | 4.7 KB |
| `svg-scroll-draw/vivus` | 4.2 KB |
| `svg-scroll-draw/aos` (styles included) | 3.2 KB |
| `svg-scroll-draw/snap` | 2.5 KB |
| `svg-scroll-draw/devtools` | 1.8 KB (dev only) |
| `svg-scroll-draw/pin` | 1.6 KB |
<!-- size-table:end -->

Measured with `npm run size`: each entry plus the shared chunks it imports, minified, gzip level 9. Entries share their code through those chunks, so importing several costs less than the sum. For comparison, GSAP 3.15.0 core + ScrollTrigger is 45.3 KB gzipped, and 47.5 KB with DrawSVG. GSAP does far more than scroll animation; for the scroll effects this library covers, that is the size difference.

---

## CDN / Web Component

```html
<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/svg-scroll-draw.global.js"></script>

<scroll-draw easing="ease-out" speed="1.2">
  <svg>...</svg>
</scroll-draw>

<script>
  SvgScrollDraw.scrollDraw('#container', { easing: 'ease-out' });
  SvgScrollDraw.scrollAnimate('#hero', {
    props: { opacity: [0, 1] }, easing: 'ease-out', once: true,
  });
</script>
```

---

## CLI

```bash
npx svg-scroll-draw init
```

Scaffolds a ready-to-use starter file for React, Vue, Svelte, Solid, or Vanilla JS.

### Switching from AOS, ScrollReveal, vivus, rough-notation or scrollama

```bash
npx svg-scroll-draw migrate --dry-run   # see what would change
npx svg-scroll-draw migrate             # apply it
```

Points every `import` / `require` of `aos`, `scrollreveal`, `vivus`, `rough-notation`,
`react-rough-notation`, `scrollama`, `react-scrollama` and `vue-scrollama` at the matching drop-in, swaps CDN
`<script>` tags for the script-tag builds (dropping any stale `integrity` hash), removes AOS's `aos.css`
imports, `<link>`s and `@import`s, and swaps the dependency in `package.json`. It rewrites module names,
URLs and dependency entries only — never the code that uses them — skips `node_modules` and build output,
and will not write over uncommitted git changes unless you pass `--force`.

---

## Browser support

Chrome 80+, Safari 14+, Firefox 75+, Edge 80+

Native CSS `animation-timeline: view()` fast path: Chrome and Edge 115+, Safari 26+, Firefox 159+ (on by default since October 2026). Older browsers fall back to the JS engine automatically.

---

## From the same maker

- [Human Ink](https://human-ink-ui.vercel.app): hand-drawn circles, arrows and notes that draw on scroll, plus a skill for coding agents ([GitHub](https://github.com/DhruvilChauahan0210/human-ink)).
- [scrollfx](https://github.com/DhruvilChauahan0210/scrollfx): sections for React and Tailwind, built on this library.

---

## License

MIT
