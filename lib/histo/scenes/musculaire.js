// The scenes of Les tissus musculaires (PCEM1), drawn from code to the
// polycopié's description (lib/histo/systems/musculaire.js): the skeletal
// muscle and its sheaths, the striated cell, the sarcomere and its triad, the
// motor end plate, the neuromuscular spindle, smooth and cardiac muscle.
// Schematic, and said to be so on the screen.

import { tube, swarm, dummyOf, word, flow, approach, ease } from './common.js';
import { rnd, C } from './tissue.js';

const K = { muscle: '#D9606E', muscleLight: '#EE9AA4', sheath: '#F4E3D7', peri: '#F1D3C2', nerve: '#FFD54F', actin: '#E57373', myosin: '#5C6BC0', zdisc: '#37474F', titin: '#26A69A', tt: '#FFB74D', sr: '#4FC3F7', ach: '#66BB6A' };

// ============================================ LE MUSCLE (×10)

export function muscle(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // Onion-peel cut: the epimysium stops first, the fascicles run on, then the fibres.
  const epi = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.2, 48, 1, true), kit.mat('u_epimysium', K.sheath, { side: THREE.DoubleSide, opacity: 0.55, rough: 0.7 }));
  epi.rotation.z = Math.PI / 2; epi.position.x = -0.9; kit.add('u_epimysium', epi);
  const fas = [];
  for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI * 2; fas.push(k ? [0.72 * Math.cos(a), 0.72 * Math.sin(a)] : [0, 0]); }
  fas.forEach(([y, z], i) => {
    const len = 3.9 + 0.15 * rnd(i);
    const peri = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, len, 28, 1, true), kit.mat('u_perimysium', K.peri, { side: THREE.DoubleSide, rough: 0.7, opacity: 0.85 }));
    peri.rotation.z = Math.PI / 2; peri.position.set(-0.55, y, z); kit.add('u_perimysium', peri);
    // Fibres inside: a packed bundle, longer still.
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 12), kit.mat(i === 0 ? 'u_fibre' : 'u_faisceau', K.muscle, { rough: 0.5, coat: 0.3 }), 19);
    let n = 0;
    for (let r = 0; r < 3; r++) for (let k = 0; k < (r ? 6 * r : 1); k++) {
      if (n >= 19) break;
      const a = (k / Math.max(1, 6 * r)) * Math.PI * 2;
      const fl = len + 0.3 + 0.25 * rnd(n + i * 19);
      d.position.set(-0.55 + (fl - len) / 2, y + r * 0.16 * Math.cos(a), z + r * 0.16 * Math.sin(a)); d.rotation.set(0, 0, Math.PI / 2); d.scale.set(1, fl, 1); d.updateMatrix(); im.setMatrixAt(n++, d.matrix);
    }
    im.count = n;
    kit.add(i === 0 ? 'u_fibre' : 'u_faisceau', im);
    // Endomysium round the fibres of the central fascicle only, faintly.
    if (i === 0) {
      const en = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.085, 0.085, 1, 12, 1, true), kit.mat('u_endomysium', '#FFF3E0', { side: THREE.DoubleSide, opacity: 0.6, rough: 0.7 }), n);
      for (let j = 0; j < n; j++) { const m = new THREE.Matrix4(); im.getMatrixAt(j, m); const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); s.y *= 0.92; p.x -= 0.05; m.compose(p, q, s); en.setMatrixAt(j, m); }
      kit.add('u_endomysium', en);
    }
  });
  const vm = kit.mat('u_vaisseaux', '#E53935', { rough: 0.4 });
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; tube(kit, 'u_vaisseaux', [[-2.4, 0.38 * Math.cos(a) * 1.4, 0.38 * Math.sin(a) * 1.4], [0, 0.4 * Math.cos(a) * 1.4, 0.4 * Math.sin(a) * 1.4], [1.3, 0.38 * Math.cos(a) * 1.4, 0.38 * Math.sin(a) * 1.4]], 0.03, null, { material: vm, seg: 30, radial: 6 }); }
  return {
    view: { pos: [3.2, 1.6, 3.6], target: [0.3, 0, 0] },
    limits: { minDistance: 0.5, maxDistance: 10 },
    tick() {},
    legend() { return null; },
  };
}

// ============================================ LA CELLULE STRIÉE (×1000)

export function fibre(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const L = 4.4, R = 0.75;
  // The sarcolemma, see-through, cut short at the near end so the inside shows.
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L - 0.6, 48, 1, true), kit.mat('f_sarcolemme', '#F8C8CF', { side: THREE.DoubleSide, opacity: 0.28, rough: 0.5 }));
  sl.rotation.z = Math.PI / 2; sl.position.x = -0.3; kit.add('f_sarcolemme', sl);
  kit.add('f_cellule', new THREE.Mesh(new THREE.CylinderGeometry(R * 0.995, R * 0.995, 0.02, 48), kit.mat('f_cellule', K.muscleLight, { opacity: 0.2 })));
  // Myofibrils: striped rods filling the cell.
  const per = 18, segs = 40;
  const fibrils = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < (r ? 6 * r : 1); k++) { const a = (k / Math.max(1, 6 * r)) * Math.PI * 2; fibrils.push([r * 0.17 * Math.cos(a), r * 0.17 * Math.sin(a)]); }
  const dark = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 10), kit.mat('f_myofibrilles', '#B23A4A', { rough: 0.5 }), fibrils.length * segs);
  const light = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 10), kit.mat('f_myofibrilles', '#F6B9C1', { rough: 0.5 }), fibrils.length * segs);
  let n = 0;
  fibrils.forEach(([y, z]) => {
    for (let s = 0; s < segs; s++) {
      const x0 = -L / 2 + s * (L / segs);
      d.rotation.set(0, 0, Math.PI / 2);
      d.position.set(x0 + (L / segs) * 0.3, y, z); d.scale.set(1, (L / segs) * 0.6, 1); d.updateMatrix(); dark.setMatrixAt(n, d.matrix);
      d.position.set(x0 + (L / segs) * 0.8, y, z); d.scale.set(1, (L / segs) * 0.4, 1); d.updateMatrix(); light.setMatrixAt(n, d.matrix);
      n++;
    }
  });
  kit.add('f_myofibrilles', dark); kit.add('f_myofibrilles', light);
  void per;
  // Mitochondria between the myofibrils.
  const mi = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.025, 0.12, 3, 6), kit.mat('f_mito', '#8D6E63', { rough: 0.4 }), 60);
  for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = 0.08 + 0.55 * rnd(i); d.position.set(-L / 2 + rnd(i + 5) * L, r * Math.cos(a), r * Math.sin(a)); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); mi.setMatrixAt(i, d.matrix); }
  kit.add('f_mito', mi);
  // T tubules with their two cisterns, ringing the fibre at the A–I junctions.
  const tm = kit.mat('f_triades', K.tt, { rough: 0.4 }), sm = kit.mat('f_triades', K.sr, { rough: 0.4, opacity: 0.85 });
  for (let k = 0; k < 6; k++) {
    const x = -1.6 + k * 0.62;
    const t = new THREE.Mesh(new THREE.TorusGeometry(R * 0.82, 0.022, 8, 60), tm); t.rotation.y = Math.PI / 2; t.position.x = x; kit.add('f_triades', t);
    [-0.06, 0.06].forEach((dx) => { const c = new THREE.Mesh(new THREE.TorusGeometry(R * 0.82, 0.03, 8, 60), sm); c.rotation.y = Math.PI / 2; c.position.x = x + dx; c.scale.set(1, 1, 0.6); kit.add('f_triades', c); });
  }
  // Nuclei against the membrane.
  const nu = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), kit.mat('f_noyaux', C.nucleus, { rough: 0.5 }), 14);
  for (let i = 0; i < 14; i++) { const a = i * 2.2, x = -1.9 + i * 0.27; d.position.set(x, (R - 0.02) * Math.cos(a), (R - 0.02) * Math.sin(a)); d.rotation.set(a, 0, 0); d.scale.set(0.16, 0.05, 0.07); d.updateMatrix(); nu.setMatrixAt(i, d.matrix); }
  kit.add('f_noyaux', nu);
  // A satellite cell between membrane and basal lamina.
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), kit.mat('f_satellite', '#CE93D8', { rough: 0.5 }));
  sat.scale.set(1.8, 0.45, 0.9); sat.position.set(0.6, -R - 0.03, 0.1); kit.add('f_satellite', sat);
  // The motor end plate: a nerve ending on top.
  const nerve = tube(kit, 'f_plaque', [[0.0, 2.0, -0.2], [0.1, 1.4, -0.1], [-0.05, R + 0.12, 0.0]], 0.05, K.nerve, { rough: 0.4, seg: 30, radial: 8 });
  void nerve;
  const pl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 10), kit.mat('f_plaque', '#FFCA28', { rough: 0.4 }));
  pl.scale.set(1.3, 0.35, 1); pl.position.set(-0.05, R + 0.04, 0); kit.add('f_plaque', pl);
  return {
    view: { pos: [3.6, 1.4, 2.6], target: [0, 0.1, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    tick() {},
    legend() { return null; },
  };
}

// ============================================ LE SARCOMÈRE (×50 000)

export function sarcomere(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const grid = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) grid.push([i * 0.32 + (j % 2 ? 0.16 : 0), j * 0.28]);
  const ZREST = 1.55, ZMIN = 1.05;
  const zL = new THREE.Group(), zR = new THREE.Group(); kit.add('s_z', zL); kit.add('s_z', zR);
  const zm = kit.mat('s_z', K.zdisc, { rough: 0.5 });
  [zL, zR].forEach((z) => { const disc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.1, 1.0), zm); z.add(disc); });
  // Thin filaments ride with each Z disc.
  const am = kit.mat('s_actine', K.actin, { rough: 0.4 });
  const actin = [zL, zR].map((z, side) => {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 6), am, grid.length * 2);
    let n = 0;
    grid.forEach(([y, zz]) => { [[0.16, 0.0], [-0.08, 0.14]].forEach(([dy, dz]) => { d.position.set((side ? -1 : 1) * 0.55, y + dy * 0.5, zz + dz * 0.5); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(n++, d.matrix); }); });
    kit.add('s_actine', im, z);
    return im;
  });
  // Thick filaments in the middle, with heads; the M line joins them.
  const mm = kit.mat('s_myosine', K.myosin, { rough: 0.4 });
  const thick = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 8), mm, grid.length);
  grid.forEach(([y, z], i) => { d.position.set(0, y, z); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); thick.setMatrixAt(i, d.matrix); });
  kit.add('s_myosine', thick);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 5), mm, grid.length * 16);
  let h = 0;
  grid.forEach(([y, z]) => { for (let k = 0; k < 16; k++) { const x = (k < 8 ? -1 : 1) * (0.18 + (k % 8) * 0.075), a = k * 1.3; d.position.set(x, y + 0.06 * Math.cos(a), z + 0.06 * Math.sin(a)); d.scale.setScalar(1); d.updateMatrix(); heads.setMatrixAt(h++, d.matrix); } });
  kit.add('s_myosine', heads);
  const mline = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.95, 0.85), kit.mat('s_m', '#7E57C2', { rough: 0.5, opacity: 0.7 }));
  kit.add('s_m', mline);
  // Titin: a spring from each Z disc to the M line.
  const titin = [zL, zR].map((z, side) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3((side ? -1 : 1) * (t * 1.55), 0.42 + 0.03 * Math.sin(t * 40), 0.36)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.01, 4), kit.mat('s_titine', K.titin, { rough: 0.4 }));
    kit.add('s_titine', m, z);
    return m;
  });
  // The triad at each A–I junction: a T tubule between two cisterns, wrapped over the top.
  const triad = (x) => {
    const g = new THREE.Group(); g.position.x = x; kit.add(null, g);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 14), kit.mat('s_tubuleT', K.tt, { rough: 0.4 }));
    t.rotation.x = Math.PI / 2; t.position.y = 0.62; kit.add('s_tubuleT', t, g);
    [-0.1, 0.1].forEach((dx) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 14), kit.mat('s_citernes', K.sr, { rough: 0.4, opacity: 0.85 })); c.rotation.x = Math.PI / 2; c.position.set(dx, 0.62, 0); kit.add('s_citernes', c, g); });
    return g;
  };
  const triads = [triad(-0.82), triad(0.82)];
  const bandA = word(kit, 'Bande A', [0, -0.75, 0.6], 0.09, '#3949AB');
  const bandI = word(kit, 'Bande I', [-1.3, -0.75, 0.6], 0.09, '#C62828');
  const ca = swarm(kit, null, 50, new THREE.SphereGeometry(0.02, 6, 5), '#FFEE58', { fx: true, glow: 1 });
  let show = null, contr = 0, cNow = 0;
  return {
    view: { pos: [0.5, 0.9, 3.6], target: [0, 0.05, 0] },
    limits: { minDistance: 0.4, maxDistance: 8 },
    param(name, v) { if (name === 'contraction') contr = v; },
    mech(id, s) { show = id ? s : null; if (s === 'calcium') contr = 1; else if (s === 'repos' || s === 'depol') contr = 0; },
    tick(dt, t) {
      cNow = approach(cNow, contr, dt * 1.4);
      const z = ZREST - (ZREST - ZMIN) * ease(cNow);
      zL.position.x = -z; zR.position.x = z;
      triads[0].position.x = -0.82 + 0.0 * cNow; triads[1].position.x = 0.82;
      bandI.position.x = -(z + 0.85) / 2 - 0.05;
      titin.forEach((m, side) => { m.scale.x = z / ZREST; m.position.x = 0; void side; });
      triads.forEach((g) => g.children.forEach((c) => { if (c.material.emissive) c.material.emissive.setRGB(show === 'depol' && c.material.color.getHex() === new THREE.Color(K.tt).getHex() ? 0.4 + 0.3 * Math.sin(t * 8) : 0, show === 'depol' ? 0.15 : 0, 0); }));
      for (let i = 0; i < 50; i++) {
        const u = (t * 0.5 + i / 50) % 1, tr = triads[i % 2];
        d.position.set(tr.position.x + (i % 2 ? -1 : 1) * 0.3 * u, 0.55 - 0.9 * u, -0.4 + 0.8 * rnd(i));
        d.scale.setScalar(show === 'calcium' ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); ca.setMatrixAt(i, d.matrix);
      }
      ca.instanceMatrix.needsUpdate = true;
      void bandA; void actin;
    },
    legend(id, s) {
      if (s === 'calcium') return [['#FFEE58', 'Ca++ libéré']];
      if (s === 'depol') return [[K.tt, 'Dépolarisation dans le tubule T']];
      return null;
    },
  };
}

// ============================================ LA PLAQUE MOTRICE (×5000)

export function plaque(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // The muscle cell's surface below, folded into the junctional invaginations.
  const cell = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 2.0), kit.mat('m_cellule', K.muscleLight, { rough: 0.6 }));
  cell.position.y = -1.0; kit.add('m_cellule', cell);
  const fm = kit.mat('m_replis', '#E9A1AC', { rough: 0.5 });
  for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 1.6), kit.mat(null, '#B85563', { rough: 0.6 })); f.position.set(-1.6 + k * 0.4, -0.55, 0); kit.add('m_replis', f); }
  const crest = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 1.6), fm); crest.position.y = -0.28; kit.add('m_replis', crest);
  const rec = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 8), kit.mat('m_recepteurs', '#26A69A', { rough: 0.4 }), 36);
  for (let i = 0; i < 36; i++) { d.position.set(-1.7 + (i % 9) * 0.4 + 0.2, -0.22, -0.6 + Math.floor(i / 9) * 0.4); d.scale.setScalar(1); d.updateMatrix(); rec.setMatrixAt(i, d.matrix); }
  kit.add('m_recepteurs', rec);
  // The axon and its terminal button above, across the cleft.
  tube(kit, 'm_bouton', [[0, 2.8, -0.2], [0.1, 1.9, -0.1], [0, 1.2, 0]], 0.18, K.nerve, { rough: 0.4, seg: 30, radial: 12 });
  const bouton = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 20), kit.mat('m_bouton', '#FFE082', { rough: 0.4, opacity: 0.45 }));
  bouton.scale.set(1.6, 0.55, 0.9); bouton.position.y = 0.55; kit.add('m_bouton', bouton);
  const ves = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), kit.mat('m_vesicules', '#AED581', { rough: 0.3, coat: 0.5 }), 40);
  const vesAt = [];
  for (let i = 0; i < 40; i++) { const p = new THREE.Vector3(-1.3 + rnd(i) * 2.6, 0.2 + rnd(i + 3) * 0.55, -0.55 + rnd(i + 7) * 1.1); if (p.x * p.x / 2.6 + (p.y - 0.55) * (p.y - 0.55) / 0.3 > 1) p.multiplyScalar(0.8); vesAt.push(p); d.position.copy(p); d.scale.setScalar(1); d.updateMatrix(); ves.setMatrixAt(i, d.matrix); }
  kit.add('m_vesicules', ves);
  const mi = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 0.18, 3, 6), kit.mat('m_bouton', '#8D6E63', { rough: 0.4 }), 5);
  for (let i = 0; i < 5; i++) { d.position.set(-0.8 + i * 0.4, 0.75, -0.2); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); mi.setMatrixAt(i, d.matrix); }
  kit.add('m_bouton', mi);
  const cleft = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.5), kit.mat('m_fente', '#E3F2FD', { opacity: 0.35, rough: 0.2 }));
  cleft.position.y = -0.08; kit.add('m_fente', cleft);
  const ach = swarm(kit, null, 80, new THREE.SphereGeometry(0.03, 6, 5), K.ach, { fx: true, glow: 0.9 });
  const ache = swarm(kit, null, 20, new THREE.SphereGeometry(0.035, 6, 5), '#EF5350', { fx: true, glow: 0.6 });
  let show = null, life = 0;
  return {
    view: { pos: [0.6, 1.4, 4.4], target: [0, 0.0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    mech(id, s) { show = id ? s : null; life = 0; },
    tick(dt, t) {
      life += dt;
      const go = show === 'exocytose' || show === 'liaison' || show === 'hydrolyse';
      // Vesicles fuse with the front of the button and empty into the cleft.
      for (let i = 0; i < 40; i++) {
        const p = vesAt[i];
        const k = go ? Math.min(1, Math.max(0, life * 1.2 - (i % 8) * 0.12)) : 0;
        d.position.set(p.x, p.y - (p.y - 0.02) * ease(k), p.z); d.scale.setScalar(1 - 0.9 * k); d.updateMatrix(); ves.setMatrixAt(i, d.matrix);
      }
      ves.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 80; i++) {
        const u = (t * 0.45 + i / 80) % 1;
        const x = -1.6 + rnd(i) * 3.2, z = -0.6 + rnd(i + 9) * 1.2;
        const y = 0.0 - u * 0.22;
        const vis = show === 'exocytose' || show === 'liaison' ? 1 : show === 'hydrolyse' ? Math.max(0, 1 - life / 3) : 0;
        d.position.set(x, y, z); d.scale.setScalar(vis * (0.6 + 0.4 * Math.sin(Math.PI * u))); d.updateMatrix(); ach.setMatrixAt(i, d.matrix);
      }
      ach.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 20; i++) { d.position.set(-1.7 + (i % 9) * 0.4 + 0.2, -0.17, -0.5 + rnd(i) * 1.0); d.scale.setScalar(show === 'hydrolyse' ? 1 + 0.3 * Math.sin(t * 6 + i) : 0); d.updateMatrix(); ache.setMatrixAt(i, d.matrix); }
      ache.instanceMatrix.needsUpdate = true;
      // The muscle membrane depolarised: a glow running along it.
      const dep = show === 'liaison' ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
      cell.material.emissive.setRGB(0.25 * dep, 0.05 * dep, 0); cell.material.userData.baseEmissive.copy(cell.material.emissive);
      rec.material.emissive.setRGB(0, show === 'liaison' ? 0.5 : 0, show === 'liaison' ? 0.3 : 0);
    },
    legend(id, s) {
      if (s === 'exocytose' || s === 'liaison') return [[K.ach, 'Acétylcholine']];
      if (s === 'hydrolyse') return [['#EF5350', 'Acétylcholinestérase']];
      return null;
    },
  };
}

// ============================================ LE FUSEAU NEUROMUSCULAIRE (×100)

export function fuseau(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const all = new THREE.Group(); kit.add(null, all);
  // Extrafusal fibres around.
  const ex = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 5.2, 16), kit.mat('z_extrafusales', K.muscle, { rough: 0.5 }), 8);
  [[0, 0.8, -0.3], [0, -0.8, -0.3], [0, 0.55, 0.7], [0, -0.6, 0.75], [0, 0.0, -0.9], [0, 1.1, 0.35], [0, -1.15, 0.2], [0, 0.15, 1.0]].forEach((p, i) => { d.position.set(...p); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); ex.setMatrixAt(i, d.matrix); });
  kit.add('z_extrafusales', ex, all);
  // The capsule: a spindle, see-through.
  const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new THREE.Vector2(0.02 + 0.42 * Math.pow(Math.sin(Math.PI * t), 1.2), (t - 0.5) * 4.0)); }
  const cap = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), kit.mat('z_capsule', '#E1F5FE', { opacity: 0.3, side: THREE.DoubleSide, rough: 0.3 }));
  cap.rotation.z = Math.PI / 2; kit.add('z_capsule', cap, all);
  // Intrafusal fibres: one with a nuclear bag, two with a nuclear chain.
  const im = kit.mat('z_intrafusales', K.muscleLight, { rough: 0.5 }), nm = kit.mat('z_intrafusales', C.nucleus, { rough: 0.5 });
  [[0.1, 0.0, 'bag'], [-0.12, 0.1, 'chain'], [0.0, -0.13, 'chain']].forEach(([y, z, kind]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 12), im); f.rotation.z = Math.PI / 2; f.position.set(0, y, z); kit.add('z_intrafusales', f, all);
    if (kind === 'bag') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), im); b.scale.set(2.2, 1, 1); b.position.set(0, y, z); kit.add('z_intrafusales', b, all); for (let k = 0; k < 8; k++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), nm); n.position.set(-0.15 + (k % 4) * 0.1, y + (k < 4 ? 0.05 : -0.05), z + 0.06); kit.add('z_intrafusales', n, all); } }
    else for (let k = 0; k < 7; k++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), nm); n.position.set(-0.3 + k * 0.1, y, z + 0.04); kit.add('z_intrafusales', n, all); }
  });
  // The Ia afferent spiralling round the middle, and its nerve away.
  const spiral = []; for (let i = 0; i <= 80; i++) { const x = -0.45 + i * 0.011, a = i * 0.7; spiral.push([x, 0.0 + 0.17 * Math.cos(a), 0.0 + 0.17 * Math.sin(a)]); }
  tube(kit, 'z_sensitives', spiral, 0.016, K.nerve, { rough: 0.4, parent: all, seg: 200, radial: 5 });
  const ia = tube(kit, 'z_sensitives', [[0.0, 0.17, 0.0], [0.1, 0.9, 0.4], [0.3, 1.8, 0.8], [0.5, 2.6, 1.0]], 0.035, K.nerve, { rough: 0.4, parent: all, seg: 40, radial: 8 }).curve;
  // Gamma motor endings at the poles.
  const gm = kit.mat('z_gamma', '#EF6C00', { rough: 0.4 });
  [-1.3, 1.3].forEach((x) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), gm); p.scale.set(1.5, 0.5, 1); p.position.set(x, 0.12, 0); kit.add('z_gamma', p, all); });
  tube(kit, 'z_gamma', [[-1.3, 0.14, 0], [-1.0, 0.9, 0.3], [-0.6, 1.8, 0.6], [-0.4, 2.6, 0.8]], 0.022, null, { material: gm, parent: all, seg: 30, radial: 6 });
  // Free endings near the fibres.
  tube(kit, 'z_libres', [[1.8, 1.2, 0.6], [1.6, 0.95, 0.5], [1.65, 0.75, 0.45], [1.5, 0.6, 0.3]], 0.012, '#FFE082', { rough: 0.4, parent: all, seg: 20, radial: 4 });
  // The tendon at the right end, with a Golgi tendon organ.
  const tendon = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 1.6, 28), kit.mat(null, '#F5F5F5', { rough: 0.6 }));
  tendon.rotation.z = Math.PI / 2; tendon.position.x = 3.4; kit.add(null, tendon, all);
  const golgi = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), kit.mat('z_golgi', '#B2EBF2', { opacity: 0.5, rough: 0.3 }));
  golgi.scale.set(2.2, 1, 1); golgi.position.set(2.95, 0.6, 0.5); kit.add('z_golgi', golgi, all);
  const gn = kit.mat('z_golgi', K.nerve, { rough: 0.4 });
  for (let k = 0; k < 5; k++) tube(kit, 'z_golgi', [[2.75 + k * 0.1, 0.62, 0.5], [2.8 + k * 0.08, 0.7 + 0.05 * (k % 2), 0.55], [2.85 + k * 0.1, 0.6, 0.45]], 0.01, null, { material: gn, parent: all, seg: 8, radial: 4 });
  const gNerve = tube(kit, 'z_golgi', [[2.95, 0.68, 0.5], [2.8, 1.4, 0.8], [2.6, 2.4, 1.0]], 0.03, null, { material: gn, parent: all, seg: 30, radial: 6 }).curve;
  const spikes = flow(kit, 20, 0.04, '#FFEB3B', { curves: [ia], speed: 0.9, on: false, glow: 1 });
  const gSpikes = flow(kit, 14, 0.04, '#FFEB3B', { curves: [gNerve], speed: 0.9, on: false, glow: 1 });
  let show = null, st = 0;
  return {
    view: { pos: [0.8, 1.6, 6.0], target: [0.6, 0.3, 0] },
    limits: { minDistance: 0.4, maxDistance: 12 },
    mech(id, s) { show = id ? s : null; spikes.on = s === 'influx' || s === 'etire'; gSpikes.on = s === 'golgi'; },
    tick(dt, t) {
      st = approach(st, show === 'etire' || show === 'influx' ? 1 : 0, dt * 1.5);
      all.scale.x = 1 + 0.12 * st * (0.5 + 0.5 * Math.sin(t * 1.5));
      spikes.speed = 0.5 + 1.0 * st; spikes.tick(dt); gSpikes.tick(dt);
    },
    legend(id, s) { return s === 'influx' || s === 'etire' || s === 'golgi' ? [['#FFEB3B', 'Influx sensitif']] : null; },
  };
}

// ============================================ LE MUSCLE LISSE (×1000)

export function lisse(kit) {
  const { THREE } = kit;
  const cells = [];
  const prof = []; for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(Math.max(0.003, 0.22 * Math.pow(Math.sin(Math.PI * t), 1.3)), (t - 0.5) * 2.4)); }
  const geo = new THREE.LatheGeometry(prof, 18);
  const cm = kit.mat('l_cellule', '#F2A7B3', { rough: 0.55, opacity: 0.8 });
  const nm = kit.mat('l_noyau', C.nucleus, { rough: 0.5 });
  const dm = kit.mat('l_corps', '#4E342E', { rough: 0.4 });
  const fm = kit.mat('l_filaments', '#C62828', { rough: 0.4 });
  const d = dummyOf(THREE);
  let i = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const g = new THREE.Group();
    g.position.set(-1.6 + c * 1.05 + (r % 2) * 0.5, -0.5 + r * 0.42, (rnd(i) - 0.5) * 0.4);
    g.rotation.z = Math.PI / 2;
    kit.add(null, g);
    const body = new THREE.Mesh(geo, cm); kit.add('l_cellule', body, g);
    const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.45, 4, 10), nm); kit.add('l_noyau', n, g);
    const dense = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 6, 5), dm, 10);
    for (let k = 0; k < 10; k++) { const y = -0.8 + (k / 9) * 1.6, rr = 0.15 * Math.sin(Math.PI * (y / 2.4 + 0.5)); d.position.set(rr * Math.cos(k * 2.4), y, rr * Math.sin(k * 2.4)); d.scale.setScalar(1); d.updateMatrix(); dense.setMatrixAt(k, d.matrix); }
    kit.add('l_corps', dense, g);
    for (let k = 0; k < 3; k++) { const a = k * 2.1; tube(kit, 'l_filaments', [[0.12 * Math.cos(a), -0.8, 0.12 * Math.sin(a)], [-0.1 * Math.cos(a), 0, -0.1 * Math.sin(a)], [0.12 * Math.cos(a + 1), 0.8, 0.12 * Math.sin(a + 1)]], 0.008, null, { material: fm, parent: g, seg: 16, radial: 4 }); }
    cells.push({ g, n, phase: c * 0.4 + r * 0.25 });
    i++;
  }
  const nx = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), kit.mat('l_nexus', '#43A047', { rough: 0.4 }), 10);
  for (let k = 0; k < 10; k++) { const a = cells[k].g.position, b = cells[k + 1].g.position; d.position.lerpVectors(a, b, 0.5); d.scale.setScalar(1); d.updateMatrix(); nx.setMatrixAt(k, d.matrix); }
  kit.add('l_nexus', nx);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.8, 0.04), kit.mat('l_basale', '#D1C4E9', { opacity: 0.25, rough: 0.5 }));
  bl.position.set(0, -0.1, -0.45); kit.add('l_basale', bl);
  const myo = swarm(kit, null, 60, new THREE.SphereGeometry(0.02, 6, 5), '#5C6BC0', { fx: true, glow: 0.6 });
  let show = null, contr = 0, cNow = 0, life = 0;
  return {
    view: { pos: [0.4, 0.6, 4.4], target: [0, -0.05, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    param(name, v) { if (name === 'contraction') contr = v; },
    mech(id, s) { show = id ? s : null; life = 0; if (s === 'contracte') contr = 1; else if (s === 'repos' || s === 'polymerise') contr = 0; },
    tick(dt, t) {
      life += dt;
      cNow = approach(cNow, contr, dt * 1.2);
      cells.forEach(({ g, n, phase }) => {
        // A wave from cell to cell when the excitation spreads through the nexus.
        const wave = show === 'onde' ? Math.max(0, Math.sin(t * 2 - phase * 3)) : 0;
        const k = Math.max(ease(cNow), wave * 0.8);
        g.scale.set(1 + 0.6 * k, 1 - 0.55 * k, 1 + 0.6 * k);
        n.rotation.y = k * 3.0; n.scale.set(1 + 0.4 * k, 1 - 0.3 * k, 1 + 0.4 * k);
      });
      for (let j = 0; j < 60; j++) { const c = cells[j % cells.length].g; d.position.copy(c.position).add(new THREE.Vector3((rnd(j) - 0.5) * 0.9, (rnd(j + 1) - 0.5) * 0.2, (rnd(j + 2) - 0.5) * 0.2)); d.scale.setScalar(show === 'polymerise' ? Math.min(1, life / 2) * (0.7 + 0.3 * Math.sin(t * 5 + j)) : 0); d.updateMatrix(); myo.setMatrixAt(j, d.matrix); }
      myo.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) { return s === 'polymerise' ? [['#5C6BC0', 'Myosine qui se polymérise']] : s === 'onde' ? [['#43A047', 'Nexus']] : null; },
  };
}

// ============================================ LE MUSCLE CARDIAQUE (×400)

export function cardiaque(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const cells = [];
  const cm = kit.mat('c_cellule', K.muscle, { rough: 0.5 });
  const sm = kit.mat('c_cellule', '#B23A4A', { rough: 0.5 });
  const nm = kit.mat('c_noyau', C.nucleus, { rough: 0.5 });
  const dm = kit.mat('c_disques', '#263238', { rough: 0.4 });
  const tm = kit.mat('c_diades', '#FFB74D', { rough: 0.4 });
  const rows = [-0.9, 0, 0.9];
  const cellAt = (x, y, len, nodal = false) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); kit.add(null, g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, len, 20), nodal ? kit.mat('c_nodal', '#F6E3E6', { rough: 0.5 }) : cm);
    body.rotation.z = Math.PI / 2; kit.add(nodal ? 'c_nodal' : 'c_cellule', body, g);
    if (!nodal) {
      const st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.243, 0.243, 0.03, 20), sm, Math.floor(len / 0.12));
      for (let k = 0; k < st.count; k++) { d.position.set(-len / 2 + 0.06 + k * 0.12, 0, 0); d.rotation.set(0, 0, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); st.setMatrixAt(k, d.matrix); }
      kit.add('c_cellule', st, g);
      const tt = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 30), tm); tt.rotation.y = Math.PI / 2; tt.position.x = 0.3; kit.add('c_diades', tt, g);
    }
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), nm); n.scale.set(1.8, 0.8, 0.8); n.position.z = 0.15; kit.add(nodal ? 'c_nodal' : 'c_noyau', n, g);
    cells.push({ g, x, y, nodal });
    return g;
  };
  // Three rows of cells, end to end, joined by stepped intercalated discs.
  rows.forEach((y, r) => {
    let x = -2.6;
    for (let k = 0; k < 4; k++) {
      const len = 1.15 + 0.2 * rnd(r * 4 + k);
      if (r === 1 && k === 0) cellAt(x + len / 2, y, len, true); else cellAt(x + len / 2, y, len);
      x += len;
      if (k < 3) {
        const disc = new THREE.Group(); disc.position.set(x, y, 0); kit.add('c_disques', disc);
        for (let s = 0; s < 4; s++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.5), dm); b.position.set((s % 2) * 0.06, -0.19 + s * 0.13, 0); disc.add(b); }
        kit.add('c_disques', disc);
      }
    }
  });
  // Branches between rows.
  [[-1.4, -0.9, -0.8, 0], [0.4, 0, 1.0, 0.9], [-0.3, 0.9, 0.3, 0], [1.3, -0.9, 1.9, 0]].forEach(([x1, y1, x2, y2]) => {
    tube(kit, 'c_cellule', [[x1, y1, 0], [(x1 + x2) / 2, (y1 + y2) / 2, 0.05], [x2, y2, 0]], 0.13, null, { material: cm, seg: 20, radial: 12 });
  });
  // Connective tissue and capillaries between the rows.
  const ct = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.5), kit.mat('c_conjonctif', '#F6DCCF', { opacity: 0.25, rough: 0.8 }));
  ct.position.z = -0.35; kit.add('c_conjonctif', ct);
  const capm = kit.mat('c_conjonctif', '#E53935', { rough: 0.4 });
  [-0.45, 0.45].forEach((y) => tube(kit, 'c_conjonctif', [[-2.8, y, -0.1], [0, y + 0.05, -0.15], [2.8, y, -0.1]], 0.05, null, { material: capm, seg: 30, radial: 8 }));
  let show = null;
  return {
    view: { pos: [0.5, 0.8, 5.0], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    mech(id, s) { show = id ? s : null; },
    tick(dt, t) {
      // A beat: from the nodal cell, the wave runs along the rows.
      const beat = show === 'onde' || show === 'nodal';
      cells.forEach(({ g, x, nodal }) => {
        const ph = (t * 1.2 - (x + 2.6) * 0.35) % 1;
        const k = beat ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, ph * 3)))) : 0;
        g.scale.set(1 - 0.12 * k, 1 + 0.1 * k, 1 + 0.1 * k);
        if (nodal) g.children[0].material.emissive.setRGB(show === 'nodal' ? 0.35 + 0.3 * Math.sin(t * 7) : 0, show === 'nodal' ? 0.1 : 0, 0);
      });
    },
    legend() { return null; },
  };
}

export const SCENES = { muscle, fibre, sarcomere, plaque, fuseau, lisse, cardiaque };
