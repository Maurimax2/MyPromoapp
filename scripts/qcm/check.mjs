// Every practice MCQ written for a lecture (data/qcm/*.json) must stand on
// the lecture: five propositions, at least one true, none repeated, and its
// `why` — the course's own words that settle it — found in the lecture's text
// on the page given (same folding as scripts/cards/check.mjs).
//
//   node scripts/qcm/check.mjs [file.json …]

import { readFileSync, readdirSync, existsSync } from 'node:fs';

const fold = (s) => s.replace(/IGFs/gi, 'sm')
  .replace(/[‘’‛′‵‟'`´]/g, "'").replace(/[«»“”"]/g, '"')
  .replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae')
  .replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl')
  .replace(/-\s*/g, '').replace(/[\s  ]+/g, ' ')
  .replace(/\s*([,;:.!?()])\s*/g, '$1')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().trim();

const dir = new URL('../../data/qcm/', import.meta.url);
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((x) => x.endsWith('.json'));
let bad = 0, total = 0;
for (const f of files) {
  const set = JSON.parse(readFileSync(new URL(f.replace(/^.*[\/]/, ''), dir), 'utf8'));
  const src = new URL(`../../${set.text}`, import.meta.url);
  if (!existsSync(src)) { console.log(`${f}: no text at ${set.text}`); bad++; continue; }
  if (!set.module || !set.fid || !set.title) { console.log(`${f}: module, fid and title are needed`); bad++; }
  const pages = readFileSync(src, 'utf8').split('\f').map(fold);
  const whole = pages.join(' ');
  set.questions.forEach((q, i) => {
    total++;
    const at = `${f} #${i + 1}`;
    if (!Array.isArray(q.options) || q.options.length !== 5) { bad++; console.log(`${at}: ${q.options?.length} propositions, not 5`); return; }
    if (new Set(q.options.map(fold)).size !== 5) { bad++; console.log(`${at}: a proposition is repeated`); return; }
    if (!q.answer?.length || q.answer.some((k) => !Number.isInteger(k) || k < 0 || k > 4) || new Set(q.answer).size !== q.answer.length) { bad++; console.log(`${at}: answer ${JSON.stringify(q.answer)}`); return; }
    const pieces = (q.why || '').split(/\s*…\s*/).map(fold).filter(Boolean);
    if (!pieces.length) { bad++; console.log(`${at}: no why`); return; }
    const miss = pieces.filter((p) => !whole.includes(p));
    if (miss.length) { bad++; console.log(`${at}: why not in the course: «${miss[0].slice(0, 90)}»`); return; }
    if (q.page != null) {
      const onPage = pieces.every((p) => [q.page - 2, q.page - 1, q.page].some((k) => (pages[k] || '').includes(p) || ((pages[k] || '') + ' ' + (pages[k + 1] || '')).includes(p)));
      if (!onPage) { bad++; console.log(`${at}: why not on p. ${q.page}`); }
    }
  });
}
console.log(`${total} questions, ${bad} problems`);
process.exit(bad ? 1 : 0);
