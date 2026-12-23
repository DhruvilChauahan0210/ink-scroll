import { ogImage, ogSize, ogContentType } from '../_lib/og';
import { iconLanding } from '@/data/icon-landings';

export const dynamic = 'force-static';

const l = iconLanding('svelte-animated-icons');

export const alt = l.title;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ kicker: 'Icons', title: l.title });
}
