'use client';

// The histology lab opened without Pro (owner, 2026-12-03): the student sees
// the model whole, turns it, goes through its levels and reads what mechanisms
// there are. The names are what is locked: blurred on the model and in the
// list. Those, a mechanism and the quiz ask for Pro; only what carries
// `data-free` answers.

import { createContext, useContext, useState } from 'react';
import Sheet from './Sheet';
import ProArt from './ProArt';
import { useT } from './Lang';

const Gate = createContext(null);

/** Asks for Pro, or null when the lab is open. */
export const useLabGate = () => useContext(Gate);

export default function LabGate({ locked, price, children }) {
  const t = useT();
  const [ask, setAsk] = useState(false);
  if (!locked) return children;

  const stop = (e) => {
    const hit = e.target.closest('button, a, .hs-stage');
    if (!hit || hit.closest('[data-free], .hl-back, .m3d-back')) return;
    e.preventDefault();
    e.stopPropagation();
    setAsk(true);
  };

  return (
    <Gate.Provider value={() => setAsk(true)}>
      <div className="lab-locked" onClickCapture={stop}>{children}</div>
      {ask && (
        <Sheet onClose={() => setAsk(false)}>
          <div className="lg">
            <ProArt name="labo" size={72} />
            <b dir="ltr">Laboratoire d’histologie</b>
            <p>{t('الأسماء والآليات والاختبار، مع MyPromo Pro.')}</p>
            {/* In the phone's browser, like every «اشترك». */}
            <a href="/pro" target="_blank" rel="noopener">
              <span>{t('اشترك')}</span><em dir="ltr">{price} MRU</em>
            </a>
          </div>
        </Sheet>
      )}
    </Gate.Provider>
  );
}
