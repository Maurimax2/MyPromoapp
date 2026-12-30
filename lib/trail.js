'use client';

// What the student is doing, screen by screen and for how long, for the panel's
// النشاط. It goes from the phone straight to the database (saw() in
// supabase/activity-detail.sql) and never through Vercel, whose free plan
// counts every call.
//
// The heartbeat alone said «الرئيسية» for nearly everybody: it spoke 2.5 s
// after the app opened, when nobody has gone anywhere yet, and then not for four
// minutes.
//
// Rows wait on the phone until the database has them: a phone with no
// connection, or a sign-in that has just run out, loses nothing.

import { placeOf } from '@/lib/activity';

const QUEUE = 'mypromo.trail';
const WORKS = 'mypromo.trail.on';
const ABSENT = 'mypromo.trail.off';     // the database has no saw() yet: ask again tomorrow
const SETTLE = 5000;                    // a screen passed through on the way is not reported
const SHORT = 3;                        // seconds: less than this is not «doing» anything

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cur = null;                         // { s, r, n, at, on }: on = in front of somebody since
let timer = 0;

const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

/** Whether the database takes the trail: the heartbeat then leaves the screen to it. */
export const trailWorks = () => get(WORKS) === true;

/** The sign-in the app keeps in its cookie, read without loading the Supabase library. */
function session() {
  try {
    const name = `sb-${new URL(URL_).hostname.split('.')[0]}-auth-token`;
    const jar = new Map(document.cookie.split('; ').map((c) => {
      const i = c.indexOf('=');
      return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))];
    }));
    let raw = jar.get(name) || '';
    if (!raw) for (let i = 0; jar.has(`${name}.${i}`); i++) raw += jar.get(`${name}.${i}`);
    if (raw.startsWith('base64-')) {
      const bytes = atob(raw.slice(7).replace(/-/g, '+').replace(/_/g, '/'));
      raw = new TextDecoder().decode(Uint8Array.from(bytes, (c) => c.charCodeAt(0)));
    }
    const s = JSON.parse(raw);
    if (!s?.access_token || (s.expires_at && s.expires_at * 1000 < Date.now() + 5000)) return null;
    return { token: s.access_token, id: s.user?.id || '' };
  } catch { return null; }
}

const secs = () => (cur?.on ? Math.round((Date.now() - cur.on) / 1000) : 0);

/** The stay that is ending joins the ones waiting to be sent. */
function close() {
  const t = secs();
  const who = t >= SHORT ? session()?.id || get('mypromo.trail.me') : null;
  if (who) {
    const q = get(QUEUE) || [];
    q.push({ u: who, k: cur.on, s: cur.s, r: cur.r, n: cur.n, t });
    put(QUEUE, q.slice(-60));
  }
  if (cur) cur.on = 0;
}

function send(away = false) {
  clearTimeout(timer);
  if (!cur || Number(get(ABSENT) || 0) > Date.now()) return;
  const me = session();
  if (!me) return;
  put('mypromo.trail.me', me.id);
  const now = Date.now();
  const rows = (get(QUEUE) || []).filter((x) => x.u === me.id);
  fetch(`${URL_}/rest/v1/rpc/saw`, {
    method: 'POST', keepalive: true,
    headers: { 'content-type': 'application/json', apikey: KEY, authorization: `Bearer ${me.token}` },
    body: JSON.stringify({
      here: { s: cur.s, r: cur.r, n: cur.n, t: secs(), away },
      trail: rows.map(({ k, s, r, n, t }) => ({ k, s, r, n, t, ago: Math.round((now - k) / 1000) })),
    }),
  }).then((res) => {
    if (res.status === 404) { put(ABSENT, Date.now() + 86400000); put(WORKS, false); return; }
    if (res.status === 401 || res.status >= 500) return;
    // Taken, or refused for good: either way it is not sent again.
    const sent = new Set(rows.map((x) => x.k));
    put(QUEUE, (get(QUEUE) || []).filter((x) => x.u === me.id && !sent.has(x.k)));
    if (res.ok) put(WORKS, true);
  }).catch(() => {});
}

function enter(s, r, n) {
  if (cur && cur.s === s && cur.r === r && cur.n === n) return;
  close();
  cur = { s, r, n, on: document.visibilityState === 'visible' ? Date.now() : 0 };
  clearTimeout(timer);
  timer = setTimeout(send, SETTLE);
}

/** The student is on this address. */
export function trailAt(path) {
  const { screen, ref } = placeOf(path);
  enter(screen, ref, null);
}

/** More about the same address: the chapter open inside the 3D. */
export function trailNote(text) {
  if (cur) enter(cur.s, cur.r, String(text || '').replace(/\u00a0/g, ' ').slice(0, 90) || null);
}

/** Put away: what was being done is written now, while the phone still lets us. */
export function trailHide() {
  if (!cur?.on) return;
  close();
  send(true);
}

export function trailShow() {
  if (!cur || cur.on) return;
  cur.on = Date.now();
  clearTimeout(timer);
  timer = setTimeout(send, SETTLE);
}

/** Signed out, or on a screen that is not the app. */
export function trailStop() {
  close();
  clearTimeout(timer);
  cur = null;
}
