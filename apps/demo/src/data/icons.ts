/**
 * The icon package's data, for /icons and /icons/[name]. Server-side only: it
 * imports every icon (the pages are static, so this runs at build time).
 */
import meta from 'svg-scroll-draw-icons/meta.json';
import pkg from 'svg-scroll-draw-icons/package.json';
import { icons } from 'svg-scroll-draw-icons/all';
import * as MORPH from 'svg-scroll-draw-icons/morph';
import overrides from '../../../../packages/icons/data/overrides.mjs';
import { timing, paintStep, EASINGS, type IconData } from 'svg-scroll-draw-icons';

export const ICONS_PKG = pkg.name;
export const LUCIDE_VERSION = meta.lucide;
export const ICON_COUNT = meta.count;
/** The icons whose draw order is written out by hand; every other icon's comes from the rules. */
export const HAND_ORDERED = Object.keys(overrides);

export interface IconMeta {
  name: string;
  aliases: string[];
  exports: string[];
  elements: number;
  tiers: string[];
  tuned: boolean;
  rank: number | null;
  tags: string[];
}

export const ICON_META = meta.icons as IconMeta[];

/** The morph pairs, as [icon, icon] names; each works both ways. */
export const MORPH_PAIRS = meta.morphs as [string, string][];

/** The same pairs by group (Menus and panels, Media and calls, …): [label, pairs][]. */
export const MORPH_GROUPS = meta.morphGroups as [string, [string, string][]][];

/** A pair's group label. */
export function morphGroupOf(a: string, b: string): string | undefined {
  return MORPH_GROUPS.find(([, ps]) => ps.some((p) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)))?.[0];
}

/**
 * An icon that comes in pairs, as plain data for a Client Component: its
 * elements and its own pairs only (the morph runtime is imported by the
 * client; functions do not cross to it). An icon page sends this instead of
 * importing all of `/morph`, so it carries its own pairs, not all 105.
 */
export function morphIconData(name: string): IconData | undefined {
  const all = MORPH as unknown as Record<string, IconData>;
  const icon = Object.values(all).find((i) => typeof i === 'object' && i?.name === name && i.morphs);
  if (!icon) return undefined;
  const plain = (i: IconData) => ({ name: i.name, node: i.node, plan: i.plan });
  const morphs = Object.fromEntries(
    Object.entries(icon.morphs!).map(([k, p]) => [k, { a: plain(p.a), b: plain(p.b), t: p.t }]),
  );
  return { ...plain(icon), morphs } as IconData;
}

/** The pairs an icon is in, each as [this icon, the other]. */
export function morphPairsOf(name: string): [string, string][] {
  return MORPH_PAIRS.filter((p) => p.includes(name)).map(([a, b]) => (a === name ? [a, b] : [b, a]));
}
const BY_NAME = new Map(ICON_META.map((m) => [m.name, m]));
const ALIAS = new Map<string, string>();
for (const m of ICON_META) for (const a of m.aliases) if (!BY_NAME.has(a)) ALIAS.set(a, m.name);
const DATA = new Map(Object.values(icons as Record<string, IconData>).map((i) => [i.name, i]));

/** The 200 most used icons, most used first. */
export const TOP_ICONS = ICON_META.filter((m) => m.rank != null).sort((a, b) => a.rank! - b.rank!);

export function iconMeta(name: string): IconMeta | undefined {
  return BY_NAME.get(name);
}
export function iconData(name: string): IconData | undefined {
  return DATA.get(name);
}
/** An old Lucide name's current one (`edit` → `square-pen`), or undefined. */
export function aliasOf(name: string): string | undefined {
  return ALIAS.get(name);
}

/** Icons that share the most of this one's tags (then its name's first word), best first. */
export function relatedIcons(name: string, n = 12): IconMeta[] {
  const self = BY_NAME.get(name);
  if (!self) return [];
  const tags = new Set(self.tags);
  const head = name.split('-')[0];
  return ICON_META.filter((m) => m.name !== name)
    .map((m) => {
      let score = m.tags.reduce((s, t) => s + (tags.has(t) ? 1 : 0), 0);
      if (m.name.split('-')[0] === head) score += 1.5;
      if (m.rank) score += 0.2;
      return [m, score] as const;
    })
    .filter(([, s]) => s >= 1)
    .sort((a, b) => b[1] - a[1] || (a[0].name < b[0].name ? -1 : 1))
    .slice(0, n)
    .map(([m]) => m);
}

/** The icons before and after this one, A–Z. */
export function neighbours(name: string): [IconMeta | null, IconMeta | null] {
  const i = ICON_META.findIndex((m) => m.name === name);
  return [ICON_META[i - 1] ?? null, ICON_META[i + 1] ?? null];
}

const attrString = (a: Record<string, string>) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');

/**
 * The icon frozen at `p` (0–1) of its draw, as the runtime's own painter paints
 * it at the default stagger and easing: static SVG markup with inline styles.
 */
export function frameSvg(icon: IconData, p: number, size = 72): string {
  const plan = icon.plan!;
  const t = timing(plan, 0.85);
  const kids = icon.node.map(([tag, a], i) => {
    const step = plan[i];
    const raw = Math.min(1, Math.max(0, (p * t.total - t.start[step[0]]) / t.width[step[0]]));
    const q = raw <= 0 ? 0 : raw >= 1 ? 1 : EASINGS['ease-in-out'](raw);
    const style: Record<string, string> = {};
    paintStep({ style, getAttribute: () => a.fill ?? null } as never, step, q, a.fill != null && a.fill !== 'none');
    const css = Object.entries(style)
      .filter(([, v]) => v !== '')
      .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${v}`)
      .join(';');
    return `<${tag} ${attrString(a)}${css ? ` style="${css}"` : ''}/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${kids.join('')}</svg>`;
}

/** The icon with the strokes of `slot` in the accent colour and the rest faint: one step of the draw order. */
export function stepSvg(icon: IconData, slot: number, size = 48): string {
  const plan = icon.plan!;
  const kids = icon.node.map(([tag, a], i) => {
    const s = plan[i][0];
    const cls = s === slot ? 'is-now' : s < slot ? 'is-done' : 'is-later';
    return `<${tag} ${attrString(a)} class="${cls}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${kids.join('')}</svg>`;
}

const TAG_WORD: Record<string, string> = { circle: 'circle', ellipse: 'ellipse', rect: 'rectangle', line: 'line', polyline: 'line', polygon: 'shape', path: 'stroke' };

/** One sentence per slot of the draw order, in order. */
export function drawSteps(icon: IconData, tiers: string[]): string[] {
  const plan = icon.plan!;
  const slots = Math.max(...plan.map((s) => s[0])) + 1;
  const out: string[] = [];
  for (let k = 0; k < slots; k++) {
    const members = plan.map((s, i) => [s, i] as const).filter(([s]) => s[0] === k);
    const parts = members.map(([s, i]) => {
      const tag = icon.node[i][0];
      const word = TAG_WORD[tag];
      const a = /^[aeiou]/.test(word) ? 'an' : 'a';
      const what =
        tiers[i] === 'frame' ? `the outline (${word})` : tiers[i] === 'dot' ? 'a dot' : tiers[i] === 'detail' ? `a small ${word}` : `${a} ${word}`;
      const from = s[3] != null && (tag === 'circle' || tag === 'ellipse') ? ', from 12 o’clock clockwise' : '';
      return `${what}${from}`;
    });
    const joined = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}, together` : parts[0];
    out.push(joined.charAt(0).toUpperCase() + joined.slice(1));
  }
  return out;
}
