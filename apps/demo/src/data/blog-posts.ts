/**
 * Blog post index — the single source for /blog, the RSS feed and the sitemap.
 *
 * Lives here rather than in app/blog/page.tsx so the feed route can import it
 * without pulling a page module (and its metadata export) into the request.
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  tag: string;
  tagColor: string;
  readTime: string;
  /** Human label shown on the index, e.g. "June 2026". */
  date: string;
  /** ISO date used for RSS pubDate and schema. */
  published?: string;
};

export const POSTS: BlogPost[] = [
  {
    slug: 'animate-lucide-icons-react',
    title: 'Animate Lucide icons in React',
    description:
      'Swap lucide-react for icons that draw themselves on scroll, hover or click, morph a menu into an x and a sun into a moon, and keep server rendering and reduced motion.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '8 min read',
    date: 'December 2026',
    published: '2026-12-18',
  },
  {
    slug: 'replace-rough-notation',
    title: 'A maintained rough-notation alternative that draws on scroll',
    description:
      'Move off rough-notation or react-rough-notation in one import, keep every annotate() call, and draw underlines, circles and highlights as the reader scrolls.',
    tag: 'Migration',
    tagColor: '#ef4444',
    readTime: '6 min read',
    date: 'December 2026',
    published: '2026-12-18',
  },
  {
    slug: 'vue-scroll-animation-components',
    title: 'Scroll-drawn Vue 3 components, installed with shadcn-vue',
    description:
      'Install ready-made scroll animation sections into a Vue 3 app with the shadcn-vue CLI, then the three Vue details that decide whether a drawing animates.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '6 min read',
    date: 'November 2026',
    published: '2026-11-16',
  },
  {
    slug: 'svelte-scroll-animation-components',
    title: 'Scroll-drawn Svelte 5 components with shadcn-svelte',
    description:
      'Install scroll animation sections into a SvelteKit app with the shadcn-svelte CLI, then the three Svelte details that decide whether a drawing animates.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '6 min read',
    date: 'November 2026',
    published: '2026-11-15',
  },
  {
    slug: 'generative-svg-line-art',
    title: 'Generative SVG line art that draws itself on scroll',
    description:
      'A harmonograph and a flow field in plain JavaScript, drawn stroke by stroke as the reader scrolls and timed to finish as they reach the middle of the screen.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-15',
  },
  {
    slug: 'animate-on-scroll-css',
    title: 'Animate on scroll with CSS only (no library, no JavaScript)',
    description:
      'Fade up, slide in, zoom, stagger and clip-path reveals on scroll in pure CSS, with an @supports fallback, reduced motion, and the one thing CSS cannot do.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '9 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'nextjs-scroll-animations',
    title: 'Scroll animations in Next.js (App Router): a practical guide',
    description:
      'Scroll animations in the Next.js App Router: where ‘use client’ goes, client islands, CSS-only effects, server HTML that shows, route changes and next/image.',
    tag: 'Framework Guide',
    tagColor: '#42b883',
    readTime: '11 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'react-scroll-animations',
    title: 'React scroll animations: CSS, Framer Motion or a hook?',
    description:
      'Four ways to animate on scroll in React: CSS view(), a useInView hook, Motion’s whileInView and useScroll, or components. The trade-offs, and which to pick.',
    tag: 'Comparison',
    tagColor: '#ff90e8',
    readTime: '10 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'locomotive-scroll-alternatives',
    title: 'Locomotive Scroll alternatives in 2026: Lenis, native CSS and more',
    description:
      'What Locomotive Scroll v5 does, and what replaces each job in 2026: Lenis or native scrolling, CSS view() timelines, sticky, and data-scroll mapped to each.',
    tag: 'Migration',
    tagColor: '#ef4444',
    readTime: '9 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'scroll-video-scrub',
    title: 'How to scrub a video on scroll (play video with scroll)',
    description:
      'Play a video with the scroll: map progress to currentTime, seek only on change, encode a keyframe every few frames, and handle iPhone and reduced motion.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '9 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'number-counter-animation',
    title: 'How to animate a number counter on scroll (CSS and JavaScript)',
    description:
      'Count a number up as it scrolls into view: a pure-CSS @property counter, a requestAnimationFrame count-up with easing, Intl formatting, and no layout jitter.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'css-cubic-bezier-easing',
    title: 'CSS cubic-bezier() easing explained, with curves to copy',
    description:
      'What the four numbers in CSS cubic-bezier() mean, the exact values behind ease and ease-in-out, curves to copy, springs in linear(), and the same curve in JS.',
    tag: 'Guide',
    tagColor: '#111',
    readTime: '9 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'scroll-image-sequence-animation',
    title: 'How to build an Apple-style scroll image sequence animation',
    description:
      'Turn a video into an image sequence, draw it on a canvas frame by frame as the page scrolls, Apple-style, and keep its memory and reduced motion in check.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'css-scroll-snap',
    title: 'CSS scroll snap: carousels and full-page sections',
    description:
      'Build a scroll snap carousel and full-page sections with scroll-snap-type and scroll-snap-align: buttons, the current slide, the keyboard, and phone heights.',
    tag: 'Guide',
    tagColor: '#111',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'parallax-scrolling-css',
    title: 'Parallax scrolling with CSS and JavaScript',
    description:
      'Move the layers of a scene at different speeds as the page scrolls: pure CSS on a scroll timeline, a small script for older browsers, and reduced motion.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'reading-progress-bar-css',
    title: 'How to make a reading progress bar with CSS',
    description:
      'A reading progress bar in pure CSS with animation-timeline, one for a single article, a ring, a small JavaScript fallback, and what screen readers need.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '7 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'svg-line-drawing-animation-css',
    title: 'How to animate an SVG line drawing with CSS',
    description:
      'Draw an SVG line by line with stroke-dasharray, stroke-dashoffset and pathLength="1": one path, several in order, a loop, reduced motion, and on scroll.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '7 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'css-scroll-driven-animations',
    title: 'CSS scroll-driven animations: animation-timeline and animation-range explained',
    description:
      'How animation-timeline and animation-range work: view() and scroll(), entry, exit, cover and contain, browser support, a fallback, and when you still need JS.',
    tag: 'Guide',
    tagColor: '#111',
    readTime: '8 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'text-animation-on-scroll',
    title: 'How to animate text on scroll with CSS and JavaScript',
    description:
      'Split a heading into words or letters, reveal them one by one as it scrolls in, scrub them with pure CSS, and keep the text whole for screen readers.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '7 min read',
    date: 'November 2026',
    published: '2026-11-13',
  },
  {
    slug: 'unslop-ai-looking-ui',
    title: 'Unslopping a site: 13 signs of AI-looking UI, fixed',
    description:
      'We checked this site against heydamir/unslop’s 60 signs of AI-looking UI: the 13 we had, how each was fixed, and what changing colours taught us about contrast.',
    tag: 'Design',
    tagColor: '#0ea5e9',
    readTime: '7 min read',
    date: 'November 2026',
    published: '2026-11-07',
  },
  {
    slug: 'reduced-motion-scroll-animations',
    title: 'Reduced motion for scroll animations, effect by effect',
    description:
      'What prefers-reduced-motion should do to each scroll effect: reveals finish at once, snapping jumps, and scrubbing that follows the reader’s own scroll can stay.',
    tag: 'Accessibility',
    tagColor: '#8b5cf6',
    readTime: '6 min read',
    date: 'November 2026',
    published: '2026-11-06',
  },
  {
    slug: 'accessible-split-text-animation',
    title: 'Split-text animation a screen reader can read',
    description:
      'Animate a headline word by word without hiding it from screen readers: why an aria-label on a <p> breaks under ARIA 1.2, and the visually hidden copy that holds up.',
    tag: 'Accessibility',
    tagColor: '#8b5cf6',
    readTime: '5 min read',
    date: 'November 2026',
    published: '2026-11-06',
  },
  {
    slug: 'complete-guide-scroll-animations-2026',
    title: 'The complete guide to scroll animations in 2026',
    description:
      'Every scroll animation pattern — fade reveal, parallax, sticky pin, section snap, text split, video scrub, horizontal sections, CSS variables — with copy-paste code. 12 patterns, one library.',
    tag: 'Guide',
    tagColor: '#111',
    readTime: '15 min read',
    date: 'June 2026',
  },
  {
    slug: 'scroll-animation-performance',
    title: 'Scroll animation performance — native CSS vs JavaScript',
    description:
      'How svg-scroll-draw uses animation-timeline: view() for scroll animations with no per-frame JavaScript. When native CSS wins, when JS wins, and how the eligibility check works.',
    tag: 'Performance',
    tagColor: '#22c55e',
    readTime: '8 min read',
    date: 'June 2026',
  },
  {
    slug: 'horizontal-scroll-sections',
    title: 'Horizontal scroll sections without GSAP — scrollHorizontal',
    description:
      'The Apple / Stripe product page pattern: vertical scroll drives horizontal movement. Built as a real case-study strip in five steps with scrollHorizontal, zero GSAP: React and plain-HTML files run in a browser, and the ways it goes wrong, measured.',
    tag: 'How-To',
    tagColor: '#60a5fa',
    readTime: '12 min read',
    date: 'June 2026',
  },
  {
    slug: 'replace-aos-scrollreveal',
    title: 'Replace AOS / ScrollReveal.js with one function call',
    description:
      'scrollReveal from svg-scroll-draw: 7 presets, stagger, custom easing, no data attributes, no config files. Drop-in replacement for AOS and ScrollReveal.js — fully typed, part of a larger platform.',
    tag: 'Migration',
    tagColor: '#ef4444',
    readTime: '6 min read',
    date: 'June 2026',
  },
  {
    slug: 'scroll-pin-without-gsap',
    title: 'Pin sections on scroll without GSAP — scrollPin',
    description:
      'How to pin any element at a viewport position while the page scrolls past it. Wrapper-based layout, zero layout shift, full lifecycle callbacks (onEnter/onLeave/onEnterBack/onLeaveBack). No GSAP. ~11 KB total.',
    tag: 'How-To',
    tagColor: '#f59e0b',
    readTime: '7 min read',
    date: 'June 2026',
  },
  {
    slug: 'scroll-animation-groups',
    title: 'Animate multiple elements on scroll — one call',
    description:
      'scrollAnimateGroup, scrollAnimateSequence, scrollParallaxGroup, scrollDrawGroup — the complete guide to fan-out, cascade, and parallax animations across multiple elements. Real-world patterns for pricing grids, hero sections, and feature lists.',
    tag: 'Patterns',
    tagColor: '#ffc900',
    readTime: '7 min read',
    date: 'June 2026',
  },
  {
    slug: 'vue-svelte-solid-v2',
    title: 'scrollAnimate in Vue 3, Svelte, and Solid.js — v2 framework guide',
    description:
      'Full guide to using svg-scroll-draw v2 APIs in Vue 3, Svelte, and Solid.js. Composables, use: actions, hooks, component wrappers — with copy-paste examples for scrollAnimate, scrollText, scrollCounter, and scrollVideo.',
    tag: 'Framework Guide',
    tagColor: '#42b883',
    readTime: '9 min read',
    date: 'June 2026',
  },
  {
    slug: 'replace-gsap-scrolltrigger',
    title: 'Replace GSAP ScrollTrigger with scrollAnimate',
    description:
      'Full migration guide: scrollAnimate covers the common ScrollTrigger use cases at about 4.4× smaller bundle size. Side-by-side code for fade/slide, parallax, counters, text reveals, and video scrubbing.',
    tag: 'Migration',
    tagColor: '#ef4444',
    readTime: '8 min read',
    date: 'June 2026',
  },
  {
    slug: '5-patterns-under-10-lines',
    title: '5 scroll animation patterns in under 10 lines',
    description:
      'Logo reveal, sketch diagram, typewriter, cinematic hero, and spring icon — five production-ready patterns each in 3 lines using svg-scroll-draw presets. No config, no GSAP.',
    tag: 'Patterns',
    tagColor: '#ffc900',
    readTime: '5 min read',
    date: 'June 2026',
  },
  {
    slug: 'scroll-path-morphing',
    title: 'Scroll-driven SVG path morphing with morphTo',
    description:
      'How to interpolate SVG path shapes as you scroll using the morphTo option. Path compatibility, use cases, combining with fade and strokeColor, and a full API reference.',
    tag: 'Deep Dive',
    tagColor: '#5865F2',
    readTime: '6 min read',
    date: 'June 2026',
  },
  {
    slug: 'native-css-svg-scroll-animations',
    title: 'Zero-JS SVG scroll animations with native CSS',
    description:
      'How svg-scroll-draw uses animation-timeline: view() to run SVG path animations from the browser’s scroll timeline — zero per-frame JavaScript, no scroll listeners.',
    tag: 'Performance',
    tagColor: '#22c55e',
    readTime: '7 min read',
    date: 'June 2026',
  },
  {
    slug: 'gsap-drawsvg-alternative',
    title: 'svg-scroll-draw vs GSAP DrawSVG',
    description:
      'Bundle size, licensing, side-by-side code, a full feature matrix, and a migration guide. The definitive comparison for developers choosing between the two.',
    tag: 'Comparison',
    tagColor: '#ff90e8',
    readTime: '6 min read',
    date: 'May 2026',
  },
];
