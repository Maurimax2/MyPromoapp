// The teeth, the jaws and the gums, from Dental Scope.
//
//   node scripts/carve-dents.mjs --src ../dental-scope --dundee ../dundee [--draft]
//
// Dental Scope (github.com/Yoosseph/dental-scope) is an open dental atlas
// built on BodyParts3D: all 32 permanent teeth, the maxillae, the mandible,
// the gums, each tooth's inside in its own file. Its models are CC BY-SA 2.1
// JP (derived from BodyParts3D), its code MIT. Clone it beside this project;
// this reads public/models/core.glb, the arches.
//
// Its axes are the body's (x to the patient's left, y up, z forward), in
// centimetres; ours are metres. It is drawn as a set of its own, like the
// thorax from Nouakchott (lib/anatomy/body.js, DENTS): a mouth, consistent
// with itself, never placed inside the body.
//
// The mandible is carved a little open (OPEN, about the condyles), so that
// both arches show their biting surfaces without anybody having to work a
// jaw. Occlusion, when it comes, carves its own closed copy.
//
// The teeth themselves are the University of Dundee School of Dentistry's
// scans (Sketchfab, CC BY 4.0) when --dundee names the folder they were
// downloaded to (each zip unpacked into <dundee>/x/<name>/): real teeth, far
// finer than BodyParts3D's, each fitted by shape onto Dental Scope's tooth in
// the same place (scripts/dundee-teeth.mjs). A fit worse than MAX_FIT keeps
// Dental Scope's tooth and says so. The jaws and the gums stay Dental Scope's.
//
// Every structure must have a description (lib/anatomy/notes-body/dents.js);
// --draft lets a carve through without, for looking at the shapes only.

import { readFileSync, writeFileSync, existsSync, statSync, renameSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
import { normalsOf } from './fbx-meshes.mjs';
import { centroid, boxOf, glb, flipWinding } from './spl-lib.mjs';
import { DUNDEE_FILE, readScan, fitTooth, place } from './dundee-teeth.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const DRAFT = process.argv.includes('--draft');
const DUNDEE = arg('dundee', null) ? resolve(arg('dundee')) : null;
// Metres. Two different people's teeth differ by about half a millimetre to a
// millimetre on average (the fits run 0.5–1.0 mm); a scan laid on the wrong
// way round lands well past 1.5 mm. Past this, the scan is not trusted there.
const MAX_FIT = 0.0015;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SRC = resolve(arg('src', '../dental-scope'));
const OUT = join(ROOT, 'public/anatomy/dents');
const TMP = join(os.tmpdir(), 'mypromo-dents');
const GLTFPACK = join(ROOT, 'node_modules/gltfpack/cli.js');
mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

// three.js decodes their meshopt-compressed, quantized files, in Node as in a
// browser. Imported by path: three's package does not export its examples.
const three = (p) => import(pathToFileURL(join(ROOT, 'node_modules/three', p)).href);
const THREE = await three('build/three.module.js');
const { GLTFLoader } = await three('examples/jsm/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await three('examples/jsm/libs/meshopt_decoder.module.js');

const NOTES = await import(pathToFileURL(join(ROOT, 'lib/anatomy/notes-body/dents.js')).href)
  .then((m) => m.DENTS_NOTES).catch(() => ({}));

// ------------------------------------------------------------------ the names

// A tooth by its FDI number: the quadrant (1 upper right, 2 upper left,
// 3 lower left, 4 lower right) and its place counted from the midline.
const PLACE = {
  1: 'Incisive centrale', 2: 'Incisive latérale', 3: 'Canine', 4: 'Première prémolaire',
  5: 'Deuxième prémolaire', 6: 'Première molaire', 7: 'Deuxième molaire', 8: 'Troisième molaire',
};
// Coloured by the group they are taught in, like the muscles.
const GROUP = { 1: 'incisor', 2: 'incisor', 3: 'canine', 4: 'premolar', 5: 'premolar', 6: 'molar', 7: 'molar', 8: 'molar' };
export const GROUP_COLOUR = { incisor: '#F1E4C3', canine: '#E9C98F', premolar: '#B9D7C4', molar: '#AFC0DD' };

function tooth(fdi) {
  const q = Math.floor(fdi / 10), d = fdi % 10;
  const upper = q === 1 || q === 2;
  return {
    system: upper ? 'dents-sup' : 'dents-inf',
    n: `${PLACE[d]} ${upper ? 'supérieure' : 'inférieure'}`,
    s: q === 1 || q === 4 ? 'r' : 'l',
    k: 'tooth', t: GROUP_COLOUR[GROUP[d]], f: fdi,
    // One description per kind of tooth: the left and the right are the same tooth.
    b: `dent-${upper ? 'sup' : 'inf'}-${d}`,
    lower: !upper,
  };
}

const OTHER = {
  'gingiva-upper': { system: 'maxillaire', n: 'Gencive supérieure', k: 'mucosa', b: 'gencive-sup' },
  'gingiva-lower': { system: 'mandibule', n: 'Gencive inférieure', k: 'mucosa', b: 'gencive-inf', lower: true },
  'maxilla-right': { system: 'maxillaire', n: 'Maxillaire', s: 'r', k: 'bone', b: 'maxillaire' },
  'maxilla-left': { system: 'maxillaire', n: 'Maxillaire', s: 'l', k: 'bone', b: 'maxillaire' },
  'maxillary-alveolar-process-right': { system: 'maxillaire', n: 'Processus alvéolaire du maxillaire', s: 'r', k: 'bone', b: 'maxillaire-alveolaire' },
  'maxillary-alveolar-process-left': { system: 'maxillaire', n: 'Processus alvéolaire du maxillaire', s: 'l', k: 'bone', b: 'maxillaire-alveolaire' },
  'mandible-body': { system: 'mandibule', n: 'Mandibule', k: 'bone', b: 'mandibule', lower: true },
  'mandibular-alveolar-process': { system: 'mandibule', n: 'Partie alvéolaire de la mandibule', k: 'bone', b: 'mandibule-alveolaire', lower: true },
  'mandibular-condyle-right': { system: 'mandibule', n: 'Processus condylaire', s: 'r', k: 'bone', b: 'mandibule-condyle', lower: true },
  'mandibular-condyle-left': { system: 'mandibule', n: 'Processus condylaire', s: 'l', k: 'bone', b: 'mandibule-condyle', lower: true },
};
// The maxillary sinuses are Dental Scope's own drawing, not BodyParts3D's;
// they are left for the lesson that needs them.
const SKIP = /sinus/;

// How much of each system's detail is kept. Dental Scope's teeth are about
// 20,000 triangles each, well past what a phone shows on a whole mouth;
// one tooth studied alone comes from its own file.
// Dundee's teeth are 46,000 to 96,000 triangles each; about a sixth of that
// keeps their grooves and cusps on a phone.
const RATIO = DUNDEE
  ? { 'dents-sup': 0.16, 'dents-inf': 0.16, maxillaire: 0.3, mandibule: 0.3 }
  : { 'dents-sup': 0.22, 'dents-inf': 0.22, maxillaire: 0.3, mandibule: 0.3 };
const ORDER = ['dents-sup', 'dents-inf', 'maxillaire', 'mandibule'];
const OPEN = THREE.MathUtils.degToRad(10);

// ------------------------------------------------------------------ the meshes

const buf = readFileSync(join(SRC, 'public/models/core.glb'));
const gltf = await new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', ok, no));
gltf.scene.updateMatrixWorld(true);

const found = [];
gltf.scene.traverse((o) => { if (o.isMesh) found.push(o); });

// The jaw opens about the line through both condyles.
const condyles = new THREE.Box3();
for (const o of found) if (/condyle/.test(o.name)) condyles.expandByObject(o);
const hinge = condyles.getCenter(new THREE.Vector3());
const open = new THREE.Matrix4().makeTranslation(hinge.x, hinge.y, hinge.z)
  .multiply(new THREE.Matrix4().makeRotationX(OPEN))
  .multiply(new THREE.Matrix4().makeTranslation(-hinge.x, -hinge.y, -hinge.z));

const v = new THREE.Vector3();
function geometryOf(o, lower) {
  const pos = o.geometry.attributes.position;
  const m = o.matrixWorld.clone();
  if (lower) m.premultiply(open);
  const positions = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(m).multiplyScalar(0.01);   // cm → m
    positions[i * 3] = v.x; positions[i * 3 + 1] = v.y; positions[i * 3 + 2] = v.z;
  }
  const indices = o.geometry.index
    ? Uint32Array.from(o.geometry.index.array)
    : Uint32Array.from({ length: pos.count }, (_, i) => i);
  return { positions, indices };
}

// ------------------------------------------------------------------ Dundee

const scans = new Map();
const pairs = new Map();
/** The side of a square as big as the surface: a size no way of holding it changes. */
function areaOf({ positions: p, indices: ix }) {
  let sum = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3];
    const u = [0, 1, 2].map((k) => p[b + k] - p[a + k]), w = [0, 1, 2].map((k) => p[c + k] - p[a + k]);
    sum += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
  }
  return Math.sqrt(sum);
}
const credits = new Set();
const fits = [];
const kept = [];
// The size of each tooth, from the course: the table under every tooth in
// «Nomenclature des dents permanentes» (PCED2, Anatomie dentaire), read at
// scale 1 in centimetres and written here in millimetres —
//   md   ⊕GØMoD, the crown's greatest width mesio-distal
//   vl   ⊕GØVoL, its greatest width vestibulo-lingual
//   ht   HT, the whole tooth's height
//   hc   HC, the crown's height (the vestibular one where V and L differ)
// The course has no table for 17, 18 and 38; those three are Wheeler's.
// These are not Wheeler's elsewhere: the course's upper central is 9 mm
// against a 6 mm lateral, and its lower first premolar is thinner than the
// second («en série ascendante»). Dental Scope's teeth are all about one
// size, so each scan is sized from this, in all three directions, and the
// arch is laid out again, tooth against tooth.
const SIZE = {
  sup: {
    1: { md: 9, vl: 7.4, ht: 23, hc: 11 }, 2: { md: 6, vl: 6, ht: 22, hc: 9 },
    3: { md: 8, vl: 8, ht: 27, hc: 10 }, 4: { md: 7, vl: 10, ht: 23, hc: 9 },
    5: { md: 7, vl: 10, ht: 22, hc: 8 }, 6: { md: 10.4, vl: 12, ht: 24, hc: 8 },
    7: { md: 9, vl: 11, ht: 20, hc: 7 }, 8: { md: 8.5, vl: 10, ht: 17, hc: 6.5 },
  },
  inf: {
    1: { md: 5, vl: 6, ht: 21, hc: 9 }, 2: { md: 6, vl: 6.5, ht: 22, hc: 10 },
    3: { md: 7.4, vl: 8, ht: 27, hc: 11 }, 4: { md: 7, vl: 8.4, ht: 22, hc: 8 },
    5: { md: 7, vl: 9.4, ht: 23, hc: 8 }, 6: { md: 11.4, vl: 11, ht: 25.4, hc: 9.4 },
    7: { md: 11, vl: 10.4, ht: 21.4, hc: 9.4 }, 8: { md: 10, vl: 9.5, ht: 18, hc: 7 },
  },
};
const WIDTH = Object.fromEntries(Object.entries(SIZE).map(([a, t]) => [a, Object.fromEntries(Object.entries(t).map(([d, z]) => [d, z.md]))]));
// The widths the arch was first sized from (Wheeler's), kept only to give
// each tooth the height that was checked to sit inside Dental Scope's bone.
const FIT = {
  sup: { 1: 8.5, 2: 6.5, 3: 7.5, 4: 7, 5: 6.5, 6: 10, 7: 9, 8: 8.5 },
  inf: { 1: 5, 2: 5.5, 3: 7, 4: 7, 5: 7, 6: 11, 7: 10.5, 8: 10 },
};
// Millimetres between two crowns: teeth touch at a point, not along a face.
const GAP = 0.05;
// Roots that came out through the gum at their tip: the tip is bent back
// towards the tongue, the way a lateral incisor's root does curve.
const BEND = { sup2: 1.3, sup3: 1.4, inf2: -1.5, inf3: -2 };
// A whole tooth moved inward, in millimetres: the lower canine on its socket
// stood proud of the mandible and its root showed through the bone.
const INSET = { inf2: -0.8, inf3: -1.5 };

const crownOf = (p, upper) => {
  const [lo, hi] = boxOf(p);
  const cut = upper ? lo[1] + (hi[1] - lo[1]) * 0.4 : hi[1] - (hi[1] - lo[1]) * 0.4;
  const keep = [];
  for (let i = 0; i < p.length; i += 3) if (upper ? p[i + 1] < cut : p[i + 1] > cut) keep.push(p[i], p[i + 1], p[i + 2]);
  return Float32Array.from(keep);
};
const widthAlong = (p, t) => {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < p.length; i += 3) { const s = p[i] * t[0] + p[i + 2] * t[1]; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  return hi - lo;
};

/**
 * Lays an arch out again: every left tooth sized from WIDTH, set along the
 * curve Dental Scope's crowns follow, each touching the next; the right side
 * the exact mirror of the left.
 */
const SCALE = {};
const FRAMES = {};
function arrange(items, upper) {
  const q = upper ? 2 : 3, arch = upper ? 'sup' : 'inf';
  const left = new Map(items.filter((it) => Math.floor(it.f / 10) === q).map((it) => [it.f % 10, it]));
  const right = new Map(items.filter((it) => Math.floor(it.f / 10) === (upper ? 1 : 4)).map((it) => [it.f % 10, it]));
  // The midline, and the curve through the crowns from it.
  const mid = [...left.keys()].reduce((n, d) => n + (centroid(left.get(d).scope.positions)[0] + centroid(right.get(d).scope.positions)[0]) / 2, 0) / left.size;
  const c1 = centroid(crownOf(left.get(1).scope.positions, upper));
  const knots = [[mid, c1[1], c1[2] + 0.0012]];
  for (let d = 1; d <= 8; d++) knots.push(centroid(crownOf(left.get(d).scope.positions, upper)));
  const arc = [0];
  for (let i = 1; i < knots.length; i++) arc.push(arc[i - 1] + Math.hypot(knots[i][0] - knots[i - 1][0], knots[i][2] - knots[i - 1][2]));
  const at = (s) => {
    let i = 1;
    while (i < arc.length - 1 && arc[i] < s) i++;
    const f = (s - arc[i - 1]) / (arc[i] - arc[i - 1]);
    const p = [0, 1, 2].map((k) => knots[i - 1][k] + f * (knots[i][k] - knots[i - 1][k]));
    return { p };
  };
  // The way the arch runs at a point: measured across a few millimetres, so
  // it turns smoothly instead of at every crown.
  const along = (s) => {
    const a = at(Math.max(0, s - 0.004)).p, b = at(Math.min(arc[arc.length - 1], s + 0.004)).p;
    const t = [b[0] - a[0], b[2] - a[2]], n = Math.hypot(...t);
    return { ...at(s), t: [t[0] / n, t[1] / n] };
  };
  // How much bigger than the book this jaw is: its crowns' own widths, summed.
  let scope = 0, book = 0;
  for (let d = 1; d <= 8; d++) {
    scope += widthAlong(crownOf(left.get(d).scope.positions, upper), along(arc[d]).t);
    book += WIDTH[arch][d] + GAP;
  }
  // Dental Scope's lower teeth are a fifth wider than its upper ones, against
  // the book; taken at the upper's scale, they left empty sockets all along
  // the gum. So the lower arch meets the two halfway: inside each arch the
  // teeth keep the book's proportions exactly.
  const k = upper ? (SCALE.k = scope / book) : Math.sqrt(SCALE.k * scope / book);
  console.log(`  ${arch}: sockets ${(arc[8] * 1000).toFixed(1)} mm along, crowns ${(k * book * 1000 - WIDTH[arch][8] * k * 500).toFixed(1)} mm`);
  console.log(`  ${arch}: the jaw is ${(k * 1000).toFixed(2)} × the book's size (its own crowns: ${(scope / book * 1000).toFixed(2)})`);
  let s = 0;
  for (let d = 1; d <= 8; d++) {
    const it = left.get(d), p = it.positions;
    const want = WIDTH[arch][d] * k;
    // An upper tooth is laid against its neighbour from the midline. A lower
    // one sits on its own socket: Dental Scope's mandible spaces its sockets
    // along a longer curve than the crowns cover side by side, and laid
    // edge to edge the lower teeth left an empty socket between each pair —
    // read by the dental students as a missing premolar.
    const from = along(arc[d]), to = upper ? along(s + want / 2) : from;
    const c = centroid(crownOf(p, upper));
    // The crown sized on its own two directions: along the arch from its
    // width, across it from its thickness. Its height is what fits the
    // bone (FIT): Dental Scope's jaws are thinner than a real one, and the
    // course's full root lengths came out through the bone at the canines
    // and the lower incisors. The single-tooth atlas, where the
    // whole tooth is seen, has the course's heights (carve-dent-atlas.mjs).
    const sz = SIZE[arch][d], cr = crownOf(p, upper), nIn = [-from.t[1], from.t[0]];
    const fx = want / widthAlong(cr, from.t);
    const fz = sz.vl * k / widthAlong(cr, nIn);
    const fy = FIT[arch][d] * k / widthAlong(cr, from.t);
    const turn = Math.atan2(to.t[1], to.t[0]) - Math.atan2(from.t[1], from.t[0]);
    const cs = Math.cos(turn), sn = Math.sin(turn);
    const bend = (BEND[arch + d] || 0) / 1000;
    const inset = (INSET[arch + d] || 0) / 1000;
    const [lo, hi] = boxOf(p);
    for (let i = 0; i < p.length; i += 3) {
      const dx = p[i] - c[0], dz = p[i + 2] - c[2];
      const a = (dx * from.t[0] + dz * from.t[1]) * fx, b = (dx * nIn[0] + dz * nIn[1]) * fz;
      let x = a * from.t[0] + b * nIn[0], y = (p[i + 1] - c[1]) * fy, z = a * from.t[1] + b * nIn[1];
      // Turned with the curve: x along it, z across it (a rotation about y in xz).
      [x, z] = [x * cs - z * sn, x * sn + z * cs];
      // The root's tip bent towards the inside of the arch.
      const root = Math.max(0, ((upper ? p[i + 1] - lo[1] : hi[1] - p[i + 1]) / (hi[1] - lo[1]) - 0.45) / 0.55);
      const inward = [-to.t[1], to.t[0]];
      p[i] = to.p[0] + x + inward[0] * (bend * root * root + inset);
      p[i + 1] = c[1] + (to.p[1] - from.p[1]) + y;
      p[i + 2] = to.p[2] + z + inward[1] * (bend * root * root + inset);
    }
    s += want + GAP * k;
    // How this tooth stands, for the single-tooth atlas (carve-dent-atlas.mjs):
    // the turn from the scan's own axes into the mouth, and which way is
    // mesial and which vestibular once there.
    const R = pairs.get(DUNDEE_FILE[arch][d]).T.R;
    const Y = [[cs, 0, -sn], [0, 1, 0], [sn, 0, cs]];
    FRAMES[`${arch}${d}`] = {
      R: Y.map((row) => [0, 1, 2].map((c) => row[0] * R[0][c] + row[1] * R[1][c] + row[2] * R[2][c])),
      mesial: [-to.t[0], 0, -to.t[1]], vestibular: [-to.t[1], 0, to.t[0]],
      occlusal: [0, upper ? -1 : 1, 0], width: WIDTH[arch][d], size: SIZE[arch][d],
    };
    const r = right.get(d);
    r.positions = p.map((x, i) => (i % 3 ? x : 2 * mid - x));
    r.indices = flipWinding(it.indices);
  }
}

/** The Dundee scan for this tooth, fitted onto Dental Scope's (`target`, metres). */
function scanned(fdi, target) {
  const q = Math.floor(fdi / 10), d = fdi % 10;
  const name = DUNDEE_FILE[q === 1 || q === 2 ? 'sup' : 'inf'][d];
  const dir = join(DUNDEE, 'x', name);
  if (!existsSync(join(dir, 'scene.gltf'))) { kept.push(`${fdi} (no scan)`); return target; }
  if (!scans.has(name)) scans.set(name, readScan(dir));
  const scan = scans.get(name);
  // Dental Scope's arches are exact mirrors, so the left tooth is fitted and
  // the right one is its mirror: the pair can never disagree.
  const right = q === 1 || q === 4;
  const twin = (right ? { 1: 2, 4: 3 }[q] : { 2: 1, 3: 4 }[q]) * 10 + d;
  if (!pairs.has(name)) {
    const other = geometryOf(found.find((o) => o.name === `tooth-${twin}`), q > 2);
    const left = right ? other : target;
    const fit = fitTooth(scan.positions, left.positions, { upper: q < 3, scale: areaOf(left) / areaOf(scan) });
    pairs.set(name, fit);
  }
  const fit = pairs.get(name);
  fits.push({ fdi, err: fit.err });
  console.log(`  ${fdi}  ${name.padEnd(28)} ${right ? 'mirrored' : 'as is   '}  turned ${fit.turn.toFixed(0).padStart(3)}°  fit ${(fit.err * 1000).toFixed(2)} mm`);
  if (fit.err > MAX_FIT) { kept.push(`${fdi} (${(fit.err * 1000).toFixed(1)} mm)`); return target; }
  if (scan.credit) credits.add(scan.credit);
  // The right side is made again from the left once the arch is laid out.
  return place(scan, fit);
}

const systems = new Map(ORDER.map((s) => [s, []]));
const missing = [];
for (const o of found) {
  if (SKIP.test(o.name)) continue;
  const t = o.name.match(/^tooth-(\d\d)$/);
  const what = t ? tooth(Number(t[1])) : OTHER[o.name];
  if (!what) throw new Error(`Dental Scope has a mesh nobody named: ${o.name} — add it to OTHER or SKIP`);
  const note = NOTES[what.b] || null;
  if (!note) missing.push(what.b);
  let geometry = geometryOf(o, what.lower);
  const scope = geometry;
  if (t && DUNDEE) geometry = scanned(Number(t[1]), geometry);
  systems.get(what.system).push({ ...what, note, ...geometry, scope });
}
if (DUNDEE) {
  const errs = fits.map((f) => f.err);
  console.log(`Dundee: ${fits.length - kept.length} of ${fits.length} teeth from the scans, mean fit ${(errs.reduce((a, b) => a + b, 0) / errs.length * 1000).toFixed(2)} mm`);
  if (kept.length) console.log(`  kept Dental Scope's for ${kept.join(', ')}`);
}
if (DUNDEE) for (const system of ['dents-sup', 'dents-inf']) arrange(systems.get(system), system === 'dents-sup');
if (DUNDEE) writeFileSync(join(ROOT, 'scripts/data/dents-frames.json'), `${JSON.stringify(FRAMES, null, 1)}
`);
if (missing.length && !DRAFT) {
  throw new Error(`no description for ${[...new Set(missing)].join(', ')} — write them in lib/anatomy/notes-body/dents.js (or carve with --draft to look only)`);
}

// ------------------------------------------------------------------ the files

const grow = (box, b) => (box
  ? [box[0].map((x, k) => Math.min(x, b[0][k])), box[1].map((x, k) => Math.max(x, b[1][k]))]
  : [b[0].slice(), b[1].slice()]);
const round = (b) => b.map((p) => p.map((x) => Math.round(x * 1000) / 1000));
const flat = (t) => (typeof t === 'string' ? t.replace(/\s+/g, ' ').trim() : t);
const PREFIX = { 'dents-sup': 'ds', 'dents-inf': 'di', maxillaire: 'mx', mandibule: 'md' };
const boxes = {};
const index = { layers: {}, regions: {} };

for (const [system, items] of systems) {
  // Teeth in their number's order, so a list reads like a dental chart.
  items.sort((a, b) => (a.f || 99) - (b.f || 99) || a.n.localeCompare(b.n, 'fr') || (a.s || '').localeCompare(b.s || ''));
  const meshes = [], manifest = [], described = {};
  items.forEach((item, i) => {
    const id = `${PREFIX[system]}${i}`;
    const normals = Float32Array.from(normalsOf(item.positions, item.indices), (x) => x / 32767);
    meshes.push({ id, positions: item.positions, normals, indices: item.indices });
    boxes[system] = grow(boxes[system], boxOf(item.positions));
    const c = centroid(item.positions).map((x) => Math.round(x * 1000) / 1000);
    const entry = { id, n: item.n, k: item.k, b: item.b, r: 'tete', c };
    if (item.s) entry.s = item.s;
    if (item.t) entry.t = item.t;
    if (item.f) entry.f = item.f;
    manifest.push(entry);
    if (item.note) described[item.b] = { note: Object.fromEntries(Object.entries(item.note).map(([k, x]) => [k, flat(x)])) };
  });
  writeFileSync(join(TMP, `${system}.raw.glb`), glb(meshes));
  execFileSync(process.execPath, [GLTFPACK, '-i', `${system}.raw.glb`, '-o', `${system}.glb`, '-cc', '-kn', '-si', String(RATIO[system])],
    { stdio: 'inherit', cwd: TMP });
  renameSync(join(TMP, `${system}.glb`), join(OUT, `${system}.glb`));
  writeFileSync(join(OUT, `${system}.json`), JSON.stringify({ system, items: manifest }));
  writeFileSync(join(OUT, `${system}.defs.json`), JSON.stringify(described));
  const tris = items.reduce((n, it) => n + it.indices.length / 3, 0);
  const bytes = statSync(join(OUT, `${system}.glb`)).size;
  index.layers[system] = { bytes, count: items.length, tris: Math.round(tris * RATIO[system]) };
  console.log(`${system.padEnd(11)} ${String(items.length).padStart(3)} structures  ${(bytes / 1e6).toFixed(2)} MB  ~${Math.round(tris * RATIO[system] / 1000)}k triangles`);
}

index.regions = {
  corps: round(Object.values(boxes).reduce((a, b) => grow(a, b), null)),
  // What the lesson opens on: the teeth, not the whole of both jaws.
  arcades: round(grow(boxes['dents-sup'], boxes['dents-inf'])),
  sup: round(boxes['dents-sup']),
  inf: round(boxes['dents-inf']),
};
writeFileSync(join(OUT, 'index.json'), JSON.stringify(index));
console.log(index.regions);

// The licence travels with the files, and says what was changed.
copyFileSync(join(SRC, 'LICENSE'), join(TMP, 'LICENSE'));
writeFileSync(join(OUT, 'LICENCE.txt'), [
  ...(credits.size ? [
    'Les dents viennent de la University of Dundee, School of Dentistry (Sketchfab),',
    'sous licence Creative Commons Attribution 4.0 International (CC BY 4.0) :',
    '',
    ...[...credits].sort(),
    '',
    'Version modifiée par MyPromo : chaque dent mise à l’échelle et placée sur l’arcade',
    'par ajustement de forme sur la dent correspondante de Dental Scope (miroir pour',
    'le côté opposé), maillage simplifié.',
    '',
  ] : []),
  'Les mâchoires et les gencives (et les dents sans scan) viennent de Dental Scope (https://github.com/Yoosseph/dental-scope),',
  'eux-mêmes dérivés de BodyParts3D (DBCLS), sous licence Creative Commons',
  'Attribution - Partage dans les mêmes conditions 2.1 Japon (CC BY-SA 2.1 JP).',
  '',
  'Version modifiée par MyPromo : maillages simplifiés, noms français et numéros FDI,',
  'mandibule ouverte de 10° autour des condyles, sinus maxillaires retirés.',
  'Ces fichiers modifiés sont distribués sous la même licence.',
  '',
  '--- Licence de Dental Scope ---',
  '',
  readFileSync(join(SRC, 'LICENSE'), 'utf8'),
].join('\n'));
if (missing.length) console.log(`\nDRAFT: ${new Set(missing).size} descriptions still to write.`);
