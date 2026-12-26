import { act, createElement, createRef, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createApp, h, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createIcon, drawIcon, toSvg, PENDING } from '../src/runtime';
import { registerIcons } from '../src/element/define';
import { createDrawIcon } from '../src/react/runtime';
import { createMorphIcon } from '../src/react/morph-runtime';
import { createMorphVueIcon } from '../src/vue/morph-runtime';
import { createVueIcon } from '../src/vue/runtime';
import { createIcon as createMorphing } from '../src/morph/create';
import { morphIcon } from '../src/morph/runtime';
import type { IconData } from '../src/core/types';
import { CHECK, FakeObserver, LINE, fakeFrames } from './helpers-dom';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let flush: (ms: number) => void;
beforeEach(() => {
  flush = fakeFrames();
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  document.body.innerHTML = '';
});
afterEach(() => vi.unstubAllGlobals());

const stroke = (root: Element) => (root.querySelector('path') as SVGElement).style;
const whole = (root: Element) => !stroke(root).visibility && !stroke(root).strokeDasharray;
const MENU: IconData = { ...LINE, morphs: { check: { a: LINE, b: CHECK, t: [[[5, 12, 5, 12, 19, 12, 19, 12], [20, 6, 20, 6, 4, 12, 4, 12]]] } }, morph: morphIcon };

describe('view draws once', () => {
  it('stays drawn when it leaves and comes back', () => {
    const { element } = createIcon(CHECK, document.body);
    FakeObserver.see(element, true);
    flush(900);
    expect(whole(element)).toBe(true);
    FakeObserver.see(element, false);
    expect(whole(element)).toBe(true);
    FakeObserver.see(element, true);
    flush(64);
    expect(whole(element)).toBe(true);
  });

  it('draws again on each entry with once: false', () => {
    const { element } = createIcon(CHECK, document.body, { once: false });
    FakeObserver.see(element, true);
    flush(900);
    FakeObserver.see(element, false);
    expect(stroke(element).visibility).toBe('hidden');
    FakeObserver.see(element, true);
    flush(900);
    expect(whole(element)).toBe(true);
  });

  it('drawing one icon twice: each draw hears that it is on screen, and one ending leaves the other', () => {
    const { element, destroy } = createIcon(CHECK, document.body);
    FakeObserver.see(element, true);
    flush(900);
    const again = drawIcon(element, CHECK);
    expect(FakeObserver.all.filter((o) => o.watching.has(element))).toHaveLength(2);
    destroy();
    again.seek(0);
    FakeObserver.see(element, true);
    flush(900);
    expect(again.progress()).toBe(1);
  });

  it('<draw-icon>: once by default, repeats with once="false"', () => {
    registerIcons([CHECK]);
    document.body.innerHTML = '<draw-icon name="check"></draw-icon><draw-icon name="check" once="false"></draw-icon>';
    const [one, many] = Array.from(document.querySelectorAll('svg'));
    for (const v of [true, false]) {
      FakeObserver.see(one, v);
      FakeObserver.see(many, v);
      flush(900);
    }
    expect(whole(one)).toBe(true);
    expect(whole(many)).toBe(false);
  });

  it('a morph on view morphs once too, and goes back out of view with once: false', () => {
    for (const once of [undefined, false]) {
      const svg = createIcon(LINE, document.body, { trigger: 'none' }).element;
      const m = morphIcon(svg, MENU, { morphTo: 'check', trigger: 'view', once });
      FakeObserver.see(svg, true);
      flush(500);
      expect(m.active()).toBe(true);
      FakeObserver.see(svg, false);
      expect(m.active(), String(once)).toBe(once !== false);
    }
  });
});

describe('hover', () => {
  const inButton = (html: string, options = {}) => {
    document.body.innerHTML = html;
    const slot = document.querySelector('i')!;
    const { element } = createIcon(CHECK, slot, { trigger: 'hover', duration: 400, ...options });
    return element;
  };

  it('does not start over when the hovered button is clicked and takes focus', () => {
    const svg = inButton('<button><i></i></button>');
    const button = document.querySelector('button')!;
    const matches = button.matches.bind(button);
    button.matches = (s: string) => s === ':hover' || matches(s);
    button.dispatchEvent(new Event('pointerenter'));
    flush(500);
    button.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    flush(48);
    expect(whole(svg)).toBe(true);
  });

  it('draws on keyboard focus, and not again as focus moves about inside', () => {
    const svg = inButton('<div data-draw-host><i></i><a href="#a">a</a><a href="#b">b</a></div>');
    const [a, b] = Array.from(document.querySelectorAll('a'));
    a.focus();
    flush(48);
    expect(whole(svg)).toBe(false);
    flush(500);
    b.focus();
    flush(48);
    expect(whole(svg)).toBe(true);
  });

  it.each([
    ['<div data-draw-host class="h"><p><i></i></p></div>'],
    ['<div role="option" class="h"><i></i></div>'],
    ['<div role="menuitemcheckbox" class="h"><i></i></div>'],
    ['<div data-draw-host class="h"><button><i></i></button></div>'],
  ])('listens on the host around it: %s', (html) => {
    const svg = inButton(html);
    document.querySelector('.h')!.dispatchEvent(new Event('pointerenter'));
    flush(48);
    expect(whole(svg)).toBe(false);
  });

  it('<draw-icon> finds the same hosts', () => {
    registerIcons([CHECK]);
    for (const attr of ['role="menuitem"', 'role="tab"', 'role="option"', 'data-draw-host']) {
      document.body.innerHTML = `<div class="h" ${attr}><draw-icon name="check" trigger="hover"></draw-icon></div>`;
      document.querySelector('.h')!.dispatchEvent(new Event('pointerenter'));
      flush(48);
      expect(whole(document.querySelector('svg')!), attr).toBe(false);
    }
  });

  it('a morph keeps its state as focus moves about inside its host', () => {
    document.body.innerHTML = '<div data-draw-host><i></i><a href="#a">a</a><a href="#b">b</a></div>';
    const svg = createIcon(LINE, document.querySelector('i'), { trigger: 'none' }).element;
    const asked: boolean[] = [];
    morphIcon(svg, MENU, { morphTo: 'check', trigger: 'hover', onActiveChange: (v) => asked.push(v) });
    const [a, b] = Array.from(document.querySelectorAll('a'));
    a.focus();
    b.focus();
    expect(asked).toEqual([true]);
    b.blur();
    expect(asked).toEqual([true, false]);
  });
});

describe('React', () => {
  const Check = createDrawIcon(CHECK);
  let root: Root;
  let box: HTMLElement;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.append(box);
    root = createRoot(box);
  });
  const render = (el: Parameters<Root['render']>[0]) => act(() => root.render(el));

  it('calls a stable callback ref once, whatever the re-renders, and runs its cleanup', () => {
    const cleanup = vi.fn();
    const withCleanup = vi.fn((_: SVGSVGElement | null) => cleanup);
    const plain = vi.fn((_: SVGSVGElement | null) => {});
    const object = createRef<SVGSVGElement>();
    const tree = (n: number) => [
      createElement(Check, { key: 1, ref: withCleanup, 'data-n': n } as object),
      createElement(Check, { key: 2, ref: plain, 'data-n': n } as object),
      createElement(Check, { key: 3, ref: object, 'data-n': n } as object),
    ];
    for (let n = 0; n < 6; n++) render(tree(n));
    expect(withCleanup).toHaveBeenCalledTimes(1);
    expect(plain).toHaveBeenCalledTimes(1);
    expect(object.current).toBe(box.querySelectorAll('svg')[2]);
    expect(cleanup).not.toHaveBeenCalled();
    act(() => root.unmount());
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(withCleanup).toHaveBeenCalledTimes(1);
    expect(plain.mock.calls.map((c) => c[0] === null)).toEqual([false, true]);
    expect(object.current).toBeNull();
  });

  it('an inline easing does not start the draw over, and the newest one is used', () => {
    const tree = (n: number, ease: number) => createElement(StrictMode, null, createElement(Check, { trigger: 'mount', duration: 800, easing: () => ease, 'data-n': n } as object));
    render(tree(0, 0.25));
    flush(400);
    expect(parseFloat(stroke(box).strokeDasharray)).toBeCloseTo(0.25 * 22.6);
    render(tree(1, 0.75));
    flush(32);
    expect(parseFloat(stroke(box).strokeDasharray)).toBeCloseTo(0.75 * 22.6);
    flush(500);
    render(tree(2, 0.5));
    flush(48);
    expect(whole(box)).toBe(true);
    act(() => root.unmount());
  });

  it('starts over when the easing changes by name', () => {
    render(createElement(Check, { trigger: 'mount', easing: 'linear' }));
    flush(900);
    render(createElement(Check, { trigger: 'mount', easing: 'ease-in' }));
    flush(48);
    expect(whole(box)).toBe(false);
    act(() => root.unmount());
  });
});

describe('Vue', () => {
  it('an inline easing does not start the draw over', async () => {
    const Check = createVueIcon(CHECK);
    const n = ref(0);
    const box = document.createElement('div');
    document.body.append(box);
    const app = createApp({ render: () => h(Check, { trigger: 'mount', easing: (t: number) => t, 'data-n': n.value }) });
    app.mount(box);
    flush(900);
    expect(whole(box)).toBe(true);
    n.value++;
    await nextTick();
    flush(48);
    expect(box.querySelector('svg')!.getAttribute('data-n')).toBe('1');
    expect(whole(box)).toBe(true);
    app.unmount();
  });

  it('is not left hidden for the no-flash stylesheet when its trigger changes', async () => {
    const Check = createVueIcon(CHECK);
    const trigger = ref<'hover' | 'mount'>('hover');
    const app = createApp({ render: () => h(Check, { trigger: trigger.value }) });
    app.mount(document.body);
    trigger.value = 'mount';
    await nextTick();
    expect(document.querySelector('svg')!.hasAttribute(PENDING)).toBe(false);
    app.unmount();
  });
});

describe('a morph whose state the app keeps', () => {
  it('React: a click asks onActiveChange, and nothing moves until active does', () => {
    const Menu = createMorphIcon(MENU);
    const root = createRoot(document.body);
    const asked = vi.fn();
    act(() => root.render(createElement(Menu, { morphTo: 'check', active: false, onActiveChange: asked })));
    const svg = document.querySelector('svg')!;
    act(() => void svg.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    flush(500);
    expect(asked.mock.calls).toEqual([[true]]);
    expect(document.querySelector('svg')!.getAttribute('class')).toContain('lucide-minus');
    act(() => root.unmount());
  });

  it('Vue: v-model:active works on a click, both ways', async () => {
    const Menu = createMorphVueIcon(MENU);
    const open = ref(false);
    const app = createApp({ render: () => h(Menu, { morphTo: 'check', active: open.value, 'onUpdate:active': (v: boolean) => (open.value = v) }) });
    app.mount(document.body);
    for (const [state, name] of [[true, 'lucide-check'], [false, 'lucide-minus']] as const) {
      document.querySelector('svg')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await nextTick();
      flush(500);
      expect(open.value).toBe(state);
      expect(document.querySelector('svg')!.getAttribute('class')).toContain(name);
    }
    app.unmount();
  });

  it('React: hands its client component plain data, so a Server Component can render it', () => {
    const Menu = createMorphIcon(MENU) as unknown as { render(p: object, r: null): { props: Record<string, unknown> } };
    const { ref: _ref, ...props } = Menu.render({ morphTo: 'check' }, null).props;
    // As React sends it to the browser: structuredClone refuses a function.
    expect(structuredClone(props)).toEqual(props);
  });

  it('Vue: warns about a pair that is not there', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const app = createApp({ render: () => h(createMorphVueIcon(MENU), { morphTo: 'nope-vue' }) });
    app.mount(document.body);
    expect(warn.mock.calls.flat().join()).toContain('no morph to "nope-vue"');
    app.unmount();
    warn.mockRestore();
  });

  it('warns about a pair that is not there once, whatever the renders', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const Menu = createMorphIcon(MENU);
    const root = createRoot(document.body);
    for (let n = 0; n < 4; n++) act(() => root.render(createElement(Menu, { morphTo: 'nope', 'data-n': n } as object)));
    expect(warn).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
    warn.mockRestore();
  });
});

describe('a morph whose name or host is unusual', () => {
  it.each(['nope-js', 'constructor', 'toString', ' ', '…'])('createIcon and <draw-icon>: an unknown name (%s) warns and draws', (name) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const made = createMorphing(MENU, document.body, { morphTo: name });
    registerIcons([MENU]);
    const el = document.createElement('draw-icon');
    el.setAttribute('name', 'minus');
    el.setAttribute('morph-to', name);
    document.body.append(el);
    for (const svg of [made.element, el.querySelector('svg')!]) {
      expect(svg.hasAttribute(PENDING)).toBe(false);
      FakeObserver.see(svg, true);
      flush(900);
      expect(whole(svg)).toBe(true);
    }
    made.set(true);
    expect(made.active()).toBe(false);
    expect(made.progress()).toBe(1);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('React and Vue: a name from data goes from known to unknown and back', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const names = ['check', 'constructor', 'check', 'nope', 'check'];
    const Menu = createMorphIcon(MENU);
    const box = document.createElement('div');
    document.body.append(box);
    const root = createRoot(box);
    const VMenu = createMorphVueIcon(MENU);
    const name = ref('check');
    const vbox = document.createElement('div');
    document.body.append(vbox);
    const app = createApp({ render: () => h(VMenu, { morphTo: name.value, active: true }) });
    app.mount(vbox);
    for (const n of names) {
      act(() => root.render(createElement(Menu, { morphTo: n, active: true })));
      name.value = n;
      await nextTick();
      flush(900);
      for (const b of [box, vbox]) expect(b.querySelector('svg')!.getAttribute('class'), n).toContain(n === 'check' ? 'lucide-check' : 'lucide-minus');
    }
    act(() => root.unmount());
    app.unmount();
    warn.mockRestore();
  });

  it.each([
    ['its text', '<label><input type="checkbox"><i></i><b>On</b></label>', 'b'],
    ['its checkbox', '<label><input type="checkbox"><i></i><b>On</b></label>', 'input'],
    ['a checkbox elsewhere', '<label for="far"><i></i><b>On</b></label><input id="far" type="checkbox">', 'b'],
    ['a label in a marked card', '<div data-draw-host><i></i><label><input type="checkbox"><b>On</b></label></div>', 'b'],
  ])('a click on a label toggles once: %s', (_, html, press) => {
    document.body.innerHTML = html;
    const asked: boolean[] = [];
    createMorphing(MENU, document.querySelector('i'), { morphTo: 'check', onActiveChange: (v) => asked.push(v) });
    document.querySelector<HTMLElement>(press)!.click();
    expect(document.querySelector('input')!.checked).toBe(true);
    expect(asked).toEqual([true]);
    document.querySelector<HTMLElement>(press)!.click();
    expect(asked).toEqual([true, false]);
  });
});

describe('<draw-icon> in the page before its icons are registered', () => {
  it('renders without a warning when they are registered in the same script, and warns when they never are', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const late: IconData = { ...CHECK, name: 'late-one' };
    document.body.innerHTML = '<draw-icon name="late-one"></draw-icon>';
    registerIcons([late]);
    await Promise.resolve();
    expect(document.querySelector('svg')).not.toBeNull();
    expect(warn).not.toHaveBeenCalled();
    document.body.innerHTML = '<draw-icon name="never"></draw-icon>';
    await Promise.resolve();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});

describe('markup', () => {
  it('leaves no style attribute on a drawn icon', () => {
    const { element } = createIcon(CHECK, document.body, { trigger: 'mount' });
    flush(900);
    expect(element.querySelector('path')!.hasAttribute('style')).toBe(false);
  });

  it('toSvg with a label is not hidden from screen readers', () => {
    expect(toSvg(CHECK, { attributes: { 'aria-label': 'Done' } })).not.toContain('aria-hidden');
    expect(toSvg(CHECK, { attributes: { id: 'a' } })).toContain('aria-hidden="true"');
  });

  it('absoluteStrokeWidth follows width where one is given, as in Lucide', () => {
    expect(toSvg(CHECK, { absoluteStrokeWidth: true, attributes: { width: 48, height: 48 } })).toContain('stroke-width="1"');
    expect(createIcon(CHECK, null, { absoluteStrokeWidth: true, attributes: { width: 48 } }).element.getAttribute('stroke-width')).toBe('1');
    expect(toSvg(CHECK, { absoluteStrokeWidth: true, attributes: { width: '3em' } })).toContain('stroke-width="2"');
  });

  it('a morph writes no style attribute from a string, which a strict Content-Security-Policy refuses', () => {
    const set = vi.spyOn(Element.prototype, 'setAttribute');
    const svg = createIcon(LINE, document.body, { trigger: 'none' }).element;
    const m = morphIcon(svg, MENU, { morphTo: 'check' });
    m.seek(0.5);
    expect((svg.querySelector('g') as unknown as SVGElement).style.visibility).toBe('visible');
    expect(set.mock.calls.filter(([name]) => name === 'style')).toEqual([]);
    set.mockRestore();
  });
});

describe('printing', () => {
  it('shows an icon not seen yet whole on paper, and puts it back after', () => {
    const { element } = createIcon(CHECK, document.body);
    expect(whole(element)).toBe(false);
    window.dispatchEvent(new Event('beforeprint'));
    expect(whole(element)).toBe(true);
    window.dispatchEvent(new Event('afterprint'));
    expect(whole(element)).toBe(false);
  });

  it('leaves an icon taken away while printing whole', () => {
    const c = createIcon(CHECK, document.body);
    window.dispatchEvent(new Event('beforeprint'));
    c.destroy();
    window.dispatchEvent(new Event('afterprint'));
    expect(whole(c.element)).toBe(true);
  });

  it('listens on the window once, however many icons there are', () => {
    createIcon(CHECK, document.body);
    const listen = vi.spyOn(window, 'addEventListener');
    for (let n = 0; n < 5; n++) createIcon(CHECK, document.body);
    expect(listen.mock.calls.filter(([type]) => /print/.test(type))).toEqual([]);
    listen.mockRestore();
  });
});
