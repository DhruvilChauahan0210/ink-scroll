// Morph pairs as an app would use them: icons from the built /morph entries.
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { createApp, h as vh } from 'vue';
import { mount } from 'svelte';
import * as M from '../../dist/morph/index.js';
import { registerIcons } from '../../dist/element/define.js';
import { Menu as RMenu, Copy as RCopy, LoaderCircle as RLoader } from '../../dist/react/morph/index.js';
import { Menu as VMenu, Eye as VEye } from '../../dist/vue/morph/index.js';
import SMenu from '../../dist/svelte/morph/icons/Menu.svelte';
import SCopy from '../../dist/svelte/morph/icons/Copy.svelte';

const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
window.morph = {};
window.events = [];
window.lib = M;

for (const [a, b] of M.MORPH_PAIRS) {
  const btn = document.createElement('button');
  btn.id = `v-${a}--${b}`;
  document.getElementById('pairs').append(btn);
  window.morph[`${a}--${b}`] = M.createIcon(M[pascal(a)], btn, { morphTo: b, size: 40, attributes: { 'data-pair': `${a}--${b}` } });
}

const hoverBtn = document.createElement('button');
hoverBtn.id = 'hover-btn';
document.getElementById('hover').append(hoverBtn);
window.morph.hover = M.createIcon(M.Play, hoverBtn, { morphTo: 'pause', trigger: 'hover', size: 40 });
hoverBtn.append('Play');

// 0.4.0 pairs on hover: a check drawn in, a turn, a blink, a slash, a grow-from-centre, and old names (Smile, 'frown').
for (const [icon, to] of [['Copy', 'copy-check'], ['LoaderCircle', 'circle-check'], ['Eye', 'eye-closed'], ['BookmarkPlus', 'bookmark-check'],
  ['ArrowUp', 'arrow-down'], ['RefreshCw', 'circle-check'], ['Heart', 'heart-off'], ['Circle', 'circle-dot'], ['Smile', 'frown'], ['LayoutGrid', 'layout-list']]) {
  const btn = document.createElement('button');
  btn.id = `hover-${icon}`;
  document.getElementById('hover').append(btn);
  window.morph[btn.id] = M.createIcon(M[icon], btn, { morphTo: to, trigger: 'hover', size: 40 });
}

function ReactDemo() {
  const [copied, setCopied] = useState(false);
  window.setCopied = (v) => flushSync(() => setCopied(v));
  return h('span', null,
    h('button', { id: 'r-btn' }, h(RMenu, { morphTo: 'x', size: 40, id: 'r-menu', onActiveChange: (v) => window.events.push(`react:${v}`) }), 'React'),
    h(RCopy, { morphTo: 'check', active: copied, size: 40, id: 'r-copy' }),
    h('button', { id: 'r-new-btn' }, h(RLoader, { morphTo: 'circle-check', size: 40, id: 'r-new' }), 'React 0.4'),
  );
}
createRoot(document.getElementById('react')).render(h(ReactDemo));
document.getElementById('r-toggle').addEventListener('click', () => window.setCopied(!document.getElementById('r-copy').classList.contains('lucide-check')));

createApp({
  render: () => [
    vh('button', { id: 'v-btn' }, [vh(VMenu, { morphTo: 'x', size: 40, id: 'v-menu', 'onUpdate:active': (v) => window.events.push(`vue:${v}`) }), 'Vue']),
    vh('button', { id: 'v-new-btn' }, [vh(VEye, { morphTo: 'eye-closed', size: 40, id: 'v-new' }), 'Vue 0.4']),
  ],
}).mount('#vue');

const sbtn = document.createElement('button');
sbtn.id = 's-btn';
document.getElementById('svelte').append(sbtn);
mount(SMenu, { target: sbtn, props: { morphTo: 'x', size: 40, id: 's-menu', onActiveChange: (v) => window.events.push(`svelte:${v}`) } });
sbtn.append('Svelte');
const snew = document.createElement('button');
snew.id = 's-new-btn';
document.getElementById('svelte').append(snew);
mount(SCopy, { target: snew, props: { morphTo: 'copy-check', size: 40, id: 's-new' } });

registerIcons({ Menu: M.Menu, BookmarkPlus: M.BookmarkPlus });
document.getElementById('el-menu').addEventListener('activechange', (e) => window.events.push(`element:${e.detail}`));

window.morph.scroll = M.createIcon(M.Sun, document.getElementById('scroll'), { morphTo: 'moon', trigger: 'scroll', size: 48, attributes: { id: 'scroll-sun' } });
window.ready = true;
