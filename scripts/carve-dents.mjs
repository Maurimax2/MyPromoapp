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
// Millimetres. Two people's teeth in one jaw: these roots came out through the
// gum at their tip, so the tip is bent back towards the tongue; and the upper
// central incisors stood apart, so each is moved to the midline.
const BEND = { sup2: 1.3, inf3: 1.2 };
const CLOSE = { sup1: 0.3 };
function settle(mesh, arch, d) {
  const bend = (BEND[arch + d] || 0) / 1000, shift = (CLOSE[arch + d] || 0) / 1000;
  if (!bend && !shift) return mesh;
  const p = mesh.positions, [lo, hi] = boxOf(p), c = centroid(p);
  const len = Math.hypot(c[0], c[2] + 0.01), back = [-c[0] / len, -(c[2] + 0.01) / len];
  for (let i = 0; i < p.length; i += 3) {
    const root = Math.max(0, ((arch === 'sup' ? p[i + 1] - lo[1] : hi[1] - p[i + 1]) / (hi[1] - lo[1]) - 0.45) / 0.55);
    p[i] += back[0] * bend * root * root - shift;
    p[i + 2] += back[1] * bend * root * root;
  }
  return mesh;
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
    const x0 = centroid(target.positions)[0] + centroid(other.positions)[0];
    pairs.set(name, { fit, x0 });
  }
  const { fit, x0 } = pairs.get(name);
  fits.push({ fdi, err: fit.err });
  console.log(`  ${fdi}  ${name.padEnd(28)} ${right ? 'mirrored' : 'as is   '}  turned ${fit.turn.toFixed(0).padStart(3)}°  fit ${(fit.err * 1000).toFixed(2)} mm`);
  if (fit.err > MAX_FIT) { kept.push(`${fdi} (${(fit.err * 1000).toFixed(1)} mm)`); return target; }
  if (scan.credit) credits.add(scan.credit);
  const placed = settle(place(scan, fit), q < 3 ? 'sup' : 'inf', d);
  if (!right) return placed;
  return { positions: placed.positions.map((x, i) => (i % 3 ? x : x0 - x)), indices: flipWinding(placed.indices) };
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
  if (t && DUNDEE) geometry = scanned(Number(t[1]), geometry);
  systems.get(what.system).push({ ...what, note, ...geometry });
}
if (DUNDEE) {
  const errs = fits.map((f) => f.err);
  console.log(`Dundee: ${fits.length - kept.length} of ${fits.length} teeth from the scans, mean fit ${(errs.reduce((a, b) => a + b, 0) / errs.length * 1000).toFixed(2)} mm`);
  if (kept.length) console.log(`  kept Dental Scope's for ${kept.join(', ')}`);
}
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
