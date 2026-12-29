import type { Metadata } from 'next';
import './home.css';
import { SmoothScroll } from '@/components/home/SmoothScroll';
import { HomeNav } from '@/components/home/HomeNav';
import { Magnetic } from '@/components/home/Magnetic';
import { Hero } from '@/components/home/Hero';
import { WorksWith } from '@/components/home/WorksWith';
import { UseCases } from '@/components/home/UseCases';
import { Caliber } from '@/components/home/Caliber';
import { Annotate } from '@/components/home/Annotate';
import { Balance } from '@/components/home/Balance';
import { Toolkit } from '@/components/home/Toolkit';
import { Gauges } from '@/components/home/Gauges';
import { Stack } from '@/components/home/Stack';
import { Migrate } from '@/components/home/Migrate';
import { LiveStats } from '@/components/home/LiveStats';
import { SignOff } from '@/components/home/SignOff';
import { Finale } from '@/components/home/Finale';
import { Journey, Stretch } from '@/components/home/journey/Journey';
import { PLATES } from '@/components/home/art/toolkit-art';
import { COMPETITORS, SELF } from '@/data/competitors';
import { EXAMPLE_COUNT } from '@/data/examples-index';
import { ICON_COUNT, MORPH_PAIRS } from '@/data/icons';
import { TOOLS } from '@/data/tools';
import { UNIT_TESTS, BROWSER_TESTS, BUDGET_KB } from '@/data/facts';
import { MORE } from '@/components/site/sitemap';
import { SiteIndex } from '@/components/site/SiteIndex';
import { jsonLd, SITE_URL } from '@/lib/json-ld';

export const metadata: Metadata = {
  alternates: { canonical: 'https://svg-scroll-draw.vercel.app' },
};

/** What the journey's signs say, all of it counted elsewhere. */
const FACTS = {
  examples: EXAMPLE_COUNT,
  tools: TOOLS.length,
  morphs: MORPH_PAIRS.length,
  icons: ICON_COUNT,
  kb: SELF.gzipKb,
  gsapKb: COMPETITORS.gsapStack.gzipKb,
  apis: Object.keys(PLATES).map((k) => `scroll${k[0].toUpperCase()}${k.slice(1)}`),
  frameworks: ['React', 'Next.js', 'Vue', 'Nuxt', 'Svelte', 'Solid', 'Angular', 'Astro'],
};

const GH = 'https://github.com/DhruvilChauahan0210/ink-scroll';
const NPM = 'https://www.npmjs.com/package/svg-scroll-draw';

/**
 * The site and the library. WebSite gives Google the site's name, so results
 * read "svg-scroll-draw" rather than the vercel.app host they are served from.
 */
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'svg-scroll-draw',
  alternateName: ['SVG Scroll Draw', 'svg scroll draw'],
  url: SITE_URL,
  inLanguage: 'en',
};

const APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#software`,
  name: 'svg-scroll-draw',
  description:
    `SVG line drawing on scroll with correct path lengths, stagger and morph. It runs on the browser's own scroll timeline (CSS animation-timeline: view()) where supported, and on a JavaScript engine elsewhere. Drop-in replacements for AOS, ScrollReveal and vivus, plus reveal, pin, snap, text, counters and video scrub. ${SELF.gzipKb} KB gzipped, zero dependencies, MIT.`,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  url: SITE_URL,
  downloadUrl: NPM,
  codeRepository: GH,
  license: 'https://opensource.org/licenses/MIT',
  softwareVersion: SELF.version,
  programmingLanguage: ['JavaScript', 'TypeScript'],
  author: { '@type': 'Person', name: 'Dhruvil Chauhan' },
  keywords:
    'scroll draw, svg scroll draw, svg line drawing, scroll draw animation, scroll draw library, scroll-driven animations, animation-timeline, aos alternative, scrollreveal alternative, vivus alternative, gsap alternative, svg, animation, scroll, javascript, react, vue, web animation',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

const JSON_LD = { '@context': 'https://schema.org', '@graph': [WEBSITE, APP] };


export default function HomePage() {
  return (
    <div className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSON_LD) }} />
      <SmoothScroll journey />
      <Magnetic />

      {/* ── Nav ──────────────────────────────────────────────────────── */}
      <HomeNav version={SELF.version} more={MORE} />

      <Journey facts={FACTS} />
      {/* Without scripts nothing drives: the stretches between chapters close up. */}
      <noscript><style>{'.home .jn, .home .jn-stretch { display: none; }'}</style></noscript>
      <main>
        {/* ── 00 Hero: the lettering sheet ────────────────────────────── */}
        <Hero gzipKb={SELF.gzipKb} unitTests={UNIT_TESTS} browserTests={BROWSER_TESTS} />

        <Stretch scene="shore" screens={2.4} />

        {/* ── 01 Use cases ─────────────────────────────────────────────── */}
        <section className="sec" aria-labelledby="uc-title">
          <div className="sec-head">
            <span className="label"><b>01</b> / what people draw</span>
            <div>
              <h2 id="uc-title" className="h2">If it’s a line, it can follow the scroll</h2>
              <p className="body">Signatures, maps, charts, product sketches, logos, diagrams — each one below is drawn by the library as you reach it. The ride between the chapters is custom code, made for this page only.</p>
            </div>
          </div>
          <UseCases />
          <WorksWith />
        </section>

        <Stretch scene="boards" screens={3} />

        {/* ── 02 Caliber (pinned) ──────────────────────────────────────── */}
        <section className="sec-cal" aria-label="A watch movement, drawn by scroll">
          <Caliber />
        </section>

        <Stretch scene="village" screens={1.6} />

        {/* ── 03 Proof sheet (pinned) ─────────────────────────────────── */}
        <section className="sec-cal" aria-labelledby="an-title">
          <Annotate />
        </section>

        <Stretch scene="pass" screens={3.2} />

        {/* ── 04 Against the incumbent: weighed on a balance (pinned) ──── */}
        <section className="sec-cal" aria-labelledby="bal-title">
          <Balance />
        </section>

        <Stretch scene="under" screens={5} />

        {/* ── 05 Toolkit: blueprint plates on a sideways rail (pinned) ─── */}
        <section className="sec-cal" data-live="rail" aria-labelledby="tk-title">
          <Toolkit />
        </section>

        <Stretch scene="under" screens={2.6} />

        {/* ── 06 Proof: the instrument panel ───────────────────────────── */}
        <Gauges unitTests={UNIT_TESTS} browserTests={BROWSER_TESTS} gzipKb={SELF.gzipKb} budgetKb={BUDGET_KB} />

        <Stretch scene="city" screens={2.4} />

        {/* ── 07 Your stack: a circuit board, inked by scroll ──────────── */}
        <section className="sec-cal" aria-labelledby="st-title">
          <Stack />
        </section>

        <Stretch scene="charge" screens={1.6} />

        {/* ── 08 Switching: the same plug, smaller insides ─────────────── */}
        <section className="sec-cal" aria-labelledby="mg-title">
          <Migrate />
        </section>

        <Stretch scene="toll" screens={1.6} />

        {/* ── 09 In the open: live GitHub + npm numbers ────────────────── */}
        <section className="sec-cal" aria-labelledby="lv-title">
          <LiveStats />
        </section>

        <Stretch scene="night" screens={2.2} />

        {/* ── Finale: a star drawn out of straight lines, and the ask ─── */}
        <div data-live="sky">
          <Finale />
        </div>

        <Stretch scene="night" screens={1.8} />

        {/* ── Sign-off: the page ends on a signed drawing sheet ────────── */}
        <SignOff version={SELF.version} gzipKb={SELF.gzipKb} unitTests={UNIT_TESTS} browserTests={BROWSER_TESTS} index={<SiteIndex sheet />} />
      </main>
    </div>
  );
}
