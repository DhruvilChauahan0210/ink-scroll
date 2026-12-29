'use client';

import { useRef } from 'react';

/**
 * "Open a file": reads an .svg from the visitor's disk into the tool's text
 * box. The file is read here, as text; it goes nowhere else.
 */
export function OpenSvg({ className, onText }: { className: string; onText: (svg: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => input.current?.click()}>Open a file</button>
      <input
        ref={input} type="file" accept=".svg,image/svg+xml" hidden
        onChange={async (e) => {
          const el = e.currentTarget;
          const file = el.files?.[0];
          // Cleared, so choosing the same file again still counts as a change.
          if (file) onText(await file.text());
          el.value = '';
        }}
      />
    </>
  );
}
