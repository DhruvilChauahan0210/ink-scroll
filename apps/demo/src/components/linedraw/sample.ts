/**
 * The generator's sample: a house on a hill, drawn for this page (no outside
 * artwork). It uses every shape the generator animates (path, line, polyline,
 * polygon, rect, circle, ellipse), two fills to fade in once their lines are
 * drawn, and one path of several pieces (the sun's rays).
 */
export const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <!-- the hill -->
  <path d="M6 136 C 44 116, 86 112, 122 120 S 198 138, 234 124"/>
  <!-- the house -->
  <rect x="74" y="78" width="58" height="42"/>
  <polygon points="66,82 103,50 140,82"/>
  <polyline points="118,63 118,50 128,50 128,72"/>
  <rect x="97" y="96" width="14" height="24" fill="currentColor"/>
  <rect x="81" y="88" width="10" height="10"/>
  <line x1="86" y1="88" x2="86" y2="98"/>
  <path d="M123 44 C 117 38, 129 34, 123 28 S 129 18, 123 12"/>
  <!-- the sun -->
  <circle cx="194" cy="38" r="12" fill="currentColor" fill-opacity="0.18"/>
  <path d="M194 18 V 12 M194 58 V 64 M174 38 H 168 M214 38 H 220"/>
  <!-- the tree -->
  <ellipse cx="172" cy="102" rx="14" ry="18"/>
  <line x1="172" y1="120" x2="172" y2="131"/>
  <!-- two birds -->
  <path d="M28 46 q 6 -6 12 0 q 6 -6 12 0"/>
  <path d="M52 30 q 4 -4 8 0 q 4 -4 8 0"/>
</svg>`;

const open = (box: string, width: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">`;

/** The buttons under the text box: what people come here to draw, all made for this page. */
export const SAMPLES: { name: string; svg: string }[] = [
  { name: 'House', svg: SAMPLE },
  {
    name: 'Logo',
    svg: `${open('0 0 160 160', 5)}
  <polygon points="80,14 137,47 137,113 80,146 23,113 23,47"/>
  <polyline points="23,47 80,80 137,47"/>
  <line x1="80" y1="80" x2="80" y2="146"/>
  <circle cx="80" cy="80" r="9" fill="currentColor"/>
</svg>`,
  },
  {
    name: 'Check',
    svg: `${open('0 0 120 120', 6)}
  <circle cx="60" cy="60" r="46"/>
  <path d="M39 62 L54 77 L83 45"/>
</svg>`,
  },
  {
    name: 'Heart',
    svg: `${open('0 0 200 160', 4)}
  <path d="M100 142 C 40 104, 18 76, 26 48 C 34 20, 78 14, 100 46 C 122 14, 166 20, 174 48 C 182 76, 160 104, 100 142 Z"/>
  <path d="M10 84 H 66 L 78 62 L 94 108 L 110 70 L 118 84 H 190"/>
</svg>`,
  },
  {
    name: 'Route',
    svg: `${open('0 0 240 140', 3)}
  <circle cx="24" cy="112" r="7"/>
  <path d="M31 110 C 70 98, 48 52, 92 54 S 128 108, 164 92 S 186 66, 200 62"/>
  <path d="M206 62 C 190 44, 190 24, 206 22 C 222 24, 222 44, 206 62 Z"/>
  <circle cx="206" cy="36" r="4" fill="currentColor"/>
</svg>`,
  },
];
