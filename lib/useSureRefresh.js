'use client';

// router.refresh(), made sure of. Next 15.5 sometimes fetches the new page and
// never shows it (measured 2026-12-27: about one time in four on the panel's
// receipts, the live version included). Whoever sent a receipt or finished a
// duel is then left on the old screen. What the server sends is a new object
// each time, so if it is still the old one after a while the page is reloaded.
//
// Only where a reload loses nothing: never in a call, never over a draft.

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

/** `sent`: an object or array this screen received from the server. */
export function useSureRefresh(sent, wait = 4000) {
  const router = useRouter();
  const now = useRef(sent);
  const timer = useRef(null);
  // In an effect: only what reached the screen counts, not a page still being drawn.
  useEffect(() => { now.current = sent; }, [sent]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return useCallback(() => {
    const before = now.current;
    router.refresh();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (now.current === before) window.location.reload(); }, wait);
  }, [router, wait]);
}
