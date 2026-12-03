// امتحان تجريبي: a mock exam put together from past exam papers.
//
// The faculty's format since 2025-2026: QCM with five propositions, 1h30,
// answered on a sheet of circles (owner, 2026-12-03). The student asks for
// one and chooses its length — 45, 60 (most physiology papers) or 75
// questions, always 1h30 — and gets questions past exams actually asked —
// never a question written here, never a course QCM or a textbook's. Nothing
// is invented: this only chooses and orders.
//
// Not at random. A chapter (a lecture) gets places in proportion to how often
// past exams asked it; inside a chapter, a question asked year after year
// comes before one asked once. Each paper still varies, so the second one is
// not the first again: the draw is weighted, not fixed.
//
// What counts as a past exam paper: a bank whose document is filed as an exam
// (documents.section = 'exam'), or whose title says so — session, examen,
// épreuve, rattrapage — and not an «Isolé» set, an auto-évaluation or a book.
// Papers whose key Claude worked out are included (owner, 2026-12-03). A
// question whose key is being checked (explanations.held) is left out.

import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const EXAM_SIZES = [45, 60, 75];
export const EXAM_MINUTES = 90;

const EXAM_TITLE = /session|examen|\bexam\b|[ée]preuve|rattrapage|\bemd\b|\bsn\b|\bsr\b/i;
const NOT_EXAM = /isol[ée]|auto-?[ée]valuation|\btome\b|\bcours\b|\bqcm du\b|\btd\b/i;

/** Whether a paper's title reads as a past exam (no query: the quiz page has the titles). */
export const looksLikeExam = (title) => !NOT_EXAM.test(title || '') && EXAM_TITLE.test(title || '');

const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Two printings of one question: the same words, whatever the punctuation.
const keyOf = (q) => fold(q.stem).replace(/[^a-z0-9]+/g, '').slice(0, 160)
  + '|' + q.options.map((o) => fold(o).replace(/[^a-z0-9]+/g, '').slice(0, 40)).join('|');

/** The subject's past exam papers: ids, and whether each looks like one. */
async function examBanks(sb, moduleId) {
  const { data: banks, error } = await sb.from('question_banks')
    .select('id, title, document').eq('module', moduleId);
  if (error || !banks?.length) return [];
  const docs = banks.map((b) => b.document).filter(Boolean);
  const section = new Map();
  for (let i = 0; i < docs.length; i += 150) {
    const { data } = await sb.from('documents').select('id, section').in('id', docs.slice(i, i + 150));
    for (const d of data || []) section.set(d.id, d.section);
  }
  return banks.filter((b) => !NOT_EXAM.test(b.title)
    && (section.get(b.document) === 'exam' || EXAM_TITLE.test(b.title)));
}

/** Every distinct past-exam question of a subject, with how often it was asked. */
export async function examPool(moduleId) {
  const sb = await supabaseServer();
  const banks = await examBanks(sb, moduleId);
  if (!banks.length) return [];
  const ids = banks.map((b) => b.id);
  const rows = [];
  for (let i = 0; i < ids.length; i += 150) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('questions')
        .select('id, bank, n, stem, options, answer, lecture, source, kind')
        .in('bank', ids.slice(i, i + 150)).eq('status', 'published')
        .order('id').range(from, from + 999);
      if (error || !data?.length) break;
      rows.push(...data);
      if (data.length < 1000) break;
    }
  }
  // Five propositions and a key: the sheet has A to E and the marking needs
  // the right ones.
  const usable = rows.filter((q) => q.kind !== 'qroc' && (q.options || []).length >= 4 && (q.answer || []).length);

  // A question whose key is being checked is left out of an exam.
  const held = new Set();
  try {
    const db = supabaseAdmin();
    const qids = usable.map((q) => q.id);
    for (let i = 0; i < qids.length; i += 200) {
      const { data, error } = await db.from('explanations').select('question')
        .in('question', qids.slice(i, i + 200)).not('held', 'is', null);
      if (error) break;
      for (const r of data) held.add(r.question);
    }
  } catch { /* no explanations table yet: nothing is held */ }

  // One entry per distinct question; `asked` is how many papers printed it.
  // The printing kept is the faculty's own key where there is one.
  const byKey = new Map();
  for (const q of usable) {
    if (held.has(q.id)) continue;
    const k = keyOf(q);
    const had = byKey.get(k);
    if (!had) { byKey.set(k, { ...q, asked: 1 }); continue; }
    had.asked += 1;
    if (had.source === 'claude' && q.source !== 'claude') Object.assign(had, { ...q, asked: had.asked });
    if (!had.lecture && q.lecture) had.lecture = q.lecture;
  }
  return [...byKey.values()];
}

// A small seeded random, so a paper can be put together again from its seed.
const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Draw `k` from `items`, weighted, without putting any back. */
function draw(items, k, weight, rand) {
  const pool = items.map((x) => ({ x, w: weight(x) }));
  const out = [];
  while (out.length < k && pool.length) {
    const total = pool.reduce((n, p) => n + p.w, 0);
    let r = rand() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0].x);
  }
  return out;
}

/**
 * One mock exam: `size` (45, 60 or 75) questions of past exams, chapters in proportion to
 * how often they were asked, the most asked questions most likely, in the
 * order of the course.
 */
export async function makeExam(moduleId, wanted = 75, seed = Date.now() % 2147483647) {
  const pool = await examPool(moduleId);
  if (!pool.length) return { seed, questions: [] };
  const rand = rng(seed);
  const size = Math.min(EXAM_SIZES.includes(wanted) ? wanted : 75, pool.length);

  // Chapters: a lecture, or «elsewhere» for the few no lecture was given.
  const chapters = new Map();
  for (const q of pool) {
    const k = q.lecture || 0;
    if (!chapters.has(k)) chapters.set(k, []);
    chapters.get(k).push(q);
  }
  // Places by how often the chapter was asked, largest remainder, never more
  // than the chapter has; what a small chapter cannot take goes to the rest.
  const weightOf = (list) => list.reduce((n, q) => n + q.asked, 0);
  const total = [...chapters.values()].reduce((n, l) => n + weightOf(l), 0);
  const seats = new Map();
  let given = 0;
  const shares = [...chapters].map(([k, l]) => {
    const exact = (size * weightOf(l)) / total;
    const n = Math.min(l.length, Math.floor(exact));
    seats.set(k, n); given += n;
    return { k, rest: exact - Math.floor(exact), room: l.length - n };
  });
  shares.sort((a, b) => b.rest - a.rest);
  while (given < size) {
    const s = shares.find((x) => x.room > 0);
    if (!s) break;
    seats.set(s.k, seats.get(s.k) + 1); s.room -= 1; given += 1;
    shares.push(shares.splice(shares.indexOf(s), 1)[0]);
  }

  // Inside a chapter, a question asked three times is far likelier than one
  // asked once — but not certain, or every paper would be the same paper.
  const chosen = [];
  for (const [k, list] of chapters) {
    chosen.push(...draw(list, seats.get(k) || 0, (q) => q.asked ** 2, rand));
  }

  // The order of the course: lectures by their place in the subject, then the
  // order each question had on its paper.
  const lectureIds = [...new Set(chosen.map((q) => q.lecture).filter(Boolean))];
  const order = new Map();
  if (lectureIds.length) {
    const sb = await supabaseServer();
    const { data } = await sb.from('documents').select('id, n, position, title').in('id', lectureIds);
    for (const d of data || []) order.set(d.id, { pos: Number.parseFloat(d.n) || d.position || 0, title: d.title });
  }
  chosen.sort((a, b) => ((order.get(a.lecture)?.pos ?? 999) - (order.get(b.lecture)?.pos ?? 999))
    || (a.bank - b.bank) || (Number.parseInt(a.n, 10) || 0) - (Number.parseInt(b.n, 10) || 0));

  return {
    seed,
    questions: chosen.map((q, i) => ({
      n: i + 1,
      dbId: q.id,
      q: q.stem,
      options: q.options,
      answer: q.answer,
      lecture: order.get(q.lecture)?.title || null,
      asked: q.asked,
    })),
  };
}

/** How many distinct past-exam questions a subject holds (0: no mock exam). */
export async function poolSize(moduleId) {
  return (await examPool(moduleId)).length;
}
