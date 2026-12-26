'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { ScrollDrawOptions } from 'svg-scroll-draw';
import { CodeBox } from '@/components/site/CodeBox';
import { ToolExport } from '@/components/tool-kit/ToolExport';
import { fmt, round, toDom, toTree, type Tree } from '@/components/linedraw/generate';
import { sanitizeSvg, type Sanitized } from '@/lib/svg-sanitize';
import { downloadText } from '@/lib/tool-export';
import {
  DEFAULTS, EASINGS, LOOKS, MOTIONS, SCROLL_END, SCROLL_START, STROKES, TRIGGERS,
  buildOutput, htmlPage, measure, normalise, solidByDefault,
  type Drawing, type Easing, type Look, type Motion, type Settings, type StrokeMode, type Trigger,
} from './generate';
import { PRESETS, type Preset } from './drawings';

/**
 * The dashed line generator.
 *
 * The paste is rebuilt by sanitizeSvg, measured once in a hidden copy, and
 * everything else is generate.ts. The preview is the generated SVG with its
 * own <style>: on load and in a loop it plays through CSS, held until it is on
 * screen; on scroll it sits in a box that scrolls, with the same CSS timed to
 * the box instead of the window.
 *
 * dash, gap and stroke width are in the SVG's units, so they are kept with the
 * size of the drawing they were set on, and scale with the next one.
 */

const RM = '(prefers-reduced-motion: reduce)';
const BOX = 320;
/** The preview's vh: a share of the box. */
const boxView = (percent: number) => `${fmt((percent / 100) * BOX, 1)}px`;
/** The size the default dash and gap are meant for. */
const BASE = 480;
const MAX_CHIPS = 24;

type Measurement = Drawing & { of: Sanitized };
type Tab = 'html' | 'file' | 'library';

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** A slider step that suits the drawing: 1 for one 480 wide, 0.05 for a 24 wide icon. */
function stepFor(size: number): number {
  const raw = size / 480;
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return round((n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p, 6);
}
const snap = (n: number, step: number, min: number, max: number) => round(Math.min(max, Math.max(min, Math.round(n / step) * step)), 6);

export function DashedLineGenerator({ version }: { version: string }) {
  const [input, setInput] = useState(PRESETS[0].svg);
  const [source, setSource] = useState<string | null>(null);
  const [s, setS] = useState<Settings>({ ...DEFAULTS, ...PRESETS[0].settings });
  const [unit, setUnit] = useState(BASE);
  const [picked, setPicked] = useState<{ of: Sanitized; solid: number[] } | null>(null);
  const [measured, setMeasured] = useState<Measurement | null>(null);
  const [tab, setTab] = useState<Tab>('html');
  const measureHost = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const reduced = useMedia(RM);

  // The first parse at once, then debounced so a half-pasted SVG is not parsed on every key.
  useEffect(() => {
    const id = setTimeout(() => setSource(input), first.current ? 0 : 250);
    first.current = false;
    return () => clearTimeout(id);
  }, [input]);

  const parsed = useMemo(() => (source === null ? null : sanitizeSvg(source)), [source]);
  const tree = useMemo(() => (parsed?.ok ? toTree(parsed.svg) : null), [parsed]);

  useEffect(() => {
    const host = measureHost.current;
    if (!host || !parsed?.ok) return;
    const copy = parsed.svg.cloneNode(true) as SVGSVGElement;
    host.replaceChildren(copy);
    const drawing = measure(copy);
    host.replaceChildren();
    const id = requestAnimationFrame(() => setMeasured({ of: parsed, ...drawing }));
    return () => cancelAnimationFrame(id);
  }, [parsed]);

  const m = parsed?.ok && measured?.of === parsed ? measured : null;
  const size = m?.size ?? BASE;
  const step = stepFor(size);
  const k = size / unit;
  const settings = useMemo<Settings>(() => normalise({
    ...s,
    dash: snap(s.dash * k, step, step, step * 60),
    gap: snap(s.gap * k, step, step, step * 60),
    width: s.width === null ? null : snap(s.width * k, step / 2, step / 2, step * 20),
  }), [s, k, step]);
  const solid = useMemo(() => (picked && picked.of === parsed ? picked.solid : m ? solidByDefault(m.shapes) : []), [picked, parsed, m]);
  const out = useMemo(() => (tree && m ? buildOutput(tree, m, solid, settings, boxView) : null), [tree, m, solid, settings]);
  const page = useMemo(() => (out ? htmlPage(out, version) : ''), [out, version]);
  const notes = useMemo(() => (parsed?.ok && m ? checks(m, parsed, settings) : []), [parsed, m, settings]);

  /** Change settings; the lengths among them are in this drawing's units from now on. */
  const set = (change: Partial<Settings>) => {
    setS((p) => ({ ...p, dash: settings.dash, gap: settings.gap, width: settings.width, ...change }));
    setUnit(size);
  };
  const loadPreset = (p: Preset) => {
    setInput(p.svg);
    setS((old) => ({ ...old, dash: DEFAULTS.dash, gap: DEFAULTS.gap, width: null, ...p.settings }));
    setUnit(BASE);
  };

  const error = parsed && !parsed.ok ? parsed.error : '';
  const draws = s.motion !== 'flow';
  const flows = s.motion !== 'draw';
  const lines = m ? m.shapes.flatMap((x, i) => (x.stroked && x.length > 0 ? [i] : [])) : [];
  const tabs: [Tab, string][] = [['html', 'HTML + CSS']];
  if (out?.file) tabs.push(['file', 'SVG file']);
  if (out?.library) tabs.push(['library', 'svg-scroll-draw']);
  const restart = JSON.stringify([source, s.motion, s.trigger, s.duration, s.easing, s.hold, s.speed, s.backward, s.together]);
  const shown = tabs.some(([t]) => t === tab) ? tab : 'html';

  return (
    <div className="ldg dsh">
      <div className="ldg-panel">
        <div className="dsh-start">
          <span className="ldg-field-k">start from</span>
          <span className="dsh-chips">
            {PRESETS.map((p) => (
              <button key={p.key} type="button" className="ldg-btn" aria-pressed={input === p.svg} onClick={() => loadPreset(p)}>{p.label}</button>
            ))}
            <button type="button" className="ldg-btn" onClick={() => setInput('')}>Clear</button>
          </span>
        </div>
        <label className="ldg-input">
          <span>or paste an SVG, or one path’s d value</span>
          <textarea
            value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} rows={6}
            aria-label="SVG markup or path data"
          />
        </label>

        <div className="ldg-controls">
          <div className="ldg-grid">
            <Field label="motion" wide>
              <Seg value={s.motion} options={MOTIONS} onChange={(v) => set({ motion: v as Motion })} label="Motion" />
            </Field>
            <Field label="starts" wide>
              <Seg
                value={settings.trigger}
                options={draws ? TRIGGERS : TRIGGERS.filter(([t]) => t !== 'loop')}
                onChange={(v) => set({ trigger: v as Trigger })} label="What starts it"
              />
            </Field>
            <Field label="line" wide>
              <Seg value={s.look} options={LOOKS} onChange={(v) => set({ look: v as Look })} label="Dash shape" />
            </Field>
            <Field label={s.look === 'dots' ? 'dash · none in dots' : `dash · ${fmt(settings.dash)}`}>
              <input
                type="range" min={step} max={step * 60} step={step} value={settings.dash} disabled={s.look === 'dots'}
                aria-label="Dash length, in the SVG’s units" onChange={(e) => set({ dash: Number(e.target.value) })}
              />
            </Field>
            <Field label={`gap · ${fmt(settings.gap)}`}>
              <input
                type="range" min={step} max={step * 60} step={step} value={settings.gap}
                aria-label="Gap between dashes, in the SVG’s units" onChange={(e) => set({ gap: Number(e.target.value) })}
              />
            </Field>
            {draws && (
              <>
                <Field label={settings.trigger === 'scroll' ? 'duration · the scroll sets it' : `duration · ${fmt(s.duration, 1)}s`}>
                  <input
                    type="range" min={0.5} max={10} step={0.1} value={s.duration} disabled={settings.trigger === 'scroll'}
                    aria-label="Duration of the whole drawing, in seconds" onChange={(e) => set({ duration: Number(e.target.value) })}
                  />
                </Field>
                <Field label="easing">
                  <select value={s.easing} aria-label="Easing" onChange={(e) => set({ easing: e.target.value as Easing })}>
                    {EASINGS.map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                </Field>
              </>
            )}
            {draws && settings.trigger === 'loop' && (
              <Field label={`hold · ${fmt(s.hold, 1)}s`}>
                <input
                  type="range" min={0} max={5} step={0.1} value={s.hold}
                  aria-label="How long the drawn line stays before it starts again, in seconds" onChange={(e) => set({ hold: Number(e.target.value) })}
                />
              </Field>
            )}
            {flows && (
              <Field label={settings.trigger === 'scroll' && !draws ? `flow · ${fmt(s.speed)}×` : `flow · ${fmt(s.speed)} dashes a second`}>
                <input
                  type="range" min={0.25} max={6} step={0.25} value={s.speed}
                  aria-label="Flow speed, in dashes a second" onChange={(e) => set({ speed: Number(e.target.value) })}
                />
              </Field>
            )}
            <Field label="stroke" wide>
              <span className="ldg-pair">
                <Seg value={s.stroke} options={STROKES} onChange={(v) => set({ stroke: v as StrokeMode })} label="Stroke colour" />
                <input
                  type="color" value={s.color} disabled={s.stroke !== 'custom'}
                  aria-label="Stroke colour to use" onChange={(e) => set({ color: e.target.value })}
                />
              </span>
            </Field>
            <Field label={settings.width === null ? 'stroke width · keep' : `stroke width · ${fmt(settings.width)}`} wide>
              <span className="ldg-pair">
                <Seg
                  value={settings.width === null ? 'keep' : 'set'} options={[['keep', 'keep'], ['set', 'set']] as const}
                  onChange={(v) => set({ width: v === 'keep' ? null : step * 4 })} label="Stroke width"
                />
                <input
                  type="range" min={step / 2} max={step * 20} step={step / 2} value={settings.width ?? step * 4} disabled={settings.width === null}
                  aria-label="Stroke width, in the SVG’s units" onChange={(e) => set({ width: Number(e.target.value) })}
                />
              </span>
            </Field>
            <Field label="details" wide>
              <span className="dsh-chips">
                <Toggle on={s.fit} onChange={(v) => set({ fit: v })}>end on a whole dash</Toggle>
                <Toggle on={s.backward} onChange={(v) => set({ backward: v })}>backwards</Toggle>
                {draws && lines.length > 1 && <Toggle on={s.together} onChange={(v) => set({ together: v })}>all lines at once</Toggle>}
              </span>
            </Field>
            {parsed && lines.length > 1 && (
              <Field label="dashed lines · press one to make it solid" full>
                <span className="dsh-chips">
                  {lines.slice(0, MAX_CHIPS).map((i) => (
                    <Toggle
                      key={i} on={!solid.includes(i)}
                      onChange={(v) => setPicked({ of: parsed, solid: v ? solid.filter((x) => x !== i) : [...solid, i] })}
                    >
                      {`line ${i + 1}`}
                    </Toggle>
                  ))}
                </span>
              </Field>
            )}
          </div>
        </div>

        {error && <p className="ldg-error" role="alert">{error}</p>}
        {out && !error && (settings.trigger === 'scroll'
          ? <ScrollPreview tree={out.preview} options={out.library?.options ?? null} reduced={reduced} />
          : <TimePreview key={restart} tree={out.preview} endless={flows || s.trigger === 'loop'} draws={draws} reduced={reduced} />)}
        <div ref={measureHost} className="ldg-measure" aria-hidden="true" />
      </div>

      {out && !error && (
        <>
          {notes.length > 0 && <ul className="ldg-notes" aria-label="Checks">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
          <div className="ldg-code">
            <div className="ldg-code-bar">
              <div className="ldg-tabs" role="tablist" aria-label="Output">
                {tabs.map(([t, label]) => (
                  <button key={t} type="button" role="tab" aria-selected={shown === t} className="ldg-tab" onClick={() => setTab(t)}>{label}</button>
                ))}
              </div>
              {out.file && (
                <button type="button" className="ldg-btn ldg-dl" onClick={() => downloadText('dashed-line.svg', `${out.file}\n`, 'image/svg+xml')}>
                  ↓ Download .svg
                </button>
              )}
            </div>
            <div className="ldg-out" role="tabpanel" aria-label={tabs.find(([t]) => t === shown)?.[1]}>
              {shown === 'html' && (
                <>
                  <CodeBox file="dashed-line.html">{out.html}</CodeBox>
                  <p className="ldg-legend">
                    {settings.trigger === 'scroll'
                      ? 'Paste it below the first screen of a page that scrolls. A browser without CSS scroll timelines shows the whole dashed line, still. An ancestor with overflow: hidden or auto becomes the scroller the line follows, so keep it out of one.'
                      : 'Paste it anywhere in a page. No JavaScript. The class, the mask ids and the keyframes carry a code made from your settings, so two different lines can share a page.'}
                  </p>
                </>
              )}
              {shown === 'file' && (
                <>
                  <CodeBox file="dashed-line.svg">{out.file ?? ''}</CodeBox>
                  <p className="ldg-legend">The same drawing as one file, for an {'<img>'} or a CSS background. As an image, currentColor is black.</p>
                </>
              )}
              {shown === 'library' && out.library && (
                <>
                  <CodeBox file="main.js">{out.library.js}</CodeBox>
                  <CodeBox file="drawing.html">{out.library.html}</CodeBox>
                  <p className="ldg-legend">
                    The same masks, with the solid copies drawn by scrollDraw. It also runs in browsers with no CSS scroll
                    timelines, and takes the library’s other options, such as once: true to keep the line drawn.
                  </p>
                </>
              )}
            </div>
            <ToolExport title="Dashed SVG line" filename="dashed-line.html" html={page} />
          </div>
        </>
      )}
    </div>
  );
}

// ── The previews ────────────────────────────────────────────────────────────

/**
 * Mounted afresh (by its key) when the drawing or its timing changes, so it
 * starts again. A new dash or colour only swaps the tree: the clock goes on,
 * and a line that has drawn stays drawn while its dashes are adjusted.
 */
function TimePreview({ tree, endless, draws, reduced }: { tree: Tree; endless: boolean; draws: boolean; reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  /** When it started, or how far in it was paused; null until it is on screen. */
  const clock = useRef<{ at: number; held: number | null } | null>(null);
  const anims = () => host.current?.getAnimations({ subtree: true }) ?? [];

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const svg = toDom(tree);
    svg.classList.add('ldg-svg');
    box.replaceChildren(svg);
    const seek = () => {
      const c = clock.current;
      const t = c ? c.held ?? performance.now() - c.at : 0;
      for (const a of box.getAnimations({ subtree: true })) {
        if (t >= Number(a.effect?.getComputedTiming().endTime)) a.finish();
        else {
          a.currentTime = t;
          if (!c || c.held !== null) a.pause();
        }
      }
    };
    seek();
    if (clock.current) return () => box.replaceChildren();
    // Held at the start until it is on screen: it would have drawn before the reader got here.
    const seen = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      seen.disconnect();
      clock.current = { at: performance.now(), held: null };
      for (const a of box.getAnimations({ subtree: true })) a.play();
    });
    seen.observe(box);
    return () => {
      seen.disconnect();
      box.replaceChildren();
    };
  }, [tree, reduced]);

  function pause(on: boolean) {
    const c = clock.current;
    const now = performance.now();
    if (c) clock.current = on ? { at: c.at, held: now - c.at } : { at: now - (c.held ?? 0), held: null };
    setPaused(on);
    // play() would start a finished drawing again.
    for (const a of anims()) if (a.playState !== 'finished') { if (on) a.pause(); else a.play(); }
  }
  function replay() {
    clock.current = { at: performance.now(), held: null };
    setPaused(false);
    for (const a of anims()) {
      a.currentTime = 0;
      a.play();
    }
  }

  return (
    <>
      <div className="ldg-stage"><div ref={host} className="ldg-host" /></div>
      <div className="ldg-transport">
        {draws && <button type="button" className="ldg-btn" onClick={replay} disabled={reduced}>↻ Replay</button>}
        {endless && <button type="button" className="ldg-btn" onClick={() => pause(!paused)} disabled={reduced}>{paused ? 'Play' : 'Pause'}</button>}
        {reduced && <p className="ldg-count">reduced motion is on · the whole line, still</p>}
      </div>
    </>
  );
}

function ScrollPreview({ tree, options, reduced }: { tree: Tree; options: ScrollDrawOptions | null; reduced: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = host.current;
    const b = box.current;
    if (!h || !b) return;
    const svg = toDom(tree);
    svg.classList.add('ldg-svg');
    h.replaceChildren(svg);
    let live = true;
    let stop = () => {};
    // No scroll timelines here: the library draws the preview instead.
    if (options && !CSS.supports('animation-timeline: view()')) {
      svg.querySelectorAll('.pen').forEach((el) => el.removeAttribute('pathLength'));
      import('svg-scroll-draw').then(({ scrollDraw }) => {
        if (live) stop = scrollDraw(svg, { ...options, scrollContainer: b }).destroy;
      });
    }
    return () => {
      live = false;
      stop();
      h.replaceChildren();
    };
  }, [tree, options, reduced]);

  return (
    <div className="ldg-scroll dsh-scroll">
      <p className="ldg-scroll-k">
        <span>{reduced ? 'reduced motion is on · the whole line, still' : 'scroll inside this box'}</span>
        <span>starts {SCROLL_START}% down · done at {SCROLL_END}%</span>
      </p>
      <div ref={box} className="ldg-sbox" tabIndex={0} role="region" aria-label="Scroll inside this box to draw the line">
        <div className="ldg-spacer"><p className="ldg-shint">Scroll down in this box ↓</p></div>
        <div ref={host} className="ldg-shost" />
        <div className="ldg-spacer"><p className="ldg-shint">Scroll back up ↑</p></div>
      </div>
    </div>
  );
}

// ── Small parts ─────────────────────────────────────────────────────────────

function Field({ label, wide, full, children }: { label: string; wide?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <div className={`ldg-field${wide ? ' is-wide' : ''}${full ? ' is-full' : ''}`}>
      <span className="ldg-field-k">{label}</span>
      {children}
    </div>
  );
}

function Seg({ value, options, onChange, label }: {
  value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void; label: string;
}) {
  return (
    <span className="ldg-seg" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </span>
  );
}

function Toggle({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return <button type="button" className="ldg-btn" aria-pressed={on} onClick={() => onChange(!on)}>{children}</button>;
}

function checks(m: Drawing, parsed: Extract<Sanitized, { ok: true }>, s: Settings): string[] {
  const out: string[] = [];
  const list = (pick: (x: Drawing['shapes'][number]) => boolean) => m.shapes.flatMap((x, i) => (pick(x) ? [`#${i + 1}`] : [])).join(', ');
  if (m.restroked !== null) out.push(`Nothing here had a stroke, so there was no line to dash: every shape is drawn as an outline in currentColor, ${fmt(m.restroked)} wide, with no fill.`);
  const flat = m.restroked === null ? list((x) => !x.stroked) : '';
  if (flat) out.push(`No stroke on ${flat}: left as it is, not drawn.`);
  const filled = list((x) => x.filled && x.stroked);
  if (filled) out.push(`Fill on ${filled}: it shows from the start, under the line.`);
  const multi = list((x) => x.pieces > 1);
  if (multi && s.fit) out.push(`More than one piece in ${multi}: the dashes start again on each piece, so they are not stretched to end on a whole dash.`);
  const empty = list((x) => x.stroked && x.length === 0);
  if (empty) out.push(`No length: ${empty}. There is nothing to draw.`);
  const r = parsed.removed;
  if (r['<style>'] || r['class="…"'] || r['style="…"']) out.push('Styles from a <style> block, classes or style="" are not carried over. Put the stroke and the fill in attributes (stroke="…") instead.');
  const ignored = Object.entries(r).filter(([n]) => !/^<(title|desc|metadata|defs|style)>$|^(class|style)="…"$/.test(n));
  if (ignored.length) out.push(`Left out (not lines, or not safe to keep): ${ignored.map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join(', ')}.`);
  return out;
}
