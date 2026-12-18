/**
 * svg-scroll-draw/scrollama's wrappers from the built files: React (in
 * StrictMode, react-scrollama's <Scrollama> and <Step>), Vue (vue-scrollama's
 * <Scrollama>, its children the steps) and the Svelte action, which is a plain
 * function and needs no Svelte. Three stories down one page, each logging its
 * callbacks.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h as vh, ref } from 'vue';
import { Scrollama, Step } from '../../dist/scrollama/react/index.mjs';
import VueScrollama from '../../dist/scrollama/vue/index.mjs';
import { scrollamaAction } from '../../dist/scrollama/svelte/index.mjs';

const h = React.createElement;
const logs = { react: [], vue: [], svelte: [] };
const STEP = { height: '300px', marginBottom: '300px', border: '1px solid #99c' };

function Story() {
  const [n, setN] = React.useState(2);
  window.__growReact = () => setN(3);
  return h(
    Scrollama,
    {
      offset: 0.5,
      onStepEnter: ({ data, direction }) => logs.react.push(`enter ${data} ${direction}`),
      onStepExit: ({ data, direction }) => logs.react.push(`exit ${data} ${direction}`),
      onStepProgress: ({ data, progress }) => progress === 1 && logs.react.push(`done ${data}`),
    },
    Array.from({ length: n }, (_, i) => h(Step, { data: `r${i}`, key: i }, h('div', { style: STEP }, `react ${i}`))),
  );
}
createRoot(document.getElementById('react')).render(h(React.StrictMode, null, h(Story)));

const vueCount = ref(2);
createApp({
  render: () =>
    vh(
      VueScrollama,
      {
        offset: 0.5,
        onStepEnter: (r) => logs.vue.push(`enter ${r.index} ${r.direction}`),
        onStepExit: (r) => logs.vue.push(`exit ${r.index} ${r.direction}`),
        onStepProgress: (r) => r.progress === 1 && logs.vue.push(`done ${r.index}`),
      },
      () => Array.from({ length: vueCount.value }, (_, i) => vh('div', { key: i, style: 'height:300px;margin-bottom:300px;border:1px solid #9c9' }, `vue ${i}`)),
    ),
}).mount('#vue');

const node = document.getElementById('svelte');
const action = scrollamaAction(node, {
  offset: 0.5,
  onStepEnter: (r) => logs.svelte.push(`enter ${r.index} ${r.direction}`),
});
node.addEventListener('stepexit', (e) => logs.svelte.push(`exit ${e.detail.index} ${e.detail.direction}`));

window.__probe = {
  logs: () => logs,
  growReact: () => window.__growReact(),
  growVue: () => (vueCount.value = 3),
  stopSvelte: () => action.destroy(),
};
window.__ready = true;
