import type { Metadata } from 'next';
import { seoTitle } from '../_lib/seo';
import { VersusPage } from '@/components/VersusPage';
import { AnnotateDemo } from '@/components/AnnotateDemo';
import { VERSUS } from '@/data/versus';

const v = VERSUS.find((x) => x.slug === 'vs-rough-notation')!;
const url = `https://svg-scroll-draw.vercel.app/vs-rough-notation`;

export const metadata: Metadata = {
  title: seoTitle(v.title),
  description: v.description,
  keywords: v.keywords,
  alternates: { canonical: '/vs-rough-notation' },
  openGraph: { type: 'article', title: v.title, description: v.description, url },
  twitter: { card: 'summary_large_image', title: v.title, description: v.description },
};

export default function Page() {
  return <VersusPage slug="vs-rough-notation" demo={<AnnotateDemo />} />;
}
