/**
 * svg-scroll-draw/annotate's wrappers from the built files: React (in
 * StrictMode, with react-rough-notation's names and a group), Vue, and the
 * Svelte action, which is a plain function and needs no Svelte.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createApp, h as vh, ref } from 'vue';
import { Annotate, RoughNotation, RoughNotationGroup } from '../../dist/annotate/react/index.mjs';
import { Annotate as VueAnnotate } from '../../dist/annotate/vue/index.mjs';
import { annotateAction } from '../../dist/annotate/svelte/index.mjs';

const h = React.createElement;
let setGroup;

function App() {
  const [group, setG] = React.useState(false);
  setGroup = setG;
  return h(
    'div',
    null,
    h('p', null, 'A ', h(Annotate, { type: 'box', show: true, id: 'r-box' }, 'boxed'), ' word.'),
    h(
      'p',
      null,
      h(
        RoughNotationGroup,
        { show: group },
        h(RoughNotation, { type: 'underline', id: 'r-a' }, 'last'),
        ' ',
        h(RoughNotation, { type: 'underline', order: 2, id: 'r-b' }, 'second'),
        ' ',
        h(RoughNotation, { type: 'underline', order: 1, id: 'r-c' }, 'first'),
      ),
    ),
  );
}

const reactRoot = createRoot(document.getElementById('react'));
reactRoot.render(h(React.StrictMode, null, h(App)));

const vueShow = ref(true);
const vueApp = createApp({
  render: () => vh('p', null, ['Vue ', vh(VueAnnotate, { type: 'circle', show: vueShow.value, id: 'v-circle' }, () => 'circled')]),
});
vueApp.mount('#vue');

const span = document.getElementById('s-target');
const action = annotateAction(span, { type: 'highlight', show: true, color: '#fd4' });

const svgOf = (id) => {
  const el = document.getElementById(id);
  return [el?.nextElementSibling, el?.previousElementSibling].find((n) => n?.matches?.('svg.rough-annotation')) ?? null;
};

window.__probe = {
  count: (id) => svgOf(id)?.querySelectorAll('path').length ?? 0,
  svgs: () => document.querySelectorAll('svg.rough-annotation').length,
  /** Each stroke's start, in ms. */
  starts: (id) => Array.from(svgOf(id)?.querySelectorAll('path') ?? [], (p) => p.getAnimations()[0]?.effect.getTiming().delay ?? null),
  group: (on) => setGroup(on),
  vue: (on) => { vueShow.value = on; },
  svelte: (opts) => action.update(opts),
  unmount: () => {
    reactRoot.unmount();
    vueApp.unmount();
    action.destroy();
  },
};
window.__ready = true;
