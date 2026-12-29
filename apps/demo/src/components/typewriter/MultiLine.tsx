'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CodeBox } from '@/components/site/CodeBox';
import { LINES_DEFAULT, linesCss, linesMarkup, linesOf, linesTiming } from './lines';

/**
 * Several lines typed one after another in CSS alone. The preview is the
 * generated CSS and markup, scoped to its stage; replaying mounts it again.
 */
export function MultiLine() {
  const [text, setText] = useState(LINES_DEFAULT.text);
  const [speed, setSpeed] = useState(LINES_DEFAULT.speed);
  const [run, setRun] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => linesOf(text), [text]);
  const css = useMemo(() => linesCss(lines, speed), [lines, speed]);
  const preview = useMemo(() => linesCss(lines, speed, { scope: '.site .typ-lines ', unit: 'cqi', prefix: 'typ-l-' }), [lines, speed]);
  const timing = linesTiming(lines);

  // Typed again when it first comes on screen: at load it would be over before the reader got here.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      seen.disconnect();
      setRun((n) => n + 1);
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div className="typ-multi">
      <style>{preview}</style>
      <div className="typ-multi-top">
        <div ref={stage} className="typ-lines">
          <p key={`${run}-${speed}-${text}`} className="typed-lines">
            {lines.map((l, i) => (
              <span key={i} style={{ '--n': timing[i].n, '--at': timing[i].at } as CSSProperties}>{l}</span>
            ))}
          </p>
        </div>
        <div className="typ-multi-c">
          <label className="typ-field">
            <span>Your lines <em>· one per row</em></span>
            <textarea value={text} rows={4} spellCheck={false} onChange={(e) => setText(e.target.value)} />
          </label>
          <label className="typ-field">
            <span>Speed · {speed} ms per letter</span>
            <input type="range" min={20} max={200} step={5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
          </label>
          <span className="typ-btns"><button type="button" className="typ-btn" onClick={() => setRun((n) => n + 1)}>↺ Replay</button></span>
        </div>
      </div>
      <CodeBox file="typed-lines.html">{linesMarkup(lines)}</CodeBox>
      <CodeBox file="typed-lines.css">{css}</CodeBox>
    </div>
  );
}
