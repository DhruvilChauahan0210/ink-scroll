import type { Metadata } from 'next';
import '@/components/stack/stack.css';
import '@/components/linedraw/linedraw.css';
import '@/components/dashed/dashed.css';
import Link from 'next/link';
import { SELF } from '@/data/competitors';
import { seoTitle } from '../_lib/seo';
import { SiteShell } from '@/components/site/SiteShell';
import { jsonLd, SITE_URL } from '@/lib/json-ld';
import { CodeBox } from '@/components/site/CodeBox';
import { DashedLineGenerator } from '@/components/dashed/DashedLineGenerator';
import { DashMaskFigure } from '@/components/dashed/DashMaskFigure';
import { LOOKS, MOTIONS, SCROLL_END, SCROLL_START, SLUG, TRIGGERS } from '@/components/dashed/generate';
import { PRESETS } from '@/components/dashed/drawings';
import { C, Note, Sec, Toc } from '@/components/stack/parts';
import { ToolNextStep } from '@/components/tool-kit/ToolNextStep';

// Searches this page is for: "svg dashed line animation", "animate dashed line
// svg", "animated dotted line css", "draw dashed path on scroll". What it says
// of the browsers is what scripts/test-dashed-line.mjs checks in them.
const TITLE = 'SVG Dashed Line Animation: Draw It and Keep the Dashes';
const DESCRIPTION =
  'Make a dashed or dotted SVG line that draws itself and stays dashed. Set the dash, gap and timing, on load, in a loop or on scroll, and copy plain HTML and CSS.';

const BY_HAND = `<svg viewBox="0 0 480 40" fill="none">
  <mask id="pen" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="40">
    <path class="pen" d="M10 20H470" stroke="#fff" stroke-width="6" pathLength="1"/>
  </mask>
  <g mask="url(#pen)">
    <path d="M10 20H470" stroke="currentColor" stroke-width="4" stroke-dasharray="12 9"/>
  </g>
</svg>

<style>
  @media (prefers-reduced-motion: no-preference) {
    .pen { stroke-dasharray: 1 2; animation: draw 2.5s ease-in-out both; }
  }
  @keyframes draw { from { stroke-dashoffset: 1; } }
</style>`;

const TRAPS: { k: string; seen: string; does: string }[] = [
  {
    k: 'A horizontal or vertical line',
    seen: 'A mask’s default region is a share of the shape’s bounding box. A straight line’s box has no height or no width, so the region is empty and the line never shows.',
    does: 'Writes maskUnits="userSpaceOnUse" and a region with room for the stroke.',
  },
  {
    k: 'Two on one page',
    seen: 'Mask ids belong to the whole page. Two masks called “pen” both use the first one.',
    does: 'Gives the class, the ids and the keyframes a code made from your drawing and settings.',
  },
  {
    k: 'Several lines in one mask',
    seen: 'Where two lines cross, drawing the first uncovers a piece of the second.',
    does: 'Writes one mask per line. A line that crosses itself can still show a little of its second pass as the first goes by.',
  },
  {
    k: 'Round dots',
    seen: 'A round cap sticks out past the end of the path, so a mask with flat ends cuts the first dot in half. It also makes each dash longer and each gap shorter.',
    does: 'Gives the pen round ends too, and counts the caps in: the dash and gap you set are the ones you see.',
  },
  {
    k: 'The last dash',
    seen: 'A line is rarely a whole number of dashes long, so it ends on part of one, and a closed shape shows a seam.',
    does: 'Sets pathLength so the pattern fits the line exactly. Turn it off with “end on a whole dash”.',
  },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I animate a dashed line in SVG and keep it dashed?',
    a: 'Do not animate the dashed line itself. Put a solid copy of the path in a <mask>, apply the mask to the dashed path, and animate the copy’s stroke-dashoffset. Where the copy has drawn, the dashed line shows. The generator above writes that markup and CSS.',
  },
  {
    q: 'Why does my dashed line turn solid when I animate it?',
    a: 'The usual drawing trick sets stroke-dasharray to the length of the line, which replaces your dashes, and then animates stroke-dashoffset. A stroke has only one dash pattern, so it can be your dashes or the drawing, not both. A mask gives the drawing a second stroke to use.',
  },
  {
    q: 'How do I make the dashes move, like marching ants?',
    a: 'Choose flow. It moves stroke-dashoffset by exactly one dash and one gap, over and over, so there is no jump. It needs no mask. Choose both to draw the line while its dashes move.',
  },
  {
    q: 'How do I draw a dashed line on scroll?',
    a: `Choose on scroll. The CSS version ties the drawing to the page with a view timeline: it starts when the drawing’s top is ${SCROLL_START}% down the window and is done at ${SCROLL_END}%. A browser without scroll timelines shows the whole dashed line. The svg-scroll-draw tab does the same with a script, for those browsers too.`,
  },
  {
    q: 'How do I make a dotted line in SVG?',
    a: 'Set stroke-linecap="round" and a dash of 0: each dash is then only its two round ends, a circle as wide as the stroke. The gap in stroke-dasharray is measured from centre to centre, so it has to be larger than the stroke width. The generator adds that for you.',
  },
  {
    q: 'What happens with reduced motion?',
    a: 'Every animation is inside a prefers-reduced-motion: no-preference rule, so a visitor who asks for less motion sees the whole dashed line at once.',
  },
];

const TOC = [
  { id: 'generator', label: 'The generator' },
  { id: 'how', label: 'How the mask keeps the dashes' },
  { id: 'traps', label: `What goes wrong · ${TRAPS.length}` },
  { id: 'use', label: 'Use it in your project' },
  { id: 'faq', label: `Questions · ${FAQ.length}` },
];

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'svg dashed line animation', 'animate dashed line svg', 'animated dotted line', 'dashed line draw animation css',
    'svg dashed path animation', 'dashed line on scroll', 'stroke-dasharray animation', 'marching ants css', 'svg mask animation',
  ],
  alternates: { canonical: `/${SLUG}` },
  openGraph: { type: 'article', title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/${SLUG}` },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'SVG dashed line animation generator',
      url: `${SITE_URL}/${SLUG}`,
      description: DESCRIPTION,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any (runs in the browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isPartOf: { '@id': `${SITE_URL}/#software` },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
};

export default function SvgDashedLineAnimationPage() {
  return (
    <SiteShell active={`/${SLUG}`} crumbs={[['SVG dashed line animation', `/${SLUG}`]]} kicker="svg / your turn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSON_LD) }} />
      <div className="stk">

        <header className="pg-head stk-head">
          <div>
            <p className="pg-kicker">
              <span>tool / svg dashed line</span>
              <span>css · no javascript</span>
            </p>
            <h1 className="pg-title stk-title">SVG dashed line animation</h1>
            <p className="pg-lede">
              A dashed or dotted line that draws itself and stays dashed. Paste a path or start from a drawing, set the
              dash, the gap and the timing, and copy HTML and CSS that work as they are: on load, in a loop, or as the
              page scrolls.
            </p>
            <div className="pg-actions">
              <a href="#generator" className="btn btn-solid" data-magnetic>Open the generator ↓</a>
              <Link href="/svg-line-drawing-generator" className="btn" data-magnetic>Solid line drawing →</Link>
            </div>
            <dl className="pg-facts">
              <div><dt>Drawings</dt><dd>{PRESETS.length}</dd></div>
              <div><dt>Lines</dt><dd>{LOOKS.length}</dd></div>
              <div><dt>Motions</dt><dd>{MOTIONS.length}</dd></div>
              <div><dt>Starts</dt><dd>{TRIGGERS.length}</dd></div>
            </dl>
          </div>
          <DashMaskFigure />
        </header>

        <div className="stk-body">
          <Toc label="On this page" items={TOC} />
          <div className="stk-main">

            <Sec n={1} k="The tool" id="generator" title="Make your dashed line">
              <p className="stk-p">
                Draw uncovers the line from one end; flow moves the dashes along it; both does the two together. Short
                lines, such as an arrowhead, start solid. Nothing is uploaded: the SVG is read in your browser.
              </p>
              <DashedLineGenerator version={SELF.version} />
            </Sec>

            <Sec n={2} k="The technique" id="how" title="How the mask keeps the dashes">
              <p className="stk-p">
                A stroke has one dash pattern. The usual line drawing takes it: one dash as long as the line, pushed
                back with <C>stroke-dashoffset</C>, so a dashed line turns solid (fig. 1). Here the dashed line is not
                animated at all. A <C>{'<mask>'}</C> over it holds a solid white copy of the same path, and that copy is
                drawn the usual way. By hand, for one straight line:
              </p>
              <CodeBox file="dashed-line.html">{BY_HAND}</CodeBox>
            </Sec>

            <Sec n={3} k={`${TRAPS.length} traps`} id="traps" title="What goes wrong with a mask">
              <div className="ldg-ref-scroll" tabIndex={0} role="region" aria-label="What goes wrong with a mask">
                <table className="ldg-ref">
                  <thead><tr><th>Case</th><th>What happens</th><th>The generator</th></tr></thead>
                  <tbody>
                    {TRAPS.map((t) => (
                      <tr key={t.k}><td>{t.k}</td><td data-k="happens">{t.seen}</td><td data-k="generator">{t.does}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Sec>

            <Sec n={4} k="Next" id="use" title="Use it in your project">
              <ToolNextStep
                slug={SLUG}
                api="scrollDraw"
                docs="/docs#core-options"
                related={['svg-line-drawing-generator', 'svg-path-editor']}
              />
              <Note k="CSS only">
                The HTML + CSS and the SVG file need no package: only the svg-scroll-draw tab imports scrollDraw.
              </Note>
            </Sec>

            <Sec n={5} k={`${FAQ.length} questions`} id="faq" title="Dashed line questions">
              <div className="stk-faq">
                {FAQ.map((f, i) => (
                  <div key={f.q} className="stk-q">
                    <span className="stk-q-n">Q{i + 1}</span>
                    <div>
                      <h3 className="stk-q-t">{f.q}</h3>
                      <p className="stk-p">{f.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Sec>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
