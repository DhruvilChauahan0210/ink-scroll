import { ogImage, ogSize, ogContentType } from '../../_lib/og';

export const dynamic = 'force-static';

export const alt = 'Animate Multiple Elements on Scroll — Group APIs';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    kicker: 'Blog',
    title: 'Animate Multiple Elements on Scroll — Group APIs',
  });
}
