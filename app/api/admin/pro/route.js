// Staff answer a request for Pro: open it for a month, or refuse with a reason.
// The student is told either way (lib/notify.js: pro_on, pro_refused).

import { NextResponse } from 'next/server';
import { currentProfile, isStaff } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { grantMonth } from '@/lib/pro';
import { notify } from '@/lib/notify';

export const runtime = 'nodejs';

export async function POST(request) {
  const me = await currentProfile();
  if (!isStaff(me)) return NextResponse.json({ error: 'للطاقم فقط' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const action = body?.action;
  if (!id || !['approve', 'refuse'].includes(action)) return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });

  const db = supabaseAdmin();
  const { data: req } = await db.from('pro_requests').select('*').eq('id', id).maybeSingle();
  if (!req) return NextResponse.json({ error: 'لا يوجد هذا الطلب' }, { status: 404 });
  if (req.status !== 'pending') return NextResponse.json({ error: 'سبق أن عولج هذا الطلب' }, { status: 409 });

  const decided = { decided_by: me.id, decided_at: new Date().toISOString() };
  if (action === 'approve') {
    const until = await grantMonth(req.user_id, me.id, `${req.method} · طلب ${req.id}`, req.months || 1);
    await db.from('pro_requests').update({ status: 'approved', ...decided }).eq('id', id);
    await notify({ person: req.user_id, kind: 'pro_on', link: '/pro' });
    return NextResponse.json({ ok: true, until });
  }
  const reason = String(body?.reason || '').trim().slice(0, 200) || null;
  await db.from('pro_requests').update({ status: 'refused', reason, ...decided }).eq('id', id);
  await notify({ person: req.user_id, kind: 'pro_refused', link: '/pro', body: reason });
  return NextResponse.json({ ok: true });
}
