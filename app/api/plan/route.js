// برنامج المراجعة: saving what the student said or did (supabase/pro.sql,
// plans). One call per change they make — never on a timer.

import { NextResponse } from 'next/server';
import { currentProfile, isStaff } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isPro } from '@/lib/pro';

export const runtime = 'nodejs';

const MAX = 200_000; // bytes of JSON: a year of answers is a few kilobytes

export async function POST(request) {
  const me = await currentProfile();
  if (!me) return NextResponse.json({ error: 'سجّل الدخول' }, { status: 401 });
  if (!(await isPro(me.id)) && !isStaff(me)) return NextResponse.json({ error: 'يتطلّب MyPromo Pro' }, { status: 403 });

  const text = await request.text();
  if (text.length > MAX) return NextResponse.json({ error: 'too large' }, { status: 413 });
  let body;
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'bad json' }, { status: 400 }); }
  const row = {};
  if (body.answers && typeof body.answers === 'object') row.answers = body.answers;
  if (Array.isArray(body.done)) row.done = body.done.slice(-2000);
  if (body.edits && typeof body.edits === 'object') row.edits = body.edits;
  if (body.reset) Object.assign(row, { answers: {}, done: [], edits: {} });
  row.updated_at = new Date().toISOString();

  // Look first, then write: no ON CONFLICT against this schema.
  const db = supabaseAdmin();
  const { data: had, error: readError } = await db.from('plans').select('user_id').eq('user_id', me.id).maybeSingle();
  if (readError) return NextResponse.json({ error: readError.message }, { status: 500 });
  const { error } = had
    ? await db.from('plans').update(row).eq('user_id', me.id)
    : await db.from('plans').insert({ user_id: me.id, answers: {}, done: [], edits: {}, ...row });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
