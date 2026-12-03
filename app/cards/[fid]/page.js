import { notFound } from 'next/navigation';
import { cardsOf } from '@/lib/cards';
import { moduleOf } from '@/lib/catalogue';
import DECKS from '@/lib/deck-names.json';
import Deck from './Deck';

// One lecture's flashcards (البطاقات): the course's own words on the back.
export const dynamic = 'force-dynamic';

export default async function CardsPage({ params, searchParams }) {
  const { fid } = await params;
  const q = (await searchParams) || {};
  const cards = await cardsOf(fid);
  if (!cards.length) notFound();

  // The lecture's name and number, from the subject it is shown under.
  const m = await moduleOf(cards[0].module).catch(() => null);
  const lecture = m?.chapters?.flatMap((c) => c.lectures).find((l) => l.fid === fid) || null;

  return (
    <Deck
      fid={fid}
      cards={cards.map((c) => ({ id: c.id, front: c.front, back: c.back, ref: c.ref, source: c.source }))}
      title={DECKS[fid] || lecture?.title || ''}
      n={null}
      back={m ? `/archive/${m.id}?tab=cards` : '/study'}
      only={q.only === 'rest' ? 'rest' : null}
    />
  );
}
