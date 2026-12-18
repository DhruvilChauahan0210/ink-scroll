// Hydrates the server-rendered Solid app, and renders lucide-solid next to
// this package's Solid icons for a side-by-side markup check.
import { createComponent, hydrate, render } from 'solid-js/web';
import { Check as LucideSolidCheck, SquarePen as LucideSolidSquarePen, Bell as LucideSolidBell } from 'lucide-solid';
import { Check, SquarePen, Bell } from '../../dist/solid/index.js';
import { App } from './solid-app.mjs';

window.events = [];
window.errors = [];
addEventListener('error', (e) => window.errors.push(String(e.message)));

hydrate(() => createComponent(App, {}), document.getElementById('solid-ssr'));

const props = { size: 32, color: 'tomato', strokeWidth: 1.5, class: 'x', 'data-k': 'v' };
render(
  () => [
    createComponent(Check, { ...props, trigger: 'none' }),
    createComponent(LucideSolidCheck, props),
    createComponent(SquarePen, { ...props, trigger: 'none' }),
    createComponent(LucideSolidSquarePen, props),
    createComponent(Bell, { trigger: 'none', 'aria-label': 'Alerts' }),
    createComponent(LucideSolidBell, { 'aria-label': 'Alerts' }),
  ],
  document.getElementById('solid-parity'),
);
window.ready = true;
