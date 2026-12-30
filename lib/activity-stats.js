// What the panel's النشاط screen shows, worked out from presence, app_opens and
// profiles. Server only: it reads with the service key.
//
// «Online» is a person seen within ONLINE_MS, decided here at the moment of
// asking. «Opened» is one row in app_opens — and app_opens only starts filling
// the day activity.sql is pasted and this ships, so anything before that is
// not in it, and the screen says so rather than printing a low number as if it
// were the whole history.

import { supabaseAdmin } from '@/lib/supabase/admin';
import { ONLINE_MS } from '@/lib/activity';
import { nameRefs } from '@/lib/activity-names';

const DAY = 86400000;
const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
// activity-detail.sql adds these; without it the panel says less, not nothing.
const HERE = 'person, promo, screen, platform, first_seen, seen_at, opens';
const DETAIL = `${HERE}, ref, note, since, away`;

// A stay on الرئيسية or in a list is not something opened.
const CONTENT = ['file', 'cards', 'quiz', 'exam', 'lab', 'anatomy', 'qa'];

const missing = (e) => /presence|app_opens|relation|does not exist|schema cache/i.test(e?.message || '');

/** Every row of a query, a thousand at a time. */
async function all(build, cap = 60000) {
  const out = [];
  for (let from = 0; from < cap; from += 1000) {
    const { data, error } = await build().range(from, from + 999);
    if (error) return { rows: out, error };
    out.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return { rows: out, error: null };
}

export async function activityStats(now = Date.now(), range = 1) {
  const db = supabaseAdmin();
  const from = range > 1 ? new Date(now - range * DAY).toISOString() : `${dayOf(now)}T00:00:00Z`;
  const since = new Date(now - 14 * DAY).toISOString();

  const [people, detailed, opens, trail] = await Promise.all([
    all(() => db.from('profiles').select('id, full_name, email, promo, status, role').order('id')),
    all(() => db.from('presence').select(DETAIL).order('person')),
    all(() => db.from('app_opens').select('person, promo, platform, at').gte('at', since).order('id')),
    all(() => db.from('activity').select('person, screen, ref, note, secs, at').gte('at', from).order('id'), 20000),
  ]);
  const tracked = !detailed.error && !trail.error;
  const here = detailed.error
    ? await all(() => db.from('presence').select(HERE).order('person'))
    : detailed;

  if (here.error && missing(here.error)) return { ready: false };

  const profiles = new Map(people.rows.map((p) => [p.id, p]));
  const nameOf = (id) => {
    const p = profiles.get(id);
    return p?.full_name || p?.email?.split('@')[0] || 'زميل';
  };

  const cutoff = now - ONLINE_MS;
  const online = here.rows
    .filter((r) => Date.parse(r.seen_at) >= cutoff && !r.away)
    .sort((a, b) => Date.parse(b.seen_at) - Date.parse(a.seen_at));

  const names = await nameRefs([...online, ...trail.rows].map((r) => r.ref));
  const what = (r) => ({ screen: r.screen, title: names.get(r.ref)?.title || null, module: names.get(r.ref)?.module || null, note: r.note || null });

  const byScreen = {};
  for (const r of online) byScreen[r.screen] = (byScreen[r.screen] || 0) + 1;

  // One line per person who did something in the range, the last to move first.
  const did = new Map();
  // One line per thing opened: a lecture, a paper, a chapter.
  const things = new Map();
  for (const r of trail.rows) {
    const p = did.get(r.person) || { id: r.person, secs: 0, last: null, seen: new Set() };
    p.secs += r.secs;
    if (!p.last || p.last.at < r.at) p.last = r;
    if (CONTENT.includes(r.screen) && r.ref) p.seen.add(`${r.ref} ${r.note || ''}`);
    did.set(r.person, p);
    if (!CONTENT.includes(r.screen) || !names.has(r.ref)) continue;
    // «S’entraîner» and the rounds of one chapter are the training of that subject.
    const key = `${r.screen} ${r.ref} ${r.note || ''}`;
    const t = things.get(key) || { ...what(r), secs: 0, people: new Set() };
    t.secs += r.secs; t.people.add(r.person);
    things.set(key, t);
  }

  const today = dayOf(now);
  const openedToday = new Set(opens.rows.filter((o) => dayOf(Date.parse(o.at)) === today).map((o) => o.person));
  const openedWeek = new Set(opens.rows.filter((o) => Date.parse(o.at) >= now - 7 * DAY).map((o) => o.person));

  // Per year: how many accounts, how many have ever opened the app, how many
  // today, how many are here now.
  const years = {};
  const year = (id) => (years[id || '—'] ||= { promo: id || '—', accounts: 0, opened: 0, today: 0, online: 0 });
  const students = people.rows.filter((p) => p.status === 'approved' || ['owner', 'admin', 'editor'].includes(p.role));
  for (const p of students) year(p.promo).accounts += 1;
  const seen = new Set(here.rows.map((r) => r.person));
  for (const id of seen) if (profiles.has(id)) year(profiles.get(id).promo).opened += 1;
  for (const id of openedToday) if (profiles.has(id)) year(profiles.get(id).promo).today += 1;
  for (const r of online) if (profiles.has(r.person)) year(profiles.get(r.person).promo).online += 1;

  // The last fourteen days: people who opened it, and how many times.
  const days = [];
  for (let n = 13; n >= 0; n--) {
    const d = dayOf(now - n * DAY);
    const rows = opens.rows.filter((o) => dayOf(Date.parse(o.at)) === d);
    days.push({ day: d, people: new Set(rows.map((o) => o.person)).size, opens: rows.length });
  }

  const platforms = {};
  for (const r of here.rows) platforms[r.platform] = (platforms[r.platform] || 0) + 1;

  const startedAt = here.rows.reduce((m, r) => (m && m < r.first_seen ? m : r.first_seen), null);

  return {
    ready: true,
    at: now,
    accounts: students.length,
    everOpened: seen.size,
    never: Math.max(0, students.length - [...seen].filter((id) => profiles.has(id)).length),
    openedToday: openedToday.size,
    openedWeek: openedWeek.size,
    opensToday: opens.rows.filter((o) => dayOf(Date.parse(o.at)) === today).length,
    online: online.length,
    tracked, range,
    byScreen: Object.entries(byScreen).map(([screen, n]) => ({ screen, n })).sort((a, b) => b.n - a.n),
    here: online.map((r) => ({
      id: r.person, name: nameOf(r.person), promo: r.promo, ...what(r),
      secs: r.since ? Math.max(0, Math.round((now - Date.parse(r.since)) / 1000)) : null,
    })),
    top: [...things.values()].map((t) => ({ ...t, people: t.people.size }))
      .sort((a, b) => b.people - a.people || b.secs - a.secs).slice(0, 30),
    did: [...did.values()].filter((p) => profiles.has(p.id))
      .map((p) => ({
        id: p.id, name: nameOf(p.id), promo: profiles.get(p.id).promo, secs: p.secs, things: p.seen.size,
        at: Date.parse(p.last.at) + p.last.secs * 1000, ...what(p.last),
      }))
      .sort((a, b) => b.at - a.at),
    years: Object.values(years).sort((a, b) => b.accounts - a.accounts),
    days,
    platforms,
    startedAt,
  };
}

/** One student's last seven days, the newest first: every stay, and what they wrote. */
export async function personActivity(id, now = Date.now()) {
  const db = supabaseAdmin();
  const from = new Date(now - 7 * DAY).toISOString();
  const [trail, posts, comments] = await Promise.all([
    all(() => db.from('activity').select('screen, ref, note, secs, at').eq('person', id).gte('at', from).order('at', { ascending: false }), 2000),
    db.from('posts').select('id, kind, created_at').eq('author', id).gte('created_at', from),
    db.from('comments').select('id, created_at').eq('author', id).gte('created_at', from),
  ]);
  const names = await nameRefs(trail.rows.map((r) => r.ref));
  const rows = [];
  for (const r of trail.rows) {
    const last = rows.at(-1);
    // Put away and picked up again on the same thing: one line, not five.
    if (last && last.ref === r.ref && last.screen === r.screen && last.note === (r.note || null)
        && last.at.slice(0, 10) === r.at.slice(0, 10)) { last.secs += r.secs; last.at = r.at; continue; }
    rows.push({
      at: r.at, secs: r.secs, screen: r.screen, ref: r.ref, note: r.note || null,
      title: names.get(r.ref)?.title || null, module: names.get(r.ref)?.module || null,
    });
  }
  for (const p of posts.data || []) rows.push({ at: p.created_at, act: p.kind === 'question' ? 'question' : 'post' });
  for (const c of comments.data || []) rows.push({ at: c.created_at, act: 'comment' });
  rows.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return { rows: rows.slice(0, 200) };
}
