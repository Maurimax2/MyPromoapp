// The University of Dundee School of Dentistry's scanned teeth (Sketchfab,
// CC BY 4.0), read and fitted onto Dental Scope's arches for
// scripts/carve-dents.mjs.
//
// Each scan comes at its own scale, but every one is posed the way it stands in
// the mouth, as a LEFT tooth: y up, z forward, x to the patient's left, the
// uppers with their crown down. So a left tooth goes in as it is and a right
// one as its mirror, and the fit only settles the size and the last few
// degrees, by closest points on Dental Scope's tooth in the same place.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { grid, similarity, move, sample, centroid } from './spl-lib.mjs';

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

const D2R = Math.PI / 180;
const spin = (deg) => {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
};
const extent = (P) => [0, 1, 2].map((k) => {
  let lo = Infinity, hi = -Infinity; for (const p of P) { lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]); } return hi - lo;
});

/**
 * The similarity that lays `src` (a scan) onto `dst` (Dental Scope's tooth),
 * both flat position arrays. Returns { T, err, turn } — err the mean
 * distance, both ways, in dst's units.
 *
 * The scan is never turned round to fit better: an incisor's two faces are so
 * alike that a closest-point fit, free to choose, put both lower central
 * incisors in back to front. `scale` is the size it is drawn at: left to
 * choose, closest points shrink one tooth into the middle of the other.
 */
export function fitTooth(src, dst, { upper = false, scale }) {
  // The crown is what shows and what touches its neighbours: it counts for
  // more than the root, whose length differs from one mouth to the next.
  const D = sample(dst, 3000);
  const ys = D.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  const crown = (y) => (upper ? (hi - y) : (y - lo)) / (hi - lo);
  const near = grid(Float32Array.from(D.flat()), Math.max(...extent(D)) / 20);
  const S = sample(src, 900);
  const cs = centroid(Float32Array.from(S.flat())), cd = centroid(Float32Array.from(D.flat()));
  let best = null;
  for (const deg of [-25, 0, 25]) {
    const R = spin(deg);
    let T = { R, s: scale, t: [0, 1, 2].map((k) => cd[k] - scale * (R[k][0] * cs[0] + R[k][1] * cs[1] + R[k][2] * cs[2])) };
    for (let it = 0; it < 40; it++) {
      const hits = S.map((p) => [p, near(...move(T, p))]).filter((h) => h[1]).sort((a, b) => a[1][3] - b[1][3]);
      const keep = hits.slice(0, Math.ceil(hits.length * 0.9));
      const from = keep.map((k) => k[0]), to = keep.map((k) => k[1].slice(0, 3));
      const w = to.map((q) => (crown(q[1]) > 0.5 ? 3 : 1));
      T = similarity(from, to, w);
      const sum = w.reduce((a, b) => a + b, 0);
      const mean = (P) => [0, 1, 2].map((k) => P.reduce((n, p, i) => n + p[k] * w[i], 0) / sum);
      const a = mean(from), b = mean(to);
      T = { R: T.R, s: scale, t: [0, 1, 2].map((k) => b[k] - scale * (T.R[k][0] * a[0] + T.R[k][1] * a[1] + T.R[k][2] * a[2])) };
    }
    const moved = S.map((p) => move(T, p));
    const back = grid(Float32Array.from(moved.flat()), Math.max(...extent(D)) / 20);
    let fwd = 0, rev = 0;
    for (const p of moved) fwd += near(...p)[3];
    for (const p of D) rev += back(...p)[3];
    const err = (fwd / moved.length + rev / D.length) / 2;
    const turn = Math.atan2(T.R[0][2] - T.R[2][0], T.R[0][0] + T.R[2][2]) / D2R;
    if (Math.abs(turn) < 60 && T.R[1][1] > 0.5 && (!best || err < best.err)) best = { T, err, turn };
  }
  return best;
}

/** The scan's triangles, moved by a fit. */
export function place(scan, { T }) {
  const p = scan.positions, out = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    const q = move(T, [p[i], p[i + 1], p[i + 2]]);
    out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2];
  }
  return { positions: out, indices: scan.indices };
}

