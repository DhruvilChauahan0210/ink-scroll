// The Solid app the browser suite hydrates: rendered to HTML by Solid's server
// build when the fixtures are built (build-fixtures.mjs), then hydrated by its
// browser build (solid.mjs). Written with createComponent, not JSX, so neither
// side needs Solid's compiler; the icons come from the built dist/.
import { createComponent, createSignal } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { Check, Bell, LucideProvider } from '../../dist/solid/index.js';
import { Menu, Copy, LoaderCircle } from '../../dist/solid/morph/index.js';

const el = (component, props) => createComponent(Dynamic, { component, ...props });
const log = (what) => () => typeof window !== 'undefined' && window.events.push(what);

export function App() {
  const [copied, setCopied] = createSignal(false);
  if (typeof window !== 'undefined') window.setCopied = setCopied;
  return el('section', {
    get children() {
      return [
        createComponent(Check, { trigger: 'mount', size: 32, id: 'sd-check', onDrawComplete: log('solid:check') }),
        el('button', { id: 'sd-btn', get children() { return [createComponent(Bell, { trigger: 'hover', id: 'sd-bell' }), 'Bell']; } }),
        createComponent(LucideProvider, { size: 40, class: 'provided', get children() { return createComponent(Check, { trigger: 'none', id: 'sd-provided' }); } }),
        el('button', {
          id: 'sd-menu-btn',
          get children() {
            return [createComponent(Menu, { morphTo: 'x', size: 40, id: 'sd-menu', onActiveChange: (v) => window.events.push(`solid:menu:${v}`) }), 'Menu'];
          },
        }),
        createComponent(Copy, { morphTo: 'check', get active() { return copied(); }, size: 40, id: 'sd-copy' }),
        el('button', { id: 'sd-new-btn', get children() { return [createComponent(LoaderCircle, { morphTo: 'circle-check', size: 40, id: 'sd-new' }), '0.4']; } }),
      ];
    },
  });
}
