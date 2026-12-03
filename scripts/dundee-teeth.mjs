// The University of Dundee School of Dentistry's scanned teeth (Sketchfab,
// CC BY 4.0), read and fitted onto Dental Scope's arches for
// scripts/carve-dents.mjs.
//
// Each scan comes at its own scale and its own angle — measured in the same
// units, their canine is 19.8 long and their Carabelli molar 68 — so none can
// be placed by hand. Each is fitted by shape onto Dental Scope's tooth in the
// same place: a similarity (rotation, one scale, shift) found by closest
// points, the way the ear scanner is fitted onto the body. A tooth arrives at
// any angle, so the fit starts from both teeth's principal axes, tries every
// way of matching them, and both hands — Dundee scanned one side, and the
// other side is its mirror — and keeps whichever lands closest.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { grid, similarity, move, sample, centroid, flipWinding } from './spl-lib.mjs';

/** The scan for each place in a quadrant, upper and lower. */
export const DUNDEE_FILE = {
  sup: { 1: 'maxillary-central-incisor', 2: 'maxillary-lateral-incisor', 3: 'maxillary-canine', 4: 'maxillary-first-premolar',
    5: 'maxillary-second-premolar', 6: 'maxillary-first-molar', 7: 'maxillary-second-molar', 8: 'maxillary-third-molar' },
  inf: { 1: 'mandibular-central-incisor', 2: 'mandibular-lateral-incisor', 3: 'mandibular-canine', 4: 'mandibular-first-premolar',
    5: 'mandibular-second-premolar', 6: 'mandibular-first-molar', 7: 'mandibular-second-molar', 8: 'mandibular-third-molar' },
};

// ------------------------------------------------------------------ reading

const mul = (a, b) => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function local(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale || [1, 1, 1];
  const [tx, ty, tz] = n.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

/** Every triangle of a Sketchfab glTF export, in the file's own world frame. */
export function readScan(dir) {
  const g = JSON.parse(readFileSync(join(dir, 'scene.gltf'), 'utf8'));
  const bin = readFileSync(join(dir, g.buffers[0].uri));
  const view = (acc) => {
    const a = g.accessors[acc], v = g.bufferViews[a.bufferView];
    const off = (v.byteOffset || 0) + (a.byteOffset || 0);
    const n = a.count * (a.type === 'VEC3' ? 3 : 1);
    const Arr = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array;
    return new Arr(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + n * Arr.BYTES_PER_ELEMENT));
  };
  const pos = [], idx = [];
  const walk = (i, parent) => {
    const n = g.nodes[i];
    const m = mul(parent, local(n));
    if (n.mesh != null) {
      for (const p of g.meshes[n.mesh].primitives) {
        const P = view(p.attributes.POSITION);
        const base = pos.length / 3;
        for (let k = 0; k < P.length; k += 3) {
          const [x, y, z] = [P[k], P[k + 1], P[k + 2]];
          pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
        }
        const X = p.indices != null ? view(p.indices) : Uint32Array.from({ length: P.length / 3 }, (_, k) => k);
        for (const v of X) idx.push(v + base);
      }
    }
    for (const c of n.children || []) walk(c, m);
  };
  for (const r of g.scenes[g.scene || 0].nodes) walk(r, I4);
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(idx), credit: creditOf(dir) };
}

/** The attribution line Sketchfab writes into each download. */
function creditOf(dir) {
  const f = join(dir, 'license.txt');
  if (!existsSync(f)) return null;
  const line = readFileSync(f, 'utf8').split('\n').find((l) => l.startsWith('This work is based on'));
  return line ? line.trim() : null;
}

// ------------------------------------------------------------------ fitting

/** Principal axes of a point cloud, longest first (Jacobi on the covariance). */
function axes(points) {
  const c = [0, 0, 0];
  for (const p of points) for (let k = 0; k < 3; k++) c[k] += p[k] / points.length;
  const a = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of points) for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) a[r][s] += (p[r] - c[r]) * (p[s] - c[s]);
  const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 50; sweep++) {
    for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
      for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = cs * x - sn * y; a[k][q] = sn * x + cs * y; }
      for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = cs * x - sn * y; a[q][k] = sn * x + cs * y; }
      for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = cs * x - sn * y; V[k][q] = sn * x + cs * y; }
    }
  }
  const order = [0, 1, 2].sort((i, j) => a[j][j] - a[i][i]);
  const rms = Math.sqrt(points.reduce((n, p) => n + (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2, 0) / points.length);
  return { c, rms, v: order.map((i) => [V[0][i], V[1][i], V[2][i]]) };
}
const det = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);

/**
 * The similarity that lays `src` (a scan) onto `dst` (Dental Scope's tooth),
 * both flat position arrays. Returns { T, mirror, err } — err the mean
 * distance, both ways, in dst's units.
 */
export function fitTooth(src, dst) {
  const D = sample(dst, 3000);
  const near = grid(Float32Array.from(D.flat()), Math.max(...[0, 1, 2].map((k) => {
    let lo = Infinity, hi = -Infinity; for (const p of D) { lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]); } return hi - lo;
  })) / 30);
  const da = axes(D);
  let best = null;
  for (const mirror of [false, true]) {
    const S = sample(src, 1500).map(([x, y, z]) => (mirror ? [-x, y, z] : [x, y, z]));
    const sa = axes(S);
    for (const perm of [[0, 1, 2], [0, 2, 1]]) {
      for (const sg of [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) {
        // Columns: the scan's axes, matched to the target's in this order and sense.
        const A = [0, 1, 2].map((i) => sa.v[perm[i]].map((x) => x * sg[i]));
        const B = da.v;
        if (det(A) * det(B) < 0) A[2] = A[2].map((x) => -x);
        const R = [0, 1, 2].map((r) => [0, 1, 2].map((c) => B[0][r] * A[0][c] + B[1][r] * A[1][c] + B[2][r] * A[2][c]));
        const s = da.rms / sa.rms;
        const t = [0, 1, 2].map((k) => da.c[k] - s * (R[k][0] * sa.c[0] + R[k][1] * sa.c[1] + R[k][2] * sa.c[2]));
        let T = { R, s, t };
        for (let it = 0; it < 40; it++) {
          const hits = [];
          for (const p of S) { const h = near(...move(T, p)); if (h) hits.push([p, h]); }
          hits.sort((a, b) => a[1][3] - b[1][3]);
          const keep = hits.slice(0, Math.ceil(hits.length * 0.9));
          T = similarity(keep.map((k) => k[0]), keep.map((k) => k[1].slice(0, 3)), keep.map(() => 1));
        }
        // Both ways, so a scan shrunk into one part of the tooth does not win.
        const moved = S.map((p) => move(T, p));
        const back = grid(Float32Array.from(moved.flat()), da.rms / 10);
        let fwd = 0, rev = 0;
        for (const p of moved) fwd += near(...p)[3];
        for (const p of D) rev += back(...p)[3];
        const err = (fwd / moved.length + rev / D.length) / 2;
        if (!best || err < best.err) best = { T, mirror, err };
      }
    }
  }
  return best;
}

/** The scan's triangles, moved by a fit (mirrored first if the fit says so). */
export function place(scan, { T, mirror }) {
  const p = scan.positions, out = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    const q = move(T, [mirror ? -p[i] : p[i], p[i + 1], p[i + 2]]);
    out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2];
  }
  return { positions: out, indices: mirror ? flipWinding(scan.indices) : scan.indices };
}

export { centroid };
