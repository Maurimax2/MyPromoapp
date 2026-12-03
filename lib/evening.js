// The evening message: a short question about the student's own studying.
//
// Owner, 2026-12-03: announcements are bad notifications («did you study
// today?», «how much?», «did you finish the semester's program?»). So the title
// is always a question somebody could have typed, with their name when it
// reads well, and the body is a fact of theirs: a lecture, a number, a friend.
// Nothing is made up: a question whose fact is missing is not in the list.
//
// Every situation has several wordings and they take turns, so the same words
// never come twice running, and two friends do not get the same one. Nothing is
// gendered — «درست», «عندك», «نبدأ», never an imperative or «تدرس»: half the
// promo are women and the app does not ask.
//
// Pure, so it can be read and tested alone (.claude/eve.mjs).

import { EXAM_DATE, hhmm } from './plan-core.js';
import { LECTURE } from './timetable-core.js';

const COUNTDOWN = new Set([60, 30, 14, 7, 3, 1]);
// Away for a while: asked after on these days, then on Saturdays only.
const AWAY = new Set([4, 7, 10, 14]);

const count = (one, two, few, many) => (n) => (n === 1 ? one : n === 2 ? two
  : n % 100 >= 3 && n % 100 <= 10 ? `${n} ${few}` : n % 100 >= 11 ? `${n} ${many}` : `${n} ${one.split(' ')[0]}`);
const days = count('يوم واحد', 'يومان', 'أيام', 'يومًا');
const ago = count('يوم واحد', 'يومين', 'أيام', 'يومًا');

const cut = (s, n = 140) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const named = (s) => [s.subName || s.module, s.title].filter(Boolean).join(' — ');
const open = (s) => (s.fid ? `/file/${s.fid}` : s.sub ? `/archive/${s.sub}` : '/timetable');
const dayNo = (d) => Math.round(Date.parse(`${d}T00:00:00Z`) / 86400000);
const spread = (id) => [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

/** The day after `today`, as the planning writes it. */
export const dayAfter = (today) => new Date((dayNo(today) + 1) * 86400000).toISOString().slice(0, 10);

/** The name a friend would use, or nothing when there is no such thing. */
export function firstName(full) {
  const w = String(full || '').trim().split(/\s+/)[0] || '';
  if (w.length < 3 || !/^[\p{L}'’-]+$/u.test(w)) return '';
  return /^\p{Script=Latin}/u.test(w) ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w;
}

/**
 * @param {object} of
 * @param {string} of.id        whose it is: what their list starts from
 * @param {string} of.today     YYYY-MM-DD
 * @param {string} [of.name]    their full name
 * @param {boolean} [of.studied] they studied today
 * @param {number} [of.done]    questions answered and lectures opened today
 * @param {number|null} [of.away] days since they last studied; null: never
 * @param {number} [of.streak]  days in a row, when it ends tonight
 * @param {number} [of.week]    days studied out of the last seven
 * @param {string} [of.friend]  a friend who studied today
 * @param {object[]} [of.plan]  tonight's sessions of their own program, not done
 * @param {object[]} [of.planning] the year's sessions, today's and tomorrow's linked
 */
export function eveningMessage({
  id = '', today, name = '', studied = false, done = 0, away = null, streak = 0,
  week = 0, friend = '', plan = [], planning = [],
}) {
  const who = firstName(name);
  // A title that opens on a Latin name would be laid out left to right.
  // Their name two evenings in three: every evening, it is a robot's.
  const turn = dayNo(today) + spread(id);
  const ask = (q) => `\u200F${who && turn % 3 ? `${who}، ${q}` : q}`;
  const pick = (list, n = turn) => list[n % list.length];
  const msg = (kind, title, body, url) => ({ kind, title, body: cut(body), url, tag: 'remind' });
  const left = dayNo(EXAM_DATE) - dayNo(today);
  const lecture = (d) => planning.find((s) => s.date === d && s.kind === 'course' && s.title);
  const had = lecture(today);
  const next = planning.find((s) => s.date === dayAfter(today) && LECTURE.has(s.kind) && s.title);

  if (left === 1) return msg('exam', ask('كل شيء جاهز للغد؟'), 'نظرة أخيرة على أخطائك، ثم نوم مبكر. بالتوفيق', '/review');
  if (COUNTDOWN.has(left)) return msg('exam', ask('أين وصلت في البرنامج؟'), `باقي ${days(left)} على الامتحانات`, '/study');

  if (plan.length) {
    const s = plan[0];
    return msg('plan', ask(pick(['نبدأ جلسة الليلة؟', 'جلسة الليلة في موعدها؟', 'كل شيء جاهز للجلسة؟', 'نلتزم بالبرنامج الليلة؟', 'معنا الليلة؟'])),
      `${hhmm(s.at)} · ${[s.subjectName, s.title].filter((x, i, a) => x && a.indexOf(x) === i).join(' — ')}`, '/plan');
  }

  if (studied) {
    // They did the work: the question is how much, and only with a number.
    if (done >= 3) {
      const goal = Math.ceil((done + 3) / 10) * 10;
      const n = `${done} بين أسئلة ومحاضرات`;
      const [q, say] = pick([
        ['كم درست اليوم؟', `عندنا ${n}. نكملها ${goal}؟`],
        ['تعبت أم نكمل؟', `${n} حتى الآن. باقي ${goal - done} على ${goal}`],
        [`نصل إلى ${goal} الليلة؟`, `وصلت إلى ${n}`],
        ['ما أصعب شيء درسته اليوم؟', 'مراجعة ثانية قبل النوم تثبّته'],
        ['يوم جيد، نزيد قليلًا؟', `${n} حتى الآن`],
      ]);
      return msg('daily', ask(q), say, '/study');
    }
    return had ? msg('daily', ask(pick(['ماذا بقي في رأسك من درس اليوم؟', 'درس اليوم ثبت؟', 'نختبر درس اليوم؟'])), named(had), open(had)) : null;
  }

  // Gone for a few days: asked after, not every evening.
  if (away != null && away >= 4) {
    const saturday = new Date(`${today}T12:00:00Z`).getUTCDay() === 6;
    if (!AWAY.has(away) && !(away > 14 && saturday)) return null;
    const since = `آخر مراجعة قبل ${ago(away)}`;
    const exams = left > 0 ? `باقي ${days(left)} على الامتحانات` : 'محاضرة واحدة تكفي للعودة';
    const [q, say] = pick([
      ['أين اختفيت؟', `${since}، و${exams}`],
      ['كل شيء بخير؟', `${since}. نرجع بمحاضرة واحدة؟`],
      ['من أين نكمل؟', exams],
      ['ما زلت معنا؟', since],
      ['اشتقنا لك. نبدأ من جديد؟', 'عشر دقائق، لا أكثر'],
      ['الدراسة بدونك؟', `${since}، و${exams}`],
      ['نسيت شيئًا؟', since],
      ['نرجع الليلة؟', exams],
    ]);
    return msg('daily', ask(q), say, '/study');
  }

  if (streak >= 3) {
    const run = `🔥 ${days(streak)} دون انقطاع`;
    const [q, say] = pick([
      ['تتوقف السلسلة الليلة؟', `${run}. سؤال واحد يكفي لتستمر`],
      [`نصل إلى اليوم ${streak + 1}؟`, run],
      ['نسيت شيئًا اليوم؟', `${run}، والليلة تنتهي`],
      [`تضيع ${days(streak)} الليلة؟`, 'سؤال واحد ينقذها 🔥'],
      ['باقي ساعات. نلحق؟', run],
    ]);
    return msg('streak', ask(q), say, '/study');
  }

  // One evening a plain question, the next one about something of today's.
  const half = Math.floor(turn / 2);
  const exams = left > 0 && `باقي ${days(left)} على الامتحانات`;
  const plain = [
    ['درست اليوم؟', 'لا؟ عشر دقائق قبل النوم تكفي'],
    exams && ['هل أنهيت برنامج السمستر؟', exams],
    ['أي مادة تخيفك أكثر؟', 'نبدأ بها الليلة، ولو بمحاضرة واحدة'],
    ['كم يومًا درست هذا الأسبوع؟', week ? `نحن حسبنا ${week} من 7` : 'الليلة يصبح العدد واحدًا'],
    ['بصراحة، درست اليوم؟', 'الجواب بيننا'],
    exams && ['ولو كان الامتحان غدًا؟', exams],
    ['نتفق على محاضرة واحدة؟', 'واحدة فقط، ثم راحة'],
    ['الليلة أم غدًا؟', '«غدًا» قلناها أمس'],
    ['عشرة أسئلة قبل النوم؟', 'خمس دقائق لا أكثر'],
    exams && ['كم مادة بقيت عليك؟', exams],
    ['ماذا تعلمت اليوم؟', 'ما زال في اليوم وقت لشيء جديد'],
    ['الهاتف في يدك. والدرس؟', 'محاضرة واحدة، ثم نعود للفيديوهات'],
    ['أين وصلت في الدروس؟', 'نكمل من آخر محاضرة'],
    ['شاي ومحاضرة؟', 'الليلة مناسبة لهما'],
  ].filter(Boolean);
  if (turn % 2 === 0) {
    const [q, say] = pick(plain, half);
    return msg('daily', ask(q), say, '/study');
  }

  const kinds = [
    had && ((n) => msg('daily', ask(pick(['راجعت درس اليوم؟', 'فهمت درس اليوم؟', 'درس اليوم كان واضحًا؟', 'كم بقي في رأسك من درس اليوم؟'], n)), named(had), open(had))),
    friend && ((n) => msg('daily', `\u200F${pick([`${friend} في المراجعة اليوم. وأنت؟`, `المراجعة بدأت عند ${friend}. وعندك؟`, `الدور بعد ${friend} عليك؟`], n)}`, 'سؤال واحد يكفي للّحاق', '/study')),
    next && ((n) => msg('daily', ask(pick(['نحضّر درس الغد؟', 'ماذا عندنا غدًا؟', 'نظرة سريعة على درس الغد؟'], n)), `${next.start} · ${named(next)}`, open(next))),
  ].filter(Boolean);
  if (kinds.length) return pick(kinds, half)(Math.floor(half / kinds.length));
  const [q, say] = pick([
    ['عندك عشر دقائق؟', 'محاضرة واحدة الليلة أخفّ من ثلاث غدًا'],
    ['ما خطة الليلة؟', 'اقتراحنا: محاضرة ثم أسئلتها'],
    ['نبدأ بالأصعب؟', 'بعده كل شيء أسهل'],
    ['مراجعة خفيفة؟', 'عشر دقائق من أسهل مادة'],
  ], half);
  return msg('daily', ask(q), say, '/study');
}
