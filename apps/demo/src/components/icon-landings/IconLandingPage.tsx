import type { Metadata } from 'next';
import '@/components/compare/compare.css';
import '@/components/framework.css';
import '@/components/icons/icons.css';
import './icon-landings.css';
import Link from 'next/link';
import pkg from 'svg-scroll-draw-icons/package.json';
import { ArrowRight } from 'svg-scroll-draw-icons/react';
import { seoTitle } from '@/app/_lib/seo';
import { ICON_LANDINGS, iconLanding, type IconLanding } from '@/data/icon-landings';
import { ICON_SIZES } from '@/data/icon-sizes';
import { COMPETITORS } from '@/data/competitors';
import { HAND_ORDERED, ICON_COUNT, LUCIDE_VERSION, MORPH_GROUPS, MORPH_PAIRS, TOP_ICONS } from '@/data/icons';
import { jsonLd as serialiseJsonLd, SITE_URL } from '@/lib/json-ld';
import { SiteShell } from '@/components/site/SiteShell';
import { CodeBox } from '@/components/site/CodeBox';
import { CopyCommand } from '@/components/home/CopyCommand';
import { IconDemo } from './IconDemo';

const pad = (n: number) => String(n).padStart(2, '0');
const COUNT = ICON_COUNT.toLocaleString('en-US');
const INSTALL = `npm install ${pkg.name}`;
/** The most used icons, linked to their own pages. */
const POPULAR = TOP_ICONS.slice(0, 36).map((m) => m.name);

/** Prose with `backticks` set as inline code. */
function inline(text: string) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i} className="fw-code">{part}</code> : part));
}

export function iconLandingMetadata(slug: string): Metadata {
  const l = iconLanding(slug);
  const url = `${SITE_URL}/${l.slug}`;
  return {
    title: seoTitle(l.title),
    description: l.description,
    keywords: l.keywords,
    alternates: { canonical: `/${l.slug}` },
    openGraph: { type: 'article', title: l.title, description: l.description, url },
    twitter: { card: 'summary_large_image', title: l.title, description: l.description },
  };
}

/** Where a reader of this page goes next: the other two, the gallery, the framework's own page, the post. */
function nextPages(l: IconLanding) {
  const own: Record<IconLanding['fw'], { href: string; t: string; d: string }> = {
    react: { href: '/react-scroll-animation', t: 'React scroll animation', d: 'The library under the icons: draw any SVG, reveal, pin and split text on scroll, as components and hooks.' },
    vue: { href: '/vue-scroll-animation', t: 'Vue scroll animation', d: 'The library under the icons: ScrollDraw and its composables for any SVG of your own.' },
    svelte: { href: '/svelte-scroll-animation', t: 'Svelte scroll animation', d: 'The library under the icons: actions that draw any SVG of your own on scroll.' },
  };
  return [
    { href: '/icons', t: `All ${COUNT} icons`, d: 'Search them, see each draw, and copy its code for React, Vue, Svelte or HTML.' },
    ...ICON_LANDINGS.filter((o) => o.slug !== l.slug).map((o) => ({
      href: `/${o.slug}`,
      t: `Animated icons for ${o.name}`,
      d: `The same icons as ${o.from[0]} components: ${o.entry}.`,
    })),
    { href: '/blog/animate-lucide-icons-react', t: 'Animate Lucide icons in React', d: 'The walk-through: triggers, menu and theme morphs, reduced motion and what it costs.' },
    own[l.fw],
  ];
}

export function IconLandingPage({ slug }: { slug: string }) {
  const l = iconLanding(slug);
  const url = `${SITE_URL}/${l.slug}`;
  const short = l.name.toLowerCase();
  const pairs = MORPH_PAIRS.length;
  const lucide = COMPETITORS.lucideReact;

  const toc: [string, string][] = [
    ['switch', `From ${l.from[0]}`],
    ...l.samples.map((s): [string, string] => [s.id, s.heading]),
    ['pairs', `Morph pairs · ${pairs}`],
    ['popular', 'Popular icons'],
    ['size', 'Size'],
    ['faq', `Questions · ${l.faq.length}`],
    ['more', 'Keep going'],
  ];
  const n = (id: string) => pad(toc.findIndex(([t]) => t === id) + 1);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: l.title,
        description: l.description,
        url,
        datePublished: '2026-12-18',
        dateModified: '2026-12-18',
        author: { '@type': 'Person', name: 'Dhruvil Chauhan', url: 'https://github.com/DhruvilChauahan0210' },
        publisher: { '@type': 'Organization', name: 'svg-scroll-draw', url: SITE_URL },
        image: `${url}/opengraph-image`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      },
      {
        '@type': 'FAQPage',
        mainEntity: l.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };

  const sizeRows: [string, string, number][] = [
    [`${lucide.label} ${lucide.version}`, '<Check />, static', lucide.gzipKb],
    [`${lucide.label} ${lucide.version}`, 'ten icons, static', ICON_SIZES.lucideTen],
    [`${pkg.name} ${ICON_SIZES.version}`, l.fw === 'vue' ? 'Vue <Check />, drawing' : 'React <Check />, drawing', l.fw === 'vue' ? ICON_SIZES.vueOne : ICON_SIZES.reactOne],
    [`${pkg.name} ${ICON_SIZES.version}`, 'React, ten icons', ICON_SIZES.reactTen],
    [`${pkg.name} ${ICON_SIZES.version}`, 'React <Menu morphTo="x" />', ICON_SIZES.reactMorph],
  ];
  const widest = Math.max(...sizeRows.map((r) => r[2]));

  return (
    <SiteShell active={`/${l.slug}`} crumbs={[['Icons', '/icons'], [`${l.name} animated icons`, `/${l.slug}`]]} kicker={`icons / ${short}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }} />
      <div className="cmp fw il" style={{ '--fw': l.accent } as React.CSSProperties}>

        {/* ── Opening ────────────────────────────────────── */}
        <header className="pg-head cmp-head">
          <div>
            <p className="pg-kicker">
              <span>icons / <b>{short}</b></span>
              <span>{l.worksWith}</span>
            </p>
            <h1 className="pg-title cmp-title fw-title">
              Animated icons for {l.name}. <span className="dim">{l.headline}</span>
            </h1>
            <p className="pg-lede">{inline(l.intro)}</p>
            <div className="pg-actions">
              <CopyCommand command={INSTALL} />
              <Link href="/icons" className="btn" data-magnetic>All {COUNT} icons →</Link>
              <a href="#menu" className="btn" data-magnetic>Menu to X →</a>
            </div>
            <dl className="pg-facts">
              <div><dt>Icons</dt><dd>{COUNT}</dd></div>
              <div><dt>Morph pairs</dt><dd>{pairs}</dd></div>
              <div><dt>Triggers</dt><dd>7</dd></div>
              <div><dt>Lucide</dt><dd>{LUCIDE_VERSION}</dd></div>
            </dl>
          </div>
          <aside aria-label={`Live: the icons in ${l.name}`}>
            <IconDemo framework={l.name} />
          </aside>
        </header>

        <div className="cmp-body">
          <nav className="cmp-toc" aria-label="On this page">
            <p className="cmp-toc-h">on this page</p>
            {toc.map(([id, label], i) => (
              <a key={id} href={`#${id}`} className="cmp-toc-a"><span>{pad(i + 1)}</span>{label}</a>
            ))}
          </nav>
          <div className="cmp-main">

            {/* ── The switch ─────────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="switch">
              <div className="tb"><span className="tb-n">{n('switch')}</span><span>switch</span></div>
              <h2 id="switch" className="cmp-h2">From {l.from.join(' or ')} in one line</h2>
              <CodeBox file="terminal">{INSTALL}</CodeBox>
              <CodeBox file={l.fw === 'react' ? 'App.tsx' : l.fw === 'vue' ? 'App.vue' : 'App.svelte'}>{l.migrate}</CodeBox>
              {l.migrateNote.map((p, i) => (
                <p key={i} className="cmp-p">{inline(p)}</p>
              ))}
            </section>

            {/* ── The samples ────────────────────────────────── */}
            {l.samples.map((s) => (
              <section key={s.id} className="cmp-sec" aria-labelledby={s.id}>
                <div className="tb"><span className="tb-n">{n(s.id)}</span><span>{s.k}</span></div>
                <h2 id={s.id} className="cmp-h2">{s.heading}</h2>
                {s.body.map((p, i) => (
                  <p key={i} className="cmp-p">{inline(p)}</p>
                ))}
                <CodeBox file={s.file}>{s.code}</CodeBox>
                {s.pair ? (
                  <p className="cmp-small">
                    The pair on its own page, drawn large with the code for every framework:{' '}
                    <Link href={`/icons/${s.pair[0]}#morph`}>{s.pair[0]} ↔ {s.pair[1]} →</Link>
                  </p>
                ) : null}
              </section>
            ))}

            {/* ── Every pair ─────────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="pairs">
              <div className="tb"><span className="tb-n">{n('pairs')}</span><span>morph pairs</span></div>
              <h2 id="pairs" className="cmp-h2">Every pair that morphs</h2>
              <p className="cmp-p">
                {pairs} pairs, each working both ways: import either icon from{' '}
                <code className="fw-code">{l.morphEntry}</code> and give it the other as{' '}
                <code className="fw-code">{l.fw === 'vue' ? 'morph-to' : 'morphTo'}</code>. Which stroke becomes which is
                worked out when the package is built. Only the icons you import from{' '}
                <code className="fw-code">/morph</code> carry the morph code, each with its own pairs; the rest stay the
                size they were. <Link href="/morphing-icons">Every pair with what it is for →</Link>
              </p>
              {MORPH_GROUPS.map(([g, ps]) => (
                <div key={g}>
                  <h3 className="il-pairs-h">{g} <span>{ps.length}</span></h3>
                  <ul className="il-pairs">
                    {ps.map(([a, b]) => (
                      <li key={`${a}-${b}`}>
                        <Link href={`/icons/${a}`}>{a}</Link>
                        <span className="il-arrow"> ↔ </span>
                        <Link href={`/icons/${b}`}>{b}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            {/* ── Popular icons ──────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="popular">
              <div className="tb"><span className="tb-n">{n('popular')}</span><span>popular</span></div>
              <h2 id="popular" className="cmp-h2">The icons apps use most</h2>
              <p className="cmp-p">
                Each has its own page: drawn large, its draw order step by step, and its {l.name} code. The order
                follows rules, outline first, details after, dots last; {HAND_ORDERED.length} icons have one written by hand.
              </p>
              <p className="il-chips">
                {POPULAR.map((name) => (
                  <Link key={name} href={`/icons/${name}`}>{name}</Link>
                ))}
                <Link href="/icons#every" className="is-all">all {COUNT} →</Link>
              </p>
            </section>

            {/* ── Size ───────────────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="size">
              <div className="tb"><span className="tb-n">{n('size')}</span><span>size</span></div>
              <h2 id="size" className="cmp-h2">What the drawing costs</h2>
              <p className="cmp-p">
                A static icon is cheaper, and the table says by how much. The difference is one shared runtime, paid once
                however many icons you use: each further icon adds well under a tenth of a kilobyte.
                {l.fw === 'svelte'
                  ? ' The Svelte components compile into your own bundle, so the React and Vue figures are the closest guide.'
                  : null}
              </p>
              <table className="ig-table il-size">
                <thead>
                  <tr><th scope="col">Package</th><th scope="col">Import</th><th scope="col">KB gzipped</th></tr>
                </thead>
                <tbody>
                  {sizeRows.map(([p, what, kb], i) => (
                    <tr key={i}>
                      <td>{p}</td>
                      <td><code>{what}</code></td>
                      <td>
                        <span className="il-bar-w"><span className="il-bar-f" style={{ width: `${(kb / widest) * 100}%` }} /></span>
                        {kb.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="cmp-small">
                Bundled with esbuild (minified, tree-shaken, the framework external), gzip level 9, measured{' '}
                {ICON_SIZES.measuredOn}. Re-measure with the package’s <code>npm run size</code>.
              </p>
            </section>

            <div className="cmp-note">
              <div className="tb"><span className="tb-n">!</span><span>worth knowing</span></div>
              <p className="cmp-note-body">{inline(l.note)}</p>
            </div>

            {/* ── Questions ──────────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="faq">
              <div className="tb"><span className="tb-n">{n('faq')}</span><span>questions</span></div>
              <h2 id="faq" className="cmp-h2">{l.name} icon questions</h2>
              <div className="cmp-faq">
                {l.faq.map((item, i) => (
                  <div key={item.q} className="cmp-q">
                    <span className="cmp-q-n">Q{i + 1}</span>
                    <div>
                      <h3 className="cmp-q-t">{item.q}</h3>
                      <p className="cmp-p">{item.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── Keep going ─────────────────────────────────── */}
            <section className="cmp-sec" aria-labelledby="more">
              <div className="tb"><span className="tb-n">{n('more')}</span><span>keep going</span></div>
              <h2 id="more" className="cmp-h2">Keep going</h2>
              <div className="ex-rel-list">
                {nextPages(l).map((o, i) => (
                  <Link key={o.href} href={o.href} className="ex-rel-row">
                    <span className="ex-rel-n">{pad(i + 1)}</span>
                    <span>
                      <span className="ex-rel-t">{o.t}</span>
                      <span className="ex-rel-d">{o.d}</span>
                    </span>
                    {/* Rendered by this Server Component: the arrow redraws when the row is hovered or focused. */}
                    <span className="ex-rel-go il-go" aria-hidden="true">Open <ArrowRight trigger="hover" size={14} /></span>
                  </Link>
                ))}
              </div>
              <p className="cmp-small">
                The icon shapes are Lucide’s ({LUCIDE_VERSION}), used under its ISC licence; the drawing code is MIT.
                Lucide-compatible, not affiliated with or endorsed by Lucide.
              </p>
            </section>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
