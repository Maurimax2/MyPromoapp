'use client';

// النشاط — a live look at the app: who is here, doing what, and how many have
// ever come in. Re-read every fifteen seconds while the tab is in front.

import { useEffect, useRef, useState } from 'react';
import { SCREENS, PLATFORMS } from '@/lib/activity';

const SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const dow = (day) => SHORT[new Date(`${day}T12:00:00Z`).getUTCDay()];

// Minutes, the way they are said: seconds only under one, hours past sixty.
const long = (s) => (s < 60 ? `${s} ث` : s < 3600 ? `${Math.round(s / 60)} د` : `${Math.floor(s / 3600)} س ${Math.round((s % 3600) / 60)} د`);
const clock = (t) => new Date(t).toISOString().slice(11, 16);      // Nouakchott is UTC all year
const WROTE = { post: 'نشر منشورًا', question: 'طرح سؤالًا', comment: 'كتب تعليقًا' };

/** «يقرأ محاضرة» and under it which one, in the course's own French. */
function What({ r }) {
  const title = [r.title, r.note].filter(Boolean).join(' · ');
  return (
    <>
      <em>{SCREENS[r.screen] || SCREENS.other}</em>
      {title && <bdi dir="auto">{title}</bdi>}
      {r.module && r.module !== r.title && <small dir="auto">{r.module}</small>}
    </>
  );
}

/** One student: what they are on, and their week when touched. */
function Person({ p, end }) {
  const [open, setOpen] = useState(false);
  const [week, setWeek] = useState(null);
  const toggle = async () => {
    setOpen(!open);
    if (open) return;
    setWeek(null);
    try {
      const res = await fetch(`/api/admin/activity?person=${p.id}`, { cache: 'no-store' });
      setWeek(res.ok ? await res.json() : { rows: null });
    } catch { setWeek({ rows: null }); }
  };
  let day = '';
  return (
    <div className="act-p">
      <button type="button" onClick={toggle} aria-expanded={open}>
        <span className="act-p-n"><b dir="auto">{p.name}</b><i dir="ltr">{String(p.promo || '—').toUpperCase()}</i><s>{end}</s></span>
        <span className="act-p-w"><What r={p} /></span>
      </button>
      {open && (
        <div className="act-week">
          {!week && <p>…</p>}
          {week && !week.rows && <p>تعذّرت القراءة، المس الاسم من جديد.</p>}
          {week?.rows?.length === 0 && <p>لا شيء مسجَّل خلال 7 أيام.</p>}
          {week?.rows?.map((r, i) => {
            const d = r.at.slice(0, 10);
            const head = d !== day;
            day = d;
            return (
              <div key={`${r.at}${i}`}>
                {head && <h4>{dow(d)} <bdi dir="ltr">{d.slice(8)}/{d.slice(5, 7)}</bdi></h4>}
                <div className="act-step">
                  <time>{clock(r.at)}</time>
                  <span className="act-p-w">{r.act ? <em>{WROTE[r.act]}</em> : <What r={r} />}</span>
                  <s>{r.act ? '' : long(r.secs)}</s>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** A long list, ten at a time. */
function More({ list, children }) {
  const [n, setN] = useState(10);
  return (
    <>
      {list.slice(0, n).map(children)}
      {list.length > n && <button type="button" className="act-more" onClick={() => setN(n + 30)}>عرض المزيد ({list.length - n})</button>}
    </>
  );
}

export default function ActivityScreen({ initial }) {
  const [s, setS] = useState(initial);
  const [late, setLate] = useState(false);
  const [days, setDays] = useState(1);
  const [only, setOnly] = useState(null);
  const first = useRef(true);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch(`/api/admin/activity?days=${days}`, { cache: 'no-store' });
        if (res.ok && alive) { const got = await res.json(); if (alive) { setS(got); setLate(false); } } else if (alive) setLate(true);
      } catch { if (alive) setLate(true); }
    };
    if (first.current) first.current = false; else load();
    // The week is thousands of rows: read again once a minute, not every 15 s.
    const t = setInterval(load, days > 1 ? 60000 : 15000);
    document.addEventListener('visibilitychange', load);
    return () => { alive = false; clearInterval(t); document.removeEventListener('visibilitychange', load); };
  }, [days]);

  if (!s?.ready) {
    return (
      <div className="admin-body">
        <div className="admin-err">
          التتبّع غير مفعّل بعد — الصق الملف <bdi dir="ltr">supabase/activity.sql</bdi> في Supabase
          (SQL editor) ثم افتح هذه الصفحة من جديد.
        </div>
      </div>
    );
  }

  const peak = Math.max(1, ...s.days.map((d) => d.people));
  const kind = s.byScreen.some((r) => r.screen === only) ? only : null;
  const here = kind ? s.here.filter((p) => p.screen === kind) : s.here;
  const most = Math.max(1, ...s.top.map((t) => t.people));
  const range = (
    <span className="seg act-seg">
      <button type="button" data-on={days === 1} onClick={() => setDays(1)}>اليوم</button>
      <button type="button" data-on={days === 7} onClick={() => setDays(7)}>7 أيام</button>
    </span>
  );

  return (
    <div className="admin-body act">
      {late && <div className="admin-err">تعذّر التحديث — سنعيد المحاولة.</div>}

      <div className="act-tiles">
        <div className="act-tile live">
          <i className="act-dot" />
          <b>{s.online}</b>
          <span>متصل الآن</span>
        </div>
        <div className="act-tile">
          <b>{s.openedToday}</b>
          <span>فتحوا التطبيق اليوم</span>
          <small>{s.opensToday} مرة</small>
        </div>
        <div className="act-tile">
          <b>{s.openedWeek}</b>
          <span>خلال 7 أيام</span>
        </div>
        <div className="act-tile">
          <b>{s.everOpened}<em> / {s.accounts}</em></b>
          <span>دخلوا التطبيق من حسابات</span>
          <small>{s.never} لم يدخلوا بعد</small>
        </div>
      </div>

      {!s.tracked && (
        <div className="admin-err">
          التفصيل غير مفعّل بعد — الصق الملف <bdi dir="ltr">supabase/activity-detail.sql</bdi> في Supabase (SQL editor).
        </div>
      )}

      <div className="admin-bar"><span>ماذا يفعلون الآن</span><span>{s.online}</span></div>
      {s.byScreen.length > 1 && (
        <div className="act-chips">
          {s.byScreen.map((r) => (
            <button key={r.screen} type="button" data-on={kind === r.screen} onClick={() => setOnly(kind === r.screen ? null : r.screen)}>
              {SCREENS[r.screen] || SCREENS.other} <b>{r.n}</b>
            </button>
          ))}
        </div>
      )}
      <section className="admin-card admin-seed act-list">
        {here.length === 0 && <p className="admin-card-b">لا أحد على التطبيق في هذه اللحظة.</p>}
        <More list={here}>{(p) => <Person key={p.id} p={p} end={p.secs === null ? '' : `منذ ${long(p.secs)}`} />}</More>
      </section>

      {s.tracked && (
        <>
          <div className="admin-bar"><span>أكثر ما فُتح</span>{range}</div>
          <section className="admin-card admin-seed act-now">
            {s.top.length === 0 && <p className="admin-card-b">لا شيء بعد.</p>}
            <More list={s.top}>
              {(t) => (
                <div key={`${t.screen}${t.title}${t.note}${t.module}`} className="act-row">
                  <div className="act-row-top">
                    <span className="act-p-w"><What r={t} /></span>
                    <span className="act-n"><b>{t.people}</b> طالب · {long(t.secs)}</span>
                  </div>
                  <span className="act-bar"><i style={{ width: `${Math.max(4, (t.people / most) * 100)}%` }} /></span>
                </div>
              )}
            </More>
          </section>

          <div className="admin-bar"><span>كل طالب وما فعل</span><span>{s.did.length}</span></div>
          <section className="admin-card admin-seed act-list">
            {s.did.length === 0 && <p className="admin-card-b">لا شيء بعد.</p>}
            <More list={s.did}>{(p) => <Person key={p.id} p={p} end={`${long(p.secs)} في التطبيق`} />}</More>
          </section>
        </>
      )}

      <div className="admin-bar"><span>حسب السنة</span><span>{s.years.length}</span></div>
      <section className="admin-card admin-seed act-years">
        <div className="act-yr head">
          <span />
          <span>حسابات</span><span>دخلوا</span><span>اليوم</span><span>الآن</span>
        </div>
        {s.years.map((y) => (
          <div key={y.promo} className="act-yr">
            <b dir="ltr">{String(y.promo).toUpperCase()}</b>
            <span>{y.accounts}</span>
            <span>{y.opened}</span>
            <span>{y.today}</span>
            <span className={y.online ? 'on' : ''}>{y.online}</span>
          </div>
        ))}
      </section>

      <div className="admin-bar"><span>آخر 14 يومًا</span><span>من فتحوا التطبيق</span></div>
      <section className="admin-card admin-seed">
        <div className="act-days">
          {s.days.map((d) => (
            <div key={d.day} className="act-day" title={`${d.day}: ${d.people} (${d.opens} مرة)`}>
              <em>{d.people || ''}</em>
              <i style={{ height: `${Math.max(3, (d.people / peak) * 100)}%` }} />
              <small>{dow(d.day)}</small>
            </div>
          ))}
        </div>
      </section>

      {Object.keys(s.platforms).length > 0 && (
        <section className="admin-card admin-seed act-plat">
          {Object.entries(s.platforms).map(([k, n]) => (
            <span key={k}><b>{n}</b> {PLATFORMS[k] || k}</span>
          ))}
        </section>
      )}

      <p className="act-note" suppressHydrationWarning>
        يحسب التتبّع من لحظة تفعيله{s.startedAt ? ` (${new Date(s.startedAt).toLocaleDateString('ar')})` : ''}؛
        ما سبقه غير مسجَّل. «متصل» يعني أن التطبيق مفتوح أمامه الآن. المس اسم طالب لترى أسبوعه.
      </p>
    </div>
  );
}
