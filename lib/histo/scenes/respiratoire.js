// The scenes of Le système respiratoire, drawn from code to Pr Chakroun's
// description (lib/histo/systems/respiratoire.js): the airway from the nose
// to the lungs, its wall in three segments, the respiratory epithelium and
// its escalator, an acinus with its two circulations, and the alveolar septum.
// Schematic, and said to be so on the screen.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, tube, swarm, dummyOf, word, flow, exchange, swept } from './common.js';

const C = {
  mucosa: '#EFA6AE', cartilage: '#DCE9F2', muscle: '#C2554F', lung: '#F3A9B3', pleura: '#BFD7EA',
  epi: '#F6C3CB', chorion: '#F6DED8', gland: '#F7E7C4', fat: '#F8EBB8', art: '#E53935', vein: '#3F6FD8',
  cilia: '#FFF3E0', goblet: '#E3F2FD', basal: '#B39DDB', dust: '#5D4037',
};
const rnd = (i) => { const x = Math.sin(i * 91.17) * 43758.5453; return x - Math.floor(x); };

// =================================================== L'ARBRE (×1)

export function arbre(kit) {
  const { THREE } = kit;
  const O = { rough: 0.45, coat: 0.55 };

  // ---- the upper airway
  const nose = swept(kit, 'a_nez', [[0.02, 2.16, 0.32], [0.02, 2.2, 0.12], [0.0, 2.18, -0.08], [0.0, 2.05, -0.16]], (t) => 0.05 + 0.04 * Math.sin(Math.PI * t), C.mucosa, { ...O, seg: 40 });
  {
    const m = kit.mat('a_nez', '#E68D98', O);
    for (const [y, s] of [[2.26, 0.7], [2.2, 1], [2.13, 1.1]]) {
      const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.018 * s, 0.16 * s, 4, 10), m);
      c.rotation.x = Math.PI / 2; c.position.set(0.06, y, 0.08);
      kit.add('a_nez', c);
    }
  }
  const phar = tube(kit, 'a_pharynx', [[0.0, 2.05, -0.16], [0.0, 1.85, -0.14], [0.0, 1.68, -0.08]], 0.062, '#E99AA3', O);
  const lar = tube(kit, 'a_larynx', [[0.0, 1.68, -0.08], [0.0, 1.55, -0.02], [0.0, 1.43, 0]], 0.072, '#E9A9B0', O);
  {
    const cm = kit.mat('a_larynx', C.cartilage, { rough: 0.35, coat: 0.6 });
    for (const s of [-1, 1]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.12, 0.12), cm);
      plate.position.set(s * 0.06, 1.58, 0.05); plate.rotation.y = s * 0.6;
      kit.add('a_larynx', plate);
    }
    const epi = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat('a_larynx', '#F2D3A0', O));
    epi.scale.set(1, 0.4, 1.2); epi.position.set(0, 1.71, -0.02); epi.rotation.x = -0.5;
    kit.add('a_larynx', epi);
  }

  // ---- the trachea and its C-shaped rings, open behind
  const trach = tube(kit, 'a_trachee', [[0, 1.43, 0], [0, 1.1, 0], [0, 0.76, 0]], 0.058, '#EBA0A8', O);
  {
    const rm = kit.mat('a_trachee', C.cartilage, { rough: 0.35, coat: 0.6 });
    const ring = new THREE.TorusGeometry(0.064, 0.012, 6, 28, Math.PI * 1.55);
    for (let k = 0; k < 16; k++) {
      const r = new THREE.Mesh(ring, rm);
      r.position.set(0, 1.39 - k * 0.04, 0);
      r.rotation.x = Math.PI / 2;
      r.rotation.z = Math.PI / 2 + Math.PI * 0.225;
      kit.add('a_trachee', r);
    }
  }

  // ---- the main bronchi and the tree, branch by branch
  const right = tube(kit, 'a_souches', [[0, 0.76, 0], [-0.12, 0.68, 0], [-0.26, 0.55, 0.02]], 0.045, '#EBA0A8', O);
  const left = tube(kit, 'a_souches', [[0, 0.76, 0], [0.14, 0.7, 0], [0.32, 0.6, -0.02]], 0.042, '#EBA0A8', O);
  const branchMat = kit.mat('a_bronches', '#F0B4BB', O);
  const curves = [];
  const tips = [];
  const grow = (from, dir, len, r, depth, seed) => {
    const to = from.clone().addScaledVector(dir, len);
    const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3((rnd(seed) - 0.5) * 0.04, 0, (rnd(seed + 1) - 0.5) * 0.04));
    const t = tube(kit, 'a_bronches', [from.toArray(), mid.toArray(), to.toArray()], r, null, { material: branchMat, seg: 16, radial: 7 });
    curves.push(t.curve);
    if (depth === 0) { tips.push(to); return; }
    for (const s of [-1, 1]) {
      const d = dir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), s * (0.42 + 0.15 * rnd(seed + s))).applyAxisAngle(new THREE.Vector3(0, 1, 0), (rnd(seed + 3 * s) - 0.5) * 1.6);
      d.y -= 0.12; d.normalize();
      grow(to, d, len * 0.74, r * 0.72, depth - 1, seed * 3 + s + 7);
    }
  };
  grow(new THREE.Vector3(-0.26, 0.55, 0.02), new THREE.Vector3(-0.35, -1, 0).normalize(), 0.2, 0.034, 5, 1);
  grow(new THREE.Vector3(-0.26, 0.55, 0.02), new THREE.Vector3(-0.9, 0.35, 0).normalize(), 0.13, 0.028, 4, 2);
  grow(new THREE.Vector3(0.32, 0.6, -0.02), new THREE.Vector3(0.35, -1, 0).normalize(), 0.2, 0.032, 5, 5);
  grow(new THREE.Vector3(0.32, 0.6, -0.02), new THREE.Vector3(0.8, 0.5, 0).normalize(), 0.12, 0.026, 4, 9);
  // Acini at the tips: tiny grapes of alveoli.
  {
    const im = swarm(kit, 'a_poumons', tips.length * 4, new THREE.SphereGeometry(0.016, 8, 6), '#F48FB1', { glow: 0.1 });
    const d = dummyOf(THREE);
    tips.forEach((p, i) => { for (let k = 0; k < 4; k++) { d.position.copy(p).add(new THREE.Vector3((rnd(i * 4 + k) - 0.5) * 0.04, (rnd(i * 4 + k + 1) - 0.5) * 0.04, (rnd(i * 4 + k + 2) - 0.5) * 0.04)); d.updateMatrix(); im.setMatrixAt(i * 4 + k, d.matrix); } });
  }

  // ---- the lungs, see-through so the tree reads inside them
  const lungMat = kit.mat('a_poumons', C.lung, { opacity: 0.22, rough: 0.6, coat: 0.3, side: THREE.DoubleSide });
  for (const [x, y, sx, sy, sz] of [[-0.5, 0.12, 0.38, 0.78, 0.34], [0.5, 0.1, 0.34, 0.75, 0.32]]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), lungMat);
    l.scale.set(sx, sy, sz); l.position.set(x, y, 0);
    kit.add('a_poumons', l);
  }

  // ---- air, flowing in
  const upper = new THREE.CatmullRomCurve3([...nose.curve.getPoints(8), ...phar.curve.getPoints(6).slice(1), ...lar.curve.getPoints(6).slice(1), ...trach.curve.getPoints(8).slice(1)]);
  const air = flow(kit, 120, 0.012, '#80DEEA', { curves: [upper], speed: 0.5, on: false, glow: 0.9 });
  const airTree = flow(kit, 200, 0.009, '#80DEEA', { curves: [right.curve, left.curve, ...curves], speed: 0.25, on: false, glow: 0.9 });
  let glow = 0, glowTo = 0;

  return {
    view: { pos: [1.4, 1.25, 5.1], target: [0, 0.95, 0] },
    limits: { minDistance: 0.8, maxDistance: 9 },
    anchors: {
      a_nez: [0.1, 2.24, 0.25], a_pharynx: [0.09, 1.86, -0.12], a_larynx: [0.11, 1.58, 0.06], a_trachee: [0.09, 1.1, 0.04],
      a_souches: [0.2, 0.7, 0.05], a_bronches: [-0.4, 0.2, 0.2], a_poumons: [0.72, 0.0, 0.25], a_plevre: [-0.86, -0.2, 0.15],
    },
    mech(id, show) {
      air.on = id === 'air' && (show === 'conduction' || show === 'arbre');
      airTree.on = id === 'air' && (show === 'arbre' || show === 'echange');
      glowTo = id === 'air' && show === 'echange' ? 1 : 0;
    },
    tick(dt, t) {
      air.tick(dt); airTree.tick(dt);
      glow = approach(glow, glowTo, dt * 2);
      lungMat.opacity = 0.22 + 0.12 * glow * (0.5 + 0.5 * Math.sin(t * 2));
    },
    legend(id) { return id === 'air' ? [['#80DEEA', 'Air inspiré']] : null; },
  };
}

// =================================================== LA PAROI (×20)

export function paroi(kit) {
  const { THREE } = kit;
  const DEPTH = 0.4;
  const ring = (group, part, rin, rout, color, o = {}) => {
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2;
    const fIn = typeof rin === 'function' ? rin : () => rin;
    const fOut = typeof rout === 'function' ? rout : () => rout;
    const N = 160, pts = [];
    for (let i = 0; i <= N; i++) { const a = a0 + ((a1 - a0) * i) / N; pts.push(new THREE.Vector2(fOut(a) * Math.cos(a), fOut(a) * Math.sin(a))); }
    for (let i = N; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / N; pts.push(new THREE.Vector2(fIn(a) * Math.cos(a), fIn(a) * Math.sin(a))); }
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: o.depth ?? DEPTH, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -(o.depth ?? DEPTH) / 2);
    const m = new THREE.Mesh(g, kit.mat(part, color, { rough: 0.7, coat: 0.15, side: THREE.DoubleSide, ...o.mat }));
    kit.add(part, m, group);
    return m;
  };
  const blobs = (group, part, list, r, color) => {
    const m = kit.mat(part, color, { rough: 0.55 });
    list.forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); b.position.set(x, y, DEPTH / 2 - r * 0.6); kit.add(part, b, group); });
  };
  const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const vessel = (group, x, y, r) => {
    ring(group, 'p_artere', r * 0.55, r, C.art, { depth: DEPTH + 0.02 }).position.set(x, y, 0);
  };
  const groups = {};
  const BACK = -Math.PI / 2;     // the posterior side is down on the screen

  // ---------- trachée ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.trachee = g;
    ring(g, 'p_epithelium', 0.4, 0.44, C.epi);
    ring(g, 'p_chorion', 0.44, 0.6, C.chorion);
    const gap = 0.55;
    ring(g, 'p_cartilage', 0.63, 0.8, C.cartilage, { a0: BACK + gap, a1: BACK + Math.PI * 2 - gap, mat: { rough: 0.3, coat: 0.6 } });
    ring(g, 'p_muscle', 0.62, 0.7, C.muscle, { a0: BACK - gap - 0.05, a1: BACK + gap + 0.05 });
    ring(g, 'p_adventice', 0.8, 0.98, C.fat, { mat: { opacity: 0.85 } });
    blobs(g, 'p_glandes', [-0.12, -0.04, 0.05, 0.13, -0.2, 0.2].map((x, i) => [x, -0.54 + (i % 2) * 0.03]), 0.035, C.gland);
    blobs(g, 'p_glandes', [polar(0.55, 0.9), polar(0.56, 2.3), polar(0.55, 1.6)], 0.03, C.gland);
    blobs(g, 'p_adventice', Array.from({ length: 10 }, (_, i) => polar(0.9, i * 0.63 + 0.2)), 0.045, '#FFF4C8');
    vessel(g, 0.0, -0.9, 0.05);
  }

  // ---------- bronche ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.bronche = g;
    const fold = (a) => 0.34 + 0.015 * Math.sin(a * 10);
    ring(g, 'p_epithelium', fold, (a) => fold(a) + 0.04, C.epi);
    ring(g, 'p_chorion', (a) => fold(a) + 0.04, 0.46, C.chorion);
    ring(g, 'p_muscle', 0.46, 0.5, C.muscle);
    ring(g, 'p_adventice', 0.5, 0.75, '#F3E3D6');
    for (let k = 0; k < 5; k++) {
      const a = k * 1.256 + 0.3;
      ring(g, 'p_cartilage', 0.56 + 0.02 * (k % 2), 0.7 - 0.02 * (k % 3), C.cartilage, { a0: a, a1: a + 0.65 + 0.15 * (k % 2), mat: { rough: 0.3, coat: 0.6 } });
    }
    blobs(g, 'p_glandes', [polar(0.6, 1.2), polar(0.61, 2.48), polar(0.6, 3.75), polar(0.62, 5.0)], 0.03, C.gland);
    ring(g, 'p_adventice', 0.75, 0.81, '#EAD4C4');
    vessel(g, 0.62, -0.46, 0.045);
  }

  // ---------- bronchiole ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.bronchiole = g;
    const fest = (a) => 0.2 + 0.03 * Math.max(0, Math.sin(a * 8));
    ring(g, 'p_epithelium', fest, (a) => fest(a) + 0.03, '#F8D2D8');
    ring(g, 'p_chorion', (a) => fest(a) + 0.03, 0.29, C.chorion);
    ring(g, 'p_muscle', 0.29, 0.31, C.muscle);
    ring(g, 'p_adventice', 0.31, 0.37, '#EAD4C4');
    // Clara cells: domes bulging into the lumen.
    const cm = kit.mat('p_epithelium', '#F48FB1', { rough: 0.5 });
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + 0.1;
      const r = fest(a) - 0.005;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), cm);
      dome.position.set(r * Math.cos(a), r * Math.sin(a), DEPTH / 2 - 0.02);
      kit.add('p_epithelium', dome, g);
    }
    vessel(g, 0.36, -0.28, 0.035);
    // Alveoli all around: the bronchiole sits in the lung.
    const am = kit.mat(null, '#F7C9CF', { rough: 0.7, opacity: 0.6 });
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const al = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), am);
      al.position.set(0.55 * Math.cos(a), 0.55 * Math.sin(a), DEPTH / 2);
      kit.add(null, al, g);
    }
  }

  let variant = 'trachee';
  const showVariant = (v) => { variant = groups[v] ? v : 'trachee'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('trachee');
  word(kit, 'Lumière', [0, 0, DEPTH / 2 + 0.02], 0.07);
  word(kit, 'Arrière', [0, -1.12, DEPTH / 2], 0.06, '#9FB3AA');

  const Z = DEPTH / 2 + 0.02;
  const A = {
    trachee: { p_epithelium: [0.29, 0.29, Z], p_chorion: [-0.38, 0.32, Z], p_cartilage: [0.5, 0.45, Z], p_muscle: [0.25, -0.62, Z], p_adventice: [-0.68, -0.48, Z], p_glandes: [-0.1, -0.5, Z], p_artere: [0, -0.9, Z] },
    bronche: { p_epithelium: [0.25, 0.25, Z], p_chorion: [-0.29, 0.28, Z], p_cartilage: [0.0, 0.64, Z], p_muscle: [-0.33, -0.33, Z], p_adventice: [0.55, 0.53, Z], p_glandes: [-0.48, -0.37, Z], p_artere: [0.62, -0.46, Z] },
    bronchiole: { p_epithelium: [0.15, 0.15, Z], p_chorion: [-0.2, 0.18, Z], p_muscle: [-0.21, -0.21, Z], p_adventice: [0.24, -0.25, Z], p_artere: [0.36, -0.28, Z] },
  };
  const anchors = { ...A.trachee };
  return {
    view: { pos: [0.9, 0.8, 5.8], target: [0, -0.08, 0] },
    limits: { minDistance: 0.5, maxDistance: 6 },
    anchors,
    param(name, v) {
      if (name !== 'variant') return;
      showVariant(v);
      Object.keys(anchors).forEach((k) => delete anchors[k]);
      Object.assign(anchors, A[variant]);
    },
    mech() {},
    legend() { return null; },
  };
}

// ============================================ L'ÉPITHÉLIUM (×1000)

export function epithelium(kit) {
  const { THREE } = kit;
  const NX = 14, NZ = 4, W = 0.17, H = 0.9;
  const X0 = -((NX - 1) * W) / 2, Z0 = -((NZ - 1) * W) / 2;
  const d = dummyOf(THREE);

  // ---- the chorion, a gland and a capillary
  {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(NX * W + 0.2, 0.7, NZ * W + 0.2), kit.mat('e_chorion', C.chorion, { rough: 0.9, coat: 0 }));
    ch.position.y = -0.37;
    kit.add('e_chorion', ch);
    const gm = kit.mat('e_chorion', C.gland, { rough: 0.5 });
    for (let k = 0; k < 7; k++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), gm);
      b.position.set(0.7 + 0.1 * Math.cos(k), -0.5 + 0.08 * Math.sin(k * 2), (NZ * W) / 2 + 0.06);
      kit.add('e_chorion', b);
    }
    tube(kit, 'e_chorion', [[0.72, -0.42, (NZ * W) / 2 + 0.07], [0.7, -0.15, (NZ * W) / 2 + 0.07], [0.68, 0.0, (NZ * W) / 2 + 0.06]], 0.015, null, { material: gm });
    tube(kit, 'e_chorion', [[-1.3, -0.25, (NZ * W) / 2 + 0.05], [0, -0.32, (NZ * W) / 2 + 0.06], [1.3, -0.25, (NZ * W) / 2 + 0.05]], 0.03, C.art, { rough: 0.4 });
    const lb = new THREE.Mesh(new THREE.BoxGeometry(NX * W + 0.2, 0.015, NZ * W + 0.2), kit.mat(null, '#FFE082', { rough: 0.6 }));
    lb.position.y = -0.008;
    kit.add(null, lb);
  }

  // ---- the cells: a column per slot, of one of five kinds
  const slots = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) slots.push({ x: X0 + i * W, z: Z0 + j * W, i, j });
  const kindOf = (s, k) => {
    if (k === 23) return 'brosse';
    if (k === 44) return 'chromaffine';
    return rnd(k + 3) < 0.2 ? 'goblet' : 'ciliee';
  };
  const lists = { ciliee: [], goblet: [], brosse: [], chromaffine: [] };
  slots.forEach((s, k) => lists[kindOf(s, k)].push(s));
  const col = new RoundedBoxGeometry(W - 0.015, H, W - 0.015, 2, 0.03);
  col.translate(0, H / 2, 0);
  const put = (list, part, geo, color, place, o = {}) => {
    const im = swarm(kit, part, list.length, geo, color, { glow: o.glow ?? 0.03 });
    list.forEach((s, i) => { place(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    return im;
  };
  const upright = (s, y = 0, sc = [1, 1, 1]) => { d.position.set(s.x, y, s.z); d.rotation.set(0, 0, 0); d.scale.set(...sc); };
  put(lists.ciliee, 'e_ciliees', col, '#F2B8C2', (s) => upright(s));
  const gob = (() => {
    const prof = []; for (let i = 0; i <= 14; i++) { const y = i / 14; prof.push(new THREE.Vector2(0.025 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 0.35) / 0.7))), y * H)); }
    return new THREE.LatheGeometry(prof, 16);
  })();
  const gobletIm = put(lists.goblet, 'e_caliciformes', gob, C.goblet, (s) => upright(s), { glow: 0.12 });
  put(lists.brosse, 'e_brosse', col, '#D7CCC8', (s) => upright(s, 0, [1, 0.98, 1]));
  put(lists.chromaffine, 'e_chromaffines', new RoundedBoxGeometry(W - 0.03, 0.35, W - 0.03, 2, 0.03).translate(0, 0.175, 0), '#FFCA28', (s) => upright(s), { glow: 0.15 });
  // Basal cells at the foot, between the columns.
  const basalSlots = [];
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ; j++) if ((i + j) % 2 === 0) basalSlots.push({ x: X0 + (i + 0.5) * W, z: Z0 + j * W });
  put(basalSlots, 'e_basales', new THREE.ConeGeometry(0.07, 0.22, 4).translate(0, 0.11, 0), C.basal, (s) => upright(s, 0));
  // Nuclei, low in the columns.
  put([...lists.ciliee, ...lists.brosse], null, new THREE.SphereGeometry(0.045, 10, 8), '#4A148C', (s) => { d.position.set(s.x, 0.28, s.z + W / 2 - 0.02); d.scale.set(1, 1.4, 1); });
  // Brush cells' short microvilli.
  put(lists.brosse, 'e_brosse', new THREE.BoxGeometry(W - 0.03, 0.04, W - 0.03), '#EFEBE9', (s) => upright(s, H + 0.02));

  // ---- the cilia: nine per ciliated cell, beating in a metachronal wave
  const CPC = 9;
  const cilG = new THREE.CylinderGeometry(0.006, 0.008, 0.2, 5);
  cilG.translate(0, 0.1, 0);
  const cilia = swarm(kit, 'e_ciliees', lists.ciliee.length * CPC, cilG, C.cilia, { glow: 0.25 });
  const cilBase = [];
  lists.ciliee.forEach((s) => { for (let k = 0; k < CPC; k++) cilBase.push({ x: s.x + ((k % 3) - 1) * 0.045, z: s.z + (Math.floor(k / 3) - 1) * 0.045, phase: s.x * 9 }); });

  // ---- the mucus carpet on top, and what it carries
  const mucus = new THREE.Mesh(new THREE.BoxGeometry(NX * W + 0.2, 0.14, NZ * W + 0.2), kit.mat('e_mucus', '#CFE8F7', { opacity: 0.45, rough: 0.1, coat: 1 }));
  mucus.position.y = H + 0.28;
  kit.add('e_mucus', mucus);
  const dustN = 26;
  const dust = swarm(kit, null, dustN, new THREE.IcosahedronGeometry(0.025, 0), C.dust, { glow: 0.05 });
  const dustP = Array.from({ length: dustN }, (_, i) => ({ x: X0 + rnd(i) * NX * W, y: H + 0.28 + (rnd(i + 2) - 0.5) * 0.08, z: Z0 + rnd(i + 5) * NZ * W, fall: 0 }));
  const mucin = exchange(kit, 50, 0.022, '#FFFFFF', { glow: 0.4 });
  const gobletSources = lists.goblet.map((s) => ({ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(s.x, H, s.z), new THREE.Vector3(s.x, H + 0.001, s.z)]), a: 0, b: 1, out: 1, reach: 0.3, dir: () => new THREE.Vector3(0, 1, 0) }));
  word(kit, '← vers le larynx', [X0 + 0.3, H + 0.6, 0], 0.08);

  let show = null, beat = 0.4, carry = 0;
  return {
    view: { pos: [1.5, 1.4, 5.4], target: [0, 0.35, 0] },
    limits: { minDistance: 0.6, maxDistance: 6 },
    anchors: {
      e_ciliees: [X0 + 3 * W, H + 0.15, Z0 + 3 * W + 0.1], e_caliciformes: lists.goblet[0] ? [lists.goblet[0].x, H * 0.8, lists.goblet[0].z + 0.12] : [0, 0.7, 0],
      e_basales: [X0 + 1.5 * W, 0.12, Z0 + 3 * W + 0.12], e_brosse: [lists.brosse[0].x, H * 0.6, lists.brosse[0].z + 0.12],
      e_chromaffines: [lists.chromaffine[0].x, 0.2, lists.chromaffine[0].z + 0.12], e_mucus: [0.5, H + 0.36, 0.3], e_chorion: [0.7, -0.4, (NZ * W) / 2 + 0.15],
    },
    mech(id, s) {
      show = id === 'escalator' ? s : null;
      mucin.sources = show === 'secretion' ? gobletSources : [];
      if (show === 'piegeage') dustP.forEach((p, i) => { p.y = H + 1.2 + rnd(i) * 0.6; p.fall = 1; });
    },
    tick(dt, t) {
      beat = approach(beat, show === 'battement' ? 1.6 : 0.5, dt * 2);
      carry = show === 'battement' ? 0.12 : show === 'mucus' || show === 'piegeage' ? 0.03 : 0.0;
      cilBase.forEach((c, i) => {
        const a = Math.sin(t * 6 * beat - c.phase) * 0.55;
        d.position.set(c.x, H, c.z); d.rotation.set(0, 0, a); d.scale.setScalar(1); d.updateMatrix(); cilia.setMatrixAt(i, d.matrix);
      });
      cilia.instanceMatrix.needsUpdate = true;
      dustP.forEach((p, i) => {
        if (p.fall && p.y > H + 0.3) p.y -= dt * 0.5; else p.fall = 0;
        p.x -= dt * carry;
        if (p.x < X0 - 0.05) p.x = X0 + NX * W - 0.05;
        d.position.set(p.x, p.y, p.z); d.rotation.set(t + i, i, 0); d.scale.setScalar(1); d.updateMatrix(); dust.setMatrixAt(i, d.matrix);
      });
      dust.instanceMatrix.needsUpdate = true;
      mucin.tick(dt);
      gobletIm.material.emissiveIntensity = show === 'secretion' ? 0.3 + 0.2 * Math.sin(t * 6) : 0.12;
    },
    legend(id, s) {
      if (id !== 'escalator') return null;
      const L = [[C.cilia, 'Cils'], ['#CFE8F7', 'Mucus']];
      if (s === 'secretion') L.push(['#FFFFFF', 'Mucigène']);
      if (s === 'piegeage' || s === 'battement') L.push([C.dust, 'Particules inhalées']);
      return L;
    },
  };
}

// ================================================ L'ACINUS (×100)

export function acinus(kit) {
  const { THREE } = kit;
  const O = { rough: 0.5, coat: 0.4 };
  const bronch = tube(kit, 'c_bronchiole', [[-1.5, 1.25, 0], [-1.0, 0.9, 0.05], [-0.5, 0.5, 0]], 0.085, '#F3C1C6', O);
  const duct = [[0.45, 0.95, 0.2], [0.65, 0.05, -0.1], [0.1, -0.7, 0.15]].map((end) => tube(kit, 'c_canal', [[-0.5, 0.5, 0], [(end[0] - 0.5) / 2, (end[1] + 0.5) / 2, end[2] / 2], end], 0.065, '#F5CBD0', O));
  const alvMat = kit.mat('c_alveoles', '#F6B9C2', { rough: 0.6, coat: 0.3, opacity: 0.88 });
  const sacs = [];
  const sacAlv = [];
  const alvGeo = new THREE.SphereGeometry(1, 18, 12);
  const putAlv = (p, r) => { const a = new THREE.Mesh(alvGeo, alvMat); a.scale.setScalar(r); a.position.copy(p); kit.add('c_alveoles', a); return a; };
  // Alveoli opening on the respiratory bronchiole and along the ducts.
  for (const t of [0.55, 0.8]) {
    const p = bronch.curve.getPointAt(t); putAlv(p.clone().add(new THREE.Vector3(0.05, 0.1, 0.06)), 0.07);
  }
  const knobMat = kit.mat('c_bourrelets', '#C2554F', { rough: 0.5 });
  duct.forEach((dt, k) => {
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const p = dt.curve.getPointAt(t), tan = dt.curve.getTangentAt(t);
      const n = new THREE.Vector3(-tan.y, tan.x, 0).normalize().multiplyScalar(i % 2 ? 1 : -1);
      putAlv(p.clone().addScaledVector(n, 0.1).add(new THREE.Vector3(0, 0, (i % 3 - 1) * 0.06)), 0.08);
      const knob = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 16), knobMat);
      knob.position.copy(p); knob.lookAt(p.clone().add(tan));
      kit.add('c_bourrelets', knob);
    }
    // The sac at the end: a grape of alveoli.
    const end = dt.curve.getPointAt(1);
    const centre = end.clone();
    for (let j = 0; j < 8; j++) {
      const dir = new THREE.Vector3(rnd(k * 10 + j) - 0.5, rnd(k * 10 + j + 1) - 0.5, rnd(k * 10 + j + 2) - 0.5).normalize();
      sacAlv.push(putAlv(end.clone().addScaledVector(dir, 0.16), 0.12));
    }
    sacs.push(centre);
  });

  // ---- capillaries wrapped round the sacs: blue arriving, red leaving
  const capB = kit.mat('c_capillaires', '#5C7CFA', { rough: 0.35, coat: 0.6 });
  const capR = kit.mat('c_capillaires', '#EF5350', { rough: 0.35, coat: 0.6 });
  const capCurves = [];
  // Each alveolus of a sac wears its own loops, hugging its surface.
  sacAlv.forEach((al, k) => {
    const c = al.position, r = al.scale.x * 1.02;
    for (let j = 0; j < 2; j++) {
      const ax = new THREE.Vector3(rnd(k * 5 + j + 40) - 0.5, rnd(k * 5 + j + 41) - 0.5, rnd(k * 5 + j + 42) - 0.5).normalize();
      const perp = new THREE.Vector3().crossVectors(ax, new THREE.Vector3(0.3, 1, 0.2)).normalize();
      const pts = Array.from({ length: 17 }, (_, i) => c.clone().add(perp.clone().applyAxisAngle(ax, (i / 16) * Math.PI * 1.7).multiplyScalar(r)).toArray());
      const t = tube(kit, 'c_capillaires', pts, 0.008, null, { material: (j + k) % 2 ? capR : capB, seg: 48, radial: 5 });
      capCurves.push(t.curve);
    }
  });

  // ---- the vessels: artery with the bronchiole (centrolobular), vein at the edge
  const art = tube(kit, 'c_art_pulm', [[-1.55, 1.12, 0.12], [-1.0, 0.78, 0.15], [-0.45, 0.4, 0.12], [0.1, 0.25, 0.15]], 0.045, C.vein, O);
  const artBranches = sacs.map((s) => tube(kit, 'c_art_pulm', [[0.1, 0.25, 0.15], s.clone().lerp(new THREE.Vector3(0.1, 0.25, 0.15), 0.5).toArray(), s.clone().add(new THREE.Vector3(0, 0, 0.15)).toArray()], 0.022, null, { material: art.mesh.material }));
  const vein = tube(kit, 'c_vein_pulm', [[1.2, 1.2, -0.25], [1.15, 0.3, -0.25], [1.05, -0.6, -0.2], [0.9, -1.3, -0.2]], 0.05, C.art, O);
  const veinBranches = sacs.map((s) => tube(kit, 'c_vein_pulm', [s.clone().add(new THREE.Vector3(0, 0, -0.15)).toArray(), s.clone().lerp(new THREE.Vector3(1.1, s.y, -0.25), 0.6).toArray(), [1.12, s.y, -0.25]], 0.022, null, { material: vein.mesh.material }));
  const bart = tube(kit, 'c_art_bronch', [[-1.5, 1.33, -0.08], [-1.0, 0.98, -0.06], [-0.55, 0.6, -0.07]], 0.016, '#C62828', O);

  // ---- the blood: blue in, turning red in the capillaries, red out
  const inFlow = flow(kit, 60, 0.02, '#5C7CFA', { curves: [art.curve, ...artBranches.map((b) => b.curve)], speed: 0.45, on: false, glow: 0.7 });
  const capFlow = flow(kit, 90, 0.016, '#5C7CFA', { curves: capCurves, speed: 0.5, on: false, glow: 0.7 });
  const outFlow = flow(kit, 60, 0.02, '#FF5252', { curves: [...veinBranches.map((b) => b.curve), vein.curve], speed: 0.45, on: false, glow: 0.7 });
  const bFlow = flow(kit, 25, 0.014, '#FF5252', { curves: [bart.curve], speed: 0.6, on: false, glow: 0.8 });
  const o2 = exchange(kit, 60, 0.016, '#80DEEA', { glow: 0.9 });
  const co2 = exchange(kit, 40, 0.016, '#B0BEC5', { glow: 0.5 });
  const blue = new THREE.Color('#5C7CFA'), red = new THREE.Color('#FF5252');
  const sacSources = (out) => sacs.map((c) => ({ curve: new THREE.CatmullRomCurve3([c, c.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out, reach: 0.22, dir: () => new THREE.Vector3(rnd(c.x * 9) - 0.5, rnd(c.y * 9) - 0.5, 0.6) }));
  let show = null;

  return {
    view: { pos: [0.4, 0.3, 5.9], target: [0, 0.15, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      c_bronchiole: [-1.05, 0.92, 0.12], c_canal: duct[1].curve.getPointAt(0.45).toArray(), c_bourrelets: duct[0].curve.getPointAt(0.5).toArray(),
      c_alveoles: sacs[2].clone().add(new THREE.Vector3(0, -0.2, 0.2)).toArray(), c_capillaires: sacs[1].clone().add(new THREE.Vector3(0.15, 0.2, 0.2)).toArray(),
      c_art_pulm: [-0.5, 0.42, 0.2], c_vein_pulm: [1.13, 0.0, -0.1], c_art_bronch: [-1.2, 1.15, -0.02],
    },
    mech(id, s) {
      show = id === 'circulation' ? s : null;
      inFlow.on = show === 'pulmonaire' || show === 'hematose';
      capFlow.on = show === 'hematose' || show === 'veines';
      outFlow.on = show === 'veines' || show === 'hematose';
      bFlow.on = show === 'bronchique';
      o2.sources = show === 'hematose' ? sacSources(1) : [];
      co2.sources = show === 'hematose' ? sacSources(-1) : [];
    },
    tick(dt, t) {
      inFlow.tick(dt); capFlow.tick(dt); outFlow.tick(dt); bFlow.tick(dt); o2.tick(dt); co2.tick(dt);
      // Along each capillary loop the blood turns from blue to red.
      if (capFlow.on) {
        const im = capFlow.im; const m = new THREE.Matrix4(); const p = new THREE.Vector3();
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, m); p.setFromMatrixPosition(m);
          const near = sacs.reduce((b, c) => Math.min(b, p.distanceTo(c)), 9);
          im.setColorAt(i, blue.clone().lerp(red, Math.min(1, Math.max(0, (Math.sin(t * 2 + p.x * 8) + 1) / 2) * (near < 0.4 ? 1 : 0.3))));
        }
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    },
    legend(id, s) {
      if (id !== 'circulation') return null;
      if (s === 'bronchique') return [['#FF5252', 'Sang oxygéné (bronchique)']];
      const L = [['#5C7CFA', 'Sang peu oxygéné'], ['#FF5252', 'Sang oxygéné']];
      if (s === 'hematose') L.push(['#80DEEA', 'O₂'], ['#B0BEC5', 'CO₂']);
      return L;
    },
  };
}

// ======================================= LE SEPTUM (×5000)

export function septum(kit) {
  const { THREE } = kit;
  const T = 0.26;                   // half the septum's thickness
  const ZD = 0.7, YH = 1.0;

  // ---- the septal space: connective tissue, fibres, cells
  const space = new THREE.Mesh(new THREE.BoxGeometry(T * 2 - 0.04, YH * 2, ZD * 2), kit.mat('s_espace', '#F7E3DA', { rough: 0.9, coat: 0, opacity: 0.55 }));
  kit.add('s_espace', space);
  {
    const fm = kit.mat('s_espace', '#E8B7A6', { rough: 0.6 });
    for (let k = 0; k < 8; k++) {
      const z = -ZD + 0.15 + k * 0.17;
      tube(kit, 's_espace', Array.from({ length: 6 }, (_, i) => [-0.12 + 0.04 * Math.sin(i + k), -YH + 0.1 + i * 0.36, z]), 0.006, null, { material: fm, seg: 40, radial: 4 });
    }
  }

  // ---- the capillary, close against the right-hand alveolus
  const CX = 0.035, CR = 0.2;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, ZD * 2, 32, 1, true), kit.mat('s_capillaire', '#EF9A9A', { rough: 0.4, coat: 0.5, opacity: 0.55, side: THREE.DoubleSide }));
  cap.rotation.x = Math.PI / 2; cap.position.set(CX, 0, 0);
  kit.add('s_capillaire', cap);
  const rbc = swarm(kit, null, 6, new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20), '#C62828', { glow: 0.15 });
  const d = dummyOf(THREE);

  // ---- the thin side: the fused basement membrane — the barrier
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.5, ZD * 2), kit.mat('s_barriere', '#FFE082', { rough: 0.5, emissive: '#3A2C00' }));
  bar.position.set(CX + CR + 0.012, 0, 0);
  kit.add('s_barriere', bar);

  // ---- the epithelium on both faces: pneumocytes I, a pneumocyte II
  const p1m = kit.mat('s_pneumo1', '#F48FB1', { rough: 0.5, coat: 0.3 });
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const sheet = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.62, ZD * 2 - 0.02, 2, 0.012), p1m);
      sheet.position.set(s * (T + 0.005), -YH + 0.33 + k * 0.66, 0);
      kit.add('s_pneumo1', sheet);
    }
    // Nuclei of the pneumocytes I bulging a little.
    const nu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), p1m);
    nu.scale.set(0.5, 1, 1.2); nu.position.set(s * (T + 0.02), s > 0 ? -0.55 : 0.1, 0.2);
    kit.add('s_pneumo1', nu);
  }
  const p2 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.26, 0.3, 3, 0.07), kit.mat('s_pneumo2', '#CE93D8', { rough: 0.5, coat: 0.3 }));
  p2.position.set(-T - 0.1, 0.62, 0.25);
  kit.add('s_pneumo2', p2);
  const lam = swarm(kit, 's_pneumo2', 9, new THREE.SphereGeometry(0.03, 10, 8), '#FFF59D', { glow: 0.3 });
  for (let k = 0; k < 9; k++) { d.position.set(-T - 0.12 + ((k % 3) - 1) * 0.05, 0.62 + (Math.floor(k / 3) - 1) * 0.06, 0.36); d.scale.setScalar(1); d.updateMatrix(); lam.setMatrixAt(k, d.matrix); }

  // ---- the surfactant film over both faces
  const filmMat = kit.mat('s_surfactant', '#FFF59D', { opacity: 0.25, rough: 0.1, coat: 1, side: THREE.DoubleSide });
  const films = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.012, YH * 2, ZD * 2), filmMat); f.position.set(s * (T + 0.03), 0, 0); kit.add('s_surfactant', f); return f; });

  // ---- a dust cell wandering in the left alveolus
  const mac = new THREE.Group();
  {
    const m = kit.mat('s_macrophage', '#A1887F', { rough: 0.6 });
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 2), m);
    body.scale.set(1.2, 0.9, 1);
    mac.add(body);
    for (let k = 0; k < 5; k++) {
      const ps = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.12, 3, 6), m);
      const a = (k / 5) * Math.PI * 2;
      ps.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.12, 0); ps.rotation.z = a + Math.PI / 2;
      mac.add(ps);
    }
    mac.position.set(-0.85, -0.45, 0.2);
    kit.add('s_macrophage', mac);
  }
  const dust = swarm(kit, null, 10, new THREE.IcosahedronGeometry(0.02, 0), C.dust, { glow: 0.05 });
  const dustP = Array.from({ length: 10 }, (_, i) => new THREE.Vector3(-1.3 + rnd(i) * 0.9, -0.9 + rnd(i + 1) * 1.6, -0.4 + rnd(i + 2) * 0.8));

  word(kit, 'Alvéole', [-0.85, 0.85, 0.3], 0.08);
  word(kit, 'Alvéole', [0.8, 0.85, 0.3], 0.08);

  // ---- gases and surfactant on the move
  const o2 = flow(kit, 40, 0.018, '#80DEEA', { curves: [0, 1, 2, 3].map((k) => new THREE.CatmullRomCurve3([new THREE.Vector3(1.0, -0.3 + k * 0.2, -0.4 + k * 0.25), new THREE.Vector3(CX + CR + 0.03, -0.1 + k * 0.07, -0.4 + k * 0.25), new THREE.Vector3(CX, -0.05 + k * 0.03, -0.4 + k * 0.25)])), speed: 0.4, on: false, glow: 0.9 });
  const co2 = flow(kit, 30, 0.018, '#B0BEC5', { curves: [0, 1, 2].map((k) => new THREE.CatmullRomCurve3([new THREE.Vector3(CX, 0.05 - k * 0.04, -0.3 + k * 0.3), new THREE.Vector3(CX + CR + 0.03, 0.08 - k * 0.06, -0.3 + k * 0.3), new THREE.Vector3(1.0, 0.3 - k * 0.2, -0.3 + k * 0.3)])), speed: 0.4, on: false, glow: 0.6 });
  const spread = flow(kit, 40, 0.02, '#FFF59D', { curves: [new THREE.CatmullRomCurve3([p2.position.clone().add(new THREE.Vector3(-0.12, 0, 0.1)), new THREE.Vector3(-T - 0.04, 0.2, 0.2), new THREE.Vector3(-T - 0.04, -0.8, 0.1)]), new THREE.CatmullRomCurve3([p2.position.clone().add(new THREE.Vector3(-0.12, 0, 0.1)), new THREE.Vector3(-T - 0.04, 0.9, -0.2)])], speed: 0.35, on: false, glow: 0.8 });
  let show = null, film = 0.25, breath = 0, hunt = 0;

  return {
    view: { pos: [1.2, 0.7, 5.6], target: [-0.1, 0.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 6 },
    anchors: {
      s_pneumo1: [T + 0.04, 0.6, ZD - 0.05], s_pneumo2: [-T - 0.12, 0.78, 0.42], s_surfactant: [-T - 0.04, -0.6, ZD - 0.05],
      s_capillaire: [CX, -0.25, ZD - 0.02], s_barriere: [CX + CR + 0.03, 0.18, ZD - 0.02], s_espace: [-0.13, 0.4, ZD - 0.02], s_macrophage: [-0.85, -0.25, 0.3],
    },
    mech(id, s) {
      show = id ? s : null;
      o2.on = show === 'echanges';
      co2.on = show === 'echanges';
      spread.on = show === 'grains' || show === 'film';
    },
    tick(dt, t) {
      for (let i = 0; i < 6; i++) {
        d.position.set(CX, (i % 2 ? 0.05 : -0.05), ((t * 0.25 + i / 6) % 1) * ZD * 2 - ZD);
        d.rotation.set(0, 0, 0.3 * Math.sin(i)); d.scale.setScalar(1); d.updateMatrix(); rbc.setMatrixAt(i, d.matrix);
      }
      rbc.instanceMatrix.needsUpdate = true;
      o2.tick(dt); co2.tick(dt); spread.tick(dt);
      film = approach(film, show === 'film' || show === 'tension' ? 0.6 : 0.25, dt * 2);
      filmMat.opacity = film;
      // Breathing in: the alveoli open out a little, eased by the film.
      breath = approach(breath, show === 'tension' ? 1 : 0, dt * 2);
      films.forEach((f, k) => { f.scale.y = 1; f.position.x = (k ? 1 : -1) * (T + 0.03 + 0.02 * breath * (0.5 + 0.5 * Math.sin(t * 2))); });
      // The dust cell goes after what it finds.
      hunt = show === 'macrophage' ? hunt + dt : 0;
      const target = dustP[Math.floor(hunt / 1.5) % dustP.length];
      if (show === 'macrophage') mac.position.lerp(target, Math.min(1, dt * 1.2));
      mac.rotation.z += dt * 0.3;
      dustP.forEach((p, i) => {
        const eaten = show === 'macrophage' && p.distanceTo(mac.position) < 0.12;
        d.position.copy(eaten ? mac.position : p); d.scale.setScalar(eaten ? 0.6 : 1); d.rotation.set(t, i, 0); d.updateMatrix(); dust.setMatrixAt(i, d.matrix);
      });
      dust.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) {
      if (!id) return null;
      if (s === 'echanges') return [['#80DEEA', 'O₂ vers le sang'], ['#B0BEC5', 'CO₂ vers l’air']];
      if (s === 'grains' || s === 'film' || s === 'tension') return [['#FFF59D', 'Surfactant']];
      if (s === 'macrophage') return [[C.dust, 'Poussières']];
      return null;
    },
  };
}

export const SCENES = { arbre, paroi, epithelium, acinus, septum };
