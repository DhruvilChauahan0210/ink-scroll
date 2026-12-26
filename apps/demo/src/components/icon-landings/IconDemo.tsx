'use client';
import { useState, type ReactNode } from 'react';
import { Bell, Heart, Rocket, Search, Settings, Star } from 'svg-scroll-draw-icons/react';
import { Copy, Menu, Play, Sun } from 'svg-scroll-draw-icons/react/morph';

type Mode = 'view' | 'hover' | 'click' | 'loop';
const MODES: { key: Mode; note: string }[] = [
  { key: 'view', note: 'Each draws once it is in view. Replay draws them again.' },
  { key: 'hover', note: 'Point at an icon, or tab to it, to redraw it.' },
  { key: 'click', note: 'Click an icon to redraw it.' },
  { key: 'loop', note: 'Each draws, holds, and draws again while on screen.' },
];
const DRAW = [
  { Icon: Rocket, name: 'rocket' },
  { Icon: Bell, name: 'bell' },
  { Icon: Search, name: 'search' },
  { Icon: Settings, name: 'settings' },
  { Icon: Heart, name: 'heart' },
  { Icon: Star, name: 'star' },
];

const ART = { size: 36, strokeWidth: 1.75 };
/** The four morph pairs, each a toggle button. */
const PAIRS: { icon: (on: boolean) => ReactNode; name: string; label: string }[] = [
  { icon: (on) => <Menu morphTo="x" active={on} {...ART} />, label: 'Menu', name: 'menu ↔ x' },
  { icon: (on) => <Sun morphTo="moon" active={on} {...ART} />, label: 'Dark mode', name: 'sun ↔ moon' },
  { icon: (on) => <Play morphTo="pause" active={on} {...ART} />, label: 'Play', name: 'play ↔ pause' },
  { icon: (on) => <Copy morphTo="check" active={on} {...ART} />, label: 'Copy', name: 'copy ↔ check' },
];

/**
 * The live demo beside an icon landing's opening: six icons that draw under
 * the trigger picked, and four morph pairs as buttons. The site is React, so
 * this runs the React components; the Vue and Svelte ones share the runtime.
 */
export function IconDemo({ framework }: { framework: string }) {
  const [mode, setMode] = useState<Mode>('view');
  const [run, setRun] = useState(0);
  const [on, setOn] = useState<boolean[]>(() => PAIRS.map(() => false));

  return (
    <div className="il-demo">
      <div className="tb"><span className="tb-n">▶</span><span>live · the draw</span></div>
      <div className="il-bar">
        <div className="ig-modes" role="radiogroup" aria-label="What starts the draw">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={mode === m.key}
              className={mode === m.key ? 'is-on' : ''}
              onClick={() => { setMode(m.key); setRun((r) => r + 1); }}
            >
              {m.key}
            </button>
          ))}
        </div>
        <button type="button" className="ig-btn" onClick={() => setRun((r) => r + 1)}>Replay</button>
      </div>
      <p className="ig-note il-note">trigger=&quot;{mode}&quot;: {MODES.find((m) => m.key === mode)!.note}</p>
      <ul className="il-draw" key={`${mode}-${run}`}>
        {DRAW.map(({ Icon, name }, i) => (
          <li key={name}>
            {mode === 'hover' || mode === 'click' ? (
              <button type="button" className="il-cell" aria-label={`Draw the ${name} icon`}>
                <Icon trigger={mode} size={36} strokeWidth={1.75} />
              </button>
            ) : (
              <span className="il-cell">
                <Icon trigger={mode} size={36} strokeWidth={1.75} delay={mode === 'loop' ? i * 140 : i * 90} />
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="tb il-tb2"><span className="tb-n">⇄</span><span>live · morph pairs</span></div>
      <ul className="il-morph">
        {PAIRS.map(({ icon, label, name }, k) => (
          <li key={name}>
            <button
              type="button"
              className="il-cell il-morph-btn"
              aria-pressed={on[k]}
              aria-label={label}
              onClick={() => setOn((s) => s.map((v, i) => (i === k ? !v : v)))}
            >
              {icon(on[k])}
            </button>
            <span className="ig-name">{name}</span>
          </li>
        ))}
      </ul>
      <p className="ig-note il-note">
        Click one to morph it, and again to turn it back.{' '}
        {framework === 'React'
          ? 'These are the components the samples below import.'
          : `Running here: the React components; the ${framework} ones share their runtime and props.`}
      </p>
    </div>
  );
}
