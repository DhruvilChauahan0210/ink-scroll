import { ogImage, ogSize, ogContentType } from '../../_lib/og';
import { GUIDES, GUIDE_SLUGS } from '@/data/guides';

export const dynamic = 'force-static';

export const alt = 'svg-scroll-draw';
export const size = ogSize;
export const contentType = ogContentType;

// Prerendered with the page's own params: without this the image is rendered
// on every request (ƒ in the build's route table), and each render's PNG counts
// against Vercel's Fast Origin Transfer, which paused the site on 2026-12-21.
export function generateStaticParams() {
  return GUIDE_SLUGS.map((slug) => ({ slug }));
}
export const dynamicParams = false;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug)!;
  return ogImage({ kicker: `Guide · ${g.framework}`, title: g.title });
}
