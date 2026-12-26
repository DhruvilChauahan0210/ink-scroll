import type { Settings } from './generate';

/**
 * The tool's own drawings, made for this page (no outside artwork). The short
 * lines in them (the ends of the route, the arrowhead, the plane) start solid:
 * solidByDefault() in generate.ts.
 */
export type Preset = { key: string; label: string; svg: string; settings: Partial<Settings> };

const svg = (viewBox: string, width: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">
${body}
</svg>`;

export const PRESETS: readonly Preset[] = [
  {
    key: 'route',
    label: 'Map route',
    settings: { look: 'dashes', dash: 12, gap: 9 },
    svg: svg('0 0 480 240', 4, `  <circle cx="46" cy="190" r="9"/>
  <path d="M60 184 C 120 150, 96 84, 160 78 S 236 186, 304 172 S 338 92, 428 90"/>
  <path d="M434 84 c -12 -16 -17 -23 -17 -32 a 17 17 0 0 1 34 0 c 0 9 -5 16 -17 32 z"/>`),
  },
  {
    key: 'underline',
    label: 'Underline',
    settings: { look: 'rounded', dash: 16, gap: 8 },
    svg: svg('0 0 480 80', 6, '  <path d="M14 46 C 90 22, 170 26, 236 40 S 392 60, 466 30"/>'),
  },
  {
    key: 'arrow',
    label: 'Arrow',
    settings: { look: 'rounded', dash: 14, gap: 10 },
    svg: svg('0 0 480 220', 5, `  <path d="M30 40 C 60 190, 250 220, 424 116"/>
  <path d="M384 108 L 428 113 L 408 153"/>`),
  },
  {
    key: 'flight',
    label: 'Flight path',
    settings: { look: 'dots', gap: 8 },
    svg: svg('0 0 480 220', 4, `  <circle cx="36" cy="184" r="7"/>
  <path d="M50 172 C 130 60, 270 20, 408 78"/>
  <path d="M418 84 L 408 98 L 444 92 L 422 62 Z"/>`),
  },
  {
    key: 'divider',
    label: 'Straight line',
    settings: { look: 'dashes', dash: 14, gap: 10 },
    svg: svg('0 0 480 40', 3, '  <line x1="10" y1="20" x2="470" y2="20"/>'),
  },
];
