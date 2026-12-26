# svg-scroll-draw

[![npm](https://img.shields.io/npm/v/svg-scroll-draw)](https://www.npmjs.com/package/svg-scroll-draw)
[![downloads](https://img.shields.io/npm/dw/svg-scroll-draw)](https://www.npmjs.com/package/svg-scroll-draw)
[![bundle size](https://img.shields.io/bundlephobia/minzip/svg-scroll-draw)](https://bundlephobia.com/package/svg-scroll-draw)
[![license](https://img.shields.io/npm/l/svg-scroll-draw)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/DhruvilChauahan0210/ink-scroll?style=flat)](https://github.com/DhruvilChauahan0210/ink-scroll/stargazers)

<a href="https://svg-scroll-draw.vercel.app"><img src=".github/media/hero-line-drawing.gif" width="720" alt="The svg-scroll-draw homepage: a fountain pen's parts draw themselves in line by line, then assemble into one pen as the page scrolls"></a>

**SVG line drawing on scroll, done right**, plus reveal, pin, snap, parallax, counters, video, image-sequence and text effects. **11.9 KB gzipped** for every API, zero dependencies, MIT.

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

Each drop-in is tested side by side against the original in real browsers (AOS 2.3.4, which has had no release since; ScrollReveal 4.0.9, which is GPL-3.0 where this is MIT; vivus 0.4.6; rough-notation 0.5.1; scrollama 3.2.0). `npx svg-scroll-draw migrate` makes the change across a project. [Details below](#aos-drop-in--switch-from-aos-in-one-line).

<table>
<tr>
<td width="50%"><a href="https://svg-scroll-draw.vercel.app/showcase/groundtrack"><img src=".github/media/groundtrack-scroll-frames.gif" width="100%" alt="Groundtrack demo site: a NASA model of the Landsat 8 satellite turns as the page scrolls"></a><br><b><a href="https://svg-scroll-draw.vercel.app/showcase/groundtrack">scrollFrames</a></b>: a satellite turns with the scroll, one image per frame · <a href="https://svg-scroll-draw.vercel.app/examples/scroll-frames">code</a></td>
<td width="50%"><a href="https://svg-scroll-draw.vercel.app/showcase/lumen"><img src=".github/media/lumen-scroll-pin.gif" width="100%" alt="Lumen demo site: a line-drawn camera stays pinned while a tour steps through its sensor, lens, stabiliser and battery"></a><br><b><a href="https://svg-scroll-draw.vercel.app/showcase/lumen">scrollPin</a></b>: the camera holds still while the tour walks its parts · <a href="https://svg-scroll-draw.vercel.app/examples/scroll-pin">code</a></td>
</tr>
<tr>
<td width="50%"><a href="https://svg-scroll-draw.vercel.app/showcase/ateliernord"><img src=".github/media/atelier-nord-scroll-text.gif" width="100%" alt="Atelier Nord demo site: the statement 'We design rooms people stay in' rises word by word as it scrolls in"></a><br><b><a href="https://svg-scroll-draw.vercel.app/showcase/ateliernord">scrollText</a></b>: a statement rises word by word · <a href="https://svg-scroll-draw.vercel.app/examples/scroll-text">code</a></td>
<td width="50%"><a href="https://svg-scroll-draw.vercel.app/svg-line-drawing-generator"><img src=".github/media/line-drawing-generator.gif" width="100%" alt="The SVG line drawing generator: a house drawing replays, then redraws hand-drawn and longest line first as the settings change"></a><br><b><a href="https://svg-scroll-draw.vercel.app/svg-line-drawing-generator">Line drawing generator</a></b>: paste an SVG, get a file that draws itself with CSS · <a href="https://svg-scroll-draw.vercel.app/tools">all tools</a></td>
</tr>
</table>

**[Live Demo](https://svg-scroll-draw.vercel.app)** · **[24 Examples](https://svg-scroll-draw.vercel.app/examples)** · **[Blocks](https://svg-scroll-draw.vercel.app/blocks)** · **[Docs](https://svg-scroll-draw.vercel.app/docs)** · **[⚡ Playground](https://svg-scroll-draw.vercel.app/playground)** · **[Free tools](https://svg-scroll-draw.vercel.app/tools)** · [npm](https://www.npmjs.com/package/svg-scroll-draw)

**Guides by framework:** [React](https://svg-scroll-draw.vercel.app/react-scroll-animation) · [Next.js](https://svg-scroll-draw.vercel.app/nextjs-scroll-animation) · [Vue](https://svg-scroll-draw.vercel.app/vue-scroll-animation) · [Nuxt](https://svg-scroll-draw.vercel.app/nuxt-scroll-animation) · [Svelte](https://svg-scroll-draw.vercel.app/svelte-scroll-animation) · [Solid](https://svg-scroll-draw.vercel.app/solid-scroll-animation) · [Angular](https://svg-scroll-draw.vercel.app/angular-scroll-animation) · [Astro](https://svg-scroll-draw.vercel.app/astro-scroll-animation)

**Compared with:** [GSAP](https://svg-scroll-draw.vercel.app/vs-gsap) · [Framer Motion](https://svg-scroll-draw.vercel.app/vs-framer-motion) · [Motion](https://svg-scroll-draw.vercel.app/vs-motion) · [AOS](https://svg-scroll-draw.vercel.app/vs-aos) · [Locomotive Scroll](https://svg-scroll-draw.vercel.app/vs-locomotive-scroll) · [ScrollMagic](https://svg-scroll-draw.vercel.app/vs-scrollmagic) · [Vivus](https://svg-scroll-draw.vercel.app/vs-vivus) · [rough-notation](https://svg-scroll-draw.vercel.app/vs-rough-notation) · [scrollama](https://svg-scroll-draw.vercel.app/vs-scrollama)

If this saves you time, a ⭐ [on GitHub](https://github.com/DhruvilChauahan0210/ink-scroll) helps others find it.

---

## Features at a glance

- **Line drawing that measures correctly** — lengths come from the browser's `getTotalLength()`, a declared `pathLength`, or the shape's own geometry for `rect` and `circle`; `stagger` offsets each path within the scroll range and `morphTo` changes a path's shape as it draws
- **Native CSS fast path** — where the browser supports scroll-driven animations the draw runs on a CSS `view-timeline` with zero per-frame JavaScript, and falls back to the JS engine automatically everywhere else. Both engines are [verified to produce the same output](#native-css-rendering) by a cross-browser test suite rather than assumed to.
- **AOS drop-in** — `import AOS from 'svg-scroll-draw/aos'` runs your existing `data-aos` markup with no `aos.css`; tested side by side against AOS 2.3.4. [Details](#aos-drop-in--switch-from-aos-in-one-line)
- **ScrollReveal drop-in** — `import ScrollReveal from 'svg-scroll-draw/scrollreveal'`: the same API under MIT instead of GPL-3.0, inline styles matched byte for byte against ScrollReveal 4.0.9. [Details](#scrollreveal-drop-in--mit-instead-of-gpl)
- **vivus drop-in** — `import Vivus from 'svg-scroll-draw/vivus'` keeps your `new Vivus()` code; SVG output matched exactly against vivus 0.4.6. [Details](#vivus-drop-in--keep-your-new-vivus-code)
- **rough-notation drop-in** — `import { annotate } from 'svg-scroll-draw/annotate'` keeps your `annotate(el, { type: 'circle' }).show()` code; add `scroll: true` and the underline, box, circle or highlight draws as the text scrolls into view. Tested beside rough-notation 0.5.1. [Details](#rough-notation-drop-in--hand-drawn-annotations-that-draw-on-scroll)
- **scrollama drop-in** — `import scrollama from 'svg-scroll-draw/scrollama'` keeps your `setup()` and `onStepEnter()` code, tested beside scrollama 3.2.0 for the same callbacks in the same order; a step's `data-draw` draws SVG as it scrolls past. [Details](#scrollama-drop-in--scrollytelling-steps-that-draw-svg)
- **11.9 KB gzipped** for the whole main entry — and you rarely need all of it. Every API is a separate entry point: `scrollReveal` is 6.1 KB, `scrollPin` 1.6 KB, `scrollSnap` 2.5 KB. [Full size table below](#bundle-sizes), measured by `npm run size` and enforced in CI.
- **Zero dependencies** — no GSAP, no ScrollTrigger, no heavyweight runtime
- **Handwriting** — `scrollWrite('#signature')` writes a line of text stroke by stroke in a single-stroke font as the page scrolls, the pen at one speed. [Details](#scrollwrite--handwriting-on-scroll)
- **Motion along a path** — `scrollFollow('#plane', '#route', { rotate: true })` moves any element, HTML or SVG, along an SVG path as the page scrolls, turned to its direction, optionally drawing the path behind it. [Details](#scrollfollow--an-element-along-a-path)
- **Morph any shape into any other** — `scrollMorph('#icon', { to: '#star' })`: a circle into a star into a letter with a hole, whatever commands each is drawn with, corners kept at both ends. [Details](#scrollmorph--any-shape-into-any-other)
- **Plotter fills** — `hatchFill('#heart', { mode: 'cross' })` fills any closed shape with hatching, cross-hatching or contour rings and draws them stroke by stroke as the page scrolls; holes stay empty and a seed makes it repeatable. [Details](#hatchfill--plotter-hatching-on-scroll)
- **Smooth scrolling of its own** — `smoothScroll()` eases the wheel, keys and `#links` as Lenis or Locomotive Scroll do, on the real scroll position, with a spring instead of a lerp; 3.0 KB
- **Borders that trace themselves** — `scrollBorder('.card')` draws a line round any element's border, following its real `border-radius`, as it scrolls into view, on hover, or as a beam of light running round it; one line on a card or a button, nothing wrapped. [Details](#scrollborder--a-border-traced-round-any-element)
- **Reduced motion, followed live** — under `prefers-reduced-motion: reduce` every effect shows its finished state instead of animating, and a reader who turns the setting on while the page is open sees everything still moving finish at once. Scrubbing that moves only with the reader's own scroll (the horizontal strip, a timeline's scroll pass) keeps working, because holding it would hide content
- **Full playback API** — `pause`, `resume`, `seek`, `replay`, `getProgress`, `destroy`
- **Presets** — `{ preset: 'reveal' }` for instant one-liner setup; five named presets: `sketch`, `reveal`, `typewriter`, `cinematic`, `spring`
- **CLI** — `npx svg-scroll-draw init` generates a starter file for your framework; `npx svg-scroll-draw migrate` switches a project from AOS, ScrollReveal, vivus, rough-notation or scrollama to the drop-ins in one command
- **30+ options** — easing, stagger, fade, stroke color/width lerp, fill opacity, clip reveal, morphTo, velocityScale, waypoints, callbacks, repeat, autoReverse, and more
- **Group / Sequence / Timeline APIs** — animate multiple containers simultaneously, one-after-another, or on independent scroll windows with `loop` for auto-looping after scroll completion
- **CSS custom property** — `--scroll-draw-progress` is set on every frame so you can drive any CSS animation without a callback
- **1351 tests across 56 suites** — engine, options, native fast path, group, timeline, framework wrappers, cinematic, and each v2 API
- **446 browser tests on top of those**, run against Chromium, Firefox and WebKit in CI. The unit suite runs in jsdom, where `getTotalLength` is stubbed and `IntersectionObserver` is faked — it can check the engine's arithmetic but nothing about real browser behaviour. Both counts are derived from the suites themselves and enforced in CI, so neither can quietly drift out of date

---

## Table of contents

- [Install](#install)
- [Why this exists](#why-this-exists)
- [Quick start](#quick-start)
- [Native CSS rendering](#native-css-rendering)
- [Options](#options)
- [Instance methods](#instance-methods)
- [CSS custom property](#css-custom-property)
- [createSpring](#createspring)
- [Group & Sequence APIs](#group--sequence-apis)
- [Timeline API](#scrolldrawtimeline)
- [scrollWrite — handwriting](#scrollwrite--handwriting-on-scroll)
- [scrollFollow — motion along a path](#scrollfollow--an-element-along-a-path)
- [scrollMorph — any shape into any other](#scrollmorph--any-shape-into-any-other)
- [hatchFill — plotter hatching](#hatchfill--plotter-hatching-on-scroll)
- [scrollBorder — borders traced round any element](#scrollborder--a-border-traced-round-any-element)
- [rough-notation drop-in — annotations](#rough-notation-drop-in--hand-drawn-annotations-that-draw-on-scroll)
- [smoothScroll — smooth scrolling on the real scroll position](#smoothscroll--smooth-scrolling-on-the-real-scroll-position)
- [scrollama drop-in — scrollytelling](#scrollama-drop-in--scrollytelling-steps-that-draw-svg)
- [useScrollDrawProgress](#usescrolldrawprogress-react)
- [Bundle sizes](#bundle-sizes)
- [Browser support](#browser-support)

---

## Install

```bash
npm i svg-scroll-draw
# pnpm add svg-scroll-draw
# yarn add svg-scroll-draw
# bun add svg-scroll-draw
```

Or scaffold a starter file for your framework:

```bash
npx svg-scroll-draw init
```

Asks for your framework (React/Vue/Svelte/Solid/Vanilla), preset, easing, and SVG selector — writes a ready-to-use component file.

Moving from AOS, ScrollReveal, vivus, rough-notation or scrollama? One command switches imports, script tags and `package.json`
to the [drop-ins](#aos-drop-in--switch-from-aos-in-one-line):

```bash
npx svg-scroll-draw migrate --dry-run   # preview, then run without --dry-run
```

**Try it in your browser, no install** (StackBlitz): [Vanilla JS](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vanilla) · [React](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/react) · [Vue](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vue) · [Nuxt](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/nuxt) · [SvelteKit](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/sveltekit) · [Solid](https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/solid)

**Animated icons:** [svg-scroll-draw-icons](https://www.npmjs.com/package/svg-scroll-draw-icons) is all 2,199 Lucide icons drawing themselves as they come into view, on hover or click, plus 105 morph pairs (menu ↔ x, play ↔ pause, sun ↔ moon, copy ↔ check, a spinner into a check; [every pair](https://svg-scroll-draw.vercel.app/morphing-icons)), built on this library. It has the names and props of lucide-react, lucide-solid and @lucide/angular, so switching is a search-and-replace, for React, Vue, Svelte, Solid, Angular, or one `<script>` tag with no build step. [Browse the icons](https://svg-scroll-draw.vercel.app/icons).

**Ready-made sections:** [scrollfx](https://github.com/DhruvilChauahan0210/scrollfx) is a folio of generative sections for React and Tailwind built on this library: pen-plotter drawings (a flow field, a contour map, a hatched chart, a globe) that ink themselves in as the reader scrolls, installed with the shadcn CLI.

**Want something explained?** The [explain-by-scrolling skill](skills/explain-by-scrolling/SKILL.md) lets a coding agent turn "explain how X works" into a page that explains it as you scroll.

**Using an AI coding agent?** Give it the [svg-scroll-draw skill](skills/svg-scroll-draw/SKILL.md) or point it at [llms.txt](https://svg-scroll-draw.vercel.app/llms.txt).

---

## Why this exists

The `stroke-dashoffset` trick for drawing SVG paths on scroll is well-known. The existing
options are all decent — they just make different trade-offs:

| Tool | Gzipped | Trade-off |
|---|---|---|
| **GSAP + ScrollTrigger + DrawSVG** | 47.5 KB | Free since 2025 and far broader than us, but three packages to register for one effect |
| **Framer Motion** | 34.3 KB (cjs) | React-only; excellent for component animation, not scroll-specific |
| **AOS** | 6.7 KB | Smaller than us. Reveal-on-scroll only, config lives in HTML attributes |
| **ScrollReveal** | 5.6 KB | Smaller than us. Reveal only, and GPL-3.0 rather than MIT |
| **scroll-svg** | 1.7 KB | Smaller than us. Draws paths well; no reveal, pin, snap, text or video |

Sizes measured 2026-08-14 at gzip level 9 — see `CLAIMS-AUDIT.md` for the commands.

`svg-scroll-draw` is 11.9 KB for every API at once, and each API is a separate entry point
(`scrollReveal` alone is 6.1 KB). If you need one effect, the small libraries above are a
fair choice. If you need several, one dependency beats four.

Moving from GSAP ScrollTrigger? The [step-by-step guide](https://svg-scroll-draw.vercel.app/guides/gsap-scrolltrigger-react)
maps each option to its equivalent here, and lists what has none.

---

## Quick start

### Vanilla JS

```js
import { scrollDraw } from 'svg-scroll-draw';

const instance = scrollDraw('#my-svg-container', {
  easing: 'ease-out',
  speed: 1.2,
  fade: true,
  once: true,
});
```

That is all it needs: the drawing follows the scroll. To control it later, from a button or when
your component unmounts, call one of these on `instance`:

```js
instance.pause();
instance.resume();
instance.seek(0.5);   // jump to 50%
instance.replay();
instance.destroy();   // stop it and clean up
```

### React / Next.js

```tsx
import { ScrollDraw } from 'svg-scroll-draw/react';

export default function Hero() {
  return (
    <ScrollDraw speed={1.2} easing="ease-out" fade once>
      <svg viewBox="0 0 500 200">
        <path d="M10 80 C 40 10, 60 10, 95 80" stroke="black" fill="none" />
      </svg>
    </ScrollDraw>
  );
}
```

In the Next.js App Router this works as it is in a Server Component: `svg-scroll-draw/react`
is marked `"use client"` (from 2.16.1). Options that are functions, such as `onProgress`, go
in a `'use client'` component of your own. A complete App Router project is in the
[Next.js guide](https://svg-scroll-draw.vercel.app/nextjs-scroll-animation).

**No flash on load (2.28.0).** Until the script runs, an SVG in server HTML is drawn in full, so
a drawing on screen at load shows finished, then jumps back to empty. Import the stylesheet once
and it stays hidden until the engine has set its starting state:

```tsx
import 'svg-scroll-draw/no-flash.css'; // e.g. in your root layout
```

`<ScrollDraw>` (React and Vue) marks its element `data-scroll-draw-pending`; the engine removes
it in the same task that sets the state. With `scrollDraw()`, the Svelte action or plain HTML,
put the attribute on the container yourself. Visitors without JavaScript still see the drawing
whole: the rule only applies with scripting on.

Props are live: change `speed`, `easing` or a `trigger` and the component rebuilds its
animation (from 2.17.0). A re-render with equal props — an inline `trigger={{ … }}`, a new
`onProgress` arrow — keeps the running one.

Need the progress value itself (to drive a label, a counter, your own styles)? Use
[`useScrollDrawProgress`](#usescrolldrawprogress-react) — the React entry has no
`useScrollDraw` hook; that name exists in the Vue and Solid entries.

The entry has a component for the other APIs too: `<ScrollAnimate>`, `<ScrollCounter>`,
`<ScrollVideo>`, `<ScrollText>`, and `<ScrollFrames>`, which scrubs an image sequence on a
`<canvas role="img">` (the product-page film):

```tsx
<ScrollFrames
  frames={(i) => `/film/${String(i + 1).padStart(4, '0')}.jpg`}
  count={120}
  triggerElement={trackRef}
  trigger={{ start: 'top top', end: 'bottom bottom' }}
  aria-label="The headphones turning"
/>
```

Every scrollFrames option is a prop. An inline `frames` function is compared by the URLs it
gives, so a re-render keeps the film and its loaded images; new URLs start a new one.
[All of it in the package README](./packages/svg-scroll-draw/README.md#scrollframes--image-sequence-scrubbing-on-a-canvas).

### Vue 3

```vue
<script setup>
import { ScrollDraw } from 'svg-scroll-draw/vue';
</script>

<template>
  <ScrollDraw easing="ease-out" :speed="1.2" fade once>
    <svg>…</svg>
  </ScrollDraw>
</template>
```

Or use the composable:

```ts
import { useScrollDraw } from 'svg-scroll-draw/vue';

const containerRef = useScrollDraw({ easing: 'ease-out', speed: 1.2 });
```

Component props are live, and so are composable options passed as a getter or a ref —
`useScrollDraw(() => ({ speed: speed.value }))` rebuilds the draw when `speed` changes. A
plain object is read once. Equal options never rebuild.

`<ScrollFrames>` and `useScrollFrames` are here as well, with the same props as React's;
`trigger-element` also takes a selector (`trigger-element="#track"`), found when the film
starts.

### Svelte

```svelte
<script>
  import { scrollDraw } from 'svg-scroll-draw/svelte';
</script>

<div use:scrollDraw={{ easing: 'ease-out', fade: true, once: true }}>
  <svg>…</svg>
</div>
```

Or use `createScrollDraw` for instance access:

```svelte
<script>
  import { createScrollDraw } from 'svg-scroll-draw/svelte';
  const { action, getInstance } = createScrollDraw({ easing: 'spring', once: true });
</script>

<div use:action><svg>…</svg></div>
<button on:click={() => getInstance()?.replay()}>Replay</button>
```

Changing the parameters of `use:scrollDraw` rebuilds the draw; a new object with equal
values (Svelte passes one whenever anything in the expression changes) does not.

`scrollFramesAction` (2.26.0+) scrubs an image sequence on a canvas you write, with the
same rule: an inline `frames` function is read by the URLs it gives, so the film and its
loaded images survive a re-run; new URLs start a new one.

```svelte
<canvas role="img" aria-label="The headphones turning"
  use:scrollFramesAction={{ frames: (i) => `/film/${i + 1}.jpg`, count: 120,
    triggerElement: '#track', trigger: { start: 'top top', end: 'bottom bottom' } }} />
```

`createScrollFrames` gives `{ action, getInstance }`. [More in the package README](./packages/svg-scroll-draw/README.md#svelte-solid-and-angular-2260).

### Solid.js

```tsx
import { useScrollDraw } from 'svg-scroll-draw/solid';

function Hero() {
  const ref = useScrollDraw({ easing: 'ease-out', fade: true, once: true });
  return <div ref={ref}><svg>…</svg></div>;
}
```

Or use `createScrollDraw` for instance access:

```tsx
import { createScrollDraw } from 'svg-scroll-draw/solid';

function HeroWithReplay() {
  const { ref, getInstance } = createScrollDraw({ easing: 'spring', once: true });
  return (
    <>
      <div ref={ref}><svg>…</svg></div>
      <button onClick={() => getInstance()?.replay()}>Replay</button>
    </>
  );
}
```

Pass an accessor, or a component's props, to keep options live:
`useScrollDraw(() => ({ speed: speed() }))` rebuilds the draw when the signal changes. A
plain object is read once.

`useScrollFrames` and `createScrollFrames` (2.26.0+) do the same for an image sequence
on a canvas: `<canvas ref={useScrollFrames(() => ({ frames, count: count() }))} role="img"
aria-label="…" />`. A signal the `frames` function reads is tracked, so a new URL pattern
starts a new film. [More in the package README](./packages/svg-scroll-draw/README.md#svelte-solid-and-angular-2260).

### Angular

```ts
import { ScrollDrawRef } from 'svg-scroll-draw/angular';

export class HeroComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('container') containerRef!: ElementRef<HTMLElement>;
  @Input() speed = 1;
  private draw = new ScrollDrawRef();

  ngAfterViewInit() {
    this.draw.init(this.containerRef.nativeElement, this.options());
  }
  // Rebuilds only when an option really changed (from 2.17.0).
  ngOnChanges() { this.draw.update(this.options()); }
  ngOnDestroy() { this.draw.destroy(); }

  private options() { return { easing: 'ease-out', speed: this.speed, once: true }; }
}
```

`ScrollFramesRef` (2.26.0+) has the same `init` / `update` / `destroy` for an image
sequence on a `<canvas #film role="img" aria-label="…">` in your template; `update()` starts
a new film only when the URLs or another option changed. [More in the package README](./packages/svg-scroll-draw/README.md#svelte-solid-and-angular-2260).

### Nuxt

Add the module (2.27.0+), and every component and composable is auto-imported:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['svg-scroll-draw/nuxt'],
  // optional: svgScrollDraw: { prefix: 'Ink', components: true, composables: true },
});
```

```vue
<template>
  <ScrollDraw :once="false"><svg>…</svg></ScrollDraw>
  <ScrollCounter :to="1250" />
</template>
```

Nuxt 3 and 4, no extra dependency. Without the module, import from `svg-scroll-draw/nuxt`
as from `svg-scroll-draw/vue`, or register them all with `createScrollDrawPlugin()`.

### Astro

```astro
<div
  data-scroll-draw
  data-scroll-draw-options='{"easing":"ease-out","fade":true,"once":true}'
>
  <svg>…</svg>
</div>

<script>
  import { initScrollDraw } from 'svg-scroll-draw/astro';
  initScrollDraw(); // finds all [data-scroll-draw] on the page
</script>
```

### CDN / Web Component

```html
<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/svg-scroll-draw.global.js"></script>

<scroll-draw easing="ease-out" speed="1.2" fade once>
  <svg>…</svg>
</scroll-draw>
```

While you are building, load the **development build** instead:

```html
<script src="https://unpkg.com/svg-scroll-draw/dist/cdn/svg-scroll-draw.dev.global.js"></script>
```

Same API, unminified, and it actually reports mistakes — a path with no stroke, a
selector that matches nothing, a trigger window with zero length (an element that
looks configured and will never move). The production build above has those
warnings removed at build time, and until 2.10.0 there was no other build, so a
`<script src>` user could not see them at all: the warnings were gated on
`process.env.NODE_ENV`, and `process` does not exist in a browser.

---

## Native CSS rendering

Where the browser supports [scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline),
the simple draw case runs as a native CSS `view-timeline` animation — **zero
per-frame JavaScript, no scroll or resize listeners: the browser drives it from
the scroll position.** (Stroke drawing still repaints on the main thread, since
browsers don't composite `stroke-dashoffset`; what goes away is the script.)

Support as measured by the e2e suite (`npm run test:e2e`), which asks the browser
directly rather than relying on a version table:

| Engine | Native fast path |
|---|---|
| Chromium / Chrome / Edge 115+ | ✅ |
| Safari / WebKit 26+ | ✅ |
| Firefox 159+ | ✅ on by default since 27 Oct 2026. Measured on Gecko: the e2e suite runs Playwright's Firefox 159 with no prefs, and both parity suites fail if it does not take the fast path |

The timeline is a **named `view-timeline` declared on the container**, which the
path animations then reference. That detail matters: putting
`animation-timeline: view()` directly on the paths makes each path its own
timeline subject, and since a path's bounding box is rarely its container's box,
the native and JS engines then disagree — up to 0.06 of the draw in Chromium and
0.11 in WebKit. `e2e/parity.spec.ts` runs both engines side by side at a dozen
scroll offsets in all three browsers and asserts they agree.

```js
// Native path is used automatically — nothing extra to configure
scrollDraw('#logo', { easing: 'ease-out', fade: true });

// Force the JS engine if you need to (e.g. for testing or debugging)
scrollDraw('#logo', { easing: 'ease-out', native: false });
```

The library falls back to the JS engine automatically when:
- The browser doesn't support `animation-timeline`
- The config uses features CSS can't express: `stagger`, `onProgress`/`onStart`/`onComplete`/`waypoints`, `morphTo`, `velocityScale`, `autoReverse`, `once`, `repeat`, a custom trigger, a custom `scrollContainer`, `speed ≠ 1`, `spring`/`bounce`/`elastic`/custom-function easing, or animated color/width/fill. A `cubic-bezier()` string stays native: CSS gets the same function the JS engine solves

**The full instance API — `pause`, `resume`, `seek`, `replay`, `getProgress`, `destroy` — works identically on both paths.**

---

## Options

| Option | Type | Default | Description |
|---|---|---|---|
| `preset` | `'sketch' \| 'reveal' \| 'typewriter' \| 'cinematic' \| 'spring'` | — | Named option bag as base config — user options always override |
| `selector` | `string` | `"path, polyline, line, polygon, rect, circle"` | CSS selector for child elements to animate |
| `speed` | `number` | `1` | Scale factor — values above 1 complete faster |
| `easing` | `string \| fn` | `"linear"` | `linear`, `ease-in`, `ease-out`, `ease-in-out`, `spring`, `bounce`, `elastic`, a CSS `cubic-bezier(…)` or `ease` (2.26.0+), or a custom `(t: number) => number`. See [CSS timing functions](#css-timing-functions) |
| `fade` | `boolean` | `false` | Animate `opacity 0 → 1` in sync with the draw |
| `stagger` | `number` | `0` | Delay between each path as a fraction of the scroll range. The last path ends that much after `trigger.end`; where the page ends first, the stagger tightens so it finishes at the bottom |
| `direction` | `"forward" \| "reverse"` | `"forward"` | `reverse` starts fully drawn and erases on scroll |
| `once` | `boolean` | `false` | Lock at max progress — don't erase when scrolling back |
| `trigger.start` | `string` | `"top bottom"` | When animation begins — accepts anchor strings or percentages |
| `trigger.end` | `string` | `"bottom top"` | When animation ends |
| `autoReverse` | `boolean` | `false` | Automatically reverse direction when scrolling back up |
| `axis` | `"x" \| "y"` | `"y"` | Scroll axis — use `"x"` for horizontal scroll containers |
| `scrollContainer` | `string \| Element` | — | Custom scroll container (defaults to `window`) |
| `delay` | `number` | `0` | Milliseconds before the engine starts observing |
| `strokeColor` | `string \| [string, string]` | — | Static color or interpolate `[from, to]` as the path draws |
| `strokeWidth` | `number \| [number, number]` | — | Static width or animate `[from, to]` |
| `fillOpacity` | `number \| [number, number]` | — | Animate fill opacity — `[0, 1]` floods fill in sync with the stroke draw |
| `clip` | `boolean \| "left" \| "right" \| "top" \| "bottom" \| "center"` | — | Reveal using CSS `clip-path` instead of stroke — works on any content, not just SVG paths |
| `morphTo` | `string` | — | Target SVG `d` attribute to morph toward as the animation progresses; both paths drawn with the same commands. For any two shapes, [`svg-scroll-draw/morph`](#scrollmorph--any-shape-into-any-other) |
| `velocityScale` | `boolean \| number` | `false` | Scale speed by scroll velocity — faster scrolling draws faster |
| `repeat` | `number \| "infinite"` | `0` | Repeat the animation N times after completion |
| `repeatDelay` | `number` | `0` | Milliseconds between repeats |
| `waypoints` | `Record<number, () => void>` | — | Fire callbacks at specific progress thresholds, e.g. `{ 0.5: fn }`. A jump past several fires them in order, lowest first |
| `onProgress` | `(alpha: number) => void` | — | Called every animation frame with current draw progress (0–1) |
| `onStart` | `() => void` | — | Fires once when the animation begins |
| `onComplete` | `() => void` | — | Fires once when all paths reach full draw progress |
| `native` | `boolean` | `true` | Use the native CSS fast path when supported. Set `false` to always use the JS engine |
| `debug` | `boolean` | `false` | Render a visual overlay showing trigger zones (dev only) |
| `threshold` | `number` | `0` | IntersectionObserver threshold for `autoplay` (scroll-linked drawing has no observer since 2.23.5) |
| `rootMargin` | `string` | `"0px"` | IntersectionObserver rootMargin for `autoplay` |

### Trigger anchors

```js
scrollDraw('#logo', {
  trigger: {
    start: 'top bottom',   // top of element hits bottom of viewport
    end:   'bottom top',   // bottom of element hits top of viewport
  }
});

// Percentage shorthand
scrollDraw('#logo', { trigger: { start: '20%', end: '80%' } });
```

Available named anchors: `top`, `center`, `bottom`.

### Paths with several subpaths

Browsers restart the dash pattern at every subpath, so a `<path>` whose `d` has
several `M`s draws all of them at once, each from its own start. Measured in
Chromium, WebKit and Firefox: at 30% of the total length, subpaths of 360, 180
and 80 px showed 186, 180 and 80 px drawn. To draw them one after another, split
them first with `svg-scroll-draw/subpaths` (2.30.0, 0.8 KB, an entry of its own
so the draw engine carries none of it):

```js
import { scrollDraw } from 'svg-scroll-draw';
import { splitSubpaths, joinSubpaths } from 'svg-scroll-draw/subpaths';

const draw = scrollDraw(splitSubpaths('#signature'), { stagger: 1 });

// Later, to put the markup back as it was:
draw.destroy();
joinSubpaths('#signature');
```

`splitSubpaths(target)` takes a selector (every element it matches), an element or
a list of elements, splits every `<path>` inside with more than one subpath, and
returns `target` unchanged, so it chains into `scrollDraw`, `scrollDrawTimeline`
or any engine. The path keeps its first subpath, so a framework that rendered it
still finds its node in place; each later subpath is a copy inserted after it with
the same attributes (class, stroke, transform, style; not `id` or `pathLength`),
marked `data-scroll-draw-piece`. A relative `m` that starts a later subpath
becomes an absolute `M` from where the piece before it ends, read from the
browser, so arcs and every other command go through its own parser. A path with
one subpath is left alone, and a split path is not split twice.
`joinSubpaths(target)` removes the pieces and gives each path back its `d`,
`pathLength` and `style` exactly; destroy the drawing first.

The pieces are ordinary paths: `stagger` orders them in document order and
decides the overlap (`stagger: 1` draws each in a window of its own, one after
another). It is a plain function, so it works with every wrapper: call it on the
element before the drawing starts. In React, in a `useLayoutEffect` of the
component that renders the `<svg>` (it runs before `<ScrollDraw>`'s effect),
with `joinSubpaths` in its cleanup; in Vue, in a function ref on the `<svg>`. A
`d` changed after the split does not reach the pieces: join, then split again.

---

## Instance methods

```js
const instance = scrollDraw('#svg', { easing: 'spring' });

instance.pause();          // pause at current progress
instance.resume();         // resume from where it stopped
instance.seek(0.5);        // jump to 50% and pause
instance.getProgress();    // returns current 0–1 value
instance.replay();         // reset and play from the beginning
instance.destroy();        // disconnect observer, cancel rAF, remove listeners
```

---

## CSS custom property

Every instance sets `--scroll-draw-progress` on the container element on every frame. Use it to drive any CSS animation without a JS callback:

```css
.hero-text {
  opacity: var(--scroll-draw-progress);
  transform: translateY(calc((1 - var(--scroll-draw-progress)) * 24px));
}
```

```js
// No onProgress needed — the CSS variable is set automatically
scrollDraw('#hero-svg', { easing: 'ease-out', once: true });
```

The variable inherits, so each write also recalculates the style of everything inside the
element. Where nothing reads it, turn it off with `progressVar: false` (every API takes it).
**`scrollReveal` leaves it off by default from 2.29.0:** a 60-card reveal spent most of its
main-thread time on it (76 ms → 41 ms with it off, median of 7, Chromium at 4× CPU slowdown). If your CSS reads
`--scroll-draw-progress` inside a revealed element, pass `scrollReveal('.card', { progressVar: true })`.

---

## CSS timing functions

Since 2.26.0 every `easing` option also takes the `cubic-bezier()` you would
write in a stylesheet, in every engine (`scrollDraw`, `scrollAnimate`,
`scrollReveal`, `scrollCounter`, `scrollText`, `scrollVideo`, `scrollFrames`,
`scrollProgress`, `scrollSnap`, timelines, Cinematic stories and the hooks):

```js
scrollDraw('#logo', { easing: 'cubic-bezier(.2, .8, .2, 1)' });
scrollAnimate('#card', { props: { opacity: [0, 1] }, easing: 'ease' });
```

- `cubic-bezier(x1, y1, x2, y2)`, with `x1` and `x2` in [0, 1] (`y` may overshoot), solved to within 1e-5 of the curve
- the keyword `ease`, which is `cubic-bezier(.25, .1, .25, 1)`

`steps()` is not parsed: it is rare in a scroll animation and would cost every
entry its parser. For a stepped curve, pass a function, e.g.
`(t) => Math.floor(t * 4) / 4`.

The library's own names come first: `ease-in`, `ease-out` and `ease-in-out` are
its quadratics (`t²`, `t(2-t)` and their join), as they always were, not the
CSS keywords of the same name. For the CSS curves, write them out:
`cubic-bezier(.42, 0, 1, 1)`, `cubic-bezier(0, 0, .58, 1)`, `cubic-bezier(.42, 0, .58, 1)`.

Anything else, a typo like `'easeOut'`, an `x` outside [0, 1] or a `steps()`,
logs a warning in development naming the value and the valid forms, and runs as the engine's
default easing. Before 2.26.0 every one of these strings ran as the default
without a word.

---

## Physics easings

Three parameterizable easing factories for spring, bounce, and elastic effects. All are available as named strings (`'spring'`, `'bounce'`, `'elastic'`) with default parameters, or as factory functions for custom tuning.

### createSpring

```js
import { scrollDraw, createSpring } from 'svg-scroll-draw';

scrollDraw('#svg', { easing: 'spring' });                                      // named string (default params)
scrollDraw('#svg', { easing: createSpring({ tension: 4, friction: 3 }) });     // snappy
scrollDraw('#svg', { easing: createSpring({ tension: 1.5, friction: 1.2 }) }); // slow and wobbly
```

| Param | Default | Description |
|---|---|---|
| `tension` | `2.5` | Oscillation frequency — higher = more bouncy |
| `friction` | `2.2` | Damping — higher = settles faster |

### createBounce

Rises to 1 and then makes `bounces − 1` dips back down before settling — like a ball landing.

```js
import { scrollDraw, createBounce } from 'svg-scroll-draw';

scrollDraw('#svg', { easing: 'bounce' });                                        // named string (default params)
scrollDraw('#svg', { easing: createBounce({ bounces: 5, decay: 0.4 }) });        // four dips, decaying faster
scrollDraw('#svg', { easing: createBounce({ bounces: 2, decay: 0.6 }) });        // one slow, deep dip
```

| Param | Default | Description |
|---|---|---|
| `bounces` | `3` | Segments, the first rise included: the rise to 1, then `bounces − 1` dips that settle (3: a rise and 2 dips) |
| `decay` | `0.5` | Amplitude reduction per bounce (0–1) |

### createElastic

Overshoots past 1 and oscillates back — like a rubber band snapping. Can produce values outside [0, 1].

```js
import { scrollDraw, createElastic } from 'svg-scroll-draw';

scrollDraw('#svg', { easing: 'elastic' });                                       // named string (default params)
scrollDraw('#svg', { easing: createElastic({ amplitude: 1.5, period: 0.3 }) }); // larger overshoot, faster
scrollDraw('#svg', { easing: createElastic({ amplitude: 1, period: 0.6 }) });   // gentle oscillation
```

| Param | Default | Description |
|---|---|---|
| `amplitude` | `1` | Overshoot magnitude (≥1) — default overshoots to ~1.25 |
| `period` | `0.4` | Oscillation period in scroll-time (smaller = faster oscillations) |

---

## Group & Sequence APIs

### scrollDrawGroup — animate multiple containers simultaneously

```js
import { scrollDrawGroup } from 'svg-scroll-draw/group';

const group = scrollDrawGroup(
  ['#hero-svg', '#logo', '#diagram'],
  { easing: 'ease-out', fade: true, once: true }
);

group.replay();
group.destroy();
```

### scrollDrawSequence — animate containers one after another

Each container starts only after the previous one fully completes.

```js
import { scrollDrawSequence } from 'svg-scroll-draw/group';

const seq = scrollDrawSequence(
  ['#step-1', '#step-2', '#step-3'],
  {
    easing: 'spring',
    onComplete: () => console.log('all steps done'),
  }
);

seq.replay();
seq.destroy();
```

---

## Presets

Named option bags for common patterns. User options always override the preset:

```js
import { scrollDraw, PRESETS } from 'svg-scroll-draw';

scrollDraw('#logo',    { preset: 'reveal'     }); // fade + ease-out, once
scrollDraw('#diagram', { preset: 'sketch'     }); // staggered ease-in
scrollDraw('#text',    { preset: 'typewriter' }); // fast linear stagger
scrollDraw('#hero',    { preset: 'cinematic'  }); // slow fade ease-in-out
scrollDraw('#icon',    { preset: 'spring'     }); // spring easing

// Override any preset value
scrollDraw('#logo', { preset: 'reveal', easing: 'spring' });

// Inspect preset defaults
console.log(PRESETS.reveal);
// { easing: 'ease-out', fade: true, speed: 1.2, once: true }
```

| Preset | Sets |
|---|---|
| `'sketch'` | `easing: 'ease-in', stagger: 0.1, speed: 0.9` |
| `'reveal'` | `easing: 'ease-out', fade: true, speed: 1.2, once: true` |
| `'typewriter'` | `easing: 'linear', stagger: 0.05, speed: 1.5` |
| `'cinematic'` | `easing: 'ease-in-out', fade: true, speed: 0.75` |
| `'spring'` | `easing: 'spring', speed: 1.1` |

---

## scrollDrawTimeline

Animate multiple path groups with independent start/end windows within a single scroll range. Unlike `stagger`, each track's window can start and end wherever you want — and windows can overlap freely.

```js
import { scrollDrawTimeline } from 'svg-scroll-draw/timeline';

scrollDrawTimeline('#chart', {
  trigger: { start: 'top 80%', end: 'bottom 20%' },
  tracks: [
    { selector: '.axis',  from: 0,    to: 0.3,  easing: 'ease-out' },
    { selector: '.bar-1', from: 0.1,  to: 0.45, easing: 'ease-out' },
    { selector: '.bar-2', from: 0.28, to: 0.58, easing: 'ease-out' },
    { selector: '.bar-3', from: 0.45, to: 0.75, easing: 'ease-out' },
    { selector: '.trend', from: 0.75, to: 1.0,  easing: 'spring'   },
  ],
  // Auto-loop after scroll completion — no further scroll needed
  loop:         true,
  loopDuration: 1500,
  // Dev overlay showing each track's window and live progress
  debug: true,
});
```

| Track field | Type | Description |
|---|---|---|
| `selector` | `string` | CSS selector scoped to the container |
| `from` | `number` | 0–1 progress value where this track starts |
| `to` | `number` | 0–1 progress value where this track ends |
| `easing` | `string \| fn` | Easing for this track independently |
| `fade` | `boolean` | Fade opacity in sync with this track's draw |

| Timeline option | Type | Default | Description |
|---|---|---|---|
| `repeat` | `number \| 'infinite'` | `0` | Reset and replay N times on scroll re-entry (with `once: true`) |
| `repeatDelay` | `number` | `0` | ms to wait before each repeat or loop iteration |
| `loop` | `boolean \| number` | `false` | After scroll completion, auto-loop as time-driven animation |
| `loopDuration` | `number` | `1500` | Duration of each time-driven loop iteration in ms |
| `debug` | `boolean` | `false` | Inject a HUD overlay showing track windows and live progress |
| `label` | `string` | — | Label shown in the debug panel header |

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

## useScrollDrawProgress (React)

A hook that exposes reactive scroll progress (0–1) for any element — use it to drive any animation alongside or independent of an SVG draw:

```tsx
import { useRef } from 'react';
import { useScrollDrawProgress } from 'svg-scroll-draw/react';

function Section() {
  const ref      = useRef<HTMLDivElement>(null);
  const progress = useScrollDrawProgress(ref, { easing: 'ease-out' });

  return (
    <div
      ref={ref}
      style={{
        opacity:   progress,
        transform: `translateY(${(1 - progress) * 32}px)`,
      }}
    >
      Fades and slides in as you scroll
    </div>
  );
}
```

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
4.5 KB gzipped, against 5.6 KB.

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
[`scrollDraw`](#quick-start) from the same package.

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

Every API is its own entry point, so you only ship what you import. Each figure is the
entry plus every shared chunk it imports, minified and gzipped at level 9: the bytes a
browser downloads with no bundler in between (a bundler tree-shakes further). The table is
written by `npm run size -- --write`, and CI fails the build if it goes stale or any entry
outgrows its budget.

<!-- size-table:start -->
| Entry point                          | Raw | Gzipped |
|--------------------------------------|----:|--------:|
| `svg-scroll-draw/nuxt`               | 45.2 KB | **16.1 KB** |
| `svg-scroll-draw/vue`                | 44.2 KB | **15.6 KB** |
| `svg-scroll-draw/react`              | 42.9 KB | **15.4 KB** |
| `svg-scroll-draw/angular`            | 41.6 KB | **14.9 KB** |
| `svg-scroll-draw/solid`              | 41.4 KB | **14.8 KB** |
| `svg-scroll-draw/svelte`             | 41.8 KB | **14.8 KB** |
| `svg-scroll-draw/astro`              | 34.1 KB | **12.3 KB** |
| `svg-scroll-draw`                    | 33.0 KB | **11.9 KB** |
| `dist/cdn/svg-scroll-draw.global.js` | 31.6 KB | **11.8 KB** |
| `svg-scroll-draw/group`              | 29.7 KB | **10.5 KB** |
| `svg-scroll-draw/web-component`      | 21.5 KB | **8.3 KB** |
| `svg-scroll-draw/write`              | 15.6 KB | **7.4 KB** |
| `svg-scroll-draw/morph`              | 14.9 KB | **7.0 KB** |
| `svg-scroll-draw/hatch`              | 14.9 KB | **6.9 KB** |
| `svg-scroll-draw/reveal`             | 14.4 KB | **6.1 KB** |
| `svg-scroll-draw/horizontal`         | 14.7 KB | **6.0 KB** |
| `svg-scroll-draw/scrollreveal/react` | 12.3 KB | **4.8 KB** |
| `svg-scroll-draw/border/vue`         | 9.8 KB | **4.7 KB** |
| `svg-scroll-draw/scrollreveal`       | 12.1 KB | **4.7 KB** |
| `svg-scroll-draw/timeline`           | 10.8 KB | **4.7 KB** |
| `svg-scroll-draw/border/react`       | 9.6 KB | **4.6 KB** |
| `dist/cdn/scrollreveal.global.js`    | 11.7 KB | **4.6 KB** |
| `svg-scroll-draw/annotate/react`     | 9.7 KB | **4.5 KB** |
| `svg-scroll-draw/border/svelte`      | 9.2 KB | **4.5 KB** |
| `svg-scroll-draw/frames`             | 9.5 KB | **4.5 KB** |
| `svg-scroll-draw/border`             | 9.1 KB | **4.4 KB** |
| `svg-scroll-draw/vivus/react`        | 12.0 KB | **4.3 KB** |
| `svg-scroll-draw/annotate/vue`       | 9.2 KB | **4.3 KB** |
| `svg-scroll-draw/vivus`              | 11.7 KB | **4.2 KB** |
| `svg-scroll-draw/follow`             | 8.5 KB | **4.0 KB** |
| `svg-scroll-draw/annotate/svelte`    | 8.3 KB | **3.9 KB** |
| `svg-scroll-draw/text`               | 8.8 KB | **3.9 KB** |
| `dist/cdn/vivus.global.js`           | 11.1 KB | **3.9 KB** |
| `svg-scroll-draw/write/fonts/gothic` | 8.5 KB | **3.9 KB** |
| `svg-scroll-draw/scrollama/vue`      | 8.3 KB | **3.8 KB** |
| `svg-scroll-draw/scrollama/react`    | 8.1 KB | **3.7 KB** |
| `svg-scroll-draw/annotate`           | 7.6 KB | **3.7 KB** |
| `svg-scroll-draw/cinematic`          | 8.2 KB | **3.7 KB** |
| `dist/cdn/annotate.global.js`        | 7.2 KB | **3.5 KB** |
| `svg-scroll-draw/scrollama/svelte`   | 7.3 KB | **3.4 KB** |
| `svg-scroll-draw/aos/react`          | 9.2 KB | **3.4 KB** |
| `svg-scroll-draw/video`              | 7.1 KB | **3.3 KB** |
| `svg-scroll-draw/aos`                | 8.9 KB | **3.2 KB** |
| `dist/cdn/aos.global.js`             | 8.7 KB | **3.2 KB** |
| `svg-scroll-draw/scrollama`          | 6.7 KB | **3.1 KB** |
| `svg-scroll-draw/smooth`             | 6.3 KB | **3.0 KB** |
| `svg-scroll-draw/progress`           | 6.2 KB | **2.9 KB** |
| `dist/cdn/scrollama.global.js`       | 5.5 KB | **2.7 KB** |
| `svg-scroll-draw/write/fonts/formal` | 5.1 KB | **2.6 KB** |
| `svg-scroll-draw/snap`               | 5.1 KB | **2.5 KB** |
| `svg-scroll-draw/write/fonts/serif`  | 4.1 KB | **2.1 KB** |
| `svg-scroll-draw/devtools`           | 4.0 KB | **1.8 KB** |
| `svg-scroll-draw/write/fonts/sans`   | 3.1 KB | **1.6 KB** |
| `svg-scroll-draw/pin`                | 3.7 KB | **1.6 KB** |
| `svg-scroll-draw/subpaths`           | 1.5 KB | **0.8 KB** |
| `svg-scroll-draw/write/pen`          | 1.1 KB | **0.6 KB** |
| `svg-scroll-draw/lenis`              | 0.5 KB | **0.3 KB** |

Entries share code through chunks instead of each carrying its own copy, so `svg-scroll-draw` + `svg-scroll-draw/react` together is **17.0 KB**, not 11.9 KB + 15.4 KB.
<!-- size-table:end -->

The framework entries are larger because each re-exports the full API surface for that
framework; importing a single API from one of them tree-shakes down considerably.

For comparison, GSAP 3.15.0 core + ScrollTrigger + DrawSVGPlugin is 47.5 KB gzipped and
Framer Motion's CJS entry 34.3 KB — so the full main entry here is about a quarter the size of
the GSAP stack (11.9 KB against 47.5), and a single-purpose import like `scrollReveal` (6.1 KB) under a seventh. On supporting browsers the simple draw case
runs as a native CSS scroll animation with no JS on the critical path at all.

Runtime cost is measured separately: the [GSAP vs svg-scroll-draw benchmark](https://svg-scroll-draw.vercel.app/benchmarks/gsap-vs-svg-scroll-draw)
scrolls six scenarios in Chromium, Firefox and WebKit and publishes every result, the ones GSAP wins
included. Run it yourself with `npm run bench:gsap`.

---

## Browser support

The JS engine needs `IntersectionObserver` and `SVGGeometryElement.getTotalLength` —
Chrome 80+, Safari 14+, Firefox 75+, Edge 80+.

The native CSS fast path needs scroll-driven animation support (`view-timeline-name`
plus `animation-timeline`). Chromium 115+, WebKit/Safari 26+ and Firefox 159+
have it (Firefox turned it on by default on 27 Oct 2026; the e2e suite measures
Gecko's implementation in Playwright's Firefox 159, as shipped). Everything else falls back to the JS engine
automatically, and the two are tested for equivalence — see
[Native CSS rendering](#native-css-rendering).

The e2e suite runs against Chromium, Firefox and WebKit on every CI run, so this
table is checked rather than remembered.

---

## From the same maker

- [Human Ink](https://human-ink-ui.vercel.app): hand-drawn circles, arrows and notes that draw on scroll, plus a skill for coding agents ([GitHub](https://github.com/DhruvilChauahan0210/human-ink)).
- [scrollfx](https://github.com/DhruvilChauahan0210/scrollfx): sections for React and Tailwind, built on this library.

---

## License

MIT
