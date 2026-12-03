import { redirect } from 'next/navigation';
import { currentProfile, isStaff } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { subjectsInProgram, moduleOf } from '@/lib/catalogue';
import { subjectName } from '@/lib/data-core';
import { isPro, PRICE_MRU } from '@/lib/pro';
import { layOut, hhmm, daysLeft } from '@/lib/plan-core';
import weights from '@/lib/plan-weights.json';
import Offer from './Offer';
import Planner from './Planner';

export const dynamic = 'force-dynamic';

// How much work each first-semester lecture needs, judged one by one by Claude
// from its title and text: what makes the program one an AI made.
const HEAVY = new Set(weights.heavy);
const LIGHT = new Set(weights.light);

// برنامج المراجعة — MyPromo Pro (design/v2-planner.html). The exams are on
// 2 February 2027 (owner, 2026-12-03), so the plan is the first semester's
// subjects. Only names and lecture titles travel to the phone; it lays the
// plan out itself (lib/plan-core.js).
export default async function PlanPage() {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const s1 = (await subjectsInProgram(me.promo || 'pcem2'))
    .filter((m) => /1/.test(String(m.semester || '')));
  const subjects = (await Promise.all(s1.map(async (m) => {
    const full = await moduleOf(m.id);
    const lectures = (full?.chapters || []).flatMap((ch) => ch.lectures || [])
      .map((l, i) => ({ fid: l.fid, n: l.n ?? i + 1, title: l.title, w: HEAVY.has(l.fid) ? 1 : LIGHT.has(l.fid) ? -1 : 0 }))
      .filter((l) => l.fid);
    return { id: m.id, name: subjectName(m.name), lectures };
  }))).filter((s) => s.lectures.length);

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
