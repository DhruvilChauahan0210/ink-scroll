import { ogImage, ogSize, ogContentType } from '../_lib/og';
import meta from 'svg-scroll-draw-icons/meta.json';

export const dynamic = 'force-static';

export const alt = 'Animated icons, Lucide-compatible';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    kicker: 'Icons',
    title: `${meta.count.toLocaleString('en-US')} icons that draw themselves`,
  });
}
