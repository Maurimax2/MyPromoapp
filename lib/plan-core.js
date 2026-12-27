// برنامج المراجعة — the student's own study plan up to the exams (MyPromo Pro,
// design/v2-planner.html, owner 2026-12-03: corrected 2026-12-26: February 1st, as the faculty's planning says).
//
// Pure logic, no data and no server: the phone lays the plan out from the
// answers, and nothing generated is stored. What is stored (supabase/pro.sql,
// `plans`) is only what the student said or did: the answers, where they are
// in each lecture, what they finished, and what they moved by hand.
//
// The plan is made of units, not of sessions: «learn this lecture», «its
// QCM», «a mock exam of this subject». Every time it is opened it is laid out
// again from today over the student's free time, minus what is done — so a
// missed evening moves the rest along instead of leaving a plan that was
// already wrong by Tuesday.

export const EXAM_DATE = '2027-02-01';

/** The questions, in order (design/v2-planner.html). */
export const QUESTIONS = [
  { id: 'attend', q: 'هل تحضر المحاضرات؟', options: [['always', 'دائمًا'], ['sometimes', 'أحيانًا'], ['rarely', 'نادرًا']] },
  { id: 'where', q: 'أين تراجع عادةً؟', multi: true, options: [['home', 'في البيت', 'home'], ['library', 'في المكتبة', 'book'], ['cafe', 'في مقهى', 'drop'], ['faculty', 'في الكلية', 'archive'], ['friends', 'مع زملاء', 'friends']] },
  { id: 'free', q: 'متى تكون متفرغًا للمراجعة؟', grid: true },
  { id: 'hours', q: 'كم ساعة تستطيع أن تراجع في اليوم؟', options: [['1', 'أقل من ساعة'], ['2', 'ساعة إلى ساعتين'], ['3', '2 إلى 3 ساعات'], ['4', 'أكثر من 3 ساعات']] },
  { id: 'best', q: 'متى تركّز أكثر؟', options: [['morning', 'الصباح'], ['afternoon', 'بعد الظهر'], ['evening', 'المساء'], ['night', 'الليل']] },
  { id: 'focus', q: 'كم من الوقت تركّز دون توقف؟', options: [['25', '25 دقيقة'], ['45', '45 دقيقة'], ['60', 'ساعة'], ['90', 'ساعة ونصف']] },
  { id: 'level', q: 'ما مستواك في كل مادة؟', levels: true },
  { id: 'hard', q: 'ما المواد الصعبة عليك؟', subjects: true },
  { id: 'company', q: 'تحب المراجعة وحدك أم مع زملاء؟', options: [['alone', 'وحدي'], ['friends', 'مع زملاء'], ['both', 'كلاهما']] },
  { id: 'chapters', q: 'أين وصلت في كل مادة؟', chapters: true },
];

export const PERIODS = [
  ['morning', 'صباحًا', 9 * 60],
  ['afternoon', 'بعد الظهر', 15 * 60],
  ['evening', 'مساءً', 18 * 60],
  ['night', 'ليلًا', 21 * 60],
];
// Saturday first, the week as it is lived here. JavaScript's getDay(): 0 Sunday.
export const WEEK = [[6, 'السبت'], [0, 'الأحد'], [1, 'الاثنين'], [2, 'الثلاثاء'], [3, 'الأربعاء'], [4, 'الخميس'], [5, 'الجمعة']];
export const LEVELS = [['weak', 'ضعيف'], ['average', 'متوسط'], ['good', 'جيد'], ['excellent', 'ممتاز']];
export const STATES = [['mastered', 'أتقنته'], ['some', 'راجعته قليلًا'], ['none', 'لم أراجعه'], ['later', 'لم يُدرَّس بعد']];

const HOURS = { 1: 50, 2: 100, 3: 155, 4: 210 };     // minutes a day, breaks included
const GAP = 10;                                     // a break between two sessions
const FINAL_DAYS = 5;                               // the last days: QCM and mock exams
const LEVEL_WEIGHT = { weak: 1.5, average: 1.2, good: 1, excellent: 0.8 };

/** A date as YYYY-MM-DD, in the phone's own day. */
export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
};
const weekday = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
export const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Days left before the exams, today not counted. */
export const daysLeft = (today = dayKey(new Date())) => {
  const a = new Date(`${today}T00:00:00`); const b = new Date(`${EXAM_DATE}T00:00:00`);
  return Math.max(0, Math.round((b - a) / 86400000));
};

/**
 * Every unit of work, from the subjects and where the student is in each
 * lecture. `subjects`: [{ id, name, lectures: [{ fid, n, title, w }] }]; `w` is
 * how much work a lecture needs (lib/plan-weights.json): 1 heavy, -1 light.
 * `tight`: one session a lecture, when time is too short for more.
 */
export function unitsOf(subjects, answers, tight = false) {
  const chapters = answers.chapters || {};
  const level = answers.level || {};
  const hard = new Set(answers.hard || []);
  const rarely = answers.attend === 'rarely';
  const units = [];
  for (const s of subjects) {
    const weight = (LEVEL_WEIGHT[level[s.id]] || 1) * (hard.has(s.id) ? 1.2 : 1);
    for (const l of s.lectures) {
      const state = chapters[l.fid] || 'none';
      const base = { subject: s.id, fid: l.fid, n: l.n, title: l.title, weight, later: state === 'later' };
      // A lecture not yet worked on is learnt first — twice over for a weak
      // subject, or for somebody who rarely goes to the lecture itself.
      if (state !== 'mastered') {
        const parts = tight || state === 'some' || l.w < 0 ? 1 : (weight >= 1.5 || rarely ? 2 : 1) + (l.w > 0 ? 1 : 0);
        for (let p = 1; p <= parts; p++) units.push({ ...base, id: `${l.fid}:learn${p}`, kind: 'learn', part: p, of: parts });
      }
      units.push({ ...base, id: `${l.fid}:qcm`, kind: 'qcm' });
    }
    units.push({ subject: s.id, id: `${s.id}:exam`, kind: 'exam', title: s.name, weight, final: true });
  }
  return units;
}

/** The free slots of one day: start minutes, best period first. */
function slotsOf(key, answers, from = 0) {
  const free = answers.free || {};
  const len = Number(answers.focus) || 45;
  const budget = HOURS[answers.hours] || 100;
  const periods = PERIODS.filter(([p]) => free[`${weekday(key)}:${p}`]);
  if (!periods.length) return [];
  const want = Math.max(1, Math.floor((budget + GAP) / (len + GAP)));
  // The best period gets the first sessions — the hard work goes there.
  periods.sort((a, b) => (b[0] === answers.best) - (a[0] === answers.best));
  const per = Math.ceil(want / periods.length);
  const slots = [];
  for (const [p, , start] of periods) {
    for (let i = 0; i < per && slots.length < want; i++) {
      const at = start + i * (len + GAP);
      if (at >= from) slots.push({ at, len, period: p, best: p === answers.best });
    }
  }
  return slots;
}

/**
 * The plan from today to the day before the exams.
 * `state`: { answers, done: [{ u, d }], edits: { [unitId]: { off } | { d, at, len } } }.
 * Returns { days: { [key]: [session] }, left: units that did not fit }.
 * Every lecture comes before any is studied twice: a plan some lecture falls
 * out of is laid out again with one session each.
 */
export function layOut(subjects, state, now = new Date()) {
  const plan = lay(subjects, state, now, false);
  return plan.left.some((u) => u.kind === 'learn') ? lay(subjects, state, now, true) : plan;
}

function lay(subjects, state, now, tight) {
  const { answers = {}, done = [], edits = {} } = state;
  const today = dayKey(now);
  const last = addDays(EXAM_DATE, -1);
  const names = new Map(subjects.map((s) => [s.id, s.name]));
  const doneIds = new Set(done.map((x) => x.u));
  const days = {};
  const put = (key, s) => { (days[key] ||= []).push(s); };

  // What is finished stays where it was done, as history.
  const all = unitsOf(subjects, answers, tight);
  const byId = new Map(unitsOf(subjects, answers).map((u) => [u.id, u]));
  for (const x of done) {
    const u = byId.get(x.u) || (edits[x.u]?.custom ? { id: x.u, ...edits[x.u] } : null);
    if (u) put(x.d, { ...u, subjectName: names.get(u.subject) || u.subjectName, at: x.at ?? null, len: x.len ?? null, done: true });
  }

  // What the student placed by hand, where they placed it.
  const pinned = new Set();
  for (const [id, e] of Object.entries(edits)) {
    if (e.off) { pinned.add(id); continue; }
    if (!e.d || doneIds.has(id)) continue;
    const u = byId.get(id) || (e.custom ? { id, ...e } : null);
    if (!u || e.d < today) continue;
    pinned.add(id);
    put(e.d, { ...u, subjectName: names.get(u.subject) || u.subjectName, at: e.at, len: e.len, pinned: true });
  }

  // The rest, in the course's order, subjects taken in turn — a weak subject
  // more often — and a lecture not taught yet after the ones that were.
  const open = all.filter((u) => !doneIds.has(u.id) && !pinned.has(u.id));
  const queues = new Map();
  for (const u of open.filter((x) => !x.final)) {
    if (!queues.has(u.subject)) queues.set(u.subject, { learn: [], later: [], credit: 0, weight: u.weight });
    const q = queues.get(u.subject);
    if (u.kind === 'learn') (u.later ? q.later : q.learn).push(u);
  }
  // A lecture's QCM comes two days after it was learnt (or at once, if it
  // was already learnt), never the same evening.
  const qcmReady = new Map();
  for (const u of open.filter((x) => x.kind === 'qcm')) {
    if (open.some((x) => x.fid === u.fid && x.kind === 'learn')) { qcmReady.set(u.id, { u, from: null }); continue; }
    // Learnt on a day the student chose by hand: two days after that.
    const moved = all.filter((x) => x.fid === u.fid && x.kind === 'learn' && !doneIds.has(x.id) && edits[x.id]?.d)
      .map((x) => edits[x.id].d).sort().pop();
    if (moved) { qcmReady.set(u.id, { u, from: addDays(moved < today ? today : moved, 2) }); continue; }
    // Learnt already: two days after the day it was finished, or now if it
    // was learnt before the plan (mastered, or revised a little).
    const when = done.filter((x) => x.u.startsWith(`${u.fid}:learn`)).map((x) => x.d).sort().pop();
    qcmReady.set(u.id, { u, from: when ? addDays(when, 2) : today });
  }
  const finals = open.filter((u) => u.final);

  // Smooth weighted round-robin: each subject in turn, a weight of 1.5 coming
  // up three times for every two of a weight of 1, never twice in a row more
  // than it must. What has been taught comes first in every subject.
  const nextLearn = () => {
    const live = [...queues.values()].filter((q) => q.learn.length || q.later.length);
    if (!live.length) return null;
    const taught = live.filter((q) => q.learn.length);
    const pool = taught.length ? taught : live;
    let best = null;
    for (const q of pool) { q.credit += q.weight; if (!best || q.credit > best.credit) best = q; }
    best.credit -= pool.reduce((n, q) => n + q.weight, 0);
    return (best.learn.length ? best.learn : best.later).shift();
  };

  // Time left once every lecture has been learnt and tested is not left
  // empty: a second round of QCM, lecture by lecture, weakest subjects first.
  const rounds = subjects.map((s) => ({ s, i: 0, credit: 0, weight: open.find((u) => u.subject === s.id)?.weight
    || (LEVEL_WEIGHT[(answers.level || {})[s.id]] || 1) })).filter((r) => r.s.lectures.length);
  const nextReview = () => {
    if (!rounds.length) return null;
    let best = null;
    for (const r of rounds) { r.credit += r.weight; if (!best || r.credit > best.credit) best = r; }
    best.credit -= rounds.reduce((n, r) => n + r.weight, 0);
    const l = best.s.lectures[best.i++ % best.s.lectures.length];
    return { subject: best.s.id, id: `${l.fid}:review${Math.ceil(best.i / best.s.lectures.length)}`, kind: 'review', fid: l.fid, n: l.n, title: l.title };
  };

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const finalFrom = addDays(EXAM_DATE, -FINAL_DAYS);
  for (let key = today; key <= last; key = addDays(key, 1)) {
    // A slot already used — by a session done today or one placed by hand —
    // is not offered again.
    const taken = (days[key] || []).length;
    const slots = slotsOf(key, answers, key === today ? nowMin + 15 : 0).slice(taken);
    const final = key >= finalFrom;
    const placed = [];
    for (const slot of slots) {
      let u = null;
      const ready = [...qcmReady.values()].filter((r) => r.from && r.from <= key);
      if (final) {
        // The last days: a mock exam of each subject, then what is still
        // waiting, then the second round.
        u = finals.shift() || (tight && nextLearn()) || ready[0]?.u || nextLearn();
      } else {
        // Learn, with a QCM whose two days are up in every other place.
        if (ready.length && !(tight && hasLearn(queues)) && (placed.length % 2 === 1 || !hasLearn(queues))) u = ready[0].u;
        if (!u) u = nextLearn();
        if (!u && ready.length) u = ready[0].u;
      }
      if (!u) u = nextReview();
      if (!u) break;
      if (u.kind === 'qcm') qcmReady.delete(u.id);
      if (u.kind === 'learn' && u.part === u.of) {
        const r = qcmReady.get(`${u.fid}:qcm`);
        if (r) r.from = addDays(key, 2);
      }
      placed.push({ ...u, subjectName: names.get(u.subject), at: slot.at, len: slot.len });
    }
    for (const s of placed) put(key, s);
  }

  for (const k of Object.keys(days)) days[k].sort((a, b) => (a.at ?? -1) - (b.at ?? -1));
  const left = [
    ...[...queues.values()].flatMap((q) => [...q.learn, ...q.later]),
    ...[...qcmReady.values()].map((r) => r.u),
    ...finals,
  ];
  return { days, left };
}

const hasLearn = (queues) => [...queues.values()].some((q) => q.learn.length || q.later.length);

/** Where a session leads: the lecture, its subject's QCM, the mock exam. */
export const hrefOf = (s) => (s.kind === 'learn' ? `/file/${s.fid}`
  : s.kind === 'qcm' ? `/quiz/${s.subject}`
  : s.kind === 'exam' ? `/examen/${s.subject}`
  : s.fid ? `/file/${s.fid}` : null);
