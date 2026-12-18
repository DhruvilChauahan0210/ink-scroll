import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createIcon, createIcons, getIcon, registerIcons, toSvg, PENDING } from '../src/runtime';
import { icon } from './helpers';

let now = 0;
let frames: ((t: number) => void)[] = [];
const flush = (ms: number) => {
  // Advance time in 16ms frames.
  for (let t = 0; t < ms; t += 16) {
    now += 16;
    const run = frames;
    frames = [];
    for (const f of run) f(now);
  }
};

beforeEach(() => {
  now = 0;
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => (frames.push(f), frames.length));
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
  document.body.innerHTML = '';
});
afterEach(() => vi.unstubAllGlobals());

const paths = (svg: Element) => Array.from(svg.children) as SVGElement[];

describe('createIcon', () => {
  it("renders Lucide's markup and draws on mount, stroke by stroke", async () => {
    const arrow = await icon('arrow-right');
    const done = vi.fn();
    const { element } = createIcon(arrow, document.body, { trigger: 'mount', duration: 800, onComplete: done });
    expect(element.getAttribute('class')).toBe('lucide lucide-arrow-right');
    expect(element.hasAttribute(PENDING)).toBe(false);
    const [shaft, head] = paths(element);
    flush(200);
    expect(shaft.style.visibility).toBe('');
    expect(head.style.visibility).toBe('hidden');
    flush(500);
    expect(head.style.visibility).toBe('');
    expect(head.style.strokeDasharray).not.toBe('');
    flush(200);
    expect(shaft.style.strokeDasharray).toBe('');
    expect(head.style.strokeDasharray).toBe('');
    expect(done).toHaveBeenCalledOnce();
  });

  it('rests drawn on hover, and redraws when the button around it is hovered', async () => {
    const check = await icon('check');
    const button = document.createElement('button');
    document.body.append(button);
    const { element } = createIcon(check, button, { trigger: 'hover', duration: 400 });
    const [stroke] = paths(element);
    expect(stroke.style.visibility).toBe('');
    expect(stroke.style.strokeDasharray).toBe('');
    button.dispatchEvent(new Event('pointerenter'));
    flush(64);
    expect(stroke.style.strokeDasharray).not.toBe('');
    // The check is reversed: drawn from its short stroke.
    expect(Number(stroke.style.strokeDashoffset)).toBeLessThan(0);
    flush(500);
    expect(stroke.style.strokeDasharray).toBe('');
  });

  it('redraws on click, only once with once', async () => {
    const check = await icon('check');
    const { element } = createIcon(check, document.body, { trigger: 'click', once: true, duration: 100 });
    const [stroke] = paths(element);
    element.dispatchEvent(new Event('click'));
    flush(48);
    expect(stroke.style.strokeDasharray).not.toBe('');
    flush(200);
    element.dispatchEvent(new Event('click'));
    flush(16);
    expect(stroke.style.strokeDasharray).toBe('');
  });

  it('just shows the icon under reduced motion', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
    const arrow = await icon('arrow-right');
    const { element } = createIcon(arrow, document.body, { trigger: 'mount' });
    flush(16);
    expect(element.hasAttribute(PENDING)).toBe(false);
    for (const p of paths(element)) {
      expect(p.style.visibility).toBe('');
      expect(p.style.strokeDasharray).toBe('');
    }
  });

  it('paints the scroll state at once, then shows the whole icon on destroy', async () => {
    const arrow = await icon('arrow-right');
    // jsdom has no layout: every rect is zero, so the icon sits at the top of a
    // 768px viewport, above its window ('top 95%' → 'top 65%'): fully drawn.
    const c = createIcon(arrow, document.body, { trigger: 'scroll' });
    expect(c.progress()).toBe(1);
    // A window still ahead of the icon: nothing drawn yet.
    const d = createIcon(arrow, document.body, { trigger: 'scroll', scrollStart: 'top -10%', scrollEnd: 'top -50%' });
    expect(d.progress()).toBe(0);
    expect(paths(d.element)[0].style.visibility).toBe('hidden');
    d.destroy();
    c.destroy();
    expect(paths(c.element).every((p) => p.style.visibility === '' && p.style.strokeDasharray === '')).toBe(true);
  });

  it('seek shows any point of the draw', async () => {
    const arrow = await icon('arrow-right');
    const c = createIcon(arrow, document.body, { trigger: 'none' });
    // trigger none is static: seek does nothing.
    c.seek(0);
    expect(paths(c.element)[0].style.visibility).toBe('');
    const d = createIcon(arrow, document.body, { trigger: 'click' });
    d.seek(0.3);
    expect(paths(d.element)[1].style.visibility).toBe('hidden');
    expect(d.progress()).toBeCloseTo(0.3);
  });

  it('passes Lucide props through: size, color, strokeWidth, absoluteStrokeWidth, className', async () => {
    const check = await icon('check');
    const { element } = createIcon(check, null, { size: 48, color: 'red', strokeWidth: 1.5, absoluteStrokeWidth: true, className: 'x', attributes: { 'aria-label': 'Done' } });
    expect(element.getAttribute('width')).toBe('48');
    expect(element.getAttribute('stroke')).toBe('red');
    expect(element.getAttribute('stroke-width')).toBe('0.75');
    expect(element.getAttribute('class')).toBe('lucide lucide-check x');
    expect(element.getAttribute('aria-label')).toBe('Done');
    expect(element.hasAttribute('aria-hidden')).toBe(false);
  });
});

describe('names and placeholders', () => {
  it('looks icons up by kebab, Pascal and alias names once registered', async () => {
    const pen = await icon('square-pen');
    expect(getIcon('square-pen')).toBeUndefined();
    registerIcons({ SquarePen: pen });
    expect(getIcon('SquarePen')).toBe(pen);
    expect(getIcon('edit')).toBe(pen);
    expect(getIcon('LucideSquarePenIcon')).toBe(pen);
    expect(() => createIcon('nope', document.body)).toThrow(/registerIcons/);
  });

  it("replaces Lucide's <i data-lucide> placeholders and starts toSvg() markup", async () => {
    const check = await icon('check');
    const menu = await icon('menu');
    document.body.innerHTML = `<i data-lucide="check" data-trigger="hover" class="big" id="a"></i>${toSvg(menu, { trigger: 'mount' })}`;
    expect(document.querySelector('svg')!.hasAttribute(PENDING)).toBe(true);
    const made = createIcons({ icons: { Check: check, Menu: menu } });
    expect(made).toHaveLength(2);
    const svg = document.getElementById('a')!;
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.getAttribute('class')).toBe('lucide lucide-check big');
    expect(document.querySelectorAll(`[${PENDING}]`)).toHaveLength(0);
  });
});
