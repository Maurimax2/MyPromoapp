// Signing in with something other than the exact email of the account.
//
// The phone asks Supabase first, with no call here. This is for what Supabase
// cannot answer: a username, a university number, a WhatsApp number, or an
// email spelled differently from the one the account was made with. It finds
// the account, and the password still has to be that account's. It never says
// whether an account exists: the answer to anything wrong is the same.

import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { normalisePhone, normaliseUsername } from '@/lib/identity';
import { normalise } from '@/lib/matricule';
import { meantEmail, passwordTries, refused } from '@/lib/sign-in';
import { getT } from '@/lib/lang';

export const runtime = 'nodejs';

// Supabase counts attempts by address, and from here every attempt is ours.
// So they are counted by account too: ten in ten minutes.
const tried = new Map();
function tooMany(id) {
  const now = Date.now();
  if (tried.size > 5000) tried.clear();
  const list = (tried.get(id) || []).filter((t) => now - t < 600000);
  list.push(now);
  tried.set(id, list);
  return list.length > 10;
}

async function find(db, typed) {
  if (typed.includes('@') && !typed.startsWith('@')) {
    const email = typed.toLowerCase();
    const local = email.split('@')[0].replace(/[\\%_]/g, (c) => `\\${c}`);
    const { data } = await db.from('profiles').select('id, email').ilike('email', `${local}@%`).limit(6);
    const rows = data || [];
    // The account exists under what they typed: the phone has asked already.
    if (rows.some((p) => p.email?.toLowerCase() === email)) return null;
    // Same name, and one of the two spellings is a slip for the other.
    return rows.find((p) => meantEmail(p.email) === (meantEmail(email) || email)
      || p.email?.toLowerCase() === meantEmail(email)) || null;
  }
  const one = async (column, value) => (value
    ? (await db.from('profiles').select('id, email').eq(column, value).limit(1)).data?.[0] : null) || null;
  const named = await one('username', normaliseUsername(typed)) || await one('matricule', normalise(typed));
  if (named || !/^[\d\s+().-]{8,}$/.test(typed)) return named;
  const { data } = await db.from('profile_private').select('id').eq('phone', normalisePhone(typed)).limit(2);
  return data?.length === 1 ? one('id', data[0].id) : null;
}

export async function POST(request) {
  const t = await getT();
  const { who, password } = await request.json().catch(() => ({}));
  const typed = String(who || '').trim().slice(0, 200);
  const no = () => NextResponse.json({ error: t('البريد أو كلمة السر غير صحيحة') }, { status: 401 });
  if (typed.length < 3 || typeof password !== 'string' || !password || password.length > 200) return no();

  const account = await find(supabaseAdmin(), typed);
  if (!account?.email) return no();
  if (tooMany(account.id)) {
    return NextResponse.json({ error: t('محاولات كثيرة — حاول بعد بضع دقائق') }, { status: 429 });
  }

  const sb = await supabaseServer();
  for (const pw of passwordTries(password)) {
    const { data, error } = await sb.auth.signInWithPassword({ email: account.email, password: pw });
    if (!error) return NextResponse.json({ ok: true, renew: !!data?.user?.app_metadata?.must_change_pw });
    if (!refused(error)) {
      return NextResponse.json({ error: t('محاولات كثيرة — حاول بعد بضع دقائق') }, { status: 429 });
    }
  }
  return no();
}
