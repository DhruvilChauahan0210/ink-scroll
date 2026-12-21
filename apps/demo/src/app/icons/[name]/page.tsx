import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import '@/components/guides.css';
import '@/components/icons/icons.css';
import { toSvg } from 'svg-scroll-draw-icons';
import { seoTitle } from '../../_lib/seo';
import { SiteShell } from '@/components/site/SiteShell';
import { CodeBox } from '@/components/site/CodeBox';
import { IconPlayground } from '@/components/icons/IconPlayground';
import { MorphPairsLazy } from '@/components/icons/MorphPairsLazy';
import { pascal, sentence, titled } from '@/components/icons/snippets';
import { jsonLd, SITE_URL } from '@/lib/json-ld';
import {
  ICONS_PKG, LUCIDE_VERSION, TOP_ICONS, aliasOf, drawSteps, frameSvg, iconData, iconMeta, morphGroupOf, morphIconData, morphPairsOf, neighbours, relatedIcons, stepSvg,
} from '@/data/icons';

/**
 * One page per icon, from one template. The 200 most used are built with the
 * site; every other icon is rendered on its first visit and kept (the page is
 * static, so it is cached like a built one). An old Lucide name redirects to
 * the current one.
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return TOP_ICONS.map((m) => ({ name: m.name }));
}

type Props = { params: Promise<{ name: string }> };

/** At most 60 characters, the site's limit: shorter forms for long names. */
function title(name: string) {
  const t = titled(name);
  return [`${t} Icon, Animated: React, Vue, Svelte`, `${t} Icon, Animated`, `${t} Icon`].find((x) => x.length <= 60) ?? `${t} Icon`;
}
/** A list for prose: `a`, `a or b`, `a, b or c`. */
const list = (words: string[], last: string) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${last} ${words[words.length - 1]}`);
/** The icons it morphs into, for prose: `x`, `x or arrow-left`. */
const morphNames = (name: string) => list(morphPairsOf(name).map(([, b]) => b), 'or');

/** 50–160 characters. */
function description(name: string) {
  const to = morphNames(name);
  const candidates = [
    ...(to ? [`The ${name} icon, drawn stroke by stroke, and morphing into ${to}. Copy it for React, Vue, Svelte or HTML; same props as lucide-react.`,
      `The ${name} icon, drawn stroke by stroke and morphing into ${to}, for React, Vue, Svelte or HTML.`] : []),
    `The ${name} icon, drawn stroke by stroke as it comes into view, on hover or click. Copy it for React, Vue, Svelte or HTML; same props as lucide-react.`,
    `The ${name} icon, drawn stroke by stroke as it comes into view, on hover or click, for React, Vue, Svelte or HTML.`,
  ];
  return candidates.find((d) => d.length <= 160) ?? candidates[candidates.length - 1];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  if (!iconMeta(name)) return {};
  const t = title(name);
  const d = description(name);
  return {
    title: seoTitle(t),
    description: d,
    keywords: [
      `${name.replace(/-/g, ' ')} icon`, `animated ${name.replace(/-/g, ' ')} icon`, `${pascal(name)} lucide`, 'animated icons', 'lucide react animated',
      ...morphPairsOf(name).map(([a, b]) => `${a.replace(/-/g, ' ')} to ${b.replace(/-/g, ' ')} animation`),
    ],
    alternates: { canonical: `/icons/${name}` },
    // The /icons image, prerendered once: a per-icon image was rendered on every
    // request for 2,199 pages and counted against Vercel's Fast Origin Transfer.
    openGraph: { title: t, description: d, url: `${SITE_URL}/icons/${name}`, images: [{ url: '/icons/opengraph-image', width: 1200, height: 630, alt: 'Animated icons, Lucide-compatible' }] },
    twitter: { card: 'summary_large_image', title: t, description: d },
  };
}

const FRAMES = [0.25, 0.5, 0.75, 1];

export default async function IconPage({ params }: Props) {
  const { name } = await params;
  const current = aliasOf(name);
  if (current) permanentRedirect(`/icons/${current}`);
  const meta = iconMeta(name);
  const icon = iconData(name);
  if (!meta || !icon) notFound();

  const P = pascal(name);
  const steps = drawSteps(icon, meta.tiers);
  const related = relatedIcons(name);
  const [prev, next] = neighbours(name);
  const svg = toSvg(icon);
  const strokes = icon.node.length;
  const pairs = morphPairsOf(name);
  const morphIcon = pairs.length ? morphIconData(name) : undefined;

  const JSON_LD = {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: `${sentence(name)} icon`,
    description: description(name),
    url: `${SITE_URL}/icons/${name}`,
    encodingFormat: 'image/svg+xml',
    license: 'https://lucide.dev/license',
    keywords: meta.tags.join(', '),
  };

  return (
    <SiteShell active="/icons" crumbs={[['Icons', '/icons'], [sentence(name), `/icons/${name}`]]} kicker="icons / your turn" cta={{ href: '/icons', label: 'All icons' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(JSON_LD) }} />
      <div className="guide">
        <header className="pg-head">
          <p className="pg-kicker">
            <span><Link href="/icons">icons</Link> / {name}</span>
            <span>{meta.tuned ? <b>order reviewed by hand</b> : 'order from the rules'}</span>
          </p>
          <h1 className="pg-title">{P}</h1>
          <p className="pg-lede">
            Lucide’s {name} icon, drawn stroke by stroke: {strokes === 1 ? 'one stroke' : `${strokes} strokes`} in {steps.length === 1 ? 'one step' : `${steps.length} steps`}.
            Same name and props as lucide-react, so <code>{P}</code> from <code>lucide-react</code> becomes <code>{P}</code> from{' '}
            <code>{ICONS_PKG}/react</code>.
          </p>
        </header>

        <div className="gd-body" style={{ display: 'block' }}>
          <IconPlayground icon={icon} pkg={ICONS_PKG} />
          <CodeBox file="terminal">{`npm install ${ICONS_PKG}`}</CodeBox>
          <p className="gd-p">
            Draw any SVG like this, not just icons, with <Link href="/docs" className="underline">svg-scroll-draw</Link>,
            the library these icons are built on: logos, illustrations, charts and handwriting, on scroll.
          </p>
        </div>

        {pairs.length ? (
          <div className="gd-body" style={{ display: 'block' }}>
            <section className="gd-sec" aria-labelledby="morph">
              <p className="pg-kicker"><span>morph</span><span>{pairs.length === 1 ? 'one pair' : `${pairs.length} pairs`}</span></p>
              <h2 className="gd-h2" id="morph">{P} morphs into {list(pairs.map(([, b]) => pascal(b)), 'and')}</h2>
              <p className="gd-p">
                Stroke by stroke, along a correspondence worked out when the package is built: strokes that stay stay,
                moved ones slide, and new ones draw themselves in. Import {P} from
                {' '}<code>{ICONS_PKG}/react/morph</code> (or <code>/vue/morph</code>, <code>/svelte/morph</code>, <code>/solid/morph</code>, <code>/angular/morph</code>, <code>/morph</code>) and give
                it <code>morphTo</code>; <code>active</code> drives it from your own state, or a click toggles it. At rest it is
                Lucide’s static SVG, on the server too. In{' '}
                {list([...new Set(pairs.map(([a, b]) => morphGroupOf(a, b)).filter(Boolean))].map((g) => g!.toLowerCase()), 'and')};{' '}
                <Link href="/morphing-icons" className="underline">every morphing icon pair</Link>.
              </p>
              {morphIcon ? <MorphPairsLazy icon={morphIcon} pairs={pairs} pkg={ICONS_PKG} /> : null}
            </section>
          </div>
        ) : null}

        <div className="gd-body">
          <div className="gd-main">
            <section className="gd-sec" aria-labelledby="order">
              <p className="pg-kicker"><span>01 / draw order</span></p>
              <h2 className="gd-h2" id="order">How {P} draws</h2>
              <div className="ic-frames">
                {FRAMES.map((p) => (
                  <figure key={p}>
                    <span dangerouslySetInnerHTML={{ __html: frameSvg(icon, p) }} />
                    <figcaption>{Math.round(p * 100)}%</figcaption>
                  </figure>
                ))}
              </div>
              <ol className="ic-steps">
                {steps.map((s, k) => (
                  <li key={k}>
                    <span className="ic-step-art" dangerouslySetInnerHTML={{ __html: stepSvg(icon, k) }} />
                    <span className="gd-notes-n">{String(k + 1).padStart(2, '0')}</span>
                    <span>{s}.</span>
                  </li>
                ))}
              </ol>
              <p className="gd-p">
                {meta.tuned
                  ? `One of the ${TOP_ICONS.length} most used icons: its order was checked by hand.`
                  : 'Its order comes from the package’s rules: outline first, arrowheads after their shaft, strokes the way a hand writes them, circles from 12 o’clock.'}{' '}
                <Link href="/icons#order" className="underline">How the order is decided</Link>.
              </p>
            </section>

            <section className="gd-sec" aria-labelledby="names">
              <p className="pg-kicker"><span>02 / names</span></p>
              <h2 className="gd-h2" id="names">Import it by any of its names</h2>
              <p className="gd-p">
                Every name lucide-react exports for this icon works here too
                {meta.aliases.length ? `, including the older ${meta.aliases.length === 1 ? 'name' : 'names'} ${meta.aliases.join(', ')}` : ''}:
              </p>
              <p className="ic-chips">{meta.exports.map((e) => <code key={e}>{e}</code>)}</p>
              {meta.tags.length ? (
                <p className="gd-p">Search words: {meta.tags.join(', ')}.</p>
              ) : null}
            </section>

            <section className="gd-sec" aria-labelledby="svg">
              <p className="pg-kicker"><span>03 / svg</span></p>
              <h2 className="gd-h2" id="svg">The static SVG</h2>
              <p className="gd-p">As Lucide renders it ({LUCIDE_VERSION}), and as the package renders it on the server before the draw starts.</p>
              <CodeBox file={`${name}.svg`}>{svg.replace(/></g, '>\n  <').replace(/\n {2}<\/svg>/, '\n</svg>')}</CodeBox>
            </section>

            {related.length ? (
              <section className="gd-sec" aria-labelledby="related">
                <p className="pg-kicker"><span>04 / related</span></p>
                <h2 className="gd-h2" id="related">Icons like {P}</h2>
                <ul className="ig-grid ic-related">
                  {related.map((m) => {
                    const d = iconData(m.name);
                    return (
                      <li key={m.name}>
                        <Link href={`/icons/${m.name}`} className="ig-cell">
                          {d ? <span dangerouslySetInnerHTML={{ __html: toSvg(d, { size: 28, strokeWidth: 1.75 }) }} /> : null}
                          <span className="ig-name">{m.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            <nav className="ic-pager" aria-label="Other icons">
              {prev ? <Link href={`/icons/${prev.name}`}>← {prev.name}</Link> : <span />}
              <Link href="/icons">All icons</Link>
              {next ? <Link href={`/icons/${next.name}`}>{next.name} →</Link> : <span />}
            </nav>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
