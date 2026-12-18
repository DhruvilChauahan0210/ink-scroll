'use client';
import dynamic from 'next/dynamic';

/**
 * The morph demo on an icon page, in its own chunk: only the icons that come
 * in pairs load the morph runtime; the icon's own pairs come from the server as
 * props (a Server Component's dynamic import of a Client Component is not
 * split, so the split is here).
 */
export const MorphPairsLazy = dynamic(() => import('./MorphPairs'));
