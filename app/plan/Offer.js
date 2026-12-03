'use client';

// «اصنع برنامجك» without Pro (owner, 2026-12-03: as appealing as the program
// itself, and saying an AI makes it, to study everything before the exam): the
// first days of one made from the student's own lectures, and اشترك.

import { useState } from 'react';
import BackButton from '@/components/BackButton';
import Icon from '@/components/Icon';
import ProArt from '@/components/ProArt';
import { SubjectTile } from '@/components/SubjectBanner';
import { useT } from '@/components/Lang';
import { daysWord } from '@/lib/i18n';
import { WEEK } from '@/lib/plan-core';

export default function Offer({ sample, left, lectures, price }) {
  const t = useT();
  const [at, setAt] = useState(0);
  const why = [
    ['cours', t('يعرف المحاضرات الثقيلة'), t('قدّر الذكاء الاصطناعي كم تحتاج كل محاضرة من الوقت.')],
    ['plan', t('حسب وقتك ومستواك'), t('تجيب عن أسئلة قصيرة، وهو يرتّب كل يوم.')],
    ['qcm', t('فاتك يوم؟ يعيد الترتيب'), t('ما لم تدرسه ينتقل إلى الأيام التالية.')],
  ];
  return (
    <div className="px">
      <header className="px-hero">
        <div className="px-top">
          <BackButton fallback="/feed" size={19} />
          <span className="px-mark" dir="ltr">MyPromo <em>PRO</em></span>
        </div>
        <span className="po-ai"><Icon name="sparkle" size={17} />{t('بالذكاء الاصطناعي')}</span>
        <h1>{t('برنامج يصنعه لك الذكاء الاصطناعي، لتدرس كل شيء قبل الامتحان')}</h1>
        {sample.length > 0 && (
          <>
            <div className="po-day">
              <div className="po-days">
                {sample.map(({ day }, i) => {
                  const [y, m, d] = day.split('-').map(Number);
                  const w = new Date(y, m - 1, d).getDay();
                  return (
                    <button key={day} aria-pressed={i === at} onClick={() => setAt(i)}>
                      <b>{d}</b>{t(WEEK.find(([x]) => x === w)[1]).slice(0, t.lang === 'fr' ? 3 : 9)}
                    </button>
                  );
                })}
              </div>
              <div key={at}>
                {sample[at].list.map((s) => (
                  <div key={s.at} className="po-row" dir="ltr">
                    <em>{s.at}</em>
                    <SubjectTile name={s.subject} size={44} />
                    <div><b>{s.kind === 'qcm' ? `QCM · ${s.subject}` : s.subject}</b><span>{s.title}</span></div>
                  </div>
                ))}
              </div>
            </div>
            {left > 0 && <p className="po-sum">{t('{n} محاضرة موزّعة على {left}', { n: lectures, left: daysWord(t, left) })}</p>}
          </>
        )}
      </header>
      <div className="px-sheet">
        <ul className="po-why">
          {why.map(([art, b, s]) => <li key={b}><ProArt name={art} size={48} /><div><b>{b}</b><span>{s}</span></div></li>)}
        </ul>
      </div>
      <div className="px-bar">
        <div><b dir="ltr">{price} MRU</b><span>{t('لمشتركي MyPromo Pro · للشهر')}</span></div>
        {/* In the phone's browser, like every «اشترك». */}
        <a href="/pro" target="_blank" rel="noopener">{t('اشترك')}</a>
      </div>
    </div>
  );
}
