// The teeth one by one (lib/anatomy/teeth.js): one model per kind of tooth.
//
//   node scripts/carve-dents.mjs --src ../dental-scope --dundee ../dundee   (first: it writes scripts/data/dents-frames.json)
//   node scripts/carve-dent-atlas.mjs --dundee ../dundee
//
// Each model is the University of Dundee's scan of that tooth (a left one),
// turned the way the course's plates draw a tooth: vestibular face towards
// you, long axis upright, crown up for a lower tooth and down for an upper
// one, mesial to one side. Its size is the book's (the course's tables), four
// times enlarged, so a fossa is something a finger can find.
//
// Its surface is divided into parts — the faces of an incisor, the cusps of a
// premolar or molar, the roots — and its reliefs are placed by the rules in
// teeth.js. The collet is not in the scan (enamel and cementum are one
// surface there), so the line between crown and root is the book's crown
// height, rising on the proximal faces by the book's curvature: approximate,
// and said so in the description.
//
// Writes public/anatomy/<id>.json, .bin and .points.json, the regional
// viewer's own format (components/Model3D.js).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
import { normalsOf } from './fbx-meshes.mjs';
import { glb } from './spl-lib.mjs';
import { DUNDEE_FILE, readScan } from './dundee-teeth.mjs';
import { TEETH, partNames } from '../lib/anatomy/teeth.js';
import { PART_TINTS } from '../lib/anatomy/parts.js';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const DUNDEE = resolve(arg('dundee', '../dundee'));
const ONLY = arg('only', null);
const OUT = join(ROOT, 'public/anatomy');
const TMP = join(os.tmpdir(), 'mypromo-dent-atlas');
const GLTFPACK = join(ROOT, 'node_modules/gltfpack/cli.js');
const FRAMES = JSON.parse(readFileSync(join(HERE, 'data/dents-frames.json'), 'utf8'));
// Four times life size: a premolar the size of a skull's orbit.
const ZOOM = 4;
// Triangles kept of each scan (46,000 to 96,000): enough for every groove.
const KEEP = 40000;
// The first upper molar is shown with its tubercle of Carabelli, which the
// course names and the plain scan barely has.
const SCAN = { sup6: 'maxillary-first-molar-carabelli' };
mkdirSync(TMP, { recursive: true });

const three = (p) => import(pathToFileURL(join(ROOT, 'node_modules/three', p)).href);
const { GLTFLoader } = await three('examples/jsm/loaders/GLTFLoader.js');

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const sub = (a, b) => a.map((x, i) => x - b[i]);
const scale = (a, s) => a.map((x) => x * s);
const angle = (a) => ((a % 360) + 360) % 360;
const apart = (a, b) => { const d = Math.abs(angle(a) - angle(b)); return Math.min(d, 360 - d); };

/** Fewer triangles, the shape kept: gltfpack, read back with three. */
async function simplify(positions, indices) {
  const ratio = Math.min(1, KEEP / (indices.length / 3));
  const normals = Float32Array.from(normalsOf(positions, indices), (x) => x / 32767);
  writeFileSync(join(TMP, 'in.glb'), glb([{ id: 't', positions, normals, indices }]));
  execFileSync(process.execPath, [GLTFPACK, '-i', 'in.glb', '-o', 'out.glb', '-noq', '-si', String(ratio)], { cwd: TMP, stdio: 'pipe' });
  const b = readFileSync(join(TMP, 'out.glb'));
  const g = await new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, no));
  let mesh = null;
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (o.isMesh) mesh = o; });
  const P = mesh.geometry.attributes.position, m = mesh.matrixWorld.elements;
  const out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
    out[i * 3] = m[0] * x + m[4] * y + m[8] * z + m[12];
    out[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    out[i * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  }
  return { positions: out, indices: Uint32Array.from(mesh.geometry.index.array) };
}

for (const tooth of TEETH) {
  if (ONLY && tooth.id !== ONLY) continue;
  const key = `${tooth.arch}${tooth.d}`, frame = FRAMES[key], upper = tooth.arch === 'sup';
  const scan = readScan(join(DUNDEE, 'x', SCAN[key] || DUNDEE_FILE[tooth.arch][tooth.d]));
  const { positions: raw, indices } = await simplify(scan.positions, scan.indices);
  const n = raw.length / 3;

  // ---------------------------------------------------------- the tooth's axes
  // Turned as it stands in the mouth, then upright on its own long axis.
  const P = [];
  for (let i = 0; i < n; i++) {
    const p = [raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]];
    P.push(frame.R.map((row) => dot(row, p)));
  }
  const c0 = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / n);
  const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of P) for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) cov[r][s] += (p[r] - c0[r]) * (p[s] - c0[s]);
  let axis = [0, 1, 0];
  for (let it = 0; it < 100; it++) axis = norm(cov.map((row) => dot(row, axis)));
  if (dot(axis, frame.occlusal) < 0) axis = scale(axis, -1);
  const Y = upper ? scale(axis, -1) : axis;               // up the screen
  const V = norm(sub(frame.vestibular, scale(Y, dot(frame.vestibular, Y))));   // towards you
  const X = cross(Y, V);                                    // across
  const mesialSign = Math.sign(dot(X, frame.mesial));
  let Q = P.map((p) => { const d = sub(p, c0); return [dot(d, X), dot(d, Y), dot(d, V)]; });

  // In the tooth's own terms: m mesial, o occlusal, v vestibular.
  const mov = (q) => [q[0] * mesialSign, upper ? -q[1] : q[1], q[2]];
  // The course's size (carve-dents.mjs, SIZE): the crown's width
  // mesio-distal and vestibulo-lingual, and the whole tooth's height.
  {
    const os_ = Q.map((q) => mov(q)[1]), top = Math.max(...os_), bottom = Math.min(...os_);
    const crown = Q.filter((q) => mov(q)[1] > top - (top - bottom) * 0.4);
    const span = (k) => Math.max(...crown.map((q) => q[k])) - Math.min(...crown.map((q) => q[k]));
    const { md, vl, ht } = frame.size;
    const f = [md / span(0), ht / (top - bottom), vl / span(2)];
    Q = Q.map((q) => q.map((x, k) => x * f[k]));
  }
  const M = Q.map(mov);
  const nrm = (() => {
    const flat = Float32Array.from(Q.flat());
    const N = normalsOf(flat, indices);
    const out = [];
    for (let i = 0; i < n; i++) out.push(mov(norm([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]])));
    return out;
  })();

  // ---------------------------------------------------------- crown and root
  const top = Math.max(...M.map((p) => p[1]));
  const crownVerts = M.filter((p) => p[1] > top - tooth.crown * 0.7);
  const cm = crownVerts.reduce((s, p) => s + p[0], 0) / crownVerts.length;
  const cv = crownVerts.reduce((s, p) => s + p[2], 0) / crownVerts.length;
  const Rm = (Math.max(...crownVerts.map((p) => p[0])) - Math.min(...crownVerts.map((p) => p[0]))) / 2;
  const Rv = (Math.max(...crownVerts.map((p) => p[2])) - Math.min(...crownVerts.map((p) => p[2]))) / 2;
  const az = (p) => angle(Math.atan2(p[2] - cv, p[0] - cm) * 180 / Math.PI);
  const radial = (p) => Math.hypot((p[0] - cm) / Rm, (p[2] - cv) / Rv);
  const fm = (p) => (p[0] - cm) / Rm, fv = (p) => (p[2] - cv) / Rv;
  const cej = (p) => top - tooth.crown + tooth.curve * Math.cos(az(p) * Math.PI / 180) ** 2;
  const height = (p) => { const c = cej(p); return (p[1] - c) / (top - c); };
  const H = M.map(height);
  const O = [0, 1, 0];

  // ---------------------------------------------------------- the reliefs
  const placed = new Map();
  const best = (keep, score) => {
    let at = -1, s = -Infinity;
    for (let i = 0; i < n; i++) if (keep(i)) { const v = score(i); if (v > s) { s = v; at = i; } }
    return at;
  };
  const within = (val, lim) => (lim == null ? true : Array.isArray(lim) ? val >= lim[0] && val <= lim[1] : Math.abs(val) <= lim);
  const inH = (i, r) => !r || (H[i] >= r[0] && H[i] <= r[1]);
  const RULES = {
    far: (r) => {
      const d = [r.dir.m || 0, r.dir.o || 0, r.dir.v || 0];
      return best((i) => inH(i, r.h) && within(fm(M[i]), r.m) && within(fv(M[i]), r.v), (i) => dot(M[i], d));
    },
    tip: (r) => best((i) => H[i] > 0.45 && radial(M[i]) > 0.12 && apart(az(M[i]), r.az) <= (r.spread || 40), (i) => M[i][1]),
    pit: (r) => {
      const tm = r.at[0], tv = r.at[1];
      return best((i) => H[i] > 0.4 && dot(nrm[i], O) > 0.4 && Math.hypot(fm(M[i]) - tm, fv(M[i]) - tv) < 0.28, (i) => -M[i][1]);
    },
    hollow: (r) => best((i) => inH(i, r.h) && nrm[i][2] < -0.2 && within(fm(M[i]), r.m), (i) => M[i][2]),
    hollowSide: (r) => best((i) => inH(i, r.h) && nrm[i][0] * r.side > 0.2 && Math.abs(fv(M[i])) < 0.4, (i) => -M[i][0] * r.side),
    slope: (r) => best((i) => H[i] > 0.6 && fm(M[i]) * r.side > 0.35 && fm(M[i]) * r.side < 0.65 && Math.abs(fv(M[i])) < 0.35, (i) => M[i][1]),
    rim: (r) => best((i) => H[i] > 0.55 && dot(nrm[i], O) > 0.2 && fm(M[i]) * r.side > 0.6 && Math.abs(fv(M[i])) < 0.45, (i) => M[i][1]),
    ridge: (r) => {
      const A = M[placed.get(r.from)], B = M[placed.get(r.to)];
      const ab = [B[0] - A[0], B[2] - A[2]], L = Math.hypot(...ab);
      return best((i) => {
        if (dot(nrm[i], O) < 0) return false;
        const w = [M[i][0] - A[0], M[i][2] - A[2]];
        const t = (w[0] * ab[0] + w[1] * ab[1]) / L / L;
        const off = Math.abs(w[0] * ab[1] - w[1] * ab[0]) / L;
        return t > 0.35 && t < 0.65 && off < 0.18 * L;
      }, (i) => M[i][1]);
    },
    groove: (r) => {
      let a = angle(r.a), b = angle(r.b);
      const span = angle(b - a), lo = a + span * 0.25, hi = a + span * 0.75;
      return best((i) => {
        if (!inH(i, r.h)) return false;
        const t = angle(az(M[i]) - lo);
        if (t > hi - lo) return false;
        const out = [M[i][0] - cm, M[i][2] - cv], l = Math.hypot(...out);
        return (nrm[i][0] * out[0] + nrm[i][2] * out[1]) / l > 0.3;
      }, (i) => -radial(M[i]));
    },
    cervical: (r) => best((i) => Math.abs(M[i][1] - cej(M[i])) < 0.3 && apart(az(M[i]), r.az) < 15, (i) => radial(M[i])),
    apex: (r) => best((i) => H[i] < -0.3 && (r.spread >= 180 || apart(az(M[i]), r.az) <= (r.spread || 50)), (i) => -M[i][1]),
    furca: (r) => {
      const mid = r.side ?? angle(r.a + angle(r.b - r.a) / 2);
      return best((i) => H[i] < -0.05 && H[i] > -1.4 && apart(az(M[i]), mid) < 28 && radial(M[i]) < 0.6, (i) => M[i][1]);
    },
  };
  const points = [];
  for (const r of tooth.rules) {
    const i = RULES[r.t](r);
    if (i < 0) throw new Error(`${tooth.id}: nowhere to put «${r.name}»`);
    placed.set(r.name, i);
    points.push({ name: r.name, i });
  }

  // ---------------------------------------------------------- the parts
  const names = partNames(tooth);
  const inner = upper ? 'Face palatine' : 'Face linguale';
  const tips = (tooth.cusps || []).map(([name]) => [name, M[placed.get(`Pointe de la ${name[0].toLowerCase()}${name.slice(1)}`)]]);
  const furca = Math.max(-Infinity, ...tooth.rules.filter((r) => r.t === 'furca').map((r) => M[placed.get(r.name)][1]));
  const roots = tooth.roots.map((r) => (Array.isArray(r) ? r : [r, null]));
  const tri = indices.length / 3;
  const flip = mesialSign * (upper ? -1 : 1);
  const partOf = new Array(tri);
  for (let t = 0; t < tri; t++) {
    const a = M[indices[t * 3]], b = M[indices[t * 3 + 1]], c = M[indices[t * 3 + 2]];
    const p = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
    // mov() may mirror (y for an upper tooth, x for the mesial side), and a
    // mirror turns a triangle's winding, so its normal, inside out.
    const nn = scale(norm(cross(sub(b, a), sub(c, a))), flip);
    const h = height(p);
    let name;
    if (h < 0) {
      if (roots.length === 1) name = roots[0][0];
      else if (p[1] > furca) name = 'Tronc radiculaire';
      else name = roots.reduce((x, r) => (apart(az(p), r[1]) < apart(az(p), x[1]) ? r : x))[0];
    } else if (tooth.parts === 'posterior') {
      name = tips.reduce((x, tp) => {
        const d = Math.hypot((p[0] - tp[1][0]) / Rm, (p[2] - tp[1][2]) / Rv);
        return d < x[1] ? [tp[0], d] : x;
      }, [null, Infinity])[0];
    } else if (h > (tooth.parts === 'canine' ? 0.78 : 0.84)) name = names[0];
    else if (nn[2] > 0.35) name = 'Face vestibulaire';
    else if (nn[2] < -0.35) name = h < 0.35 && Math.abs(fm(p)) < 0.45 ? 'Cingulum' : inner;
    else name = nn[0] > 0 ? 'Face mésiale' : 'Face distale';
    partOf[t] = names.indexOf(name);
    if (partOf[t] < 0) throw new Error(`${tooth.id}: no part called ${name}`);
  }
  const order = [], groups = [];
  names.forEach((name, k) => {
    const start = order.length * 3;
    for (let t = 0; t < tri; t++) if (partOf[t] === k) order.push(t);
    groups.push({ name, tint: PART_TINTS[k % PART_TINTS.length], start, count: order.length * 3 - start });
  });
  const empty = groups.filter((g) => !g.count).map((g) => g.name);
  if (empty.length) throw new Error(`${tooth.id}: nothing fell in ${empty.join(', ')}`);

  // ---------------------------------------------------------- the files
  // Centred on itself, in metres, four times life size.
  const S = ZOOM / 1000;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const q of Q) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k]); hi[k] = Math.max(hi[k], q[k]); }
  const mid = lo.map((x, k) => (x + hi[k]) / 2);
  const pos = new Float32Array(n * 3);
  Q.forEach((q, i) => { for (let k = 0; k < 3; k++) pos[i * 3 + k] = (q[k] - mid[k]) * S; });
  const sorted = new Uint32Array(indices.length);
  order.forEach((t, j) => { for (let k = 0; k < 3; k++) sorted[j * 3 + k] = indices[t * 3 + k]; });
  const normals = Int16Array.from(normalsOf(pos, sorted));
  const bounds = [lo.map((x, k) => (x - mid[k]) * S), hi.map((x, k) => (x - mid[k]) * S)];

  const r4 = (x) => (x + 3) & ~3;
  const pBytes = pos.byteLength, nAt = r4(pBytes), iAt = r4(nAt + normals.byteLength);
  const buf = Buffer.alloc(iAt + sorted.byteLength);
  Buffer.from(pos.buffer).copy(buf, 0);
  Buffer.from(normals.buffer).copy(buf, nAt);
  Buffer.from(sorted.buffer).copy(buf, iAt);
  writeFileSync(join(OUT, `${tooth.id}.bin`), buf);
  writeFileSync(join(OUT, `${tooth.id}.json`), `${JSON.stringify({
    id: tooth.id, title: tooth.name, bytes: buf.length, bounds,
    parts: [{
      id: tooth.id, name: tooth.name, tint: '#EFE6D2', family: tooth.name, source: scan.credit,
      positions: 0, normals: nAt, indices: iAt, vertexCount: n, indexCount: sorted.length, bounds, groups,
    }],
  })}\n`);
  // A point faces the way its surface does, the same in the tooth's own axes
  // as on screen (mesialSign only names which side is mesial).
  writeFileSync(join(OUT, `${tooth.id}.points.json`), `${JSON.stringify({
    id: tooth.id,
    points: points.map(({ name, i }) => {
      const q = Q[i], N = normalsOf(pos, sorted);
      const out = norm([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]);
      return { name, part: tooth.id, at: q.map((x, k) => Math.round((x - mid[k]) * S * 1e5) / 1e5), out: out.map((x) => Math.round(x * 1e5) / 1e5) };
    }),
  })}\n`);
  console.log(`${tooth.id.padEnd(11)} ${(buf.length / 1e6).toFixed(2)} MB  ${sorted.length / 3} triangles  ${groups.length} parts  ${points.length} reliefs`);
}
