import { notFound, redirect } from 'next/navigation';
import Exam from '@/components/Exam';
import { moduleOf } from '@/lib/catalogue';
import { currentProfile } from '@/lib/supabase/server';
import { isPro, withExplanations } from '@/lib/pro';
import { makeExam, poolSize, EXAM_SIZES, EXAM_MINUTES } from '@/lib/exam';

// امتحان تجريبي (lib/exam.js): past exam questions put together as one paper,
// 45, 60 or 75 of them, 1h30. Without `?n=` this is the door — the length to
// choose and the rules of the room; with it, the paper itself. The phone keeps
// a paper it has started (components/Exam.js), so a reload resumes it rather
// than dealing a new one.
export const dynamic = 'force-dynamic';

export default async function ExamPage({ params, searchParams }) {
  const me = await currentProfile();
  if (!me) redirect('/login');
  const { module: id } = await params;
  const q = (await searchParams) || {};
  const m = await moduleOf(id);
  if (!m) notFound();

  const pro = await isPro(me.id);
  const pool = await poolSize(id);
  const n = Number(q.n);
  const asked = EXAM_SIZES.includes(n) ? n : null;

  // Only a Pro reader is dealt a paper; the door says what it would be.
  let paper = null;
  if (pro && asked && pool) {
    const made = await makeExam(id, asked);
    paper = { ...made, questions: await withExplanations(made.questions, true) };
  }

  return (
    <Exam
      moduleId={id}
      moduleName={m.name}
      pool={pool}
      sizes={EXAM_SIZES}
      minutes={EXAM_MINUTES}
      pro={pro}
      paper={paper}
      asked={asked}
    />
  );
}
