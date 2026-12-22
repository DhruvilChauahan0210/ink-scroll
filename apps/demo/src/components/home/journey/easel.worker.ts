/** Paints one band of the screen, away from the page: see `easel.ts`. */
import type { Done, Job, Look, Setup } from './easel';

const here = self as unknown as {
  onmessage: ((e: MessageEvent<Setup | Job>) => void) | null;
  postMessage(m: Done | { ready: boolean }, hand?: Transferable[]): void;
  fonts?: FontFaceSet;
};
let sheet: OffscreenCanvas | null = null;
let ink: OffscreenCanvasRenderingContext2D | null = null;
let looks: Look[] = [];

/** The page's own typefaces: a worker has none of them until it is given them. */
async function setUp({ faces, fonts, says }: Setup) {
  if (!here.fonts || !new OffscreenCanvas(1, 1).getContext('2d')) return false;
  for (const { family, src, how } of faces) here.fonts.add(new FontFace(family, src, how));
  await Promise.all(fonts.map((f) => here.fonts!.load(f, says)));
  return true;
}

function paint({ no, w, h, top, k, sheets, looks: fresh }: Job) {
  if (fresh) looks = fresh;
  if (!sheet || !ink || sheet.width !== w || sheet.height !== h) {
    sheet = new OffscreenCanvas(w, h);
    // On the processor: for thousands of small shapes with many corners that is the quicker of the two.
    ink = sheet.getContext('2d', { willReadFrequently: true })!;
  }
  const x = ink;
  const out = sheets.map((list) => {
    if (!list.length) return null;
    x.setTransform(k, 0, 0, k, 0, -top * k);
    x.lineCap = x.lineJoin = 'round';
    for (let i = 0; i < list.length; ) {
      const look = looks[list[i++] as number];
      x.globalAlpha = list[i++] as number;
      const what = list[i++] as string;
      if (look.font) {
        const m = list[i++] as number[];
        x.textAlign = list[i++] ? 'center' : 'left';
        x.font = look.font;
        x.letterSpacing = look.gap ?? '0px';
        x.textRendering = 'geometricPrecision';
        x.setTransform(k * m[0], k * m[1], k * m[2], k * m[3], k * m[4], k * (m[5] - top));
        // The outline of a label goes under its letters.
        if (look.line) { x.strokeStyle = look.line; x.lineWidth = look.wide; x.strokeText(what, 0, 0); }
        if (look.fill) { x.fillStyle = look.fill; x.fillText(what, 0, 0); }
        x.setTransform(k, 0, 0, k, 0, -top * k);
        continue;
      }
      const path = new Path2D(what);
      if (look.glow) {
        const [cx, cy, r] = list[i++] as number[];
        const light = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        for (const [at, colour] of look.glow) light.addColorStop(at, colour);
        x.fillStyle = light;
        x.fill(path);
      }
      if (look.fill) { x.fillStyle = look.fill; x.fill(path, look.rule); }
      if (look.line) { x.strokeStyle = look.line; x.lineWidth = look.wide; x.stroke(path); }
    }
    return sheet!.transferToImageBitmap();
  });
  here.postMessage({ no, out }, out.filter((b): b is ImageBitmap => !!b));
}

here.onmessage = ({ data }) => {
  if ('faces' in data) setUp(data).then((ready) => here.postMessage({ ready }), () => here.postMessage({ ready: false }));
  else paint(data);
};
