import { redirect } from 'next/navigation';
import { currentProfile, isStaff } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isPro, PRICE_MRU } from '@/lib/pro';
import { layOut, hhmm, daysLeft } from '@/lib/plan-core';
import { planSubjects } from '@/lib/plan';
import Offer from './Offer';
import Planner from './Planner';

export const dynamic = 'force-dynamic';

// برنامج المراجعة — MyPromo Pro (design/v2-planner.html). The exams are on
// 2 February 2027 (owner, 2026-12-03), so the plan is the first semester's
// subjects. Only names and lecture titles travel to the phone; it lays the
// plan out itself (lib/plan-core.js).
export default async function PlanPage() {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const subjects = await planSubjects(me.promo || 'pcem2');

  if (!(await isPro(me.id)) && !isStaff(me)) {
    // The first days of a program made for this student: their own subjects,
    // laid out as the real one is, for somebody free in the afternoon and evening.
    const free = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].flatMap((d) => [[`${d}:afternoon`, true], [`${d}:evening`, true]]));
    const from = new Date(); from.setHours(24, 0, 0, 0);
    const { days } = layOut(subjects, { answers: { free, hours: '4', focus: '60', best: 'afternoon' } }, from);
    const sample = Object.keys(days).sort().slice(0, 6).map((k) => ({
      day: k, list: days[k].slice(0, 3).map((s) => ({ at: hhmm(s.at), kind: s.kind, subject: s.subjectName, title: s.title })),
    }));
    return <Offer sample={sample} left={daysLeft()} price={PRICE_MRU}
                  lectures={subjects.reduce((n, s) => n + s.lectures.length, 0)} />;
  }

  let saved = null;
  try {
    const { data } = await supabaseAdmin().from('plans').select('answers, done, edits').eq('user_id', me.id).maybeSingle();
    saved = data || null;
  } catch { /* pro.sql not pasted: a plan that starts from nothing */ }

  return <Planner subjects={subjects} saved={saved} />;
}
