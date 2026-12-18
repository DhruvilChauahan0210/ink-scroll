'use client';
import { useState } from 'react';
import { MorphIcon } from 'svg-scroll-draw-icons/react/morph';
import * as M from 'svg-scroll-draw-icons/morph';
import type { IconData } from 'svg-scroll-draw-icons';
import { CopyButton } from '@/components/CopyButton';
import { LANGS, LANG_FILE, LANG_LABEL, morphSnippet, pascal, type Lang } from './snippets';

type Mode = 'click' | 'hover' | 'loop';
const MODES: { key: Mode; note: string }[] = [
  { key: 'click', note: 'Click a pair to morph it, and again to morph it back' },
  { key: 'hover', note: 'Point at a pair: it morphs while hovered' },
  { key: 'loop', note: 'Every pair morphs there and back' },
];

const data = (name: string) => (M as unknown as Record<string, IconData>)[pascal(name)];

/** Every morph pair, live, by group, with the code for the one picked. */
export function MorphGallery({ groups, pkg }: { groups: [string, [string, string][]][]; pkg: string }) {
  const [mode, setMode] = useState<Mode>('click');
  const [group, setGroup] = useState<string>('all');
  const [[a, b], setSelected] = useState<[string, string]>(groups[0][1][0]);
  const [lang, setLang] = useState<Lang>('react');
  const code = morphSnippet(lang, a, b, pkg);
  const total = groups.reduce((n, [, ps]) => n + ps.length, 0);
  const shown = group === 'all' ? groups : groups.filter(([g]) => g === group);
  /** Each pair's place in the whole list, to stagger the loop. */
  const place = new Map(groups.flatMap(([, ps]) => ps).map((p, i) => [p.join('--'), i]));

  return (
    <div className="im">
      <div className="ig-bar im-bar">
        <div className="ig-modes" role="radiogroup" aria-label="How the pairs morph">
          {MODES.map((m) => (
            <button key={m.key} type="button" role="radio" aria-checked={mode === m.key} className={mode === m.key ? 'is-on' : ''} onClick={() => setMode(m.key)}>
              {m.key}
            </button>
          ))}
        </div>
        <p className="ig-note">{MODES.find((m) => m.key === mode)!.note}. The code below is for the last one picked.</p>
      </div>
      <div className="ig-modes im-groups" role="radiogroup" aria-label="Which pairs">
        {[['all', total] as const, ...groups.map(([g, ps]) => [g, ps.length] as const)].map(([g, n]) => (
          <button key={g} type="button" role="radio" aria-checked={group === g} className={group === g ? 'is-on' : ''} onClick={() => setGroup(g)}>
            {g === 'all' ? 'All' : g} <span>{n}</span>
          </button>
        ))}
      </div>
      {shown.map(([g, ps]) => (
        <div key={g} className="im-group">
          <h3 className="im-group-h">{g} <span>{ps.length}</span></h3>
          <ul className="im-grid">
            {ps.map(([from, to]) => {
              const i = place.get(`${from}--${to}`) ?? 0;
              const on = from === a && to === b;
              return (
                <li key={`${from}-${to}`}>
                  <button
                    type="button"
                    className={`im-cell${on ? ' is-sel' : ''}`}
                    onClick={() => setSelected([from, to])}
                    onPointerEnter={mode === 'hover' ? () => setSelected([from, to]) : undefined}
                  >
                    <MorphIcon
                      key={mode}
                      icon={data(from)}
                      morphTo={to}
                      trigger={mode}
                      size={40}
                      strokeWidth={1.75}
                      duration={mode === 'loop' ? 650 : 400}
                      delay={mode === 'loop' ? (i % 5) * 120 : 0}
                      repeatDelay={1100}
                    />
                    <span className="ig-name">{from} ↔ {to}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ig-tabs" role="tablist" aria-label="Framework">
        {LANGS.map((l) => (
          <button key={l} type="button" role="tab" aria-selected={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLang(l)}>
            {LANG_LABEL[l]}
          </button>
        ))}
      </div>
      <div className="ig-code">
        <div className="ig-code-head">
          <span>{LANG_FILE[lang]} · {a} ↔ {b}</span>
          <CopyButton text={code} />
        </div>
        <pre tabIndex={0}><code>{code}</code></pre>
      </div>
    </div>
  );
}
