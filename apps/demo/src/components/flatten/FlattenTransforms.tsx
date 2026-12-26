'use client';

import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { CodeBox } from '@/components/site/CodeBox';
import { ToolExport } from '@/components/tool-kit/ToolExport';
import { MAX_SVG_CHARS, sanitizeSvg } from '@/lib/svg-sanitize';
import { downloadText, withSource } from '@/lib/tool-export';
import { RUN_TITLE, SLUG, drawingOf, htmlPage, jsCode, shiftText, summary, type Drawing } from './code';
import { COMPARE_SIZE, compare, frameOf, picture, type Difference, type Picture } from './compare';
import type { Places } from './flatten-path';
import { flattenSvg, type Row } from './flatten-svg';
import { SAMPLE } from './sample';

/**
 * The SVG transform flattener.
 *
 * - The work (flatten-svg.ts, maths in matrix.ts and flatten-path.ts) is done
 *   on the pasted text as data; nothing pasted is put on the page as markup.
 * - The two previews are images (compare.ts): an SVG shown as an image runs no
 *   script and loads nothing. Both are then drawn on a canvas and compared, so
 *   the page can say how far apart they are rather than ask to be believed.
 * - The page under the code draws the flattened shapes on scroll, rebuilt by
 *   sanitizeSvg like every other tool's.
 *
 * Parsing needs DOMParser, so it starts after mount.
 */

type Paper = 'light' | 'dark';
const PAPERS: Record<Paper, { ink: string; grey: string; red: string }> = {
  light: { ink: '#121110', grey: '#8d887f', red: '#d9240b' },
  dark: { ink: '#ece8e0', grey: '#7d7971', red: '#ff5a36' },
};
type Shown = { of: unknown; before: Picture; after: Picture; diff: Difference | null; drawing: Drawing | null };

const MAX_ROWS = 200;
const PLACES: readonly Places[] = ['exact', 4, 3, 2, 1];
const STATUS: Record<Row['status'], string> = { kept: 'left', written: 'flattened', passed: 'passed on' };

export function FlattenTransforms({ version }: { version: string }) {
  const [input, setInput] = useState(SAMPLE);
  const [source, setSource] = useState<string | null>(null);
  const [fileError, setFileError] = useState('');
  const [over, setOver] = useState(false);
  const [places, setPlaces] = useState<Places>(3);
  const [keepShapes, setKeepShapes] = useState(true);
  const [paper, setPaper] = useState<Paper>('light');
  const [tab, setTab] = useState<'svg' | 'js'>('svg');
  const [shown, setShown] = useState<Shown | null>(null);
  const [failed, setFailed] = useState<unknown>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const bench = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // The first parse at once, then debounced so a half-pasted SVG is not parsed on every key.
  useEffect(() => {
    const id = setTimeout(() => setSource(input), first.current ? 0 : 250);
    first.current = false;
    return () => clearTimeout(id);
  }, [input]);

  const flat = useMemo(() => (source === null ? null : flattenSvg(source, { places, keepShapes })), [source, places, keepShapes]);
  const ok = flat?.ok ? flat : null;
  const error = fileError || (flat && !flat.ok ? flat.error : '');

  useEffect(() => {
    if (!ok) return;
    let live = true;
    const { ink, grey, red } = PAPERS[paper];
    const host = bench.current;
    /** Laid out for a moment, hidden, to be measured: rebuilt from drawing elements only. */
    const measure = <T,>(svg: string, read: (el: SVGSVGElement) => T): T | null => {
      const clean = sanitizeSvg(svg);
      if (!clean.ok || !host) return null;
      host.replaceChildren(clean.svg);
      try { return read(clean.svg); } finally { host.replaceChildren(); }
    };
    const frame = frameOf(ok.source) ?? measure(ok.source, (el) => {
      const b = el.getBBox();
      const pad = Math.max(b.width, b.height) * 0.06 + 2;
      return [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2] as const;
    }) ?? ([0, 0, 300, 150] as const);
    const before = picture(ok.source, frame, ink);
    const after = picture(ok.svg, frame, ink);
    const drawing = measure(ok.svg, drawingOf);
    compare(before, after, overlay.current, grey, red).then(
      (diff) => { if (live) setShown({ of: ok, before, after, diff, drawing }); },
      () => { if (live) setFailed(ok); },
    );
    return () => { live = false; };
  }, [ok, paper]);

  async function readFile(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_SVG_CHARS * 4) {
      setFileError(`${file.name} is too big: the limit is ${MAX_SVG_CHARS.toLocaleString('en')} characters.`);
      return;
    }
    setFileError('');
    setInput(await file.text());
  }
  function type(text: string) {
    setFileError('');
    setInput(text);
  }
  function drop(e: DragEvent) {
    setOver(false);
    if (!e.dataTransfer.files.length) return; // dragged text goes where it is dropped
    e.preventDefault();
    void readFile(e.dataTransfer.files[0]);
  }

  const code = useMemo(() => {
    if (!ok) return '';
    if (tab === 'svg') return withSource(ok.output, SLUG, 'svg');
    return withSource(shown?.drawing ? jsCode(shown.drawing, version) : '// Nothing here for scrollDraw to draw: it draws paths and shapes.', SLUG, 'js');
  }, [ok, tab, shown, version]);
  const run = useMemo(() => (shown?.drawing && shown.of === ok ? htmlPage(shown.drawing, version) : null), [shown, ok, version]);

  function download() {
    if (!ok) return;
    // Elements pasted on their own need an <svg> to be a file.
    downloadText('flattened.svg', `${withSource(ok.fragment ? ok.svg : ok.output, SLUG, 'svg')}\n`, 'image/svg+xml');
  }

  const rows = ok ? [...ok.rows].sort((a, b) => Number(b.status === 'kept') - Number(a.status === 'kept') || a.i - b.i) : [];
  const current = shown?.of === ok ? shown : null;
  const diff = current?.diff;

  return (
    <div className="s2p flt">
      <div
        className="s2p-panel" data-over={over || undefined}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <label className="s2p-input">
          <span>{over ? 'Drop the file' : 'Paste an SVG, or drop an .svg file here'}</span>
          <textarea value={input} onChange={(e) => type(e.target.value)} spellCheck={false} rows={8} aria-label="SVG markup" />
        </label>

        <div className="s2p-controls">
          <Field label="decimal places">
            <Seg
              value={String(places)} options={PLACES.map(String)} labels={['exact', '4', '3', '2', '1']}
              onChange={(v) => setPlaces(v === 'exact' ? v : (Number(v) as Places))} label="Decimal places"
            />
          </Field>
          <Field label="rect, circle, ellipse, line, poly">
            <Seg
              value={keepShapes ? 'keep' : 'path'} options={['keep', 'path']} labels={['keep if possible', 'to path']}
              onChange={(v) => setKeepShapes(v === 'keep')} label="Basic shapes"
            />
          </Field>
          <Field label="preview paper">
            <Seg value={paper} options={['light', 'dark']} labels={['light', 'dark']} onChange={(v) => setPaper(v as Paper)} label="Preview paper" />
          </Field>
          <Field label="input">
            <span className="flt-three">
              <label className="s2p-btn flt-file">
                <input type="file" accept=".svg,image/svg+xml" onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }} />
                <span>Open</span>
              </label>
              <button type="button" className="s2p-btn" onClick={() => type(SAMPLE)}>Sample</button>
              <button type="button" className="s2p-btn" onClick={() => type('')}>Clear</button>
            </span>
          </Field>
        </div>

        {error && <p className="s2p-error" role="alert">{error}</p>}
        <div hidden={!!error}>
          <div className={`flt-stages is-${paper}`}>
            <Stage k="Before · as pasted">{shown && <Shot p={shown.before} alt="The SVG as pasted" />}</Stage>
            <Stage k="After · flattened">{shown && <Shot p={shown.after} alt="The SVG with its transforms flattened" />}</Stage>
            <Stage k="Overlay · differences in red">
              <canvas ref={overlay} width={1} height={1} role="img" aria-label="Both drawings on top of each other, with any difference in red" />
            </Stage>
          </div>
          <p className="flt-measure" role="status" data-bad={diff && diff.seen > 0 ? true : undefined}>
            {ok && failed === ok ? 'This browser could not draw that SVG as an image, so there is no comparison. The result below still applies.'
              : !current ? 'Comparing the two…'
                : !diff ? 'This browser does not let the page read the two pictures back, so they are not compared.'
                  : (
                    <>
                      <b>{!diff.inked ? 'Both pictures are empty in this frame.' : diff.max === 0 ? 'The same in every pixel.' : diff.seen === 0 ? 'No visible difference.' : `${diff.seen.toLocaleString('en')} ${diff.seen === 1 ? 'pixel differs' : 'pixels differ'}, in red above.`}</b>{' '}
                      Drawn {COMPARE_SIZE} px on the longer side, {diff.seen.toLocaleString('en')} of {diff.inked.toLocaleString('en')} pixels
                      differ by more than an edge moving one pixel. Largest difference in a single pixel: {diff.max} of 255.
                      Rounding moved no point by more than {shiftText(ok!.shift)}.
                      {diff.seen > 0 && places !== 'exact' ? ' More decimal places may close it.' : ''}
                    </>
                  )}
          </p>
        </div>
        <div ref={bench} className="flt-bench" aria-hidden="true" />
      </div>

      {ok && !error && (
        <>
          <div className="s2p-results">
            <p className="s2p-tally" data-tally>{summary(ok)}</p>
            {ok.warnings.length > 0 && (
              <ul className="s2p-warn" aria-label="Checks">{ok.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            )}
            {rows.length > 0 && (
              <div className="s2p-scroll" tabIndex={0} role="region" aria-label="What happened to each transform">
                <table className="flt-table">
                  <thead><tr><th>Element</th><th>Result</th><th>Transform as pasted</th><th>Notes</th></tr></thead>
                  <tbody>
                    {rows.slice(0, MAX_ROWS).map((r) => (
                      <tr key={r.i} data-status={r.status}>
                        <td>{r.label}</td>
                        <td>{STATUS[r.status]}</td>
                        <td>{r.was || 'from its group'}</td>
                        <td>{r.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {rows.length > MAX_ROWS && <p className="s2p-tally">And {rows.length - MAX_ROWS} more, all in the output below.</p>}
          </div>

          <div className="s2p-code">
            <div className="s2p-code-bar">
              <div className="s2p-tabs" role="tablist" aria-label="Output">
                {([['svg', 'SVG'], ['js', 'JavaScript']] as const).map(([k, label]) => (
                  <button key={k} type="button" role="tab" aria-selected={tab === k} className="s2p-tab" onClick={() => setTab(k)}>{label}</button>
                ))}
              </div>
              <button type="button" className="s2p-btn s2p-dl" onClick={download}>↓ Download .svg</button>
            </div>
            <CodeBox file={tab === 'svg' ? 'flattened.svg' : 'main.js'}>{code}</CodeBox>
            {run && <ToolExport title={RUN_TITLE} filename="flattened-drawing.html" html={run} />}
            {run && (
              <p className="s2p-legend">
                That page draws the shapes as lines. Text, images, gradients and CSS are not in it; the SVG tab keeps them all.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Stage({ k, children }: { k: string; children: ReactNode }) {
  return (
    <figure className="flt-stage">
      <figcaption>{k}</figcaption>
      <div>{children}</div>
    </figure>
  );
}

/** An SVG as an image: it runs nothing and loads nothing. next/image has nothing to do for a data URL. */
function Shot({ p, alt }: { p: Picture; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={p.url} width={p.width} height={p.height} alt={alt} />;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="s2p-field">
      <span className="s2p-field-k">{label}</span>
      {children}
    </div>
  );
}

function Seg({ value, options, labels, onChange, label }: {
  value: string; options: readonly string[]; labels: readonly string[]; onChange: (v: string) => void; label: string;
}) {
  return (
    <span className="s2p-seg" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}>{labels[i]}</button>
      ))}
    </span>
  );
}
