// What each year studies of the body this semester, for Anatomie 3D.
//
// «Le corps entier» opened on the whole body for everybody; the owner's rule
// (2026-12-03) is that it opens on what the student is being taught: the limbs
// in first year, the head and the neck in second, with that region's systems
// one tap apart. The whole body stays one tap away.
//
// A part is cut by where a structure sits and, for what ties a limb to the
// trunk, by its name: the sciatic nerve begins in the pelvis and the pectoral
// on the ribs, and both are asked about the limb. A limb is shown on one side.

const ARM = /deltoïde|pectoral|grand rond|petit rond|subscap|suprascap|épineux|sous-clav|subclav|plexus brachial|axillaire|cutané médial du bras|scapula|thoraco-dorsal|thoracique latérale|thoraco-acromial|division (antérieure|postérieure) du tronc/i;
const LEG = /fessier|glutéa|^iliaque$|iliaque — |pectiné|piriforme|jumeau|obturat|fémora|ischiatique|de la cuisse|saphène|inguina|sacrotubéral|os coxal|tenseur du fascia|sartorius|adducteur|gracile|semi-|carré fémoral/i;
const NOT_LEG = /pénis|testic|épididyme|génito|ilio-inguinal/i;
const NOT_ARM = /grand dorsal|dentelé|sterno-|omohyoïdien|segmentaire/i;
const NOT_NECK = /côte|costa|sternum|manubrium|pectora|dentelé|rhombo|scapula|deltoïde|cardiaque|ligament sterno-/i;
const inBox = (c, lo, hi) => c.every((v, i) => v >= lo[i] && v <= hi[i]);

/** Each part: its name, who belongs to it, what the camera frames, its systems. */
export const PARTS = {
  'membre-sup': {
    name: 'Membre supérieur', box: [[0.02, 0.69, -0.12], [0.335, 1.44, 0.1]], from: [0.45, 0.05, 1], views: ['myo', 'os', 'arthro', 'vasc', 'neuro'],
    test: ({ n, r, c }) => c[0] > 0.02 && c[1] > 0.66 && !NOT_ARM.test(n)
      && (r === 'membre-sup' ? c[0] > 0.12 || c[1] > 1.1 : c[1] > 1.1 && c[0] > 0.07 && ARM.test(n)),
  },
  'membre-inf': {
    name: 'Membre inférieur', box: [[0.0, 0.0, -0.11], [0.16, 1.02, 0.14]], from: [0.45, 0.05, 1], views: ['myo', 'os', 'arthro', 'vasc', 'neuro'],
    test: ({ n, r, c }) => c[0] > 0.005 && c[1] < 1.02 && !NOT_LEG.test(n)
      && (r === 'membre-inf' || (c[0] < 0.14 && LEG.test(n))),
  },
  'tete-cou': {
    name: 'Tête et cou', box: [[-0.09, 1.4, -0.11], [0.09, 1.72, 0.11]], from: [0.6, 0.05, 1], views: ['myo', 'os', 'vasc', 'neuro', 'splanch', 'neuroc', 'arthro'],
    test: ({ n, c }) => !NOT_NECK.test(n) && inBox(c, [-0.125, 1.395, -0.13], [0.125, 1.76, 0.12]),
  },
  thorax: {
    name: 'Thorax', box: [[-0.16, 1.05, -0.12], [0.16, 1.47, 0.15]], from: [0.35, 0.05, 1], views: ['splanch', 'os', 'myo', 'vasc', 'neuro'],
    test: ({ r, c }) => r === 'thorax' && Math.abs(c[0]) < 0.17,
  },
  abdomen: {
    name: 'Abdomen', box: [[-0.15, 0.9, -0.14], [0.15, 1.25, 0.17]], from: [0.35, 0.05, 1], views: ['splanch', 'os', 'myo', 'vasc', 'neuro'],
    test: ({ r, c }) => inBox(c, [-0.17, 0.88, -0.15], [0.17, 1.27, 0.18]) && !/^membre/.test(r || ''),
  },
  bassin: {
    name: 'Bassin', box: [[-0.15, 0.76, -0.12], [0.15, 1.02, 0.12]], from: [0.35, 0.1, 1], views: ['splanch', 'os', 'myo', 'vasc', 'neuro'],
    test: ({ c }) => inBox(c, [-0.16, 0.74, -0.14], [0.16, 1.02, 0.13]),
  },
};

// The dental and pharmacy first years study medicine's first year.
const YEARS = {
  pcem1: { like: 'pcem1', S1: ['membre-sup', 'membre-inf'], S2: ['thorax', 'abdomen'] },
  pced1: { like: 'pcem1', S1: ['membre-sup', 'membre-inf'], S2: ['thorax', 'abdomen'] },
  pcep1: { like: 'pcem1', S1: ['membre-sup', 'membre-inf'], S2: [] },
  pcem2: { like: 'pcem2', S1: ['tete-cou'], S2: ['abdomen', 'bassin'] },
};

/** The semester being taught: the second runs from March to August. */
export const termNow = (d = new Date()) => (d.getMonth() >= 2 && d.getMonth() <= 7 ? 'S2' : 'S1');

/** { parts, promo, semester } — what this year is on, or null for the whole body. */
export function programOf(promo, term = termNow()) {
  const y = YEARS[String(promo || '').toLowerCase()];
  return y?.[term]?.length ? { parts: y[term], promo: y.like, semester: term } : null;
}
