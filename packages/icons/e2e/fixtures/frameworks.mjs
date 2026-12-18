import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { Check as RCheck, Bell as RBell, LucideProvider } from '../../dist/react/index.js';
import { createApp, h as vh } from 'vue';
import { Check as VCheck, Bell as VBell } from '../../dist/vue/index.js';
import { mount } from 'svelte';
import SCheck from '../../dist/svelte/icons/Check.svelte';
import SBell from '../../dist/svelte/icons/Bell.svelte';
import { registerIcons } from '../../dist/element/define.js';
import { Check, Bell, SquarePen } from '../../dist/index.js';

window.events = [];
const done = (who) => () => window.events.push(who);

createRoot(document.getElementById('react')).render(
  h(LucideProvider, { size: 32 },
    h(RCheck, { trigger: 'mount', id: 'r-check', onDrawComplete: done('react') }),
    h('button', { id: 'r-btn' }, h(RBell, { trigger: 'hover', id: 'r-bell' }), 'Bell'),
  ),
);

createApp({
  render: () => [
    vh(VCheck, { trigger: 'mount', size: 32, id: 'v-check', onDrawComplete: done('vue') }),
    vh('button', { id: 'v-btn' }, [vh(VBell, { trigger: 'hover', id: 'v-bell' }), 'Bell']),
  ],
}).mount('#vue');

const s = document.getElementById('svelte');
mount(SCheck, { target: s, props: { trigger: 'mount', size: 32, id: 's-check', onDrawComplete: done('svelte') } });
const btn = document.createElement('button');
btn.id = 's-btn';
s.append(btn);
mount(SBell, { target: btn, props: { trigger: 'hover', id: 's-bell' } });

registerIcons({ Check, Bell, SquarePen });
document.getElementById('el-check').addEventListener('drawcomplete', done('element'));
window.ready = true;
