import { redirect } from 'next/navigation';
import { currentProfile, isStaff } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { peopleById } from '@/lib/people';
import { receiptLink, planOf, PRICE_MRU, PAY_NUMBER } from '@/lib/pro';
import ProQueue from './ProQueue';

export const dynamic = 'force-dynamic';

// الاشتراكات — receipts for MyPromo Pro, waiting for somebody to look at
// them; and who is Pro now. The tables have no policy, so everything here is
// read with the server's key, after checking who is asking.
export default async function ProAdmin() {
  const me = await currentProfile();
  if (!isStaff(me)) redirect('/admin');
  const db = supabaseAdmin();

  const [{ data: waiting, error }, { data: active }, { data: recent }] = await Promise.all([
    db.from('pro_requests').select('*').eq('status', 'pending').order('created_at').limit(50),
    db.from('pro').select('user_id, until, note').gt('until', new Date().toISOString()).order('until').limit(200),
    db.from('pro_requests').select('id, user_id, method, sender, months, status, reason, decided_at').neq('status', 'pending')
      .order('decided_at', { ascending: false }).limit(20),
  ]);
  if (error) {
    return <div className="admin-body"><div className="admin-err">لم يُلصق supabase/pro.sql بعد — {error.message}</div></div>;
  }

  const people = await peopleById([...(waiting || []), ...(active || []), ...(recent || [])].map((r) => r.user_id));
  const who = (id) => {
    const p = people.get(id);
    return { name: p?.full_name || p?.email?.split('@')[0] || 'طالب', promo: p?.promo || null };
  };
  const queue = await Promise.all((waiting || []).map(async (r) => ({
    ...r, who: who(r.user_id), url: await receiptLink(r.receipt),
    price: planOf(r.months)?.price ?? PRICE_MRU * (r.months || 1),
    pdf: /\.pdf$/i.test(r.receipt),
  })));

  return (
    <ProQueue
      queue={queue}
      active={(active || []).map((a) => ({ ...a, who: who(a.user_id) }))}
      recent={(recent || []).map((r) => ({ ...r, who: who(r.user_id) }))}
      number={PAY_NUMBER}
    />
  );
}
