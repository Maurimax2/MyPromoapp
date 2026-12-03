// The histology lab: every lecture of histologie générale says what it is
// studied with — a tissue in 3D, a mechanism played step by step — the way
// ANATOMIE's lectures have the Atlas. The chapter of real slides under a
// microscope, «Les épithéliums», was taken out on the owner's word
// (2026-12-03); what draws a slide (Microscope.js, dicom.js) is still here.
//
// Every word is the course's: a name whose course does not describe it carries
// no description rather than one written from elsewhere.
//
// `match` is a regex SOURCE tested against the subject's own lecture titles,
// folded, so the Cours numbers shown are the course's.

const fold = (s) => String(s || '').replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[’']/g, ' ').toLowerCase().trim();

// Histologie générale, as PCEM1 and PCEP1 are taught it. A lecture with
// nothing yet is not listed: the tab shows what can be opened.
// The tissues as labs of their own, like the PCEM2 systems: in 3D, down to
// the cell, with their mechanisms.
const EPITHELIAL = {
  id: 'epithelial', kind: 'system', title: 'Les épithéliums en 3D', match: 'epitheli',
  tools: ['3d', 'meca'], slides: [],
};

const CONJONCTIF = {
  id: 'conjonctif', kind: 'system', title: 'Les tissus conjonctifs', match: 'conjonctif|cartilag|adipeux',
  tools: ['3d', 'meca'], slides: [],
};

const OSSEUX = {
  id: 'osseux', kind: 'system', title: 'Le tissu osseux', match: 'osseux',
  tools: ['3d', 'meca'], slides: [],
};

const SANG = {
  id: 'sang', kind: 'system', title: 'Sang et hématopoïèse', match: 'sang|hematopo',
  tools: ['3d', 'meca'], slides: [],
};

const MUSCULAIRE = {
  id: 'musculaire', kind: 'system', title: 'Les tissus musculaires', match: 'muscul',
  tools: ['3d', 'meca'], slides: [],
};

const NERVEUX = {
  id: 'nerveux', kind: 'system', title: 'Le tissu nerveux', match: 'nerveux|neurone',
  tools: ['3d', 'meca'], slides: [],
};

const GENERALE = { title: 'Histologie générale', entries: [EPITHELIAL, CONJONCTIF, OSSEUX, SANG, MUSCULAIRE, NERVEUX] };

// Histologie spéciale, PCEM2: each system a lab of its own (components/
// SystemLab.js) — the organ in 3D down to the cells, and its mechanisms
// played step by step in the professor's words (lib/histo/systems/*).
const URINAIRE = {
  id: 'urinaire', kind: 'system', title: "L'appareil urinaire", match: 'urinaire',
  tools: ['3d', 'meca'], slides: [],
};
// «Le système digestif», «Appareil digestif — partie I», but not «Les glandes
// annexes du tube digestif»: those are a system of their own.
const DIGESTIF = {
  id: 'digestif', kind: 'system', title: "L'appareil digestif", match: 'systeme digestif|appareil digestif',
  tools: ['3d', 'meca'], slides: [],
};
const RESPIRATOIRE = {
  id: 'respiratoire', kind: 'system', title: 'Le système respiratoire', match: 'respiratoire',
  tools: ['3d', 'meca'], slides: [],
};
const GLANDES = {
  id: 'glandes', kind: 'system', title: 'Les glandes annexes', match: 'glandes annexes',
  tools: ['3d', 'meca'], slides: [],
};
const PEAU = {
  id: 'peau', kind: 'system', title: 'La peau et ses annexes', match: 'peau|glandes mammaires',
  tools: ['3d', 'meca'], slides: [],
};
const LYMPHOIDE = {
  id: 'lymphoide', kind: 'system', title: 'Le système lymphoïde', match: 'lymphoide',
  tools: ['3d', 'meca'], slides: [],
};
const ENDOCRINE = {
  id: 'endocrine', kind: 'system', title: 'Les glandes endocrines', match: 'endocrine',
  tools: ['3d', 'meca'], slides: [],
};
const SPECIALE = { title: 'Histologie des appareils', entries: [DIGESTIF, GLANDES, URINAIRE, RESPIRATOIRE, PEAU, LYMPHOIDE, ENDOCRINE] };

const LAB = [
  { promo: 'PCEM1', semester: 'S1', chapters: [GENERALE] },
  { promo: 'PCEP1', semester: 'S1', chapters: [GENERALE] },
  // Second years revise the first year's lab too (owner, 2026-12-03). It is
  // not their lectures', so no lecture number goes with it.
  { promo: 'PCEM2', semester: 'S1', chapters: [SPECIALE, { ...GENERALE, title: 'Histologie générale · PCEM1', other: true }] },
];

const termOf = (promo, semester) => LAB.find((x) => x.promo === String(promo || '').toUpperCase()
  && x.semester === String(semester || '').toUpperCase().replace(/^S?/, 'S')) || null;

/** Whether a subject has an «المختبر» tab: a year's histology, by name, with a lab written for it. */
export const isHistologySubject = (name, promo, semester) => /histolog/.test(fold(name))
  && !/embryo/.test(fold(name)) && !!termOf(promo, semester);

/** A semester's lab, chapter by chapter, each entry told which of the subject's lectures it goes with. */
export function labOf(promo, semester, lectures = []) {
  const term = termOf(promo, semester);
  if (!term) return [];
  const folded = lectures.map((l) => ({ n: l.n, fid: l.fid, t: fold(l.title) }));
  return term.chapters.map((c) => ({
    title: c.title,
    entries: c.entries.map((e) => {
      const re = new RegExp(e.match);
      const hits = c.other ? [] : folded.filter((x) => re.test(x.t));
      return {
        id: e.id, title: e.title, tools: e.tools,
        slides: (e.slides || []).map((s) => s.title),
        lectures: [...new Set(hits.map((x) => x.n).filter((n) => n != null).map(String))],
        fids: hits.map((x) => x.fid).filter(Boolean),
        img: `/histo/thumbs/${e.id}.webp`,
        href: `/histologie/${term.promo.toLowerCase()}/${term.semester.toLowerCase()}/${e.id}`,
      };
    }),
  }));
}

/** One entry of the lab, with where it belongs. */
export function labEntryOf(promo, semester, id) {
  const term = termOf(promo, semester);
  if (!term) return null;
  for (const c of term.chapters) {
    const e = c.entries.find((x) => x.id === id);
    if (e) return { ...e, chapter: c.title, promo: term.promo, semester: term.semester };
  }
  return null;
}

export const GTEX_CREDIT = 'Lames : GTEx Project (NIH), via NCI Imaging Data Commons — CC BY 4.0';
