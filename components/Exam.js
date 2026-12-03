'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/Link';
import Icon from './Icon';
import BackButton from './BackButton';
import { useT } from '@/components/Lang';

// امتحان تجريبي, as in the room (owner, 2026-12-03, design/v2-exam-2.html,
// layout B): the whole paper is one booklet the student reads in any order,
// one clock for all of it, and the answer sheet apart — a sheet of circles
// that pulls up from the bottom and is filled like a black marker. Only what
// is on the sheet counts. A long press on a question's number circles it in
// blue, the way students mark the ones to come back to.
//
// The paper is kept on the phone once it is dealt (localStorage), with the
// moment it started, so a reload or a closed app resumes the same paper on
// the same clock. The server marks the sheet (app/api/exam), never the phone.

const LETTER = (n) => String.fromCharCode(65 + n);
const KEY = (moduleId) => `mp-exam:${moduleId}`;
const sameSet = (a, b) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { /* private window */ } };

// The answer sheet: always there at the bottom, pulled up and pushed down by the
// finger — from its head, or from the paper itself once it is at its top — or by
// a tap on the head.
function Drawer({ open, onOpen, head, children }) {
  const t = useT();
  const box = useRef(null);
  const peek = useRef(null);
  const now = useRef(null);
  now.current = { open, onOpen };

  useEffect(() => {
    const el = box.current;
    let g = null;
    const start = (e) => {
      const p = e.touches[0];
      g = e.touches.length > 1 ? null : {
        x: p.clientX, y: p.clientY, paper: e.target.closest('.ex-sheet'), moving: false,
        low: el.offsetHeight - peek.current.offsetHeight,
      };
    };
    const move = (e) => {
      if (!g) return;
      const p = e.touches[0], dy = p.clientY - g.y, dx = p.clientX - g.x;
      if (!g.moving) {
        if (Math.hypot(dx, dy) < 8) return;
        // Sideways, or the paper being scrolled: not ours.
        if (Math.abs(dx) > Math.abs(dy) || (g.paper && (dy < 0 || g.paper.scrollTop > 0))) { g = null; return; }
        g = { ...g, moving: true, y: p.clientY, from: now.current.open ? 0 : g.low, last: p.clientY, time: e.timeStamp, speed: 0 };
        el.classList.add('drag');
      }
      e.preventDefault();
      const ms = e.timeStamp - g.time;
      if (ms > 0) { g.speed = (p.clientY - g.last) / ms; g.last = p.clientY; g.time = e.timeStamp; }
      g.at = Math.min(g.low, Math.max(0, g.from + p.clientY - g.y));
      el.style.transform = `translateY(${g.at}px)`;
    };
    const end = () => {
      if (g?.moving) {
        el.classList.remove('drag');
        el.style.transform = '';
        const went = (g.at ?? g.from) - g.from;
        // A flick decides; otherwise a quarter of the way is enough.
        const next = Math.abs(g.speed) > 0.35 ? g.speed < 0 : Math.abs(went) > g.low / 4 ? went < 0 : now.current.open;
        now.current.onOpen(next);
      }
      g = null;
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end);
    };
  }, []);

  return (
    <div className={`ex-drawer${open ? ' open' : ''}`} ref={box}>
      <i className="ex-peek" ref={peek} aria-hidden="true" />
      <button className="ex-dhead" onClick={() => onOpen(!open)} aria-expanded={open} aria-label="Feuille de réponses">{head}</button>
      {children}
    </div>
  );
}

export default function Exam({ moduleId, moduleName, pool, sizes, minutes, pro, paper, asked }) {
  const t = useT();
  const [state, setState] = useState(null);      // { paper, size, start, answers, flags, result }
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [review, setReview] = useState(false);
  const press = useRef(null);

  // A paper on the phone wins over a new one: the same paper, the same clock.
  useEffect(() => {
    const kept = read(KEY(moduleId));
    if (kept?.paper?.questions?.length) setState(kept);
    else if (paper?.questions?.length) {
      const fresh = { paper, size: paper.questions.length, start: Date.now(), answers: {}, flags: [], result: null };
      write(KEY(moduleId), fresh);
      setState(fresh);
    }
    setReady(true);
  }, [moduleId, paper]);

  // Every change builds on the latest sheet: two quick taps must both land.
  const save = (next) => setState((prev) => {
    const value = typeof next === 'function' ? next(prev) : next;
    write(KEY(moduleId), value);
    return value;
  });

  const live = state && !state.result;
  const total = state?.paper?.questions?.length || 0;
  const deadline = state ? state.start + minutes * 60000 : 0;
  const left = live ? Math.max(0, Math.round((deadline - now) / 1000)) : 0;
  const answered = state ? Object.values(state.answers).filter((a) => a.length).length : 0;

  // One tick a second while the paper is open; nothing is asked of the server.
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);

  const handIn = async () => {
    if (!state || sending) return;
    setSending(true); setError('');
    const qs = state.paper.questions;
    const answers = Object.fromEntries(qs.map((q) => [q.dbId, state.answers[q.n] || []]));
    try {
      const res = await fetch('/api/exam', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          module: moduleId, ids: qs.map((q) => q.dbId), answers,
          seconds: Math.min(minutes * 60, Math.round((Date.now() - state.start) / 1000)),
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || res.statusText);
      save((prev) => ({ ...prev, result: { ...out, seconds: Math.min(minutes * 60, Math.round((Date.now() - prev.start) / 1000)) } }));
      setSheet(false);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message || t('تعذّر التسليم'));
    } finally {
      setSending(false);
    }
  };

  // Time is up: the sheet is handed in as it is.
  useEffect(() => { if (live && left === 0) handIn(); }, [live, left]); // eslint-disable-line react-hooks/exhaustive-deps

  const tick = (n, i) => {
    if (!live) return;
    save((prev) => {
      const had = prev.answers[n] || [];
      const next = had.includes(i) ? had.filter((x) => x !== i) : [...had, i].sort();
      return { ...prev, answers: { ...prev.answers, [n]: next } };
    });
  };
  const flag = (n) => {
    if (!live) return;
    save((prev) => ({ ...prev, flags: prev.flags.includes(n) ? prev.flags.filter((x) => x !== n) : [...prev.flags, n] }));
    try { navigator.vibrate?.(12); } catch { /* none */ }
  };
  const holdStart = (n) => { press.current = setTimeout(() => flag(n), 450); };
  const holdEnd = () => clearTimeout(press.current);
  const goTo = (n) => {
    setSheet(false);
    requestAnimationFrame(() => document.getElementById(`exq-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const again = () => { write(KEY(moduleId), null); window.location.href = `/examen/${moduleId}`; };

  const mistakes = useMemo(() => (state?.result
    ? state.paper.questions.filter((q) => !sameSet(state.answers[q.n] || [], q.answer || []))
    : []), [state]);

  if (!ready) return <div className="ex-page" />;

  // ================= the door =================
  if (!state) {
    const fits = sizes.filter((s) => s <= pool);
    const choices = fits.length ? fits : (pool ? [pool] : []);
    return (
      <div className="ex-page">
        <header className="head ex-head">
          <div className="head-row">
            <BackButton fallback={`/quiz/${moduleId}`} />
            <div className="grow"><div className="head-t">{t('امتحان تجريبي')}</div></div>
            <span className="ex-pro">PRO</span>
          </div>
        </header>
        <div className="ex-door">
          <div className="ex-card">
            <span className="ex-kicker" dir="ltr">{moduleName}</span>
            <b className="ex-title">{t('من امتحانات السنوات الماضية')}</b>
            <div className="ex-facts">
              <div><b dir="ltr">1:30</b><span>{t('ساعة ونصف')}</span></div>
              <div><b dir="ltr">A–E</b><span>Feuille de réponses</span></div>
              <div><b dir="ltr">/20</b><span>{t('العلامة')}</span></div>
            </div>
          </div>
          <div className="ex-card ex-rules">
            <b>{t('كما في القاعة')}</b>
            <p>{t('الأسئلة كلها أمامك: ابدأ بما شئت وعد إلى ما شئت.')}</p>
            <p>{t('لا يُحسب إلا ما ملأته في الـ Feuille de réponses، والجواب كاملًا أو لا شيء.')}</p>
            <p>{t('عند انتهاء الوقت تُسلَّم الورقة كما هي.')}</p>
          </div>
          {!pool ? (
            <div className="ex-card"><p className="ex-none">{t('لا امتحانات سابقة لهذه المادة بعد.')}</p></div>
          ) : !pro ? (
            <div className="ex-card ex-locked">
              <span className="qz-pro">PRO</span>
              <b>{t('يتطلّب MyPromo Pro')}</b>
              <a className="qz-buy" href="/pro" target="_blank" rel="noopener">{t('اشترك')}{' '}<Icon name="external" size={15} /></a>
            </div>
          ) : (
            <div className="ex-sizes">
              <span>{t('كم سؤالًا؟')}</span>
              <div>
                {choices.map((s) => (
                  <Link key={s} href={`/examen/${moduleId}?n=${s}`} className={`ex-size${asked === s ? ' on' : ''}`}>
                    <b dir="ltr">{s}</b><span>{t('سؤالًا')}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const qs = state.paper.questions;

  // ================= handed in =================
  if (state.result && !review) {
    const r = state.result;
    return (
      <div className="ex-page">
        <header className="head ex-head">
          <div className="head-row">
            <BackButton fallback={`/quiz/${moduleId}`} />
            <div className="grow"><div className="head-t">{t('النتيجة')}</div></div>
          </div>
        </header>
        <div className="ex-door">
          <div className="ex-card ex-score">
            <div className="ex-mark" dir="ltr">{String(r.mark).replace('.', ',')}<small>/20</small></div>
            <p>{t('{correct} صحيحًا من {total}', { correct: r.correct, total: r.total })}
              {r.of > 1 && <> · {t('المرتبة {rank} من {of} في دفعتك', { rank: r.rank, of: r.of })}</>}</p>
          </div>
          <div className="ex-stats">
            <div><b dir="ltr">{clock(r.seconds)}</b><span>{t('الوقت')}</span></div>
            <div><b>{r.correct}</b><span>{t('صحيح')}</span></div>
            <div><b>{r.total - r.correct}</b><span>{t('للمراجعة')}</span></div>
          </div>
          <div className="ex-paper ex-mini" dir="ltr">
            {[0, 1].map((col) => (
              <div key={col}>
                {qs.slice(col * Math.ceil(qs.length / 2), (col + 1) * Math.ceil(qs.length / 2)).map((q) => (
                  <div key={q.n} className="ex-line">
                    <span className="ex-k">{q.n}</span>
                    {[0, 1, 2, 3, 4].map((i) => {
                      const k = (q.answer || []).includes(i); const m = (state.answers[q.n] || []).includes(i);
                      return <span key={i} className={`ex-bub${k && m ? ' ok' : k ? ' miss' : m ? ' no' : ''}`} />;
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {mistakes.length > 0 && <button className="btn p" onClick={() => { setReview(true); window.scrollTo(0, 0); }}>{t('راجع أخطائي')}</button>}
          <button className="btn" onClick={again}>{t('امتحان آخر')}</button>
        </div>
      </div>
    );
  }

  // ================= the mistakes, one after the other =================
  if (state.result && review) {
    return (
      <div className="ex-page">
        <header className="head ex-head">
          <div className="head-row">
            <button className="icobtn" onClick={() => setReview(false)} aria-label={t('رجوع')}><Icon name="chevR" size={22} /></button>
            <div className="grow"><div className="head-t">{t('أخطائي')}</div><div className="head-s">{mistakes.length}</div></div>
          </div>
        </header>
        <div className="ex-door">
          {mistakes.map((q) => (
            <div key={q.n} className="ex-card ex-rev">
              <div className="ex-rev-q" dir="ltr"><span className="ex-k">{q.n}</span><b>{q.q}</b></div>
              <div className="ex-rev-o" dir="ltr">
                {q.options.map((o, i) => {
                  const k = (q.answer || []).includes(i); const m = (state.answers[q.n] || []).includes(i);
                  return (
                    <div key={i} className={`ex-ro${k ? ' ok' : m ? ' no' : ''}`}>
                      <span className="ex-l">{LETTER(i)}</span><span className="grow">{o}</span>
                      {k && !m && <span className="qz-tag miss">{t('فاتك')}</span>}
                      {m && !k && <span className="qz-tag no">{t('اخترته')}</span>}
                    </div>
                  );
                })}
              </div>
              {q.explain && (
                <div className="qz-why qz-ex">
                  <span className="qz-ex-h" dir="ltr"><Icon name="bulb" size={20} />{' '}Justification</span>
                  <p dir="ltr">{q.explain.idea}</p>
                  <div className="qz-lines" dir="ltr">
                    {q.options.map((_, i) => (
                      <div key={i} className={`qz-line ${(q.answer || []).includes(i) ? 'ok' : 'no'}`}>
                        <span className="qz-l">{LETTER(i)}</span><span>{q.explain.lines[i]}</span>
                      </div>
                    ))}
                  </div>
                  {q.explain.keep && <div className="qz-keep" dir="ltr"><b>À retenir : </b>{q.explain.keep}</div>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ================= the paper, on the clock =================
  return (
    <div className="ex-page ex-live">
      <div className={`ex-bar${left <= 300 ? ' late' : ''}`}>
        <b className="ex-clock" dir="ltr">{clock(left)}</b>
        <span className="ex-count">{t('أجبت عن {answered} من {total}', { answered, total })}</span>
        <button className={`ex-give${confirm ? ' sure' : ''}`} disabled={sending}
          onClick={() => {
            if (confirm) { setConfirm(false); handIn(); return; }
            setConfirm(true); setTimeout(() => setConfirm(false), 3000);
          }}>
          {sending ? t('يُسلَّم…') : confirm ? t('تأكيد التسليم؟') : t('سلّم الورقة')}
        </button>
      </div>
      {error && <div className="admin-err" style={{ margin: '8px 12px 0' }}>{error}</div>}

      <div className="ex-book" dir="ltr">
        <h4>{moduleName} · {total} QCM · 1H30</h4>
        {qs.map((q) => (
          <div key={q.n} id={`exq-${q.n}`} className="ex-q">
            <button className={`ex-qn${state.flags.includes(q.n) ? ' flag' : ''}${(state.answers[q.n] || []).length ? ' done' : ''}`}
              onPointerDown={() => holdStart(q.n)} onPointerUp={holdEnd} onPointerLeave={holdEnd}
              onContextMenu={(e) => e.preventDefault()} aria-label={`${q.n}`}>
              {q.n}
            </button>
            <div className="ex-qt">
              <p>{q.q}</p>
              {q.options.map((o, i) => <div key={i} className="ex-o"><span>{LETTER(i)}.</span><span>{o}</span></div>)}
            </div>
          </div>
        ))}
        <div className="ex-end">— {t('نهاية الورقة')} —</div>
      </div>

      {sheet && <button className="ex-shade" aria-label={t('إغلاق')} onClick={() => setSheet(false)} />}
      <Drawer open={sheet} onOpen={setSheet} head={(
        <>
          <b dir="ltr">Feuille de réponses</b>
          <span className="ex-dn" dir="ltr">{answered}<em>/{total}</em></span>
          <span className={`ex-arrow${answered ? '' : ' hint'}`}><Icon name="chev" size={24} weight="bold" /></span>
          <span className="ex-dots" dir="ltr">
            {qs.map((q) => <i key={q.n} className={(state.answers[q.n] || []).length ? 'on' : state.flags.includes(q.n) ? 'fl' : ''} />)}
          </span>
        </>
      )}>
        <div className="ex-paper ex-sheet" dir="ltr">
          {[0, 1].map((col) => (
            <div key={col}>
              {qs.slice(col * Math.ceil(qs.length / 2), (col + 1) * Math.ceil(qs.length / 2)).map((q) => (
                <div key={q.n} className="ex-line">
                  <button className={`ex-k${state.flags.includes(q.n) ? ' flag' : ''}`} onClick={() => goTo(q.n)}>{q.n}</button>
                  {[0, 1, 2, 3, 4].slice(0, Math.max(5, q.options.length)).map((i) => (
                    <button key={i} className={`ex-bub${(state.answers[q.n] || []).includes(i) ? ' on' : ''}`}
                      onClick={() => tick(q.n, i)} disabled={i >= q.options.length} aria-pressed={(state.answers[q.n] || []).includes(i)}>
                      {LETTER(i)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
