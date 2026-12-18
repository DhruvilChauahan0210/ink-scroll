// Every icon twice: ours (toSvg, from the built package) and Lucide's raw icon node, for the browser to measure.
import { icons } from '../../dist/all.js';
import { toSvg } from '../../dist/index.js';

const nodes = await (await fetch('./build/lucide-icon-nodes.json')).json();
const attr = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
const ours = [], theirs = [];
for (const icon of Object.values(icons)) {
  ours.push(toSvg(icon, { attributes: { 'data-name': icon.name } }));
  theirs.push(`<svg data-name="${icon.name}" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${nodes[icon.name].map(([t, a]) => `<${t} ${attr(a)}/>`).join('')}</svg>`);
}
document.getElementById('ours').innerHTML = ours.join('');
document.getElementById('theirs').innerHTML = theirs.join('');
window.plans = Object.fromEntries(Object.values(icons).map((i) => [i.name, i.plan]));
window.ready = true;
