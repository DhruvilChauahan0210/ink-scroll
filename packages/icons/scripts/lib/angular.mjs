/**
 * The Angular components, one per icon, stamped out of the two samples ngc
 * compiled (src/angular/sample/): partial-compilation output that the app's
 * build links. Each copy gets the icon's class name (`LucideCheck`, as
 * @lucide/angular names it), its selector (`svg[lucideCheck]`), its data
 * import, and a template with the icon's elements written out, so the linked
 * component creates them directly instead of looping over data.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const HEAD = '@if (title(); as t) {<svg:title>{{ t }}</svg:title>}<ng-content select="title" />';
const TAIL = '<ng-content />';

/** One icon's elements as Angular template markup. */
export function ngElements(node) {
  return node
    .map(([tag, a]) => {
      const attrs = Object.entries(a).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
      return `<svg:${tag}${attrs} [attr.vector-effect]="computedVectorEffect()" />`;
    })
    .join('');
}

/** A drawing icon's template: its elements, between the title and content slots. */
export const iconTemplate = (icon) => HEAD + ngElements(icon.node) + TAIL;

/** A morph icon's template: the elements of whichever icon it shows, itself or one it morphs into. */
export const morphTemplate = (states) =>
  HEAD + '@switch (shownIcon()?.name) {' + states.map((s) => `@case ('${s.name}') {${ngElements(s.node)}}`).join('') + '}' + TAIL;

function replaceCount(text, from, to, expected, what) {
  const parts = text.split(from);
  if (expected != null && parts.length - 1 !== expected) {
    throw new Error(`angular stamp: expected ${expected} × ${JSON.stringify(from)} in ${what}, found ${parts.length - 1}`);
  }
  return parts.join(to);
}

const TEMPLATE_RE = /template: (['"])((?:\\.|(?!\1)[^\\])*?data-sample-template(?:\\.|(?!\1)[^\\])*?)\1/g;

function setTemplate(js, template, what) {
  let n = 0;
  const out = js.replace(TEMPLATE_RE, () => {
    n++;
    return `template: ${JSON.stringify(template)}`;
  });
  if (n !== 2) throw new Error(`angular stamp: expected the sample template twice in ${what}, found ${n}`);
  return out;
}

/** Strip the sample's own leading comment. */
const body = (text) => text.replace(/^(\/\/[^\n]*\n)+/, '');

/**
 * Read the compiled samples once; returns `stamp(kind, icon, P, template)`
 * giving `{ js, dts }` for one icon. `kind`: 'icon' (dist/angular/icons/) or
 * 'morph' (dist/angular/morph/icons/). `names`: the type of the names a morph icon can morph to.
 */
export function readSamples(out) {
  const dir = join(out, 'angular/sample');
  const src = {
    icon: { js: body(readFileSync(join(dir, 'icon.js'), 'utf8')), dts: readFileSync(join(dir, 'icon.d.ts'), 'utf8'), cls: 'LucideSample', sel: 'lucideSample' },
    morph: { js: body(readFileSync(join(dir, 'morph-icon.js'), 'utf8')), dts: readFileSync(join(dir, 'morph-icon.d.ts'), 'utf8'), cls: 'LucideMorphSample', sel: 'lucideMorphSample' },
  };
  return function stamp(kind, name, P, template, names) {
    const s = src[kind];
    const what = `${kind} ${name}`;
    let js = s.js;
    let dts = s.dts;
    // Selector first: the class name is a prefix of nothing else, the selector of nothing either, but keep the order fixed.
    js = replaceCount(js, `svg[${s.sel}]`, `svg[lucide${P}]`, 2, what);
    dts = replaceCount(dts, `svg[${s.sel}]`, `svg[lucide${P}]`, 1, what);
    js = replaceCount(js, s.cls, `Lucide${P}`, null, what);
    dts = replaceCount(dts, s.cls, `Lucide${P}`, null, what);
    if (kind === 'icon') {
      js = replaceCount(js, "from './data.js'", `from '../../icons/${name}.js'`, 1, what);
      // tsc names the data's type through whichever entry it saw first: name it through the drawing one.
      dts = dts.replace(/import\("\.\.\/morph-runtime\.js"\)/g, 'import("../runtime.js")');
    } else {
      js = replaceCount(js, "from './data.js'", `from '../../../morph/icons/${name}.js'`, 1, what);
      js = replaceCount(js, "from '../morph-base.js'", "from '../../morph-base.js'", 1, what);
      dts = replaceCount(dts, "from '../morph-base.js'", "from '../../morph-base.js'", 1, what);
      dts = replaceCount(dts, 'extends LucideMorphIconBase {', `extends LucideMorphIconBase<${names}> {`, 1, what);
      dts = dts.replace(/import\("\.\.\/([\w-]+)\.js"\)/g, 'import("../../$1.js")');
    }
    js = setTemplate(js, template, what);
    if (js.includes('Sample') || dts.includes('Sample') || js.includes('data-sample-template')) throw new Error(`angular stamp: ${what} still names the sample`);
    return { js, dts };
  };
}
