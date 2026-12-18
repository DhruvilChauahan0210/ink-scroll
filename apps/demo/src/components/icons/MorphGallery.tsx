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

/** Every morph pair, live, with the code for the one picked. */
export function MorphGallery({ pairs, pkg }: { pairs: [string, string][]; pkg: string }) {
  const [mode, setMode] = useState<Mode>('click');
  const [selected, setSelected] = useState(0);
  const [lang, setLang] = useState<Lang>('react');
  const [a, b] = pairs[selected];
  const code = morphSnippet(lang, a, b, pkg);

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
      <ul className="im-grid">
        {pairs.map(([from, to], k) => (
          <li key={`${from}-${to}`}>
            <button
              type="button"
              className={`im-cell${k === selected ? ' is-sel' : ''}`}
              onClick={() => setSelected(k)}
              onPointerEnter={mode === 'hover' ? () => setSelected(k) : undefined}
            >
              <MorphIcon
                key={mode}
                icon={data(from)}
                morphTo={to}
                trigger={mode}
                size={40}
                strokeWidth={1.75}
                duration={mode === 'loop' ? 650 : 400}
                delay={mode === 'loop' ? (k % 5) * 120 : 0}
                repeatDelay={1100}
              />
              <span className="ig-name">{from} ↔ {to}</span>
            </button>
          </li>
        ))}
      </ul>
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
