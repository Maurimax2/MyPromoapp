'use client';

// Setting a duel up: who, and on what.
//
// Nothing is answered here any more. You choose the person and the subject
// and send an invitation; the questions are drawn on the server and nobody
// sees one until the other person has accepted. Answering ten questions
// before knowing whether anybody will sit them with you is not a challenge,
// it is homework.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { normalise, looksRight } from '@/lib/matricule';
import { normaliseUsername, usernameLooksRight } from '@/lib/identity';
import { COUNTS, SECONDS, saysTime } from '@/lib/duel';
import { useT } from '@/components/Lang';

export default function NewDuel({ subjects, to, subject }) {
  const t = useT();
  const router = useRouter();
  const [matricule, setMatricule] = useState(to || '');
  // Arriving from a finished quiz, the subject is already chosen: «تحدَّ زميلًا
  // بهذه الأسئلة» should not make you find it again.
  const [module, setModule] = useState(subjects.some((s) => s.id === subject) ? subject : '');
  const [about, setAbout] = useState(null);      // the subject's lectures
  const [lecture, setLecture] = useState('all');
  const [count, setCount] = useState(10);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // A university number or a username: first-years have no number yet.
  const number = normalise(matricule);
  const handle = normaliseUsername(matricule);
  const target = looksRight(number) ? number : usernameLooksRight(handle) ? handle : null;
  const ready = !!target && module && about;

  // How many it will actually be. A subject with four usable questions draws
  // four, and a button promising ten over it is a button that lies about the
  // one number both of you are agreeing to.
  const here = lecture === 'all'
    ? about?.total
    : about?.lectures.find((l) => l.id === lecture)?.count;
  const willBe = Math.min(count, here || 0);

  useEffect(() => {
    if (!module) { setAbout(null); return undefined; }
    let alive = true;
    setBusy(true); setError(''); setLecture('all');
    fetch(`/api/duel/setup?module=${encodeURIComponent(module)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setBusy(false);
        if (d.error) { setError(d.error); return; }
        setAbout(d);
      })
      .catch(() => { if (alive) { setBusy(false); setError(t('لا اتصال')); } });
    return () => { alive = false; };
  }, [module]);

  const send = async () => {
    if (busy) return;
    setBusy(true); setError('');
    const chosen = about.lectures.find((l) => l.id === lecture);
    try {
      const res = await fetch('/api/duel', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          matricule: target,
          module,
          lecture: chosen ? { id: Number(chosen.id), title: chosen.title } : null,
          count,
          seconds,
        }),
      });
      const d = await res.json().catch(() => ({}));
      setBusy(false);
      if (!res.ok) { setError(d.error || t('تعذّر الإرسال')); return; }
      router.replace(`/duel/${d.id}`);
    } catch {
      setBusy(false); setError(t('لا اتصال'));
    }
  };

  return (
    <>
      <section className="card duel-set">
        <div className="nm">{t('من تتحدّى؟')}</div>
        <input
          className="login-input"
          dir="ltr"
          placeholder={t('sidi.ahmed أو D12345')}
          autoCapitalize="none" autoCorrect="off" spellCheck={false}
          value={matricule}
          onChange={(e) => setMatricule(e.target.value)}
          aria-label={t('اسم المستخدم أو الرقم الجامعي')}
        />
      </section>

      <div className="eyebrow">{t('المادة')}</div>
      <div className="imp-kinds">
        {subjects.map((s) => (
          <button
            key={s.id}
            className={`imp-kind${module === s.id ? ' on' : ''}`}
            onClick={() => setModule(s.id)}
            dir="ltr"
          >
            {s.name}
          </button>
        ))}
      </div>
      {!subjects.length && (
        <p className="quiz-note">{t('لا مواد فيها أسئلة بعد.')}</p>
      )}

      {about && (
        <>
          <div className="eyebrow">{t('على أيّ محاضرة؟')}</div>
          <section className="chapter">
            <button
              className={`pick${lecture === 'all' ? ' on' : ''}`}
              onClick={() => setLecture('all')}
            >
              <span className={`pick-box${lecture === 'all' ? ' on' : ''}`}>
                {lecture === 'all' && <Icon name="check" size={13} />}
              </span>
              <span className="grow"><span className="lec-nm">{t('المادة كلها')}</span></span>
              <span className="num">{about.total}</span>
            </button>

            {about.lectures.map((l) => (
              <button
                key={l.id}
                className={`pick${lecture === l.id ? ' on' : ''}`}
                onClick={() => setLecture(l.id)}
              >
                <span className={`pick-box${lecture === l.id ? ' on' : ''}`}>
                  {lecture === l.id && <Icon name="check" size={13} />}
                </span>
                {l.n != null && <span className="num pick-n">{l.n}</span>}
                <span className="grow">
                  <span className="lec-nm" dir="auto">{l.title}</span>
                </span>
                <span className="num">{l.count}</span>
              </button>
            ))}

            {!about.lectures.length && (
              <p className="quiz-note" style={{ margin: 12 }}>{t('لم تُصنَّف أسئلة هذه المادة حسب المحاضرة بعد — التحدّي على المادة كلها.')}</p>
            )}
          </section>
        </>
      )}

      {/* Two dials, not ten. Both change the thing itself: how long it takes,
          and whether it is a test of knowing or of knowing quickly. */}
      <div className="eyebrow">{t('كم سؤالًا؟')}</div>
      <div className="imp-kinds">
        {COUNTS.map((n) => (
          <button
            key={n}
            className={`imp-kind${count === n ? ' on' : ''}`}
            onClick={() => setCount(n)}
            dir="ltr"
          >
            {n}
          </button>
        ))}
      </div>

      <div className="eyebrow">{t('وقت كل سؤال')}</div>
      <div className="imp-kinds">
        {SECONDS.map((s) => (
          <button
            key={s}
            className={`imp-kind${seconds === s ? ' on' : ''}`}
            onClick={() => setSeconds(s)}
            dir="auto"
          >
            {s ? t('{s} ثانية', { s }) : t('بلا وقت')}
          </button>
        ))}
      </div>

      {error && <div className="admin-err">{error}</div>}

      <button className="btn p" disabled={!ready || busy} onClick={send}>
        {busy ? '…' : t('أرسل الدعوة — {willBe} {v1}', { willBe, v1: willBe === 2 ? t('سؤالان') : t('أسئلة') })}
      </button>

      <p className="quiz-note">{t(
          'تصله دعوة — {saysTime}. حين يقبل، تجيبان على الأسئلة نفسها — كلٌّ في وقته — وتظهر النتيجتان معًا.',
          {
            saysTime: saysTime(seconds, t)
          }
        )}</p>
    </>
  );
}
