'use client';

// «جدولك» on الرئيسية: what is left of today — the faculty's lectures and the
// student's own revision sessions in one list, by the clock — or the next day
// that has something on it.
// with the days after it when it has little. Its button is the student's own
// program (owner, 2026-12-03), never «continue reading».
//
// The sessions are the ones برنامجي last laid out, kept on this phone by
// Planner.js, so they cost the server nothing.

import { Fragment, useEffect, useState } from 'react';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { clockOf, LECTURE } from '@/lib/timetable-core';
import { whenIs, longDay } from '@/lib/timetable-text';
import { glyphOf } from '@/lib/subjectArt';

const minOf = (hm) => { const [h, m] = String(hm || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const SHOWN = 3;

export default function Today({ next, now }) {
  const t = useT();
  const [at, setAt] = useState(now);
  const [mine, setMine] = useState(null);   // null: no program made on this phone
  useEffect(() => {
    setAt(Date.now());
    try { setMine(JSON.parse(localStorage.getItem('mp-plan-days'))); } catch { /* private window */ }
  }, []);

  const clock = clockOf(at);
  const lectures = (next || []).filter((s) => LECTURE.has(s.kind)).map((s) => ({
    day: s.date, start: s.start, end: s.end, title: s.title || s.module, sub: s.subName || s.module,
    href: s.fid ? `/file/${s.fid}` : s.sub ? `/archive/${s.sub}` : null,
  }));
  const all = [...lectures, ...(mine || []).map((x) => ({ ...x, own: true }))]
    .filter((x) => x.day > clock.day || (x.day === clock.day && minOf(x.end) > clock.min))
    .sort((a, b) => (a.day === b.day ? minOf(a.start) - minOf(b.start) : a.day < b.day ? -1 : 1));
  const day = all[0]?.day;
  // A day with little left in it runs on into the next ones.
  const full = all.filter((x) => x.day === day);
  const when = day ? whenIs(day, clock.day, t) : ''; const date = day ? longDay(day, t) : '';
  const rows = full.length >= SHOWN ? full : all.slice(0, SHOWN);

  return (
    <section className="hh-day">
      {rows.length > 0 && (
        <>
          <header>
            <b>{t('دروسك القادمة')}</b>
            <Link href="/timetable">{t('الجدول')}</Link>
          </header>
          <h3>{when}{when.toLowerCase() !== date.toLowerCase() && <span> {date}</span>}</h3>
          {rows.slice(0, SHOWN).map((x, i) => {
            const live = x.day === clock.day && minOf(x.start) <= clock.min;
            const inner = (
              <>
                <em>{x.start}</em>
                <i style={{ background: glyphOf(x.sub).a }} />
                <span>
                  <b>{x.title}</b>
                  {x.sub !== x.title && <s>{x.sub}</s>}
                </span>
                {live ? <u>{t('الآن')}</u> : x.own ? <Icon name="book2" size={17} /> : null}
              </>
            );
            const key = `${x.day}${x.start}${x.title}`;
            const slot = x.href
              ? <Link href={x.href} className="hh-slot" dir="ltr" data-live={live}>{inner}</Link>
              : <div className="hh-slot" dir="ltr" data-live={live}>{inner}</div>;
            return (
              <Fragment key={key}>
                {i > 0 && x.day !== rows[i - 1].day && <h3>{whenIs(x.day, clock.day, t)}</h3>}
                {slot}
              </Fragment>
            );
          })}
          {full.length > SHOWN && <Link href="/timetable" className="hh-more">{t('و{n} بعدها', { n: full.length - SHOWN })}</Link>}
        </>
      )}
      <div className="ho-plan">
        <div><b>{t('برنامجك للامتحان')}</b><u className="ho-pro"><Icon name="crown" size={12} />Pro</u></div>
        <Link href="/plan">{mine ? t('افتح برنامجك') : t('اصنع برنامجك')}</Link>
      </div>
    </section>
  );
}
