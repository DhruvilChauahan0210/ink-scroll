'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import type { ScrollDrawOptions } from 'svg-scroll-draw';
import { CodeBox } from '@/components/site/CodeBox';
import { SaveMotion } from '@/components/tool-kit/SaveMotion';
import { ToolExport } from '@/components/tool-kit/ToolExport';
import { PAINT, svgSource, type Backdrop } from '@/lib/animation-export';
import { fmt, toDom, type Tree } from '@/components/linedraw/generate';
import { downloadText } from '@/lib/tool-export';
import {
  DEFAULTS, FADE, HOLD, LIMITS, OUTPUTS, SCROLL_END, SCROLL_START, SLUG, buildOutput, htmlPage, reactApp,
  type Output, type OutputKey, type Settings,
} from './code';
import { FONTS, MAX_CHARS, missingNote, type FontKey } from './layout';
import { NIBS, type Hand } from './pen';
import { SignPad } from './SignPad';
import { linkFor, readLink } from './share';

/**
 * The handwriting animation generator.
 *
 * - Type a name, or sign the sheet by hand (SignPad.tsx). Typed text is set in
 *   a Hershey single-stroke font (layout.ts), so each path is a pen stroke,
 *   drawn once, in writing order; a hand is written again as it was signed.
 * - The preview is the generated SVG itself, built as elements with its own
 *   <style>, under its own class and keyframe names (an inline SVG's <style>
 *   applies to the whole page), as the line drawing generator does. Its CSS
 *   animations wait at 0 until the line is on screen; Replay restarts them
 *   and the slider sets their currentTime. Reduced motion stops them through
 *   the output's own media query, and the preview shows the finished line.
 * - The sheet is the paper the GIF and the video are saved on.
 * - The scroll version is scrollDraw in a small box of its own (its
 *   scrollContainer option), so it scrolls without the page moving.
 * - The Run it row saves or opens one page with both versions in it.
 */

type Instance = ReturnType<typeof import('svg-scroll-draw').scrollDraw>;

const PREVIEW_NAME = 'hwg-pv';
const RM = '(prefers-reduced-motion: reduce)';
const REPO = 'https://github.com/DhruvilChauahan0210/ink-scroll';

/** The first ink is the paper's own: black on white, near white on dark. The rest have a shade for each. */
const INKS = [
  { name: 'Blue ink', light: '#1f3da8', dark: '#8ea6ff' },
  { name: 'Red ink', light: '#b3261e', dark: '#ff8a7a' },
  { name: 'Green ink', light: '#1c6b3c', dark: '#7fd6a0' },
] as const;
const PAPERS: readonly (readonly [Backdrop, string])[] = [['white', 'White'], ['dark', 'Dark'], ['clear', 'None']];
const SPEEDS = [['5', 'Slow'], ['3', 'Normal'], ['1.6', 'Fast']] as const;

/** What the page opens with: the documented defaults, as a signature in fountain pen and blue ink. */
const START: Settings = { ...DEFAULTS, font: 'signature', nib: 'fountain', width: 3, colour: 'custom', ink: INKS[0].light };

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

export function HandwritingGenerator({ version }: { version: string }) {
  const [s, setS] = useState<Settings>(START);
  const [mode, setMode] = useState<'type' | 'sign'>('type');
  const [hand, setHand] = useState<Hand | null>(null);
  const [paper, setPaper] = useState<Backdrop>('white');
  const [sent, setSent] = useState(false);
  const [said, setSaid] = useState('');
  const [tab, setTab] = useState<OutputKey>('file');
  const reduced = useReducedMotion();
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => { setS((p) => ({ ...p, [k]: v })); setSaid(''); };

  // A link that carries a name (share.ts): read once the page is up, and when it changes.
  useEffect(() => {
    const read = () => {
      const got = readLink(window.location.hash);
      if (!got) return;
      setMode('type');
      setPaper(got.paper);
      setS({ ...START, text: got.text, nib: got.nib, colour: got.ink ? 'custom' : 'current', ink: got.ink ?? START.ink });
      setSent(true);
    };
    const first = requestAnimationFrame(read);
    window.addEventListener('hashchange', read);
    return () => { cancelAnimationFrame(first); window.removeEventListener('hashchange', read); };
  }, []);

  const signing = mode === 'sign';
  const now = useMemo<Settings>(
    () => (signing ? { ...s, hand: hand ?? { strokes: [], sheet: 0 } } : s),
    [s, signing, hand],
  );
  const out = useMemo(() => buildOutput(now, version, PREVIEW_NAME), [now, version]);
  const html = useMemo(() => htmlPage(out, version), [out, version]);
  const app = useMemo(() => reactApp(out.plan, now, out.scroll), [out, now]);
  const laid = out.plan.laid;
  const empty = laid.strokes.length === 0;
  const night = paper === 'dark';

  function download() {
    downloadText('signature.svg', `${out.file}\n`, 'image/svg+xml');
  }

  function choosePaper(next: Backdrop) {
    setPaper(next);
    setSaid('');
    // The same ink, in the shade that reads on the new paper.
    const held = INKS.find((k) => k.light === s.ink || k.dark === s.ink);
    if (held) set('ink', next === 'dark' ? held.dark : held.light);
  }

  async function copyLink() {
    const url = linkFor(window.location.origin, {
      text: s.text.trim(), nib: s.nib, ink: s.colour === 'custom' ? s.ink : null, paper,
    });
    try {
      await navigator.clipboard.writeText(url);
      setSaid('Link copied. Whoever opens it watches the name being written.');
    } catch {
      setSaid(url);
    }
  }

  const range = (k: keyof typeof LIMITS, label: string, aria: string) => {
    const [min, max, step] = LIMITS[k];
    return (
      <Field label={label}>
        <input
          type="range" min={min} max={max} step={step} value={s[k]} aria-label={aria}
          onChange={(e) => set(k, Number(e.target.value))}
        />
      </Field>
    );
  };

  const preview = empty ? null : <Preview out={out} s={now} reduced={reduced} hand={signing ? hand : null} />;

  return (
    <div className="hwg">
      <div className="hwg-panel">
        <div className="hwg-top">
          <Seg
            value={mode} options={[['type', 'Type your name'], ['sign', 'Sign it yourself']] as const}
            onChange={(v) => { setMode(v as 'type' | 'sign'); setSaid(''); }} label="How to write it"
          />
          {signing ? (
            <p className="hwg-tip">Sign the sheet, then lift your hand: it writes itself again the way you wrote it. It stays on your device.</p>
          ) : (
            <label className="hwg-input">
              <span className="sr-only">Your text: a name, a signature or a short phrase, up to {MAX_CHARS} characters</span>
              <input
                type="text" value={s.text} maxLength={MAX_CHARS} spellCheck={false} autoComplete="off" placeholder="Type your name"
                enterKeyHint="done" onFocus={(e) => e.target.select()} onChange={(e) => { setSent(false); set('text', e.target.value); }}
              />
            </label>
          )}
        </div>
        {sent && !signing ? <p className="hwg-sent">Written for you. Now type your own name above and send it on.</p> : null}

        <div className={`hwg-stage is-${paper}`} style={{ color: PAINT[paper].ink }}>
          {signing ? (
            <SignPad hand={hand} onHand={setHand} nib={s.nib} width={s.width} ink={s.colour === 'custom' ? s.ink : PAINT[paper].ink}>
              {preview}
            </SignPad>
          ) : preview ?? <p className="hwg-blank" role="alert">{missingNote(laid) || 'Type a name, and it is written here.'}</p>}
        </div>

        <div className="hwg-quick">
          <Field label="pen"><Seg value={s.nib} options={NIBS} onChange={(v) => set('nib', v as Settings['nib'])} label="Pen" /></Field>
          <Field label="ink">
            <span className="hwg-inks" role="radiogroup" aria-label="Ink">
              <button
                type="button" role="radio" aria-checked={s.colour === 'current'} aria-label={night ? 'White ink' : 'Black ink'}
                style={{ background: PAINT[paper].ink }} onClick={() => set('colour', 'current')}
              />
              {INKS.map((k) => {
                const c = night ? k.dark : k.light;
                return (
                  <button
                    key={k.name} type="button" role="radio" aria-label={k.name} style={{ background: c }}
                    aria-checked={s.colour === 'custom' && s.ink === c}
                    onClick={() => { setS((p) => ({ ...p, colour: 'custom', ink: c })); setSaid(''); }}
                  />
                );
              })}
              <input
                type="color" value={s.ink} aria-label="Any other ink colour"
                onChange={(e) => { const ink = e.target.value; setS((p) => ({ ...p, colour: 'custom', ink })); }}
              />
            </span>
          </Field>
          <Field label="paper"><Seg value={paper} options={PAPERS} onChange={(v) => choosePaper(v as Backdrop)} label="Paper" /></Field>
          <Field label="speed"><Seg value={String(s.duration)} options={SPEEDS} onChange={(v) => set('duration', Number(v))} label="Speed" /></Field>
        </div>

        {empty ? null : (
          <>
            <SaveMotion
              name="signature"
              back={paper}
              onSvg={download}
              after={<a className="hwg-link" href={REPO} target="_blank" rel="noopener">It is free and open source: star it on GitHub ↗</a>}
              make={({ size, ink }) => svgSource(toDom(out.preview) as SVGSVGElement, {
                size, ink, loop: s.loop, seconds: s.loop ? out.plan.cycle : out.plan.run,
              })}
            />
            {signing ? null : (
              <div className="hwg-send">
                <button type="button" className="hwg-btn" onClick={copyLink}>Copy a link that writes it</button>
                <span role="status">{said || 'Send it to a friend: it opens here and writes the name.'}</span>
              </div>
            )}
          </>
        )}

        <details className="hwg-more">
          <summary>More settings</summary>
          <div className="hwg-controls">
            <div className="hwg-grid">
              {signing ? null : (
                <Field label="font" wide>
                  <Seg value={s.font} options={FONTS} onChange={(v) => set('font', v as FontKey)} label="Font" />
                </Field>
              )}
              {range('width', `stroke width · ${fmt(s.width, 2)}px`, 'Stroke width, in pixels')}
              {range('duration', signing ? `speed · ${fmt((DEFAULTS.duration / s.duration) * 100, 0)}% of yours` : `duration · ${fmt(s.duration, 1)}s of ink`, 'Duration: seconds the pen spends drawing, without the pauses')}
              {signing ? null : (
                <>
                  {range('size', `size in the SVG · ${s.size}px`, 'Size: pixels to the em')}
                  {range('stagger', `letter stagger · ${fmt(s.stagger, 2)}s`, 'Letter stagger: seconds the pen lifts between letters')}
                  {range('wordPause', `word pause · ${fmt(s.wordPause, 2)}s`, 'Word pause: seconds the pen lifts at a space')}
                </>
              )}
              <Field label={s.loop ? `loop · hold ${HOLD}s, fade ${FADE}s` : 'loop'}>
                <Seg
                  value={s.loop ? 'on' : 'off'}
                  options={[['off', 'off'], ['on', 'on']] as const}
                  onChange={(v) => set('loop', v === 'on')}
                  label="Loop"
                />
              </Field>
              <Field label="settings">
                <button type="button" className="hwg-btn" onClick={() => { setPaper('white'); setS((p) => ({ ...START, text: p.text })); }}>Reset</button>
              </Field>
            </div>
          </div>
        </details>
      </div>

      {!signing && !empty && laid.missing.length > 0 && (
        <ul className="hwg-notes" aria-label="Checks">
          <li>{missingNote(laid)}</li>
        </ul>
      )}

      {!empty && (
        <details className="hwg-dev">
          <summary><b>For your website</b><span>the code: an SVG file, a version that writes on scroll, and React</span></summary>
        <div className="hwg-code">
          <div className="hwg-code-bar">
            <div className="hwg-tabs" role="tablist" aria-label="Output">
              {OUTPUTS.map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} className="hwg-tab" onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="hwg-btn hwg-dl" onClick={download}>↓ Download .svg</button>
          </div>
          <div className="hwg-out" role="tabpanel" aria-label={OUTPUTS.find(([k]) => k === tab)?.[1]}>
            {tab === 'file' && (
              <>
                <CodeBox file="signature.svg">{out.file}</CodeBox>
                <p className="hwg-legend">
                  One file, no JavaScript: open it, use it as an {'<img>'}, or paste it inline. As an image,
                  black ink is black; inline, it follows the text colour. With reduced
                  motion asked for, it shows the finished line.
                </p>
              </>
            )}
            {tab === 'scroll' && (
              <>
                <ScrollPreview tree={out.previewScroll} options={out.scroll.options} />
                <CodeBox file="main.js">{out.scroll.code}</CodeBox>
                <CodeBox file="signature.html">{out.scrollMarkup}</CodeBox>
                <p className="hwg-legend">
                  The markup has no pathLength: scrollDraw measures every stroke itself, and pathLength=“1” would
                  scale its dash up and show the whole line at once. Each stroke gets an equal stretch of the scroll;
                  the pen speed and the pauses belong to the timed version. Under reduced motion scrollDraw shows the
                  line written. On scroll the line keeps one width: a fountain pen’s swelling is in the SVG file only.
                </p>
              </>
            )}
            {tab === 'react' && (
              <>
                <CodeBox file="Signature.jsx">{out.react}</CodeBox>
                <p className="hwg-legend">
                  The scroll version as a component, on <Link href="/docs#react">{'<ScrollDraw>'}</Link> from
                  svg-scroll-draw/react. For the timed version in React, save the SVG file and use it as an{' '}
                  {'<img src="/signature.svg" alt="…" />'}: the animation is inside the file.
                </p>
              </>
            )}
          </div>
          <ToolExport
            title="Handwriting animation"
            filename="handwriting.html"
            html={html}
            react={{ slug: SLUG, app: app.app, css: app.css, version }}
          />
        </div>
        </details>
      )}
    </div>
  );
}

// ── The preview: the generated CSS animation, played and scrubbed ──────────

/** What was on the sheet before: which strokes it had, and how it was timed. */
type Before = { text: string; hand: Hand | null; timing: string; strokes: number; t: number };

function Preview({ out, s, reduced, hand }: { out: Output; s: Settings; reduced: boolean; hand: Hand | null }) {
  const loop = s.loop;
  const before = useRef<Before | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const restart = useRef<() => void>(() => {});
  const [t, setT] = useState(0);
  const span = loop ? out.plan.cycle : out.plan.run;

  const anims = () => {
    const svg = host.current?.querySelector('svg');
    return svg ? svg.getAnimations({ subtree: true }) : [];
  };

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    box.replaceChildren(toDom(out.preview));
    const query = () => box.querySelector('svg')?.getAnimations({ subtree: true })[0];
    let first = query();
    let raf = 0;
    // Follow the clock while the animations run: the time since they started.
    const tick = () => {
      if (!first || first.playState === 'idle') first = query();
      const tl = document.timeline.currentTime;
      if (!first || first.playState === 'paused' || first.playState === 'idle' || tl === null) return;
      const startTime = first.startTime;
      const sec = startTime === null ? 0 : (Number(tl) - Number(startTime)) / 1000;
      const more = loop || sec < span;
      const shown = more ? (loop ? sec % span : sec) : span;
      if (before.current) before.current.t = shown;
      setT(shown);
      if (more) raf = requestAnimationFrame(tick);
    };
    restart.current = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    // Letters added to the end are written on from the ones already there, and a
    // new ink or paper does not start the line again.
    const plan = out.plan;
    const is: Before = {
      text: plan.laid.text, hand, strokes: plan.laid.strokes.length, t: 0,
      timing: [s.font, s.nib, s.duration, s.stagger, s.wordPause, s.loop].join(),
    };
    const was = before.current;
    if (was && was.timing === is.timing && !hand && !was.hand && !loop) {
      if (was.text === is.text) is.t = was.t;
      else if (is.text.startsWith(was.text)) is.t = Math.min(was.t, plan.timings[was.strokes]?.at ?? plan.run);
      else if (was.text.startsWith(is.text)) is.t = Math.min(was.t, plan.run);
    } else if (was && was.timing === is.timing && hand && was.hand === hand && !loop) is.t = was.t;
    before.current = is;
    const from = is.t;
    // Held at the start until the line is on screen, then played once.
    const all = box.querySelector('svg')?.getAnimations({ subtree: true }) ?? [];
    for (const a of all) {
      a.pause();
      a.currentTime = from * 1000;
    }
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      seen.disconnect();
      for (const a of all) a.play();
      setT(from);
      restart.current();
    });
    seen.observe(box);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      restart.current = () => {};
      box.replaceChildren();
    };
    // Rebuilt when reduced motion changes, so the clock follows the animations it brings back.
  }, [out, s, hand, loop, span, reduced]);

  function replay() {
    for (const a of anims()) {
      a.currentTime = 0;
      a.play();
    }
    restart.current();
  }

  function scrub(v: number) {
    for (const a of anims()) {
      a.pause();
      a.currentTime = v * 1000;
    }
    setT(v);
  }

  // A hand's signature is replayed where it was signed, and grows with the sheet.
  const { frame } = out.plan;
  const cq = (px: number) => `${(px / (hand?.sheet || 1)) * 100}cqw`;
  const place = hand ? { left: cq(-frame.dx), top: cq(-frame.dy), width: cq(frame.w) } : undefined;

  return (
    <>
      <div ref={host} className={`hwg-host${place ? ' is-placed' : ''}`} style={place} />
      <div className="hwg-transport">
        <button type="button" className="hwg-btn" onClick={replay} disabled={reduced}>↻ Replay</button>
        <label className="hwg-scrub">
          <span>
            {reduced ? 'reduced motion is on · shown written' : `time · ${Math.min(t, span).toFixed(2)}s of ${span.toFixed(2)}s${loop ? ' · one loop' : ''}`}
          </span>
          <input
            type="range" min={0} max={span} step={0.01} value={reduced ? span : Math.min(t, span)} disabled={reduced}
            aria-label="Time in the animation, in seconds" onChange={(e) => scrub(Number(e.target.value))}
          />
        </label>
      </div>
    </>
  );
}

// ── The scroll version, live in a box that scrolls ──────────────────────────

function ScrollPreview({ tree, options }: { tree: Tree; options: ScrollDrawOptions }) {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const b = box.current;
    const h = host.current;
    if (!b || !h) return;
    h.replaceChildren(toDom(tree));
    let live = true;
    let inst: Instance | null = null;
    import('svg-scroll-draw').then(({ scrollDraw }) => {
      if (!live) return;
      inst = scrollDraw(h, { ...options, scrollContainer: b });
    });
    return () => {
      live = false;
      inst?.destroy();
      h.replaceChildren();
    };
  }, [tree, options]);

  return (
    <div className="hwg-scroll">
      <p className="hwg-scroll-k">
        <span>On scroll · scrollDraw with these options</span>
        <span>starts {SCROLL_START}% down the box · done at {SCROLL_END}%</span>
      </p>
      <div ref={box} className="hwg-sbox" tabIndex={0} role="region" aria-label="Scroll inside this box to write the scroll version">
        <div className="hwg-spacer"><p className="hwg-shint">Scroll down in this box ↓<br />the line writes as it rises</p></div>
        <div ref={host} className="hwg-shost" />
        <div className="hwg-spacer"><p className="hwg-shint">Scroll back up ↑<br />and it unwrites</p></div>
      </div>
    </div>
  );
}

// ── Small parts ─────────────────────────────────────────────────────────────

function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`hwg-field${wide ? ' is-wide' : ''}`}>
      <span className="hwg-field-k">{label}</span>
      {children}
    </div>
  );
}

function Seg({ value, options, onChange, label }: {
  value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void; label: string;
}) {
  return (
    <span className="hwg-seg" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </span>
  );
}
