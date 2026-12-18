/**
 * svg-scroll-draw/border's wrappers from the built files: React's
 * <ScrollBorder> and useScrollBorder (in StrictMode, which mounts every effect
 * twice), Vue's <ScrollBorder>, and the Svelte action, which is a plain
 * function and needs no Svelte.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h as vh, ref } from 'vue';
import { ScrollBorder, useScrollBorder } from '../../dist/border/react/index.mjs';
import { ScrollBorder as VueScrollBorder } from '../../dist/border/vue/index.mjs';
import { scrollBorderAction } from '../../dist/border/svelte/index.mjs';

const h = React.createElement;
let setMode;
let setLabel;

function Hooked() {
  const ref = useScrollBorder({ mode: 'beam', color: '#0a7' });
  return h('div', { ref, id: 'r-hook', className: 'card' }, 'useScrollBorder');
}

function App() {
  const [mode, set] = React.useState('hover');
  const [label, setL] = React.useState('Copy');
  setMode = set;
  setLabel = setL;
  return h(
    'div',
    { className: 'row' },
    h(ScrollBorder, { as: 'button', id: 'r-btn', mode, color: '#e11', className: 'btn' }, 'React button'),
    h(Hooked),
    // A lone text child: React replaces the element's whole text when it changes.
    h(ScrollBorder, { as: 'button', id: 'r-label', mode: 'hover', className: 'btn' }, label),
  );
}

const reactRoot = createRoot(document.getElementById('react'));
reactRoot.render(h(React.StrictMode, null, h(App)));

const vueMode = ref('beam');
const vueApp = createApp({
  render: () => vh(VueScrollBorder, { id: 'v-card', class: 'card', mode: vueMode.value, color: ['#f0f', '#0ff'], inset: 0 }, () => 'Vue card'),
});
vueApp.mount('#vue');

const node = document.getElementById('s-card');
const action = scrollBorderAction(node, { mode: 'hover', inset: 0 });

const svgOf = (id) => document.getElementById(id)?.querySelector(':scope > svg[data-scroll-border]') ?? null;

window.__probe = {
  mode: (id) => svgOf(id)?.getAttribute('data-scroll-border') ?? null,
  svgs: () => document.querySelectorAll('svg[data-scroll-border]').length,
  stroke: (id) => svgOf(id)?.querySelector('path').getAttribute('stroke') ?? null,
  setReact: (m) => setMode(m),
  setLabel: (t) => setLabel(t),
  text: (id) => document.getElementById(id).textContent,
  setVue: (m) => { vueMode.value = m; },
  svelte: (opts) => action.update(opts),
  /** The path's geometry box against the element's border box, in px from its corner. */
  box(id) {
    const el = document.getElementById(id);
    const r = el.getBoundingClientRect();
    const s = svgOf(id).getBoundingClientRect();
    const b = svgOf(id).querySelector('path').getBBox();
    const f = (n) => Math.round(n * 100) / 100;
    return [f(s.left - r.left + b.x), f(s.top - r.top + b.y), f(b.width), f(b.height), f(r.width), f(r.height)];
  },
  unmount: () => {
    reactRoot.unmount();
    vueApp.unmount();
    action.destroy();
  },
};
window.__ready = true;
