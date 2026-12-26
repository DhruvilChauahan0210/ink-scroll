'use client';
import { useState, type ReactNode } from 'react';
import { Bell, Copy, Eye, LoaderCircle, Menu, Play, Square, Sun } from 'svg-scroll-draw-icons/react/morph';

const ART = { size: 36, strokeWidth: 1.75 };
/** The most asked-for pairs, as toggle buttons. Each import carries only its own pairs. */
const PAIRS: { icon: (on: boolean) => ReactNode; name: string }[] = [
  { icon: (on) => <Menu morphTo="x" active={on} {...ART} />, name: 'menu ↔ x' },
  { icon: (on) => <Play morphTo="pause" active={on} {...ART} />, name: 'play ↔ pause' },
  { icon: (on) => <Sun morphTo="moon" active={on} {...ART} />, name: 'sun ↔ moon' },
  { icon: (on) => <Copy morphTo="check" active={on} {...ART} />, name: 'copy ↔ check' },
  { icon: (on) => <LoaderCircle morphTo="circle-check" active={on} {...ART} />, name: 'loader ↔ circle-check' },
  { icon: (on) => <Eye morphTo="eye-off" active={on} {...ART} />, name: 'eye ↔ eye-off' },
  { icon: (on) => <Bell morphTo="bell-ring" active={on} {...ART} />, name: 'bell ↔ bell-ring' },
  { icon: (on) => <Square morphTo="square-check" active={on} {...ART} />, name: 'square ↔ square-check' },
];

/** The live demo beside /morphing-icons' opening: eight pairs, each a button that toggles it. */
export function MorphShowcase() {
  const [on, setOn] = useState<boolean[]>(() => PAIRS.map(() => false));
  return (
    <div className="il-demo">
      <div className="tb"><span className="tb-n">▶</span><span>live · click a pair</span></div>
      <div className="mi-show">
        {PAIRS.map(({ icon, name }, k) => (
          <button
            key={name}
            type="button"
            className="mi-show-btn"
            aria-pressed={on[k]}
            onClick={() => setOn((s) => s.map((v, i) => (i === k ? !v : v)))}
          >
            {icon(on[k])}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <p className="ig-note">The React components; Vue, Svelte, Solid, Angular and the script tag run the same morphs.</p>
    </div>
  );
}
