import { ogImage, ogSize, ogContentType } from '../_lib/og';
import { FRAMEWORK_LANDINGS, FRAMEWORK_SLUGS } from '@/data/framework-landings';

export const dynamic = 'force-static';

export const alt = 'svg-scroll-draw';
export const size = ogSize;
export const contentType = ogContentType;

// Prerendered with the page's own params: without this the image is rendered
// on every request (ƒ in the build's route table), and each render's PNG counts
// against Vercel's Fast Origin Transfer, which paused the site on 2026-12-21.
export function generateStaticParams() {
  return FRAMEWORK_SLUGS.map((framework) => ({ framework }));
}
export const dynamicParams = false;

export default async function Image({ params }: { params: Promise<{ framework: string }> }) {
  const { framework } = await params;
  const f = FRAMEWORK_LANDINGS.find((x) => x.slug === framework)!;
  return ogImage({ kicker: f.name, title: f.title });
}
