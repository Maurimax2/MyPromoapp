'use client';

// What MyPromo Pro gives, shown rather than listed (owner, 2026-12-03: «it
// doesn't show you the value you're getting»): a real question with every
// proposition explained, the lab, the answer sheet, the days up to the exams.
// Only what the student's own year has is shown (`gives`, page.js).

import Icon from '@/components/Icon';
import ProArt from '@/components/ProArt';
import { useT } from '@/components/Lang';

// Question 22988, as it was asked, and its explanation, as Pro shows it.
const Q = {
  stem: 'La valeur normale du volume de réserve expiratoire est de :',
  rows: [
    ['150 ml', 'C’est l’espace mort anatomique.'],
    ['500 ml', 'C’est le volume courant.', 'mine'],
    ['1 litre', 'Exact : environ 1 L.', 'right'],
    ['2,5 litres', 'Proche du VRI.'],
    ['5 litres', 'Proche de la CPT ou de la CV.'],
  ],
};

export function Why({ count }) {
  const t = useT();
  return (
    <section className="px-why">
      <div className="px-why-h">
        <ProArt name="why" size={46} />
        <div className="grow">
          <b dir="ltr">QCM justifié</b>
          {count && <span>{t('أكثر من {count} سؤال مشروح', { count })}</span>}
        </div>
      </div>
      <div className="px-q" dir="ltr">
        <p>{Q.stem}</p>
        {Q.rows.map(([o, why, k]) => (
          <div key={o} className={`px-o ${k || ''}`}>
            <i><Icon name={k === 'right' ? 'check' : 'x'} size={13} weight="bold" /></i>
            <b>{o}</b><span>{why}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Bento({ gives, left }) {
  const t = useT();
  // The sheet as a student leaves it half way: one circle a line.
  const ticks = [1, 3, 0, 2, 4, 1, 2];
  return (
    <div className="px-bento">
      {gives.lab && (
        <section className={`px-lab ${gives.lab}`}>
          <span className="px-lab-img" aria-hidden="true" />
          <div className="px-cap">
            <ProArt name="labo" size={42} />
            <b dir="ltr">Laboratoire<br />d’histologie</b>
            <span>{t('من العضو إلى خلاياه')}</span>
          </div>
        </section>
      )}
      <div className="px-two">
        {gives.exam && (
          <section className="px-ex">
            <div className="px-cap">
              <ProArt name="examen" size={42} />
              <b>{t('امتحان تجريبي')}</b>
              <span>{t('أسئلة امتحانات سابقة، في ساعة ونصف')}</span>
            </div>
            <div className="px-grid" dir="ltr" aria-hidden="true">
              {ticks.map((on, r) => (
                <div key={r}><em>{r + 1}</em>{[0, 1, 2, 3, 4].map((c) => <i key={c} className={c === on ? 'on' : ''}>{'ABCDE'[c]}</i>)}</div>
              ))}
            </div>
          </section>
        )}
        <section className="px-pl">
          <div className="px-cap">
            <ProArt name="plan" size={42} />
            <b>{t('برنامج المراجعة')}</b>
            <span>{t('يصنعه لك الذكاء الاصطناعي')}</span>
          </div>
          <div className="px-days" dir="ltr" aria-hidden="true">
            <div className="done"><em>17:00</em><b>Anatomie</b><Icon name="check" size={13} weight="bold" /></div>
            <div className="now"><em>18:30</em><b>Biochimie</b></div>
            <div><em>21:00</em><b>QCM</b></div>
          </div>
          {left > 0 && <div className="px-left"><b>{left}</b><span>{t('يومًا على الامتحانات')}</span></div>}
        </section>
      </div>
    </div>
  );
}

export function Compare({ gives }) {
  const t = useT();
  const rows = [
    gives.why && { art: 'why', name: 'QCM justifié', fr: true, free: t('سطران'), pro: t('كامل') },
    gives.lab && { art: 'labo', name: 'Laboratoire d’histologie', fr: true },
    gives.exam && { art: 'examen', name: t('امتحان تجريبي') },
    { art: 'plan', name: t('برنامج المراجعة') },
    { art: 'cours', name: t('المحاضرات والملخّصات'), both: true },
    { art: 'qcm', name: t('بنوك الأسئلة'), both: true },
    { art: 'cartes', name: t('Flashcards والمراجعة'), both: true },
    { art: 'corps', name: 'Anatomie 3D', fr: true, both: true },
    { art: 'promo', name: t('الدفعة والتحدّيات والغرف'), both: true },
  ].filter(Boolean);
  return (
    <section className="px-cmp">
      <table>
        <thead><tr><th><span className="sr">{t('الميزة')}</span></th><th>{t('مجاني')}</th><th className="p">Pro</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.art}>
              <th scope="row"><span className="px-n"><ProArt name={r.art} size={38} /><b dir={r.fr ? 'ltr' : undefined}>{r.name}</b></span></th>
              <td>{r.both ? <Icon name="check" size={18} weight="bold" aria-label={t('نعم')} /> : r.free ? <small>{r.free}</small> : <i aria-label={t('لا')} />}</td>
              <td className="p">{r.pro ? <small>{r.pro}</small> : <Icon name="check" size={18} weight="bold" aria-label={t('نعم')} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
