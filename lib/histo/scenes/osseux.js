// The scenes of Le tissu osseux (PCEM1), drawn from code to the polycopié's
// description (lib/histo/systems/osseux.js): the bones cut open, compact bone
// with its osteons, one osteon being laid down, spongy bone, the three bone
// cells, the mineralised matrix, and the two ossifications.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tube, flow, swarm, ease, approach, dummyOf } from './common.js';
import { registry, rnd, C } from './tissue.js';

const K = {
  bone: '#F4E6C9', boneDeep: '#E2CB9E', line: '#B99A66', marrow: '#C4524A', fat: '#FFE08A',
  perioste: '#E58F9B', endoste: '#B05A86', cart: '#A9CBE6', cartDeep: '#7FAFD4', osteoid: '#F27F9C',
  blast: '#A98BCB', clast: '#EE9DB4', dark: '#4A3550', collagen: '#E9A08A', crystal: '#DDE7F3',
};

// ---------- shapes ----------

const canvas = (THREE, w, h, draw, repeat) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
};
const mapped = (kit, part, map, o = {}) => { const m = kit.mat(part, '#ffffff', { rough: 0.7, coat: 0.1, ...o }); m.map = map; return m; };

/** Spongy bone seen on a cut: a net of trabeculae round red marrow. Tiles. */
const spongeTex = (THREE, repeat) => canvas(THREE, 512, 512, (g, w, h) => {
  g.fillStyle = '#B9453F'; g.fillRect(0, 0, w, h);
  const N = 8, s = w / N;
  // A jittered honeycomb: every node is joined to three others by a plate of its own width.
  const at = (i, j) => {
    const a = ((i % N) + N) % N, b = ((j % N) + N) % N, q = a * 13 + b * 29;
    return [(i + 0.5 * (b % 2) + (rnd(q + 1) - 0.5) * 0.62) * s, (j + (rnd(q + 2) - 0.5) * 0.62) * s, q];
  };
  for (const [shade, dy, k] of [['#7E2A27', 5, 1], ['#EBD6AC', 0, 1], ['#F8ECD2', -2, 0.5]]) {
    g.strokeStyle = shade; g.lineCap = 'round';
    for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) {
      const A = at(i, j), odd = (((j % N) + N) % N) % 2;
      [[i + 1, j], [i + odd, j + 1], [i + odd - 1, j + 1]].forEach(([a, b], e) => {
        if (rnd(A[2] * 3 + e) < 0.2) return;
        const B = at(a, b), bend = (rnd(A[2] + e * 7) - 0.5) * 22;
        g.lineWidth = (7 + 11 * rnd(A[2] * 5 + e)) * k;
        g.beginPath(); g.moveTo(A[0], A[1] + dy); g.quadraticCurveTo((A[0] + B[0]) / 2 + bend, (A[1] + B[1]) / 2 + bend + dy, B[0], B[1] + dy); g.stroke();
      });
    }
  }
}, repeat);

/** An osteon's cut end: rings, the osteocytes' lacunae, the canal. */
const osteonTex = (THREE) => canvas(THREE, 512, 512, (g, w) => {
  const c = w / 2;
  const n = 7, r0 = 0.2;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? K.boneDeep : K.bone;
    g.beginPath(); g.arc(c, c, c * (1 - (i / n) * (1 - r0)), 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(95,70,50,.5)'; g.lineWidth = 1.4;
  for (let i = 0; i < n - 1; i++) {
    const r = c * (1 - ((i + 1) / n) * (1 - r0)), m = 20 - i * 2;
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2 + i * 0.4;
      for (let q = -2; q <= 2; q++) {
        const b = a + q * 0.035;
        g.beginPath(); g.moveTo(c + Math.cos(b) * (r - 20), c + Math.sin(b) * (r - 20)); g.lineTo(c + Math.cos(b) * (r + 20), c + Math.sin(b) * (r + 20)); g.stroke();
      }
      g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(a + Math.PI / 2);
      g.fillStyle = K.dark; g.beginPath(); g.ellipse(0, 0, 10, 4.4, 0, 0, 7); g.fill(); g.restore();
    }
  }
  g.fillStyle = '#7A2E3A'; g.beginPath(); g.arc(c, c, c * r0, 0, 7); g.fill();
  g.strokeStyle = K.line; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.stroke();
});

/** Bone cut lengthwise: its lamellae as lines. `dir` 0 across, 1 upright. */
const lamellaTex = (THREE, n, dir = 0, lacunes = true) => canvas(THREE, 256, 256, (g, w, h) => {
  g.fillStyle = K.bone; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const at = (i / n) * w;
    g.fillStyle = i % 2 ? K.boneDeep : K.bone;
    if (dir) g.fillRect(at, 0, w / n + 1, h); else g.fillRect(0, at, w, h / n + 1);
    if (!lacunes) continue;
    g.fillStyle = K.dark;
    for (let k = 0; k < 4; k++) {
      const u = (rnd(i * 13 + k) * 0.9 + 0.05) * w, v = at;
      g.beginPath(); if (dir) g.ellipse(v, u, 2, 5, 0, 0, 7); else g.ellipse(u, v, 5, 2, 0, 0, 7); g.fill();
    }
  }
});

/** The surface f = 0, f < 0 inside, in a box (surface nets). */
function solid(THREE, f, min, max, step) {
  const n = [0, 1, 2].map((a) => Math.ceil((max[a] - min[a]) / step) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const val = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    val[at(i, j, k)] = f(min[0] + i * step, min[1] + j * step, min[2] + k * step);
  }
  const vid = new Int32Array(val.length).fill(-1);
  const pos = [], idx = [];
  const P = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const v = P.map((p) => val[at(i + p[0], j + p[1], k + p[2])]);
    const inside = v.filter((x) => x < 0).length;
    if (!inside || inside === 8) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      x += P[a][0] + t * (P[b][0] - P[a][0]); y += P[a][1] + t * (P[b][1] - P[a][1]); z += P[a][2] + t * (P[b][2] - P[a][2]); c++;
    }
    vid[at(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + x / c) * step, min[1] + (j + y / c) * step, min[2] + (k + z / c) * step);
  }
  const stride = [1, n[0], n[0] * n[1]];
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const o = at(i, j, k);
    for (let a = 0; a < 3; a++) {
      const s0 = val[o] < 0, s1 = val[o + stride[a]] < 0;
      if (s0 === s1) continue;
      const u = stride[(a + 1) % 3], w = stride[(a + 2) % 3];
      const q = [vid[o], vid[o - u], vid[o - u - w], vid[o - w]];
      if (q.some((x) => x < 0)) continue;
      if (s0) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const boxF = (x, y, z, c, h) => Math.max(Math.abs(x - c[0]) - h[0], Math.abs(y - c[1]) - h[1], Math.abs(z - c[2]) - h[2]);
/** Roughly a distance to an ellipsoid. */
const ellF = (x, y, z, c, r) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * Math.min(...r);

/** Many small things of one shape. list: [{ p, s, r?, q? }] */
function many(kit, part, geo, material, list) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const im = new THREE.InstancedMesh(geo, material, list.length);
  list.forEach((c, i) => {
    d.position.set(...c.p); d.scale.set(...(Array.isArray(c.s) ? c.s : [c.s, c.s, c.s])); d.rotation.set(...(c.r || [0, 0, 0]));
    if (c.q) d.quaternion.copy(c.q);
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  return im;
}

/** A sheet between two curves x = a(y) and x = b(y), on the cut face. */
function strip(THREE, a, b, y0, y1, z, n = 80) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n, xa = a(y), xb = Math.max(xa, b(y));
    pos.push(xa, y, z, xb, y, z); uv.push(xa, y, xb, y);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** The half of a turned solid behind the cut face: centre cx(y), radius r(y). */
function half(THREE, cx, r, y0, y1, flat = 0.85, n = 80, R = 28) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n, q = r(y);
    for (let j = 0; j <= R; j++) { const a = Math.PI + (Math.PI * j) / R; pos.push(cx(y) + q * Math.cos(a), y, q * Math.sin(a) * flat); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** A smooth line through [y, value] pairs. */
const through = (keys) => (y) => {
  if (y <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i];
    return va + (vb - va) * ease((y - a) / (b - a));
  }
  return keys[keys.length - 1][1];
};

// ============================================ LES PIÈCES OSSEUSES (×1)

export function piece(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const put = (v, part, geo, mat, g) => R.put(v, part, new THREE.Mesh(geo, mat), g);
  const two = { side: THREE.DoubleSide };

  // ---- a long bone, opened lengthwise
  {
    const v = 'long', g = G(v);
    const cx = through([[-2.1, 0], [1.1, 0], [1.75, -0.2], [2.2, -0.24]]);
    const body = through([[-1.55, 0.68], [-1.1, 0.46], [-0.6, 0.31], [0.65, 0.29], [1.1, 0.44], [1.5, 0.62]]);
    // The ends are round; `o` is how far outside the bone a covering lies.
    const radius = (o) => (y) => {
      const e = y > 0 ? [1.5, 0.62] : [-1.55, 0.68], over = (y - e[0]) * Math.sign(y), h = (y > 0 ? 0.6 : 0.46) + o;
      return over <= 0 ? body(y) + o : over >= h ? 0 : (e[1] + o) * Math.sqrt(1 - (over / h) ** 2);
    };
    const r = radius(0), TOP = 2.1, LOW = -2.01;
    const wall = through([[-1.7, 0.045], [-1.2, 0.06], [-0.6, 0.13], [0.6, 0.13], [1.15, 0.06], [1.7, 0.045]]);
    const inner = (y) => Math.max(0, Math.min(r(y) - wall(y), radius(-0.05)(y)));
    const cave = (y) => (Math.abs(y) >= 1.02 ? 0 : Math.min(inner(y), (r(0) - wall(0)) * Math.sqrt(1 - (Math.abs(y) / 1.02) ** 5)));

    put(v, 'p_compact', half(THREE, cx, r, LOW, TOP), kit.mat('p_compact', K.bone, { rough: 0.6, ...two }), g);
    const face = kit.mat('p_compact', '#F8ECD2', { rough: 0.6, ...two });
    put(v, 'p_compact', strip(THREE, (y) => cx(y) - r(y), (y) => cx(y) - inner(y), LOW, TOP, 0), face, g);
    put(v, 'p_compact', strip(THREE, (y) => cx(y) + inner(y), (y) => cx(y) + r(y), LOW, TOP, 0), face, g);
    const sp = mapped(kit, 'p_spongieux', spongeTex(THREE, 1.5), two);
    put(v, 'p_spongieux', strip(THREE, (y) => cx(y) - inner(y), (y) => cx(y) - cave(y), LOW, TOP, 0.002, 160), sp, g);
    put(v, 'p_spongieux', strip(THREE, (y) => cx(y) + cave(y), (y) => cx(y) + inner(y), LOW, TOP, 0.002, 160), sp, g);
    put(v, 'p_cavite', half(THREE, cx, cave, -1.02, 1.02, 0.8), kit.mat('p_cavite', '#F3C163', { rough: 0.45, coat: 0.4, ...two }), g);
    // The endosteum lines the cavity, the periosteum the outside, short of the joints.
    const line = (part, color, at, w, y0, y1, z) => {
      const m = kit.mat(part, color, { rough: 0.5, ...two });
      [-1, 1].forEach((s) => put(v, part, strip(THREE, (y) => cx(y) + (s < 0 ? -at(y) - w : at(y)), (y) => cx(y) + (s < 0 ? -at(y) : at(y) + w), y0, y1, z), m, g));
    };
    line('p_endoste', K.endoste, (y) => Math.max(0, cave(y) - 0.03), 0.03, -0.96, 0.96, 0.006);
    line('p_perioste', K.perioste, r, 0.045, -1.3, 1.3, 0.004);
    put(v, 'p_perioste', half(THREE, cx, (y) => r(y) + 0.045, -1.3, 1.3), kit.mat('p_perioste', K.perioste, { rough: 0.6, ...two }), g);
    // Cartilage over the joints, and the growth plates.
    const art = (y) => Math.min(radius(0.06)(y), r(y) + 1.4 * Math.max(0, Math.abs(y) - 1.52)), am = kit.mat('p_articulaire', K.cart, { rough: 0.25, coat: 0.7, ...two });
    for (const [a, b] of [[1.52, 2.16], [-2.07, -1.52]]) {
      put(v, 'p_articulaire', half(THREE, cx, art, a, b), am, g);
      put(v, 'p_articulaire', strip(THREE, (y) => cx(y) - art(y), (y) => cx(y) + art(y), a, b, -0.004), am, g);
    }
    const gm = kit.mat('p_conjugaison', K.cartDeep, { rough: 0.3, coat: 0.5, ...two });
    [1.28, -1.3].forEach((y0) => put(v, 'p_conjugaison', strip(THREE, (y) => cx(y) - r(y), (y) => cx(y) + r(y), y0 - 0.045, y0 + 0.045, 0.01, 4), gm, g));
    g.rotation.z = -1.0;
  }
  // ---- a short bone: spongy, in a thin shell
  {
    const v = 'court', g = G(v);
    const cx = (y) => 0.1 * Math.sin(y * 2);
    const round = (a, b) => (y) => (Math.abs(y) >= b ? 0 : a * (1 - (Math.abs(y) / b) ** 2.8) ** (1 / 2.8));
    const r = round(1.25, 1), inner = round(1.17, 0.92), per = round(1.31, 1.06);
    put(v, 'p_compact', half(THREE, cx, r, -1, 1), kit.mat('p_compact', K.bone, two), g);
    put(v, 'p_compact', strip(THREE, (y) => cx(y) - r(y), (y) => cx(y) + r(y), -1, 1, 0), kit.mat('p_compact', '#F8ECD2', two), g);
    put(v, 'p_spongieux', strip(THREE, (y) => cx(y) - inner(y), (y) => cx(y) + inner(y), -0.92, 0.92, 0.004), mapped(kit, 'p_spongieux', spongeTex(THREE, 0.9), two), g);
    g.rotation.y = -0.35;
    const pm = kit.mat('p_perioste', K.perioste, two);
    put(v, 'p_perioste', strip(THREE, (y) => cx(y) - per(y), (y) => cx(y) + per(y), -1.06, 1.06, -0.005), pm, g);
    put(v, 'p_perioste', half(THREE, cx, per, -1.06, 0.2), pm, g);
  }
  // ---- a flat bone: the diploë between two tables
  {
    const v = 'plat', g = G(v);
    const arc = (r0, r1, a0 = 1.1) => {
      const s = new THREE.Shape();
      s.absarc(0, 0, r1, a0, Math.PI - a0, false); s.absarc(0, 0, r0, Math.PI - a0, a0, true);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 60 });
      geo.translate(0, -2.75, -0.75);
      return geo;
    };
    const bm = kit.mat('p_compact', K.bone, { rough: 0.6 });
    put(v, 'p_compact', arc(2.98, 3.14), bm, g);
    put(v, 'p_compact', arc(2.5, 2.64), bm, g);
    put(v, 'p_spongieux', arc(2.64, 2.98), mapped(kit, 'p_spongieux', spongeTex(THREE, 1.3)), g);
    put(v, 'p_perioste', arc(3.14, 3.18, 1.3), kit.mat('p_perioste', K.perioste, { rough: 0.6 }), g);
  }
  let variant = 'long';
  const showVariant = (v) => { variant = groups[v] ? v : 'long'; Object.entries(groups).forEach(([k, g]) => { g.visible = k === variant; }); };
  showVariant('long');
  // Points on the long bone are in its own lean.
  const on = (x, y) => new THREE.Vector3(x, y, 0.02).applyMatrix4(groups.long.matrixWorld);
  kit.root.updateMatrixWorld(true);
  const AT = {
    long: { p_compact: on(0.22, -0.35), p_spongieux: on(-0.15, 1.75), p_cavite: on(0, 0.25), p_conjugaison: on(0.12, -1.3), p_articulaire: on(0.1, -2.03), p_perioste: on(-0.32, 0.5), p_endoste: on(-0.155, -0.2) },
    court: { p_compact: [1.14, 0.2, 0.42], p_spongieux: [-0.3, 0.1, -0.08], p_perioste: [-0.72, 0.99, -0.26] },
    plat: { p_compact: [0.6, 0.23, 0.76], p_spongieux: [-0.3, 0.04, 0.76], p_perioste: [-0.3, 0.41, 0.4] },
  };
  const anchors = {};
  new Set(Object.values(AT).flatMap((x) => Object.keys(x))).forEach((id) => Object.defineProperty(anchors, id, { enumerable: true, get: () => AT[variant][id] || null }));
  return {
    view: { pos: [0.5, 1.2, 6.2], target: [0, 0, 0] },
    limits: { minDistance: 0.5, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech() {}, tick() {}, legend() { return null; },
  };
}

// ============================================ L'OS COMPACT (×40)

export function compact(kit) {
  const { THREE } = kit;
  const LOW = -1.1, TOP = 0.35, D = 0.85, X0 = -1.5, X1 = 1.5, r = 0.31;
  const H = TOP - LOW;
  const add = (part, geo, mat, p = [0, 0, 0], parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); kit.add(part, m, parent); return m; };
  const cap = osteonTex(THREE);
  const side = lamellaTex(THREE, 14, 1);

  // Old bone between the osteons.
  add('k_interstitiel', new THREE.BoxGeometry(X1 - X0, H, D * 2 - 0.01), kit.mat('k_interstitiel', '#E6D2A8', { rough: 0.8 }), [0, (TOP + LOW) / 2, -0.005]);

  // The osteons: whole ones behind, cut lengthwise on the front face.
  const topM = mapped(kit, 'k_osteone', cap), wallM = mapped(kit, 'k_osteone', side);
  const canal = kit.mat('k_havers', '#8B3444', { rough: 0.5 });
  const red = kit.mat('k_havers', '#E53935', { rough: 0.35, coat: 0.6 }), blue = kit.mat('k_havers', '#5C6BC0', { rough: 0.35, coat: 0.6 });
  const front = [];
  const vessels = (x, z, top) => {
    tube(kit, 'k_havers', [[x - 0.028, LOW + 0.01, z], [x - 0.02, 0, z], [x - 0.028, top + 0.16, z]], 0.02, null, { material: red });
    tube(kit, 'k_havers', [[x + 0.028, LOW + 0.01, z], [x + 0.02, 0, z], [x + 0.028, top + 0.12, z]], 0.02, null, { material: blue });
  };
  for (let row = 0; row < 3; row++) for (let c = 0; c < (row % 2 ? 4 : 5); c++) {
    const x = -1.24 + c * 0.62 + (row % 2 ? 0.31 : 0), z = D - row * 0.54;
    if (row === 0 && c === 2) continue;               // pulled out below
    const top = TOP + 0.03 + 0.12 * rnd(row * 7 + c * 3);
    const h = top - LOW;
    add('k_osteone', row ? new THREE.CylinderGeometry(r, r, h, 40) : new THREE.CylinderGeometry(r, r, h, 40, 1, false, Math.PI / 2, Math.PI), [wallM, topM, topM], [x, LOW + h / 2, z]);
    if (!row) {
      add('k_osteone', new THREE.PlaneGeometry(r * 2, h), wallM, [x, LOW + h / 2, z + 0.004]);
      add('k_havers', new THREE.PlaneGeometry(0.13, h), canal, [x, LOW + h / 2, z + 0.008]);
      front.push(x);
    }
    vessels(x, z + (row ? 0 : 0.03), top);
  }
  // One osteon drawn out like a spyglass: each lamella's fibres lean the other way.
  {
    const x = 0, z = D, rings = [[0.31, 0.5], [0.245, 0.72], [0.185, 0.94], [0.125, 1.16]];
    rings.forEach(([q, top], i) => {
      const t = canvas(THREE, 256, 128, (g, w, h) => {
        g.fillStyle = i % 2 ? K.boneDeep : K.bone; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(190,120,95,.75)'; g.lineWidth = 2.5;
        for (let k = -4; k < 24; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + (i % 2 ? -64 : 64), h); g.stroke(); }
      }, 1);
      t.repeat.set(2, 3);
      add('k_osteone', new THREE.CylinderGeometry(q, q, top - LOW, 40), [mapped(kit, 'k_osteone', t), kit.mat('k_osteone', K.bone), topM], [x, (top + LOW) / 2, z]);
    });
    add('k_havers', new THREE.CylinderGeometry(0.06, 0.06, 0.01, 20), canal, [x, 1.168, z]);
    vessels(x, z, 1.22);
  }
  // Volkmann's canals: across, from one canal to the next and out to the surface.
  const vm = kit.mat('k_volkmann', '#C2343F', { rough: 0.4, coat: 0.5 });
  [[front[0], front[1], -0.35, -0.2], [front[2], front[3], -0.62, -0.5], [front[3], X1 + 0.42, -0.1, 0.02]].forEach(([a, b, y0, y1]) => {
    tube(kit, 'k_volkmann', [[a, y0, D + 0.02], [(a + b) / 2, (y0 + y1) / 2 - 0.03, D + 0.03], [b, y1, D + 0.02]], 0.042, null, { material: vm });
  });
  // The two circumferential systems, and what covers the bone on each side.
  const sys = (part, x, w) => add(part, new THREE.BoxGeometry(w, H, D * 2), mapped(kit, part, lamellaTex(THREE, 6, 1)), [x, (TOP + LOW) / 2, 0]);
  sys('k_externe', X1 + 0.16, 0.32);
  sys('k_interne', X0 - 0.12, 0.24);
  add('k_endoste', new THREE.BoxGeometry(0.05, H, D * 2), kit.mat('k_endoste', K.endoste, { rough: 0.5 }), [X0 - 0.265, (TOP + LOW) / 2, 0]);
  // The periosteum, peeled back at the top, with its vessels.
  {
    const pts = [[0, 0], [0, H * 0.62], [0.1, H * 0.85], [0.34, H * 0.98], [0.6, H * 0.94]];
    const s = new THREE.Shape();
    const c1 = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(30);
    c1.forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)));
    [...c1].reverse().forEach((p, i) => { const t = 1 - i / 30; s.lineTo(p.x + 0.07 * (1 - t * 0.5), p.y + (t > 0.6 ? -0.07 : 0)); });
    const geo = new THREE.ExtrudeGeometry(s, { depth: D * 2, bevelEnabled: false });
    add('k_perioste', geo, kit.mat('k_perioste', K.perioste, { rough: 0.6, side: THREE.DoubleSide }), [X1 + 0.325, LOW, -D]);
  }
  return {
    view: { pos: [1.6, 2.9, 5.2], target: [0.05, -0.2, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors: {
      k_osteone: [-0.45, TOP + 0.1, 0.45], k_havers: [front[1], -0.75, D + 0.06], k_volkmann: [(front[2] + front[3]) / 2, -0.58, D + 0.06],
      k_interstitiel: [-0.93, TOP + 0.01, 0.66], k_externe: [X1 + 0.16, -0.55, D], k_interne: [X0 - 0.12, -0.4, D], k_endoste: [X0 - 0.28, -0.8, D], k_perioste: [X1 + 0.6, 0.28, D],
    },
    mech() {}, tick() {}, legend() { return null; },
  };
}

// ============================================ L'OSTÉONE (×200)

export function osteone(kit) {
  const { THREE } = kit;
  const R0 = 1.3, W = 0.18, N = 5, LOW = -0.75, STEP = 0.15;
  const d = dummyOf(THREE);
  const ringGeo = (ro, ri, h) => {
    const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false);
    const q = new THREE.Path(); q.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(q);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 48 });
    g.rotateX(-Math.PI / 2);
    return g;
  };
  // The bone all round: a block with the old resorption cavity in it.
  const old = lamellaTex(THREE, 12, 0);
  old.wrapS = old.wrapT = THREE.RepeatWrapping; old.repeat.set(0.3, 0.3);
  {
    const s = new THREE.Shape(); const w = 1.85, dp = 1.6;
    s.moveTo(-w, -dp); s.lineTo(w, -dp); s.lineTo(w, dp); s.lineTo(-w, dp); s.closePath();
    const q = new THREE.Path(); q.absarc(0, 0, R0 + 0.02, 0, Math.PI * 2, true); s.holes.push(q);
    const g = new THREE.ExtrudeGeometry(s, { depth: -LOW, bevelEnabled: false, curveSegments: 48 });
    g.rotateX(-Math.PI / 2); g.translate(0, LOW, 0);
    kit.add('o_ancien', new THREE.Mesh(g, mapped(kit, 'o_ancien', old)));
  }
  // What fills the cavity before any osteon: primary bone.
  const plug = new THREE.Group(); kit.add('o_ancien', plug);
  {
    const s = new THREE.Shape(); s.absarc(0, 0, R0 + 0.02, 0, Math.PI * 2, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: -LOW, bevelEnabled: false, curveSegments: 48 });
    g.rotateX(-Math.PI / 2);
    kit.add('o_ancien', new THREE.Mesh(g, mapped(kit, 'o_ancien', old)), plug);
    plug.position.y = LOW;
  }
  const cement = tube(kit, 'o_cimentante', Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * Math.PI * 2, q = R0 + 0.02 + 0.022 * Math.sin(a * 11); return [Math.cos(a) * q, 0.012, Math.sin(a) * q]; }), 0.026, '#8A5A2E', { seg: 160, radial: 6 });

  // The lamellae, from the outside in, each a little higher than the last.
  const rings = [];
  const cellM = kit.mat('o_osteocytes', '#5B3F8C', { rough: 0.45 }), thin = kit.mat('o_osteocytes', '#8F79B5', { rough: 0.5 });
  const fibM = kit.mat('o_collagene', '#D88770', { rough: 0.5 });
  const lm = [kit.mat('o_lamelles', K.bone, { rough: 0.6 }), kit.mat('o_lamelles', K.boneDeep, { rough: 0.6 })];
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group(); kit.add(null, g);
    const ro = R0 - i * W, ri = ro - W, top = 0.03 + i * STEP;
    const m = new THREE.Mesh(ringGeo(ro, ri, top - LOW), lm[i % 2]); m.position.y = LOW; kit.add('o_lamelles', m, g);
    const n = 15 - i * 2, cellsL = [], proc = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.5, q = ro - W * 0.5;
      cellsL.push({ p: [Math.cos(a) * q, top + 0.008, Math.sin(a) * q], s: [0.036, 0.026, 0.085], r: [0, -a, 0] });
      for (let j = -2; j <= 2; j++) { const b = a + j * 0.06 / q; proc.push({ p: [Math.cos(b) * q, top + 0.004, Math.sin(b) * q], s: [W * 0.94, 1, 1], r: [0, -b, 0] }); }
    }
    kit.add('o_osteocytes', many(kit, null, new THREE.SphereGeometry(1, 12, 8), cellM, cellsL), g);
    kit.add('o_osteocytes', many(kit, null, new THREE.BoxGeometry(1, 0.006, 0.006), thin, proc), g);
    // Its collagen, leaning one way then the other, where the step shows it.
    if (i) {
      const f = [], nf = Math.round(ro * 46), up = new THREE.Vector3(0, 1, 0);
      for (let k = 0; k < nf; k++) {
        const a = (k / nf) * Math.PI * 2, tan = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
        const dir = up.clone().addScaledVector(tan, i % 2 ? 0.9 : -0.9).normalize();
        f.push({ p: [Math.cos(a) * (ro + 0.004), top - STEP / 2, Math.sin(a) * (ro + 0.004)], s: 1, q: new THREE.Quaternion().setFromUnitVectors(up, dir) });
      }
      kit.add('o_collagene', many(kit, null, new THREE.CylinderGeometry(0.011, 0.011, STEP * 0.95, 5), fibM, f), g);
    }
    rings.push(g);
  }
  // The innermost lamella, not calcified yet, and the cells laying it down.
  const ri = R0 - N * W, RC = ri - 0.07, topC = 0.03 + N * STEP - 0.04;
  const lis = new THREE.Group(); kit.add(null, lis);
  { const m = new THREE.Mesh(ringGeo(ri, RC, topC - LOW), kit.mat('o_lisere', K.osteoid, { rough: 0.45 })); m.position.y = LOW; kit.add('o_lisere', m, lis); }
  const NB = 22;
  const blasts = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.2), kit.mat('o_osteoblastes', K.blast, { rough: 0.5 }), NB);
  const nuclei = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), kit.mat('o_osteoblastes', C.nucleus), NB);
  kit.add('o_osteoblastes', blasts); kit.add('o_osteoblastes', nuclei);
  // The canal's vessels, out of the top.
  const canal = new THREE.Group(); kit.add(null, canal);
  const art = tube(kit, 'o_havers', [[-0.07, LOW, 0.02], [-0.05, 0.1, 0], [-0.08, 1.0, 0], [-0.16, 1.4, 0.04]], 0.055, '#E53935', { rough: 0.35, coat: 0.6, parent: canal });
  const vein = tube(kit, 'o_havers', [[0.08, LOW, 0.02], [0.06, 0.1, 0], [0.08, 1.0, 0], [0.17, 1.32, 0.02]], 0.06, '#5C6BC0', { rough: 0.35, coat: 0.6, parent: canal });
  const nerve = tube(kit, 'o_havers', [[0.0, LOW, -0.1], [0.01, 0.3, -0.1], [0.0, 1.0, -0.1], [0.02, 1.28, -0.12]], 0.022, '#F6C84C', { rough: 0.4, parent: canal });
  const blood = flow(kit, 26, 0.022, '#FFCDD2', { curves: [art.curve, vein.curve], speed: 0.3, glow: 0.5, parent: canal });
  // Osteoclasts digging, only while they dig.
  const diggers = new THREE.Group(); kit.add(null, diggers);
  const dm = new THREE.MeshStandardMaterial({ color: K.clast, roughness: 0.5 }), dn = new THREE.MeshStandardMaterial({ color: C.nucleus, roughness: 0.5 });
  dm.userData.fx = dn.userData.fx = true;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, one = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), dm); b.scale.set(1.1, 0.7, 1); one.add(b);
    for (let k = 0; k < 6; k++) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), dn); q.position.set(Math.cos(k) * 0.12, 0.15, Math.sin(k) * 0.12); one.add(q); }
    one.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95); one.userData.a = a;
    kit.add(null, one, diggers);
  }

  let show = null, fill = N + 1, fillTo = N + 1, dug = 1, dugTo = 1;
  return {
    view: { pos: [1.3, 4.3, 4.6], target: [0, 0.05, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors: {
      o_lamelles: [0.62, 0.36, 0.62], o_collagene: [-0.2, 0.42, 0.74], o_osteocytes: [-0.86, 0.2, 0.2], o_havers: [0.17, 1.3, 0.04], o_lisere: [0.27, topC, 0.26],
      o_osteoblastes: [-0.2, topC + 0.04, 0.2], o_cimentante: [-0.93, 0.03, 0.93], o_ancien: [1.6, 0, 1.2],
    },
    mech(id, s) {
      show = id ? s : null;
      const st = { primaire: [0, 0], creuse: [0, 1], colonise: [0, 1], depot: [N - 1, 1], havers: [N + 1, 1] }[show] || [N + 1, 1];
      // Starting over is a cut, not a film run backwards.
      if (show === 'primaire') { fill = 0; dug = 0; }
      [fillTo, dugTo] = st;
    },
    tick(dt, t) {
      dug = approach(dug, dugTo, dt * 0.8);
      fill += Math.sign(fillTo - fill) * Math.min(Math.abs(fillTo - fill), dt * (show === 'havers' ? 1.2 : show ? 0.55 : 6));
      plug.visible = dug < 0.97;
      plug.scale.y = Math.max(0.01, 1 - dug);
      cement.mesh.visible = dug > 0.1;
      diggers.visible = show === 'creuse';
      diggers.position.y = LOW + 0.75 * (1 - dug) + 0.14;
      diggers.children.forEach((o, i) => { o.rotation.y = -o.userData.a; o.position.y = 0.04 * Math.sin(t * 4 + i); });
      rings.forEach((g, i) => { const k = Math.max(0, Math.min(1, fill - i)); g.visible = k > 0.01; g.position.y = -(1 - ease(k)) * 0.5; });
      const done = Math.max(0, Math.min(1, fill - N));
      lis.visible = done > 0.02; lis.position.y = -(1 - ease(done)) * 0.4;
      canal.visible = dug > 0.9;
      // The cells stand on the last lamella laid, so the canal narrows with them.
      const laid = Math.min(N, fill), on = (show !== 'primaire' && show !== 'creuse');
      const q = (R0 - laid * W) - 0.07 * done - 0.075, y = 0.03 + Math.max(0, laid - 1) * STEP - 0.03;
      blasts.visible = nuclei.visible = on;
      const n = Math.max(9, Math.min(NB, Math.round((q * Math.PI * 2) / 0.16)));
      for (let i = 0; i < NB; i++) {
        const a = (i / n) * Math.PI * 2, s = i < n ? 1 : 0;
        d.rotation.set(0, -a, 0); d.position.set(Math.cos(a) * q, y, Math.sin(a) * q); d.scale.set(0.12 * s, 0.14 * s, 0.13 * s); d.updateMatrix(); blasts.setMatrixAt(i, d.matrix);
        d.position.set(Math.cos(a) * (q - 0.02), y + 0.06, Math.sin(a) * (q - 0.02)); d.scale.setScalar(0.04 * s); d.updateMatrix(); nuclei.setMatrixAt(i, d.matrix);
      }
      blasts.instanceMatrix.needsUpdate = nuclei.instanceMatrix.needsUpdate = true;
      if (canal.visible) blood.tick(dt);
    },
    legend(id, s) { return s === 'creuse' ? [[K.clast, 'Ostéoclastes']] : s === 'colonise' || s === 'depot' ? [[K.blast, 'Ostéoblastes']] : null; },
  };
}

// ============================================ L'OS SPONGIEUX (×40)

export function spongieux(kit) {
  const { THREE } = kit;
  const H = [1.6, 1.0, 0.9], s = kit.tier === 'lite' ? 0.065 : 0.042;
  const gy = (x, y, z) => {
    const a = x * 4.1 + 0.5 * Math.sin(y * 2.1), b = y * 3.7 + 0.5 * Math.sin(z * 2.3), c = z * 4.1 + 0.5 * Math.sin(x * 1.7);
    return Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) + Math.sin(c) * Math.cos(a);
  };
  const f = (x, y, z) => Math.max((0.58 - gy(x, y, z)) * 0.22, boxF(x, y, z, [0, 0, 0], H));
  const lo = H.map((h) => -h - s * 2), hi = H.map((h) => h + s * 2);
  const geo = solid(THREE, f, lo, hi, s);
  kit.add('s_travees', new THREE.Mesh(geo, kit.mat('s_travees', K.bone, { rough: 0.65, side: THREE.DoubleSide })));
  // Lacunae: small dark holes wherever a trabecula shows its surface.
  const P = geo.attributes.position, Nn = geo.attributes.normal, holes = [], z1 = new THREE.Vector3(0, 0, 1);
  for (let i = 0; holes.length < 190 && i < 4000; i++) {
    const k = Math.floor(rnd(i + 5) * P.count), n = new THREE.Vector3().fromBufferAttribute(Nn, k);
    if (n.z < 0.35 && n.y < 0.6) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(z1, n).multiply(new THREE.Quaternion().setFromAxisAngle(z1, rnd(i) * 3));
    holes.push({ p: [P.getX(k), P.getY(k), P.getZ(k)], s: [0.03, 0.013, 0.008], q });
  }
  kit.add('s_osteocytes', many(kit, null, new THREE.SphereGeometry(1, 10, 6), kit.mat('s_osteocytes', '#2E2233', { rough: 0.6 }), holes));
  // The marrow in the meshes: fat cells, and blood being made between them.
  const fat = [], blood = [[], []];
  for (let i = 0; i < 9000 && (fat.length < 110 || blood[0].length + blood[1].length < 520); i++) {
    const p = [(rnd(i * 3 + 1) * 2 - 1) * (H[0] - 0.1), (rnd(i * 5 + 2) * 2 - 1) * (H[1] - 0.1), (rnd(i * 7 + 3) * 2 - 1) * (H[2] - 0.08)];
    const g = gy(...p);
    const free = (r) => fat.every((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) > q.s + r);
    if (fat.length < 110 && i < 2600 && g < -0.15 && free(0.09)) fat.push({ p, s: 0.085 + 0.035 * rnd(i) });
    else if (i >= 2600 && g < 0.32 && free(0.03)) blood[i % 2].push({ p, s: 0.032 + 0.016 * rnd(i) });
  }
  kit.add('s_adipeuse', many(kit, null, new THREE.SphereGeometry(1, 20, 14), kit.mat('s_adipeuse', K.fat, { rough: 0.25, coat: 0.6 }), fat));
  const ball = new THREE.SphereGeometry(1, 10, 8);
  kit.add('s_moelle', many(kit, null, ball, kit.mat('s_moelle', '#D8434E', { rough: 0.45 }), blood[0]));
  kit.add('s_moelle', many(kit, null, ball, kit.mat('s_moelle', '#7E57B5', { rough: 0.45 }), blood[1]));
  const v = tube(kit, 's_vaisseaux', [[-1.75, -0.35, 0.82], [-0.9, -0.1, 0.96], [0, -0.28, 0.9], [0.8, 0.1, 0.98], [1.75, 0.2, 0.84]], 0.055, '#E53935', { rough: 0.35, coat: 0.6 });
  const run = flow(kit, 24, 0.024, '#FFCDD2', { curves: [v.curve], speed: 0.35, glow: 0.5 });
  const near = (list, x, y) => list.reduce((a, b) => (Math.hypot(b.p[0] - x, b.p[1] - y, (b.p[2] - 0.9) * 2) < Math.hypot(a.p[0] - x, a.p[1] - y, (a.p[2] - 0.9) * 2) ? b : a)).p;
  // A trabecula where the front face cuts one.
  let tr = [0.6, 0.6, H[2]];
  for (let i = 0; i < 400; i++) { const x = 0.5 + rnd(i) * 0.9, y = 0.35 + rnd(i + 9) * 0.5; if (gy(x, y, H[2]) > 1.0) { tr = [x, y, H[2]]; break; } }
  return {
    view: { pos: [2.2, 1.9, 5.2], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors: { s_travees: tr, s_osteocytes: near(holes, -0.9, 0.7), s_moelle: near(blood[0], -0.8, -0.65), s_adipeuse: near(fat, 0.9, -0.5), s_vaisseaux: v.curve.getPointAt(0.12) },
    mech() {}, tick(dt) { run.tick(dt); }, legend() { return null; },
  };
}

// ============================================ LES CELLULES OSSEUSES (×1000)

export function cellules(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const Z = 0.7, HOW = [1.3, 0.06, 0.28], HR = [0.94, 0.56, 0.62];
  const lac = [[-1.75, -0.42], [-1.0, -0.62], [-0.3, -0.4], [0.35, -0.82], [-1.4, -1.0], [1.9, -0.95], [-0.5, -1.05], [1.1, -0.9]];
  const f = (x, y, z) => {
    let v = Math.max(boxF(x, y, z, [0, -0.65, 0], [2.3, 0.65, Z]), -ellF(x, y, z, HOW, HR));
    for (const [a, b] of lac) v = Math.max(v, -ellF(x, y, z, [a, b, Z], [0.2, 0.1, 0.12]));
    return v;
  };
  const bone = solid(THREE, f, [-2.4, -1.4, -0.8], [2.4, 0.1, 0.8], kit.tier === 'lite' ? 0.05 : 0.036);
  kit.add('c_os', new THREE.Mesh(bone, kit.mat('c_os', K.bone, { rough: 0.7, side: THREE.DoubleSide })));
  // The lacuna the osteoclast dug, lined so it can be touched.
  {
    const g = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, Math.PI / 2 + 0.12, Math.PI / 2 - 0.12);
    // Only what is behind the cut face.
    const q = g.attributes.position, keep = [];
    for (let i = 0; i < g.index.count; i += 3) {
      const f3 = [0, 1, 2].map((k) => g.index.getX(i + k));
      if (f3.every((k) => HOW[2] + q.getZ(k) * HR[2] < Z + 0.004)) keep.push(...f3);
    }
    g.setIndex(keep);
    const m = new THREE.Mesh(g, kit.mat('c_howship', '#D9A46C', { rough: 0.6, side: THREE.DoubleSide }));
    m.scale.set(HR[0] - 0.012, HR[1] - 0.012, HR[2] - 0.012); m.position.set(...HOW); kit.add('c_howship', m);
  }
  // Osteocytes in their lacunae, joined by their processes in the canaliculi.
  const cyt = kit.mat('c_osteocyte', '#E9A6BC', { rough: 0.5 }), nuc = kit.mat('c_osteocyte', C.nucleus);
  kit.add('c_osteocyte', many(kit, null, new THREE.SphereGeometry(1, 18, 12), cyt, lac.map(([x, y]) => ({ p: [x, y, Z - 0.03], s: [0.15, 0.066, 0.07] }))));
  kit.add('c_osteocyte', many(kit, null, new THREE.SphereGeometry(1, 12, 10), nuc, lac.map(([x, y]) => ({ p: [x, y, Z + 0.025], s: [0.06, 0.036, 0.03] }))));
  const cm = kit.mat('c_canalicules', '#A0708F', { rough: 0.5 });
  const thread = (a, b, k) => tube(kit, 'c_canalicules', [[a[0], a[1], Z + 0.004], [(a[0] + b[0]) / 2 + 0.05 * Math.sin(k * 2.1), (a[1] + b[1]) / 2 + 0.04 * Math.cos(k * 1.7), Z + 0.006], [b[0], b[1], Z + 0.004]], 0.009, null, { material: cm, seg: 14, radial: 5 });
  const link = (i, j) => { const A = lac[i], B = lac[j], s = Math.sign(B[0] - A[0]) || 1; for (let k = 0; k < 3; k++) thread([A[0] + s * (0.1 + 0.03 * k), A[1] + (k - 1) * 0.06], [B[0] - s * (0.1 + 0.03 * k), B[1] + (k - 1) * 0.06], i + j + k); };
  [[0, 1], [1, 2], [2, 3], [0, 4], [4, 6], [6, 3], [1, 6], [3, 7], [7, 5]].forEach(([i, j]) => link(i, j));
  [0, 1, 2].forEach((i) => { for (let k = -2; k <= 2; k++) thread([lac[i][0] + k * 0.06, lac[i][1] + 0.085], [lac[i][0] + k * 0.13, 0], i * 3 + k); });

  // Osteoid on the bone, and the row of osteoblasts making it.
  const osteoid = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.12, Z * 2, 2, 0.04), kit.mat('c_osteoide', K.osteoid, { rough: 0.5 }));
  osteoid.position.set(-0.72, 0.055, 0); kit.add('c_osteoide', osteoid);
  const bm = kit.mat('c_osteoblaste', K.blast, { rough: 0.5 }), bn = kit.mat('c_osteoblaste', '#43367F'), bl = [], bnl = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    if (i === 2 && j === 3) continue;                // the one that gets walled in
    const x = -1.36 + i * 0.32, z = -0.51 + j * 0.34, q = 0.02 * Math.sin(i * 3 + j);
    bl.push({ p: [x, 0.29 + q, z], s: [0.3, 0.34, 0.32] }); bnl.push({ p: [x, 0.4 + q, z + 0.075], s: 0.088 });
  }
  kit.add('c_osteoblaste', many(kit, null, new RoundedBoxGeometry(1, 1, 1, 3, 0.18), bm, bl));
  kit.add('c_osteoblaste', many(kit, null, new THREE.SphereGeometry(1, 14, 10), bn, bnl));
  const one = new THREE.Group(); kit.add('c_osteoblaste', one);
  const oneB = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.34, 0.32, 3, 0.07), bm), oneN = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10), bn);
  oneN.position.set(0, 0.11, 0.1); kit.add('c_osteoblaste', oneB, one); kit.add('c_osteoblaste', oneN, one);
  // At rest: flat cells lining the bone.
  const rest = kit.mat('c_bordantes', '#F3B8A6', { rough: 0.5 }), restN = kit.mat('c_bordantes', C.nucleus), rl = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) rl.push([-2.08 + i * 0.38, -0.44 + j * 0.44]);
  kit.add('c_bordantes', many(kit, null, new THREE.SphereGeometry(1, 18, 10), rest, rl.map(([x, z]) => ({ p: [x, 0.025, z], s: [0.2, 0.035, 0.22] }))));
  kit.add('c_bordantes', many(kit, null, new THREE.SphereGeometry(1, 12, 8), restN, rl.map(([x, z]) => ({ p: [x, 0.055, z], s: [0.075, 0.028, 0.06] }))));

  // The osteoclast: one giant cell, its nuclei at the top, its folds on the bone.
  const giant = new THREE.Group(); giant.position.set(HOW[0], 0.14, HOW[2]); kit.add('c_osteoclaste', giant);
  const A = [0.82, 0.4, 0.42];
  const body = solid(THREE, (x, y, z) => ellF(x, y, z, [0, 0.05, 0], A) + 0.035 * Math.sin(x * 6 + 1) * Math.cos(z * 7) * (y > 0 ? 1 : 0.3), [-1, -0.5, -0.7], [1, 0.62, 0.7], 0.05);
  kit.add('c_osteoclaste', new THREE.Mesh(body, kit.mat('c_osteoclaste', K.clast, { rough: 0.45, coat: 0.4 })), giant);
  const gn = [];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.6) / 14) * 0.72, x = Math.cos(a) * q * A[0], z = Math.sin(a) * q * A[2]; gn.push({ p: [x, 0.05 + A[1] * Math.sqrt(1 - q * q) * 0.98, z], s: [0.092, 0.06, 0.085] }); }
  kit.add('c_osteoclaste', many(kit, null, new THREE.SphereGeometry(1, 14, 10), kit.mat('c_osteoclaste', C.nucleus), gn), giant);
  const folds = [];
  for (let i = 0; i < 150; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 150) * 0.8, x = Math.cos(a) * q * A[0], z = Math.sin(a) * q * A[2]; folds.push({ p: [x, 0.03 - A[1] * Math.sqrt(1 - q * q), z], s: 1 }); }
  const brush = many(kit, null, new THREE.CapsuleGeometry(0.018, 0.17, 3, 7), kit.mat('c_bordure', '#C2416E', { rough: 0.4 }), folds);
  kit.add('c_bordure', brush, giant);
  const seal = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 12, 60), kit.mat('c_zone', '#FFF3F6', { rough: 0.3, coat: 0.6 }));
  seal.rotation.x = Math.PI / 2; seal.scale.set(0.84, 0.44, 1); seal.position.set(0, -0.1, 0); kit.add('c_zone', seal, giant);

  // What moves: protons, enzymes, debris, hormones, the bone's calcium.
  const NP = 90;
  const bits = (color) => { const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.4 }); return swarm(kit, null, NP, new THREE.SphereGeometry(0.024, 8, 6), color, { material: Object.assign(m, { userData: { fx: true } }) }); };
  const sw = { protons: bits('#FFC400'), enzymes: bits('#00A884'), phagocytose: bits('#8D6E63'), pth: bits('#F4511E'), calcitonine: bits('#1E88E5'), calcium: bits('#90A4AE'), synthese: bits(K.osteoid) };
  let show = null, sunk = 0, act = 1;
  const pit = (i, u) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / NP) * 0.72; return [HOW[0] + Math.cos(a) * q * HR[0], -0.12 - u * 0.3 * Math.sqrt(1 - q * q), HOW[2] + Math.sin(a) * q * HR[2]]; };
  const PATH = {
    protons: (i, u) => pit(i, u), enzymes: (i, u) => pit(i, u),
    phagocytose: (i, u) => { const p = pit(i, 1 - u); return [p[0], p[1] + u * 0.35, p[2] + u * 0.35]; },
    pth: (i, u) => [HOW[0] + (rnd(i) - 0.5) * 1.3, 1.35 - u * 0.75, HOW[2] + (rnd(i + 40) - 0.3) * 0.7],
    calcitonine: (i, u) => [HOW[0] + (rnd(i) - 0.5) * 1.3, 1.35 - u * 0.75, HOW[2] + (rnd(i + 40) - 0.3) * 0.7],
    calcium: (i, u) => { const p = pit(i, 1); return [p[0] + (rnd(i) - 0.5) * 0.3, p[1] + 0.1 + u * 1.6, Z + 0.12 + 0.2 * rnd(i + 3)]; },
    synthese: (i, u) => [-1.45 + rnd(i) * 1.45, 0.2 - u * 0.13, 0.6 + 0.12 * rnd(i + 8)],
  };
  const ON = { protons: ['protons'], enzymes: ['protons', 'enzymes'], phagocytose: ['phagocytose'], pth: ['pth', 'calcium'], calcitonine: ['calcitonine'], synthese: ['synthese'], enferme: ['synthese'] };
  return {
    view: { pos: [0.5, 2.2, 5.8], target: [0, -0.2, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors: {
      c_osteoblaste: [-1.36, 0.36, 0.66], c_osteoide: [-0.2, 0.055, Z], c_bordantes: [-2.05, 0.05, 0.44], c_osteocyte: [lac[1][0], lac[1][1], Z], c_canalicules: [-0.75, -1.02, Z],
      c_osteoclaste: [1.4, 0.62, 0.4], c_bordure: [1.2, -0.27, 0.45], c_zone: [0.66, 0.05, 0.6], c_howship: [1.62, -0.4, 0.55], c_os: [0.6, -1.15, Z],
    },
    mech(id, s) { show = id ? s : null; if (s === 'synthese') sunk = 0; },
    tick(dt, t) {
      // One osteoblast is walled in by what it makes, and flattens.
      sunk = approach(sunk, show === 'enferme' ? 0.45 : show === 'piege' ? 1 : 0, dt * 1.1);
      const e = ease(Math.min(1, sunk));
      one.position.set(-0.72, 0.29 - 0.235 * e, 0.51 + 0.06 * e);
      one.scale.set(1 + 0.15 * e, 1 - 0.66 * e, 1 - 0.1 * e);
      osteoid.scale.y = 1 + 0.5 * e; osteoid.position.y = 0.055 + 0.03 * e;
      // The osteoclast works, harder under PTH, and lets go under calcitonin.
      act = approach(act, show === 'calcitonine' ? 0 : show === 'pth' ? 2 : 1, dt * 1.5);
      const up = Math.max(0, 1 - act);
      giant.position.y = 0.14 + 0.2 * up + 0.008 * act * Math.sin(t * 2.2);
      giant.scale.set(1 - 0.12 * up, 1, 1 - 0.12 * up);
      brush.scale.y = 1 + 0.03 * act * Math.sin(t * 6);
      for (const [k, im] of Object.entries(sw)) {
        const on = (ON[show] || []).includes(k);
        im.visible = on;
        if (!on) continue;
        for (let i = 0; i < NP; i++) {
          const u = (t * 0.45 + rnd(i + 77)) % 1;
          d.position.set(...PATH[k](i, u)); d.scale.setScalar(Math.sin(Math.PI * u) + 0.1); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
      }
    },
    legend(id, s) {
      return { protons: [['#FFC400', 'Ions H+']], enzymes: [['#FFC400', 'Ions H+'], ['#00A884', 'Enzymes lysosomiales']], phagocytose: [['#8D6E63', 'Résidus']], pth: [['#F4511E', 'PTH'], ['#90A4AE', 'Calcium']], calcitonine: [['#1E88E5', 'Calcitonine']], synthese: [[K.osteoid, 'Substance ostéoïde']] }[s] || null;
    },
  };
}

// ============================================ LA MATRICE OSSEUSE (×50 000)

export function matrice(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const W = 3.8, D = 1.7;
  kit.add('x_fondamentale', new THREE.Mesh(new RoundedBoxGeometry(W, 1.9, D, 2, 0.05), kit.mat('x_fondamentale', '#FBEBDD', { opacity: 0.2, rough: 0.3, coat: 0 })));
  // Two lamellae: in each the fibres lie one way, at an angle to the next.
  const band = canvas(THREE, 64, 8, (g, w, h) => { g.fillStyle = K.collagen; g.fillRect(0, 0, w, h); g.fillStyle = '#C97C68'; for (let i = 0; i < 4; i++) g.fillRect(i * 16, 0, 6, h); }, 1);
  band.repeat.set(1, 1); band.rotation = Math.PI / 2; band.repeat.set(5, 1);
  const cm = mapped(kit, 'x_collagene', band, { rough: 0.5, coat: 0.3 });
  const seeds = [];
  [[0.62, 0], [0.22, 0], [-0.3, 1], [-0.7, 1]].forEach(([y, dir], L) => {
    for (let i = 0; i < (dir ? 8 : 4); i++) {
      const off = dir ? -1.55 + i * 0.44 : -0.6 + i * 0.4;
      const len = dir ? D - 0.1 : W - 0.2;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, len, 18), cm);
      if (dir) { m.rotation.x = Math.PI / 2; m.position.set(off, y, 0); } else { m.rotation.z = Math.PI / 2; m.position.set(0, y, off); }
      kit.add('x_collagene', m);
      const n = dir ? 11 : 24;
      for (let k = 0; k < n; k++) {
        const u = -len / 2 + 0.1 + ((k + 0.5 * (i % 2)) / n) * (len - 0.15), a = k * 2.4 + i, q = 0.15;
        const c = Math.cos(a) * q, s = Math.sin(a) * q;
        seeds.push({ p: dir ? [off + c, y + s, u] : [u, y + s, off + c], dir, w: (dir ? off + 2 : u + 2) / 4 + 0.08 * rnd(k + i + L) });
      }
    }
  });
  const crystals = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), kit.mat('x_cristaux', '#B9CBE4', { rough: 0.15, coat: 1 }), seeds.length);
  kit.add('x_cristaux', crystals);
  const proteins = [];
  for (let i = 0; i < 26; i++) proteins.push({ p: [-1.75 + rnd(i) * 3.5, [0.42, -0.04, -0.5, 0.84][i % 4], (rnd(i + 5) - 0.5) * (D - 0.2)], s: [0.075, 0.055, 0.06], r: [i, i * 2, 0] });
  for (let i = 0; i < 8; i++) proteins.push({ p: [-1.6 + i * 0.45, i % 2 ? -0.04 : 0.42, D / 2 - 0.04], s: [0.08, 0.06, 0.06], r: [i, 0, i] });
  kit.add('x_proteines', many(kit, null, new THREE.SphereGeometry(1, 12, 10), kit.mat('x_proteines', '#5BA36B', { rough: 0.45 }), proteins));
  const fx = (color) => { const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.4 }); m.userData.fx = true; return m; };
  const N = 130;
  const ca = swarm(kit, null, N, new THREE.SphereGeometry(0.03, 8, 6), '#1E88E5', { material: fx('#1E88E5') });
  const po = swarm(kit, null, N, new THREE.SphereGeometry(0.03, 8, 6), '#FB8C00', { material: fx('#FB8C00') });
  let show = null, size = 1, meet = 0;
  return {
    view: { pos: [2.0, 1.9, 5.0], target: [0, 0, 0] },
    limits: { minDistance: 0.3, maxDistance: 9 },
    anchors: { x_collagene: [-1.5, 0.22, 0.72], x_cristaux: [0.9, 0.77, 0.62], x_proteines: [-0.25, -0.04, D / 2], x_fondamentale: [0.5, -0.92, D / 2] },
    mech(id, s) { show = id ? s : null; if (s === 'ions') { size = 0; meet = 0; } },
    tick(dt, t) {
      const want = { ions: 0, amorphe: 0, nucleation: 0.28, accretion: 1 }[show] ?? 1;
      size += Math.sign(want - size) * Math.min(Math.abs(want - size), dt * (show === 'accretion' ? 0.22 : 1.2));
      seeds.forEach((s, i) => {
        // The mineral spreads through the matrix like a wave.
        const k = show === 'accretion' ? Math.max(0.28, Math.min(1, size * 2.2 - s.w)) : size;
        d.position.set(...s.p); d.rotation.set(s.dir ? Math.PI / 2 : 0, 0, s.dir ? 0 : Math.PI / 2);
        d.scale.set(0.5 + 0.5 * k, 0.24 * k + 0.001, 0.5 + 0.5 * k); if (k < 0.02) d.scale.setScalar(0);
        d.updateMatrix(); crystals.setMatrixAt(i, d.matrix);
      });
      crystals.instanceMatrix.needsUpdate = true;
      const on = show === 'ions' || show === 'amorphe';
      ca.visible = on; po.visible = show === 'amorphe';
      if (!on) return;
      meet = approach(meet, show === 'amorphe' ? 1 : 0, dt * 1.2);
      for (let i = 0; i < N; i++) {
        const g = Math.floor(i / 5), q = proteins[g % proteins.length].p, a = i * 2.4, r = 0.11 + 0.02 * Math.sin(t * 3 + i);
        const free = [-1.7 + rnd(g + 61) * 3.4, [0.42, -0.04, -0.5][g % 3], (rnd(g + 23) - 0.4) * 1.5];
        const at = q.map((x, k) => x + (free[k] - x) * meet);
        d.rotation.set(0, 0, 0); d.scale.setScalar(1);
        d.position.set(at[0] + Math.cos(a) * r, at[1] + Math.sin(a * 1.7) * r * 0.7, at[2] + Math.sin(a) * r); d.updateMatrix(); ca.setMatrixAt(i, d.matrix);
        const far = 1 - meet;
        d.position.set(at[0] + Math.cos(a + 0.5) * (r + far), at[1] + Math.sin(a * 1.7 + 0.6) * (r + far * 0.6) * 0.7, at[2] + Math.sin(a + 0.5) * r); d.updateMatrix(); po.setMatrixAt(i, d.matrix);
      }
      ca.instanceMatrix.needsUpdate = po.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) { return s === 'ions' ? [['#1E88E5', 'Calcium']] : s === 'amorphe' ? [['#1E88E5', 'Calcium'], ['#FB8C00', 'Phosphate']] : null; },
  };
}

// ============================================ L'OSSIFICATION (×200)

export function ossification(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const d = dummyOf(THREE);
  const ball = new THREE.SphereGeometry(1, 14, 10);
  const live = {};

  // ---- in a membrane: trabeculae appearing in mesenchyme
  {
    const v = 'membraneuse', g = G(v);
    const H = [1.9, 1.1, 0.6];
    const net = (x, y, z) => {
      const a = x * 2.9 + 0.6 * Math.sin(y * 2.2 + 1), b = y * 3.0 + 0.6 * Math.sin(x * 1.7), c = z * 2.0 + 0.9;
      return Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) * 0.9 + Math.sin(c) * Math.cos(a) * 0.9;
    };
    const L = 0.62;
    const geo = solid(THREE, (x, y, z) => Math.max((L - net(x, y, z)) * 0.28, boxF(x, y, z, [0, 0, 0], H)), H.map((h) => -h - 0.1), H.map((h) => h + 0.1), 0.05);
    live.trab = kit.mat('f_travees', K.osteoid, { rough: 0.55, side: THREE.DoubleSide });
    live.tm = R.put(v, 'f_travees', new THREE.Mesh(geo, live.trab), g);
    // Osteoblasts stand in rows on the trabeculae's surface, away from the cut faces.
    const P = geo.attributes.position, Nn = geo.attributes.normal, bl = [], up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < P.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(P, i), n = new THREE.Vector3().fromBufferAttribute(Nn, i);
      if (Math.abs(p.x) > H[0] - 0.08 || Math.abs(p.y) > H[1] - 0.08 || Math.abs(p.z) > H[2] - 0.06) continue;
      const q = p.clone().addScaledVector(n, 0.042);
      if (bl.length > 1400 || bl.some((b) => b.v.distanceToSquared(q) < 0.0088)) continue;
      bl.push({ v: q, p: q.toArray(), s: [0.078, 0.085, 0.078], q: new THREE.Quaternion().setFromUnitVectors(up, n), n });
    }
    live.blast = R.put(v, 'f_osteoblastes', many(kit, null, new RoundedBoxGeometry(1, 1, 1, 2, 0.2), kit.mat('f_osteoblastes', K.blast, { rough: 0.5 }), bl), g);
    live.blastN = R.put(v, 'f_osteoblastes', many(kit, null, ball, kit.mat('f_osteoblastes', C.nucleus), bl.map((b) => ({ p: b.v.clone().addScaledVector(b.n, 0.03).toArray(), s: 0.027 }))), g);
    const cy = [], free = [];
    for (let i = 0; i < 3000; i++) {
      const x = (rnd(i + 1) * 2 - 1) * (H[0] - 0.12), y = (rnd(i * 3 + 2) * 2 - 1) * (H[1] - 0.12), z = H[2], n = net(x, y, z);
      if (n > 0.85 && cy.length < 40 && cy.every((c) => Math.hypot(c.p[0] - x, c.p[1] - y) > 0.15)) cy.push({ p: [x, y, z + 0.004], s: [0.046, 0.027, 0.02], r: [0, 0, rnd(i) * 3] });
      const z2 = (rnd(i + 9) * 2 - 1) * (H[2] - 0.05);
      if (net(x, y, z2) < -0.1 && free.length < 70 && free.every((c) => Math.hypot(c[0] - x, c[1] - y, c[2] - z2) > 0.24)) free.push([x, y, z2]);
    }
    live.cytes = R.put(v, 'f_osteocytes', many(kit, null, ball, kit.mat('f_osteocytes', '#5B3F8C', { rough: 0.5 }), cy), g);
    // Star-shaped mesenchymal cells in between.
    const mm = kit.mat('f_mesenchyme', '#E7B7A4', { rough: 0.55 });
    R.put(v, 'f_mesenchyme', many(kit, null, ball, kit.mat('f_mesenchyme', '#6E5AA6'), free.map((p) => ({ p, s: [0.05, 0.036, 0.04] }))), g);
    const arms = [];
    free.forEach((p, i) => { for (let k = 0; k < 5; k++) { const dir = new THREE.Vector3(Math.cos(k * 1.26 + i), Math.sin(k * 1.26 + i), 0.5 * Math.sin(k * 2 + i)).normalize(); arms.push({ p: [p[0] + dir.x * 0.07, p[1] + dir.y * 0.07, p[2] + dir.z * 0.07], s: 1, q: new THREE.Quaternion().setFromUnitVectors(up, dir) }); } });
    R.put(v, 'f_mesenchyme', many(kit, null, new THREE.ConeGeometry(0.026, 0.17, 6), mm, arms), g);
    const first = (list, x, y) => list.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y, (b[2] - H[2]) * 2) < Math.hypot(a[0] - x, a[1] - y, (a[2] - H[2]) * 2) ? b : a));
    let tr = [0.5, 0.5, H[2]];
    for (let i = 0; i < 500; i++) { const x = 0.3 + rnd(i) * 1.4, y = -0.9 + rnd(i + 4) * 0.8; if (net(x, y, H[2]) > 1.15) { tr = [x, y, H[2]]; break; } }
    live.atM = { f_travees: tr, f_osteoblastes: first(bl.map((b) => b.p), -1.2, 0.6), f_osteocytes: first(cy.map((c) => c.p), 1.3, 0.7), f_mesenchyme: first(free, -1.2, -0.6) };
  }

  // ---- in cartilage: the growth plate, from the reserve down to the bone
  {
    const v = 'endochondrale', g = G(v);
    const W = 3.0, D = 1.2, F = D / 2;
    const slab = (part, y0, y1, color, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, y1 - y0, D), kit.mat(part, color, { rough: 0.35, coat: 0.4, ...o })); m.position.y = (y0 + y1) / 2; R.put(v, part, m, g); };
    slab('f_hyaline', 1.15, 1.75, '#C9DFF2');
    slab('f_serie', 0.4, 1.15, '#B4D2EC');
    slab('f_hypertrophie', -0.35, 0.4, '#A3C4E4');
    const cells = (part, list, rim = '#F5F9FD') => {
      R.put(v, part, many(kit, null, ball, kit.mat(part, rim, { rough: 0.4 }), list.map((c) => ({ p: [c[0], c[1], F], s: [c[2], c[3], 0.05] }))), g);
      const n = many(kit, null, ball, kit.mat(part, C.nucleus), list.map((c) => ({ p: [c[0], c[1], F + 0.045], s: [c[2] * 0.42, Math.min(c[3] * 0.6, c[2] * 0.42), 0.02] })));
      return R.put(v, part, n, g);
    };
    const res = [];
    for (let i = 0; i < 400 && res.length < 30; i++) { const x = (rnd(i) - 0.5) * (W - 0.25), y = 1.24 + rnd(i + 50) * 0.42; if (res.every((c) => Math.hypot(c[0] - x, c[1] - y) > 0.17)) res.push([x, y, 0.06, 0.045]); }
    cells('f_hyaline', res);
    const cols = Array.from({ length: 10 }, (_, i) => -1.35 + i * 0.3);
    cells('f_serie', cols.flatMap((x, c) => Array.from({ length: 8 }, (_, k) => [x + 0.012 * Math.sin(k + c), 0.47 + k * 0.087, 0.105, 0.032])));
    const hyp = cols.flatMap((x) => [[x, 0.27, 0.11, 0.075], [x, 0.07, 0.118, 0.1], [x, -0.17, 0.125, 0.118]]);
    live.hypN = cells('f_hypertrophie', hyp);
    // Below, the walls between the columns stay, calcified; the cells are gone.
    const wall = kit.mat('f_logettes', '#8FB0D0', { rough: 0.75 }), boneM = kit.mat('f_logettes', K.bone, { rough: 0.7 });
    const bl = [];
    for (let i = 0; i <= 10; i++) {
      const x = -1.5 + i * 0.3, low = -1.75 + 0.35 * rnd(i + 2);
      const h = -0.35 - low;
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, D), wall); w.position.set(Math.max(-1.47, Math.min(1.47, x)), low + h / 2, 0); R.put(v, 'f_logettes', w, g);
      const b = new THREE.Mesh(new RoundedBoxGeometry(0.11, h - 0.5, D + 0.01, 2, 0.04), boneM); b.position.set(Math.max(-1.47, Math.min(1.47, x)), low + (h - 0.5) / 2, 0); R.put(v, 'f_logettes', b, g);
      for (let k = 0; k < Math.floor((h - 0.55) / 0.11); k++) for (const s of [-1, 1]) if (Math.abs(x + s * 0.1) < 1.5) for (let z = 0; z < 4; z++) bl.push({ p: [x + s * 0.087, low + 0.07 + k * 0.11, F - 0.03 - z * 0.3], s: [0.06, 0.1, 0.1] });
    }
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 1.4, 0.04), kit.mat(null, '#E9C9C4', { rough: 0.9 })); floor.position.set(0, -1.05, -F + 0.02); kit.add(null, floor, g);
    live.eb = R.put(v, 'f_osteoblastes', many(kit, null, new RoundedBoxGeometry(1, 1, 1, 2, 0.2), kit.mat('f_osteoblastes', K.blast, { rough: 0.5 }), bl), g);
    // Vessels come up between them, into the empty lacunae.
    live.ves = new THREE.Group(); live.ves.position.y = -1.95; kit.add(null, live.ves, g);
    const vm = kit.mat('f_vaisseaux', '#E53935', { rough: 0.35, coat: 0.6 });
    live.curves = [];
    for (let c = 0; c < 10; c += 1) {
      const x = -1.35 + c * 0.3, top = 1.35 + 0.14 * rnd(c);
      const t = tube(kit, 'f_vaisseaux', [[x - 0.03, 0, 0.3], [x - 0.03, top * 0.6, 0.36], [x, top, 0.38], [x + 0.03, top * 0.6, 0.34], [x + 0.03, 0, 0.28]], 0.026, null, { material: vm, parent: live.ves });
      R.track(v, 'f_vaisseaux', t.mesh); live.curves.push(t.curve);
    }
    live.atE = { f_hyaline: [-1.1, 1.45, F], f_serie: [0.75, 0.8, F + 0.03], f_hypertrophie: [-0.75, 0.07, F + 0.05], f_logettes: [1.2, -0.48, F], f_vaisseaux: [-0.45, -0.75, 0.4], f_osteoblastes: [0.69, -1.25, F] };
  }
  const blood = flow(kit, 50, 0.016, '#FFCDD2', { curves: [], speed: 0.3, glow: 0.6, parent: live.ves });
  blood.curves = live.curves;

  let variant = 'membraneuse', show = null;
  const showVariant = (v) => { variant = groups[v] ? v : 'membraneuse'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('membraneuse');
  const anchors = {};
  new Set([...Object.keys(live.atM), ...Object.keys(live.atE)]).forEach((id) => Object.defineProperty(anchors, id, { enumerable: true, get: () => (variant === 'membraneuse' ? live.atM : live.atE)[id] || null }));
  let grow = 1, up = 1, puff = 0;
  return {
    view: { pos: [1.1, 0.9, 6.0], target: [0, -0.05, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; if (s === 'travees') grow = 0; if (['proliferation', 'hypertrophie', 'logettes'].includes(s)) up = 0; },
    tick(dt, t) {
      if (variant === 'membraneuse') {
        // The trabeculae thicken out of nothing, then the cells take their places.
        grow = approach(grow, 1, dt * 0.9);
        live.tm.scale.setScalar(0.96 + 0.04 * grow);
        live.blast.visible = live.blastN.visible = show !== 'travees';
        live.cytes.visible = show !== 'travees' && show !== 'osteoblastes';
      } else {
        const early = ['proliferation', 'hypertrophie', 'logettes'].includes(show);
        up = approach(up, early ? 0 : 1, dt * 0.9);
        live.ves.scale.y = Math.max(0.02, ease(Math.min(1, up))); live.ves.visible = up > 0.03;
        live.eb.visible = !early && show !== 'vaisseaux';
        puff = approach(puff, show === 'hypertrophie' ? 1 : 0, dt * 2);
        live.hypN.position.z = 0.015 * puff * (1 + Math.sin(t * 3));
        if (up > 0.6) blood.tick(dt); blood.im.visible = up > 0.6;
      }
    },
    legend() { return null; },
  };
}

export const SCENES = { piece, compact, osteone, spongieux, cellules, matrice, ossification };
