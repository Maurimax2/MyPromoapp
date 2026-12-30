// The numbers behind النشاط, read again every few seconds by the open screen.
//   ?days=7     the week instead of today
//   ?person=id  one student's last seven days

import { NextResponse } from 'next/server';
import { currentProfile, isAdmin } from '@/lib/supabase/server';
import { activityStats, personActivity } from '@/lib/activity-stats';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const me = await currentProfile();
  if (!isAdmin(me)) return NextResponse.json({ error: 'للمشرفين فقط' }, { status: 403 });
  const q = new URL(request.url).searchParams;
  const person = q.get('person');
  if (person && !/^[\w-]{1,40}$/.test(person)) return NextResponse.json({ error: 'person' }, { status: 400 });
  const out = person ? await personActivity(person) : await activityStats(Date.now(), q.get('days') === '7' ? 7 : 1);
  return NextResponse.json(out, { headers: { 'cache-control': 'no-store' } });
}
