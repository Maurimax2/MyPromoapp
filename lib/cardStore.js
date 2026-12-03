// Which cards this phone knows, for the progress of each deck.
//
// The schedule itself is the review's (lib/review.js): a card you did not
// know is recorded there as `card:<id>` and comes back in المراجعة. This only
// remembers the last answer per card, so a deck can say how much of it you
// know and offer to go through only the rest. Nothing here reaches the server.

import { record } from './review.js';

const KEY = 'mypromo.cards.v1';

function read() {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

/** { cardId: true (knew it) | false (did not) } */
export const knownCards = () => read();

/** How many of these card ids are known. */
export const knownCount = (ids, state = read()) => ids.filter((id) => state[id] === true).length;

/**
 * The student's verdict on a card. Not knowing it puts it in the review
 * schedule; knowing it moves it on there if it was already being tracked.
 */
export function answerCard(id, knew) {
  const state = read();
  const wasTracked = state[id] === false;
  state[id] = knew;
  write(state);
  if (!knew || wasTracked) record(`card:${id}`, knew);
}

/** Every card known per lecture, from a map of fid → [ids]. */
export function deckProgress(idsByFid) {
  const state = read();
  return Object.fromEntries(Object.entries(idsByFid).map(([fid, ids]) => [fid, ids.length ? knownCount(ids, state) / ids.length : 0]));
}
