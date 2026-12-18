/**
 * What svg-scroll-draw-icons costs an app, in KB gzipped, as
 * `node packages/icons/scripts/size.mjs` measures it: each import bundled by
 * esbuild (minified, tree-shaken, the framework external), gzip level 9. The
 * package README's size table is the same run. lucide-react's own figure, for
 * the static icons these replace, is `COMPETITORS.lucideReact`.
 *
 * Re-run after a change to packages/icons and update these with the version.
 */
export const ICON_SIZES = {
  /** svg-scroll-draw-icons version these were measured on. */
  version: '0.4.0',
  measuredOn: '2026-12-19',
  /** React: `<Check />`, the runtime included. */
  reactOne: 5.6,
  /** React: ten common icons (Check, X, Menu, Search, ChevronDown, ArrowRight, Settings, User, Bell, Heart). */
  reactTen: 6.3,
  /** Vue: `<Check />`. */
  vueOne: 5.4,
  /** React: `<Menu morphTo="x" />`, the morph runtime and both of Menu's pairs included. */
  reactMorph: 8.5,
  /** What the first morph icon adds over a drawing icon, in React. */
  morphExtra: 2.9,
} as const;
