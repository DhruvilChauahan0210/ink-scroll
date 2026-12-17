import { ogImage, ogSize, ogContentType } from '../../_lib/og';
import { pascal } from '@/components/icons/snippets';

export const alt = 'An animated icon, Lucide-compatible';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return ogImage({ kicker: 'Animated icon', title: `${pascal(name)}, drawn stroke by stroke` });
}
