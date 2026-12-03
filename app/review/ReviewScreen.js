'use client';

// المراجعة — only what you got wrong, and only when it is due.
//
// The questions arrive as a prop rather than as an import: they live in the
// database now, and only the server can read them. What the browser knows —
// which ones are due, and when — stays here, because that is what makes the
// screen work the moment a quiz ends rather than after a round trip.
//
// Different from اختبر نفسك on purpose: that one is a subject you choose,
// this one is a debt the app is collecting. It reads the schedule the browser
// keeps, so it works the moment you finish a quiz rather than after a round
// trip, and the server copy is what carries it to your next phone.

import BackButton from '@/components/BackButton';
import { useEffect, useState } from 'react';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import Quiz from '@/components/Quiz';
import { dueIds, trackedCount, dueCount } from '@/lib/review';
import { useT } from '@/components/Lang';

export default function ReviewScreen({ all }) {
  const t = useT();
  const [state, setState] = useState(null);   // null while the browser is read
  const [playing, setPlaying] = useState(false);

  // localStorage is not there during the server render, so nothing is decided
  // until the page is running in the browser.
  useEffect(() => {
    const due = dueIds();
    const ids = new Set(due);
    const questions = all.filter((q) => ids.has(q.id));
    setState({ due: questions, tracked: trackedCount(), count: dueCount() });
    // Flashcards you did not know (البطاقات) are in the same schedule as
    // `card:<id>`; their words are asked for only when some are due.
    const cards = due.filter((id) => id.startsWith('card:')).map((id) => id.slice(5));
    if (!cards.length) return undefined;
    let gone = false;
    fetch(`/api/cards?ids=${cards.join(',')}`).then((r) => r.json()).then(({ cards: got = [] }) => {
      if (!gone && got.length) setState((s) => ({ ...s, due: [...s.due, ...got] }));
    }).catch(() => {});
    return () => { gone = true; };
  }, [playing]);

  if (playing && state?.due.length) {
    return (
      <Quiz
        questions={state.due}
        moduleName={t('المراجعة')}
        source={t('ما أخطأت فيه')}
        onFinish={() => setPlaying(false)}
      />
    );
  }

  return (
    <>
      <header className="head">
        <div className="head-row">
          <BackButton fallback="/feed" size={19} />
          <div className="grow">
            <div className="head-t">{t('المراجعة')}</div>
            <div className="head-s">
              {state === null ? '…'
                : state.tracked ? t('{tracked} سؤالًا تتابعها', { tracked: state.tracked })
                : t('لا شيء تتابعه بعد')}
            </div>
          </div>
        </div>
      </header>

      <div className="scroll">
        {state === null ? (
          <div className="sk sk-card" />
        ) : state.due.length ? (
          <>
            <div className="rev-due">
              <div className="rev-due-n">{state.due.length}</div>
              <div className="rev-due-l">{t('سؤالًا حان وقته')}</div>
            </div>
            <button className="btn p" onClick={() => setPlaying(true)}>{t('ابدأ المراجعة')}</button>
            <p className="rev-hint">{t('السؤال الذي تخطئ فيه يعود بعد عشر دقائق، ثم يوم، ثم ثلاثة، ثم أسبوع.')}</p>
          </>
        ) : (
          <div className="empty">
            <div className="tile tint-olive"><Icon name="check" size={24} /></div>
            <div className="empty-t">
              {state.tracked ? t('لا شيء حان وقته') : t('لا شيء للمراجعة بعد')}
            </div>
            <Link href="/quiz" className="btn g" style={{ maxWidth: 240 }}>QCM</Link>
          </div>
        )}
      </div>
    </>
  );
}
