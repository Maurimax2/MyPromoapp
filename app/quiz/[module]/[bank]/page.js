import { notFound } from 'next/navigation';
import BackButton from '@/components/BackButton';
import Quiz from '@/components/Quiz';
import { moduleOf } from '@/lib/catalogue';
import { bankOf, allOf } from '@/lib/quiz-bank';
import { getT } from '@/lib/lang';
import { currentProfile } from '@/lib/supabase/server';
import { isPro, withExplanations } from '@/lib/pro';
import { questionsWord } from '@/lib/i18n';

// Not prerendered any more: the banks live in the database now, and which
// ones exist changes every time somebody extracts a paper.
export const dynamic = 'force-dynamic';


export default async function BankPage({ params }) {
  const t = await getT();
  const { module: id, bank: slug } = await params;
  // The catalogue, not the bundled copy: a subject catalogued in the panel
  // answered 404 here even when its questions were sitting in the database.
  const m = await moduleOf(id);
  if (!m) notFound();

  const bank = slug === 'tout' ? null : await bankOf(id, slug);
  if (slug !== 'tout' && !bank) notFound();

  const read = bank ? bank.questions : await allOf(id);
  if (!read.length) notFound();

  // Explanations are Pro: a Pro reader is sent them, anybody else only learns
  // that one exists (lib/pro.js).
  const me = await currentProfile();
  const questions = await withExplanations(read, await isPro(me?.id));

  return (
    <>
      <header className="head" style={{ paddingBottom: 14 }}>
        <div className="head-row">
          <BackButton fallback={`/quiz/${id}`} />
          <div className="grow">
            <div className="head-t" style={{ fontSize: 17 }}>
              {bank ? bank.title : t('كل الأسئلة')}
            </div>
            <div className="head-s">{m.name} · {questionsWord(t, questions.length)}</div>
          </div>
        </div>
      </header>
      <div className="scroll">
        <Quiz
          questions={questions}
          moduleId={id}
          moduleName={m.name}
          source={bank ? bank.title : null}
          bestKey={`${id}:${slug}`}
        />
      </div>
    </>
  );
}
