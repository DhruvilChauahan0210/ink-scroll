/**
 * Comparison pages beyond the original three (/vs-gsap, /vs-aos, /vs-framer-motion).
 *
 * Every figure here comes from src/data/competitors.ts, which records the
 * version, the licence, the measurement date and the command that produced it.
 * CLAIMS-AUDIT.md is the standard: a comparison page states what was measured,
 * says plainly when a competitor wins, and never characterises someone else's
 * project in terms its maintainer would dispute.
 *
 * Note what is deliberately absent: there is no /vs-lenis. Lenis does smooth
 * scrolling, this library does scroll-driven animation, and we ship an adapter
 * for it — framing it as a competitor would be dishonest. It gets an
 * integration page instead.
 */
import { COMPETITORS, SELF, SELF_ENTRIES } from './competitors';

export type VersusRow = {
  feature: string;
  us: boolean | string | 'partial';
  them: boolean | string | 'partial';
  note?: string;
};

export type Versus = {
  slug: string;
  /** Key into COMPETITORS — the page reads every figure from there. */
  competitorKey: keyof typeof COMPETITORS;
  title: string;
  description: string;
  keywords: string[];
  headline: string;
  /** Lede. Says plainly if they are smaller than us. */
  intro: string;
  /** The honest one-line summary of who should pick which. */
  verdict: string;
  rows: VersusRow[];
  /** Cases where the competitor is the better choice. Not optional. */
  theirWins: { title: string; desc: string }[];
  faq: { q: string; a: string }[];
  sizeNote: string;
  /** A runnable starter for the drop-in, when there is one. */
  tryUrl?: { href: string; label: string };
  /** A step-by-step migration guide on this site, when there is one. */
  guide?: { href: string; label: string };
  /** For a drop-in: the switch, as a diff, shown with its own section. */
  migration?: string;
};

const us = SELF.gzipKb;

export const VERSUS: Versus[] = [
  {
    slug: 'vs-vivus',
    competitorKey: 'vivus',
    title: 'vivus Alternative: Drop-in Replacement, Same API',
    description:
      'Switch from vivus in one import: svg-scroll-draw/vivus runs your new Vivus() code unchanged, matched against vivus 0.4.6, plus scroll-driven drawing.',
    keywords: [
      'vivus alternative',
      'vivus js',
      'vivus replacement',
      'vivus.js svg animation',
      'svg line drawing animation',
      'animate svg stroke',
      'svg-scroll-draw vs vivus',
      'vivus react',
    ],
    headline: 'Keep your vivus code.',
    intro: `vivus draws SVG strokes over time, and does it well — but it has not shipped since 0.4.6 in April 2021. svg-scroll-draw/vivus is a drop-in: import Vivus from 'svg-scroll-draw/vivus' instead of 'vivus', and every new Vivus(…) call, option, animation type, scenario attribute and timing function keeps working. The browser suite runs vivus 0.4.6 beside it and requires the SVG markup — every generated path and dash value — to match exactly at every point of the animation. It is ${SELF_ENTRIES.vivus} KB against ${COMPETITORS.vivus.gzipKb} KB. When you want the stroke tied to scroll position instead of a clock, scrollDraw is in the same package.`,
    verdict:
      'Keep vivus if it works and you never touch it. Use the drop-in to consolidate onto one maintained, typed package — and reach for scrollDraw when the draw should follow the scroll.',
    rows: [
      { feature: 'new Vivus(el, options, callback)', us: true, them: true, note: 'Same constructor, same validation errors' },
      { feature: 'Animation types (delayed, sync, oneByOne, scenario, scenario-sync)', us: true, them: true },
      { feature: 'Shapes converted to paths (rect, circle, line, polyline…)', us: true, them: true, note: 'Same d strings, byte for byte' },
      { feature: 'play / stop / reset / finish / setFrameProgress', us: true, them: true },
      { feature: 'Draw tied to scroll position', us: true, them: false, note: 'vivus only starts on viewport entry; scrollDraw scrubs with the scroll' },
      { feature: 'Native CSS fast path', us: true, them: false, note: 'For scrollDraw' },
      { feature: 'Respects prefers-reduced-motion', us: true, them: false, note: 'The drop-in jumps to the end and still fires callbacks' },
      { feature: 'TypeScript types shipped', us: true, them: false },
      { feature: 'ES module + script-tag build', us: true, them: true },
      { feature: 'Bundle size (gzipped)', us: `${SELF_ENTRIES.vivus} KB`, them: `${COMPETITORS.vivus.gzipKb} KB`, note: 'The vivus entry point on its own' },
    ],
    theirWins: [
      { title: 'It already works', desc: 'vivus is MIT and stable. If your animation is done and you never revisit it, there is no urgent reason to change.' },
      { title: 'Its demo site and docs', desc: 'vivus has a well-known demo page and years of tutorials and answers written against it — all of which apply to the drop-in too.' },
    ],
    faq: [
      {
        q: 'Do I need to change my vivus code?',
        a: "No. Change the import (or the script tag to dist/cdn/vivus.global.js, which defines window.Vivus) and keep the rest — or run npx svg-scroll-draw migrate, which makes those edits and swaps the dependency. Options, types, start modes, data-start / data-duration / data-delay / data-async / data-ignore attributes and Vivus.EASE and friends are all supported.",
      },
      {
        q: 'How do I use it in React or Next.js?',
        a: "useVivus() from svg-scroll-draw/vivus/react creates the instance on the mounted <svg>, destroys it on unmount (StrictMode-safe) and returns it for play() and reset(). The entry is marked \"use client\", so it works in the Next.js App Router.",
      },
      {
        q: 'Is vivus still maintained?',
        a: `Its last release was ${COMPETITORS.vivus.version}, published ${COMPETITORS.vivus.lastPublish}. It is MIT-licensed and still works.`,
      },
      {
        q: 'Can the line draw as you scroll instead of on a timer?',
        a: 'Yes — that is what scrollDraw does, in the same package: the stroke follows the scroll position, reverses when you scroll back, and runs on a native CSS scroll timeline where the browser supports it.',
      },
    ],
    sizeNote:
      'Measured from vivus 0.4.6 dist/vivus.min.js and the built svg-scroll-draw/vivus entry, gzip level 9.',
    tryUrl: { href: 'https://stackblitz.com/github/DhruvilChauahan0210/ink-scroll/tree/main/examples/vivus', label: 'Try the vivus drop-in on StackBlitz →' },
    guide: { href: '/guides/vivus-react', label: 'vivus in React guide →' },
  },
  {
    slug: 'vs-rough-notation',
    competitorKey: 'roughNotation',
    title: 'rough-notation Alternative: Drop-in, and It Draws on Scroll',
    description:
      'Switch from rough-notation in one import: svg-scroll-draw/annotate runs your annotate() code as is, tested beside rough-notation 0.5.1, and draws on scroll.',
    keywords: [
      'rough-notation alternative',
      'rough notation',
      'rough-notation react',
      'react-rough-notation alternative',
      'rough-notation scroll',
      'hand-drawn underline animation',
      'text highlight animation on scroll',
      'svg-scroll-draw vs rough-notation',
    ],
    headline: 'Keep your annotate() calls.',
    intro: `rough-notation draws hand-drawn underlines, boxes, circles and highlights over text, and does it charmingly, but its last release is 0.5.1, from October 2020. svg-scroll-draw/annotate is a drop-in: import { annotate, annotationGroup } from 'svg-scroll-draw/annotate' instead of 'rough-notation', and every type, option, group and show() / hide() / remove() call keeps working. The browser suite runs rough-notation 0.5.1 beside it on the same page with the same calls and requires the same svg in the same place, the same strokes, marks within a few pixels and the same timing. It is ${SELF_ENTRIES.annotate} KB against ${COMPETITORS.roughNotation.gzipKb} KB. On top: *scroll: true* draws an annotation as the text scrolls into view and undraws it scrolling back, and a seed draws the same marks on every visit.`,
    verdict:
      ' Keep rough-notation if it works and you never touch it. Switch to draw annotations with the scroll, follow reduced motion, or use one maintained package with React, Vue and Svelte wrappers.',
    rows: [
      { feature: 'annotate(element, config) and annotationGroup()', us: true, them: true, note: 'Same names, same defaults, same TypeScript types' },
      { feature: 'underline, box, circle, highlight, strike-through, crossed-off, bracket', us: true, them: true, note: 'The same number of strokes per type' },
      { feature: 'padding, iterations, multiline, brackets, rtl', us: true, them: true },
      { feature: 'Live style fields (a.color = …)', us: true, them: true, note: 'color, strokeWidth, padding; brackets too here' },
      { feature: 'Rough.js strokes', us: false, them: true, note: 'Here a seeded pen wobble of its own: the marks look alike but are not the same lines' },
      { feature: 'Drawn by the scroll', us: true, them: false, note: 'scroll: true, with start / end windows and once' },
      { feature: 'The same marks on every visit', us: true, them: false, note: 'seed; rough-notation picks a new random seed per page load' },
      { feature: 'Reduced motion', us: true, them: false, note: 'Shown finished, also when turned on mid-draw' },
      { feature: 'Redraw when a web font loads', us: true, them: false, note: 'Both redraw after a resize' },
      { feature: 'React, Vue and Svelte wrappers', us: true, them: 'partial', note: 'react-rough-notation and others are separate packages; RoughNotation and RoughNotationGroup are exported here with its props' },
      { feature: 'Script-tag build (window.RoughNotation)', us: true, them: true },
      { feature: 'Bundle size (gzipped)', us: `${SELF_ENTRIES.annotate} KB`, them: `${COMPETITORS.roughNotation.gzipKb} KB`, note: 'The annotate entry on its own' },
    ],
    theirWins: [
      { title: 'The rough.js look, exactly', desc: 'rough-notation draws with rough.js, the same strokes as Excalidraw-style sketches. These marks are drawn by a pen wobble of their own: close, not identical.' },
      { title: 'It already works', desc: 'rough-notation is MIT and stable. If your annotations are done and you never revisit them, there is no urgent reason to change.' },
    ],
    faq: [
      {
        q: 'Do I need to change my rough-notation code?',
        a: "No. Change the import (or the script tag to dist/cdn/annotate.global.js, which defines window.RoughNotation) and keep the rest, or run npx svg-scroll-draw migrate, which makes those edits and swaps the dependency. react-rough-notation's RoughNotation and RoughNotationGroup are exported from svg-scroll-draw/annotate/react.",
      },
      {
        q: 'How do I draw an annotation on scroll?',
        a: "Add scroll: true and call show(): annotate(el, { type: 'underline', scroll: true }).show(). The stroke follows the scroll from start ('top 85%') to end ('center center'), undraws when you scroll back, and stays drawn with once: true. In React: <Annotate type=\"underline\" scroll>…</Annotate>.",
      },
      {
        q: 'Is rough-notation still maintained?',
        a: `Its last release was ${COMPETITORS.roughNotation.version}, published ${COMPETITORS.roughNotation.lastPublish}. It is MIT-licensed and still works.`,
      },
      {
        q: 'Does it look the same?',
        a: 'Close: the same types, padding, stroke counts and timing, but the lines come from this library rather than rough.js, so a side-by-side shows two different hands. roughness turns the wobble up or down (0 draws ruled lines).',
      },
    ],
    sizeNote:
      'Measured from rough-notation 0.5.1 lib/rough-notation.iife.js and the built svg-scroll-draw/annotate entry, gzip level 9.',
    guide: { href: '/blog/replace-rough-notation', label: 'The switch, step by step →' },
    migration: `- import { annotate, annotationGroup } from 'rough-notation';
+ import { annotate, annotationGroup } from 'svg-scroll-draw/annotate';

  annotate(document.querySelector('#price'), { type: 'circle' }).show();
+ annotate(document.querySelector('#claim'), { type: 'underline', scroll: true }).show();

- import { RoughNotation } from 'react-rough-notation';
+ import { RoughNotation } from 'svg-scroll-draw/annotate/react';`,
  },
  {
    slug: 'vs-scrollmagic',
    competitorKey: 'scrollmagic',
    title: 'ScrollMagic Alternative — One Library, No GSAP Plugin',
    description:
      `svg-scroll-draw vs ScrollMagic: ScrollMagic detects scroll but has no animation engine, so it needs GSAP. This does both in one ${Math.round(SELF.gzipKb)} KB package.`,
    keywords: [
      'scrollmagic alternative',
      'scrollmagic replacement',
      'svg-scroll-draw vs scrollmagic',
      'scrollmagic vs gsap scrolltrigger',
      'modern scrollmagic alternative',
      'scroll animation without scrollmagic',
      'scrollmagic 2026',
      'scrollmagic gsap plugin',
    ],
    headline: 'One library, not two.',
    intro: `ScrollMagic is ${COMPETITORS.scrollmagic.gzipKb} KB against our ${us} KB, so on raw numbers it wins — but that figure buys you scroll *detection* only. ScrollMagic has no animation engine: to actually move anything you pair it with GSAP through its animation.gsap plugin, which puts the real total well past ours. That is the comparison worth making, and it is the one this page makes.`,
    verdict:
      'Pick ScrollMagic if you already have GSAP in the bundle and want its scene/controller model. Pick this if you would rather not ship two libraries to animate one element.',
    rows: [
      { feature: 'Detects scroll position / triggers', us: true, them: true },
      { feature: 'Animates without a second library', us: true, them: false, note: 'ScrollMagic delegates animation — typically to GSAP via animation.gsap, or to Velocity' },
      { feature: 'SVG path draw', us: true, them: false, note: 'Only via GSAP DrawSVG' },
      { feature: 'Text split + stagger', us: true, them: false },
      { feature: 'Number counters', us: true, them: false },
      { feature: 'Video scrub', us: true, them: false },
      { feature: 'Pin / sticky sections', us: true, them: true },
      { feature: 'Section snapping', us: true, them: false },
      { feature: 'Native CSS fast path', us: true, them: false, note: 'ScrollMagic predates animation-timeline: view() by about a decade' },
      { feature: 'Framework wrappers', us: '8', them: false, note: 'jQuery plugin only' },
      { feature: 'TypeScript types shipped', us: true, them: false, note: 'Community types exist on DefinitelyTyped' },
      { feature: 'Tree-shakeable entry points', us: true, them: false },
      { feature: 'Debug indicators', us: true, them: true, note: 'Both ship a visual debug overlay — ScrollMagic via its debug.addIndicators plugin' },
      { feature: 'Bundle size (gzipped)', us: `${us} KB`, them: `${COMPETITORS.scrollmagic.gzipKb} KB`, note: 'ScrollMagic alone. Add GSAP core + ScrollTrigger to animate anything and it is 45+ KB on top.' },
    ],
    theirWins: [
      { title: 'The scene/controller model', desc: 'ScrollMagic’s Scene and Controller abstraction is genuinely expressive for complex multi-trigger pages, and some teams prefer thinking in scenes.' },
      { title: 'You already ship GSAP', desc: 'If GSAP is in the bundle regardless, ScrollMagic adds only 5.9 KB on top and reuses an animation engine you have already paid for.' },
      { title: 'A decade of answers', desc: 'ScrollMagic has been around since 2014. Almost any question has a Stack Overflow answer already.' },
    ],
    faq: [
      {
        q: 'Is ScrollMagic still maintained?',
        a: `The npm package was last published ${COMPETITORS.scrollmagic.lastPublish}. It is a stable, finished library rather than an abandoned one — but it predates modern scroll APIs, so it uses scroll listeners rather than IntersectionObserver and has no path to the native CSS scroll timeline.`,
      },
      {
        q: 'Does ScrollMagic need GSAP?',
        a: 'For animation, effectively yes. ScrollMagic detects scroll and manages scenes; it does not interpolate values. The standard setup adds GSAP through the animation.gsap plugin, so the practical bundle is ScrollMagic plus GSAP core plus ScrollTrigger.',
      },
      {
        q: 'What is a modern ScrollMagic alternative?',
        a: `svg-scroll-draw covers detection and animation in one ${us} KB package with zero dependencies, eight framework wrappers, shipped TypeScript types, and a native CSS fast path. GSAP ScrollTrigger is the other obvious answer and is broader still.`,
      },
    ],
    sizeNote:
      'ScrollMagic is smaller on its own and we are not going to pretend otherwise. The number that matters for a page that actually animates something is ScrollMagic plus an animation engine.',
  },
  {
    slug: 'vs-motion',
    competitorKey: 'motionOne',
    title: `Motion Alternative for Scroll — ${Math.round(SELF.gzipKb)} KB vs 45 KB`,
    description:
      `svg-scroll-draw vs Motion (motion.dev): a scroll-specialised ${Math.round(SELF.gzipKb)} KB library against a general animation engine. Feature matrix and measured sizes.`,
    keywords: [
      'motion one alternative',
      'motion.dev alternative',
      'motion scroll animation',
      'svg-scroll-draw vs motion',
      'lightweight motion alternative',
      'scroll animation library comparison',
      'motion vs gsap scroll',
      'framer motion successor',
    ],
    headline: 'Scroll-specialised, not general.',
    intro: `Motion is the successor to Framer Motion and a genuinely excellent general animation engine — springs, gestures, layout animations, timelines. This is not that. This library does one axis, scroll, and does the scroll-specific things Motion leaves to you: SVG path drawing, pinning, snapping, text splitting and video scrubbing. The size gap follows from the scope gap: ${us} KB against ${COMPETITORS.motionOne.gzipKb} KB for Motion’s single bundle.`,
    verdict:
      'Pick Motion if you animate more than scroll — gestures, layout, springs, enter/exit. Pick this if scroll is the whole job and you would rather ship a tenth of the bytes.',
    rows: [
      { feature: 'Scroll-driven animation', us: true, them: true },
      { feature: 'SVG path draw', us: true, them: 'partial', note: 'Motion animates any attribute, so pathLength works — but there is no draw-specific API, stagger orchestration or preset' },
      { feature: 'Pin / sticky sections', us: true, them: false },
      { feature: 'Section snapping', us: true, them: false },
      { feature: 'Text split + stagger', us: true, them: false, note: 'No splitText in the published bundle; you split the DOM yourself' },
      { feature: 'Number counters', us: true, them: 'partial', note: 'animate() on a value plus an onUpdate handler; no format helper' },
      { feature: 'Video scrub', us: true, them: false },
      { feature: 'Horizontal scroll sections', us: true, them: false },
      { feature: 'Spring physics', us: 'partial', them: true, note: 'We ship createSpring for easing; Motion has a real physics model with velocity transfer' },
      { feature: 'Gestures (drag, hover, tap)', us: false, them: true, note: 'Motion’s gesture system has no equivalent here and is not something we intend to build' },
      { feature: 'Layout / shared-element animation', us: false, them: true },
      { feature: 'Enter/exit animation', us: false, them: true },
      { feature: 'Native CSS fast path', us: true, them: 'partial', note: 'Motion uses WAAPI where it can, which is close in spirit; ours compiles eligible draws to a CSS view-timeline with no per-frame JS at all' },
      { feature: 'Bundle size (gzipped)', us: `${us} KB`, them: `${COMPETITORS.motionOne.gzipKb} KB`, note: 'Motion’s single dist bundle. A tree-shaken import of only its scroll helpers is considerably smaller.' },
    ],
    theirWins: [
      { title: 'Everything that is not scroll', desc: 'Gestures, drag, layout animations, enter/exit, orchestrated variants. Motion is a complete animation system; this is a scroll library.' },
      { title: 'Real spring physics', desc: 'Motion models velocity and mass properly, including handing velocity from a gesture into a spring. Our createSpring is a spring-shaped easing curve, not a physics engine.' },
      { title: 'Tree-shaking makes the size gap smaller', desc: 'The 45.2 KB figure is the full bundle. Import only what you use and Motion is far lighter than that number suggests.' },
    ],
    faq: [
      {
        q: 'What is the difference between Motion and svg-scroll-draw?',
        a: `Motion is a general animation engine covering gestures, layout, springs and enter/exit as well as scroll. svg-scroll-draw only does scroll, but covers scroll-specific work Motion does not — SVG path drawing with stagger, pinning, snapping, text splitting and video scrubbing — at ${us} KB against ${COMPETITORS.motionOne.gzipKb} KB.`,
      },
      {
        q: 'Is Motion the same as Framer Motion?',
        a: 'Motion is the successor package and shares the same version line; framer-motion remains the React-specific entry point. Both are MIT licensed and actively published.',
      },
      {
        q: 'Can I use both together?',
        a: 'Yes. They touch different properties and neither patches global scroll state, so using Motion for gestures and layout alongside this for scroll-driven work is a reasonable setup.',
      },
    ],
    sizeNote:
      'Motion’s figure is its single bundle, which is the fairest like-for-like against our main entry — but tree-shaking helps Motion more than it helps us, because we already split every API into its own entry point.',
  },
  {
    slug: 'vs-locomotive-scroll',
    competitorKey: 'locomotive',
    title: 'Locomotive Scroll Alternative for Scroll Animations',
    description:
      'Moving off Locomotive Scroll? svg-scroll-draw has smooth scrolling and the animation, each its own entry. Measured bundle sizes, a feature matrix and when to stay.',
    keywords: [
      'locomotive scroll alternative',
      'locomotive scroll v5',
      'svg-scroll-draw vs locomotive scroll',
      'smooth scroll animation library',
      'locomotive scroll replacement',
      'scroll animation without locomotive',
      'locomotive scroll lenis',
      'data-scroll alternative',
    ],
    headline: 'Different jobs, similar size.',
    intro: `These two are close in size — ${COMPETITORS.locomotive.gzipKb} KB against our ${us} KB — and easy to mistake for alternatives, but they do different jobs. Locomotive Scroll v5 is a smooth-scroll and scroll-detection layer built on Lenis: it eases the scroll itself and applies classes or progress values as elements pass through the viewport. It does not interpolate SVG paths, split text or scrub video. Since 2.36.0 svg-scroll-draw has smooth scrolling too, as an entry of its own (${SELF_ENTRIES.smooth.toFixed(1)} KB). If you want data-scroll markup, you want Locomotive. If you want things to animate, you want this.`,
    verdict:
      'Pick Locomotive for its data-scroll markup with smooth scrolling. Pick this for the animation itself, with svg-scroll-draw/smooth for the scrolling. You can also run both, since v5 is Lenis-based.',
    rows: [
      { feature: 'Smooth / eased scrolling', us: true, them: true, note: 'svg-scroll-draw/smooth, an entry of its own since 2.36.0: the wheel, keys and #links on the real scroll position' },
      { feature: 'In-view detection', us: true, them: true },
      { feature: 'Scroll progress value', us: true, them: true, note: 'Ours is exposed as a CSS custom property so you can drive CSS without a callback' },
      { feature: 'SVG path draw', us: true, them: false },
      { feature: 'Animate arbitrary CSS properties', us: true, them: 'partial', note: 'Locomotive applies classes and progress; the animating is left to your CSS' },
      { feature: 'Text split + stagger', us: true, them: false },
      { feature: 'Number counters', us: true, them: false },
      { feature: 'Video scrub', us: true, them: false },
      { feature: 'Pin / sticky sections', us: true, them: 'partial', note: 'data-scroll-sticky (v4) covers the basic case' },
      { feature: 'Parallax', us: true, them: true },
      { feature: 'Horizontal scroll sections', us: true, them: true },
      { feature: 'Config in HTML attributes', us: false, them: true, note: 'A genuine preference difference, not a defect either way' },
      { feature: 'Framework wrappers', us: '8', them: false },
      { feature: 'Bundle size (gzipped)', us: `${us} KB`, them: `${COMPETITORS.locomotive.gzipKb} KB`, note: 'Locomotive’s bundled build, which includes Lenis' },
    ],
    theirWins: [
      { title: 'Smooth scrolling', desc: 'The momentum feel is the entire point of Locomotive, and its Lenis core also has endless loops, horizontal scrolling and eased touch, which svg-scroll-draw/smooth leaves out.' },
      { title: 'Attribute-driven setup', desc: 'data-scroll attributes mean no JavaScript per element. If your team prefers configuration in markup, that is a real advantage.' },
      { title: 'It is Lenis underneath', desc: 'v5 rebuilt on Lenis, so you get a well-maintained smooth-scroll core rather than a bespoke scroll hijack.' },
    ],
    faq: [
      {
        q: 'Is Locomotive Scroll an alternative to svg-scroll-draw?',
        a: 'For most of it. Since 2.36.0, svg-scroll-draw/smooth smooths the scroll and scrollReveal reports and animates what enters view; what differs is the markup: Locomotive reads data-scroll attributes, svg-scroll-draw is called from code. The animation of SVG paths, text, counters and video is only here.',
      },
      {
        q: 'Can I use Locomotive Scroll with svg-scroll-draw?',
        a: 'Yes, with no adapter. Locomotive v5 is built on Lenis 1.x, which moves the real scroll position on every frame (its setScroll() calls scrollTo()), so window.scrollY follows the smooth scroll and our engines, the native CSS path included, read the correct value.',
      },
      {
        q: 'Which is smaller?',
        a: `Locomotive Scroll is ${COMPETITORS.locomotive.gzipKb} KB and svg-scroll-draw is ${us} KB for every API at once, measured at gzip level 9. They are close enough that size should not decide it — scope should.`,
      },
    ],
    sizeNote:
      'These are close enough in size that the number is not the argument. What differs is what you get for it: smooth scrolling and triggers, versus an animation engine with smooth scrolling as a separate entry.',
  },
  {
    slug: 'vs-scrollama',
    competitorKey: 'scrollama',
    title: 'scrollama Alternative: Same Steps, and It Draws SVG',
    description:
      'Switch from scrollama in one import: svg-scroll-draw/scrollama fires the same step callbacks, tested beside scrollama 3.2.0, and draws SVG step by step.',
    keywords: [
      'scrollama alternative',
      'scrollama',
      'react-scrollama alternative',
      'vue-scrollama',
      'scrollytelling library',
      'scrollytelling javascript',
      'scroll step trigger',
      'svg-scroll-draw vs scrollama',
    ],
    headline: 'Keep your scrollama() steps.',
    intro: `scrollama is the scrollytelling library newsrooms reach for: a callback as each step crosses a line down the window, and its progress through it. Its last release is 3.2.0, from June 2022. svg-scroll-draw/scrollama is a drop-in: import scrollama from 'svg-scroll-draw/scrollama' instead of 'scrollama', and setup(), onStepEnter(), onStepExit(), onStepProgress(), data-offset and the rest keep working. The browser suite runs scrollama 3.2.0 beside it on the same steps, through slow scrolls, jumps and smooth scrolls, and requires the same callbacks in the same order. scrollama is smaller: ${COMPETITORS.scrollama.gzipKb} KB against ${SELF_ENTRIES.scrollama} KB. The difference buys drawing: each step can draw SVG across its own progress, a route can be drawn stop by stop, and under reduced motion the shapes show drawn.`,
    verdict:
      ' Keep scrollama if step callbacks are all you need and every byte counts. Switch to draw SVG with your steps, or to use one maintained package with React, Vue and Svelte wrappers.',
    rows: [
      { feature: 'scrollama().setup() with onStepEnter, onStepExit, onStepProgress', us: true, them: true, note: 'Same names, defaults and payloads, and its TypeScript names' },
      { feature: 'offset, data-offset, threshold, once, parent, container, root', us: true, them: true },
      { feature: 'Same callbacks, in the same order', us: true, them: true, note: 'Tested beside scrollama 3.2.0 on the same steps, in Chromium and WebKit' },
      { feature: 'Order of one frame\'s callbacks', us: 'Step order', them: 'partial', note: 'scrollama reports in the order the browser delivers its observers: step order in Safari, varying in Chrome' },
      { feature: 'Draw SVG with the steps', us: true, them: false, note: 'data-draw on a step, or draw for a route shared by all of them' },
      { feature: 'Shapes shown drawn under reduced motion', us: true, them: false, note: 'scrollama draws nothing itself' },
      { feature: 'Direction inside a scrolling box', us: 'The last scroll', them: 'partial', note: 'scrollama reads a box\'s scroll only when a step changes' },
      { feature: 'React, Vue and Svelte wrappers', us: true, them: 'partial', note: 'react-scrollama and vue-scrollama are separate packages; their components are exported here with their props' },
      { feature: 'Script-tag build (window.scrollama)', us: true, them: true },
      { feature: 'Bundle size (gzipped)', us: `${SELF_ENTRIES.scrollama} KB`, them: `${COMPETITORS.scrollama.gzipKb} KB`, note: 'The scrollama entry on its own, drawing included' },
    ],
    theirWins: [
      { title: 'Smaller', desc: 'scrollama is about two-thirds the size: IntersectionObservers do its geometry. If step callbacks are all you need, that is a real saving.' },
      { title: 'It already works', desc: 'scrollama is MIT, stable and widely used. If your story is finished and you never revisit it, there is no urgent reason to change.' },
    ],
    faq: [
      {
        q: 'Do I need to change my scrollama code?',
        a: "No. Change the import (or the script tag to dist/cdn/scrollama.global.js, which defines window.scrollama) and keep the rest, or run npx svg-scroll-draw migrate, which makes those edits for scrollama, react-scrollama and vue-scrollama and swaps the dependencies.",
      },
      {
        q: 'How do I draw SVG with my steps?',
        a: "Give a step data-draw with a selector: <div class=\"step\" data-draw=\"#line-a\"> draws #line-a from the moment the step's top reaches the offset line to the moment its bottom does, and undraws it scrolling back. setup({ step: '.step', draw: '#route' }) draws #route across the whole story, each step its equal share. A jump past a step leaves its shapes drawn.",
      },
      {
        q: 'Is scrollama still maintained?',
        a: `Its last release was ${COMPETITORS.scrollama.version}, published ${COMPETITORS.scrollama.lastPublish}. It is MIT-licensed and still works.`,
      },
      {
        q: 'Does it fire exactly the same callbacks?',
        a: 'In the tests, yes: the same enters, exits and progress values, with the same directions. Three things differ on purpose. Within one frame the callbacks always come in step order, as Safari delivers scrollama\'s observers (Chrome delivers them in an order that changes from one page load to the next). resize() and enable() do not repeat an enter for the step you are in. And in a scrolling box the whole step counts and the direction is the last scroll\'s, where scrollama counts only the part inside the box and reads the box\'s scroll only when a step changes.',
      },
    ],
    sizeNote:
      'Measured from scrollama 3.2.0 build/scrollama.min.js and the built svg-scroll-draw/scrollama entry, gzip level 9.',
    migration: `- import scrollama from 'scrollama';
+ import scrollama from 'svg-scroll-draw/scrollama';

  scrollama()
    .setup({ step: '.step', offset: 0.5, progress: true })
    .onStepEnter(({ element, index, direction }) => {});
+ // To draw with a step: <div class="step" data-draw="#line-a">

- import { Scrollama, Step } from 'react-scrollama';
+ import { Scrollama, Step } from 'svg-scroll-draw/scrollama/react';`,
  },
];

export const VERSUS_SLUGS = VERSUS.map((v) => v.slug);
