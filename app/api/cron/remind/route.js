// The evening message — once a day, at six in Nouakchott (vercel.json).
//
// One message at most, a question about their own studying: what it says is
// lib/evening.js. Somebody whose phone has not opened the app in two weeks is
// not asked every evening — once a week, on Saturday.
//
// Called by Vercel's scheduler with `Authorization: Bearer $CRON_SECRET`.
// Without CRON_SECRET set it refuses everybody, which is the safe way round.

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { pushEach, pushReady } from '@/lib/push';
import { streaksOf } from '@/lib/days';
import { dayOf } from '@/lib/habit';
import { sessionsOf, hasPlanning } from '@/lib/timetable';
import { withLinks } from '@/lib/timetable-links';
import { subjectsOf } from '@/lib/catalogue';
import { inProgram } from '@/lib/data-core';
import { eveningMessage, firstName, dayAfter } from '@/lib/evening';
import { planSubjects } from '@/lib/plan';
import { layOut } from '@/lib/plan-core';
import { notifyMany } from '@/lib/notify';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'no' }, { status: 401 });
  }
  const db = supabaseAdmin();
  // Pro first: the bell is written even where no phone can be woken.
  const pro = await proEnding(db).catch((e) => ({ error: e.message }));
  if (!pushReady()) return NextResponse.json({ sent: 0, pro, why: 'push is not configured' });

  const today = dayOf();
  const saturday = new Date(`${today}T12:00:00Z`).getUTCDay() === 6;

  // Who can be woken at all.
  const people = new Map();              // person → the last day their phone opened the app
  for (let from = 0; from < 200000; from += 1000) {
    const { data, error } = await db.from('push_devices').select('person, seen_at').order('id').range(from, from + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    for (const d of data || []) if (!(people.get(d.person) > d.seen_at)) people.set(d.person, d.seen_at);
    if (!data || data.length < 1000) break;
  }
  if (!people.size) return NextResponse.json({ sent: 0 });
  const ids = [...people].filter(([, seen]) => saturday || Date.now() - Date.parse(seen) < 14 * 86400000).map(([id]) => id);

  // …minus those who turned reminders off, or were already reminded today.
  const skip = new Set();
  for (let i = 0; i < ids.length; i += 200) {
    const group = ids.slice(i, i + 200);
    const [{ data: prefs }, { data: done }] = await Promise.all([
      db.from('push_prefs').select('person, off').in('person', group),
      db.from('push_log').select('person').in('person', group).eq('kind', 'remind').eq('day', today),
    ]);
    for (const p of prefs || []) if ((p.off || []).includes('reminders')) skip.add(p.person);
    for (const d of done || []) skip.add(d.person);
  }
  const left = ids.filter((id) => !skip.has(id));
  if (!left.length) return NextResponse.json({ sent: 0 });

  // Their days, their year, and the program of those who have one.
  const [streaks, promos, plans, friends] = await Promise.all([
    streaksOf(left, today),
    (async () => {
      const out = new Map();
      for (let i = 0; i < left.length; i += 200) {
        const { data } = await db.from('profiles').select('id, full_name, promo, status, role')
          .in('id', left.slice(i, i + 200));
        for (const p of data || []) if (p.status === 'approved') out.set(p.id, p);
      }
      return out;
    })(),
    plansOf(db, left),
    friendsToday(db, left, today),
  ]);

  const told = new Map();                // person → their message
  const planning = new Map();
  const subjects = new Map();
  for (const id of left) {
    const me = promos.get(id);
    if (!me) continue;
    const promo = me.promo || 'pcem2';
    if (!planning.has(promo)) planning.set(promo, await aroundTonight(db, promo, today));

    let plan = [];
    const mine = plans.get(id);
    if (mine && (mine.pro || ['owner', 'admin', 'editor'].includes(me.role))) {
      try {
        if (!subjects.has(promo)) subjects.set(promo, await planSubjects(promo));
        plan = (layOut(subjects.get(promo), mine).days[today] || []).filter((x) => !x.done && x.at != null);
      } catch { /* a program that will not lay out: the rest still holds */ }
    }
    const s = streaks.get(id);
    const last = [...(s?.days?.keys() || [])].sort().pop();
    const msg = eveningMessage({
      id, today, plan, name: me.full_name, planning: planning.get(promo),
      studied: !!s?.today, streak: s && !s.today ? s.current : 0,
      away: last ? Math.round((Date.parse(today) - Date.parse(last)) / 86400000) : null,
      done: s?.days?.get(today) || 0,
      week: [...(s?.days?.keys() || [])].filter((d) => Date.parse(today) - Date.parse(d) < 7 * 86400000).length,
      friend: friends.get(id) || '',
    });
    if (msg) told.set(id, msg);
  }

  const chosen = [...told.keys()];
  if (!chosen.length) return NextResponse.json({ sent: 0, pro });

  // Written down before sending: a job that runs twice sends once.
  for (let i = 0; i < chosen.length; i += 500) {
    await db.from('push_log').insert(chosen.slice(i, i + 500).map((person) => ({ person, kind: 'remind', day: today })));
  }

  const { sent } = await pushEach(told);
  return NextResponse.json({ sent, people: chosen.length, pro });
}

/** Today's and tomorrow's lectures, each with the file it opens when known. */
async function aroundTonight(db, promo, today) {
  if (!hasPlanning(promo)) return [];
  const near = sessionsOf(promo).filter((x) => x.date === today || x.date === dayAfter(today));
  try {
    return await withLinks(near, inProgram(await subjectsOf(promo), 'own').map((m) => ({ id: m.id, name: m.name })), db);
  } catch { return near; }
}

/** person → the first name of a friend who studied today. */
async function friendsToday(db, ids, today) {
  const out = new Map();
  const { data: rows } = await db.from('study_days').select('person, profile:profiles(full_name)').eq('day', today).limit(1000);
  const names = new Map((rows || []).map((r) => [r.person, firstName(r.profile?.full_name)]).filter(([, n]) => n));
  if (!names.size) return out;
  const mine = new Set(ids);
  for (let from = 0; from < 20000; from += 1000) {
    const { data } = await db.from('friends').select('a, b').not('accepted_at', 'is', null)
      .order('a').order('b').range(from, from + 999);
    for (const { a, b } of data || []) {
      if (mine.has(a) && names.has(b)) out.set(a, names.get(b));
      if (mine.has(b) && names.has(a)) out.set(b, names.get(a));
    }
    if (!data || data.length < 1000) break;
  }
  return out;
}

/** person → { answers, done, edits, pro } for those who made a program. */
async function plansOf(db, ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    const group = ids.slice(i, i + 200);
    const [{ data: rows }, { data: pro }] = await Promise.all([
      db.from('plans').select('user_id, answers, done, edits').in('user_id', group),
      db.from('pro').select('user_id').in('user_id', group).gt('until', new Date().toISOString()),
    ]);
    const paid = new Set((pro || []).map((p) => p.user_id));
    for (const r of rows || []) if (r.answers?.free) out.set(r.user_id, { ...r, pro: paid.has(r.user_id) });
  }
  return out;
}

/**
 * Pro is paid by the month with no renewal (lib/pro.js), so it used to stop
 * without a word. Rides on this job rather than a schedule of its own (Vercel's
 * free plan): told once about three days before — the window is a little over
 * a day, because the scheduler may fire any time within the hour — and once on
 * the day it ended. Not told: whoever already sent a receipt, or was told in
 * the last five days.
 */
async function proEnding(db) {
  const now = Date.now();
  const H = 3600000;
  const at = (ms) => new Date(ms).toISOString();
  const [{ data: ending }, { data: ended }] = await Promise.all([
    db.from('pro').select('user_id, until').gt('until', at(now + 47 * H)).lte('until', at(now + 73 * H)),
    db.from('pro').select('user_id, until').gt('until', at(now - 25 * H)).lte('until', at(now)),
  ]);
  const ids = [...(ending || []), ...(ended || [])].map((r) => r.user_id);
  if (!ids.length) return { ending: 0, ended: 0 };
  const [{ data: told }, { data: waiting }] = await Promise.all([
    db.from('notifications').select('person, kind').in('person', ids)
      .in('kind', ['pro_ending', 'pro_ended']).gt('created_at', at(now - 5 * 24 * H)),
    db.from('pro_requests').select('user_id').in('user_id', ids).eq('status', 'pending'),
  ]);
  const skip = (kind) => new Set([
    ...(told || []).filter((n) => n.kind === kind).map((n) => n.person),
    ...(waiting || []).map((r) => r.user_id),
  ]);
  const soon = (ending || []).filter((r) => !skip('pro_ending').has(r.user_id));
  const over = (ended || []).filter((r) => !skip('pro_ended').has(r.user_id)).map((r) => r.user_id);
  // Each their own date, so one call each; a handful a day at most.
  for (const r of soon) await notifyMany([r.user_id], { kind: 'pro_ending', body: r.until, link: '/pro' });
  if (over.length) await notifyMany(over, { kind: 'pro_ended', link: '/pro' });
  return { ending: soon.length, ended: over.length };
}
