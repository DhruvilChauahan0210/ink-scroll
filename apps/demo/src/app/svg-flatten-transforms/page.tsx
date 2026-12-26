import type { Metadata } from 'next';
import '@/components/stack/stack.css';
import '@/components/shape2path/shape2path.css';
import '@/components/flatten/flatten.css';
import Link from 'next/link';
import { SELF } from '@/data/competitors';
import { seoTitle } from '../_lib/seo';
import { SiteShell } from '@/components/site/SiteShell';
import { jsonLd, SITE_URL } from '@/lib/json-ld';
import { CodeBox } from '@/components/site/CodeBox';
import { FlattenFigure } from '@/components/flatten/FlattenFigure';
import { FlattenTransforms } from '@/components/flatten/FlattenTransforms';
import { flattenPath } from '@/components/flatten/flatten-path';
import { multiply, parseTransform, writeTransform } from '@/components/flatten/matrix';
import { parsePath, writeD } from '@/components/pathedit/path-data';
import { C, Note, Sec, Toc } from '@/components/stack/parts';
import { ToolNextStep } from '@/components/tool-kit/ToolNextStep';

// Searches this page is for: "flatten svg online", "svg remove transform
// online", "apply transform to svg path". Every number quoted below is written
// by the flattener's own functions, never typed by hand.
const TITLE = 'Flatten SVG Transforms Online: Remove transform From SVG';
const DESCRIPTION =
  'Paste an SVG and get the same picture with its transforms written into the coordinates: nested groups, rotate, skew, matrix, arcs. Runs in your browser.';

const SLUG = 'svg-flatten-transforms';

const flat = (d: string, transform: string) => writeD(flattenPath(parsePath(d).segs, parseTransform(transform)!, 3).segs);
const one = (...list: string[]) => writeTransform(list.map((t) => parseTransform(t)!).reduce(multiply));

const EX = {
  move: flat('M0 0 H80 V40', 'translate(10 20)'),
  turn: flat('M0 0 H80 V40', 'translate(10 20) rotate(30)'),
  arc: flat('M10 20 A10 5 0 0 1 30 20', 'rotate(90)'),
  skewArc: flat('M10 20 A10 10 0 0 1 30 20', 'skewX(30)'),
  nested: one('translate(10 20)', 'scale(2)', 'rotate(90)'),
  about: one('rotate(90 50 50)'),
};

const BEFORE_AFTER = `<!-- before -->
<g transform="translate(10 20)">
  <path d="M0 0 H80 V40" transform="rotate(30)"/>
</g>

<!-- after -->
<g>
  <path d="${EX.turn}"/>
</g>`;

const RULES: { el: string; after: string }[] = [
  { el: 'M L T C S Q', after: 'The same command, each point multiplied by the matrix. This is exact: a matrix moves a Bézier curve by moving its points.' },
  { el: 'H V', after: 'Kept when the transform only moves, scales or mirrors. Turned or skewed they are no longer level, so they become L.' },
  { el: 'A', after: 'Still one arc, with the radii and rotation of the new ellipse, and its sweep flag turned over by a mirror. Where rounding would move it off its place, it is cut into quarter turns.' },
  { el: 'm l h v c s q t a', after: 'Stay relative.' },
  { el: 'line, polyline, polygon', after: 'The same element with new points.' },
  { el: 'circle', after: 'A circle under any move, turn, mirror or even scale. Otherwise a path.' },
  { el: 'rect, ellipse', after: 'The same element when it is moved or scaled, also by different amounts each way. Turned, mirrored or skewed, a path.' },
  { el: 'stroke-width, dashes', after: 'Multiplied by the scale, when it is the same both ways.' },
];

const LEFT: { what: string; why: string }[] = [
  { what: 'A stretched or skewed stroke', why: 'The transform makes the line thicker one way than the other. One stroke-width cannot say that.' },
  { what: 'text, image, use, foreignObject', why: 'Letters, pixels and copies have no coordinates of their own to change.' },
  { what: 'clip-path, mask, filter', why: 'They are measured in the element’s own coordinates and would stay behind.' },
  { what: 'Gradients and patterns', why: 'A gradient with userSpaceOnUse and any pattern have a place of their own. A gradient fitted to the box follows a move or a scale, but not a turn.' },
  { what: 'defs, symbol, clipPath, mask, pattern, marker', why: 'What is in them is drawn where it is used, in that place’s coordinates.' },
  { what: 'A shape that a <use> also draws', why: 'The copy would move too.' },
  { what: 'Markers', why: 'Arrowheads are turned and sized by the transform. A plain move is fine.' },
  { what: 'Sizes in %, or set in CSS', why: 'A percentage depends on the space around the drawing, and CSS overrides new coordinates.' },
  { what: 'A transform on an <svg>', why: 'It turns about the middle of the box the page gives the <svg>, and not every browser takes one on a nested <svg>.' },
  { what: 'CSS transforms and animations', why: 'CSS replaces the attribute, and an animation starts from it. The group around one keeps its transform as well.' },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I remove a transform from an SVG path?',
    a: `Multiply every point of the path by the transform’s matrix, then delete the attribute. For translate(10 20) that is adding: M0 0 H80 V40 becomes ${EX.move}. With rotate(30) inside it, every point needs both coordinates, so H and V have to become L: ${EX.turn}. The tool above does this for the whole file, groups included.`,
  },
  {
    q: 'How are nested group transforms combined?',
    a: `By multiplying their matrices from the outside in. A shape with rotate(90), in a group with scale(2), in a group with translate(10 20), is drawn by ${EX.nested}. The order matters: turned the other way round, it lands somewhere else.`,
  },
  {
    q: 'What does rotate(90 50 50) mean as a matrix?',
    a: `A turn about the point 50 50: move that point to 0 0, turn, and move it back. As one matrix it is ${EX.about}.`,
  },
  {
    q: 'What happens to arcs?',
    a: `They stay arcs. Under a matrix an ellipse is another ellipse, so an arc needs new radii and a new rotation, not only a new end point. M10 20 A10 5 0 0 1 30 20 under rotate(90) becomes ${EX.arc}, and a circle’s arc, M10 20 A10 10 0 0 1 30 20, under skewX(30) becomes ${EX.skewArc}.`,
  },
  {
    q: 'Why are some transforms still there?',
    a: 'Because taking them out would change the picture. The most common one is an outline scaled more one way than the other, such as scale(2 1): its line is then twice as thick on the sides as on top, which no stroke-width can say. Each one left is in the list under the pictures with its reason. If the outline does not have to be a stroke, turn it into a filled shape in your drawing program first (Path › Stroke to Path in Inkscape, Object › Path › Outline Stroke in Illustrator).',
  },
  {
    q: 'How do I know the picture is the same?',
    a: 'The page draws both versions and compares them pixel by pixel, on white and on black, with the longer side at 1000 pixels. It counts every pixel that differs by more than an edge moving one pixel, and shows the largest difference in any single pixel. That second number is seldom 0 with circles, arcs or dashes: browsers draw those from a few curves close to the real one, and pick slightly different curves for the new numbers. The pictures are compared with animations stopped, and without fonts, images or stylesheets from other addresses, since an SVG shown as an image does not load them.',
  },
  {
    q: 'Is it safe to paste my SVG here?',
    a: 'Yes. It is read in your browser as data, and nothing is uploaded unless you open the result in StackBlitz. Both previews are shown as images, where a browser runs no script and no event handler and loads no outside link. The SVG you copy or download keeps everything you pasted, a script included. The page for StackBlitz is rebuilt from drawing elements only.',
  },
];

const TOC = [
  { id: 'flattener', label: 'The flattener' },
  { id: 'rules', label: 'What becomes of each command' },
  { id: 'left', label: `What is left, and why · ${LEFT.length}` },
  { id: 'why', label: 'Why flatten' },
  { id: 'use', label: 'Use it in your project' },
  { id: 'faq', label: `Questions · ${FAQ.length}` },
];

export const metadata: Metadata = {
  title: seoTitle(TITLE),
  description: DESCRIPTION,
  keywords: [
    'flatten svg', 'flatten svg online', 'flatten svg transforms', 'svg remove transform', 'svg remove transform online',
    'apply transform to svg path', 'svg bake transform', 'convert svg transform to coordinates', 'svg matrix to path',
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
      name: 'SVG transform flattener',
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

export default function SvgFlattenTransformsPage() {
  return (
    <SiteShell active={`/${SLUG}`} crumbs={[['Flatten SVG transforms', `/${SLUG}`]]} kicker="svg / your turn">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSON_LD) }} />
      <div className="stk">

        <header className="pg-head stk-head">
          <div>
            <p className="pg-kicker">
              <span>tool / svg transforms</span>
              <span>runs in your browser</span>
            </p>
            <h1 className="pg-title stk-title">Flatten SVG transforms</h1>
            <p className="pg-lede">
              Paste an SVG. Every <C>transform</C> on its groups and shapes is written into the coordinates, and the
              picture stays the same: both versions are drawn and compared here. Where a transform cannot go without
              changing the picture, it stays, and you see why.
            </p>
            <div className="pg-actions">
              <a href="#flattener" className="btn btn-solid" data-magnetic>Open the flattener ↓</a>
              <Link href="/svg-shape-to-path-converter" className="btn" data-magnetic>Shape to path →</Link>
            </div>
            <dl className="pg-facts">
              <div><dt>Transforms read</dt><dd>6</dd></div>
              <div><dt>Nesting</dt><dd>any depth</dd></div>
              <div><dt>Uploads</dt><dd>0</dd></div>
            </dl>
          </div>
          <FlattenFigure />
        </header>

        <div className="stk-body">
          <Toc label="On this page" items={TOC} />
          <div className="stk-main">

            <Sec n={1} k="The tool" id="flattener" title="Flatten an SVG">
              <p className="stk-p">
                The sample is a windmill with a turn inside a scale inside a move, a skewed shadow and a tilted cart. Its
                cloud is an outline stretched sideways, the one transform that has to stay. Ids, classes, titles and the
                viewBox are kept.
              </p>
              <FlattenTransforms version={SELF.version} />
            </Sec>

            <Sec n={2} k="The rules" id="rules" title="What becomes of each command">
              <p className="stk-p">
                All the transforms around a shape multiply into one matrix, the outer group’s first. The shape’s points
                go through that matrix, and the attribute is no longer needed.
              </p>
              <div className="s2p-scroll" tabIndex={0} role="region" aria-label="What becomes of each command">
                <table className="s2p-ref">
                  <thead><tr><th>Before</th><th>After</th></tr></thead>
                  <tbody>{RULES.map((r) => <tr key={r.el}><td>{r.el}</td><td>{r.after}</td></tr>)}</tbody>
                </table>
              </div>
              <CodeBox file="before-after.svg">{BEFORE_AFTER}</CodeBox>
              <Note k="Rounding">
                Each point is rounded once, from its exact place, so the error does not add up along a path of relative
                commands. Three decimals suit most drawings. A drawing with a tiny viewBox, such as 0 0 1 1, needs more.
              </Note>
            </Sec>

            <Sec n={3} k="The limits" id="left" title="What is left, and why">
              <p className="stk-p">
                Some transforms cannot be written as coordinates. If the group around such an element had a transform, the
                element takes it over as one matrix, so everything beside it can still be flattened.
              </p>
              <div className="s2p-scroll" tabIndex={0} role="region" aria-label="What is left, and why">
                <table className="s2p-ref">
                  <thead><tr><th>Left as it is</th><th>Why</th></tr></thead>
                  <tbody>{LEFT.map((r) => <tr key={r.what}><td className="flt-what">{r.what}</td><td>{r.why}</td></tr>)}</tbody>
                </table>
              </div>
              <Note k="Non-scaling strokes">
                A shape with <C>{'vector-effect="non-scaling-stroke"'}</C> can be flattened even when it is stretched. Its
                line is drawn after every transform, so its width was never affected.
              </Note>
            </Sec>

            <Sec n={4} k="The reasons" id="why" title="Why flatten">
              <p className="stk-p">
                <b className="s2p-b">To use the path somewhere else.</b> CSS <C>offset-path: path()</C> and{' '}
                <C>clip-path: path()</C>, a plotter or an icon font take the <C>d</C> string alone. A transform on the
                element, or on a group three levels up, is lost.
              </p>
              <p className="stk-p">
                <b className="s2p-b">To morph.</b> scrollDraw’s <C>morphTo</C> moves the numbers of one <C>d</C> to
                another. If one of the two was drawn in a moved or scaled group, it lands in the wrong place until both
                use the same coordinates.
              </p>
              <p className="stk-p">
                <b className="s2p-b">To animate the transform yourself.</b> A CSS <C>transform</C> replaces the attribute,
                so a shape placed by one jumps as the animation starts. Flattened, it starts where it was drawn.
              </p>
              <p className="stk-p">
                <b className="s2p-b">To edit by hand.</b> The numbers in the file are the ones in the viewBox.
              </p>
            </Sec>

            <Sec n={5} k="Next" id="use" title="Use it in your project">
              <ToolNextStep slug={SLUG} api="scrollDraw" docs="/docs#core-options" related={['svg-morph-generator', 'svg-shape-to-path-converter']} />
            </Sec>

            <Sec n={6} k={`${FAQ.length} questions`} id="faq" title="Questions about flattening">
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
