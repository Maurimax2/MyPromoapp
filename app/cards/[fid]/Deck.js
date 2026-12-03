'use client';

// One lecture's flashcards. A card shows its question; a tap turns it over
// to the course's own words and the page they are on; the student says
// whether they knew it. What they did not know goes into المراجعة
// (lib/cardStore.js → lib/review.js) and comes back in ten minutes, then a
// day, then three. Nothing is sent to the server while a deck is played.

import { useEffect, useMemo, useState } from 'react';
import { useBack } from '@/components/BackButton';
import Icon from '@/components/Icon';
import { useT } from '@/components/Lang';
import { answerCard, knownCards } from '@/lib/cardStore';

export default function Deck({ cards, title, n, back, only }) {
  const t = useT();
  const leave = useBack(back);
  const [order, setOrder] = useState(null);     // the ids being played, in order
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState({});          // this run's verdicts
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  // Which cards: all of them, or only those not yet known on this phone.
  useEffect(() => {
    const state = knownCards();
    const rest = cards.filter((c) => state[c.id] !== true).map((c) => c.id);
    setOrder(only === 'rest' && rest.length ? rest : cards.map((c) => c.id));
  }, [cards, only]);

  if (!order) return <div className="fc"><div className="sk sk-card" style={{ margin: 16 }} /></div>;

  const done = i >= order.length;
  const card = done ? null : byId.get(order[i]);
  const say = (k) => {
    answerCard(card.id, k);
    setKnew((x) => ({ ...x, [card.id]: k }));
    setFlipped(false);
    setI((x) => x + 1);
  };
  const missed = order.filter((id) => knew[id] === false);
  const right = order.filter((id) => knew[id] === true).length;

  return (
    <div className="fc">
      <div className="fc-top">
        <button type="button" onClick={leave} className="fc-x" aria-label={t('إغلاق')}><Icon name="x" size={18} /></button>
        <div className="fc-bar" aria-hidden="true"><i style={{ width: `${(Math.min(i, order.length) / order.length) * 100}%` }} /></div>
        <span className="fc-count" dir="ltr">{Math.min(i + 1, order.length)} / {order.length}</span>
      </div>
      <p className="fc-lec" dir="ltr">{n != null ? `${n} · ` : ''}{title}</p>

      {!done ? (
        <>
          <button
            type="button"
            className="fc-card"
            data-flipped={flipped}
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? t('اقلب البطاقة') : t('اعرض الجواب')}
          >
            <span className="fc-face fc-front" dir="ltr">
              <span className="fc-k">Question</span>
              <span className="fc-q">{card.front}</span>
              {card.source === 'claude' && <span className="fc-ref">Préparée par MyPromo d’après le cours</span>}
            </span>
            <span className="fc-face fc-back" dir="ltr">
              <span className="fc-k">Réponse — le cours</span>
              <span className="fc-qs">{card.front}</span>
              <span className="fc-a">{card.back}</span>
              {card.ref && <span className="fc-ref">{card.ref}</span>}
            </span>
          </button>
          {flipped ? (
            <div className="fc-acts">
              <button type="button" className="fc-no" onClick={() => say(false)}>{t('لم أعرفها')}</button>
              <button type="button" className="fc-yes" onClick={() => say(true)}>{t('عرفتها')}</button>
            </div>
          ) : (
            <p className="fc-tap">{t('المس البطاقة لترى الجواب')}</p>
          )}
        </>
      ) : (
        <div className="fc-end">
          <div className="fc-end-n" dir="ltr">{right} / {order.length}</div>
          {missed.length > 0 && <p className="fc-end-s">{t('ستعود الـ Flashcards التي لم تعرفها في المراجعة.')}</p>}
          {missed.length > 0 && (
            <button type="button" className="btn p" onClick={() => { setOrder(missed); setI(0); setKnew({}); }}>
              {t('أعد ما لم أعرفه')}
            </button>
          )}
          <button type="button" onClick={leave} className="btn g">{t('رجوع إلى الـ Flashcards')}</button>
        </div>
      )}
    </div>
  );
}
