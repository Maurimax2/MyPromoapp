// البطاقات — flashcards, read from the database (supabase/cards.sql).
//
// A card belongs to a lecture by the lecture's Drive file id. Reading is
// narrow on purpose: a subject's tab asks only how many cards each lecture
// has; a deck asks for one lecture's cards; المراجعة asks for the few cards
// that are due, by id.

import { supabaseServer } from '@/lib/supabase/server';

const COLUMNS = 'id, fid, module, n, front, back, ref, source';

/** The published cards' ids of each of these lectures: { fid: [id, …] }. */
export async function deckIds(fids) {
  const out = {};
  if (!fids.length) return out;
  const sb = await supabaseServer();
  for (let i = 0; i < fids.length; i += 150) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('cards').select('id, fid')
        .in('fid', fids.slice(i, i + 150)).eq('status', 'published')
        .order('id').range(from, from + 999);
      // A database the table was never pasted into answers with an error:
      // that is a subject without cards, not a broken screen.
      if (error || !data?.length) break;
      for (const r of data) (out[r.fid] ??= []).push(r.id);
      if (data.length < 1000) break;
    }
  }
  return out;
}

/** One lecture's cards, in the order they were written. */
export async function cardsOf(fid) {
  const sb = await supabaseServer();
  const { data, error } = await sb.from('cards').select(COLUMNS)
    .eq('fid', fid).eq('status', 'published').order('n');
  return error ? [] : data || [];
}

/** Cards by id, for المراجعة. */
export async function cardsByIds(ids) {
  const clean = [...new Set(ids.map(Number).filter((x) => Number.isInteger(x) && x > 0))].slice(0, 200);
  if (!clean.length) return [];
  const sb = await supabaseServer();
  const { data, error } = await sb.from('cards').select(COLUMNS).in('id', clean).eq('status', 'published');
  return error ? [] : data || [];
}

/** A card in the shape the quiz speaks: a written question the student marks. */
export const asReviewQuestion = (c, lectureTitle = null) => ({
  id: `card:${c.id}`,
  dbId: null,
  n: String(c.n),
  q: c.front,
  kind: 'qroc',
  lecture: null,
  options: [],
  answer: [],
  model: c.back,
  why: c.ref || null,
  unanswered: false,
  by: c.source === 'claude' ? 'claude' : 'paper',
  topic: lectureTitle || '',
});
