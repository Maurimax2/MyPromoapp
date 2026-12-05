// The teeth one by one: the single-tooth atlas of the dental years.
//
// Each kind of permanent tooth is its own model (scripts/carve-dent-atlas.mjs),
// cut from the University of Dundee's scan of it and turned the way plates
// draw it: the vestibular face towards you, the crown up for a lower tooth and
// down for an upper one. Its surface is divided into what a dental student is
// asked to name — the faces of an incisor, the cusps of a molar, the roots —
// and every relief the course names is a labelled point.
//
// A landmark is a RULE, the way the skull's are (lib/anatomy/landmarks.js):
// a cusp tip is the highest point of the crown in its direction, a fossa the
// lowest point of the occlusal surface where the course puts it, an apex the
// end of the root that way. Re-carving moves the labels with the tooth.
//
// Directions are written in the tooth's own terms, never in x, y, z:
//   az   the compass round the long axis, in degrees: 0 mesial, 90
//        vestibular, 180 distal, 270 lingual (palatine on an upper tooth);
//   h    height on the crown: 0 at the collet, 1 at the highest cusp tip;
//        below 0 is the root, in crown heights (−1 is one crown below);
//   at   a place on the occlusal surface: [mesial, vestibular], each −1..1
//        across the crown's half-widths.
//
// The terms are the course's (Pr Ghorbel, Pr Agtouzi — Anatomie dentaire,
// deuxième année de médecine dentaire): versants, arête, crêtes marginales,
// fossettes marginales, sillon de coalescence, sillon d'échappement des
// aliments, tronc radiculaire. An upper tooth's inner face is «palatine».

// In millimetres: the crown's height, from the table under each tooth in the
// course («Nomenclature des dents permanentes», HC; Wheeler's for 17, 18 and
// 38, which it has no table for), and how far the cervical line rises on the
// proximal faces (Wheeler's: the course does not measure it).
const CROWN = {
  sup: { 1: [11, 3.5], 2: [9, 3], 3: [10, 2.5], 4: [9, 1], 5: [8, 1], 6: [8, 1], 7: [7, 1], 8: [6.5, 0.8] },
  inf: { 1: [9, 3], 2: [10, 3], 3: [11, 2.5], 4: [8, 1], 5: [8, 0.8], 6: [9.4, 1], 7: [9.4, 1], 8: [7, 0.8] },
};

const NAME = {
  sup: {
    1: 'Incisive centrale maxillaire', 2: 'Incisive latérale maxillaire', 3: 'Canine maxillaire',
    4: 'Première prémolaire maxillaire', 5: 'Deuxième prémolaire maxillaire',
    6: 'Première molaire maxillaire', 7: 'Deuxième molaire maxillaire', 8: 'Troisième molaire maxillaire',
  },
  inf: {
    1: 'Incisive centrale mandibulaire', 2: 'Incisive latérale mandibulaire', 3: 'Canine mandibulaire',
    4: 'Première prémolaire mandibulaire', 5: 'Deuxième prémolaire mandibulaire',
    6: 'Première molaire mandibulaire', 7: 'Deuxième molaire mandibulaire', 8: 'Troisième molaire mandibulaire',
  },
};

// ------------------------------------------------------------ the reliefs

/** What every tooth has: its contacts, its bulges, its collet. */
const common = (inner) => [
  { name: 'Zone de contact mésiale', t: 'far', dir: { m: 1 }, h: [0.35, 1] },
  { name: 'Zone de contact distale', t: 'far', dir: { m: -1 }, h: [0.3, 1] },
  { name: 'Maximum de bombé vestibulaire', t: 'far', dir: { v: 1 }, h: [0.05, 0.75], m: 0.35 },
  { name: `Maximum de bombé ${inner}`, t: 'far', dir: { v: -1 }, h: [0.05, 0.75], m: 0.35 },
  { name: 'Collet (ligne cervicale) vestibulaire', t: 'cervical', az: 90 },
  { name: `Collet (ligne cervicale) ${inner}`, t: 'cervical', az: 270 },
];

/** An incisor: its edge, its two angles, its shovel. */
const incisor = (upper) => {
  const inner = upper ? 'palatin' : 'lingual';
  const face = upper ? 'palatine' : 'linguale';
  return [
    { name: 'Bord libre (incisif)', t: 'far', dir: { o: 1 }, h: [0.6, 1.1], m: 0.2 },
    { name: 'Angle mésio-incisif', t: 'far', dir: { m: 0.75, o: 0.66 }, h: [0.6, 1.1] },
    { name: 'Angle disto-incisif', t: 'far', dir: { m: -0.75, o: 0.66 }, h: [0.6, 1.1] },
    { name: 'Cingulum', t: 'far', dir: { v: -1 }, h: [0.08, 0.4], m: 0.3 },
    { name: `Fosse ${face}`, t: 'hollow', h: [0.4, 0.75], m: 0.3 },
    { name: `Crête marginale ${face} mésiale`, t: 'far', dir: { m: 0.6, v: -0.8 }, h: [0.35, 0.8] },
    { name: `Crête marginale ${face} distale`, t: 'far', dir: { m: -0.6, v: -0.8 }, h: [0.35, 0.8] },
    ...common(inner),
    { name: 'Apex', t: 'apex', az: 0, spread: 180 },
  ];
};

/** A canine: one cusp, its two slopes and its ridges. */
const canine = (upper) => {
  const inner = upper ? 'palatin' : 'lingual';
  const face = upper ? 'palatine' : 'linguale';
  return [
    { name: 'Pointe cuspidienne', t: 'far', dir: { o: 1 }, h: [0.6, 1.1], m: 0.4 },
    { name: 'Versant cuspidien mésial', t: 'slope', side: 1 },
    { name: 'Versant cuspidien distal', t: 'slope', side: -1 },
    { name: 'Arête vestibulaire', t: 'far', dir: { v: 1, o: 0.3 }, h: [0.45, 0.8], m: 0.15 },
    { name: 'Cingulum', t: 'far', dir: { v: -1 }, h: [0.08, 0.4], m: 0.3 },
    { name: `Arête ${face}`, t: 'far', dir: { v: -1 }, h: [0.55, 0.85], m: 0.15 },
    { name: `Fossette ${face} mésiale`, t: 'hollow', h: [0.4, 0.75], m: [0.15, 0.55] },
    { name: `Fossette ${face} distale`, t: 'hollow', h: [0.4, 0.75], m: [-0.55, -0.15] },
    ...common(inner),
    { name: 'Apex', t: 'apex', az: 0, spread: 180 },
  ];
};

/** The occlusal table every posterior tooth shares. */
const table = () => [
  { name: 'Crête marginale mésiale', t: 'rim', side: 1 },
  { name: 'Crête marginale distale', t: 'rim', side: -1 },
];

export const TEETH = [
  { arch: 'sup', d: 1, rules: incisor(true), roots: ['Racine'], parts: 'anterior' },
  { arch: 'sup', d: 2, rules: [...incisor(true), { name: 'Foramen cæcum (puits palatin)', t: 'far', dir: { v: -1, o: -0.2 }, h: [0.3, 0.45], m: 0.15 }], roots: ['Racine'], parts: 'anterior' },
  { arch: 'sup', d: 3, rules: canine(true), roots: ['Racine'], parts: 'canine' },
  {
    arch: 'sup', d: 4, parts: 'posterior',
    cusps: [['Cuspide vestibulaire', 90], ['Cuspide palatine', 270]],
    roots: [['Racine vestibulaire', 90], ['Racine palatine', 270]],
    rules: [
      { name: 'Pointe de la cuspide vestibulaire', t: 'tip', az: 90 },
      { name: 'Pointe de la cuspide palatine', t: 'tip', az: 270 },
      { name: 'Sillon de coalescence (intercuspidien)', t: 'pit', at: [0, -0.1] },
      { name: 'Fossette marginale mésiale', t: 'pit', at: [0.55, -0.05] },
      { name: 'Fossette marginale distale', t: 'pit', at: [-0.55, -0.05] },
      ...table(),
      { name: 'Sillon d’échappement des aliments', t: 'far', dir: { m: 1, o: 0.4 }, h: [0.7, 0.95], v: 0.25 },
      { name: 'Arête vestibulaire', t: 'far', dir: { v: 1, o: 0.3 }, h: [0.45, 0.85], m: 0.15 },
      { name: 'Dépression mésiale (concavité de la couronne)', t: 'hollowSide', side: 1, h: [0.0, 0.4] },
      ...common('palatin'),
      { name: 'Tronc radiculaire (furcation)', t: 'furca', a: 90, b: 270 },
      { name: 'Apex vestibulaire', t: 'apex', az: 90 },
      { name: 'Apex palatin', t: 'apex', az: 270 },
    ],
  },
  {
    arch: 'sup', d: 5, parts: 'posterior',
    cusps: [['Cuspide vestibulaire', 90], ['Cuspide palatine', 270]],
    roots: ['Racine'],
    rules: [
      { name: 'Pointe de la cuspide vestibulaire', t: 'tip', az: 90 },
      { name: 'Pointe de la cuspide palatine', t: 'tip', az: 270 },
      { name: 'Sillon de coalescence (intercuspidien)', t: 'pit', at: [0, 0] },
      { name: 'Fossette marginale mésiale', t: 'pit', at: [0.5, 0] },
      { name: 'Fossette marginale distale', t: 'pit', at: [-0.5, 0] },
      ...table(),
      { name: 'Arête vestibulaire', t: 'far', dir: { v: 1, o: 0.3 }, h: [0.45, 0.85], m: 0.15 },
      ...common('palatin'),
      { name: 'Apex', t: 'apex', az: 0, spread: 180 },
    ],
  },
  ...[6, 7, 8].map((d) => ({
    arch: 'sup', d, parts: 'posterior',
    cusps: [
      ['Cuspide mésio-vestibulaire', 55], ['Cuspide disto-vestibulaire', 125],
      ['Cuspide mésio-palatine', 300], ['Cuspide disto-palatine', 235],
    ],
    roots: [['Racine mésio-vestibulaire', 60], ['Racine disto-vestibulaire', 125], ['Racine palatine', 270]],
    rules: [
      { name: 'Pointe de la cuspide mésio-vestibulaire', t: 'tip', az: 55 },
      { name: 'Pointe de la cuspide disto-vestibulaire', t: 'tip', az: 125 },
      { name: 'Pointe de la cuspide mésio-palatine', t: 'tip', az: 300 },
      { name: 'Pointe de la cuspide disto-palatine', t: 'tip', az: 225, spread: 40 },
      { name: 'Fosse centrale', t: 'pit', at: [0.15, 0.05] },
      { name: 'Fossette mésiale', t: 'pit', at: [0.6, 0] },
      { name: 'Fosse distale', t: 'pit', at: [-0.45, -0.2] },
      { name: 'Crête oblique', t: 'ridge', from: 'Pointe de la cuspide mésio-palatine', to: 'Pointe de la cuspide disto-vestibulaire' },
      ...table(),
      { name: 'Sillon vestibulaire', t: 'groove', a: 55, b: 125, h: [0.55, 0.9] },
      { name: 'Sillon disto-palatin', t: 'groove', a: 235, b: 300, h: [0.45, 0.9] },
      ...(d === 6 ? [{ name: 'Tubercule de Carabelli', t: 'far', dir: { v: -1, m: 0.45 }, h: [0.3, 0.7] }] : []),
      ...common('palatin'),
      { name: 'Tronc radiculaire (furcation vestibulaire)', t: 'furca', a: 60, b: 125 },
      { name: 'Apex mésio-vestibulaire', t: 'apex', az: 60 },
      { name: 'Apex disto-vestibulaire', t: 'apex', az: 125 },
      { name: 'Apex palatin', t: 'apex', az: 270 },
    ],
  })),

  { arch: 'inf', d: 1, rules: incisor(false), roots: ['Racine'], parts: 'anterior' },
  { arch: 'inf', d: 2, rules: incisor(false), roots: ['Racine'], parts: 'anterior' },
  { arch: 'inf', d: 3, rules: canine(false), roots: ['Racine'], parts: 'canine' },
  {
    arch: 'inf', d: 4, parts: 'posterior',
    cusps: [['Cuspide vestibulaire', 90], ['Cuspide linguale', 270]],
    roots: ['Racine'],
    rules: [
      { name: 'Pointe de la cuspide vestibulaire', t: 'tip', az: 90 },
      { name: 'Pointe de la cuspide linguale', t: 'tip', az: 270 },
      { name: 'Arête transverse', t: 'ridge', from: 'Pointe de la cuspide vestibulaire', to: 'Pointe de la cuspide linguale' },
      { name: 'Fossette marginale mésiale', t: 'pit', at: [0.5, -0.25] },
      { name: 'Fossette marginale distale', t: 'pit', at: [-0.5, -0.25] },
      ...table(),
      { name: 'Sillon mésio-lingual (d’échappement des aliments)', t: 'groove', a: 300, b: 350, h: [0.55, 0.95] },
      { name: 'Arête vestibulaire', t: 'far', dir: { v: 1, o: 0.3 }, h: [0.45, 0.85], m: 0.15 },
      ...common('lingual'),
      { name: 'Apex', t: 'apex', az: 0, spread: 180 },
    ],
  },
  {
    arch: 'inf', d: 5, parts: 'posterior',
    cusps: [['Cuspide vestibulaire', 90], ['Cuspide mésio-linguale', 300], ['Cuspide disto-linguale', 240]],
    roots: ['Racine'],
    rules: [
      { name: 'Pointe de la cuspide vestibulaire', t: 'tip', az: 90 },
      { name: 'Pointe de la cuspide mésio-linguale', t: 'tip', az: 305, spread: 35 },
      { name: 'Pointe de la cuspide disto-linguale', t: 'tip', az: 235, spread: 35 },
      { name: 'Fosse centrale', t: 'pit', at: [0, -0.1] },
      { name: 'Fossette marginale mésiale', t: 'pit', at: [0.55, 0] },
      { name: 'Fossette marginale distale', t: 'pit', at: [-0.55, 0] },
      ...table(),
      { name: 'Sillon lingual', t: 'groove', a: 240, b: 300, h: [0.55, 0.95] },
      { name: 'Arête vestibulaire', t: 'far', dir: { v: 1, o: 0.3 }, h: [0.45, 0.85], m: 0.15 },
      ...common('lingual'),
      { name: 'Apex', t: 'apex', az: 0, spread: 180 },
    ],
  },
  {
    arch: 'inf', d: 6, parts: 'posterior',
    cusps: [
      ['Cuspide mésio-vestibulaire', 50], ['Cuspide disto-vestibulaire', 105], ['Cuspide distale', 150],
      ['Cuspide mésio-linguale', 305], ['Cuspide disto-linguale', 235],
    ],
    roots: [['Racine mésiale', 0], ['Racine distale', 180]],
    rules: [
      { name: 'Pointe de la cuspide mésio-vestibulaire', t: 'tip', az: 50, spread: 30 },
      { name: 'Pointe de la cuspide disto-vestibulaire', t: 'tip', az: 105, spread: 22 },
      { name: 'Pointe de la cuspide distale', t: 'tip', az: 155, spread: 22 },
      { name: 'Pointe de la cuspide mésio-linguale', t: 'tip', az: 305, spread: 35 },
      { name: 'Pointe de la cuspide disto-linguale', t: 'tip', az: 235, spread: 35 },
      { name: 'Fosse centrale', t: 'pit', at: [0, 0] },
      { name: 'Fossette mésiale', t: 'pit', at: [0.62, 0] },
      { name: 'Fossette distale', t: 'pit', at: [-0.62, 0] },
      ...table(),
      { name: 'Sillon mésio-vestibulaire', t: 'groove', a: 50, b: 105, h: [0.5, 0.9] },
      { name: 'Sillon disto-vestibulaire', t: 'groove', a: 105, b: 155, h: [0.5, 0.9] },
      { name: 'Sillon lingual', t: 'groove', a: 235, b: 305, h: [0.5, 0.9] },
      ...common('lingual'),
      { name: 'Tronc radiculaire (furcation vestibulaire)', t: 'furca', a: 0, b: 180, side: 90 },
      { name: 'Apex mésial', t: 'apex', az: 0 },
      { name: 'Apex distal', t: 'apex', az: 180 },
    ],
  },
  ...[7, 8].map((d) => ({
    arch: 'inf', d, parts: 'posterior',
    cusps: [
      ['Cuspide mésio-vestibulaire', 55], ['Cuspide disto-vestibulaire', 125],
      ['Cuspide mésio-linguale', 305], ['Cuspide disto-linguale', 235],
    ],
    roots: [['Racine mésiale', 0], ['Racine distale', 180]],
    rules: [
      { name: 'Pointe de la cuspide mésio-vestibulaire', t: 'tip', az: 55 },
      { name: 'Pointe de la cuspide disto-vestibulaire', t: 'tip', az: 125 },
      { name: 'Pointe de la cuspide mésio-linguale', t: 'tip', az: 305 },
      { name: 'Pointe de la cuspide disto-linguale', t: 'tip', az: 235 },
      { name: 'Fosse centrale', t: 'pit', at: [0, 0] },
      { name: 'Fossette mésiale', t: 'pit', at: [0.6, 0] },
      { name: 'Fossette distale', t: 'pit', at: [-0.6, 0] },
      ...table(),
      { name: 'Sillon vestibulaire', t: 'groove', a: 55, b: 125, h: [0.5, 0.9] },
      { name: 'Sillon lingual', t: 'groove', a: 235, b: 305, h: [0.5, 0.9] },
      ...common('lingual'),
      { name: 'Tronc radiculaire (furcation vestibulaire)', t: 'furca', a: 0, b: 180, side: 90 },
      { name: 'Apex mésial', t: 'apex', az: 0 },
      { name: 'Apex distal', t: 'apex', az: 180 },
    ],
  })),
].map((t) => ({
  ...t,
  id: `dent-${t.arch}-${t.d}`,
  name: NAME[t.arch][t.d],
  crown: CROWN[t.arch][t.d][0],
  curve: CROWN[t.arch][t.d][1],
  fdi: t.arch === 'sup' ? [10 + t.d, 20 + t.d] : [40 + t.d, 30 + t.d],
}));

/** The parts a tooth's surface is divided into, in order. */
export function partNames(tooth) {
  const inner = tooth.arch === 'sup' ? 'palatine' : 'linguale';
  const roots = tooth.roots.map((r) => (Array.isArray(r) ? r[0] : r));
  if (tooth.parts === 'anterior' || tooth.parts === 'canine') {
    return [
      tooth.parts === 'canine' ? 'Pointe et versants cuspidiens' : 'Bord libre',
      'Face vestibulaire', `Face ${inner}`, 'Cingulum', 'Face mésiale', 'Face distale', ...roots,
    ];
  }
  return [...tooth.cusps.map((c) => c[0]), ...(roots.length > 1 ? ['Tronc radiculaire'] : []), ...roots];
}

export const toothOf = (id) => TEETH.find((t) => t.id === id) || null;

/** Each tooth's model as a bundle, beside the regional ones. */
export const TOOTH_BUNDLES = TEETH.map((t) => ({
  id: t.id,
  module: 'anatomie-dentaire',
  source: 'dundee',
  tissue: 'tooth',
  title: t.name,
  subtitle: `${t.fdi.join(' et ')} — agrandie quatre fois`,
  credit: 'Dent : University of Dundee, School of Dentistry (Sketchfab), CC BY 4.0 — version modifiée',
  parts: { [t.id]: t.name },
  tints: { [t.name]: '#EFE6D2' },
}));
