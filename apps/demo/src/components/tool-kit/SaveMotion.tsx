'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BACKDROPS, Cancelled, PAINT, SIZES, downloadBlob, toGif, toVideo, videoType, type Backdrop, type FrameSource, type Size,
} from '@/lib/animation-export';
import './tool-kit.css';

/**
 * "Save it" under a tool's preview: the animation as a GIF or a video, drawn
 * in the browser (lib/animation-export.ts). `make` builds what is drawn, at
 * the size and in the ink asked for, when a button is pressed.
 */
export function SaveMotion({
  name,
  make,
  onSvg,
  back: given,
  after,
}: {
  /** The file's name, without the extension. */
  name: string;
  make: (o: { size: Size; ink: string }) => FrameSource;
  /** Saves the SVG, for the tools that write one. */
  onSvg?: () => void;
  /** The backdrop, when the tool has its own control for it: the other choices then fold away. */
  back?: Backdrop;
  /** Shown beside the file's name once something is saved. */
  after?: ReactNode;
}) {
  const [size, setSize] = useState<Size>(720);
  const [picked, setBack] = useState<Backdrop>('white');
  const back = given ?? picked;
  const [repeat, setRepeat] = useState(true);
  const [first, setFirst] = useState(false);
  const [busy, setBusy] = useState<{ kind: 'GIF' | 'video'; share: number } | null>(null);
  const [said, setSaid] = useState('');
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);

  async function save(kind: 'GIF' | 'video') {
    if (job.current) return;
    const ctl = new AbortController();
    job.current = ctl;
    setSaid('');
    setBusy({ kind, share: 0 });
    let src: FrameSource | null = null;
    let last = 0;
    // A new percent, not every frame: the page is busy enough.
    const onProgress = (share: number) => {
      if (share - last < 0.02 && share < 1) return;
      last = share;
      setBusy({ kind, share });
    };
    try {
      const paint = PAINT[back];
      src = make({ size, ink: paint.ink });
      const { width, height } = src;
      let file: string;
      let blob: Blob;
      if (kind === 'GIF') {
        blob = await toGif(src, { back: paint.back, finishedFirst: first, repeat, onProgress, signal: ctl.signal });
        file = `${name}.gif`;
      } else {
        const v = await toVideo(src, { back: paint.back ?? '#ffffff', onProgress, signal: ctl.signal });
        blob = v.blob;
        file = `${name}.${v.ext}`;
      }
      downloadBlob(file, blob);
      setSaid(`Saved ${file} · ${width} × ${height} · ${kb(blob.size)}`);
    } catch (e) {
      if (!(e instanceof Cancelled)) setSaid(e instanceof Error ? e.message : 'That did not work in this browser.');
    } finally {
      src?.dispose?.();
      job.current = null;
      setBusy(null);
    }
  }

  const options = (
    <>
      <label className="tk-save-f">
        <span>longest side</span>
        <select value={size} disabled={!!busy} onChange={(e) => setSize(Number(e.target.value) as Size)}>
          {SIZES.map((n) => <option key={n} value={n}>{n}px</option>)}
        </select>
      </label>
      {given ? null : <label className="tk-save-f">
        <span>background</span>
        <select value={back} disabled={!!busy} onChange={(e) => setBack(e.target.value as Backdrop)}>
          {BACKDROPS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </label>}
      <label className="tk-save-f">
        <span>GIF plays</span>
        <select value={repeat ? 'on' : 'once'} disabled={!!busy} onChange={(e) => setRepeat(e.target.value === 'on')}>
          <option value="on">again and again</option>
          <option value="once">once</option>
        </select>
      </label>
      <label className="tk-save-c">
        <input type="checkbox" checked={first} disabled={!!busy} onChange={(e) => setFirst(e.target.checked)} />
        <span>GIF opens finished, for email</span>
      </label>
    </>
  );

  return (
    <div className="tk-save" role="group" aria-label="Save the animation">
      <div className="tk-save-row">
        <span className="tk-export-k">Save it</span>
        <button type="button" className="tk-btn tk-btn-solid" disabled={!!busy} onClick={() => save('GIF')}>↓ GIF</button>
        <button
          type="button" className="tk-btn tk-btn-solid" disabled={!!busy}
          onClick={() => (videoType() ? save('video') : setSaid('This browser cannot record a video. The GIF works everywhere.'))}
        >
          ↓ Video
        </button>
        {onSvg ? <button type="button" className="tk-btn tk-btn-solid" disabled={!!busy} onClick={onSvg}>↓ SVG</button> : null}
        {given ? <details className="tk-save-more"><summary>File options</summary><div className="tk-save-row">{options}</div></details> : options}
      </div>
      <p className="tk-save-s" role="status">
        {busy ? (
          <>
            <span className="tk-save-bar" aria-hidden="true"><i style={{ transform: `scaleX(${busy.share})` }} /></span>
            <span>{busy.kind === 'GIF' ? 'Drawing the frames' : 'Recording it as it plays'}</span>
            <button type="button" className="tk-save-x" onClick={() => job.current?.abort()}>Stop</button>
          </>
        ) : said ? <><span>{said}</span>{said.startsWith('Saved') ? after : null}</> : 'Made in your browser: nothing is uploaded, and there is no watermark.'}
      </p>
    </div>
  );
}

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
