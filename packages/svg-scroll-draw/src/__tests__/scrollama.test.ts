/**
 * `svg-scroll-draw/scrollama`: scrollama 3.2.0's API and the callbacks its
 * IntersectionObservers produce (order, direction, progress marks, the 1 or 0
 * before an exit, jumps, once, data-offset, enable/disable/destroy), what the
 * library adds (draw, reduced motion, re-measuring), and the React, Vue and
 * Svelte wrappers.
 *
 * jsdom has no layout: every element with a `data-top` is stubbed to sit that
 * many px down the document (inside a `data-box` scroller, down its content),
 * 400px tall unless `data-height` says otherwise, in an 800px viewport. Every
 * SVG shape is 100 long. scrollama itself, beside ours in a real browser, is
 * in e2e/scrollama.spec.ts; no DOM at all in ssr.test.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createElement, act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import scrollama, { scrollama as named, type CallbackResponse, type ProgressCallbackResponse, type ScrollamaInstance, type ScrollamaOptions } from '../scrollama';
import { Scrollama, Step } from '../scrollama/react';
import VueScrollama, { useScrollama } from '../scrollama/vue';
import { scrollamaAction } from '../scrollama/svelte';

// ── Helpers ───────────────────────────────────────────────────────────────────

let motionListeners: Array<(e: { matches: boolean }) => void>;
let reduced: boolean;
const realRect = Element.prototype.getBoundingClientRect;

beforeEach(() => {
  motionListeners = [];
  reduced = false;
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduced && q.includes('reduce'),
    media: q,
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => motionListeners.push(cb),
    removeEventListener: () => {},
  }));
  (SVGElement.prototype as unknown as { getTotalLength: () => number }).getTotalLength = () => 100;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const d = (this as HTMLElement).dataset ?? {};
    if (d.top == null) return realRect.call(this);
    let top = +d.top - window.scrollY;
    for (let p = this.parentElement; p; p = p.parentElement) if (p.dataset.box != null) top -= p.scrollTop;
    const height = d.height == null ? 400 : +d.height;
    return { left: 0, top, width: 600, height, x: 0, y: top, right: 600, bottom: top + height, toJSON() {} } as DOMRect;
  };
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
});

afterEach(() => {
  document.body.innerHTML = '';
  delete (SVGElement.prototype as unknown as { getTotalLength?: unknown }).getTotalLength;
  Element.prototype.getBoundingClientRect = realRect;
  vi.unstubAllGlobals();
});

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const frames = async () => {
  await frame();
  await frame();
};
const scrollTo = async (y: number, on: Element | Window = window) => {
  if (on === window) window.scrollY = y;
  else (on as Element).scrollTop = y;
  on.dispatchEvent(new Event('scroll'));
  await frames();
};

/** Steps 400px tall at 1000, 1600 and 2200: with the line at 400 they hold it from scroll 600–1000, 1200–1600, 1800–2200. */
function steps(tops = [1000, 1600, 2200], parent: HTMLElement = document.body): HTMLElement[] {
  return tops.map((top) => {
    const el = parent.appendChild(document.createElement('div'));
    el.className = 'step';
    el.dataset.top = String(top);
    return el;
  });
}

type Log = Array<string>;
/** An instance set up on `opts`, logging `enter 0 down`, `exit 1 up`, `progress 2 0.5`. */
function logged(opts: Partial<ScrollamaOptions> = {}): { s: ScrollamaInstance; log: Log } {
  const log: Log = [];
  const s = scrollama()
    .setup({ step: '.step', ...opts })
    .onStepEnter(({ index, direction }) => log.push(`enter ${index} ${direction}`))
    .onStepExit(({ index, direction }) => log.push(`exit ${index} ${direction}`))
    .onStepProgress(({ index, progress }) => log.push(`progress ${index} ${+progress.toFixed(4)}`));
  return { s, log };
}

function shape(id: string): SVGPathElement {
  let svg = document.querySelector('svg');
  if (!svg) svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
  const p = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
  p.id = id;
  return p;
}
const drawn = (el: Element) => 1 - Number((el as SVGElement).style.strokeDashoffset) / 100;

// ── scrollama's API ───────────────────────────────────────────────────────────

describe('the API', () => {
  it('scrollama() hands back a chainable instance with every method, as default and named export', () => {
    expect(named).toBe(scrollama);
    steps();
    const s = scrollama();
    for (const m of ['setup', 'onStepEnter', 'onStepExit', 'onStepProgress', 'resize', 'enable', 'disable', 'destroy', 'offset', 'offsetTrigger']) {
      expect(typeof (s as unknown as Record<string, unknown>)[m], m).toBe('function');
    }
    expect(s.setup({ step: '.step' })).toBe(s);
    expect(s.onStepEnter(() => {})).toBe(s);
    expect(s.resize()).toBe(s);
    expect(s.disable()).toBe(s);
    expect(s.enable()).toBe(s);
    expect(s.destroy()).toBe(s);
  });

  it('numbers the steps with data-scrollama-index, from a selector, a NodeList, an array or one element', () => {
    const els = steps();
    scrollama().setup({ step: '.step' });
    expect(els.map((e) => e.getAttribute('data-scrollama-index'))).toEqual(['0', '1', '2']);
    for (const step of [document.querySelectorAll('.step'), els, els[1]]) {
      const log: number[] = [];
      window.scrollY = 1400;
      scrollama().setup({ step }).onStepEnter(({ index }) => log.push(index));
      expect(log).toEqual([]);
    }
  });

  it('the offset is 0.5 by default; offset() and offsetTrigger() read and set it', () => {
    steps();
    const s = scrollama().setup({ step: '.step' });
    expect(s.offset()).toBe(0.5);
    expect(s.offsetTrigger(0.25)).toBe(s);
    expect(s.offset()).toBe(0.25);
    s.offset('120px');
    expect(s.offsetTrigger()).toBe(120);
  });

  it('warns, and does nothing, with no steps; a callback that is not a function is refused', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const s = scrollama().setup({ step: '.none' });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no step elements'));
    expect(s.onStepEnter('nope' as never)).toBe(s);
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});

// ── Enter and exit ────────────────────────────────────────────────────────────

describe('enter and exit', () => {
  it('fire after setup, so callbacks registered after it see the first enter; at the top of the page the direction is undefined', async () => {
    steps([200, 800]);
    const { log } = logged();
    expect(log).toEqual([]);
    await frames();
    expect(log).toEqual(['enter 0 undefined']);
  });

  it('a page loaded scrolled reports down', async () => {
    window.scrollY = 1400;
    steps();
    const { log } = logged();
    await frames();
    expect(log).toEqual(['enter 1 down']);
  });

  it('down through every step and back up: enter and exit for each, with the direction', async () => {
    steps();
    const { log } = logged();
    for (const y of [800, 1100, 1400, 1700, 2000, 2400]) await scrollTo(y);
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'enter 1 down', 'exit 1 down', 'enter 2 down', 'exit 2 down']);
    log.length = 0;
    for (const y of [2000, 1700, 1400, 1100, 800, 0]) await scrollTo(y);
    expect(log).toEqual(['enter 2 up', 'exit 2 up', 'enter 1 up', 'exit 1 up', 'enter 0 up', 'exit 0 up']);
  });

  it('a jump goes straight past the steps between; each frame reports in step order (up: the enter first)', async () => {
    steps();
    const { log } = logged();
    await scrollTo(800);
    await scrollTo(2000);
    await scrollTo(800);
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'enter 2 down', 'enter 0 up', 'exit 2 up']);
  });

  it('adjacent steps both hold a line on their shared edge, as the observers count it', async () => {
    steps([1000, 1400]);
    const { log } = logged();
    await scrollTo(800);
    await scrollTo(1000);
    await scrollTo(1100);
    expect(log).toEqual(['enter 0 down', 'enter 1 down', 'exit 0 down']);
  });

  it('once: enter fires the first time only, exit every time', async () => {
    steps();
    const { log } = logged({ once: true });
    for (const y of [800, 1100, 800, 1100]) await scrollTo(y);
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'exit 0 down']);
  });

  it('data-offset moves one step\'s line, as a fraction or in px; offset in px moves them all', async () => {
    const [a, b] = steps([1000, 1600]);
    a.dataset.offset = '0.25'; // line at 200: held from 800 to 1200
    b.dataset.offset = '100px'; // line at 100: held from 1500 to 1900
    const { log } = logged();
    await scrollTo(700);
    await scrollTo(900);
    await scrollTo(1450);
    await scrollTo(1550);
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'enter 1 down']);

    document.body.innerHTML = '';
    window.scrollY = 0;
    steps([1000]);
    const px = logged({ offset: '700px' }); // held from 300 to 700
    await scrollTo(350);
    expect(px.log).toEqual(['enter 0 down']);
  });
});

// ── Progress ──────────────────────────────────────────────────────────────────

describe('progress', () => {
  it('reports where the line is through the step, after the enters and exits of the frame', async () => {
    steps();
    const { log } = logged({ progress: true });
    await scrollTo(602);
    await scrollTo(702);
    await scrollTo(1302);
    expect(log).toEqual(['enter 0 down', 'progress 0 0.005', 'progress 0 0.255', 'progress 0 1', 'exit 0 down', 'enter 1 down', 'progress 1 0.255']);
  });

  it('only when it crosses a threshold mark: 4px by default, or `threshold`', async () => {
    steps();
    const { log } = logged({ progress: true });
    await scrollTo(801);
    await scrollTo(802);
    await scrollTo(803);
    await scrollTo(805);
    expect(log.filter((l) => l.startsWith('progress'))).toEqual(['progress 0 0.5025', 'progress 0 0.5125']);

    document.body.innerHTML = '';
    window.scrollY = 0;
    steps();
    const coarse = logged({ progress: true, threshold: 100 });
    for (const y of [650, 690, 710, 790]) await scrollTo(y);
    expect(coarse.log.filter((l) => l.startsWith('progress'))).toEqual(['progress 0 0.125', 'progress 0 0.275']);
  });

  it('a 1 before an exit downward and a 0 before one upward, unless already reported', async () => {
    steps();
    const { log } = logged({ progress: true });
    await scrollTo(800);
    await scrollTo(1100);
    await scrollTo(800);
    await scrollTo(500);
    // Back in at 0.5: the band's share moved from 0.75 to 0.5, across marks, so that is reported too.
    expect(log).toEqual(['enter 0 down', 'progress 0 0.5', 'progress 0 1', 'exit 0 down', 'enter 0 up', 'progress 0 0.5', 'progress 0 0', 'exit 0 up']);
  });

  it('coming back up into a step reports progress only once the line crosses a mark, as an observer would', async () => {
    steps();
    const { log } = logged({ progress: true });
    await scrollTo(1100);
    log.length = 0;
    await scrollTo(1003); // past the bottom by 3px: 0.9925 of the band either way, the same mark
    await scrollTo(997);
    expect(log).toEqual(['enter 0 up']);
    await scrollTo(990);
    expect(log).toEqual(['enter 0 up', 'progress 0 0.975']);
  });

  it('includes the direction', async () => {
    steps();
    const got: ProgressCallbackResponse[] = [];
    scrollama().setup({ step: '.step', progress: true }).onStepProgress((r) => got.push(r));
    await scrollTo(800);
    expect(got[0]).toMatchObject({ index: 0, progress: 0.5, direction: 'down' });
    expect(got[0].element.className).toBe('step');
  });
});

// ── enable, disable, destroy, resize ──────────────────────────────────────────

describe('enable, disable, destroy, resize', () => {
  it('disabled, nothing fires; enabled again, what changed meanwhile fires once, as a jump', async () => {
    steps();
    const { s, log } = logged();
    await scrollTo(800);
    s.disable();
    await scrollTo(1400);
    expect(log).toEqual(['enter 0 down']);
    s.enable();
    await frames();
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'enter 1 down']);
    s.enable();
    await frames();
    expect(log).toHaveLength(3);
  });

  it('destroy drops the callbacks', async () => {
    steps();
    const { s, log } = logged();
    await scrollTo(800);
    s.destroy();
    await scrollTo(1400);
    s.enable();
    await scrollTo(2000);
    expect(log).toEqual(['enter 0 down']);
  });

  it('resize() measures again: a step that moved triggers where it is now', async () => {
    const [a] = steps([1000]);
    const { s, log } = logged();
    await scrollTo(500);
    expect(log).toEqual([]);
    a.dataset.top = '800'; // held from 400 to 800 now
    s.resize();
    await frames();
    expect(log).toEqual(['enter 0 down']);
  });

  it('a second setup() replaces the first', async () => {
    steps();
    const s = scrollama();
    const log: number[] = [];
    s.setup({ step: '.step' });
    s.setup({ step: '.step', offset: 0 });
    s.onStepEnter(({ index }) => log.push(index));
    await scrollTo(1100); // line at 0: step 0 holds it from 1000 to 1400
    expect(log).toEqual([0]);
  });
});

// ── container and root ────────────────────────────────────────────────────────

describe('container and root', () => {
  it('container: the steps scroll inside it', async () => {
    const box = document.body.appendChild(document.createElement('div'));
    box.dataset.box = '';
    steps([1000, 1600], box);
    const { log } = logged({ container: box });
    await scrollTo(800, box);
    await scrollTo(1400, box);
    expect(log).toEqual(['enter 0 down', 'exit 0 down', 'enter 1 down']);
  });

  it('container on a scrolling page: the page scroll moves the steps under the line too', async () => {
    const box = document.body.appendChild(document.createElement('div'));
    box.dataset.box = '';
    steps([1000], box);
    const { log } = logged({ container: box });
    await scrollTo(400, box);
    await scrollTo(400);
    expect(log).toEqual(['enter 0 down']);
  });

  it('root: the offset is measured from its top', async () => {
    const root = document.body.appendChild(document.createElement('div'));
    root.dataset.top = '0';
    root.dataset.height = '600';
    root.dataset.box = '';
    Object.defineProperty(root, 'getBoundingClientRect', { value: () => ({ top: 100, height: 600 }) as DOMRect });
    steps([1000], root);
    const { log } = logged({ root });
    await scrollTo(450, root); // line at 100 + 400 = 500, the step's top at 1000 - 450 + 0: not yet
    await scrollTo(550, root);
    expect(log).toEqual(['enter 0 down']);
  });
});

// ── draw ──────────────────────────────────────────────────────────────────────

describe('draw', () => {
  it('data-draw: the step draws its shapes across its own progress, undrawn before and drawn after, at setup already', async () => {
    const [a] = steps([1000]);
    const line = shape('l');
    a.dataset.draw = '#l';
    scrollama().setup({ step: '.step' });
    expect(line.style.strokeDasharray).toBe('100 200');
    expect(drawn(line)).toBe(0);
    await scrollTo(700);
    expect(drawn(line)).toBeCloseTo(0.25);
    await scrollTo(1200);
    expect(drawn(line)).toBe(1);
    await scrollTo(0);
    expect(drawn(line)).toBe(0);
  });

  it('a jump past a step leaves its shapes drawn; a group draws every shape in it', async () => {
    const [a, b] = steps([1000, 1600]);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.id = 'g';
    shape('x').after(g);
    g.append(shape('y'), shape('z'));
    g.append(...Array.from(document.querySelectorAll('#y, #z')));
    a.dataset.draw = '#g';
    b.dataset.draw = '#x';
    scrollama().setup({ step: '.step' });
    await scrollTo(2000);
    expect([drawn(document.getElementById('y')!), drawn(document.getElementById('z')!), drawn(document.getElementById('x')!)]).toEqual([1, 1, 1]);
  });

  it('the draw option: every step draws its equal share, holding between steps', async () => {
    steps();
    const route = shape('route');
    scrollama().setup({ step: '.step', draw: '#route' });
    expect(drawn(route)).toBe(0);
    await scrollTo(800);
    expect(drawn(route)).toBeCloseTo(1 / 6);
    await scrollTo(1100);
    expect(drawn(route)).toBeCloseTo(1 / 3);
    await scrollTo(1400);
    expect(drawn(route)).toBeCloseTo(1 / 2);
    await scrollTo(3000);
    expect(drawn(route)).toBe(1);
  });

  it('once: what is drawn stays drawn', async () => {
    const [a] = steps([1000]);
    const line = shape('l');
    a.dataset.draw = '#l';
    scrollama().setup({ step: '.step', once: true });
    await scrollTo(800);
    await scrollTo(0);
    expect(drawn(line)).toBeCloseTo(0.5);
  });

  it('reduced motion: drawn at setup; turned on mid-visit, drawn at once; the callbacks fire as ever', async () => {
    reduced = true;
    const [a] = steps([1000]);
    const line = shape('l');
    a.dataset.draw = '#l';
    const { log } = logged();
    expect(drawn(line)).toBe(1);
    await scrollTo(800);
    expect(log).toEqual(['enter 0 down']);

    document.body.innerHTML = '';
    reduced = false;
    window.scrollY = 0;
    const [b] = steps([1000]);
    const late = shape('m');
    b.dataset.draw = '#m';
    scrollama().setup({ step: '.step' });
    expect(drawn(late)).toBe(0);
    motionListeners.forEach((cb) => cb({ matches: true }));
    expect(drawn(late)).toBe(1);
  });

  it('destroy gives the shapes their own dash back', () => {
    const [a] = steps([1000]);
    const line = shape('l');
    line.style.strokeDasharray = '4 2';
    a.dataset.draw = '#l';
    const s = scrollama().setup({ step: '.step' });
    expect(line.style.strokeDasharray).toBe('100 200');
    s.destroy();
    expect(line.style.strokeDasharray).toBe('4 2');
    expect(line.style.strokeDashoffset).toBe('');
  });
});

describe('debug', () => {
  it('marks each offset line on the page, and takes the marks away on destroy', () => {
    const [, b] = steps([1000, 1600]);
    b.dataset.offset = '100px';
    const s = scrollama().setup({ step: '.step', debug: true });
    const marks = Array.from(document.querySelectorAll<HTMLElement>('.scrollama__debug-offset'));
    expect(marks.map((m) => [m.style.top, m.textContent])).toEqual([['400px', 'trigger: 0.5'], ['100px', 'trigger: 100px']]);
    s.destroy();
    expect(document.querySelector('.scrollama__debug-offset')).toBeNull();
  });
});

// ── Wrappers ──────────────────────────────────────────────────────────────────

describe('React: <Scrollama> and <Step>, as react-scrollama', () => {
  let root: Root | null = null;
  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });
  afterEach(() => {
    act(() => root?.unmount());
    root = null;
  });

  it('steps are the children; callbacks get the step\'s data; the offset is 0.3 by default; unmount stops it', async () => {
    const got: unknown[] = [];
    const tops = [1000, 1600];
    const host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    act(() =>
      root!.render(
        createElement(
          Scrollama,
          { onStepEnter: ({ data, index, direction }: { data: unknown; index: number; direction: string }) => got.push([data, index, direction]) },
          tops.map((top, i) => createElement(Step, { data: `step-${i}`, key: i, children: createElement('div', { 'data-top': top, className: 'r' }) })),
        ),
      ),
    );
    await scrollTo(800); // line at 240: step 0 holds it from 760
    await scrollTo(1400);
    expect(got).toEqual([['step-0', 0, 'down'], ['step-1', 1, 'down']]);
    act(() => root!.unmount());
    root = null;
    await scrollTo(800);
    expect(got).toHaveLength(2);
  });

  it('progress only with onStepProgress; new steps and new data are picked up', async () => {
    const got: string[] = [];
    function Story() {
      const [n, setN] = useState(1);
      (Story as unknown as { grow: () => void }).grow = () => setN(2);
      return createElement(
        Scrollama,
        { offset: 0.5, onStepProgress: ({ data, progress }: { data: unknown; progress: number }) => got.push(`${data} ${progress}`) },
        Array.from({ length: n }, (_, i) => createElement(Step, { data: `${n}:${i}`, key: i, children: createElement('div', { 'data-top': 1000 + i * 600 }) })),
      );
    }
    root = createRoot(document.body.appendChild(document.createElement('div')));
    act(() => root!.render(createElement(Story)));
    await scrollTo(800);
    act(() => (Story as unknown as { grow: () => void }).grow());
    await scrollTo(1400);
    expect(got).toEqual(['1:0 0.5', '2:1 0.5']);
  });
});

describe('Vue: <Scrollama> and useScrollama, as vue-scrollama', () => {
  it('its direct children are the steps; step-progress turns progress on; a new child is picked up; unmount stops it', async () => {
    const got: string[] = [];
    const n = ref(1);
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      render: () =>
        h(
          VueScrollama,
          {
            offset: 0.5,
            onStepEnter: (r: CallbackResponse) => got.push(`enter ${r.index}`),
            onStepProgress: (r: ProgressCallbackResponse) => got.push(`progress ${r.index} ${r.progress}`),
          },
          () => Array.from({ length: n.value }, (_, i) => h('div', { 'data-top': 1000 + i * 600, key: i })),
        ),
    });
    app.mount(host);
    await nextTick();
    expect(host.querySelector('.scrollama__steps')).not.toBeNull();
    await scrollTo(800);
    n.value = 2;
    await nextTick();
    await Promise.resolve();
    await scrollTo(1400);
    expect(got).toEqual(['enter 0', 'progress 0 0.5', 'enter 1', 'progress 1 0.5']);
    app.unmount();
    await scrollTo(800);
    expect(got).toHaveLength(4);
  });

  it('useScrollama: steps by stepSelector in the container, controls returned', async () => {
    const got: number[] = [];
    let controls: ReturnType<typeof useScrollama> | undefined;
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      setup() {
        const el = ref<HTMLElement | null>(null);
        controls = useScrollama({ container: el, stepSelector: '.s', onStepEnter: (r) => got.push(r.index) });
        return () => h('section', { ref: el }, [h('p', { 'data-top': 200 }), h('div', { class: 's', 'data-top': 1000 })]);
      },
    });
    app.mount(host);
    expect(controls!.isReady.value).toBe(true);
    expect(controls!.resize()).toBe(true);
    await scrollTo(800);
    expect(got).toEqual([0]);
    controls!.destroy();
    expect(controls!.isReady.value).toBe(false);
    app.unmount();
  });
});

describe('Svelte: scrollamaAction', () => {
  it('the node\'s children are the steps; callbacks and events; a new callback is used live, a new option sets up again', async () => {
    const node = document.body.appendChild(document.createElement('div'));
    steps([1000, 1600], node);
    const got: string[] = [];
    node.addEventListener('stepenter', (e) => got.push(`event ${(e as CustomEvent).detail.index}`));
    const action = scrollamaAction(node, { onStepEnter: (r) => got.push(`a ${r.index}`) });
    await scrollTo(800);
    action.update({ onStepEnter: (r) => got.push(`b ${r.index}`) });
    await scrollTo(1450);
    expect(got).toEqual(['a 0', 'event 0', 'b 1', 'event 1']);
    action.update({ offset: 0, onStepProgress: (r) => got.push(`p ${r.index} ${r.progress}`) });
    await frames();
    await scrollTo(1700); // line at 0: step 1 from 1600
    expect(got.slice(4)).toEqual(['event 1', 'p 1 0.25']);
    action.destroy();
    await scrollTo(800);
    expect(got).toHaveLength(6);
  });
});
