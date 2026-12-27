// The new 3D anatomy: three subjects, each a page of its own in
// public/anatomie3d/<id>/ (index.html, and one file per chapter's models that
// is fetched when the chapter opens). app/anatomie/3d/[sujet] frames them.
//
// Who has which on الرئيسية (owner, 2026-12-26): first years the limbs, PCEM2
// the head and neck and the neuroanatomy, second-year dentistry the head and
// neck. Nobody else has the card. A year with two subjects has two equal doors
// on الرئيسية and a switch at the top of the 3D (owner, 2026-12-27: the
// neuroanatomy was a small chip, and could not be reached from the other).

export const SUBJECTS_3D = {
  membres: { id: 'membres', name: 'Membres', title: 'Membres', img: 'membres' },
  'tete-cou': { id: 'tete-cou', name: 'Tête et cou', title: 'Tête et cou', img: 'tete-cou' },
  neuro: { id: 'neuro', name: 'Neuroanatomie', title: 'Neuroanatomie', img: 'neuro' },
};

const YEARS = {
  pcem1: ['membres'],
  pced1: ['membres'],
  pcep1: ['membres'],
  pcem2: ['tete-cou', 'neuro'],
  pced2: ['tete-cou'],
};

/** The 3D subjects a year is taught, the first one its main one. */
export const subjects3D = (promo) => (YEARS[String(promo || '').toLowerCase()] || []).map((id) => SUBJECTS_3D[id]);

/**
 * What Pro adds beyond the 3D training, by year, for the small window the
 * training opens. Second-year dentistry has no histology with us, and no
 * explained questions or past papers of its own.
 */
const ALL = { why: true, lab: true, exam: true };
const NONE = { why: false, lab: false, exam: false };
export const proGives = (promo) => (String(promo || '').toLowerCase() === 'pced2' ? NONE : ALL);
