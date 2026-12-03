'use client';

// برنامج المراجعة (design/v2-planner.html): the questions once, where the
// student is in each lecture, then their program day by day up to the
// exams. The plan is laid out here, on the phone (lib/plan-core.js); the
// server keeps only what was said and done, one call per change.

import BackButton from '@/components/BackButton';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { daysWord } from '@/lib/i18n';
import {
  QUESTIONS, PERIODS, WEEK, LEVELS, STATES, EXAM_DATE,
  layOut, dayKey, daysLeft, hhmm, hrefOf,
} from '@/lib/plan-core';

const COLOURS = ['#2A5B3E', '#C9762F', '#4E9A6B', '#2F5BD0', '#7A2B8C', '#B8521A', '#1C7457', '#8A6A14', '#2E5A7A'];
const KIND = { learn: 'ادرس المحاضرة', qcm: 'أسئلة المحاضرة', review: 'جولة ثانية من الأسئلة', exam: 'امتحان تجريبي', custom: 'مراجعة' };
const LENGTHS = [25, 45, 60, 90];

const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const dateOf = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };

export default function Planner({ subjects, saved }) {
  const t = useT();
  const router = useRouter();
  const [answers, setAnswers] = useState(saved?.answers || {});
  const [done, setDone] = useState(saved?.done || []);
  const [edits, setEdits] = useState(saved?.edits || {});
  // The latest of each, for two taps faster than a render.
  const doneRef = useRef(done); doneRef.current = done;
  const editsRef = useRef(edits); editsRef.current = edits;
  const ready = !!(saved?.answers && saved.answers.ready);
  // intro → ask (one question a screen) → plan
  const [view, setView] = useState(ready ? 'plan' : 'intro');
  const [step, setStep] = useState(0);
  const [subject, setSubject] = useState(null);   // chapters of one subject
  const [openFid, setOpenFid] = useState(null);
  const [day, setDay] = useState(dayKey(new Date()));
  const [sheet, setSheet] = useState(null);       // a session being edited, or { add: true }
  const [error, setError] = useState(null);

  const colour = useMemo(() => new Map(subjects.map((s, i) => [s.id, COLOURS[i % COLOURS.length]])), [subjects]);
  const plan = useMemo(() => (view === 'plan' ? layOut(subjects, { answers, done, edits }) : null), [view, subjects, answers, done, edits]);

  // الرئيسية shows the next sessions (app/feed/Today.js) from this copy, so
  // that screen asks the server for nothing more.
  useEffect(() => {
    if (!plan) return;
    const today = dayKey(new Date());
    const out = Object.keys(plan.days).filter((d) => d >= today).sort().slice(0, 7)
      .flatMap((d) => plan.days[d].filter((s) => !s.done && s.at != null).map((s) => ({
        day: d, start: hhmm(s.at), end: hhmm(s.at + s.len), title: s.title || s.subjectName, sub: s.subjectName, href: hrefOf(s),
      })));
    try { localStorage.setItem('mp-plan-days', JSON.stringify(out)); } catch { /* private window */ }
  }, [plan]);

  const save = async (patch) => {
    setError(null);
    const res = await fetch('/api/plan', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch),
    }).catch(() => null);
    if (!res?.ok) setError(t('لم يُحفظ التغيير، تحقّق من الاتصال'));
  };

  // Built from the latest answers, not this render's: two quick taps must
  // both count (the grid lost all but the last one).
  const set = (id, value) => setAnswers((a) => ({ ...a, [id]: typeof value === 'function' ? value(a[id]) : value }));

  if (!subjects.length) {
    return (
      <Shell t={t} title={t('برنامج المراجعة')}>
        <div className="empty"><div className="empty-t">{t('لا مواد لسنتك في السداسي الأول بعد')}</div></div>
      </Shell>
    );
  }

  /* ================= the start ================= */
  if (view === 'intro') {
    return (
      <div className="pn-intro">
        <Link href="/feed" className="pn-x" aria-label={t('رجوع')}><Icon name="x" size={18} /></Link>
        <div className="pn-art" dir="ltr">
          {subjects.slice(0, 3).map((s, i) => (
            <div key={s.id} className={`pn-card c${i}`}>
              <b>{s.name} · {['17:00', '19:30', '21:00'][i]}</b>
              <span>{s.lectures[0]?.title}</span>
            </div>
          ))}
        </div>
        <div className="pn-txt">
          <h2>{t('برنامجك الشخصي')}</h2>
          <p>{t('يصنعه لك الذكاء الاصطناعي حسب وقتك ومستواك، لتدرس كل شيء قبل الامتحان.')}</p>
          <span className="pn-count">{t('{left} على الامتحانات', { left: daysWord(t, daysLeft()) })}</span>
        </div>
        <button className="pn-cta light" onClick={() => setView('ask')}>{t('ابدأ')}</button>
      </div>
    );
  }

  /* ================= the questions ================= */
  if (view === 'ask') {
    const q = QUESTIONS[step];
    const last = step === QUESTIONS.length - 1;
    const answered = q.grid ? Object.values(answers.free || {}).some(Boolean)
      : q.multi ? (answers[q.id] || []).length > 0
      : q.levels || q.subjects || q.chapters ? true
      : !!answers[q.id];
    const back = () => {
      if (subject) { setSubject(null); setOpenFid(null); return; }
      if (step === 0) setView(ready ? 'plan' : 'intro'); else setStep(step - 1);
    };
    const next = async () => {
      if (subject) { setSubject(null); setOpenFid(null); return; }
      if (!last) { setStep(step + 1); return; }
      const final = { ...answers, ready: true };
      setAnswers(final);
      setDay(dayKey(new Date()));
      setView('plan');
      await save({ answers: final });
    };

    // One subject's lectures, each with where the student is.
    if (q.chapters && subject) {
      const s = subjects.find((x) => x.id === subject);
      const states = answers.chapters || {};
      return (
        <div className="pn-q">
          <div className="pn-qtop">
            <button className="pn-ib" onClick={back} aria-label={t('رجوع')}><Icon name="chevR" size={18} /></button>
            <b className="pn-subj" dir="ltr">{s.name}</b>
          </div>
          <div className="pn-body">
            <div className="pn-chap">
              {s.lectures.map((l) => {
                const st = states[l.fid] || 'none';
                const open = openFid === l.fid;
                return (
                  <div key={l.fid} className={`pn-ch${open ? ' open' : ''}`}>
                    <button className="pn-ch-row" onClick={() => setOpenFid(open ? null : l.fid)}>
                      <b dir="ltr">{l.n}. {l.title}</b>
                      {!open && <span className={`pn-pill st-${st}`}>{t(STATES.find(([k]) => k === st)[1])}</span>}
                    </button>
                    {open && (
                      <div className="pn-opts">
                        {STATES.map(([k, label]) => (
                          <button key={k} className={st === k ? 'on' : ''}
                            onClick={() => { set('chapters', (c) => ({ ...(c || {}), [l.fid]: k })); setOpenFid(null); }}>{t(label)}</button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <button className="pn-cta" onClick={next}>{t('تم')}</button>
        </div>
      );
    }

    return (
      <div className="pn-q">
        <div className="pn-qtop">
          <button className="pn-ib" onClick={back} aria-label={t('رجوع')}><Icon name="chevR" size={18} /></button>
          <div className="pn-prog"><i style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} /></div>
        </div>
        <h2 className="pn-h">{t(q.q)}</h2>
        <div className="pn-body">
          {q.options && !q.multi && (
            <div className="pn-list">
              {q.options.map(([k, label]) => (
                <button key={k} className={answers[q.id] === k ? 'on' : ''} onClick={() => set(q.id, k)}>{t(label)}</button>
              ))}
            </div>
          )}
          {q.multi && (
            <div className="pn-tiles">
              {q.options.map(([k, label, icon]) => {
                const on = (answers[q.id] || []).includes(k);
                return (
                  <button key={k} className={on ? 'on' : ''} aria-pressed={on}
                    onClick={() => set(q.id, (v) => ((v || []).includes(k) ? v.filter((x) => x !== k) : [...(v || []), k]))}>
                    <span className="ic"><Icon name={icon} size={20} /></span><b>{t(label)}</b>
                  </button>
                );
              })}
            </div>
          )}
          {q.grid && (
            <div className="pn-grid">
              <span />
              {PERIODS.map(([p, label]) => <span key={p} className="h">{t(label)}</span>)}
              {WEEK.map(([d, name]) => (
                <Row key={d} d={d} name={t(name)} free={answers.free || {}} onFlip={(k) => set('free', (f) => ({ ...(f || {}), [k]: !(f || {})[k] }))} />
              ))}
            </div>
          )}
          {q.levels && (
            <div className="pn-rate">
              {subjects.map((s) => (
                <div key={s.id} className="pn-r">
                  <b dir="ltr">{s.name}</b>
                  <div className="pn-seg">
                    {LEVELS.map(([k, label]) => (
                      <button key={k} className={(answers.level || {})[s.id] === k ? 'on' : ''}
                        onClick={() => set('level', (lv) => ({ ...(lv || {}), [s.id]: k }))}>{t(label)}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {q.subjects && (
            <div className="pn-list">
              {subjects.map((s) => {
                const on = (answers.hard || []).includes(s.id);
                return (
                  <button key={s.id} className={on ? 'on' : ''} aria-pressed={on} dir="ltr"
                    onClick={() => set('hard', (h) => ((h || []).includes(s.id) ? h.filter((x) => x !== s.id) : [...(h || []), s.id]))}>{s.name}</button>
                );
              })}
            </div>
          )}
          {q.chapters && (
            <div className="pn-subjs">
              {subjects.map((s) => (
                <button key={s.id} className="pn-srow" onClick={() => setSubject(s.id)}>
                  <b dir="ltr">{s.name}</b>
                  <span className="pn-bits">
                    {s.lectures.map((l) => <i key={l.fid} className={`st-${(answers.chapters || {})[l.fid] || 'none'}`} />)}
                  </span>
                  <Icon name="chev" size={16} />
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="pn-cta" disabled={!answered} onClick={next}>{last ? t('جهّز برنامجي') : t('التالي')}</button>
      </div>
    );
  }

  /* ================= the program ================= */
  const today = dayKey(new Date());
  const lastDay = addDays(EXAM_DATE, -1);
  const strip = [];
  for (let k = addDays(day, -3) < today ? today : addDays(day, -3), i = 0; i < 7 && k <= lastDay; k = addDays(k, 1), i++) strip.push(k);
  const list = plan.days[day] || [];
  const nextOne = day === today ? list.find((s) => !s.done) : null;

  const tick = async (s) => {
    const now = doneRef.current;
    const next = now.some((x) => x.u === s.id) ? now.filter((x) => x.u !== s.id)
      : [...now, { u: s.id, d: day <= today ? day : today, at: s.at, len: s.len }];
    doneRef.current = next;
    setDone(next);
    await save({ done: next });
  };
  const edit = async (id, value) => {
    const next = { ...editsRef.current };
    if (value === null) delete next[id]; else next[id] = value;
    editsRef.current = next;
    setEdits(next); setSheet(null);
    await save({ edits: next });
  };

  return (
    <>
      <header className="pn-head">
        <div className="pn-head-row">
          <BackButton fallback="/feed" className="pn-ib dark" />
          <h1 className="grow">{t('برنامجك')}</h1>
          <button className="pn-ib dark" onClick={() => { setStep(0); setView('ask'); }} aria-label={t('عدّل إجاباتك')}><Icon name="settings" size={18} /></button>
        </div>
        <div className="pn-left">{t('{left} على الامتحانات', { left: daysWord(t, daysLeft()) })}</div>
      </header>

      <div className="scroll pn-plan">
        <div className="pn-days">
          {strip.map((k) => {
            const d = dateOf(k);
            const n = (plan.days[k] || []).length;
            return (
              <button key={k} className={`${k === day ? 'on' : ''}${n ? '' : ' empty'}`} onClick={() => setDay(k)}>
                <b>{d.getDate()}</b>{t(WEEK.find(([w]) => w === d.getDay())[1])}
              </button>
            );
          })}
        </div>
        <div className="pn-nav">
          <button disabled={day <= today} onClick={() => setDay(addDays(day, -7) < today ? today : addDays(day, -7))}>{t('الأسبوع السابق')}</button>
          <button disabled={day >= lastDay} onClick={() => setDay(addDays(day, 7) > lastDay ? lastDay : addDays(day, 7))}>{t('الأسبوع التالي')}</button>
        </div>

        {error && <div className="pro-err">{error}</div>}

        <div className="pn-sess">
          {list.length === 0 && <div className="pn-free">{day < today ? t('لا شيء في هذا اليوم') : t('يوم راحة')}</div>}
          {list.map((s) => {
            const isNext = nextOne && s.id === nextOne.id;
            const href = hrefOf(s);
            return (
              <div key={s.id} className={`pn-s${s.done ? ' done' : ''}${isNext ? ' next' : ''}`}>
                <button className="pn-t" onClick={() => !s.done && setSheet(s)} aria-label={t('تعديل المراجعة')}>
                  {s.at != null ? <b dir="ltr">{hhmm(s.at)}</b> : <b>—</b>}
                  {s.len ? <small>{t('{n} د', { n: s.len })}</small> : null}
                </button>
                <div className="pn-what">
                  <span className="pn-tag" style={{ background: colour.get(s.subject) || '#2A5B3E' }} dir="ltr">{s.subjectName}</span>
                  <b dir="ltr">{s.kind === 'exam' ? 'Examen blanc' : `${s.n ? `${s.n}. ` : ''}${s.title}`}</b>
                  <small>{t(KIND[s.kind] || KIND.custom)}{s.of > 1 ? ` · ${s.part}/${s.of}` : ''}</small>
                </div>
                <div className="pn-act">
                  {isNext && href && <Link href={href} className="pn-go">{t('ابدأ')}</Link>}
                  <button className={`pn-ok${s.done ? ' on' : ''}`} onClick={() => tick(s)}
                    aria-pressed={!!s.done} aria-label={s.done ? t('لم أنهها') : t('أنهيتها')}><Icon name="check" size={16} /></button>
                </div>
              </div>
            );
          })}
          {day >= today && <button className="pn-add" onClick={() => setSheet({ add: true })}>+ {t('أضف مراجعة')}</button>}
        </div>

        {plan.left.length > 0 && (
          <div className="notice">
            <Icon name="alert" size={19} />
            <div>
              <div className="notice-t">{t('{n} مراجعة لا تتسع في وقتك قبل الامتحان', { n: plan.left.length })}</div>
              <div className="notice-b">{t('أضف ساعات أو أيامًا في إجاباتك.')}</div>
            </div>
          </div>
        )}
      </div>

      {sheet && <Sheet t={t} s={sheet} day={day} today={today} lastDay={lastDay} subjects={subjects}
        onClose={() => setSheet(null)} onSave={edit} />}
    </>
  );
}

function Row({ d, name, free, onFlip }) {
  return (
    <>
      <span className="d">{name}</span>
      {PERIODS.map(([p]) => {
        const k = `${d}:${p}`;
        return <button key={k} className={`c${free[k] ? ' on' : ''}`} aria-pressed={!!free[k]} aria-label={`${name} ${p}`} onClick={() => onFlip(k)} />;
      })}
    </>
  );
}

function Shell({ t, title, children }) {
  return (
    <>
      <header className="head"><div className="head-row">
        <BackButton fallback="/feed" size={19} />
        <div className="grow"><div className="head-t">{title}</div></div>
      </div></header>
      <div className="scroll">{children}</div>
    </>
  );
}

/** Editing one session — its day, its hour, its length — or adding one. */
function Sheet({ t, s, day, today, lastDay, subjects, onClose, onSave }) {
  const [d, setD] = useState(s.add ? day : day);
  const [at, setAt] = useState(hhmm(s.at ?? 18 * 60));
  const [len, setLen] = useState(s.len || 45);
  const [subject, setSubject] = useState(s.add ? subjects[0].id : s.subject);
  const [fid, setFid] = useState(s.add ? subjects[0].lectures[0]?.fid : s.fid);
  const days = [];
  for (let k = today; k <= lastDay; k = addDays(k, 1)) days.push(k);
  const minutes = () => { const [h, m] = at.split(':').map(Number); return h * 60 + (m || 0); };
  const subj = subjects.find((x) => x.id === subject);

  const submit = () => {
    if (s.add) {
      const l = subj.lectures.find((x) => x.fid === fid) || subj.lectures[0];
      const id = `+${Date.now().toString(36)}`;
      onSave(id, { custom: true, kind: 'custom', subject, subjectName: subj.name, fid: l.fid, n: l.n, title: l.title, d, at: minutes(), len: Number(len) });
    } else {
      onSave(s.id, { ...(s.kind === 'custom' ? { custom: true, kind: 'custom', subject: s.subject, subjectName: s.subjectName, fid: s.fid, n: s.n, title: s.title } : {}), d, at: minutes(), len: Number(len) });
    }
  };

  return (
    <div className="pn-dim" onClick={onClose}>
      <div className="pn-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h4>{s.add ? t('أضف مراجعة') : t('تعديل المراجعة')}</h4>
        <div className="pn-fields">
          {s.add ? (
            <>
              <label><b>{t('المادة')}</b>
                <select dir="ltr" value={subject} onChange={(e) => { setSubject(e.target.value); setFid(subjects.find((x) => x.id === e.target.value).lectures[0]?.fid); }}>
                  {subjects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </label>
              <label><b>{t('المحاضرة')}</b>
                <select dir="ltr" value={fid} onChange={(e) => setFid(e.target.value)}>
                  {subj.lectures.map((l) => <option key={l.fid} value={l.fid}>{l.n}. {l.title}</option>)}
                </select>
              </label>
            </>
          ) : (
            <div className="pn-field-ro"><b>{t('المادة')}</b><span dir="ltr">{s.subjectName}</span></div>
          )}
          <label><b>{t('اليوم')}</b>
            <select value={d} onChange={(e) => setD(e.target.value)}>
              {days.map((k) => {
                const x = dateOf(k);
                return <option key={k} value={k}>{t(WEEK.find(([w]) => w === x.getDay())[1])} {x.getDate()}/{x.getMonth() + 1}</option>;
              })}
            </select>
          </label>
          <label><b>{t('الساعة')}</b><input type="time" dir="ltr" value={at} onChange={(e) => setAt(e.target.value)} /></label>
          <label><b>{t('المدة')}</b>
            <select value={len} onChange={(e) => setLen(e.target.value)}>
              {LENGTHS.map((n) => <option key={n} value={n}>{t('{n} دقيقة', { n })}</option>)}
            </select>
          </label>
        </div>
        <div className="pn-btns">
          <button className="pn-save" onClick={submit}>{t('حفظ')}</button>
          {!s.add && <button className="pn-del" onClick={() => onSave(s.id, s.kind === 'custom' ? null : { off: true })}>{t('حذف')}</button>}
        </div>
      </div>
    </div>
  );
}
