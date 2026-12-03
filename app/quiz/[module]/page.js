import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import BackButton from '@/components/BackButton';
import Icon from '@/components/Icon';
import { SubjectTile } from '@/components/SubjectBanner';
import { sectionsFor } from '@/lib/data-core';
import { moduleOf } from '@/lib/catalogue';
import QuizPicker from '@/components/QuizPicker';
// Read through the bridge, not the file: every question the panel extracts
// lives in Postgres, and this screen used to show only what a script had
// written into lib/questions/*.json months ago.
import { unansweredCount } from '@/lib/questions';
import { banksOf } from '@/lib/quiz-bank';
import { looksLikeExam } from '@/lib/exam';
import { groupByLecture } from '@/lib/quiz-lectures';
import { getT } from '@/lib/lang';

// Not prerendered: which banks exist changes whenever a paper is extracted.
export const dynamic = 'force-dynamic';

export default async function QuizModule({ params }) {
  const t = await getT();
  const { module: id } = await params;
  // Read the subject from the catalogue, not from the copy bundled with the
  // app. `moduleById` only knew the subjects that shipped, so a subject
  // catalogued in the panel answered 404 here — the index could list it and
  // tapping it went nowhere.
  const m = await moduleOf(id);
  if (!m) notFound();

  const banks = await banksOf(id);
  const total = banks.reduce((n, b) => n + b.questions.length, 0);
  // The same questions by what they are about. Built from the subject already
  // read above rather than from a second trip, and null until at least one
  // question has been given a lecture.
  const lectures = groupByLecture(m.chapters, banks.flatMap((b) => b.questions));
  const waiting = unansweredCount(id);
  const sources = sectionsFor(m, 'quiz');
  const sourceCount = sources.reduce((n, s) => n + s.items.length, 0);

  return (
    <>
      <header className="head" style={{ paddingBottom: 14 }}>
        <div className="head-row">
          <BackButton fallback="/quiz" />
          <div className="grow">
            <div className="head-t" style={{ fontSize: 17 }}>QCM</div>
            <div className="head-s">{t('{name} · {total} سؤال · {sourceCount} ملف', { name: m.name, total, sourceCount })}</div>
          </div>
          <SubjectTile name={m.name} size={38} radius={11} />
        </div>
      </header>

      <div className="scroll">
        {/* امتحان تجريبي: past exam papers put together as one (lib/exam.js). */}
        {banks.some((b) => looksLikeExam(b.title)) && (
          <Link href={`/examen/${id}`} className="card quizcard ex-entry">
            <div className="quizcard-ic"><Icon name="clock" size={19} /></div>
            <div className="grow">
              <div className="nm" style={{ fontSize: 14 }}>{t('امتحان تجريبي')}</div>
              <div className="mt">{t('45 أو 60 أو 75 سؤالًا من امتحانات سابقة · ساعة ونصف')}</div>
            </div>
            <span className="ex-pro">PRO</span>
          </Link>
        )}
        {total > 0 && (
          <QuizPicker
            banks={banks} lectures={lectures} moduleId={id} moduleName={m.name} />
        )}

        {total === 0 && (
          <div className="empty">
            <div className={`tile tint-${m.tint}`}><Icon name="quiz" size={24} /></div>
            <div className="empty-t">{t('لا أسئلة مستخرجة بعد')}</div>
          </div>
        )}

        {waiting > 0 && (
          <div className="quiz-note">{t(
              '{waiting} سؤالًا في هذه المادة بلا تصحيح في الورقة الأصلية — لن تُعرض حتى يُضاف جوابها.',
              {
                waiting
              }
            )}</div>
        )}

        {sources.map((s) => (
          <section key={s.id} id={s.id} className="chapter">
            <div className="chapter-head">
              <span className={`chapter-ic tint-${m.tint}`}><Icon name="file" size={16} /></span>
              <div className="grow">
                <div className="chapter-t">{s.title}</div>
                <div className="chapter-s">{t('{length} ملف', { length: s.items.length })}</div>
              </div>
            </div>
            {s.items.map((it) => (
              <div key={it.fid}>
                <Link className="lec" href={`/file/${it.fid}`}>
                  <span className="grow">
                    <span className="lec-nm" style={{ display: 'block' }}>{t(it.title)}</span>
                    <span className="lec-mt">
                      <span className="ext">{it.ext || 'PDF'}</span>
                      <span className="dot" /><span dir="ltr">{it.mb} MB</span>
                    </span>
                  </span>
                  <span className="chev"><Icon name="chev" size={17} /></span>
                </Link>
                {it.correction && (
                  <Link className="alt corr" href={`/file/${it.correction}`}>
                    <span className="grow"><span className="alt-nm">Correction</span></span>
                    <span className="chev"><Icon name="chev" size={15} /></span>
                  </Link>
                )}
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
