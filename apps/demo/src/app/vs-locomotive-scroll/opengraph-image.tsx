import { ogImage, ogSize, ogContentType } from '../_lib/og';
import { VERSUS } from '@/data/versus';

export const dynamic = 'force-static';

const v = VERSUS.find((x) => x.slug === 'vs-locomotive-scroll')!;

export const alt = v.title;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ kicker: 'Comparison', title: v.title });
}
