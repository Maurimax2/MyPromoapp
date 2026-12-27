// A student asks for Pro: the app they paid with, the number the
// money came from, and the receipt (lib/pro.js).
// One request waits at a time; staff answer it in اللوحة ← الاشتراكات.

import { NextResponse } from 'next/server';
import { currentProfile } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { payPhone } from '@/lib/payPhone';
import { METHODS, planOf, PAY_NUMBER, RECEIPTS, putReceipt, proStatus } from '@/lib/pro';
import { getT } from '@/lib/lang';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request) {
  const t = await getT();
  const me = await currentProfile();
  if (!me) return NextResponse.json({ error: t('سجّل الدخول') }, { status: 401 });
  if (me.status !== 'approved') return NextResponse.json({ error: t('حسابك بانتظار الموافقة') }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const method = String(form?.get('method') || '');
  const file = form?.get('file');
  if (!METHODS.includes(method) || !file || typeof file === 'string') {
    return NextResponse.json({ error: t('اختر التطبيق وارفع صورة الإيصال') }, { status: 400 });
  }
  const sender = payPhone(form.get('sender'));
  if (!sender || sender === PAY_NUMBER) {
    return NextResponse.json({ error: t('اكتب الرقم الذي دفعت منه.') }, { status: 400 });
  }
  // An app opened before the plans existed sends none: that is one month.
  const plan = planOf(form.get('months') || 1);
  if (!plan) return NextResponse.json({ error: t('اختر مدة الاشتراك') }, { status: 400 });
  const now = await proStatus(me.id);
  if (now.pending) return NextResponse.json({ error: t('طلبك السابق قيد المراجعة') }, { status: 409 });

  try {
    const receipt = await putReceipt(file, me.id);
    const { error } = await supabaseAdmin().from('pro_requests').insert({ user_id: me.id, method, sender, receipt, months: plan.months, status: 'pending', created_at: new Date().toISOString() });
    if (error) {
      // No row to point at it: the receipt is not left behind on its own.
      await supabaseAdmin().storage.from(RECEIPTS).remove([receipt]).catch(() => {});
      throw new Error(error.message);
    }
  } catch (e) {
    return NextResponse.json({ error: t(e.message) }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
