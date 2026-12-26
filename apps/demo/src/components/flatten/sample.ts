/**
 * The flattener's sample: a windmill drawn for this page (no outside artwork),
 * out of the transforms people meet: nested groups, a turn about a point, a
 * skew, a uniform scale, and one stretched outline that has to keep its own.
 */
export const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M8 138 H232"/>
  <g id="windmill" transform="translate(84 23) scale(1.2)">
    <path id="tower" d="M-14 96 L-9 34 A9 9 0 0 1 9 34 L14 96"/>
    <path id="door" d="M-4 96 V84 A4 4 0 0 1 4 84 V96"/>
    <g id="sails" transform="rotate(20 0 32)">
      <path d="M0 29 V-4 H9 V24 H0"/>
      <path d="M0 29 V-4 H9 V24 H0" transform="rotate(90 0 32)"/>
      <path d="M0 29 V-4 H9 V24 H0" transform="rotate(180 0 32)"/>
      <path d="M0 29 V-4 H9 V24 H0" transform="rotate(270 0 32)"/>
      <circle cx="0" cy="32" r="3"/>
    </g>
  </g>
  <path id="shadow" d="M-17 0 H17 L11 14 H-11 Z" transform="translate(84 138) skewX(40)" fill="currentColor" fill-opacity="0.2" stroke="none"/>
  <g id="cart" transform="translate(178 114) rotate(-8)">
    <rect x="-22" y="-14" width="44" height="18" rx="3"/>
    <circle cx="-12" cy="10" r="6"/>
    <circle cx="12" cy="10" r="6"/>
  </g>
  <ellipse id="cloud" cx="0" cy="0" rx="14" ry="8" transform="translate(186 34) scale(1.8 1)"/>
</svg>`;
