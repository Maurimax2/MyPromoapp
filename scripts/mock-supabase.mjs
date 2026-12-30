// A stand-in for Supabase, so the panel can be driven before it is shipped.
//
// Not a database — an in-memory answer to the handful of PostgREST and auth
// calls the panel makes. It exists because everything in this project was
// being compiled and eyeballed rather than clicked, and "the button does
// nothing" is exactly the class of bug that only shows up when you click.
//
//   node scripts/mock-supabase.mjs &
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 ... npx next dev

import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const PORT = Number(process.env.MOCK_PORT || 54321);

// Every read made slow, on purpose. A loading screen cannot be looked at on a
// database that answers in a millisecond, so there was no way to tell a
// skeleton that works from one that never renders:
//
//   MOCK_DELAY=2500 npm run mock
//
// which is roughly what the real thing costs a phone on mobile data.
const DELAY = Number(process.env.MOCK_DELAY || 0);
let nextId = 1000;
const id = () => ++nextId;

const USER = { id: 'u-owner', email: 'owner@unem.mr' };

// Who the token belongs to.
//
// It used to be whoever the constant said, which meant the app could only
// ever be driven as the owner — and the whole gate (a new account is
// `pending` and reads nothing until somebody approves it) could not be
// walked through end to end. The token now carries the id, so signing in as
// a second person is signing in as a second person.
const tokenFor = (uid) => `mock.${uid}`;
const whoIs = (req) => {
  const raw = String(req.headers.authorization || '').replace(/^Bearer /i, '');
  const uid = raw.startsWith('mock.') ? raw.slice(5) : null;
  const known = [...db.profiles, ...db.authUsers].find((p) => p.id === uid);
  return known ? { id: known.id, email: known.email, user_metadata: {} } : USER;
};

// Days relative to today, so a streak in the seed is a streak today.
const back = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const run = (person, promo, from, to, skip = []) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  .filter((n) => !skip.includes(n)).map((n) => ({ person, promo, day: back(n), n: 1 + ((n * 7) % 5) }));

const db = {
  // habits.sql. The owner has twelve days with one missed day in the middle,
  // forgiven by the freeze the first seven earned.
  study_days: [
    ...run('u-owner', 'pcem2', 0, 12, [2]),
    ...run('u-3', 'pcem2', 0, 2),
    ...run('u-4', 'pcem2', 1, 20),
  ],
  daily_answers: [],
  // push.sql. The owner is friends with Sidi, has been asked by Aichetou,
  // and has asked Fatimetou — one of each state, on the first screen.
  friends: [
    { a: 'u-3', b: 'u-owner', created_at: '2026-09-10T10:00:00Z', accepted_at: '2026-09-10T11:00:00Z' },
    { a: 'u-4', b: 'u-owner', created_at: '2026-09-20T10:00:00Z', accepted_at: null },
    { a: 'u-owner', b: 'u-6', created_at: '2026-09-21T10:00:00Z', accepted_at: null },
  ],
  push_devices: [],
  // blocks.sql
  blocks: [],
  // activity.sql
  presence: [],
  app_opens: [],
  activity: [],
  feedback_visits: [],
  push_prefs: [],
  push_log: [],
  announcements: [],
  profiles: [
    { id: 'u-owner', email: 'owner@unem.mr', username: 'mohamed', full_name: 'محمد', promo: 'pcem2',
      matricule: 'D04458', role: 'owner', status: 'approved', created_at: '2026-09-01' },
    { id: 'u-1', email: 'mohamedvall@gmail.com', username: null, full_name: 'Mohamed Vall', promo: null,
      matricule: null, role: 'student', status: 'pending', created_at: '2026-09-04' },
    { id: 'u-2', email: 'aichetou.b@gmail.com', username: null, full_name: null, promo: null,
      matricule: null, role: 'student', status: 'pending', created_at: '2026-09-04' },
    { id: 'u-3', email: 'sidi@gmail.com', username: 'sidi.ahmed', full_name: 'Sidi Ahmed', promo: 'pcem2',
      matricule: 'D04102', role: 'editor', status: 'approved', created_at: '2026-09-02' },
    // The rest of the promo, so الترتيب has a podium to draw and a list under it.
    { id: 'u-4', email: 'aichetou.ely@gmail.com', username: 'aichetou', full_name: 'Aichetou Mint Ely', promo: 'pcem2',
      matricule: 'D04211', role: 'student', status: 'approved', created_at: '2026-09-02' },
    { id: 'u-5', email: 'lemine.m@gmail.com', username: 'lemine', full_name: 'Mohamed Lemine', promo: 'pcem2',
      matricule: 'D04377', role: 'student', status: 'approved', created_at: '2026-09-03' },
    { id: 'u-6', email: 'fatimetou.s@gmail.com', username: 'fatimetou', full_name: 'Fatimetou Sidi', promo: 'pcem2',
      matricule: 'D04520', role: 'student', status: 'approved', created_at: '2026-09-03' },
    { id: 'u-7', email: 'ahmedou.salem@gmail.com', username: 'ahmedou.salem', full_name: 'Ahmedou Salem', promo: 'pcem2',
      matricule: 'D04390', role: 'student', status: 'approved', created_at: '2026-09-05' },
    // A member from before usernames: asked to choose one, once.
    { id: 'u-8', email: 'old.member@gmail.com', username: null, full_name: 'Old Member', promo: 'pcem2',
      matricule: 'D04999', role: 'student', status: 'approved', created_at: '2026-08-20' },
    // A dental first-year, approved: studies PCEM1's programme all year.
    { id: 'u-9', email: 'dent1@gmail.com', username: 'khadija.d', full_name: 'Khadija Dental', promo: 'pced1',
      matricule: null, role: 'student', status: 'approved', created_at: '2026-09-10' },
    // An approved first-year with a real UUID: Supabase's admin API refuses any
    // other id, so a temporary password can only be tried on this one.
    { id: '5f1c2a9e-3b7d-4c11-9e2a-7d0b6c1e4f20', email: 'first.year@gmail.com', username: 'cheikh.m',
      full_name: 'Cheikh Med', promo: 'pcem1', matricule: null, role: 'student', status: 'approved',
      created_at: '2026-10-02' },
    // A pharmacy first-year, waiting: no number, a WhatsApp number instead.
    { id: 'u-10', email: 'pharma1@gmail.com', username: 'moussa.p', full_name: 'Moussa Pharma', promo: 'pcep1',
      matricule: null, role: 'student', status: 'pending', created_at: '2026-09-22' },
  ],
  // First-years' WhatsApp numbers — staff and the person only (accounts.sql).
  profile_private: [
    { id: 'u-10', phone: '+22236123456', updated_at: '2026-09-22T10:00:00Z' },
    { id: '5f1c2a9e-3b7d-4c11-9e2a-7d0b6c1e4f20', phone: '+22220000001', updated_at: '2026-10-02T10:00:00Z' },
  ],
  promos: [
    { id: 'pcem1', name: 'PCEM1', label: 'السنة الأولى', badge: '#8B5CF6', position: 1, indexed: false, track: 'medicine', year: 1, reads_from: null, reads_semesters: null },
    { id: 'pcem2', name: 'PCEM2', label: 'السنة الثانية', badge: '#6B21B5', position: 2, indexed: true, track: 'medicine', year: 2, reads_from: null, reads_semesters: null },
    { id: 'dcem1', name: 'DCEM1', label: 'السنة الثالثة', badge: '#F97316', position: 3, indexed: false, track: 'medicine', year: 3, reads_from: null, reads_semesters: null },
    { id: 'dcem2', name: 'DCEM2', label: 'السنة الرابعة', badge: '#C2410C', position: 4, indexed: false, track: 'medicine', year: 4, reads_from: null, reads_semesters: null },
    { id: 'dcem3', name: 'DCEM3', label: 'السنة الخامسة', badge: '#7C3AED', position: 5, indexed: false, track: 'medicine', year: 5, reads_from: null, reads_semesters: null },
    { id: 'dcem4', name: 'DCEM4', label: 'السنة السادسة', badge: '#9A3412', position: 6, indexed: false, track: 'medicine', year: 6, reads_from: null, reads_semesters: null },
    { id: 'pcep1', name: 'PCEP1', label: 'صيدلة — السنة الأولى', badge: '#14555F', position: 11, indexed: false, track: 'pharmacy', year: 1, reads_from: 'pcem1', reads_semesters: ['S1'] },
    { id: 'pced1', name: 'PCED1', label: 'طب الأسنان — السنة الأولى', badge: '#8A6A14', position: 21, indexed: false, track: 'dental', year: 1, reads_from: 'pcem1', reads_semesters: ['S1', 'S2'] },
    { id: 'pcep2', name: 'PCEP2', label: 'صيدلة — السنة الثانية', badge: '#1C6B6F', position: 12, indexed: false, track: 'pharmacy', year: 2, reads_from: null, reads_semesters: null },
    { id: 'dcep1', name: 'DCEP1', label: 'صيدلة — السنة الثالثة', badge: '#0F4A55', position: 13, indexed: false, track: 'pharmacy', year: 3, reads_from: null, reads_semesters: null },
    { id: 'dcep2', name: 'DCEP2', label: 'صيدلة — السنة الرابعة', badge: '#2A7A72', position: 14, indexed: false, track: 'pharmacy', year: 4, reads_from: null, reads_semesters: null },
    // No FMPOS programme yet: it reads the Tunisian one (lib/modules/tn-dcep3.js).
    { id: 'dcep3', name: 'DCEP3', label: 'صيدلة — السنة الخامسة', badge: '#3D6B4F', position: 15, indexed: false, track: 'pharmacy', year: 5, reads_from: null, reads_semesters: null },
    { id: 'pced2', name: 'PCED2', label: 'طب الأسنان — السنة الثانية', badge: '#9A7A22', position: 22, indexed: false, track: 'dental', year: 2, reads_from: null, reads_semesters: null },
    { id: 'dced1', name: 'DCED1', label: 'طب الأسنان — السنة الثالثة', badge: '#6E5410', position: 23, indexed: false, track: 'dental', year: 3, reads_from: null, reads_semesters: null },
  ],
  modules: [
    { id: 'anatomie', promo: 'pcem2', semester: 'S1', name: 'ANATOMIE', icon: 'person', tint: 'purple', professors: [], position: 0 },
    { id: 'biochimie', promo: 'pcem2', semester: 'S1', name: 'BIOCHIMIE', icon: 'flask', tint: 'orange', professors: [], position: 1 },
    { id: 'biophysique', promo: 'pcem2', semester: 'S2', name: 'BIOPHYSIQUE', icon: 'atom', tint: 'purple', professors: [], position: 2 },
    { id: 'embryologie', promo: 'pcem2', semester: 'S1', name: 'EMBRYOLOGIE', icon: 'baby', tint: 'purple', professors: [], position: 3 },
    { id: 'histologie', promo: 'pcem2', semester: 'S1', name: 'HISTOLOGIE', icon: 'micro', tint: 'purple', professors: [], position: 4 },
    // A subject taught across both semesters, which is two rows and one
    // subject: الرئيسية draws it once, and its screen carries the switch.
    { id: 'anatomie-s2', promo: 'pcem2', semester: 'S2', name: 'ANATOMIE S2', icon: 'person', tint: 'purple', professors: [], position: 6 },
    // DCEM1, added through the panel rather than migrated from lib/data.js.
    { id: 'semio', promo: 'dcem1', semester: 'S1', name: 'SEMIOLOGIE', icon: 'person', tint: 'purple', professors: [], position: 0 },
    { id: 'physiologie-s1', promo: 'pcem2', semester: 'S1', name: 'PHYSIOLOGIE S1', icon: 'atom', tint: 'purple', professors: [], position: 7 },
    { id: 'physiologie-s2', promo: 'pcem2', semester: 'S2', name: 'PHYSIOLOGIE S2', icon: 'atom', tint: 'purple', professors: [], position: 8 },
    // No banner drawn for this one, so the tinted-block fallback is on screen
    // too rather than only in the code.
    { id: 'anatomie-pathologique', promo: 'pcem2', semester: 'S2', name: 'ANATOMIE PATHOLOGIQUE', icon: 'micro', tint: 'orange', professors: [], position: 5 },
    // DCEM1 as it was actually catalogued: SEMIOLOGIE entered as one subject
    // per system. It is one subject and those are its chapters, which is what
    // the merge in the panel is for — deleting them would take their files.
    { id: 'semiologie', promo: 'dcem1', semester: 'S1', name: 'SEMIOLOGIE CARDIOLOGIQUE', icon: 'book', tint: 'purple', professors: [], position: 0 },
    { id: 'semiologie-respiratoire', promo: 'dcem1', semester: 'S1', name: 'SEMIOLOGIE RESPIRATOIRE', icon: 'book', tint: 'purple', professors: [], position: 1 },
    { id: 'semiologie-digestive', promo: 'dcem1', semester: 'S1', name: 'SEMIOLOGIE DIGESTIVE', icon: 'book', tint: 'purple', professors: [], position: 2 },
    { id: 'semiologie-neurologique', promo: 'dcem1', semester: 'S1', name: 'SEMIOLOGIE NEUROLOGIQUE', icon: 'book', tint: 'purple', professors: [], position: 3 },
    { id: 'pharmacologie', promo: 'dcem1', semester: 'S1', name: 'PHARMACOLOGIE', icon: 'flask', tint: 'orange', professors: [], position: 4 },
  ],
  chapters: [
    { id: 1, module: 'anatomie', title: 'Tête et cou', subtitle: null, position: 0 },
    { id: 2, module: 'semio', title: 'Sémiologie générale', subtitle: null, position: 0 },
  ],
  documents: [
    { id: 1, module: 'anatomie', chapter: 1, where_shown: 'archive', section: 'lecture', n: '4',
      title: 'Ostéologie du crâne', prof: null, year: 2021, ext: 'PDF', bytes: 8800000,
      drive_id: '1MockDriveIdAAAAAAAAAAAAAAAAAAAAA', published: true, position: 0 },
    { id: 2, module: 'anatomie', chapter: 1, where_shown: 'archive', section: 'lecture', n: '5',
      title: 'Les vaisseaux tête et cou', prof: null, year: null, ext: 'PDF', bytes: 12700000,
      drive_id: '1MockDriveIdBBBBBBBBBBBBBBBBBBBBB', published: true, position: 1 },
    // A subject added through the panel: no `n` on any row, and the positions
    // are the order somebody's file picker handed them over. This is DCEM1's
    // shape, and it is the case that made تصنيف الأسئلة report that a module
    // full of lectures had none. `Cours 10` before `Cours 2` is here on
    // purpose — string order gets that pair wrong.
    { id: 101, module: 'semio', chapter: 2, where_shown: 'archive', section: 'lecture', n: null,
      title: 'Cours 10 - Sémiologie neurologique', prof: null, year: null, ext: 'PDF',
      bytes: 3100000, drive_id: '1MockSemioJJJJJJJJJJJJJJJJJJJJJJJ', published: true, position: 0 },
    { id: 102, module: 'semio', chapter: 2, where_shown: 'archive', section: 'lecture', n: null,
      title: 'Cours 2 - Sémiologie cardiaque', prof: null, year: null, ext: 'PDF',
      bytes: 2600000, drive_id: '1MockSemioKKKKKKKKKKKKKKKKKKKKKKK', published: true, position: 1 },
    { id: 103, module: 'semio', chapter: 2, where_shown: 'archive', section: 'lecture', n: null,
      title: 'Cours 1 - Introduction à la sémiologie', prof: null, year: null, ext: 'PDF',
      bytes: 1900000, drive_id: '1MockSemioLLLLLLLLLLLLLLLLLLLLLLL', published: true, position: 2 },
    { id: 104, module: 'semio', chapter: 2, where_shown: 'archive', section: 'lecture', n: null,
      title: 'Cours 3 - Sémiologie respiratoire', prof: null, year: null, ext: 'PDF',
      bytes: 2400000, drive_id: '1MockSemioMMMMMMMMMMMMMMMMMMMMMMM', published: true, position: 3 },

    { id: 3, module: 'anatomie', chapter: null, where_shown: 'quiz', section: 'exam', n: null,
      title: 'Examen ANATOMIE 2021', prof: null, year: 2021, ext: 'PDF', bytes: 2100000,
      drive_id: '1MockDriveIdQcmTextPaperCCCCCCCCC', published: true, position: 0 },
    { id: 4, module: 'anatomie', chapter: null, where_shown: 'quiz', section: 'exam', n: null,
      title: 'Examen ANATOMIE 2025 (scan)', prof: null, year: 2025, ext: 'PDF', bytes: 2050000,
      drive_id: '1MockDriveIdScannedPaperDDDDDDDDD', published: true, position: 1 },
    // The lectures filed under the split semiology subjects. These are what a
    // delete would destroy and a merge has to carry across.
    { id: 5, module: 'semiologie', chapter: null, where_shown: 'archive', section: 'lecture', n: '1',
      title: "Sémiologie de l'insuffisance cardiaque", prof: null, year: null, ext: 'PDF', bytes: 3100000,
      drive_id: '1MockDriveIdSemioCardioAAAAAAAAA', published: true, position: 0 },
    { id: 6, module: 'semiologie-respiratoire', chapter: null, where_shown: 'archive', section: 'lecture', n: '1',
      title: 'La dyspnée', prof: null, year: null, ext: 'PDF', bytes: 2400000,
      drive_id: '1MockDriveIdSemioRespBBBBBBBBBBB', published: true, position: 0 },
    { id: 7, module: 'semiologie-respiratoire', chapter: null, where_shown: 'archive', section: 'lecture', n: '2',
      title: "Les syndromes pleuraux", prof: null, year: null, ext: 'PDF', bytes: 2600000,
      drive_id: '1MockDriveIdSemioRespCCCCCCCCCCC', published: true, position: 1 },
    { id: 8, module: 'semiologie-digestive', chapter: null, where_shown: 'archive', section: 'lecture', n: '1',
      title: "L'ictère", prof: null, year: null, ext: 'PDF', bytes: 1900000,
      drive_id: '1MockDriveIdSemioDigestDDDDDDDDD', published: true, position: 0 },
    { id: 9, module: 'semiologie-neurologique', chapter: null, where_shown: 'quiz', section: 'exam', n: null,
      title: 'Examen SEMIOLOGIE 2024', prof: null, year: 2024, ext: 'PDF', bytes: 1500000,
      drive_id: '1MockDriveIdSemioNeuroEEEEEEEEE', published: true, position: 0 },
  ],
  question_banks: [
    { id: 1, module: 'anatomie', document: 3, title: 'Examen ANATOMIE 2021', section: null, position: 0 },
    // A subject the bundled catalogue has never heard of, with questions
    // extracted in the panel. اختبر نفسك built its list from that catalogue,
    // so this is what it could never show.
    { id: 2, module: 'anatomie-pathologique', document: null, title: 'Examen ANAPATH 2024', section: null, position: 0 },
    { id: 3, module: 'semiologie-neurologique', document: 9, title: 'Examen SEMIOLOGIE 2024', section: null, position: 0 },
    // A DCEM1 QCM with several right answers, so the screen that draws one can
    // be looked at. The question is one of the bank's own.
    { id: 4, module: 'semio', document: null, title: 'Sémiologie — QCM', section: null, position: 0 },
  ],
  questions: [
    { id: 1, bank: 1, n: '1', stem: "Concernant les muscles masticateurs, quelle(s) proposition(s) est (sont) exacte(s) ?",
      options: ['Le temporal est innervé par le nerf mandibulaire', 'Le masséter est abaisseur', 'Le ptérygoïdien latéral est propulseur'],
      answer: [], why: null, source: 'paper', status: 'needs_answer' },
    // Five propositions, one or more right — the way FMPOS examines.
    { id: 2, bank: 1, n: '2', stem: "Concernant le nerf facial (VII) :",
      options: ['Il émerge du sillon bulbo-pontique', 'Il pénètre dans le méat acoustique interne',
        'Il sort du crâne par le foramen stylo-mastoïdien', 'Il innerve les muscles masticateurs', 'Il traverse le foramen ovale'],
      answer: [0, 1, 2], why: null, source: 'paper', status: 'published' },
    // Three more in the same paper, so a subject has enough questions to be
    // worth splitting: two belong to one lecture and one to another, which is
    // the whole point — a paper covers the course, a lecture does not.
    { id: 10, bank: 1, n: '3', stem: "Concernant l'artère carotide interne :",
      options: ['Elle naît de la bifurcation de la carotide commune', 'Elle traverse le canal carotidien',
        'Elle donne des branches collatérales au cou', 'Elle traverse le sinus caverneux', "Elle se termine en artère basilaire"],
      answer: [0, 1, 3], why: null, source: 'paper', status: 'published' },
    { id: 11, bank: 1, n: '4', stem: "Concernant l'artère vertébrale :",
      options: ["Elle naît de l'artère subclavière", 'Elle chemine dans les foramens transversaires',
        'Elle pénètre dans le crâne par le foramen magnum', "Elle donne l'artère ophtalmique",
        "Les deux artères vertébrales s'unissent en artère basilaire"],
      answer: [0, 1, 2, 4], why: null, source: 'paper', status: 'published' },
    { id: 12, bank: 1, n: '5', stem: "Concernant l'os pariétal :",
      options: ['C’est un os pair', 'Il appartient à la calvaria', 'Il présente le foramen magnum',
        "Il s'articule avec l'os frontal par la suture coronale", 'Il forme le pôle antérieur du crâne'],
      answer: [0, 1, 3], why: null, source: 'paper', status: 'published' },
    { id: 3, bank: 2, n: '1', stem: "L'adénocarcinome se développe à partir…",
      options: ['d\u2019un épithélium glandulaire', 'du tissu conjonctif', 'du muscle lisse'],
      answer: [0], why: null, source: 'paper', status: 'published' },
    { id: 4, bank: 2, n: '2', stem: 'La métaplasie est…',
      options: ['réversible', 'toujours maligne', 'une nécrose'],
      answer: [0], why: null, source: 'claude', status: 'published' },

    // The clinical years, which are not examined with propositions. One
    // answered off the correction sheet, one the model wrote itself and the
    // student is told so, one nobody has answered at all — which is the row
    // that has to stay out of اختبر نفسك and turn up in the panel's queue.
    { id: 5, bank: 3, n: '1', kind: 'qroc',
      stem: 'Citez trois signes cliniques du syndrome méningé.',
      options: [], answer: [],
      model_answer: 'Céphalées, raideur de nuque, vomissements en jet.',
      why: null, source: 'paper', status: 'published' },
    { id: 6, bank: 3, n: '2', kind: 'qroc',
      stem: 'Définissez l’aphasie de Broca.',
      options: [], answer: [],
      model_answer: 'Aphasie non fluente, à compréhension conservée, par atteinte du pied de F3 gauche.',
      why: null, source: 'claude', status: 'published' },
    { id: 7, bank: 3, n: '3', kind: 'qroc',
      stem: 'Décrivez la conduite à tenir devant une crise convulsive inaugurale.',
      options: [], answer: [], model_answer: null,
      why: null, source: 'paper', status: 'needs_answer' },

    { id: 20, bank: 4, n: '1',
      stem: 'Quelles sont les caractéristiques de la douleur de la colique hépatique simple ?',
      options: [
        "Douleur épigastrique et/ou HCD, violente, irradiant vers la pointe de l'omoplate droite et le rachis",
        'Durée de croissance rapide (max 15 à 60 min) et régression en 1 à 6h',
        'Entraînant une inhibition respiratoire',
        'Toujours calmée par la position allongée stricte sans aucun autre traitement',
      ],
      answer: [0, 1, 2], why: null, source: 'paper', status: 'published' },
  ],
  audit_log: [],
  // MyPromo Pro (supabase/pro.sql). The owner is Pro so the explanation can
  // be looked at; delete the row to see the lock a free student gets.
  exam_attempts: [],
  pro_requests: [],
  plans: [],
  pro: [{ user_id: 'u-owner', until: '2099-01-01T00:00:00Z', note: 'mock', granted_by: null }],
  explanations: [
    { question: 2, idea: "Le VII émerge du sillon bulbo-pontique, entre dans le méat acoustique interne, parcourt le canal facial et sort par le foramen stylo-mastoïdien ; il est le nerf de la mimique, pas de la mastication.",
      lines: ['Exact : il émerge du sillon bulbo-pontique, latéralement au VI.', 'Exact : avec le VIII, dans le méat acoustique interne.', 'Exact : c’est sa sortie du crâne, au contact de la mastoïde.', 'Faux : les masticateurs sont innervés par le V3 (nerf mandibulaire).', 'Faux : le foramen ovale laisse passer le V3.'],
      keep: 'VII = mimique ; V3 = mastication. Sortie du VII : foramen stylo-mastoïdien.', held: null },
    { question: 10, idea: "La carotide interne naît de la bifurcation carotidienne, ne donne aucune collatérale au cou, monte par le canal carotidien et traverse le sinus caverneux avant de se diviser.",
      lines: ['Exact : bifurcation de la carotide commune, vers C4.', 'Exact : canal carotidien du rocher.', 'Faux : aucune collatérale cervicale — c’est ce qui la distingue de l’externe.', 'Exact : segment caverneux, avec le VI.', 'Faux : la basilaire naît de l’union des deux vertébrales.'],
      keep: null, held: null },
  ],
  import_jobs: [],
  // What students said on شاركنا رأيك, before there was an app to say it in.
  feedback: [],
  // One duel already sent and not yet answered, so the screen that says
  // "your turn" has something to say the first time it is opened.
  duels: [
    // One waiting for you and one already played, because the screen is about
    // two scores side by side and one of each is the only way to see that.
    { id: 981, promo: 'pcem2', module: 'anatomie', lecture: null,
      title: 'Ostéologie du crâne', questions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      challenger: 'u-1', opponent: 'u-owner',
      challenger_score: 8, opponent_score: null,
      challenger_at: '2026-09-16T10:12:00Z', opponent_at: null,
      created_at: '2026-09-16T10:12:00Z' },
    { id: 982, promo: 'pcem2', module: 'physiologie-s1', lecture: null,
      title: 'Le potentiel d’action', questions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      challenger: 'u-owner', opponent: 'u-3',
      challenger_score: 9, opponent_score: 7,
      challenger_at: '2026-09-15T19:02:00Z', opponent_at: '2026-09-15T20:30:00Z',
      created_at: '2026-09-15T19:00:00Z' },
  ],
  // Enough of a promo to see الرئيسية as a student would: two posts, one of
  // them with a file, messages waiting, and notifications unread. An empty
  // feed and an empty feed that the database refused look identical, so the
  // screen is only really being tested when there is something in it.
  posts: [
    { id: 501, promo: 'pcem2', author: 'u-1', module: 'anatomie', kind: 'note',
      body: 'ملخّص العظام قبل امتحان الأربعاء — راجعوه معي.',
      likes: 12, comments: 4, removed: false, created_at: '2026-09-08T08:10:00Z' },
    { id: 502, promo: 'pcem2', author: 'u-3', module: null, kind: 'text',
      body: 'TP Histologie تأجّل إلى الاثنين — أكّده المسؤول.',
      likes: 5, comments: 1, removed: false, created_at: '2026-09-08T06:40:00Z' },
    { id: 503, promo: 'pcem2', author: 'u-4', module: 'physiologie', kind: 'note',
      body: 'Résumé du potentiel d’action — les trois phases في صفحة واحدة.',
      likes: 14, comments: 0, removed: false, created_at: '2026-09-07T19:05:00Z' },
    { id: 504, promo: 'pcem2', author: 'u-4', module: 'biochimie', kind: 'note',
      body: 'Glycolyse : les 10 étapes مع الإنزيمات.',
      likes: 9, comments: 0, removed: false, created_at: '2026-09-06T21:30:00Z' },
    { id: 505, promo: 'pcem2', author: 'u-5', module: 'histologie', kind: 'note',
      body: 'Tissu épithélial — جدول المقارنة.',
      likes: 6, comments: 0, removed: false, created_at: '2026-09-06T17:00:00Z' },
    { id: 506, promo: 'pcem2', author: 'u-6', module: null, kind: 'question',
      body: 'أحد عنده QCM Embryologie 2024 ؟',
      likes: 2, comments: 0, removed: false, created_at: '2026-09-06T12:20:00Z' },
    { id: 507, promo: 'pcem2', author: 'u-owner', module: 'anatomie', kind: 'note',
      body: 'Plexus brachial — schéma مبسّط.',
      likes: 8, comments: 0, removed: false, created_at: '2026-09-05T20:10:00Z' },
    { id: 508, promo: 'pcem2', author: 'u-7', module: null, kind: 'text',
      body: 'غرفة دراسة الليلة الساعة 9 لمراجعة Biophysique.',
      likes: 3, comments: 0, removed: false, created_at: '2026-09-05T15:00:00Z' },
  ],
  chats: [{ id: 601, a: 'u-1', b: 'u-owner', created_at: '2026-09-07T20:00:00Z',
            last_at: '2026-09-08T09:41:00Z' }],
  chat_messages: [
    { id: 701, chat: 601, author: 'u-1', body: 'بعثت لك ملخّص العظام',
      seen: false, created_at: '2026-09-08T09:40:00Z' },
    { id: 702, chat: 601, author: 'u-1', body: 'قوليلي إذا وصل',
      seen: false, created_at: '2026-09-08T09:41:00Z' },
  ],
  post_media: [
    { id: 801, post: 501, kind: 'file', path: 'posts/resume-osteologie.pdf',
      name: 'Résumé ostéologie.pdf', bytes: 2202009, position: 0 },
  ],
  comments: [],
  likes: [],
  saves: [],
  // Two rooms and a duel in play: غرف الدراسة and تحدّي زميلك are screens
  // whose empty state says nothing at all about what they are for.
  rooms: [
    { id: 901, promo: 'pcem2', module: 'anatomie', title: 'مراجعة العظام قبل الامتحان',
      topic: 'Ostéologie du crâne — les foramens', host: 'u-1', capacity: 12,
      closed: false, created_at: '2026-09-15T18:00:00Z' },
    { id: 902, promo: 'pcem2', module: 'physiologie-s1', title: 'Physiologie — QCM ensemble',
      topic: 'Le potentiel d’action', host: 'u-3', capacity: 8,
      closed: false, created_at: '2026-09-16T09:30:00Z' },
  ],
  room_members: [
    { id: 951, room: 901, person: 'u-1', created_at: '2026-09-15T18:00:00Z' },
    { id: 952, room: 901, person: 'u-3', created_at: '2026-09-15T18:20:00Z' },
    { id: 953, room: 901, person: 'u-owner', created_at: '2026-09-15T18:30:00Z' },
    { id: 954, room: 902, person: 'u-3', created_at: '2026-09-16T09:30:00Z' },
  ],
  room_messages: [
    { id: 961, room: 901, author: 'u-1', body: 'نبدأ بالثقبة البيضية — من يجاوب؟',
      created_at: '2026-09-15T18:32:00Z' },
  ],
  reviews: [],
  cards: [],
  reports: [],
  notifications: [
    { id: 901, person: 'u-owner', kind: 'like', seen: false, created_at: '2026-09-08T09:00:00Z' },
    { id: 902, person: 'u-owner', kind: 'comment', seen: false, created_at: '2026-09-08T08:30:00Z' },
    { id: 903, person: 'u-owner', kind: 'answer', seen: false, created_at: '2026-09-07T18:00:00Z' },
  ],
  authUsers: [{ id: 'u-owner', email: 'owner@unem.mr' }],
  buckets: [],
  objects: new Map(),
};

// Whole tables from a file instead of the handful above (a phone test with the
// real course): MOCK_SEED=seed.json, { table: rows }.
if (process.env.MOCK_SEED) Object.assign(db, JSON.parse(readFileSync(process.env.MOCK_SEED, 'utf8')));

const send = (res, code, body, headers = {}) => {
  const text = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(code, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': '*',
    'access-control-expose-headers': 'content-range',
    ...headers,
  });
  res.end(text);
};

/** eq.x / in.(a,b) / gt.x — the operators the panel actually sends. */
function matches(row, key, spec) {
  const [op, ...rest] = String(spec).split('.');
  const val = rest.join('.');
  const cell = row[key];
  if (op === 'eq') return String(cell) === val;
  if (op === 'neq') return String(cell) !== val;
  if (op === 'is') return val === 'null' ? cell == null : String(cell) === val;
  // not.is.null, not.eq.x — the rest of the spec is itself a spec, negated.
  if (op === 'not') return !matches(row, key, val);
  // ilike: % and _ are wildcards, a backslash makes them literal.
  if (op === 'ilike' || op === 'like') {
    const re = val.replace(/\\(.)|([%_])|([.*+?^${}()|[\]\\])/g,
      (m, lit, wild, special) => (lit ? lit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        : wild ? (wild === '%' ? '.*' : '.') : `\\${special}`));
    return new RegExp(`^${re}$`, op === 'ilike' ? 'i' : '').test(String(cell ?? ''));
  }
  if (op === 'in') {
    const list = val.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, ''));
    return list.includes(String(cell));
  }
  // Paging a room's chat asks for anything newer than the last id it holds —
  // and asking "since two minutes ago" asks the same of a timestamp. Both
  // sides were run through Number(), so every ISO date became NaN and every
  // comparison on one came back false: a filter that silently matched nothing,
  // which is the one kind of bug a stand-in must not invent.
  if (op === 'gt' || op === 'gte' || op === 'lt' || op === 'lte') {
    const pair = order(cell, val);
    if (pair == null) return false;
    const [a, b] = pair;
    if (op === 'gt') return a > b;
    if (op === 'gte') return a >= b;
    if (op === 'lt') return a < b;
    return a <= b;
  }
  return true;
}

/** Two values as numbers, or as instants when they are written like dates. */
function order(cell, val) {
  const n = [Number(cell), Number(val)];
  if (!Number.isNaN(n[0]) && !Number.isNaN(n[1]) && String(cell).trim() !== '') return n;
  const d = [Date.parse(cell), Date.parse(val)];
  if (!Number.isNaN(d[0]) && !Number.isNaN(d[1])) return d;
  return null;
}

/**
 * The file inside a multipart body.
 *
 * supabase-js uploads as multipart/form-data, so the raw request carries
 * boundaries and part headers around the bytes. Two traps: storing the whole
 * envelope gives an "image" no browser will paint, and the FIRST part is not
 * the file — supabase sends `cacheControl` ahead of it. The part we want is
 * the one whose headers carry a filename.
 */
function unwrap(raw, contentType) {
  const m = /boundary=(.+)$/.exec(contentType || '');
  if (!m) return { type: contentType || 'application/octet-stream', bytes: raw };

  const boundary = Buffer.from(`--${m[1].trim()}`);
  let at = raw.indexOf(boundary);

  while (at >= 0) {
    const headEnd = raw.indexOf('\r\n\r\n', at);
    if (headEnd < 0) break;
    const headers = raw.slice(at + boundary.length, headEnd).toString();
    const next = raw.indexOf(boundary, headEnd);

    if (/filename=/i.test(headers)) {
      return {
        type: (/content-type:\s*(\S+)/i.exec(headers)?.[1]) || 'application/octet-stream',
        // -2 drops the CRLF that precedes the closing boundary.
        bytes: raw.slice(headEnd + 4, next < 0 ? raw.length : next - 2),
      };
    }
    if (next < 0) break;
    at = next;
  }

  return { type: contentType, bytes: raw };
}

const body = (req) => new Promise((resolve) => {
  let b = ''; req.on('data', (c) => { b += c; });
  req.on('end', () => { try { resolve(b ? JSON.parse(b) : null); } catch { resolve(null); } });
});

createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const path = url.pathname;

  if (req.method === 'OPTIONS') return send(res, 204);

  if (DELAY) await new Promise((go) => setTimeout(go, DELAY));

  // ---- auth -------------------------------------------------------------
  if (path.startsWith('/auth/v1/')) {
    // The service-key side: making and removing accounts.
    if (path.startsWith('/auth/v1/admin/users')) {
      if (req.method === 'POST') {
        const body_ = await body(req);
        const email = String(body_?.email || '').toLowerCase();
        if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
          return send(res, 422, { message: 'User already registered' });
        }
        const user = { id: 'u-' + id(), email, user_metadata: body_?.user_metadata || {} };
        db.authUsers.push(user);
        return send(res, 200, { user });
      }
      if (req.method === 'DELETE') {
        const uid = path.split('/').pop();
        db.authUsers = db.authUsers.filter((u) => u.id !== uid);
        return send(res, 200, {});
      }
      // A temporary password from the panel: kept, so signing in with the old
      // one fails and the new one carries `must_change_pw`, as Supabase does.
      const uid = path.split('/').pop();
      const person = [...db.profiles, ...db.authUsers].find((p) => p.id === uid);
      if (!person) return send(res, 404, { message: 'User not found' });
      const meta = (db.authMeta ||= {})[uid] ||= { app_metadata: {} };
      if (req.method === 'PUT') {
        const b = await body(req);
        if (b?.password) meta.password = b.password;
        if (b?.app_metadata) meta.app_metadata = { ...meta.app_metadata, ...b.app_metadata };
      }
      return send(res, 200, { id: uid, email: person.email, app_metadata: meta.app_metadata, user_metadata: {} });
    }

    if (path.endsWith('/token')) {
      const asked = await body(req);
      const email = String(asked?.email || '').toLowerCase();
      const found = email
        ? [...db.profiles, ...db.authUsers].find((p) => (p.email || '').toLowerCase() === email)
        : null;
      if (email && !found) {
        return send(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
      }
      const meta = found && db.authMeta?.[found.id];
      if (meta?.password && asked?.password && asked.password !== meta.password) {
        return send(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
      }
      const user = found
        ? { id: found.id, email: found.email, user_metadata: {}, app_metadata: meta?.app_metadata || {} }
        : USER;
      return send(res, 200, {
        access_token: tokenFor(user.id), refresh_token: tokenFor(user.id),
        token_type: 'bearer', expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600, user,
      });
    }
    if (path.endsWith('/user')) return send(res, 200, whoIs(req));
    if (path.endsWith('/logout')) return send(res, 204);
    if (path.endsWith('/otp')) return send(res, 200, {});
    return send(res, 200, {});
  }

  // ---- storage ----------------------------------------------------------
  // Enough of it to prove an upload reaches the server and comes back with a
  // path the page can build a URL from. Nothing is kept on disk.
  if (path.startsWith('/storage/v1/')) {
    if (path.startsWith('/storage/v1/bucket')) {
      const name = path.split('/').pop();
      if (req.method === 'GET' && name !== 'bucket') {
        return db.buckets.includes(name)
          ? send(res, 200, { name, public: true })
          : send(res, 404, { message: 'Bucket not found' });
      }
      if (req.method === 'POST') {
        const b = await body(req);
        if (b?.name && !db.buckets.includes(b.name)) db.buckets.push(b.name);
        return send(res, 200, { name: b?.name });
      }
    }
    // Keep the bytes, so an <img> pointing at a stored object actually paints.
    // Without this the element exists with no height, which is invisible to a
    // browser and to anything checking the page.
    // A private bucket's object, handed out for a while (receipts: lib/pro.js).
    if (path.startsWith('/storage/v1/object/sign/') && req.method === 'POST') {
      const key = decodeURIComponent(path.slice('/storage/v1/object/sign/'.length));
      return send(res, 200, { signedURL: `/object/sign/${encodeURI(key)}?token=mock` });
    }
    if (path.startsWith('/storage/v1/object/sign/') && req.method === 'GET') {
      const key = decodeURIComponent(path.slice('/storage/v1/object/sign/'.length));
      const obj = db.objects.get(key);
      if (!obj) return send(res, 404, { message: 'Object not found' });
      res.writeHead(200, { 'content-type': obj.type, 'content-length': obj.bytes.length });
      return res.end(obj.bytes);
    }

    if (path.startsWith('/storage/v1/object/') && req.method === 'POST') {
      const key = decodeURIComponent(path.slice('/storage/v1/object/'.length));
      const chunks = [];
      await new Promise((done) => {
        req.on('data', (c) => chunks.push(c));
        req.on('end', done);
      });
      db.objects.set(key, unwrap(Buffer.concat(chunks), req.headers['content-type']));
      return send(res, 200, { Key: key });
    }

    // HEAD is how the app asks "do we already have this?", and answering 200
    // to everything told it we had files we did not.
    if (path.startsWith('/storage/v1/object/public/') && req.method === 'HEAD') {
      const key = decodeURIComponent(path.slice('/storage/v1/object/public/'.length));
      const obj = db.objects.get(key);
      res.writeHead(obj ? 200 : 404, obj
        ? { 'content-type': obj.type, 'content-length': obj.bytes.length }
        : { 'content-type': 'application/json' });
      return res.end();
    }

    if (path.startsWith('/storage/v1/object/public/') && req.method === 'GET') {
      const key = decodeURIComponent(path.slice('/storage/v1/object/public/'.length));
      const obj = db.objects.get(key);
      if (!obj) return send(res, 404, { message: 'Object not found' });
      res.writeHead(200, {
        'content-type': obj.type,
        'content-length': obj.bytes.length,
        'access-control-allow-origin': '*',
      });
      return res.end(obj.bytes);
    }

    return send(res, 200, {});
  }

  // ---- PostgREST --------------------------------------------------------
  if (!path.startsWith('/rest/v1/')) return send(res, 404, { message: 'not found' });

  // activity-detail.sql
  if (path.startsWith('/rest/v1/rpc/saw')) {
    const { here = {}, trail = [] } = await body(req);
    const me = db.profiles.find((p) => p.id === whoIs(req).id);
    if (me) {
      const ago = (s) => new Date(Date.now() - s * 1000).toISOString();
      let row = db.presence.find((p) => p.person === me.id);
      if (!row) db.presence.push(row = { person: me.id, platform: 'web', first_seen: ago(0), opens: 0 });
      Object.assign(row, { promo: me.promo, screen: here.s, ref: here.r, note: here.n, since: ago(here.t || 0), away: !!here.away, seen_at: ago(0) });
      for (const x of trail) {
        if (db.activity.some((a) => a.person === me.id && a.k === x.k)) continue;
        db.activity.push({ id: id(), person: me.id, promo: me.promo, k: x.k, screen: x.s, ref: x.r, note: x.n, secs: x.t, at: ago(x.ago) });
      }
    }
    return send(res, 204, null);
  }

  const table = path.slice('/rest/v1/'.length).split('?')[0];
  if (!db[table]) return send(res, 404, { message: `relation ${table} does not exist` });

  const params = url.searchParams;
  const prefer = req.headers.prefer || '';
  const filters = [...params.entries()].filter(([k]) =>
    !['select', 'order', 'limit', 'offset', 'on_conflict', 'columns', 'or'].includes(k));

  // `.or('a.eq.x,b.eq.y')` comes through as a single `or` parameter.
  const orClause = params.get('or');
  // …and may nest: `.or('and(a.eq.x,b.eq.y),and(a.eq.y,b.eq.x)')` is how a
  // friendship is found whichever way round it was asked.
  const parts = (s) => {
    const out = [];
    let depth = 0, token = '';
    for (const ch of s) {
      if (ch === '(') depth += 1;
      if (ch === ')') depth -= 1;
      if (ch === ',' && depth === 0) { out.push(token); token = ''; continue; }
      token += ch;
    }
    if (token) out.push(token);
    return out;
  };
  const test = (row, part) => {
    const group = part.match(/^(and|or)\((.*)\)$/);
    if (group) {
      const list = parts(group[2]);
      return group[1] === 'and' ? list.every((p) => test(row, p)) : list.some((p) => test(row, p));
    }
    const [col, ...spec] = part.split('.');
    return matches(row, col, spec.join('.'));
  };
  const matchesOr = (row) => {
    if (!orClause) return true;
    const inner = orClause.startsWith('(') ? orClause.slice(1, -1) : orClause;
    return parts(inner).some((p) => test(row, p));
  };

  const pick = () => db[table].filter((row) => matchesOr(row) &&
    filters.every(([k, v]) => {
      // questions?question_banks.module=eq.x — a filter on an embedded table
      if (k.includes('.')) {
        const [rel, col] = k.split('.');
        if (rel === 'question_banks') {
          const bank = db.question_banks.find((b) => b.id === row.bank);
          return bank ? matches(bank, col, v) : false;
        }
        return true;
      }
      return matches(row, k, v);
    }));

  if (req.method === 'GET' || req.method === 'HEAD') {
    let rows = pick();

    const order = params.get('order');
    if (order) {
      const [col, dir] = order.split('.');
      rows = [...rows].sort((a, b) =>
        (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === 'desc' ? -1 : 1));
    }

    // Supabase answers at most `db-max-rows` — a thousand by default — and
    // says nothing about it: the response is a normal 200 with a short body
    // and a content-range naming the real total. A `.limit(20000)` does not
    // raise that ceiling. The mock used to hand back everything, which is why
    // a screen that reads a whole table looked correct here and truncated in
    // production. Set MOCK_MAX_ROWS to something else to test the paging.
    const MAX = Number(process.env.MOCK_MAX_ROWS || 1000);
    const total = rows.length;
    const offset = Number(params.get('offset') || 0);
    if (offset) rows = rows.slice(offset);
    const limit = Number(params.get('limit') || 0);
    if (limit) rows = rows.slice(0, limit);
    if (rows.length > MAX) rows = rows.slice(0, MAX);

    // Embedded selects — the handful this app actually asks for.
    const select = params.get('select') || '*';

    // A database that has not had the latest SQL run. Postgres refuses the
    // whole select, not just the column — and a refusal hands back no rows,
    // which reads exactly like a file that is not there. Set
    // MOCK_MISSING_COLUMN=ocr_text to stand in one of those databases and
    // watch what the screen says.
    const absent = process.env.MOCK_MISSING_COLUMN;
    if (absent && select.includes(absent)) {
      return send(res, 400, {
        code: '42703',
        message: `column ${table}.${absent} does not exist`,
        hint: null, details: null,
      });
    }
    if (table === 'questions' && select.includes('question_banks')) {
      rows = rows.map((r) => ({
        ...r,
        question_banks: db.question_banks.find((b) => b.id === r.bank) || null,
      }));
    }
    if ((table === 'posts' || table === 'comments') && select.includes('author:profiles')) {
      rows = rows.map((r) => ({
        ...r, author: db.profiles.find((p) => p.id === r.author) || null,
      }));
    }
    if (table === 'posts' && select.includes('post_media')) {
      rows = rows.map((r) => ({
        ...r, post_media: db.post_media.filter((m) => m.post === r.id),
      }));
    }
    if (table === 'rooms' && select.includes('host:profiles')) {
      rows = rows.map((r) => ({ ...r, host: db.profiles.find((p) => p.id === r.host) || null }));
    }
    // Two references to the same table, so PostgREST is told which by the
    // constraint name. The app asks for both halves of a duel at once.
    if (table === 'duels' && select.includes('duels_challenger_fkey')) {
      rows = rows.map((r) => ({
        ...r,
        a: db.profiles.find((p) => p.id === r.challenger) || null,
        b: db.profiles.find((p) => p.id === r.opponent) || null,
      }));
    }
    if (table === 'room_members' && select.includes('profiles!room_members_person_fkey')) {
      rows = rows.map((r) => ({
        ...r, profile: db.profiles.find((x) => x.id === r.person) || null }));
    }
    if (table === 'room_members' && select.includes('person:profiles')) {
      rows = rows.map((r) => ({ ...r, person: db.profiles.find((p) => p.id === r.person) || null }));
    }
    if (table === 'room_messages' && select.includes('author:profiles')) {
      rows = rows.map((r) => ({ ...r, author: db.profiles.find((p) => p.id === r.author) || null }));
    }

    const headers = { 'content-range': `0-${Math.max(rows.length - 1, 0)}/${total}` };
    if (prefer.includes('count=exact') && req.headers['accept']?.includes('json')) {
      // head:true comes through as a GET the client reads the range from
    }
    if (params.get('select') && prefer.includes('return=')) { /* no-op */ }

    // count queries come through as HEAD with Prefer: count=exact — the number
    // lives in the content-range header, not the body.
    if (req.method === 'HEAD') return send(res, 200, undefined, headers);

    const single = req.headers.accept?.includes('vnd.pgrst.object');
    if (single) {
      if (!rows.length) return send(res, 406, { message: 'no rows' }, headers);
      return send(res, 200, rows[0], headers);
    }
    return send(res, 200, rows, headers);
  }

  // Postgres keeps posts.likes and posts.comments true with a trigger; here
  // it is done by hand so a feed row shows the same number it would live.
  const recount = (post) => {
    const p = db.posts.find((x) => x.id === Number(post) || x.id === post);
    if (!p) return;
    p.likes = db.likes.filter((l) => String(l.post) === String(p.id)).length;
    p.comments = db.comments.filter((c) => String(c.post) === String(p.id)).length;
  };

  // Postgres fills a column's default on insert; without this the app's own
  // `removed = false` filter drops every row it just wrote.
  const DEFAULTS = {
    posts:    () => ({ removed: false, likes: 0, comments: 0, created_at: new Date().toISOString() }),
    comments: () => ({ removed: false, created_at: new Date().toISOString() }),
    likes:    () => ({ created_at: new Date().toISOString() }),
    rooms:    () => ({ closed: false, capacity: 12, created_at: new Date().toISOString() }),
    feedback: () => ({ needs: [], pain: '', wish: '', reach: false, name: '', phone: '',
                       source: '', created_at: new Date().toISOString() }),
    chats:    () => ({ created_at: new Date().toISOString(), last_at: new Date().toISOString() }),
    chat_messages: () => ({ created_at: new Date().toISOString(), seen: false }),
    room_messages: () => ({ created_at: new Date().toISOString() }),
    room_members:  () => ({ joined_at: new Date().toISOString(), seen_at: new Date().toISOString() }),
    profiles: () => ({ created_at: new Date().toISOString() }),
    audit_log: () => ({ at: new Date().toISOString() }),
    documents: () => ({ published: true }),
    duels:    () => ({ created_at: new Date().toISOString(),
                       opponent_score: null, opponent_at: null }),
    reviews:  () => ({ box: 0, wrong: 0, due_at: new Date().toISOString(), seen_at: new Date().toISOString() }),
    reports:  () => ({ state: 'open', created_at: new Date().toISOString() }),
    notifications: () => ({ seen: false, created_at: new Date().toISOString() }),
    friends:  () => ({ created_at: new Date().toISOString(), accepted_at: null }),
    blocks:   () => ({ created_at: new Date().toISOString() }),
    push_devices: () => ({ created_at: new Date().toISOString(), seen_at: new Date().toISOString(), keys: null }),
    push_prefs: () => ({ off: [], updated_at: new Date().toISOString() }),
    presence: () => ({ first_seen: new Date().toISOString(), seen_at: new Date().toISOString(), opens: 0 }),
    app_opens: () => ({ at: new Date().toISOString() }),
    announcements: () => ({ created_at: new Date().toISOString(), body: null, link: null, promo: null }),
  };

  // The unique indexes the schema actually carries. Read by both the insert
  // and the update below: `profiles.matricule` is claimed far more often by
  // an UPDATE than an INSERT — a student filling it in on /waiting — and a
  // mock that checks it in only one of the two says a stolen number is fine.
  const UNIQUE = {
    documents: ['module', 'drive_id'],
    chapters: ['module', 'title'],
    question_banks: ['module', 'title'],
    profiles: ['matricule'],
    push_devices: ['token'],
    presence: ['person'],
    friends: ['a', 'b'],
    blocks: ['blocker', 'blocked'],
    push_log: ['person', 'kind', 'day'],
  };

  if (req.method === 'POST') {
    const payload = await body(req);
    const list = Array.isArray(payload) ? payload : [payload];

    // A primary key is a primary key. Without this the mock cheerfully kept a
    // second row under an id another row already had, and the panel's "add a
    // subject" bug — which on real Postgres is a duplicate-key 500 — read here
    // as a clean 201. The mock exists to catch that class of thing, not to
    // hide it.
    for (const r of list) {
      if (r.id !== undefined && db[table].some((x) => String(x.id) === String(r.id))) {
        return send(res, 409, {
          code: '23505',
          message: `duplicate key value violates unique constraint "${table}_pkey"`,
          details: `Key (id)=(${r.id}) already exists.`,
        });
      }
    }

    // The unique indexes the schema actually carries. `documents.drive_id` is
    // the one that bites: one Drive file is one row in the whole database, so
    // an import that repeats a file inside its own batch takes the entire
    // batch down with it — and Postgres checks the batch against itself, not
    // only against what is stored.
    for (const cols of (UNIQUE[table] ? [UNIQUE[table]] : [])) {
      const keyOf = (r) => cols.map((c) => r[c]).join('\u0000');
      const skip = (r) => cols.some((c) => r[c] === null || r[c] === undefined);
      const seen = new Map(db[table].filter((r) => !skip(r)).map((r) => [keyOf(r), r]));
      for (const r of list) {
        if (skip(r)) continue;
        if (seen.has(keyOf(r))) {
          return send(res, 409, {
            code: '23505',
            message: `duplicate key value violates unique constraint "${table}_${cols[0]}_key"`,
            details: `Key (${cols.join(', ')})=(${cols.map((c) => r[c]).join(', ')}) already exists.`,
          });
        }
        seen.set(keyOf(r), r);
      }
    }

    const made = list.map((r) => {
      const row = { ...(DEFAULTS[table]?.() || {}), ...r };
      // Tables whose primary key is the pair, not a serial of their own.
      if (row.id === undefined
          && !['likes', 'saves', 'room_members', 'reviews', 'friends', 'push_prefs', 'push_log'].includes(table)) row.id = id();
      db[table].push(row);
      return row;
    });
    if (table === 'likes' || table === 'comments') made.forEach((r) => recount(r.post));

    // .single() asks for one object, not an array of one. Returning the array
    // makes `data.id` undefined, and the caller writes a row with a missing
    // foreign key and no error to show for it.
    const one = req.headers.accept?.includes('vnd.pgrst.object');
    const out = one ? (made[0] ?? null) : made;
    return send(res, 201, prefer.includes('return=representation') ? out : null,
      { 'content-range': `0-${made.length - 1}/${made.length}` });
  }

  if (req.method === 'PATCH') {
    const payload = await body(req);
    const hit = pick();

    const cols = UNIQUE[table];
    if (cols && cols.some((c) => payload[c] !== undefined && payload[c] !== null)) {
      const keyOf = (r) => cols.map((c) => r[c] ?? null).join('\u0000');
      const after = { ...payload };
      const taken = db[table].find(
        (r) => !hit.includes(r) && keyOf(r) === keyOf(after)
          && cols.every((c) => r[c] !== null && r[c] !== undefined));
      if (taken) {
        return send(res, 409, {
          code: '23505',
          message: `duplicate key value violates unique constraint "${table}_${cols[0]}_key"`,
          details: `Key (${cols.join(', ')})=(${cols.map((c) => after[c]).join(', ')}) already exists.`,
        });
      }
    }

    hit.forEach((row) => Object.assign(row, payload));
    const one = req.headers.accept?.includes('vnd.pgrst.object');
    return send(res, 200, prefer.includes('return=representation')
      ? (one ? (hit[0] ?? null) : hit) : null);
  }

  if (req.method === 'DELETE') {
    const hit = new Set(pick());
    db[table] = db[table].filter((r) => !hit.has(r));
    if (table === 'likes' || table === 'comments') [...hit].forEach((r) => recount(r.post));
    return send(res, 200, prefer.includes('return=representation') ? [...hit] : null);
  }

  return send(res, 405, { message: 'method not allowed' });
}).listen(PORT, () => console.log(`mock supabase on http://127.0.0.1:${PORT}`));
