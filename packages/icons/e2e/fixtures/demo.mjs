import * as I from '../../dist/index.js';
import top200 from '../../data/top-200.mjs';

const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const put = (id, name, opts, label) => {
  const host = document.getElementById(id);
  const icon = I[pascal(name)];
  if (label) {
    const b = document.createElement('button');
    host.append(b);
    I.createIcon(icon, b, { size: 18, ...opts });
    b.append(label);
  } else {
    I.createIcon(icon, host, { size: 32, strokeWidth: 1.75, ...opts });
  }
};

I.createIcon(I.PenTool, document.getElementById('title'), { trigger: 'mount', size: 40, duration: 1200 });
for (const [n, d] of [['circle-check', 0], ['rocket', 150], ['sun', 300], ['heart', 450], ['settings', 600], ['calendar', 750], ['refresh-cw', 900]]) {
  put('mount', n, { trigger: 'mount', size: 40, delay: d, duration: 900 });
}
for (const [n, l] of [['download', 'Download'], ['bell', 'Notifications'], ['send', 'Send'], ['trash', 'Delete'], ['arrow-right', 'Continue'], ['search', 'Search']]) {
  put('hover', n, { trigger: 'hover', duration: 600 }, l);
}
for (const [n, l] of [['copy', 'Copy'], ['check-check', 'Mark read'], ['share-2', 'Share']]) {
  put('click', n, { trigger: 'click', duration: 700 }, l);
}
for (const n of ['loader', 'loader-circle', 'wifi', 'activity', 'sparkles']) put('loop', n, { trigger: 'loop', size: 40, duration: 1000, repeatDelay: 800 });
for (const n of top200) {
  const data = I.getIcon(n) ?? I[pascal(n)];
  if (!data) continue;
  const cell = document.createElement('div');
  cell.className = 'cell';
  document.getElementById('scroll').append(cell);
  I.createIcon(data, cell, { size: 32, strokeWidth: 1.75 });
  const s = document.createElement('span');
  s.textContent = data.name;
  cell.append(s);
}
document.getElementById('count').textContent = 'These are the 200 hand-reviewed icons; all 2,199 Lucide icons are in the package.';
