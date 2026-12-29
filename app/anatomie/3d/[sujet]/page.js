import { notFound, redirect } from 'next/navigation';
import { currentProfile } from '@/lib/supabase/server';
import { isPro } from '@/lib/pro';
import { SUBJECTS_3D, proGives, subjects3D } from '@/lib/anatomy/subjects3d';
import Anatomy3D from './Anatomy3D';

// One subject of the 3D anatomy: free to turn and dissect, its training free
// for a few questions a day and whole with MyPromo Pro.
export const dynamic = 'force-dynamic';

export default async function Subject3DPage({ params, searchParams }) {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const { sujet } = await params;
  const subject = Object.hasOwn(SUBJECTS_3D, sujet) ? SUBJECTS_3D[sujet] : null;
  if (!subject) notFound();
  // `?ch=` is the chapter a lecture opens at (lib/anatomy/chapters3d.js).
  const { ch } = (await searchParams) || {};
  const pro = ['owner', 'admin', 'editor'].includes(me.role) || await isPro(me.id);
  // The year's other subject is one tap away, at the top of this one.
  const mine = subjects3D(me.promo);
  const all = mine.length > 1 && mine.includes(subject) ? mine.map((s) => ({ id: s.id, title: s.title })) : [];
  return <Anatomy3D key={subject.id} first={subject} all={all} chapter={typeof ch === 'string' ? ch : null} me={me.id} pro={pro} gives={proGives(me.promo)} />;
}
