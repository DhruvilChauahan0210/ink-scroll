/**
 * Which CSS reaches an element of a parsed SVG that is not on the page.
 *
 * getComputedStyle() only answers for elements in a document that is drawn,
 * and a pasted SVG is never put in one. So the <style> blocks are read with a
 * constructed CSSStyleSheet (which loads nothing) and matched by hand: the
 * presentation attribute, then the rules by specificity and order, then
 * style="…", then !important.
 *
 * Where the answer depends on something not known here (a media query, a
 * :hover, a var()), it says so rather than guess: the flattener then leaves
 * the element alone.
 */

export type Declared = { value: string; from: 'attr' | 'css' | 'style'; important: boolean };
export type Own = {
  /** What applies for certain, or null when nothing does, or when it cannot be told. */
  known: Declared | null;
  /** Some rule may apply too: its condition is not known here. */
  unsure: boolean;
  /** Every value that applies or may. */
  values: string[];
};
export type Inherited = Own & { /** The value is set on the element itself. */ own: boolean };

type Rule = { selector: string; spec: number; order: number; style: CSSStyleDeclaration; maybe: boolean };

/** States a still picture is not in, but a page can put it in. */
const STATE = /:(hover|active|focus|focus-within|focus-visible|target|link|any-link|visited|checked|enabled|disabled)(?![\w-])/gi;

export class Cascade {
  readonly keyframes = new Map<string, Set<string>>();
  readonly selectors: string[] = [];
  /** A stylesheet from somewhere else, which is never loaded. */
  readonly outside: boolean;
  private readonly rules: Rule[] = [];
  private readonly matched = new WeakMap<Element, Rule[]>();

  constructor(doc: Document) {
    const blocks = Array.from(doc.getElementsByTagName('*')).filter((el) => el.localName === 'style');
    const text = blocks.map((b) => b.textContent ?? '');
    this.outside = text.some((t) => /@import/i.test(t))
      || Array.from(doc.childNodes).some((n) => n.nodeName === 'xml-stylesheet')
      || Array.from(doc.getElementsByTagName('*')).some((el) => el.localName === 'link');
    blocks.forEach((b, i) => {
      const sheet = new CSSStyleSheet();
      // @import is not allowed here; without it the rest still reads.
      sheet.replaceSync(text[i].replace(/@import[^;]*;/gi, ''));
      this.read(sheet.cssRules, !!b.getAttribute('media'));
    });
  }

  private read(rules: CSSRuleList, maybe: boolean): void {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        for (const one of splitSelectors(rule.selectorText)) {
          this.selectors.push(one);
          const still = one.replace(STATE, ':is(*)');
          this.rules.push({ selector: still, spec: specificity(one), order: this.rules.length, style: rule.style, maybe: maybe || still !== one });
        }
        // Nested rules: matched as if they could apply to anything.
        for (const nested of Array.from(rule.cssRules ?? [])) {
          if ('style' in nested) this.rules.push({ selector: '*', spec: 0, order: this.rules.length, style: nested.style as CSSStyleDeclaration, maybe: true });
        }
      } else if (rule instanceof CSSKeyframesRule) {
        const props = new Set<string>();
        for (const frame of Array.from(rule.cssRules) as CSSKeyframeRule[]) for (const p of Array.from(frame.style)) props.add(p);
        this.keyframes.set(rule.name, props);
      } else if ('cssRules' in rule) {
        this.read(rule.cssRules as CSSRuleList, true);
      }
    }
  }

  private rulesFor(el: Element): Rule[] {
    let hit = this.matched.get(el);
    if (!hit) {
      hit = this.rules.filter((r) => {
        try {
          return el.matches(r.selector);
        } catch {
          return false; // a pseudo-element, or a selector no browser here knows
        }
      });
      this.matched.set(el, hit);
    }
    return hit;
  }

  /** What sets `prop` on this element itself. `attr` reads the presentation attribute too. */
  own(el: Element, prop: string, attr = true): Own {
    const found: { d: Declared; rank: number[]; maybe: boolean }[] = [];
    const raw = attr ? el.getAttribute(prop) : null;
    if (raw !== null && raw.trim()) found.push({ d: { value: raw.trim(), from: 'attr', important: false }, rank: [0, 0, 0, 0], maybe: false });
    for (const r of this.rulesFor(el)) {
      const value = r.style.getPropertyValue(prop) || r.style.getPropertyValue('all');
      if (!value) continue;
      const important = r.style.getPropertyPriority(prop) === 'important';
      found.push({ d: { value, from: 'css', important }, rank: [important ? 1 : 0, 1, r.spec, r.order], maybe: r.maybe });
    }
    const inline = (el as SVGElement).style;
    const value = inline?.getPropertyValue(prop);
    if (value) {
      const important = inline.getPropertyPriority(prop) === 'important';
      found.push({ d: { value, from: 'style', important }, rank: [important ? 1 : 0, 2, 0, 0], maybe: false });
    }
    const values = found.map((f) => f.d.value);
    const unsure = found.some((f) => f.maybe || /var\(|^(revert|revert-layer|unset)$/i.test(f.d.value));
    const top = found.filter((f) => !f.maybe).sort((a, b) => byRank(b.rank, a.rank))[0];
    return { known: unsure || !top ? null : top.d, unsure, values };
  }

  /** The same for an inherited property: the nearest ancestor that sets it. */
  inherited(el: Element, prop: string): Inherited {
    const values: string[] = [];
    let unsure = false;
    for (let n: Element | null = el; n; n = n.parentElement) {
      const o = this.own(n, prop);
      values.push(...o.values);
      unsure ||= o.unsure;
      if (o.known && o.known.value.toLowerCase() !== 'inherit') {
        const known = unsure || o.known.value.toLowerCase() === 'initial' ? null : o.known;
        return { known, unsure, values, own: n === el };
      }
    }
    return { known: null, unsure, values, own: false };
  }

  /** What a CSS animation on this element changes; null when it cannot be told. */
  animates(el: Element): Set<string> | null {
    const names = this.own(el, 'animation-name', false);
    const out = new Set<string>();
    for (const list of names.values) {
      if (/var\(/.test(list)) return null;
      for (const name of list.split(',')) this.keyframes.get(name.trim().replace(/^["']|["']$/g, ''))?.forEach((p) => out.add(p));
    }
    return out;
  }
}

function byRank(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

/** Splits "a, b:is(c, d)" at its own commas only. */
function splitSelectors(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(' || s[i] === '[') depth++;
    else if (s[i] === ')' || s[i] === ']') depth--;
    else if (s[i] === ',' && !depth) {
      out.push(s.slice(from, i).trim());
      from = i + 1;
    }
  }
  out.push(s.slice(from).trim());
  return out;
}

function specificity(selector: string): number {
  let s = selector.replace(/:where\([^()]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '');
  const take = (re: RegExp) => {
    const n = s.match(re)?.length ?? 0;
    s = s.replace(re, ' ');
    return n;
  };
  const ids = take(/#[\w-]+/g);
  const kinds = take(/\.[\w-]+|\[[^\]]*\]/g) + take(/(?<!:):(?!is\b|not\b|has\b)[\w-]+/g);
  take(/:(is|not|has)\b/g);
  return ids * 1e6 + kinds * 1e3 + (s.match(/[a-z][\w-]*/gi)?.length ?? 0);
}
