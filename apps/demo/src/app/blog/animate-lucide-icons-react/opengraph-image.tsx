import { ogImage, ogSize, ogContentType } from '../../_lib/og';

export const dynamic = 'force-static';

export const alt = 'Animate Lucide Icons in React: Draw, Hover and Morph';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    kicker: 'Blog',
    title: 'Animate Lucide Icons in React: Draw, Hover and Morph',
  });
}
