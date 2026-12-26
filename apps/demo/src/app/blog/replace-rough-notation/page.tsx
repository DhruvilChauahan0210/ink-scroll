import type { Metadata } from 'next';
import Link from 'next/link';
import { seoTitle } from '../../_lib/seo';
import { BlogArticle, Section, Code, Callout, Table, Mark, Figure, Closing } from '@/components/blog/BlogArticle';
import { AnnotateDemo } from '@/components/AnnotateDemo';
import { COMPETITORS, SELF, SELF_ENTRIES } from '@/data/competitors';
import { VERSUS } from '@/data/versus';

// Searches this post is for: "rough-notation alternative", "react-rough-notation
// alternative", "rough notation on scroll", "animated underline on scroll",
// "highlight text on scroll animation", "migrate from rough-notation". The
// comparison page (/vs-rough-notation) is the matrix; this is the walk-through.
// The React, Vue and Svelte files are mounted by
// scripts/test-framework-samples.mjs, which scrolls to each and checks every
// annotation drew.
const SLUG = 'replace-rough-notation';
const TITLE = 'Replace rough-notation: Annotations That Draw on Scroll';
const DESCRIPTION =
  'Move from rough-notation or react-rough-notation in one import, keep every annotate() call, then draw underlines, circles and highlights as the reader scrolls.';
const URL = `https://svg-scroll-draw.vercel.app/blog/${SLUG}`;
const SITE = 'https://svg-scroll-draw.vercel.app';
const RN = COMPETITORS.roughNotation;
const VS = VERSUS.find((v) => v.slug === 'vs-rough-notation')!;

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'rough-notation alternative',
    'react-rough-notation alternative',
    'rough notation scroll',
    'migrate from rough-notation',
    'animated underline on scroll',
    'highlight text on scroll animation',
    'hand-drawn annotation react',
    'rough notation vue',
  ],
  alternates: { canonical: `/blog/${SLUG}` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: 'A maintained rough-notation alternative that draws on scroll',
  description: DESCRIPTION,
  url: URL,
  datePublished: '2026-12-18',
  dateModified: '2026-12-18',
  author: { '@type': 'Person', name: 'Dhruvil Chauhan', url: 'https://github.com/DhruvilChauahan0210' },
  publisher: { '@type': 'Organization', name: 'svg-scroll-draw', url: SITE },
  image: `${URL}/opengraph-image`,
  mainEntityOfPage: { '@type': 'WebPage', '@id': URL },
};

const SWITCH = `- import { annotate, annotationGroup } from 'rough-notation';
+ import { annotate, annotationGroup } from 'svg-scroll-draw/annotate';

  const a1 = annotate(document.querySelector('#price'), { type: 'circle', color: '#e11d48' });
  const a2 = annotate(document.querySelector('#claim'), { type: 'highlight', color: '#fde047' });
  annotationGroup([a1, a2]).show();`;

const MIGRATE = `npx svg-scroll-draw migrate --dry-run   # list what would change
npx svg-scroll-draw migrate             # change it`;

const SCRIPT_TAG = `- <script src="https://unpkg.com/rough-notation/lib/rough-notation.iife.js"></script>
+ <script src="https://unpkg.com/svg-scroll-draw/dist/cdn/annotate.global.js"></script>
  <script>
    RoughNotation.annotate(document.querySelector('#price'), { type: 'circle' }).show();
  </script>`;

const ON_SCROLL = `import { annotate } from 'svg-scroll-draw/annotate';

// Drawn as the line comes up the page, undrawn as it goes back down.
annotate(document.querySelector('#claim'), { type: 'underline', scroll: true }).show();

// Its own window, and it stays drawn once drawn.
annotate(document.querySelector('#price'), {
  type: 'highlight',
  color: '#fde047',
  scroll: true,
  start: 'top 90%',
  end: 'top 55%',
  once: true,
}).show();

// The same wobble on every visit.
annotate(document.querySelector('#logo'), { type: 'box', seed: 7 }).show();`;

const REACT_SWITCH = `- import { RoughNotation, RoughNotationGroup } from 'react-rough-notation';
+ import { RoughNotation, RoughNotationGroup } from 'svg-scroll-draw/annotate/react';`;

const PRICING = `'use client';
import { RoughNotation, RoughNotationGroup } from 'svg-scroll-draw/annotate/react';

export default function Pricing() {
  return (
    <RoughNotationGroup show>
      <p>
        One plan, <RoughNotation type="underline" color="#e11d48">every feature</RoughNotation>, and{' '}
        <RoughNotation type="circle" color="#e11d48" padding={6}>no seat limits</RoughNotation>.
      </p>
    </RoughNotationGroup>
  );
}`;

const CLAIM = `'use client';
import { Annotate } from 'svg-scroll-draw/annotate/react';

export default function Claim() {
  return (
    <h2>
      Ship it <Annotate type="highlight" color="#fde047" scroll once>this week</Annotate>,
      not <Annotate type="strike-through" color="#e11d48" scroll>this quarter</Annotate>.
    </h2>
  );
}`;

const VUE = `<script setup>
import { Annotate } from 'svg-scroll-draw/annotate/vue';
</script>

<template>
  <p>
    Keep it <Annotate type="underline" color="#e11d48" scroll>forever</Annotate>,
    and pay <Annotate type="circle" :padding="6" show>once</Annotate>.
  </p>
</template>`;

const SVELTE = `<script>
  import { annotateAction } from 'svg-scroll-draw/annotate/svelte';
</script>

<p>
  Keep it <span use:annotateAction={{ type: 'underline', color: '#e11d48', scroll: true }}>forever</span>,
  and pay <span use:annotateAction={{ type: 'box', show: true }}>once</span>.
</p>`;

/** A matrix cell: a drawn mark for yes / no / partly, else the value as written. */
const cell = (v: boolean | string) => (v === true ? <Mark ok /> : v === false ? <Mark ok={false} /> : v === 'partial' ? <Mark ok={null} /> : v);

export default function Page() {
  return (
    <BlogArticle
      slug={SLUG}
      jsonLd={articleJsonLd}
      tags={['rough-notation', 'React', 'Vue', 'Svelte']}
      title={<>A maintained <span className="ba-nw">rough-notation</span> alternative <span className="ba-nw">that draws on scroll</span></>}
      lede={
        <>
          rough-notation puts hand-drawn underlines, boxes, circles and highlights on text, and its last release, {RN.version},
          is from {new Date(RN.lastPublish!).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}. It still
          works. This post moves a project off it without rewriting a call: one import, then the thing it never did,
          annotations that draw as the reader scrolls. React’s <code>&lt;RoughNotation&gt;</code>, Vue and Svelte come
          along.
        </>
      }
      facts={[
        { k: 'svg-scroll-draw/annotate', v: `${SELF_ENTRIES.annotate} KB` },
        { k: 'rough-notation', v: `${RN.gzipKb} KB` },
        { k: 'Types', v: '7, the same' },
        { k: 'Since', v: `svg-scroll-draw ${SELF.version}` },
      ]}
      further={[
        { href: '/vs-rough-notation', label: 'svg-scroll-draw vs rough-notation', blurb: 'The full matrix, measured sizes, and where rough-notation is still the better pick.' },
        { href: '/docs#annotate', label: 'annotate() in the docs', blurb: 'Every option, the wrappers, and the script-tag build.' },
        { href: '/blog/replace-aos-scrollreveal', label: 'The same move, for AOS and ScrollReveal', blurb: 'Drop-ins that keep your data-aos markup and reveal() calls.' },
      ]}
    >
      <Figure n={1} caption="the seven types on one sentence, on scroll or played as a group with show(): switch between them">
        <AnnotateDemo />
      </Figure>

      <Section id="switch" k="one import" title="The switch is one import">
        <p>
          <code>svg-scroll-draw/annotate</code> exports rough-notation’s <code>annotate</code> and{' '}
          <code>annotationGroup</code> with its config, its defaults and its TypeScript names. Point the import at it and
          the rest of the file stays as it is:
        </p>
        <Code file="terminal">npm i svg-scroll-draw</Code>
        <Code file="annotations.js">{SWITCH}</Code>
        <p>
          The seven types are all there (underline, box, circle, highlight, strike-through, crossed-off and bracket), and
          so are <code>padding</code>, <code>iterations</code>, <code>multiline</code>, <code>brackets</code>,{' '}
          <code>rtl</code>, <code>animationDuration</code> and the live style fields: setting{' '}
          <code>a.color</code> on a showing annotation redraws it, as before. <code>show()</code>,{' '}
          <code>hide()</code>, <code>remove()</code> and <code>isShowing()</code> behave the same, down to the quirk that{' '}
          <code>isShowing()</code> is true again after <code>remove()</code>.
        </p>
        <p>For a whole project, the CLI makes the edit in every file and swaps the dependency in package.json:</p>
        <Code file="terminal">{MIGRATE}</Code>
        <p>It also rewrites the script tag, for pages without a bundler. The global is the same:</p>
        <Code file="index.html">{SCRIPT_TAG}</Code>
      </Section>

      <Section id="scroll" k="scroll: true" title="Draw an annotation as the reader scrolls">
        <p>
          rough-notation draws over a fixed time once <code>show()</code> is called, so the usual pattern is an
          IntersectionObserver that calls it when the text comes into view, and by the time anyone looks the mark is often
          finished. Add <code>scroll: true</code> and the stroke follows the scroll position instead: it starts when the
          text’s top passes <code>start</code> (<code>&apos;top 85%&apos;</code>) and is whole when its centre reaches{' '}
          <code>end</code> (the middle of the screen). Scrolling back undraws it, unless <code>once</code> is set.
        </p>
        <Code file="scroll.js">{ON_SCROLL}</Code>
        <p>
          <code>seed</code> is the other addition. rough-notation picks new random strokes on every page load; with a seed
          the marks are the same on every visit, which also keeps screenshots and visual tests stable.{' '}
          <code>roughness</code> turns the wobble up or down, and <code>0</code> rules straight lines.
        </p>
      </Section>

      <Section id="react" k="react" title="react-rough-notation: change the import, keep the props">
        <p>
          The React entry exports <code>RoughNotation</code> and <code>RoughNotationGroup</code> with
          react-rough-notation’s props and defaults (<code>strokeWidth</code> 1, <code>customElement</code>,{' '}
          <code>animationDelay</code>, <code>order</code>, <code>getAnnotationObject</code>), so that import switches
          too:
        </p>
        <Code file="Pricing.tsx (diff)">{REACT_SWITCH}</Code>
        <Code file="Pricing.tsx">{PRICING}</Code>
        <p>
          Under their own names, <code>&lt;Annotate&gt;</code> and <code>&lt;AnnotateGroup&gt;</code> take every option
          above as a prop. <code>show</code> defaults to false, as in react-rough-notation, and to true with{' '}
          <code>scroll</code>, so a scroll-drawn mark needs nothing else:
        </p>
        <Code file="Claim.tsx">{CLAIM}</Code>
        <p>
          One difference worth knowing: these components build a new annotation when <code>type</code>,{' '}
          <code>multiline</code> or <code>rtl</code> changes, where react-rough-notation reads them once, on mount. For
          your own element, <code>useAnnotate(config)</code> returns a ref and the annotation.
        </p>
      </Section>

      <Section id="vue-svelte" k="vue · svelte" title="Vue and Svelte, in the same package">
        <p>
          rough-notation’s framework wrappers are separate packages by other authors. Here they ship with the
          annotations: a component for Vue 3, wrapping its slot in a <code>&lt;span&gt;</code> (or <code>tag</code>)…
        </p>
        <Code file="Pitch.vue">{VUE}</Code>
        <p>…and an action for Svelte, on an element you already have:</p>
        <Code file="Pitch.svelte">{SVELTE}</Code>
        <p>
          Both take the same options, <code>show</code> included. To play several in turn, pass the annotations they
          make to <code>annotationGroup()</code>: the Vue component emits <code>init</code> with each one.
        </p>
      </Section>

      <Section id="compare" k="compare" title="How it compares">
        <Table
          first="plain"
          head={['', 'svg-scroll-draw/annotate', `rough-notation ${RN.version}`]}
          rows={VS.rows.map((r) => [r.feature, cell(r.us), cell(r.them)])}
          caption={<>From the <Link href="/vs-rough-notation">comparison page</Link>; sizes gzip level 9, the annotate entry on its own.</>}
        />
        <p>
          The browser suite runs rough-notation {RN.version} beside the drop-in on the same page with the same calls, and
          requires the same svg in the same place, the same number of strokes with the same attributes, marks within a few
          pixels, and each annotation starting and finishing at the same moments.
        </p>
        <Callout k="not identical">
          The strokes are not rough.js’s. They come from this library’s own seeded pen wobble, so the marks look alike
          but a side-by-side shows two hands. If the exact rough.js look matters, or your annotations are finished and
          never change, rough-notation is MIT and keeps working: stay on it.
        </Callout>
      </Section>

      <Section id="details" k="details" title="What else changes, on purpose">
        <p>
          Under <code>prefers-reduced-motion: reduce</code> every annotation is shown finished, also when the setting is
          turned on mid-draw. The svg is marked <code>aria-hidden</code>, since it is decoration: the words underneath
          carry the meaning. An annotation redraws where its text now is after a resize, a layout change around it, or a
          web font loading late. And nothing touches the DOM on import, so a server-rendered page can import it.
        </p>
      </Section>

      <Closing
        title="Keep the calls, add the scroll"
        lede={<>Change the import, or let the CLI change every one, then add <code>scroll: true</code> where a mark should follow the reader.</>}
        command="npx svg-scroll-draw migrate"
        links={[
          { href: '/vs-rough-notation', label: 'The full comparison' },
          { href: '/docs#annotate', label: 'annotate() reference' },
        ]}
      />
    </BlogArticle>
  );
}
