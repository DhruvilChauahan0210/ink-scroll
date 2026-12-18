import { ogImage, ogSize, ogContentType } from '../../_lib/og';

export const alt = 'A Maintained rough-notation Alternative That Draws on Scroll';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    kicker: 'Blog',
    title: 'A Maintained rough-notation Alternative That Draws on Scroll',
  });
}
