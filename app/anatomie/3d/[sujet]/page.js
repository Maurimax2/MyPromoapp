import { notFound, redirect } from 'next/navigation';
import { currentProfile } from '@/lib/supabase/server';
import { isPro } from '@/lib/pro';
import { SUBJECTS_3D, proGives } from '@/lib/anatomy/subjects3d';
import Anatomy3D from './Anatomy3D';

// One subject of the 3D anatomy: free to turn and dissect, its training free
// for a few questions a day and whole with MyPromo Pro.
export const dynamic = 'force-dynamic';

export default async function Subject3DPage({ params }) {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const { sujet } = await params;
  const subject = Object.hasOwn(SUBJECTS_3D, sujet) ? SUBJECTS_3D[sujet] : null;
  if (!subject) notFound();
  const pro = ['owner', 'admin', 'editor'].includes(me.role) || await isPro(me.id);
  return <Anatomy3D id={subject.id} title={subject.title} me={me.id} pro={pro} gives={proGives(me.promo)} />;
}
