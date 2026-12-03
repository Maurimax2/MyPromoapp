// The scenes of Les tissus conjonctifs (PCEM1), drawn from code to the
// polycopié's description (lib/histo/systems/conjonctif.js): loose connective
// tissue with its cells and fibres, the extracellular matrix down to the
// molecule, the varieties, reticular and adipose tissue, and cartilage.
// Schematic, and said to be so on the screen.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tube, swarm, dummyOf, word, flow, exchange, approach, ease } from './common.js';
import { rnd, C, registry } from './tissue.js';

const K = {
  sf: '#DCE7F2', collagen: '#EE8FA8', elastic: '#7E57C2', elasticYellow: '#E7C65A', fibro: '#F3B6C3',
  mast: '#8E3FA0', macro: '#F0C2B0', lympho: '#7986CB', plasmo: '#B39DDB', poly: '#F8BBD0',
  water: '#64B5F6', reticulin: '#3E2723', fat: '#FFF3C4', brown: '#C77B3C', matrix: '#C9D8EE', peri: '#F2B8A8',
};

/** A spindle-shaped cell: a stretched body tapering to two long ends. */
function spindle(kit, part, at, dir, len, w, color, nucleusColor = C.nucleus, parent) {
  const { THREE } = kit;
  const g = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new THREE.Vector2(Math.max(0.002, w * Math.pow(Math.sin(Math.PI * t), 1.6)), (t - 0.5) * len)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 14), kit.mat(part, color, { rough: 0.6 }));
  body.scale.z = 0.55;
  g.add(body);
  const n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), kit.mat(part, nucleusColor, { rough: 0.5 }));
  n.scale.set(w * 0.62, len * 0.16, w * 0.4); n.position.z = w * 0.1;
  g.add(n);
  g.position.set(...at);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
  kit.add(part, g, parent);
  return g;
}

/** A star-shaped cell: a small body with long thin processes. */
function stellate(kit, part, at, r, color, n = 5, reach = 0.5, parent, seed = 1) {
  const { THREE } = kit;
  const g = new THREE.Group();
  g.position.set(...at);
  const m = kit.mat(part, color, { rough: 0.6 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
  b.scale.set(1, 0.8, 0.8); g.add(b);
  const nu = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 12, 10), kit.mat(part, '#9C8FD0', { rough: 0.5 }));
  nu.position.z = r * 0.35; g.add(nu);
  kit.add(part, g, parent);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + seed, e = (rnd(k + seed * 9) - 0.5) * 1.2;
    const end = [Math.cos(a) * reach, Math.sin(e) * reach * 0.7, Math.sin(a) * reach * 0.6];
    tube(kit, part, [[0, 0, 0], [end[0] * 0.5 + 0.03, end[1] * 0.5, end[2] * 0.5], end], r * 0.12, null, { material: m, parent: g, seg: 14, radial: 5 });
  }
  return g;
}

/** A wavy fibre bundle along a direction, through a point. */
function fibre(kit, part, at, dir, len, r, color, o = {}) {
  const { THREE } = kit;
  const d = new THREE.Vector3(...dir).normalize();
  const side = new THREE.Vector3(0, 1, 0).cross(d);
  if (side.lengthSq() < 0.01) side.set(1, 0, 0);
  side.normalize();
  const up = new THREE.Vector3().crossVectors(d, side);
  const pts = [];
  const n = o.n ?? 9, amp = o.amp ?? 0.08, ph = o.ph ?? 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n - 0.5;
    const p = new THREE.Vector3(...at).addScaledVector(d, t * len).addScaledVector(side, amp * Math.sin(i * 1.3 + ph)).addScaledVector(up, amp * 0.6 * Math.cos(i * 0.9 + ph));
    pts.push(p.toArray());
  }
  return tube(kit, part, pts, r, color, { rough: o.rough ?? 0.5, coat: 0.3, parent: o.parent, seg: n * 10, radial: o.radial ?? 10, opacity: o.opacity });
}

// ============================================ LE TISSU CONJONCTIF LÂCHE (×400)

export function lache(kit) {
  const { THREE } = kit;
  const W = 4.0, H = 2.2, D = 2.0;
  const gel = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 3, 0.08), kit.mat('l_sf', K.sf, { opacity: 0.16, rough: 0.3, coat: 0 }));
  kit.add('l_sf', gel);
  // Collagen bundles, wavy, a few; elastic fibres, thin and branching.
  const coll = [];
  [[[0, 0.55, -0.4], [1, 0.1, 0.2]], [[0.2, -0.6, 0.2], [1, -0.15, -0.3]], [[-0.4, 0.0, 0.6], [0.6, 0.6, 0.1]], [[0.6, 0.2, -0.7], [0.2, 1, 0.3]]].forEach(([at, dir], i) => {
    coll.push(fibre(kit, 'l_collagene', at, dir, i < 2 ? 3.8 : 2.0, 0.05, K.collagen, { ph: i }));
  });
  const em = kit.mat('l_elastique', K.elastic, { rough: 0.4 });
  for (let k = 0; k < 4; k++) {
    const y = -0.8 + k * 0.55, z = -0.6 + 0.4 * k;
    const main = fibre(kit, 'l_elastique', [0, y, z], [1, 0.2 * Math.sin(k), 0.3], 3.6, 0.013, null, { amp: 0.14, ph: k * 2 });
    main.mesh.material = em; kit.own('l_elastique', em);
    for (let b = 0; b < 2; b++) { const at = main.curve.getPointAt(0.3 + b * 0.35); tube(kit, 'l_elastique', [at.toArray(), [at.x + 0.2, at.y + 0.35, at.z - 0.1], [at.x + 0.35, at.y + 0.6, at.z + 0.1]], 0.01, null, { material: em, seg: 16, radial: 4 }); }
  }
  // A capillary, with a pericyte on it.
  const cap = tube(kit, 'l_capillaire', [[-W / 2, -0.25, 0.75], [-0.6, -0.15, 0.7], [0.6, -0.35, 0.72], [W / 2, -0.2, 0.75]], 0.11, '#E57373', { rough: 0.35, coat: 0.5, opacity: 0.55 });
  const peri = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), kit.mat('l_pericyte', '#C5B3E6', { rough: 0.6 }));
  peri.scale.set(1.6, 0.6, 0.9); peri.position.copy(cap.curve.getPointAt(0.62)).add(new THREE.Vector3(0, 0.1, 0.06));
  kit.add('l_pericyte', peri);
  // Fixed cells.
  const fb = [spindle(kit, 'l_fibroblaste', [-0.8, 0.5, -0.2], [1, 0.1, 0.2], 0.95, 0.15, K.fibro), spindle(kit, 'l_fibroblaste', [0.9, -0.55, -0.1], [1, -0.15, -0.3], 0.85, 0.14, K.fibro)];
  spindle(kit, 'l_fibrocyte', [-0.1, -0.7, 0.4], [1, -0.1, 0.1], 0.6, 0.07, '#F7C9D2', '#3D2F7A');
  spindle(kit, 'l_fibrocyte', [1.3, 0.75, 0.3], [0.8, 0.4, 0], 0.55, 0.07, '#F7C9D2', '#3D2F7A');
  stellate(kit, 'l_mesenchyme', [-1.5, -0.55, 0.55], 0.09, '#F3DDE3', 5, 0.42);
  // Mobile cells.
  const mast = new THREE.Group(); mast.position.set(-1.1, 0.05, 0.75); kit.add('l_mastocyte', mast);
  const mb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), kit.mat('l_mastocyte', '#E1BEE7', { rough: 0.6, opacity: 0.7 })); mb.scale.set(1.15, 0.9, 0.9); mast.add(mb);
  const mn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), kit.mat('l_mastocyte', C.nucleus, { rough: 0.5 })); mast.add(mn);
  const granules = swarm(kit, 'l_mastocyte', 60, new THREE.SphereGeometry(0.022, 8, 6), K.mast, { glow: 0.2, parent: mast });
  const gpos = Array.from({ length: 60 }, (_, i) => { const y = 1 - (i + 0.5) / 30, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R0 = 0.17 * Math.cbrt(rnd(i + 1)); return new THREE.Vector3(Math.cos(a) * rr * R0 * 1.15, y * R0 * 0.9, Math.sin(a) * rr * R0 * 0.9); });
  // The macrophage: a lumpy body with pseudopods and lysosomes.
  const macro = new THREE.Group(); macro.position.set(0.55, 0.35, 0.55); kit.add('l_macrophage', macro);
  {
    const geo = new THREE.IcosahedronGeometry(0.26, 3);
    const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const k = 1 + 0.22 * Math.sin(v.x * 18) * Math.cos(v.y * 15) + 0.12 * Math.sin(v.z * 22); v.multiplyScalar(k); pos.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    macro.add(new THREE.Mesh(geo, kit.mat('l_macrophage', K.macro, { rough: 0.6 })));
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), kit.mat('l_macrophage', C.nucleus, { rough: 0.5 })); n.position.set(0.05, 0, 0.17); n.scale.set(1.2, 0.8, 0.6); macro.add(n);
    const lm = kit.mat('l_macrophage', '#8D6E63', { rough: 0.4 });
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), lm); l.position.set(-0.12 + 0.05 * Math.sin(k * 2), 0.1 * Math.cos(k * 1.7), 0.19); macro.add(l); }
  }
  const small = (part, at, r, color, nuc, nr = 0.75, eccentric = 0) => {
    const g = new THREE.Group(); g.position.set(...at); kit.add(part, g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), kit.mat(part, color, { rough: 0.6 })));
    const n = new THREE.Mesh(new THREE.SphereGeometry(r * nr, 14, 10), kit.mat(part, nuc, { rough: 0.5 }));
    n.position.set(eccentric * r, 0, r * 0.35); g.add(n);
    return g;
  };
  small('l_lymphocyte', [1.55, 0.1, 0.7], 0.08, '#C5CAE9', '#3F3D8F', 0.85);
  small('l_lymphocyte', [-1.65, 0.65, 0.4], 0.08, '#C5CAE9', '#3F3D8F', 0.85);
  const pl = small('l_plasmocyte', [1.0, 0.85, 0.6], 0.12, K.plasmo, '#3F3D8F', 0.45, 0.45); pl.scale.set(1.3, 1, 1);
  { const g = new THREE.Group(); g.position.set(-0.35, 0.8, 0.7); kit.add('l_polynucleaire', g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), kit.mat('l_polynucleaire', K.poly, { rough: 0.6 })));
    const nm = kit.mat('l_polynucleaire', C.nucleus, { rough: 0.5 });
    for (let k = 0; k < 3; k++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), nm); n.position.set(-0.04 + k * 0.04, 0.02 * Math.sin(k * 3), 0.07); g.add(n); } }

  // ---- what moves
  const blood = flow(kit, 30, 0.03, '#E53935', { curves: [cap.curve], speed: 0.4, on: true, glow: 0.2 });
  const made = swarm(kit, null, 40, new THREE.CapsuleGeometry(0.012, 0.06, 2, 6), K.collagen, { fx: true, glow: 0.6 });
  const sfMade = swarm(kit, null, 30, new THREE.SphereGeometry(0.02, 8, 6), '#81D4FA', { fx: true, glow: 0.6 });
  const enzyme = swarm(kit, null, 24, new THREE.SphereGeometry(0.022, 8, 6), '#66BB6A', { fx: true, glow: 0.8 });
  const mono = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), kit.mat('l_capillaire', '#B0BEC5', { rough: 0.5 }));
  mono.material.userData.fx = true; mono.visible = false; kit.add(null, mono);
  const debris = swarm(kit, null, 16, new THREE.SphereGeometry(0.025, 8, 6), '#795548', { fx: true, glow: 0.2 });
  const freed = exchange(kit, 40, 0.022, K.mast, { glow: 0.6 });
  const d = dummyOf(THREE);
  let show = null, life = 0;
  const hide = (im, n) => { d.scale.setScalar(0); d.updateMatrix(); for (let i = 0; i < n; i++) im.setMatrixAt(i, d.matrix); im.instanceMatrix.needsUpdate = true; };
  return {
    view: { pos: [1.2, 1.4, 4.6], target: [0, 0, 0.2] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    mech(id, s) {
      show = id ? s : null; life = 0;
      freed.sources = s === 'degranule' ? [{ curve: new THREE.CatmullRomCurve3([mast.position.clone(), mast.position.clone().add(new THREE.Vector3(0.01, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.6, dir: () => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.3) }] : [];
    },
    tick(dt, t) {
      life += dt;
      blood.tick(dt); freed.tick(dt);
      // The fibroblast throws out fibre and ground substance.
      if (show === 'synthese') {
        for (let i = 0; i < 40; i++) { const u = (t * 0.3 + i / 40) % 1; const f = fb[i % 2].position; d.position.set(f.x + Math.cos(i * 2.4) * u * 0.8, f.y + Math.sin(i * 1.7) * u * 0.5, f.z + Math.sin(i * 3.1) * u * 0.4); d.rotation.set(i, i * 2, 0); d.scale.setScalar(Math.sin(Math.PI * u)); d.updateMatrix(); made.setMatrixAt(i, d.matrix); }
        made.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 30; i++) { const u = (t * 0.25 + i / 30) % 1; const f = fb[i % 2].position; d.position.set(f.x + Math.cos(i * 1.9) * u * 0.9, f.y + Math.sin(i * 2.3) * u * 0.6, f.z + Math.cos(i * 2.9) * u * 0.5); d.scale.setScalar(Math.sin(Math.PI * u)); d.updateMatrix(); sfMade.setMatrixAt(i, d.matrix); }
        sfMade.instanceMatrix.needsUpdate = true;
      } else { hide(made, 40); hide(sfMade, 30); }
      // Collagenase out to a fibre, fragments back in.
      if (show === 'collagenase' || show === 'endocytose') {
        const f = fb[0].position, target = coll[0].curve.getPointAt(0.35);
        for (let i = 0; i < 24; i++) {
          const u = (t * 0.4 + i / 24) % 1;
          const from = show === 'collagenase' ? f : target, to = show === 'collagenase' ? target : f;
          d.position.lerpVectors(from, to, u).add(new THREE.Vector3(0.05 * Math.sin(i), 0.05 * Math.cos(i * 2), 0));
          d.scale.setScalar(show === 'endocytose' ? 1.4 : 1); d.updateMatrix(); enzyme.setMatrixAt(i, d.matrix);
        }
        enzyme.material.color.set(show === 'collagenase' ? '#66BB6A' : K.collagen);
        enzyme.instanceMatrix.needsUpdate = true;
      } else hide(enzyme, 24);
      // A monocyte in the blood, out through the wall, becoming the macrophage.
      if (show === 'monocyte') { mono.visible = true; mono.position.copy(cap.curve.getPointAt((t * 0.15) % 1)); mono.scale.setScalar(1); }
      else if (show === 'migre') { mono.visible = true; const k = Math.min(1, life / 3); mono.position.lerpVectors(cap.curve.getPointAt(0.55), macro.position, ease(k)); mono.scale.setScalar(1 + 1.4 * k); macro.visible = k > 0.95; }
      else { mono.visible = false; macro.visible = true; }
      // Phagocytosis: debris drawn in.
      if (show === 'phago') {
        for (let i = 0; i < 16; i++) { const u = (t * 0.35 + i / 16) % 1; const a = i * 2.4; d.position.set(macro.position.x + Math.cos(a) * 0.7 * (1 - u), macro.position.y + Math.sin(a) * 0.5 * (1 - u), macro.position.z + 0.2 * Math.sin(i) * (1 - u)); d.scale.setScalar(1 - u * 0.6); d.updateMatrix(); debris.setMatrixAt(i, d.matrix); }
        debris.instanceMatrix.needsUpdate = true;
        macro.scale.setScalar(1 + 0.05 * Math.sin(t * 4));
      } else { hide(debris, 16); macro.scale.setScalar(1); }
      // The mast cell's granules: packed, or leaving.
      const gone = show === 'degranule' ? Math.min(1, life / 2) : 0;
      for (let i = 0; i < 60; i++) {
        d.position.copy(gpos[i]).multiplyScalar(1 + gone * 2.5 * rnd(i + 5));
        d.scale.setScalar((show === 'stock' ? 1 + 0.25 * Math.sin(t * 5 + i) : 1) * (1 - gone * rnd(i + 9)));
        d.updateMatrix(); granules.setMatrixAt(i, d.matrix);
      }
      granules.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) {
      if (s === 'synthese') return [[K.collagen, 'Fibres'], ['#81D4FA', 'Substance fondamentale']];
      if (s === 'collagenase') return [['#66BB6A', 'Collagénase']];
      if (s === 'endocytose') return [[K.collagen, 'Fragments de collagène']];
      if (s === 'degranule') return [[K.mast, 'Médiateurs, histamine']];
      if (s === 'monocyte' || s === 'migre') return [['#B0BEC5', 'Monocyte']];
      return null;
    },
  };
}

// ============================================ LA MATRICE EXTRACELLULAIRE (×50 000)

export function mec(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const d = dummyOf(THREE);
  const live = {};

  // ---- collagen, from the fibre to the triple helix, laid out in a row
  {
    const v = 'collagene', g = G(v);
    const striped = (part, at, r, len, n, color, dark) => {
      const grp = new THREE.Group(); grp.position.set(...at); R.put(v, part, grp, g);
      const m = kit.mat(part, color, { rough: 0.5, coat: 0.3 }), md = kit.mat(part, dark, { rough: 0.5 });
      for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len / n * 0.62, 20), i % 2 ? md : m); c.position.y = -len / 2 + (i + 0.5) * (len / n); grp.add(c); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.995, r * 0.995, len / n * 0.4, 20), md); c2.position.y = c.position.y + len / n * 0.5; grp.add(c2); }
      return grp;
    };
    striped('m_fibre', [-2.0, 0, 0], 0.5, 2.6, 6, K.collagen, '#D7708B');
    const fib = new THREE.Group(); fib.position.set(-0.55, 0, 0); R.put(v, 'm_fibrille', fib, g);
    for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI * 2; const s = striped('m_fibrille', [k ? 0.22 * Math.cos(a) : 0, 0, k ? 0.22 * Math.sin(a) : 0], 0.1, 2.4, 10, '#F4A9BC', '#D7708B'); fib.add(s); }
    // Tropocollagen: rods side by side, each row shifted by a quarter, gaps between ends.
    const rods = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.035, 0.7, 4, 8), kit.mat('m_tropo', '#F48FB1', { rough: 0.4, coat: 0.4 }), 24);
    let k = 0;
    for (let row = 0; row < 6; row++) for (let j = 0; j < 4; j++) { d.position.set(0.75 + (row % 3) * 0.09, -1.2 + j * 0.88 + row * 0.22 - 0.5, (Math.floor(row / 3) - 0.5) * 0.09); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); rods.setMatrixAt(k++, d.matrix); }
    R.put(v, 'm_tropo', rods, g);
    // The triple helix: three alpha chains.
    const helix = new THREE.Group(); helix.position.set(2.0, 0, 0); R.put(v, 'm_alpha', helix, g);
    const cols = ['#EC407A', '#AB47BC', '#5C6BC0'];
    for (let c = 0; c < 3; c++) {
      const pts = [];
      for (let i = 0; i <= 80; i++) { const y = -1.2 + i * 0.03, a = y * 7 + (c * Math.PI * 2) / 3; pts.push([0.12 * Math.cos(a), y, 0.12 * Math.sin(a)]); }
      const t = tube(kit, 'm_alpha', pts, 0.035, cols[c], { rough: 0.4, parent: helix, seg: 240, radial: 8 });
      void t;
    }
    live.bridges = swarm(kit, 'm_alpha', 14, new THREE.SphereGeometry(0.025, 8, 6), '#FFD54F', { glow: 0.8, parent: helix });
    for (let i = 0; i < 14; i++) { d.position.set(0, -1.1 + i * 0.17, 0); d.scale.setScalar(0); d.updateMatrix(); live.bridges.setMatrixAt(i, d.matrix); }
    // Leaders between the steps of the zoom.
    const lm = kit.mat(null, '#90A4AE', { rough: 0.6, opacity: 0.6 });
    [[-1.5, -0.8], [-0.3, 0.6], [1.0, 1.7]].forEach(([a, b]) => tube(kit, null, [[a, 1.35, 0], [(a + b) / 2, 1.55, 0], [b, 1.35, 0]], 0.008, null, { material: lm, parent: g, seg: 20, radial: 4 }));
    word(kit, 'Fibre', [-2.0, -1.65, 0.4], 0.12, '#6D4C41');
    word(kit, 'Fibrilles', [-0.55, -1.65, 0.4], 0.12, '#6D4C41');
    word(kit, 'Tropocollagène', [0.85, -1.65, 0.4], 0.12, '#6D4C41');
    word(kit, '3 chaînes α', [2.0, -1.65, 0.4], 0.12, '#6D4C41');
  }
  // ---- an elastic fibre: an elastin core wrapped in microfibrils
  {
    const v = 'elastique', g = G(v);
    const fiberG = new THREE.Group(); g.add(fiberG); live.elastic = fiberG;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 4.2, 32, 24), kit.mat('m_elastine', K.elasticYellow, { rough: 0.7 }));
    core.rotation.z = Math.PI / 2;
    { const pos = core.geometry.attributes.position, p = new THREE.Vector3(); for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); const k = 1 + 0.08 * Math.sin(p.y * 6 + p.x * 9) + 0.05 * Math.cos(p.z * 11); pos.setXYZ(i, p.x * k, p.y, p.z * k); } core.geometry.computeVertexNormals(); }
    R.put(v, 'm_elastine', core, fiberG);
    const mm = kit.mat('m_microfibrilles', '#26A69A', { rough: 0.4 });
    for (let s = 0; s < 14; s++) {
      const pts = [];
      for (let i = 0; i <= 60; i++) { const x = -2.1 + i * 0.07, a = (s / 14) * Math.PI * 2 + x * 0.6; pts.push([x, 0.48 * Math.cos(a), 0.48 * Math.sin(a)]); }
      R.track(v, 'm_microfibrilles', tube(kit, 'm_microfibrilles', pts, 0.02, null, { material: mm, parent: fiberG, seg: 120, radial: 5 }).mesh);
    }
  }
  // ---- a proteoglycan aggregate on hyaluronic acid
  {
    const v = 'pg', g = G(v);
    const ha = tube(kit, 'm_hyaluronique', [[-2.2, 0, 0], [-1, 0.1, 0.05], [0, -0.05, 0], [1, 0.08, -0.05], [2.2, 0, 0]], 0.04, '#4DB6AC', { rough: 0.4, parent: g, seg: 120, radial: 8 });
    R.track(v, 'm_hyaluronique', ha.mesh);
    const coreMat = kit.mat('m_proteoglycan', '#7E57C2', { rough: 0.4 });
    const gag = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), kit.mat('m_gag', '#F06292', { rough: 0.5 }), 11 * 2 * 16);
    let k = 0;
    live.gagBase = [];
    for (let i = 0; i < 11; i++) {
      const at = ha.curve.getPointAt(0.06 + i * 0.088);
      for (const s of [1, -1]) {
        const tip = at.clone().add(new THREE.Vector3(0.05 * Math.sin(i), s * 0.95, 0.15 * Math.cos(i)));
        R.track(v, 'm_proteoglycan', tube(kit, 'm_proteoglycan', [at.toArray(), at.clone().lerp(tip, 0.5).add(new THREE.Vector3(0.04, 0, 0)).toArray(), tip.toArray()], 0.018, null, { material: coreMat, parent: g, seg: 16, radial: 5 }).mesh);
        for (let b = 0; b < 16; b++) {
          const u = 0.12 + (b / 16) * 0.86;
          const p = at.clone().lerp(tip, u);
          const a = b * 2.4;
          d.position.copy(p); d.rotation.set(0, 0, 0);
          d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0.15 * s, Math.sin(a)).normalize());
          d.scale.set(1, 0.22, 1); d.position.add(new THREE.Vector3(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11));
          d.updateMatrix(); gag.setMatrixAt(k++, d.matrix);
          live.gagBase.push(p);
        }
      }
    }
    R.put(v, 'm_gag', gag, g);
    live.water = swarm(kit, null, 160, new THREE.SphereGeometry(0.03, 8, 6), K.water, { fx: true, glow: 0.4, opacity: 0.8, parent: g });
  }
  // ---- fibronectin: from collagen and proteoglycan to the cell membrane and its actin
  {
    const v = 'fn', g = G(v);
    const mem = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.6), kit.mat('m_membrane', '#FFCC80', { rough: 0.5, coat: 0.3 }));
    mem.position.set(0, -1.0, 0); R.put(v, 'm_membrane', mem, g);
    const am = kit.mat('m_actine', '#E53935', { rough: 0.4 });
    for (let a = 0; a < 5; a++) R.track(v, 'm_actine', tube(kit, 'm_actine', [[-1.8 + a * 0.9, -1.12, 0.1], [-1.4 + a * 0.9, -1.45, 0.2], [-1.0 + a * 0.9, -1.75, 0.0]], 0.02, null, { material: am, parent: g, seg: 20, radial: 5 }).mesh);
    const coll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.2, 24), kit.mat('m_fibrecoll', K.collagen, { rough: 0.5 }));
    coll.rotation.z = Math.PI / 2; coll.position.set(0, 1.0, -0.2); R.put(v, 'm_fibrecoll', coll, g);
    const fnm = kit.mat('m_fibronectine', '#43A047', { rough: 0.4 });
    for (let i = 0; i < 4; i++) {
      const x = -1.5 + i * 1.0;
      const integrin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 10), kit.mat('m_membrane', '#8D6E63', { rough: 0.4 }));
      integrin.position.set(x, -1.0, 0.2); R.put(v, 'm_membrane', integrin, g);
      // A dimer: two arms meeting at the integrin, one up to the collagen.
      R.track(v, 'm_fibronectine', tube(kit, 'm_fibronectine', [[x, -0.84, 0.2], [x + 0.12, -0.2, 0.1], [x + 0.05, 0.8, -0.1]], 0.025, null, { material: fnm, parent: g, seg: 30, radial: 5 }).mesh);
      R.track(v, 'm_fibronectine', tube(kit, 'm_fibronectine', [[x, -0.84, 0.2], [x - 0.15, -0.3, 0.3], [x - 0.3, 0.3, 0.45]], 0.022, null, { material: fnm, parent: g, seg: 30, radial: 5 }).mesh);
    }
    word(kit, 'Cellule', [1.6, -1.6, 0.6], 0.12, '#6D4C41');
  }

  let variant = 'collagene', show = null, etire = 0, etNow = 0, wet = 0;
  const showVariant = (v) => { variant = groups[v] ? v : 'collagene'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('collagene');
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [0.6, 0.8, 5.6], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); if (name === 'etire') etire = v; },
    mech(id, s) { show = id ? s : null; if (s === 'etire') etire = 1; else if (s === 'repos') etire = 0; },
    tick(dt, t) {
      // The hydroxyproline bridges between the chains.
      for (let i = 0; i < 14; i++) { d.position.set(0, -1.1 + i * 0.17, 0); d.scale.setScalar(show === 'ponts' ? 1 + 0.4 * Math.sin(t * 5 + i) : 0); d.updateMatrix(); live.bridges.setMatrixAt(i, d.matrix); }
      live.bridges.instanceMatrix.needsUpdate = true;
      // The elastic fibre stretched, and let go.
      etNow = approach(etNow, etire, dt * 2.5);
      const e = ease(etNow);
      live.elastic.scale.set(1 + 0.55 * e, 1 - 0.3 * e, 1 - 0.3 * e);
      // Water held in the GAG's meshes.
      wet = approach(wet, show === 'eau' ? 1 : 0, dt * 1.5);
      for (let i = 0; i < 160; i++) {
        const base = live.gagBase[(i * 7) % live.gagBase.length];
        const a = i * 2.39996;
        d.position.set(base.x + Math.cos(a) * 0.18 + 0.03 * Math.sin(t * 2 + i), base.y + 0.03 * Math.cos(t * 3 + i), base.z + Math.sin(a) * 0.18);
        d.scale.setScalar(wet); d.updateMatrix(); live.water.setMatrixAt(i, d.matrix);
      }
      live.water.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) {
      if (s === 'ponts') return [['#FFD54F', 'Ponts (hydroxyproline)']];
      if (s === 'eau') return [[K.water, 'Eau retenue']];
      return null;
    },
  };
}

// ============================================ LES VARIÉTÉS (×100)

export function varietes(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const W = 3.6, H = 1.6, D = 1.6;
  const groups = {};
  const G = (v, gel = K.sf, op = 0.14) => {
    const g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const box = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 2, 0.05), kit.mat(v === 'mesenchyme' || v === 'muqueux' ? 'v_sf' : null, gel, { opacity: op, rough: 0.3, coat: 0 }));
    if (v === 'mesenchyme' || v === 'muqueux') R.put(v, 'v_sf', box, g); else kit.add(null, box, g);
    return g;
  };
  const inBox = (i, k = 1) => [(rnd(i) - 0.5) * (W - 0.4) * k, (rnd(i + 31) - 0.5) * (H - 0.3), (rnd(i + 57) - 0.5) * (D - 0.3)];
  // Mesenchymal: few star cells joined by their processes, in a ground substance.
  { const g = G('mesenchyme', '#E3ECF7', 0.22); for (let i = 0; i < 9; i++) R.track('mesenchyme', 'v_cellules', stellate(kit, 'v_cellules', inBox(i + 3), 0.07, '#F3DDE3', 5, 0.5, g, i), g); }
  // Mucous: very hydrated, many fibroblasts, a few collagen bundles.
  { const g = G('muqueux', '#BBDEFB', 0.3);
    for (let i = 0; i < 14; i++) R.track('muqueux', 'v_cellules', stellate(kit, 'v_cellules', inBox(i + 40), 0.06, K.fibro, 3, 0.35, g, i), g);
    for (let i = 0; i < 3; i++) R.track('muqueux', 'v_faisceaux', fibre(kit, 'v_faisceaux', inBox(i + 90, 0.3), [1, 0.3 * (i - 1), 0.2], 2.8, 0.04, K.collagen, { parent: g, ph: i }).mesh); }
  // Dense irregular: thick bundles every which way, a felt.
  { const g = G('irregulier');
    for (let i = 0; i < 26; i++) { const a = rnd(i + 11) * Math.PI, b = (rnd(i + 12) - 0.5) * 1.6; R.track('irregulier', 'v_faisceaux', fibre(kit, 'v_faisceaux', inBox(i + 120, 0.6), [Math.cos(a), Math.sin(b), Math.sin(a)], 2.2, 0.07, K.collagen, { parent: g, ph: i, amp: 0.1 }).mesh); }
    for (let i = 0; i < 6; i++) R.track('irregulier', 'v_cellules', spindle(kit, 'v_cellules', inBox(i + 200, 0.7), [1, rnd(i), 0.3], 0.45, 0.05, '#F7C9D2', '#3D2F7A', g)); }
  // Tendon: parallel bundles, rows of flattened cells between.
  { const g = G('fasciculaire');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) R.track('fasciculaire', 'v_faisceaux', fibre(kit, 'v_faisceaux', [0, -0.6 + i * 0.3, -0.6 + j * 0.3], [1, 0, 0], W - 0.3, 0.12, K.collagen, { parent: g, amp: 0.02, ph: i + j }).mesh);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) R.track('fasciculaire', 'v_cellules', spindle(kit, 'v_cellules', [-1.2 + k * 0.8, -0.45 + i * 0.3, 0.78], [1, 0, 0], 0.5, 0.05, '#F7C9D2', '#3D2F7A', g)); }
  // Cornea: planes of parallel fibres, each at a right angle to the next.
  { const g = G('lamellaire');
    for (let L = 0; L < 6; L++) {
      const y = -0.6 + L * 0.24, along = L % 2 === 0;
      for (let j = 0; j < 11; j++) {
        const off = -1.5 + j * 0.3;
        const at = along ? [0, y, off * (D / W)] : [off, y, 0];
        R.track('lamellaire', 'v_faisceaux', fibre(kit, 'v_faisceaux', at, along ? [1, 0, 0] : [0, 0, 1], along ? W - 0.3 : D - 0.3, 0.05, L % 2 ? '#F4A9BC' : K.collagen, { parent: g, amp: 0.005 }).mesh);
      }
      if (L < 5) for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 8), kit.mat('v_cellules', '#F7C9D2', { rough: 0.6 })); c.scale.set(2.5, 0.25, 1.4); c.position.set(-1.1 + k * 1.1, y + 0.12, 0.2 * k - 0.2); R.put('lamellaire', 'v_cellules', c, g); }
    } }
  // Elastic tissue: yellow fibres everywhere, and fenestrated laminae.
  { const g = G('elastique', '#FFF8E1', 0.2);
    for (let i = 0; i < 22; i++) { const a = rnd(i + 301) * Math.PI; R.track('elastique', 'v_elastiques', fibre(kit, 'v_elastiques', inBox(i + 330, 0.6), [Math.cos(a), 0.2 * (rnd(i) - 0.5), Math.sin(a)], 2.0, 0.025, K.elasticYellow, { parent: g, ph: i, amp: 0.12 }).mesh); }
    for (let L = 0; L < 2; L++) {
      const shape = new THREE.Shape(); shape.moveTo(-W / 2 + 0.2, -D / 2 + 0.2); shape.lineTo(W / 2 - 0.2, -D / 2 + 0.2); shape.lineTo(W / 2 - 0.2, D / 2 - 0.2); shape.lineTo(-W / 2 + 0.2, D / 2 - 0.2);
      for (let h = 0; h < 10; h++) { const hole = new THREE.Path(); hole.absarc(-1.3 + (h % 5) * 0.65, -0.35 + Math.floor(h / 5) * 0.7, 0.1 + 0.04 * rnd(h + L), 0, Math.PI * 2, false); shape.holes.push(hole); }
      const lam = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false }), kit.mat('v_lames', '#E0B84C', { rough: 0.5, side: THREE.DoubleSide }));
      lam.rotation.x = -Math.PI / 2; lam.position.y = -0.35 + L * 0.6; R.put('elastique', 'v_lames', lam, g);
    }
    for (let i = 0; i < 4; i++) R.track('elastique', 'v_cellules', spindle(kit, 'v_cellules', inBox(i + 380, 0.6), [1, 0, 0.4], 0.4, 0.05, '#F7C9D2', '#3D2F7A', g)); }

  let variant = 'mesenchyme';
  const showVariant = (v) => { variant = groups[v] ? v : 'mesenchyme'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('mesenchyme');
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [2.2, 1.6, 4.4], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech() {},
    tick() {},
    legend() { return null; },
  };
}

// ============================================ RÉTICULÉ ET ADIPEUX (×400)

export function specialises(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const d = dummyOf(THREE);
  const live = {};

  // ---- reticular tissue: a net of reticulin, star cells on it, free cells in the meshes
  {
    const v = 'reticule', g = G(v);
    const nodes = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) nodes.push(new THREE.Vector3(-1.6 + i * 0.8 + 0.15 * (rnd(i * 9 + j * 3 + k) - 0.5), -0.8 + j * 0.8 + 0.15 * (rnd(i + j * 5 + k * 7) - 0.5), -0.8 + k * 0.8 + 0.15 * (rnd(i * 3 + j + k * 11) - 0.5)));
    const rm = kit.mat('s_reticuline', K.reticulin, { rough: 0.5 });
    const idx = (i, j, k) => i * 9 + j * 3 + k;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
      const a = nodes[idx(i, j, k)];
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(([di, dj, dk]) => {
        if (i + di > 4 || j + dj > 2 || k + dk > 2) return;
        const b = nodes[idx(i + di, j + dj, k + dk)];
        const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0.04 * Math.sin(i + j), 0.04 * Math.cos(k + i), 0.03));
        R.track(v, 's_reticuline', tube(kit, 's_reticuline', [a.toArray(), mid.toArray(), b.toArray()], 0.012, null, { material: rm, parent: g, seg: 10, radial: 4 }).mesh);
      });
    }
    [3, 13, 22, 31, 40].forEach((n, i) => R.track(v, 's_reticulee', stellate(kit, 's_reticulee', nodes[n].toArray(), 0.08, '#F3DDE3', 4, 0.42, g, i)));
    const free = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 8), kit.mat('s_libres', '#7986CB', { rough: 0.5 }), 40);
    for (let i = 0; i < 40; i++) { d.position.set(-1.6 + rnd(i + 3) * 3.2, -0.8 + rnd(i + 8) * 1.6, -0.8 + rnd(i + 13) * 1.6); d.scale.setScalar(1); d.updateMatrix(); free.setMatrixAt(i, d.matrix); }
    R.put(v, 's_libres', free, g);
  }
  // ---- white fat: big cells, one droplet each, the nucleus pressed to the edge
  const cellsAt = (n, r, seed) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      for (let tries = 0; tries < 60; tries++) {
        const p = new THREE.Vector3(-1.7 + rnd(i * 13 + tries + seed) * 3.4, -0.75 + rnd(i * 7 + tries * 3 + seed) * 1.5, -0.6 + rnd(i * 5 + tries * 11 + seed) * 1.2);
        if (out.every((q) => q.distanceTo(p) > r * 1.9)) { out.push(p); break; }
      }
    }
    return out;
  };
  {
    const v = 'blanche', g = G(v);
    const at = cellsAt(22, 0.42, 1);
    const rim = kit.mat('s_uni', '#F8C9D4', { rough: 0.6, opacity: 0.35 });
    const lip = kit.mat('s_vacuole', K.fat, { rough: 0.25, coat: 0.6 });
    const nm = kit.mat('s_uni', C.nucleus, { rough: 0.5 });
    live.drops = [];
    at.forEach((p, i) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), rim); c.position.copy(p); R.put(v, 's_uni', c, g);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.37, 22, 16), lip); l.position.copy(p); R.put(v, 's_vacuole', l, g); live.drops.push(l);
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), nm); n.scale.set(1.3, 0.45, 1.3); const a = i * 2.1; n.position.copy(p).add(new THREE.Vector3(Math.cos(a) * 0.38, 0.1, Math.sin(a) * 0.38 + 0.1)); R.put(v, 's_uni', n, g);
    });
    const cm = kit.mat('s_capillaire', '#E53935', { rough: 0.4 });
    live.capW = [0, 1].map((k) => { const t = tube(kit, 's_capillaire', [[-2, -0.3 + k * 0.6, 0.65], [-0.6, -0.1 + k * 0.5, 0.6], [0.7, -0.4 + k * 0.7, 0.62], [2, -0.2 + k * 0.6, 0.65]], 0.04, null, { material: cm, parent: g }); R.track(v, 's_capillaire', t.mesh); return t.curve; });
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 1.4), kit.mat('s_travee', K.collagen, { rough: 0.6 }));
    tr.position.set(2.0, 0, 0); R.put(v, 's_travee', tr, g);
  }
  // ---- brown fat: smaller cells, many droplets, mitochondria, a central nucleus
  {
    const v = 'brune', g = G(v);
    const at = cellsAt(26, 0.3, 77);
    const body = kit.mat('s_multi', '#E2A36B', { rough: 0.6, opacity: 0.55 });
    const nm = kit.mat('s_multi', C.nucleus, { rough: 0.5 });
    const dropG = new THREE.SphereGeometry(0.06, 10, 8);
    const drops = new THREE.InstancedMesh(dropG, kit.mat('s_multi', K.fat, { rough: 0.3 }), at.length * 8);
    const mito = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.018, 0.05, 2, 6), kit.mat('s_mito', '#A0522D', { rough: 0.4 }), at.length * 12);
    let a1 = 0, a2 = 0;
    at.forEach((p, i) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), body); c.position.copy(p); R.put(v, 's_multi', c, g);
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), nm); n.position.copy(p).add(new THREE.Vector3(0, 0, 0.12)); R.put(v, 's_multi', n, g);
      for (let k = 0; k < 8; k++) { const q = new THREE.Vector3(Math.cos(k * 2.4) * 0.17, Math.sin(k * 1.3) * 0.15, Math.sin(k * 2.4) * 0.17); d.position.copy(p).add(q); d.scale.setScalar(0.7 + 0.5 * rnd(i + k)); d.rotation.set(0, 0, 0); d.updateMatrix(); drops.setMatrixAt(a1++, d.matrix); }
      for (let k = 0; k < 12; k++) { const q = new THREE.Vector3(Math.cos(k * 1.9 + 1) * 0.22, Math.sin(k * 2.7) * 0.2, Math.sin(k * 1.9 + 1) * 0.22); d.position.copy(p).add(q); d.rotation.set(k, k * 2, 0); d.scale.setScalar(1); d.updateMatrix(); mito.setMatrixAt(a2++, d.matrix); }
    });
    R.put(v, 's_multi', drops, g); R.put(v, 's_mito', mito, g);
    live.mito = mito;
    const cm = kit.mat('s_capillaire', '#E53935', { rough: 0.4 });
    live.capB = [0, 1].map((k) => { const t = tube(kit, 's_capillaire', [[-2, -0.4 + k * 0.7, 0.55], [0, -0.2 + k * 0.7, 0.5], [2, -0.45 + k * 0.7, 0.55]], 0.035, null, { material: cm, parent: g }); R.track(v, 's_capillaire', t.mesh); return t.curve; });
  }
  let variant = 'reticule', show = null, store = 1, stNow = 1;
  const blood = flow(kit, 40, 0.02, '#FF8A80', { curves: [], speed: 0.35, on: true, glow: 0.4 });
  const fa = exchange(kit, 40, 0.025, '#FFD54F', { glow: 0.8 });
  const heat = swarm(kit, null, 50, new THREE.SphereGeometry(0.03, 8, 6), '#FF7043', { fx: true, glow: 1.0 });
  const showVariant = (v) => {
    variant = groups[v] ? v : 'reticule';
    Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; });
    blood.curves = variant === 'blanche' ? live.capW : variant === 'brune' ? live.capB : [];
  };
  showVariant('reticule');
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [1.6, 1.4, 4.6], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) {
      show = id ? s : null;
      store = s === 'mobilise' ? 0.55 : 1;
      fa.sources = s === 'stocke' ? live.capW.map((curve) => ({ curve, a: 0.1, b: 0.9, out: 1, reach: 0.35, dir: () => new THREE.Vector3(0, 0.3, -1) }))
        : s === 'mobilise' ? live.capW.map((curve) => ({ curve, a: 0.1, b: 0.9, out: -1, reach: 0.35, dir: () => new THREE.Vector3(0, 0.3, -1) })) : [];
    },
    tick(dt, t) {
      blood.tick(dt); fa.tick(dt);
      stNow = approach(stNow, store, dt * 0.8);
      live.drops.forEach((l) => l.scale.setScalar(stNow));
      for (let i = 0; i < 50; i++) {
        const u = (t * 0.3 + i / 50) % 1;
        d.position.set(-1.7 + rnd(i) * 3.4, -0.6 + u * 1.8, -0.4 + rnd(i + 5) * 0.8 + 0.4);
        d.scale.setScalar(show === 'chaleur' && variant === 'brune' ? Math.sin(Math.PI * u) : 0);
        d.updateMatrix(); heat.setMatrixAt(i, d.matrix);
      }
      heat.instanceMatrix.needsUpdate = true;
      live.mito.material.emissive.setRGB(show === 'chaleur' ? 0.35 + 0.2 * Math.sin(t * 4) : 0, show === 'chaleur' ? 0.08 : 0, 0);
    },
    legend(id, s) {
      if (s === 'stocke') return [['#FFD54F', 'Acides gras, vers l’adipocyte']];
      if (s === 'mobilise') return [['#FFD54F', 'Lipides mobilisés']];
      if (s === 'chaleur') return [['#FF7043', 'Chaleur']];
      return null;
    },
  };
}

// ============================================ LE CARTILAGE (×400)

export function cartilage(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const W = 3.6, H = 1.8, D = 1.4, TOP = H / 2;
  const groups = {};
  const d = dummyOf(THREE);
  const live = { caps: {} };
  const build = (v, matColor, op) => {
    const g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const m = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 2, 0.05), kit.mat('c_matrice', matColor, { opacity: op, rough: 0.3, coat: 0.4 }));
    R.put(v, 'c_matrice', m, g);
    // Chondrocytes in their lacunae; in fibrocartilage, in rows.
    const list = [];
    if (v === 'fibreux') { for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) list.push(new THREE.Vector3(-1.5 + k * 0.37, -0.6 + r * 0.4, 0.2 * Math.sin(r + k))); }
    else for (let i = 0; i < 22; i++) list.push(new THREE.Vector3(-1.5 + rnd(i + 3) * 3.0, -0.65 + rnd(i + 7) * 1.1, -0.45 + rnd(i + 11) * 0.9));
    const lac = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 14, 10), kit.mat('c_chondroplaste', '#E8EDF7', { rough: 0.3, opacity: 0.5 }), list.length);
    const cell = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 14, 10), kit.mat('c_chondrocyte', '#F3B6C4', { rough: 0.6 }), list.length);
    const nuc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), kit.mat('c_chondrocyte', C.nucleus, { rough: 0.5 }), list.length);
    list.forEach((p, i) => { d.position.copy(p); d.scale.setScalar(1); d.updateMatrix(); lac.setMatrixAt(i, d.matrix); cell.setMatrixAt(i, d.matrix); d.position.z += 0.07; d.updateMatrix(); nuc.setMatrixAt(i, d.matrix); });
    R.put(v, 'c_chondroplaste', lac, g); R.put(v, 'c_chondrocyte', cell, g); R.put(v, 'c_chondrocyte', nuc, g);
    if (v === 'elastique') for (let i = 0; i < 26; i++) { const a = rnd(i + 61) * Math.PI; R.track(v, 'c_fibres', fibre(kit, 'c_fibres', [(rnd(i) - 0.5) * 2.8, (rnd(i + 2) - 0.5) * 1.2, (rnd(i + 4) - 0.5) * 1.0], [Math.cos(a), 0.3 * (rnd(i + 6) - 0.5), Math.sin(a)], 1.6, 0.018, '#5D4037', { parent: g, ph: i, amp: 0.08 }).mesh); }
    if (v === 'fibreux') for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) R.track(v, 'c_fibres', fibre(kit, 'c_fibres', [0, -0.8 + r * 0.4, -0.4 + k * 0.4], [1, 0, 0], W - 0.3, 0.08, K.collagen, { parent: g, amp: 0.03, ph: r + k }).mesh);
    if (v !== 'fibreux') {
      const peri = new THREE.Mesh(new RoundedBoxGeometry(W, 0.32, D, 2, 0.05), kit.mat('c_perichondre', K.peri, { rough: 0.7 }));
      peri.position.y = TOP + 0.16; R.put(v, 'c_perichondre', peri, g);
      for (let k = 0; k < 5; k++) { const s = spindle(kit, 'c_perichondre', [-1.4 + k * 0.7, TOP + 0.16, D / 2 + 0.01], [1, 0, 0], 0.5, 0.05, '#F7C9D2', '#3D2F7A', g); R.track(v, 'c_perichondre', s); }
      live.caps[v] = [0, 1].map((k) => { const t = tube(kit, 'c_capillaire', [[-W / 2, TOP + 0.08 + k * 0.12, -0.3 + k * 0.5], [0, TOP + 0.1 + k * 0.1, -0.2 + k * 0.5], [W / 2, TOP + 0.07 + k * 0.12, -0.3 + k * 0.5]], 0.045, '#E53935', { rough: 0.4, parent: g }); R.track(v, 'c_capillaire', t.mesh); return t.curve; });
    }
    return { g, list, cell, nuc };
  };
  const hy = build('hyalin', K.matrix, 0.5);
  build('elastique', '#F1E3B0', 0.55);
  build('fibreux', '#F6D7DE', 0.45);
  // Isogenic groups in hyaline cartilage: a file (axial) and a crown (coronary).
  const iso = new THREE.Group(); hy.g.add(iso);
  const isoCells = [];
  const icA = kit.mat('c_isogenique', '#F06292', { rough: 0.5 }), icC = kit.mat('c_isogenique', '#F06292', { rough: 0.5 });
  [[0.95, -0.55, 0.3], [0.95, -0.3, 0.3], [0.95, -0.05, 0.3], [0.95, 0.2, 0.3]].forEach((p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), icA); m.position.set(...p); R.put('hyalin', 'c_isogenique', m, iso); isoCells.push({ m, axial: true, at: new THREE.Vector3(...p) }); });
  [[-0.95, -0.2], [-0.75, -0.2], [-0.95, 0.0], [-0.75, 0.0]].forEach(([x, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), icC); m.position.set(x, y, 0.3); R.put('hyalin', 'c_isogenique', m, iso); isoCells.push({ m, axial: false, at: new THREE.Vector3(x, y, 0.3) }); });
  // New chondroblasts laid down under the perichondrium.
  const newLayer = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 12, 8), kit.mat('c_perichondre', '#F8BBD0', { rough: 0.5 }), 12);
  newLayer.material.userData.fx = true;
  hy.g.add(newLayer);
  // A chondrocyte dividing in its lacuna.
  const twin = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), kit.mat('c_chondrocyte', '#F06292', { rough: 0.5 })); m.material.userData.fx = true; m.visible = false; hy.g.add(m); return m; });
  const divAt = hy.list[5].clone();

  let variant = 'hyalin', show = null, life = 0;
  const diff = exchange(kit, 50, 0.025, '#FFD54F', { glow: 0.9 });
  const blood = flow(kit, 30, 0.02, '#FF8A80', { curves: live.caps.hyalin, speed: 0.35, on: true, glow: 0.4 });
  const showVariant = (v) => {
    variant = groups[v] ? v : 'hyalin';
    Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; });
    blood.curves = live.caps[variant] || [];
  };
  showVariant('hyalin');
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [1.8, 1.6, 4.4], target: [0, 0.1, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) {
      show = id ? s : null; life = 0;
      diff.sources = s === 'diffusion' ? (live.caps[variant] || []).map((curve) => ({ curve, a: 0.05, b: 0.95, out: 1, reach: 1.0, dir: () => new THREE.Vector3(0, -1, 0.15) })) : [];
    },
    tick(dt, t) {
      life += dt;
      blood.tick(dt); diff.tick(dt);
      // Apposition: a row of new cells appears under the perichondrium.
      const ap = show === 'apposition' ? Math.min(1, life / 3) : 0;
      for (let i = 0; i < 12; i++) { d.position.set(-1.6 + i * 0.29, TOP - 0.12, 0.45); d.scale.setScalar(ap * Math.min(1, Math.max(0, ap * 12 - i))); d.updateMatrix(); newLayer.setMatrixAt(i, d.matrix); }
      newLayer.instanceMatrix.needsUpdate = true;
      // A division in the lacuna.
      const dv = show === 'division' ? Math.min(1, (life % 4) / 2.5) : 0;
      twin.forEach((m, k) => { m.visible = show === 'division'; m.position.copy(divAt).add(new THREE.Vector3((k ? 1 : -1) * 0.12 * ease(dv), 0, 0.05)); });
      // Isogenic groups grow: the axial file, or the coronary crown.
      isoCells.forEach(({ m, axial, at }, i) => {
        const on = (show === 'axial' && axial) || (show === 'coronaire' && !axial);
        const k = on ? Math.min(1, Math.max(0, life * 0.9 - (i % 4) * 0.5)) : 1;
        m.scale.setScalar(on ? 0.2 + 0.8 * ease(k) : 1);
        m.position.copy(at);
        m.material.emissive.setRGB(on ? 0.25 + 0.15 * Math.sin(t * 4) : 0, 0, on ? 0.1 : 0);
      });
    },
    legend(id, s) {
      if (s === 'diffusion') return [['#FFD54F', 'Oxygène et nutriments, par diffusion']];
      if (s === 'apposition') return [['#F8BBD0', 'Nouvelle couche de chondroblastes']];
      return null;
    },
  };
}

export const SCENES = { lache, mec, varietes, specialises, cartilage };
