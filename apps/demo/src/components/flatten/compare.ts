/**
 * Draws the SVG as pasted and as flattened, and compares them pixel by pixel.
 *
 * Both are drawn as images. A browser runs no script in an SVG shown as an
 * image, fires none of its event handlers and loads nothing it links to, so a
 * pasted file can be shown whole: its text, gradients and CSS included.
 *
 * Browser-only.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
/** The longer side the two are compared at, in pixels. */
export const COMPARE_SIZE = 1000;
/**
 * How far a channel, of 255, has to be from everything within a pixel of the
 * same place in the other picture for a pixel to count as different. The two
 * are never the same in every pixel: a browser draws a circle and an arc from
 * a few curves close to it, and measures dashes along those, and picks other
 * curves once the shape has other numbers. That moves an edge by a fraction of
 * a pixel (up to 250 of 255 on a dash's end, with nothing to be seen).
 */
export const SEEN = 32;

export type Picture = { url: string; width: number; height: number };
export type Difference = {
  /** The largest difference in one colour channel of one pixel, 0 to 255. */
  max: number;
  /** Pixels past SEEN, edges moved by up to one pixel not counted. */
  seen: number;
  /** Pixels where either picture has something. */
  inked: number;
};

const positive = (raw: string | null) => (raw && /^\s*\d*\.?\d+(px)?\s*$/.test(raw) && parseFloat(raw) > 0 ? parseFloat(raw) : null);

/** The viewBox to show the drawing in: its own, or its width and height; null when it has neither. */
export function frameOf(svg: string): [number, number, number, number] | null {
  const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const vb = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
  if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) return vb as [number, number, number, number];
  const [w, h] = [positive(root.getAttribute('width')), positive(root.getAttribute('height'))];
  return w && h ? [0, 0, w, h] : null;
}

/**
 * A copy of the SVG as an image URL: framed by `frame`, sized to compare, with
 * `ink` as its currentColor and its animations stopped, so both are caught at
 * the same moment.
 */
export function picture(svg: string, frame: readonly [number, number, number, number], ink: string): Picture {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  const k = COMPARE_SIZE / Math.max(frame[2], frame[3]);
  const [width, height] = [Math.max(1, Math.round(frame[2] * k)), Math.max(1, Math.round(frame[3] * k))];
  root.setAttribute('viewBox', frame.join(' '));
  root.setAttribute('width', String(width));
  root.setAttribute('height', String(height));
  if (!root.hasAttribute('color')) root.setAttribute('color', ink);
  for (const el of Array.from(doc.getElementsByTagName('*'))) {
    if (el.namespaceURI === SVG_NS && ['animate', 'set', 'animateTransform', 'animateMotion', 'script'].includes(el.localName)) el.remove();
  }
  const still = doc.createElementNS(SVG_NS, 'style');
  still.textContent = '*{animation:none!important;transition:none!important}';
  root.appendChild(still);
  return { url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(root))}`, width, height };
}

async function load(p: Picture): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = p.url;
  await img.decode();
  return img;
}

/** Whether pixel i of `a` is unlike every pixel of `b` within one of the same place. */
function stands(a: Uint8ClampedArray, b: Uint8ClampedArray, i: number, channel: number, w: number, h: number): boolean {
  const [x, y] = [i % w, Math.floor(i / w)];
  let low = 255;
  let high = 0;
  for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) {
    for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) {
      const n = b[(v * w + u) * 4 + channel];
      low = Math.min(low, n);
      high = Math.max(high, n);
    }
  }
  const p = a[i * 4 + channel];
  return p > high + SEEN || p < low - SEEN;
}

/**
 * Draws both on white and on black (so ink of either colour shows), returns
 * the difference and paints it on `out`: what matches in grey, what does not
 * in red. Null where the browser will not read a canvas back.
 */
export async function compare(a: Picture, b: Picture, out: HTMLCanvasElement | null, grey: string, red: string): Promise<Difference | null> {
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [a.width, a.height];
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const n = a.width * a.height;
  const seen = new Uint8Array(n);
  let max = 0;
  const ink = new Uint8Array(n);
  try {
    for (const paper of [255, 0]) {
      const [pa, pb] = [ia, ib].map((img) => {
        ctx.fillStyle = paper ? '#fff' : '#000';
        ctx.fillRect(0, 0, a.width, a.height);
        ctx.drawImage(img, 0, 0, a.width, a.height);
        return ctx.getImageData(0, 0, a.width, a.height).data;
      });
      for (let i = 0; i < n; i++) {
        for (let c = i * 4; c < i * 4 + 3; c++) {
          const by = Math.abs(pa[c] - pb[c]);
          max = Math.max(max, by);
          if (by > SEEN && !seen[i] && (stands(pa, pb, i, c % 4, a.width, a.height) || stands(pb, pa, i, c % 4, a.width, a.height))) seen[i] = 1;
          ink[i] = Math.max(ink[i], Math.abs(pa[c] - paper), Math.abs(pb[c] - paper));
        }
      }
    }
  } catch {
    return null; // a tainted canvas
  }
  const d: Difference = { max, seen: 0, inked: 0 };
  for (let i = 0; i < n; i++) {
    d.seen += seen[i];
    if (ink[i] > 8) d.inked++;
  }
  const to = out?.getContext('2d');
  if (out && to) {
    [out.width, out.height] = [a.width, a.height];
    const [g, r] = [grey, red].map((colour) => {
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data;
    });
    const img = to.createImageData(a.width, a.height);
    for (let i = 0; i < n; i++) {
      const c = seen[i] ? r : g;
      img.data.set([c[0], c[1], c[2], seen[i] ? 255 : ink[i]], i * 4);
    }
    to.putImageData(img, 0, 0);
  }
  return d;
}
