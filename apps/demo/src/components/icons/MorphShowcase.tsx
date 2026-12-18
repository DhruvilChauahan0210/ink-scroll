'use client';
import { useState } from 'react';
import { Bell, Copy, Eye, LoaderCircle, Menu, Play, Square, Sun } from 'svg-scroll-draw-icons/react/morph';

/** The most asked-for pairs, as toggle buttons. Each import carries only its own pairs. */
const PAIRS = [
  { Icon: Menu, to: 'x', name: 'menu ↔ x' },
  { Icon: Play, to: 'pause', name: 'play ↔ pause' },
  { Icon: Sun, to: 'moon', name: 'sun ↔ moon' },
  { Icon: Copy, to: 'check', name: 'copy ↔ check' },
  { Icon: LoaderCircle, to: 'circle-check', name: 'loader ↔ circle-check' },
  { Icon: Eye, to: 'eye-off', name: 'eye ↔ eye-off' },
  { Icon: Bell, to: 'bell-ring', name: 'bell ↔ bell-ring' },
  { Icon: Square, to: 'square-check', name: 'square ↔ square-check' },
] as const;

/** The live demo beside /morphing-icons' opening: eight pairs, each a button that toggles it. */
export function MorphShowcase() {
  const [on, setOn] = useState<boolean[]>(() => PAIRS.map(() => false));
  return (
    <div className="il-demo">
      <div className="tb"><span className="tb-n">▶</span><span>live · click a pair</span></div>
      <div className="mi-show">
        {PAIRS.map(({ Icon, to, name }, k) => (
          <button
            key={name}
            type="button"
            className="mi-show-btn"
            aria-pressed={on[k]}
            onClick={() => setOn((s) => s.map((v, i) => (i === k ? !v : v)))}
          >
            <Icon morphTo={to} active={on[k]} size={36} strokeWidth={1.75} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <p className="ig-note">The React components; Vue, Svelte, Solid, Angular and the script tag run the same morphs.</p>
    </div>
  );
}
