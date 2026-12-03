'use client';

// The four tabs.
//
// It used to be الرئيسية · الملخصات · + · الأرشيف · المحادثات, and three of
// those five were carrying nothing. المحادثات is the least-opened screen in
// the app and does not deserve a permanent slot; الملخصات and الأرشيف are
// both "the material", which is one idea and now one tab. The + was the
// biggest, brightest thing on the screen for a job the feed's own composer
// already does in place.
//
// What is left is the four things a student actually moves between:
//
//   الرئيسية   what is happening, and what you were reading
//   الدراسة    every subject, every file, and the four ways to study them
//   الترتيب    where you stand in your promo
//   أنا        you, your points, your saved files, your settings
//
// المحادثات is still there — reached from a person, which is how a
// conversation starts anyway — it just no longer costs a fifth of the bar.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { useT } from './Lang';
import { WAITING } from './Heartbeat';

// The last count. It comes with the heartbeat's answer (every four minutes,
// and as soon as the app is opened or comes back to the front), and is kept
// for the tab's life so a reload shows it at once — the heartbeat skips a ping
// within a minute of the last, and the bar would otherwise sit at nothing.
const KEPT = 'mypromo.waiting';
const recall = () => { try { return Number(sessionStorage.getItem(KEPT)) || 0; } catch { return 0; } };
const keep = (n) => { try { sessionStorage.setItem(KEPT, String(n)); } catch { /* private mode */ } };

const TABS = [
  { href: '/feed',    icon: 'home',   label: 'الرئيسية' },
  { href: '/study',   icon: 'book',   label: 'الدراسة', waiting: true },
  { href: '/points',  icon: 'award',  label: 'الترتيب' },
  { href: '/profile', icon: 'person', label: 'أنا' },
];

export default function BottomNav() {
  const t = useT();
  const path = usePathname();
  // Duels waiting on an answer. The count sits on الدراسة because that is
  // where التحدّي lives now, and it is the only number in the bar — a bar
  // where every tab has a badge is a bar with no badges.
  const [waiting, setWaiting] = useState(0);

  const quiet = path === '/' || path.startsWith('/login')
    || path.startsWith('/admin') || path === '/waiting'
    || path === '/privacy' || path === '/delete-account' || path === '/download'
    || path === '/terms' || path === '/support';

  // The count arrives with the heartbeat. It used to be asked for on its own
  // call on every change of screen — a second call to the server for every
  // tap, on a free plan whose limit is the number of calls (owner, 2026-11:
  // Vercel nearly stopped the app). Asked here only on the way out of a duel,
  // which is where the number changes.
  useEffect(() => {
    setWaiting(recall());
    const hear = (e) => { keep(e.detail); setWaiting(e.detail); };
    window.addEventListener(WAITING, hear);
    return () => window.removeEventListener(WAITING, hear);
  }, []);

  const from = useRef(path);
  useEffect(() => {
    const left = from.current;
    from.current = path;
    if (left === path || !/^\/duel(\/|$)/.test(left || '') || quiet) return undefined;
    let alive = true;
    fetch('/api/duel/waiting')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        keep(d.waiting || 0);
        if (alive) setWaiting(d.waiting || 0);
      })
      .catch(() => { /* a counter is not worth a message about */ });
    return () => { alive = false; };
  }, [path, quiet]);

  // The panel is not the app, and an account waiting for approval has
  // nowhere to go: four tabs that all bounce back is four dead buttons.
  if (quiet) return null;
  // A room has its own bar along the bottom, and a file wants the screen.
  if (/^\/(rooms|chat|qa|file|model)\/[^/]+$/.test(path)) return null;
  // A region of the body is a model with layers, at the same full height;
  // a slide under the histology lab's microscope too.
  if (path.startsWith('/anatomie/') || path.startsWith('/histologie/') || path.startsWith('/cards/')) return null;
  // A mock exam is the room: the clock above, the answer sheet below, nothing else.
  if (path.startsWith('/examen/')) return null;
  // The planner's questions are a screen each, full height.
  if (path === '/plan') return null;
  // Pro has its own bar: the price, and the way to it.
  if (path === '/pro') return null;
  // A duel is an arena, dark to the edges; a light bar across its foot is a
  // way out in the middle of a contest. It has its own ✕.
  if (/^\/duel\/\d+$/.test(path)) return null;
  // The pre-launch page is read by somebody with no account.
  if (path === '/feedback') return null;

  // `/points` answers to الترتيب, and الدراسة owns everything under it.
  const on = (href) => {
    if (href === '/study') {
      return ['/study', '/archive', '/notes', '/quiz', '/duel', '/review', '/anatomie', '/histologie']
        .some((p) => path === p || path.startsWith(`${p}/`));
    }
    return path === href || path.startsWith(`${href}/`);
  };

  return (
    <nav className="nav">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} data-on={on(tab.href)}
          onClick={() => { try { navigator.vibrate?.(8); } catch { /* not a phone */ } }}>
          <span className="nav-ic">
            <Icon name={tab.icon} size={22} />
            {tab.waiting && waiting > 0 && (
              <span className="nav-tally">{waiting > 9 ? '+9' : waiting}</span>
            )}
          </span>
          <span>{t(tab.label)}</span>
        </Link>
      ))}
    </nav>
  );
}
