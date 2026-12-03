// Handing in a mock exam (lib/exam.js, components/Exam.js).
//
// The phone says which propositions it filled for which questions, and how
// long it took; the marking is done here, against the keys in the database,
// all or nothing per question as the faculty marks — a phone cannot mark its
// own sheet. Then the place: among students of the same year who sat a mock
// exam in the same subject, each counted once, by their best mark.

import { NextResponse } from 'next/server';
import { currentProfile } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isPro } from '@/lib/pro';
import { recordStudy } from '@/lib/days';
import { getT } from '@/lib/lang';

export const runtime = 'nodejs';

const sameSet = (a, b) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

export async function POST(request) {
  const t = await getT();
  const me = await currentProfile();
  if (!me) return NextResponse.json({ error: t('سجّل الدخول') }, { status: 401 });
  if (!(await isPro(me.id))) return NextResponse.json({ error: t('يتطلّب MyPromo Pro') }, { status: 403 });

  const body = await request.json().catch(() => null);
  const moduleId = String(body?.module || '');
  const answers = body?.answers && typeof body.answers === 'object' ? body.answers : null;
  const ids = (Array.isArray(body?.ids) ? body.ids : []).map(Number).filter(Number.isFinite).slice(0, 75);
  const seconds = Math.max(0, Math.min(5400, Math.round(Number(body?.seconds) || 0)));
  if (!moduleId || !answers || !ids.length) return NextResponse.json({ error: t('طلب غير صالح') }, { status: 400 });

  const db = supabaseAdmin();
  // The keys, and that every question is this subject's.
  const { data: rows, error } = await db.from('questions').select('id, answer, bank').in('id', ids);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const banks = [...new Set(rows.map((r) => r.bank))];
  const { data: owners } = await db.from('question_banks').select('id, module').in('id', banks);
  const ours = new Set((owners || []).filter((b) => b.module === moduleId).map((b) => b.id));
  const keyed = rows.filter((r) => ours.has(r.bank));
  if (keyed.length !== ids.length) return NextResponse.json({ error: t('طلب غير صالح') }, { status: 400 });

  const ticked = (id) => (Array.isArray(answers[id]) ? answers[id].map(Number).filter((i) => i >= 0 && i < 5) : []);
  const correct = keyed.filter((r) => sameSet(ticked(r.id), r.answer || [])).length;
  const total = ids.length;

  const { error: saveError } = await db.from('exam_attempts').insert({
    user_id: me.id, promo: me.promo, module: moduleId, correct, total, seconds,
    answers: Object.fromEntries(ids.map((id) => [id, ticked(id)])),
  });
  if (saveError) return NextResponse.json({ error: saveError.message }, { status: 500 });
  await recordStudy(me.id, me.promo, Math.max(1, Math.round(total / 15)));

  // The place: each student of the year once, by their best mark here.
  const { data: all } = await db.from('exam_attempts').select('user_id, correct, total')
    .eq('module', moduleId).eq('promo', me.promo).limit(5000);
  const best = new Map();
  for (const a of all || []) best.set(a.user_id, Math.max(best.get(a.user_id) || 0, a.correct / a.total));
  const mine = best.get(me.id) || 0;
  const rank = 1 + [...best.values()].filter((v) => v > mine).length;

  return NextResponse.json({ correct, total, mark: Math.round((correct / total) * 80) / 4, rank, of: best.size });
}
