import { ogImage, ogSize, ogContentType } from '../_lib/og';
import { MORPH_PAIRS } from '@/data/icons';

export const dynamic = 'force-static';

export const alt = `Morphing icons: ${MORPH_PAIRS.length} animated icon pairs, menu to x and more`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ kicker: 'Icons', title: `Morphing icons: ${MORPH_PAIRS.length} pairs, menu to x and more` });
}
