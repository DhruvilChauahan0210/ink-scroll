'use client';
import { useState } from 'react';
import { DrawIcon } from 'svg-scroll-draw-icons/react';
import type { IconData } from 'svg-scroll-draw-icons';
import { CopyButton } from '@/components/CopyButton';
import { LANGS, LANG_FILE, LANG_LABEL, snippet, type Lang } from './snippets';

type Trigger = 'mount' | 'hover' | 'click' | 'loop';
const TRIGGERS: { key: Trigger; note: string }[] = [
  { key: 'mount', note: 'Draws once on load. Press “Draw again”.' },
  { key: 'hover', note: 'Point at the icon to draw it again.' },
  { key: 'click', note: 'Click the icon to draw it again.' },
  { key: 'loop', note: 'Draws, holds, and draws again.' },
];

/** One icon, drawn large, with its props to play with and the code those props make. */
export function IconPlayground({ icon, pkg }: { icon: IconData; pkg: string }) {
  const [trigger, setTrigger] = useState<Trigger>('mount');
  const [size, setSize] = useState(24);
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [duration, setDuration] = useState(800);
  const [lang, setLang] = useState<Lang>('react');
  const [run, setRun] = useState(0);

  const code = snippet(lang, icon.name, pkg, { trigger, size, strokeWidth, duration });

  return (
    <div className="ip">
      <div className="ip-stage">
        <div className="ip-art">
          <DrawIcon
            key={`${trigger}-${duration}-${run}`}
            icon={icon}
            trigger={trigger}
            size={176}
            strokeWidth={strokeWidth}
            absoluteStrokeWidth={false}
            duration={duration}
            repeatDelay={900}
          />
        </div>
        <div className="ip-actual" aria-label={`At ${size} pixels`}>
          <DrawIcon key={`s-${trigger}-${duration}-${run}`} icon={icon} trigger={trigger} size={size} strokeWidth={strokeWidth} duration={duration} repeatDelay={900} />
          <span>{size}px</span>
        </div>
        <button type="button" className="ig-btn ip-again" onClick={() => setRun((n) => n + 1)}>Draw again</button>
      </div>

      <div className="ip-side">
        <fieldset className="ip-field">
          <legend>trigger</legend>
          <div className="ig-modes" role="radiogroup" aria-label="Trigger">
            {TRIGGERS.map((t) => (
              <button key={t.key} type="button" role="radio" aria-checked={trigger === t.key} className={trigger === t.key ? 'is-on' : ''} onClick={() => setTrigger(t.key)}>
                {t.key}
              </button>
            ))}
          </div>
          <p className="ig-note">{TRIGGERS.find((t) => t.key === trigger)!.note} On a page, the default is view: it draws once as it scrolls into view.</p>
        </fieldset>
        <label className="ip-range">
          <span>size <b>{size}</b></span>
          <input type="range" min={16} max={64} step={2} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </label>
        <label className="ip-range">
          <span>strokeWidth <b>{strokeWidth}</b></span>
          <input type="range" min={0.5} max={3} step={0.25} value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} />
        </label>
        <label className="ip-range">
          <span>duration <b>{duration} ms</b></span>
          <input type="range" min={200} max={2400} step={100} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        </label>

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
            <CopyButton text={code} />
          </div>
          <pre tabIndex={0}><code>{code}</code></pre>
        </div>
      </div>
    </div>
  );
}
