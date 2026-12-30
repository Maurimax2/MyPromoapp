'use client';

// The frame around a 3D subject (public/anatomie3d/<id>/index.html), and what
// that page asks the app for: the theme, the way back, whether the student is
// Pro, where to subscribe, and where the training is kept. The page reads it
// from window.MyPromoTrain, so it is set before the frame is drawn.
//
// The training is kept on this phone, per account: it asks the server for
// nothing. The one call is «I studied», once a day, for the streak.

import { useEffect, useRef, useState } from 'react';
import { useBack } from '@/components/BackButton';
import { trailNote } from '@/lib/trail';
import { setTheme, themeNow } from '@/components/ThemeToggle';

const dayKey = () => new Date().toISOString().slice(0, 10);

export default function Anatomy3D({ first, all, chapter = null, me, pro, gives }) {
  const [ready, setReady] = useState(false);
  const [{ id, title }, setSubject] = useState(first);
  const goBack = useBack('/feed');
  const back = useRef(goBack);
  back.current = goBack;
  const watch = useRef(null);

  useEffect(() => {
    const at = (key) => `${key}:${me}`;
    let answered = null;
    window.MyPromoTrain = {
      premium: pro,
      // Opened from a lecture: straight at its chapter, not at the list.
      chapter,
      // Without Pro: none to begin with, three a day (owner, 2026-12-30).
      free: [0, 3],
      // What the small Pro window lists; the price is on /pro.
      gives,
      get theme() { return themeNow(); },
      back: () => back.current(),
      // The year's subjects, for the switch at the top. Changing asks the server
      // for nothing, and the way back still leads out of the 3D.
      subjects: all,
      go: (to) => {
        const s = all.find((x) => x.id === to);
        if (!s) return;
        window.MyPromoTrain.chapter = null;
        window.history.replaceState(null, '', `/anatomie/3d/${s.id}`);
        setSubject(s);
      },
      // The chapter or the round of questions that is open, for النشاط.
      at: trailNote,
      // In the phone's browser, like every «اشترك».
      subscribe: () => {
        const a = document.createElement('a');
        a.href = '/pro'; a.target = '_blank'; a.rel = 'noopener';
        document.body.append(a); a.click(); a.remove();
      },
      load: (key) => {
        const o = JSON.parse(localStorage.getItem(at(key)) || 'null');
        answered = count(o);
        // One count of free questions for every subject, not three in each.
        const fq = JSON.parse(localStorage.getItem(at('mp-ana-free')) || 'null');
        return fq ? { c: {}, ...o, fq } : o;
      },
      save: (key, o) => {
        localStorage.setItem(at(key), JSON.stringify(o));
        if (o?.fq) localStorage.setItem(at('mp-ana-free'), JSON.stringify(o.fq));
        const n = count(o);
        if (answered !== null && n <= answered) return;
        answered = n;
        const sent = `mp-ana-day:${me}`;
        if (localStorage.getItem(sent) === dayKey()) return;
        localStorage.setItem(sent, dayKey());
        fetch('/api/me/studied', {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ weight: 1 }),
        }).catch(() => { try { localStorage.removeItem(sent); } catch { /* private mode */ } });
      },
    };
    setReady(true);
    return () => { watch.current?.disconnect(); delete window.MyPromoTrain; };
  }, [me, pro, gives, all, chapter]);

  // Dark or light chosen inside the subject is chosen for the whole app.
  const follow = (e) => {
    const root = e.currentTarget.contentDocument?.documentElement;
    if (!root) return;
    watch.current?.disconnect();
    watch.current = new MutationObserver(() => {
      if (root.dataset.t && root.dataset.t !== themeNow()) setTheme(root.dataset.t);
    });
    watch.current.observe(root, { attributes: true, attributeFilter: ['data-t'] });
  };

  return (
    <div className="a3-page">
      {ready && <iframe key={id} src={`/anatomie3d/${id}/index.html`} title={`${title} en 3D`} onLoad={follow} allow="fullscreen" />}
    </div>
  );
}

/** How many answers a saved training holds. */
function count(o) {
  return Object.values(o?.c || {}).reduce((n, r) => n + (r?.n || 0), 0);
}
