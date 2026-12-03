// Every card's back must be the course's own words. For each deck in
// data/cards/*.json, finds every back in the lecture's text (the file named
// by `text`, relative to this repository) once spacing, apostrophes, ligatures
// and line breaks are set aside, and checks the page given is the page the
// words are on (pages are separated by form feeds in the text).
//
//   node scripts/cards/check.mjs [deck.json …]

import { readFileSync, readdirSync, existsSync } from 'node:fs';

// Some scanned-then-edited polycopiés have «sm» replaced by «IGFs» throughout
// (plaIGFsa, oIGFsolarité): read as the word it was.
const fold = (s) => s.replace(/IGFs/gi, 'sm')
  .replace(/[‘’‛′‵‟'`´]/g, "'").replace(/[«»“”"]/g, '"')
  .replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae')
  .replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl')
  .replace(/-\s*/g, '').replace(/[\s  ]+/g, ' ')
  .replace(/\s*([,;:.!?()])\s*/g, '$1')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().trim();

/** The same word, give or take a letter in five; a number must be exact. */
const near = (a, b) => {
  if (a === b || (a.length > 2 && b.includes(a))) return true;
  const k = Math.floor(a.length / 5);
  if (!k || /^\d+$/.test(a) || Math.abs(a.length - b.length) > k) return false;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length] <= k;
};

const dir = new URL('../../data/cards/', import.meta.url);
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((x) => x.endsWith('.json'));
let bad = 0, total = 0;
for (const f of files) {
  const deck = JSON.parse(readFileSync(new URL(f.replace(/^.*[\\/]/, ''), dir), 'utf8'));
  const src = new URL(`../../${deck.text}`, import.meta.url);
  if (!existsSync(src)) { console.log(`${f}: no text at ${deck.text}`); bad++; continue; }
  const pages = readFileSync(src, 'utf8').split('\f').map(fold);
  const whole = pages.join(' ');
  // «words»: the lecture is a scan or a table, read by a machine that misspells
  // and loses the order of the lines. Every word and number of the answer must
  // then be on the page given (or on one page), one letter in five forgiven.
  if (deck.words) {
    const split = (t) => t.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const bags = pages.map((t) => [...new Set(split(t))]);
    deck.cards.forEach((c, i) => {
      total++;
      const want = split(fold(c.back)).filter((w) => (w.length > 3 && !/^(elle|celle|sous|fois|base)$/.test(w)) || /\d/.test(w));
      const at = c.page != null ? [c.page - 2, c.page - 1, c.page] : bags.map((_, k) => k);
      const miss = at.map((k) => want.filter((w) => !(bags[k] || []).some((x) => near(w, x)))).sort((x, y) => x.length - y.length)[0];
      // `seen`: read by eye on the page, where the machine misread it.
      if (miss.length && !c.seen) { bad++; console.log(`${f} #${i + 1}: «${c.back.slice(0, 70)}» — missing: ${miss.join(', ')}`); }
    });
    continue;
  }
  deck.cards.forEach((c, i) => {
    total++;
    // A back may join several sentences with « … »: each piece must be there.
    const pieces = c.back.split(/\s*…\s*/).map(fold).filter(Boolean);
    const miss = pieces.filter((p) => !whole.includes(p));
    if (miss.length) { bad++; console.log(`${f} #${i + 1}: not in the course: «${miss[0].slice(0, 90)}»`); return; }
    if (c.page != null) {
      const onPage = pieces.every((p) => [c.page - 2, c.page - 1, c.page].some((k) => (pages[k] || '').includes(p) || ((pages[k] || '') + ' ' + (pages[k + 1] || '')).includes(p)));
      if (!onPage) { bad++; console.log(`${f} #${i + 1}: not on p. ${c.page}: «${pieces[0].slice(0, 60)}»`); }
    }
  });
}
console.log(`${total} cards, ${bad} problems`);
process.exit(bad ? 1 : 0);
