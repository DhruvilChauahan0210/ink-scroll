'use client';
import { useState } from 'react';
import { MorphIcon } from 'svg-scroll-draw-icons/react/morph';
import type { IconData } from 'svg-scroll-draw-icons';
import Link from 'next/link';
import { CopyButton } from '@/components/CopyButton';
import { LANGS, LANG_FILE, LANG_LABEL, morphSnippet, pascal, type Lang } from './snippets';

/**
 * One icon's morph pairs, each live and large, with the code. `icon` is the
 * icon with its own pairs, as plain data from the server (morphIconData), so
 * the page carries this icon's pairs and not all of `/morph`.
 */
export default function MorphPairs({ icon, pairs, pkg }: { icon: IconData; pairs: [string, string][]; pkg: string }) {
  const [lang, setLang] = useState<Lang>('react');
  const [on, setOn] = useState<boolean[]>(() => pairs.map(() => false));
  return (
    <div className="im-pairs">
      {pairs.map(([a, b], k) => {
        const code = morphSnippet(lang, a, b, pkg);
        return (
          <div key={b} className="im-pair">
            <div className="im-stage">
              <button
                type="button"
                className="im-big"
                aria-pressed={on[k]}
                aria-label={`${pascal(a)}, morphs to ${pascal(b)}`}
                onClick={() => setOn((s) => s.map((v, i) => (i === k ? !v : v)))}
              >
                <MorphIcon icon={icon} morphTo={b} active={on[k]} size={120} strokeWidth={1.5} duration={450} />
              </button>
              <div className="im-small" aria-hidden="true">
                <MorphIcon icon={icon} morphTo={b} trigger="loop" size={24} duration={450} repeatDelay={1200} />
                <span>24px, looping</span>
              </div>
              <p className="ig-note">
                {a} ↔ <Link href={`/icons/${b}`}>{b}</Link>. Click it.
              </p>
            </div>
            <div>
              <div className="ig-tabs" role="tablist" aria-label="Framework">
                {LANGS.map((l) => (
                  <button key={l} type="button" role="tab" aria-selected={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLang(l)}>
                    {LANG_LABEL[l]}
                  </button>
                ))}
              </div>
              <div className="ig-code">
                <div className="ig-code-head">
                  <span>{LANG_FILE[lang]}</span>
                  <CopyButton text={code} />
                </div>
                <pre tabIndex={0}><code>{code}</code></pre>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
