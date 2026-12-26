'use client';
import { useState } from 'react';
import { LoaderCircle } from 'svg-scroll-draw-icons/react/morph';

/**
 * The "loading, then done" recipe on /morphing-icons, live: the code printed
 * beside it (SAVE_REACT in app/morphing-icons/page.tsx) with a promise that
 * takes 1.6 s, and a box that makes it fail. Keep the two in step.
 */
export function SaveButtonDemo() {
  const [status, setStatus] = useState<'' | 'Saving…' | 'Saved' | 'Could not save'>('');
  const [done, setDone] = useState(false);
  const [fail, setFail] = useState(false);
  const saving = status === 'Saving…';

  async function save() {
    if (saving) return;
    setDone(false);
    setStatus('Saving…');
    try {
      await new Promise<void>((ok, no) => setTimeout(() => (fail ? no() : ok()), 1600));
      setStatus('Saved');
      // With reduced motion nothing turns, so there is no turn to wait for.
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) setDone(true);
    } catch {
      setStatus('Could not save');
    }
  }

  return (
    <div className="mi-save">
      <button type="button" className="ig-btn" aria-disabled={saving} onClick={save}>
        Save
        {saving || status === 'Saved' ? (
          <LoaderCircle
            morphTo="circle-check"
            active={done}
            size={18}
            className={done ? undefined : 'icon-spin'}
            onAnimationIteration={() => status === 'Saved' && setDone(true)}
          />
        ) : null}
      </button>
      <span role="status">{status}</span>
      <label><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> make it fail</label>
    </div>
  );
}
