import pkg from 'svg-scroll-draw-icons/package.json';
import { ICON_META, LUCIDE_VERSION, MORPH_GROUPS } from '@/data/icons';

export const dynamic = 'force-static';

/** Every icon name and morph pair as data, for scripts and coding agents: linked from /llms.txt. */
export function GET() {
  return Response.json({
    package: pkg.name,
    version: pkg.version,
    lucide: LUCIDE_VERSION,
    count: ICON_META.length,
    icons: ICON_META.map((m) => ({ name: m.name, component: m.exports[0], ...(m.aliases.length ? { aliases: m.aliases } : {}) })),
    morphs: MORPH_GROUPS.flatMap(([group, pairs]) => pairs.map(([a, b]) => ({ a, b, group }))),
  });
}
