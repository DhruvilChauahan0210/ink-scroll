import type { Metadata } from 'next';
import { seoTitle } from '../_lib/seo';
import { VersusPage } from '@/components/VersusPage';
import { ScrollamaDemo } from '@/components/ScrollamaDemo';
import { VERSUS } from '@/data/versus';

const v = VERSUS.find((x) => x.slug === 'vs-scrollama')!;
const url = `https://svg-scroll-draw.vercel.app/vs-scrollama`;

export const metadata: Metadata = {
  title: seoTitle(v.title),
  description: v.description,
  keywords: v.keywords,
  alternates: { canonical: '/vs-scrollama' },
  openGraph: { type: 'article', title: v.title, description: v.description, url },
  twitter: { card: 'summary_large_image', title: v.title, description: v.description },
};

export default function Page() {
  return <VersusPage slug="vs-scrollama" demo={<ScrollamaDemo />} />;
}
