// The chapters of the new 3D anatomy, and which lecture each one goes with.
//
// Every subject that has the new 3D (lib/anatomy/subjects3d.js) is opened from
// its lectures too: the «3D» chip under a lecture and the «الأطلس» tab both
// open the new 3D, at the lecture's own chapter (owner, 2026-12-29: they still
// opened the old viewer). The old lessons of lib/anatomy/lessons.js are left
// for what the new 3D does not have: thorax, abdomen, the urinary and genital
// apparatus, and the teeth.
//
// [place, name, figures, lectures]. The place is the chapter's in the page's own
// CH list, which is also its picture's (public/anatomy/chap3d, cut from
// chap.webp by scripts/chap3d-thumbs.mjs). The name is what the page is asked
// for. The pattern is tested against the folded lecture titles.

const TETE_COU = [
  [0, 'Os du crâne', 21, 'osteologie de la tete|^le crane'],
  [1, 'Os de la face et cavités', 17, 'osteologie de la tete'],
  [2, 'Appareil manducateur', 14, 'manducat'],
  [3, 'Muscles de la face', 12, 'muscles de la (tete|face)'],
  [4, 'Muscles du cou', 21, 'muscles .*\\bcou\\b'],
  [5, 'Artères', 18, 'vaisseaux de la tete'],
  [6, 'Veines', 7, 'vaisseaux de la tete|vascularisation veineuse'],
  [7, 'Lymphatiques', 7, 'lymph'],
  [8, 'Nerfs de la tête et du cou', 14, '^les nerfs craniens'],
  [9, 'Œil et orbite', 26, 'vision|orbite|oeil|oculomoteur'],
  [10, 'Fosses nasales', 22, 'nasal'],
  [11, 'Oreille', 20, 'oreille|audition'],
  [12, 'Cavité buccale et langue', 17, 'buccal|langue'],
  [13, 'Glandes salivaires', 10, 'salivaire|parotid'],
  [14, 'Thyroïde', 8, 'thyroid'],
  [15, 'Pharynx', 12, 'pharynx'],
  [16, 'Larynx', 18, 'larynx'],
  [17, 'Topographie', 16, 'topograph'],
];

const NEURO = [
  [0, 'Moelle et colonne', 16, 'moelle|rachis'],
  [10, 'Moelle : systématisation', 7, 'moelle'],
  [1, 'Tronc cérébral', 12, 'tronc cerebral'],
  [2, 'Nerfs crâniens', 7, '^les nerfs craniens'],
  [3, 'Cervelet', 7, 'cervelet'],
  [4, 'Diencéphale', 2, 'diencephal|thalamus'],
  [5, 'Cerveau', 8, 'telencephal|lobaire|noyaux gris|interne du cerveau'],
  [14, 'Cerveau : substance blanche', 5, 'substance blanche'],
  [6, 'Aires fonctionnelles', 16, 'anatomie fonctionnelle'],
  [15, 'Cerveau : voies des sens', 6, null],
  [7, 'Méninges', 10, 'mening'],
  [8, 'Ventricules et LCR', 2, 'ventricul'],
  [9, 'Artères', 2, 'vascularisation (arterielle|cerebrale)|^vascularisation$'],
];

const GENERAL = [[0, 'Généralités et repères', 9, 'anatomie generale|appareil locomoteur']];
const SUP = [
  [2, 'Os du membre thoracique', 31, 'osteo.*thoracique'],
  [3, 'Épaule et fosse axillaire', 21, 'scapulaire|epaule'],
  [5, 'Coude, bras et prono-supination', 20, 'coude'],
  [7, 'Poignet et main', 25, '\\bmain\\b|poignet'],
  [9, 'Vaisseaux du membre thoracique', 16, 'angiologie.*thoracique'],
  [11, 'Nerfs du membre thoracique', 19, 'innervation.*(thoracique|\\bms\\b)'],
];
const INF = [
  [13, 'Os du membre pelvien', 38, 'osteo.*pelvien'],
  [14, 'Hanche, bassin et cuisse', 27, 'hanche|muscles d.*pelvien'],
  [16, 'Genou', 11, 'genou'],
  [18, 'Jambe, cheville et pied', 29, 'cheville|muscles d.*pelvien'],
  [20, 'Vaisseaux du membre pelvien', 19, 'angiologie.*pelvien'],
  [22, 'Nerfs du membre pelvien', 16, 'innervation.*pelvien'],
];

const some = (rows, ...places) => places.map((p) => rows.find((r) => r[0] === p));
const LIMBS = [
  { title: 'Généralités', subject: 'membres', rows: GENERAL },
  { title: 'Membre supérieur', subject: 'membres', rows: SUP },
  { title: 'Membre inférieur', subject: 'membres', rows: INF },
];

/** Promo and semester → the Atlas chapters the new 3D has, in the course's order. */
const ATLAS = {
  'pcem2/s1': [
    { title: 'Tête et cou', subject: 'tete-cou', rows: TETE_COU },
    { title: 'Neuro-anatomie', subject: 'neuro', rows: NEURO },
  ],
  // The second semester comes back to the head and neck.
  'pcem2/s2': [{ title: 'Tête et cou', subject: 'tete-cou', rows: some(TETE_COU, 12, 13, 3, 4, 11, 9) }],
  'pcem1/s1': LIMBS,
  'pcep1/s1': LIMBS,
};

export const chapters3D = (promo, semesterId) =>
  ATLAS[`${String(promo || '').toLowerCase()}/${String(semesterId || '').toLowerCase()}`] || [];

/** Where a chapter opens. */
export const href3D = (subject, name) => `/anatomie/3d/${subject}?ch=${encodeURIComponent(name)}`;

/** An old lesson's address opens its chapter in the new 3D, when there is one. */
const OLD = {
  crane: [TETE_COU, 0], 'base-du-crane': [TETE_COU, 0], manducateur: [TETE_COU, 2],
  'muscles-tete-cou': [TETE_COU, 4], 'vaisseaux-tete-cou': [TETE_COU, 5], 'lymphatiques-tete-cou': [TETE_COU, 7],
  'oeil-orbite': [TETE_COU, 9], 'fosses-nasales': [TETE_COU, 10], oreille: [TETE_COU, 11],
  'larynx-pharynx': [TETE_COU, 16], thyroide: [TETE_COU, 14], 'cavite-buccale': [TETE_COU, 12],
  parotide: [TETE_COU, 13], cou: [TETE_COU, 17],
  'rachis-cervical': [NEURO, 0], moelle: [NEURO, 0], 'tronc-cerebral': [NEURO, 1], 'cerveau-profond': [NEURO, 4],
  cortex: [NEURO, 5], meninges: [NEURO, 7], 'arteres-cerveau': [NEURO, 9], 'veines-cerveau': [TETE_COU, 6],
  'nerfs-craniens': [NEURO, 2],
  epaule: [SUP, 3], bras: [SUP, 5], coude: [SUP, 5], 'avant-bras': [SUP, 5], main: [SUP, 7],
  hanche: [INF, 14], cuisse: [INF, 14], genou: [INF, 16], jambe: [INF, 18], pied: [INF, 18],
};
const SUBJECT_OF = new Map([[TETE_COU, 'tete-cou'], [NEURO, 'neuro'], [SUP, 'membres'], [INF, 'membres']]);

export function newHrefOf(oldId) {
  if (!Object.hasOwn(OLD, oldId)) return null;
  const [rows, place] = OLD[oldId];
  return href3D(SUBJECT_OF.get(rows), rows.find((r) => r[0] === place)[1]);
}
