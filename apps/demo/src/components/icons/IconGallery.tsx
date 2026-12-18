'use client';
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { DrawIcon } from 'svg-scroll-draw-icons/react';
import { toSvg, type IconData } from 'svg-scroll-draw-icons';
import Link from 'next/link';
import { CopyButton } from '@/components/CopyButton';
import { LANGS, LANG_FILE, LANG_LABEL, pascal, snippet, type Lang } from './snippets';

/** One row of the search index: [name, aliases, rank in the top 200 or 0, Lucide's search tags]. */
export type IndexRow = [name: string, aliases: string, rank: number, tags: string];

type Mode = 'hover' | 'scroll' | 'loop';

const MODES: { key: Mode; label: string; note: string }[] = [
  { key: 'hover', label: 'Hover', note: 'Point at an icon to draw it' },
  { key: 'scroll', label: 'Scroll', note: 'Icons draw as they move up the screen' },
  { key: 'loop', label: 'Loop', note: 'Every icon on screen draws again and again' },
];

/** Cells rendered at once; "Show more" adds this many again. */
const PAGE = 120;

export function IconGallery({
  featured,
  index,
  pkg,
}: {
  /** The hand-reviewed icons, most used first, with their data. */
  featured: IconData[];
  /** Every icon's name and aliases, for search. */
  index: IndexRow[];
  pkg: string;
}) {
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());
  const [mode, setMode] = useState<Mode>('hover');
  const [limit, setLimit] = useState(featured.length);
  const [all, setAll] = useState<Map<string, IconData> | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string>(featured[0]?.name ?? 'check');
  const [lang, setLang] = useState<Lang>('react');
  const [replay, setReplay] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  const known = useMemo(() => {
    const m = new Map<string, IconData>();
    for (const i of featured) m.set(i.name, i);
    if (all) for (const [k, v] of all) m.set(k, v);
    return m;
  }, [featured, all]);

  // No query: the top 200 first, then (once loaded) every other icon A–Z.
  // A query: every icon whose name or alias contains it, best matches first.
  const names = useMemo(() => {
    if (!q) return index.filter((r) => r[2] > 0).sort((a, b) => a[2] - b[2]).map((r) => r[0]).concat(
      all ? index.filter((r) => r[2] === 0).map((r) => r[0]) : [],
    );
    const words = q.split(/\s+/);
    const score = (r: IndexRow) => {
      const hay = `${r[0]} ${r[1]} ${r[3]}`;
      if (!words.every((w) => hay.includes(w))) return -1;
      const inName = words.every((w) => r[0].includes(w) || r[1].includes(w));
      return (r[0] === q ? 1000 : 0) + (r[0].startsWith(q) ? 400 : 0) + (inName ? 300 : 0) + (r[2] ? 200 - r[2] / 10 : 0);
    };
    return index
      .map((r) => [r, score(r)] as const)
      .filter(([, s]) => s >= 0)
      .sort((a, b) => b[1] - a[1] || (a[0][0] < b[0][0] ? -1 : 1))
      .map(([r]) => r[0]);
  }, [q, index, all]);

  const shown = names.slice(0, limit);

  /** Every icon, in one chunk, only once the visitor searches or asks for more than the top 200. */
  const loadAll = () => {
    if (all || loading) return;
    setLoading(true);
    import('svg-scroll-draw-icons/all').then((m) => {
      setAll(new Map(Object.values(m.icons as Record<string, IconData>).map((i) => [i.name, i])));
      setLoading(false);
    });
  };

  const current = known.get(selected);
  const meta = index.find((r) => r[0] === selected);

  return (
    <div className="ig">
      <div className="ig-bar">
        <label className="ig-search">
          <span className="ig-search-k">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const v = e.target.value;
              setQuery(v);
              setLimit(v.trim() ? PAGE : featured.length);
              if (v.trim()) loadAll();
            }}
            placeholder={`${index.length.toLocaleString('en-US')} icons: arrow, user, chart…`}
            aria-label="Search icons"
            spellCheck={false}
          />
        </label>
        <div className="ig-modes" role="radiogroup" aria-label="How the grid draws">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={mode === m.key}
              className={mode === m.key ? 'is-on' : ''}
              onClick={() => setMode(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="ig-note">{MODES.find((m) => m.key === mode)!.note}. Click one for its code.</p>
      </div>

      <div className="ig-layout">
        <div>
          <p className="ig-count">
            {q
              ? `${names.length.toLocaleString('en-US')} ${names.length === 1 ? 'match' : 'matches'}`
              : all
                ? `All ${names.length.toLocaleString('en-US')} icons, the most used first`
                : `The ${featured.length} most used, each reviewed by hand`}
          </p>
          <ul className="ig-grid">
            {shown.map((name) => {
              const icon = known.get(name);
              return (
                <li key={name}>
                  <button
                    type="button"
                    className={`ig-cell${name === selected ? ' is-sel' : ''}`}
                    onClick={() => {
                      setSelected(name);
                      setReplay((n) => n + 1);
                      if (window.matchMedia('(max-width: 1099px)').matches) panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    }}
                    aria-label={name}
                    title={name}
                  >
                    {icon ? (
                      <DrawIcon
                        key={mode}
                        icon={icon}
                        trigger={mode}
                        size={28}
                        strokeWidth={1.75}
                        duration={mode === 'loop' ? 1100 : 700}
                        repeatDelay={900}
                        scrollStart="top 98%"
                        scrollEnd="top 72%"
                      />
                    ) : (
                      <span className="ig-wait" aria-hidden="true" />
                    )}
                    <span className="ig-name">{name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {names.length === 0 ? <p className="ig-empty">No icon matches “{query}”.</p> : null}
          {names.length > shown.length || (!q && !all) ? (
            <div className="ig-more">
              <button type="button" className="ig-btn" onClick={() => {
                  loadAll();
                  setLimit((l) => Math.max(l, featured.length) + PAGE);
                }} disabled={loading}>
                {loading ? 'Loading every icon…' : q || all ? `Show more (${(names.length - shown.length).toLocaleString('en-US')} left)` : `Show all ${index.length.toLocaleString('en-US')} icons`}
              </button>
            </div>
          ) : null}
        </div>

        <aside className="ig-panel" ref={panel} aria-live="polite">
          {current ? (
            <>
              <div className="ig-stage">
                <DrawIcon key={`${selected}-${replay}`} icon={current} trigger="mount" size={120} strokeWidth={1.5} duration={1200} />
              </div>
              <div className="ig-panel-head">
                <h2 className="ig-title">{pascal(selected)}</h2>
                <button type="button" className="ig-btn" onClick={() => setReplay((n) => n + 1)}>Draw again</button>
              </div>
              <p className="ig-meta">
                <code>{selected}</code>
                {meta?.[1] ? <span> · also {meta[1].split(' ').join(', ')}</span> : null}
                {meta?.[2] ? <span className="ig-badge">order reviewed by hand</span> : <span className="ig-badge is-auto">order from the rules</span>}
              </p>
              <div className="ig-tabs" role="tablist" aria-label="Framework">
                {LANGS.map((l) => (
                  <button key={l} type="button" role="tab" aria-selected={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLang(l)}>
                    {LANG_LABEL[l]}
                  </button>
                ))}
              </div>
              <div className="ig-code">
                <div className="ig-code-head">
                  <span>{LANG_FILE[lang]}</span>
                  <CopyButton text={snippet(lang, selected, pkg)} />
                </div>
                <pre tabIndex={0}><code>{snippet(lang, selected, pkg)}</code></pre>
              </div>
              <div className="ig-svg">
                <span>The static SVG, as Lucide renders it</span>
                <CopyButton text={toSvg(current)} />
              </div>
              <Link href={`/icons/${selected}`} className="ig-open">Open the {pascal(selected)} page →</Link>
            </>
          ) : (
            <p className="ig-note">Loading…</p>
          )}
        </aside>
      </div>
    </div>
  );
}
