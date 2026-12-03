import { redirect } from 'next/navigation';
import { currentProfile } from '@/lib/supabase/server';
import { proStatus, PRICE_MRU, PAY_NUMBER } from '@/lib/pro';
import { subjectsOf, sourcesOf } from '@/lib/catalogue';
import { supabaseServer } from '@/lib/supabase/server';
import { looksLikeExam } from '@/lib/exam';
import { isHistologySubject } from '@/lib/histo/lab';
import { daysLeft } from '@/lib/plan-core';
import Pro from './Pro';

export const dynamic = 'force-dynamic';

// MyPromo Pro (design/v2-pro.html, owner 2026-12-03): the price, what is free
// next to what Pro adds, and paying — a transfer to 33063008 by Bankily,
// Masrvi or Sedad, and the receipt uploaded here for staff to check.
// Only what the student's own year has is sold to it: the explanations and the
// lab cover the first two years, and a mock exam needs past papers.
// Opened from a lock in the phone's browser too, so a signed-out visitor is
// sent to the door and comes back here (middleware, /auth/home).
// Explained questions, rounded down (data/why, 2026-12-03).
const EXPLAINED = { pcem1: 1100, pcem2: 8400 };

async function givesTo(promo) {
  const [sources, subjects] = await Promise.all([sourcesOf(promo), subjectsOf(promo)]);
  const why = sources.map((s) => EXPLAINED[s.promo]).find(Boolean) || null;
  const histo = subjects.find((m) => isHistologySubject(m.name, m.promo, m.semester));
  const { data } = subjects.length
    ? await (await supabaseServer()).from('question_banks').select('title').in('module', subjects.map((m) => m.id))
    : { data: [] };
  return {
    why,
    lab: histo ? (String(histo.promo).toLowerCase() === 'pcem2' ? 'organ' : 'tissue') : null,
    exam: (data || []).some((b) => looksLikeExam(b.title)),
  };
}

export default async function ProPage() {
  const me = await currentProfile();
  if (!me) redirect('/login?next=%2Fpro');
  const [status, gives] = await Promise.all([proStatus(me.id), givesTo(me.promo || 'pcem2')]);
  return <Pro status={status} price={PRICE_MRU} number={PAY_NUMBER} gives={gives} examIn={daysLeft()} />;
}
