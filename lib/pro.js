// MyPromo Pro, on the server (supabase/pro.sql).
//
// Both tables are readable only with the server's key, so this is the one
// place that decides whether somebody is Pro and what their phone is sent.
// A student without Pro is told that an explanation exists — that is what the
// lock on the quiz screen shows — and is never sent its words.

import { supabaseAdmin } from '@/lib/supabase/admin';

/** Whether this account is Pro right now. A database without pro.sql: nobody is. */
export async function isPro(userId) {
  if (!userId) return false;
  try {
    const { data, error } = await supabaseAdmin().from('pro').select('until')
      .eq('user_id', userId).maybeSingle();
    return !error && !!data && new Date(data.until) > new Date();
  } catch {
    return false;
  }
}

/**
 * Adds to each question either `explain` ({ idea, lines, keep }) for a Pro
 * reader, or `locked: true` and `preview` (its first two lines) for anybody
 * else, where an explanation exists.
 * One whose key is being checked (`held`) is left alone: no explanation, no
 * lock, exactly as before.
 */
export async function withExplanations(questions, pro) {
  const ids = questions.map((q) => q.dbId).filter(Boolean);
  if (!ids.length) return questions;
  const found = new Map();
  try {
    const db = supabaseAdmin();
    for (let i = 0; i < ids.length; i += 150) {
      const { data, error } = await db.from('explanations')
        .select(pro ? 'question, idea, lines, keep' : 'question, lines')
        .in('question', ids.slice(i, i + 150)).is('held', null);
      // A database without pro.sql answers with an error: no explanations, as today.
      if (error) return questions;
      for (const r of data) found.set(r.question, r);
    }
  } catch {
    return questions;
  }
  return questions.map((q) => {
    const r = found.get(q.dbId);
    if (!r) return q;
    // Without Pro: the first two lines as a taste, the rest never leaves
    // the server — what is blurred on the phone is placeholder, not text.
    return pro
      ? { ...q, explain: { idea: r.idea, lines: r.lines, keep: r.keep || null } }
      : { ...q, locked: true, preview: (r.lines || []).slice(0, 2) };
  });
}

// ---- Paying (supabase/pro.sql, pro_requests) ----------------------------
// Owner, 2026-12-03: 200 MRU a month, sent to 33063008 by Bankily, Masrvi or
// Sedad; the student uploads the receipt; staff open Pro for a month.

export const PRICE_MRU = 200;
// One month, three, or five (owner, 2026-12-27): only the length and the price
// change, never what Pro gives. The amounts are Claude's proposal.
export const PLANS = [
  { months: 1, price: PRICE_MRU },
  { months: 3, price: 450 },
  { months: 5, price: 600 },
];
export const planOf = (months) => PLANS.find((p) => p.months === Number(months)) || null;
export const PAY_NUMBER = '33063008';
export const METHODS = ['bankily', 'masrvi', 'sedad'];
export const RECEIPTS = 'receipts';
const RECEIPT_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'application/pdf': 'pdf' };
export const RECEIPT_MAX = 8 * 1024 * 1024;

/** Where a student stands: Pro until when, a request waiting, the last refusal. */
export async function proStatus(userId) {
  const out = { until: null, active: false, pending: null, refused: null };
  if (!userId) return out;
  try {
    const db = supabaseAdmin();
    const [{ data: pro }, { data: reqs }] = await Promise.all([
      db.from('pro').select('until').eq('user_id', userId).maybeSingle(),
      db.from('pro_requests').select('id, status, reason, method, created_at, decided_at')
        .eq('user_id', userId).order('created_at', { ascending: false }).limit(3),
    ]);
    if (pro?.until) { out.until = pro.until; out.active = new Date(pro.until) > new Date(); }
    out.pending = (reqs || []).find((r) => r.status === 'pending') || null;
    const last = (reqs || [])[0];
    if (last?.status === 'refused') out.refused = { reason: last.reason || null, at: last.decided_at };
  } catch { /* pro.sql not pasted: nobody is Pro, nothing is waiting */ }
  return out;
}

/** A receipt, into the private bucket. Returns its path. */
export async function putReceipt(file, userId) {
  const ext = RECEIPT_TYPES[file.type];
  if (!ext) throw new Error('صورة أو PDF فقط');
  if (file.size > RECEIPT_MAX) throw new Error('الملف أكبر من 8 ميغابايت');
  const db = supabaseAdmin();
  const { data: bucket } = await db.storage.getBucket(RECEIPTS);
  if (!bucket) await db.storage.createBucket(RECEIPTS, { public: false, fileSizeLimit: RECEIPT_MAX });
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from(RECEIPTS).upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}

/** A receipt shown to staff, by a link that lasts ten minutes. */
export async function receiptLink(path) {
  const { data } = await supabaseAdmin().storage.from(RECEIPTS).createSignedUrl(path, 600);
  return data?.signedUrl || null;
}

/** One more month of Pro, from today or from the end of the month already paid. */
export async function grantMonth(userId, staffId, note, months = 1) {
  const db = supabaseAdmin();
  const { data: had } = await db.from('pro').select('until').eq('user_id', userId).maybeSingle();
  const from = had?.until && new Date(had.until) > new Date() ? new Date(had.until) : new Date();
  const until = new Date(from);
  until.setMonth(until.getMonth() + months);
  // Look first, then write: no ON CONFLICT against this schema.
  const row = { until: until.toISOString(), note, granted_by: staffId, updated_at: new Date().toISOString() };
  const { error } = had
    ? await db.from('pro').update(row).eq('user_id', userId)
    : await db.from('pro').insert({ user_id: userId, ...row });
  if (error) throw new Error(error.message);
  return until;
}
