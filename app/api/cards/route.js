// The cards المراجعة owes, by id: GET /api/cards?ids=1,2,3
//
// Asked once when المراجعة opens and something is due, never on a timer.

import { NextResponse } from 'next/server';
import { currentProfile } from '@/lib/supabase/server';
import { cardsByIds, asReviewQuestion } from '@/lib/cards';

export const runtime = 'nodejs';

export async function GET(request) {
  const me = await currentProfile();
  if (!me) return NextResponse.json({ cards: [] }, { status: 401 });
  const ids = (new URL(request.url).searchParams.get('ids') || '').split(',');
  const cards = await cardsByIds(ids);
  return NextResponse.json({ cards: cards.map((c) => asReviewQuestion(c)) });
}
