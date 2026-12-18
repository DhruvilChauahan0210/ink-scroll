// The vanilla entry, as an app would use it: named imports from the built package.
import * as I from '../../dist/index.js';

const NAMES = [
  'Check', 'X', 'ArrowRight', 'ArrowUpRight', 'ChevronDown', 'Menu', 'Search', 'Settings', 'House', 'Mail',
  'Bell', 'Heart', 'Star', 'Trash2', 'SquarePen', 'Copy', 'Download', 'Upload', 'Calendar', 'Clock',
  'Eye', 'Lock', 'Sun', 'Moon', 'CircleCheck', 'CircleAlert', 'Info', 'RefreshCw', 'User', 'ShoppingCart',
];
const params = new URLSearchParams(location.search);
// ?trigger=default leaves it out: the package's default (view).
const trigger = params.get('trigger') === 'default' ? undefined : params.get('trigger') ?? 'scroll';
const grid = document.getElementById('grid');
window.icons = {};
for (const n of NAMES) {
  const fig = document.createElement('figure');
  fig.innerHTML = `<figcaption>${n}</figcaption>`;
  grid.append(fig);
  const made = I.createIcon(I[n], null, { trigger, size: 40, strokeWidth: 1.75, attributes: { 'data-name': n } });
  fig.prepend(made.element);
  window.icons[n] = made;
}
const buttons = document.getElementById('buttons');
for (const n of ['Check', 'Download', 'Bell']) {
  const b = document.createElement('button');
  b.id = `btn-${n}`;
  b.append(I.createIcon(I[n], null, { trigger: 'hover', duration: 600 }).element, n);
  buttons.append(b);
}
const footer = I.createIcon(I.ArrowUp, document.getElementById('footer'), { trigger: 'scroll', size: 48, attributes: { id: 'footer-icon' } });
window.footer = footer;
window.lib = I;
window.ready = true;
