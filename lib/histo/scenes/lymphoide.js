// The scenes of Le système lymphoïde, drawn from code to Pr Chakroun's
// description (lib/histo/systems/lymphoide.js): the organs in a body, a
// lymphoid follicle, a thymic lobule, a lymph node, and the spleen.
// Schematic, and said to be so on the screen.

import { approach, tube, swarm, dummyOf, word, flow, exchange, swept } from './common.js';

const rnd = (i) => { const x = Math.sin(i * 61.73) * 43758.5453; return x - Math.floor(x); };
const C = {
  lymph: '#AED581', node: '#F48FB1', thymus: '#F8BBD0', spleen: '#8E3A4A', marrow: '#C62828', bone: '#ECEFF1',
  small: '#4527A0', big: '#B39DDB', T: '#78909C', fdc: '#FFFFFF', art: '#E53935', vein: '#3F6FD8', sinus: '#B3E5FC',
};

/** Cells as an instanced cloud: positions and per-cell colours handed in. */
function cloud(kit, part, list, r, color) {
  const { THREE } = kit;
  const im = swarm(kit, part, list.length, new THREE.IcosahedronGeometry(1, 1), color, { glow: 0.05 });
  const d = dummyOf(THREE);
  list.forEach((c, i) => { d.position.copy(c.p); d.scale.setScalar(c.r ?? r); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (c.c) im.setColorAt(i, new THREE.Color(c.c)); });
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  return im;
}

/** Points filling a ball (or a shell of it), the front cut away. */
function ball(n, centre, rMin, rMax, seed, cut = 0.05) {
  const out = [];
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const u = rnd(seed + i), v = rnd(seed + i + 0.5), w = rnd(seed + i + 0.25);
    const r = Math.cbrt(rMin ** 3 + w * (rMax ** 3 - rMin ** 3));
    const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
    const p = { x: r * Math.sin(ph) * Math.cos(th), y: r * Math.cos(ph), z: r * Math.sin(ph) * Math.sin(th) };
    if (p.z > cut * rMax) continue;
    out.push({ x: centre.x + p.x, y: centre.y + p.y, z: centre.z + p.z, r });
  }
  return out;
}

// ============================================= LES ORGANES (×1)

export function organes(kit) {
  const { THREE } = kit;
  const O = { rough: 0.5, coat: 0.45 };
  // A faint body to place the organs in.
  const ghost = kit.mat(null, '#B0BEC5', { opacity: 0.08, side: THREE.DoubleSide, rough: 0.4 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.6, 8, 20), ghost); torso.position.y = 0.6; kit.add(null, torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), ghost); head.position.y = 2.15; kit.add(null, head);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.3, 6, 14), ghost); leg.position.set(s * 0.25, -1.0, 0); kit.add(null, leg); }

  // ---- bone marrow: a femur cut open, red inside
  {
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 1.1, 20, 1, true, 0, Math.PI * 1.2), kit.mat('o_moelle', C.bone, { side: THREE.DoubleSide, rough: 0.4 }));
    bone.position.set(-0.25, -0.95, 0.05); bone.rotation.y = -Math.PI * 0.1;
    kit.add('o_moelle', bone);
    const marrow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 1.06, 16), kit.mat('o_moelle', C.marrow, { rough: 0.6 }));
    marrow.position.copy(bone.position);
    kit.add('o_moelle', marrow);
  }
  // ---- the thymus, two lobes over the heart
  {
    const m = kit.mat('o_thymus', C.thymus, O);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), m); l.scale.set(0.8, 1.6, 0.6); l.position.set(s * 0.07, 1.42, 0.25); kit.add('o_thymus', l); }
  }
  // ---- the spleen
  {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), kit.mat('o_rate', C.spleen, O));
    sp.scale.set(0.7, 1.2, 0.5); sp.position.set(0.38, 0.8, -0.05); sp.rotation.z = 0.5;
    kit.add('o_rate', sp);
  }
  // ---- lymphatics and their nodes
  const lm = kit.mat('o_lymphatiques', C.lymph, O);
  const paths = [
    [[-0.25, -0.45, 0.15], [-0.15, 0.0, 0.15], [-0.05, 0.4, 0.1], [0, 1.0, 0.05], [0, 1.7, 0.05]],
    [[0.25, -0.45, 0.15], [0.12, 0.0, 0.15], [0.03, 0.4, 0.1]],
    [[-0.5, 1.3, 0.05], [-0.3, 1.5, 0.05], [-0.08, 1.75, 0.05]],
    [[0.5, 1.3, 0.05], [0.3, 1.5, 0.05], [0.08, 1.75, 0.05]],
    [[-0.12, 1.95, 0.12], [0, 1.8, 0.08], [0.12, 1.95, 0.12]],
  ];
  const curves = paths.map((p) => tube(kit, 'o_lymphatiques', p, 0.012, null, { material: lm, seg: 40, radial: 6 }).curve);
  const nodeAt = [[-0.25, -0.45, 0.15], [0.25, -0.45, 0.15], [-0.5, 1.3, 0.05], [0.5, 1.3, 0.05], [-0.12, 1.95, 0.12], [0.12, 1.95, 0.12], [-0.05, 0.4, 0.12], [0.06, 0.25, 0.14]];
  const nm = kit.mat('o_ganglions', C.node, O);
  nodeAt.forEach((p) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), nm); n.scale.set(1.3, 0.9, 0.9); n.position.set(...p); kit.add('o_ganglions', n); });
  // ---- MALT: tonsils at the throat, Peyer's patches on a loop of gut
  {
    const mm = kit.mat('o_malt', '#CE93D8', O);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mm); t.scale.set(0.8, 1.3, 0.8); t.position.set(s * 0.05, 2.0, 0.22); kit.add('o_malt', t); }
    const gut = tube(kit, null, [[-0.25, 0.25, 0.2], [0, 0.15, 0.28], [0.25, 0.25, 0.2], [0.2, 0.05, 0.22], [-0.2, 0.05, 0.22]], 0.04, '#EFB38A', O);
    for (const t of [0.2, 0.55, 0.85]) { const pp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), mm); pp.position.copy(gut.curve.getPointAt(t)).add(new THREE.Vector3(0, 0, 0.04)); kit.add('o_malt', pp); }
  }

  // ---- the cells' journeys
  const marrowOut = new THREE.Vector3(-0.25, -0.5, 0.1);
  const toThymus = new THREE.CatmullRomCurve3([marrowOut, new THREE.Vector3(-0.15, 0.3, 0.2), new THREE.Vector3(-0.07, 1.42, 0.3)]);
  const thymusOut = nodeAt.slice(2, 6).map((p) => new THREE.CatmullRomCurve3([new THREE.Vector3(0.07, 1.42, 0.3), new THREE.Vector3((p[0] + 0.07) / 2, (p[1] + 1.42) / 2 + 0.1, 0.25), new THREE.Vector3(...p)]));
  const toB = [nodeAt[0], nodeAt[1], nodeAt[6], [0.38, 0.8, -0.05]].map((p) => new THREE.CatmullRomCurve3([marrowOut, new THREE.Vector3((p[0] - 0.25) / 2, (p[1] - 0.5) / 2 + 0.2, 0.25), new THREE.Vector3(...p)]));
  const preT = flow(kit, 30, 0.022, '#9575CD', { curves: [toThymus], speed: 0.35, on: false, glow: 0.8 });
  const matureT = flow(kit, 40, 0.022, '#7E57C2', { curves: thymusOut, speed: 0.35, on: false, glow: 0.8 });
  const B = flow(kit, 40, 0.022, '#66BB6A', { curves: toB, speed: 0.35, on: false, glow: 0.8 });
  const lymph = flow(kit, 80, 0.016, '#DCEDC8', { curves, speed: 0.3, on: false, glow: 0.8 });
  const stem = exchange(kit, 30, 0.02, '#FFCDD2', { glow: 0.8 });

  return {
    view: { pos: [0.3, 0.55, 6.6], target: [0, 0.45, 0] },
    limits: { minDistance: 1, maxDistance: 10 },
    anchors: {
      o_moelle: [-0.42, -1.1, 0.15], o_thymus: [0.2, 1.5, 0.3], o_ganglions: [0.56, 1.36, 0.1], o_lymphatiques: [-0.15, 0.7, 0.12],
      o_rate: [0.55, 0.75, 0.0], o_malt: [0.32, 0.18, 0.25],
    },
    mech(id, s) {
      const on = id === 'organes' ? s : null;
      stem.sources = on === 'moelle' ? [{ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(-0.25, -1.4, 0.05), new THREE.Vector3(-0.25, -0.5, 0.05)]), a: 0, b: 1, out: 1, reach: 0.15 }] : [];
      preT.on = on === 'thymus';
      matureT.on = on === 'thymus' || on === 'recirculation';
      B.on = on === 'b' || on === 'recirculation';
      lymph.on = on === 'recirculation';
    },
    tick(dt) { preT.tick(dt); matureT.tick(dt); B.tick(dt); lymph.tick(dt); stem.tick(dt); },
    legend(id, s) {
      if (id !== 'organes') return null;
      if (s === 'moelle') return [['#FFCDD2', 'Cellules souches']];
      const L = [];
      if (s === 'thymus' || s === 'recirculation') L.push(['#9575CD', 'Lymphocytes T']);
      if (s === 'b' || s === 'recirculation') L.push(['#66BB6A', 'Lymphocytes B']);
      if (s === 'recirculation') L.push(['#DCEDC8', 'Lymphe']);
      return L;
    },
  };
}

// ============================================ LE FOLLICULE (×400)

export function follicule(kit) {
  const { THREE } = kit;
  const O = new THREE.Vector3(0, 0, 0);
  // The B follicle: centre, mantle (thicker on the outer side, up here), FDC.
  const inner = ball(260, O, 0, 0.62, 1).map((p) => ({ p: new THREE.Vector3(p.x, p.y, p.z), r: 0.045 }));
  const mantle = ball(380, O, 0.62, 1.0, 900).map((p) => ({ p: new THREE.Vector3(p.x, p.y + (p.y > 0 ? 0.12 : 0), p.z), r: 0.035 }));
  const tZone = ball(260, O, 1.12, 1.6, 3000).map((p) => ({ p: new THREE.Vector3(p.x, p.y, p.z), r: 0.038 }));
  const centreIm = cloud(kit, 'f_centre', inner, 0.04, '#ffffff');
  cloud(kit, 'f_manteau', mantle, 0.035, C.small);
  cloud(kit, 'f_zoneT', tZone, 0.038, C.T);
  // FDC: white star cells woven through the follicle.
  const fdcMat = kit.mat('f_cdf', C.fdc, { rough: 0.4, emissive: '#202020' });
  const fdcs = [];
  for (let k = 0; k < 9; k++) {
    const c = new THREE.Vector3((rnd(k) - 0.5) * 1.0, (rnd(k + 1) - 0.5) * 1.0, -Math.abs(rnd(k + 2)) * 0.6);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), fdcMat));
    for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2; const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.18, 3, 5), fdcMat); arm.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0); arm.rotation.z = a + Math.PI / 2; g.add(arm); }
    g.position.copy(c); g.rotation.set(rnd(k) * 3, rnd(k + 5) * 3, 0);
    kit.add('f_cdf', g);
    fdcs.push(c);
  }
  // Reticular fibres in the background.
  const rm = kit.mat('f_trame', '#BCAAA4', { rough: 0.6 });
  for (let k = 0; k < 10; k++) {
    tube(kit, 'f_trame', Array.from({ length: 6 }, (_, i) => [-1.7 + i * 0.68, -1.4 + k * 0.3 + 0.1 * Math.sin(i + k), -1.1]), 0.006, null, { material: rm, seg: 40, radial: 4 });
  }
  word(kit, 'Zone T', [1.35, 1.25, 0.2], 0.08);

  let s = 0, sTo = 0, show = null;
  const small = new THREE.Color(C.small), big = new THREE.Color('#E1D5F5');
  const d = dummyOf(THREE);
  const layout = () => {
    inner.forEach((c, i) => {
      d.position.copy(c.p).multiplyScalar(1 + 0.12 * s); d.scale.setScalar(0.034 + 0.03 * s); d.updateMatrix(); centreIm.setMatrixAt(i, d.matrix);
      centreIm.setColorAt(i, small.clone().lerp(big, s));
    });
    centreIm.instanceMatrix.needsUpdate = true;
    if (centreIm.instanceColor) centreIm.instanceColor.needsUpdate = true;
  };
  layout();
  const antigen = flow(kit, 30, 0.02, '#FFEB3B', { curves: fdcs.map((c) => new THREE.CatmullRomCurve3([c.clone().multiplyScalar(3).setZ(0.4), c.clone().multiplyScalar(1.6), c])), speed: 0.3, on: false, glow: 0.9 });
  const antibody = exchange(kit, 50, 0.022, '#80CBC4', { glow: 0.9 });

  return {
    view: { pos: [0.4, 0.3, 4.8], target: [0, 0, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: { f_centre: [0.1, -0.1, 0.1], f_manteau: [0.0, 1.0, 0.1], f_cdf: fdcs[0].toArray(), f_zoneT: [-1.3, -0.7, 0.1], f_trame: [0.8, -1.2, -1.05] },
    mech(id, st) {
      show = id === 'follicule' ? st : null;
      sTo = show === 'primaire' || show === 'antigene' ? 0 : show ? 1 : sTo;
      antigen.on = show === 'antigene';
      antibody.sources = show === 'plasmocytes' ? [{ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(-0.4, -0.3, 0), new THREE.Vector3(0.4, 0.3, 0)]), a: 0, b: 1, out: 1, reach: 1.4, dir: () => new THREE.Vector3(rnd(Math.random()) - 0.5, rnd(Math.random()) - 0.5, 0.6) }] : [];
    },
    tick(dt) {
      if (Math.abs(s - sTo) > 0.002) { s = approach(s, sTo, dt * 0.8); layout(); }
      antigen.tick(dt); antibody.tick(dt);
    },
    legend(id, st) {
      if (id !== 'follicule') return null;
      if (st === 'antigene') return [['#FFEB3B', 'Antigène']];
      if (st === 'plasmocytes') return [['#80CBC4', 'Anticorps']];
      return [[C.small, 'Petits lymphocytes B'], ['#E1D5F5', 'Lymphocytes activés']];
    },
  };
}

// ============================================ LE LOBULE THYMIQUE (×100)

export function thymus(kit) {
  const { THREE } = kit;
  const O = new THREE.Vector3(0, 0, 0);
  const RM = 0.55, RC = 1.0;
  // Capsule and the septa bounding the lobule.
  const cap = new THREE.Mesh(new THREE.SphereGeometry(RC + 0.05, 36, 24, Math.PI, Math.PI), kit.mat('t_capsule', '#F3D2C6', { side: THREE.DoubleSide, rough: 0.6 }));
  kit.add('t_capsule', cap);
  // Cortex: dense, dark; medulla: pale, sparse.
  const cortex = ball(900, O, RM + 0.04, RC, 10).map((p) => ({ p: new THREE.Vector3(p.x, p.y, p.z), r: 0.03 }));
  const medulla = ball(160, O, 0, RM, 4000).map((p) => ({ p: new THREE.Vector3(p.x, p.y, p.z), r: 0.028 }));
  cloud(kit, 't_cortex', cortex, 0.03, '#3949AB');
  cloud(kit, 't_medulla', medulla, 0.028, '#9FA8DA');
  // The epithelial network: star cells joined by their processes.
  const epiMat = kit.mat('t_epitheliocytes', '#FFF8E1', { rough: 0.4, emissive: '#1A1500' });
  const epiAt = ball(40, O, 0.1, 0.95, 7000).map((p) => new THREE.Vector3(p.x, p.y, p.z));
  epiAt.forEach((p, k) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), epiMat); b.position.copy(p); kit.add('t_epitheliocytes', b);
    const q = epiAt[(k * 7 + 3) % epiAt.length];
    if (q.distanceTo(p) < 0.6) tube(kit, 't_epitheliocytes', [p.toArray(), p.clone().lerp(q, 0.5).add(new THREE.Vector3(0.02, 0.02, 0)).toArray(), q.toArray()], 0.006, null, { material: epiMat, seg: 12, radial: 4 });
  });
  // Hassall's corpuscles: concentric onions in the medulla.
  const hm = kit.mat('t_hassall', '#F48FB1', { rough: 0.5 });
  const hc = kit.mat('t_hassall', '#FFF59D', { rough: 0.4 });
  [[0.15, 0.1, -0.15], [-0.2, -0.15, -0.1], [0.05, -0.3, -0.25]].forEach(([x, y, z]) => {
    for (let k = 0; k < 3; k++) {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.05 + k * 0.03, 16, 12), k ? hm : hc);
      sh.material = k === 0 ? hc : kit.mat('t_hassall', '#F48FB1', { rough: 0.5, opacity: 0.45 });
      sh.position.set(x, y, z);
      kit.add('t_hassall', sh);
    }
  });
  // Macrophages under the capsule.
  const macroAt = [];
  const mac = kit.mat('t_macrophages', '#8D6E63', { rough: 0.6 });
  for (let k = 0; k < 6; k++) {
    const a = Math.PI * (0.15 + k * 0.14), p = new THREE.Vector3(Math.cos(a) * 0.9, Math.sin(a) * 0.9 - 0.1, -0.15);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 1), mac); m.position.copy(p); m.scale.set(1.3, 0.9, 1); kit.add('t_macrophages', m);
    macroAt.push(p);
  }
  // Vessels at the cortico-medullary junction: arteriole in, the post-capillary venule.
  const art = tube(kit, 't_veinules', [[0.85, -0.85, -0.1], [0.45, -0.45, -0.1], [RM * 0.9, 0, -0.1], [0.2, 0.52, -0.1], [-0.3, 0.48, -0.1]], 0.025, C.art, { rough: 0.4 });
  const ven = tube(kit, 't_veinules', [[-0.85, -0.85, -0.05], [-0.45, -0.45, -0.05], [-RM * 0.95, 0.05, -0.05], [-0.4, 0.4, -0.05]], 0.035, '#5C6BC0', { rough: 0.4 });
  // Cortical capillaries with their sheath: the blood-thymus barrier.
  const barMat = kit.mat('t_barriere', '#FFCC80', { rough: 0.4, opacity: 0.7 });
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * (0.25 + k * 0.17);
    tube(kit, 't_barriere', [[Math.cos(a) * 0.58, Math.sin(a) * 0.58, -0.1], [Math.cos(a + 0.08) * 0.78, Math.sin(a + 0.08) * 0.78, -0.08], [Math.cos(a) * 0.96, Math.sin(a) * 0.96, -0.1]], 0.02, null, { material: barMat, seg: 20, radial: 6 });
  }
  word(kit, 'Cortex', [-0.82, 0.75, 0.2], 0.07);
  word(kit, 'Médullaire', [0.0, -0.05, 0.25], 0.07);

  // ---- the thymocyte's road: venule → outer cortex → deep cortex → medulla → out
  const jIn = new THREE.Vector3(-RM, 0.05, -0.05);
  const roads = [0, 1, 2, 3, 4].map((k) => {
    const a = Math.PI * (0.2 + k * 0.15);
    const outer = new THREE.Vector3(Math.cos(a) * 0.93, Math.sin(a) * 0.93 - 0.05, 0);
    return { inC: new THREE.CatmullRomCurve3([jIn, new THREE.Vector3(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.05), outer]), downC: new THREE.CatmullRomCurve3([outer, new THREE.Vector3(Math.cos(a + 0.1) * 0.75, Math.sin(a + 0.1) * 0.75, 0.05), new THREE.Vector3(Math.cos(a) * (RM + 0.02), Math.sin(a) * (RM + 0.02), 0.05)]) };
  });
  const entering = flow(kit, 30, 0.035, '#FFB74D', { curves: roads.map((r) => r.inC), speed: 0.3, on: false, glow: 0.8 });
  const migrating = flow(kit, 60, 0.03, '#BA68C8', { curves: roads.map((r) => r.downC), speed: 0.25, on: false, glow: 0.8 });
  const dying = flow(kit, 40, 0.028, '#9E9E9E', { curves: roads.map((r, k) => new THREE.CatmullRomCurve3([r.downC.getPointAt(1), r.downC.getPointAt(0.5).add(new THREE.Vector3(0, 0, 0.1)), macroAt[k % macroAt.length]])), speed: 0.3, on: false, glow: 0.2 });
  const leaving = flow(kit, 8, 0.035, '#66BB6A', { curves: [new THREE.CatmullRomCurve3([new THREE.Vector3(0.1, 0.4, 0.1), new THREE.Vector3(0, 0, 0.1), new THREE.Vector3(-0.3, -0.2, 0), ven.curve.getPointAt(0.4)]), ven.curve], speed: 0.3, on: false, glow: 0.9 });
  const blocked = exchange(kit, 30, 0.02, '#FFEB3B', { glow: 0.9 });
  const blast = swarm(kit, null, 40, new THREE.IcosahedronGeometry(0.045, 1), '#FFB74D', { glow: 0.5 });
  const d = dummyOf(THREE);
  let show = null;

  return {
    view: { pos: [0.3, 0.2, 4.6], target: [0, 0, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: {
      t_capsule: [0.0, 1.08, 0.05], t_cortex: [0.75, 0.45, 0.1], t_medulla: [0.15, -0.35, 0.1], t_epitheliocytes: epiAt[3].toArray(),
      t_hassall: [0.15, 0.1, -0.05], t_macrophages: macroAt[2].toArray(), t_veinules: [-0.62, 0.05, 0.05], t_barriere: [0.42, 0.66, 0.0],
    },
    mech(id, s) {
      show = id === 'selection' ? s : null;
      entering.on = show === 'entree' || show === 'proliferation';
      migrating.on = show === 'migration' || show === 'selection';
      dying.on = show === 'selection';
      leaving.on = show === 'sortie';
      blocked.sources = show === 'barriere' ? [{ curve: art.curve, a: 0.3, b: 0.9, out: 1, reach: 0.15 }] : [];
    },
    tick(dt, t) {
      entering.tick(dt); migrating.tick(dt); dying.tick(dt); leaving.tick(dt); blocked.tick(dt);
      // Blasts dividing in the outer cortex.
      for (let i = 0; i < 40; i++) {
        const a = Math.PI * (0.15 + (i / 40) * 0.75), r = 0.9 + 0.04 * Math.sin(i);
        const on = show === 'proliferation';
        d.position.set(Math.cos(a) * r, Math.sin(a) * r - 0.05, 0.06);
        d.scale.setScalar(on ? 1 + 0.25 * Math.sin(t * 5 + i) : 0.0001); d.updateMatrix(); blast.setMatrixAt(i, d.matrix);
      }
      blast.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) {
      if (id !== 'selection') return null;
      if (s === 'entree' || s === 'proliferation') return [['#FFB74D', 'Précurseurs, blastes']];
      if (s === 'migration') return [['#BA68C8', 'Thymocytes CD4/CD8']];
      if (s === 'selection') return [['#BA68C8', 'Thymocytes'], ['#9E9E9E', '98 % : apoptose, phagocytose']];
      if (s === 'sortie') return [['#66BB6A', '2 % : lymphocytes T compétents']];
      return [['#FFEB3B', 'Antigènes du sang, arrêtés']];
    },
  };
}

// ============================================ LE GANGLION LYMPHATIQUE (×20)

export function ganglion(kit) {
  const { THREE } = kit;
  const D = 0.35;
  // The bean: convex side up and round, the hilum on the concave side, down.
  const outline = (th) => new THREE.Vector2(1.1 * Math.cos(th), 0.75 * Math.sin(th) + 0.22 * Math.exp(-(((th + Math.PI / 2) / 0.5) ** 2)));
  const ring = Array.from({ length: 160 }, (_, i) => outline((i / 160) * Math.PI * 2));
  {
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(ring), { depth: D, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 48 }), [kit.mat('g_medulla', '#F3C6CF', { rough: 0.7 }), kit.mat('g_capsule', '#E9C9B8', { rough: 0.5, coat: 0.4 })]);
    body.position.z = -(D + 0.06);
    body.userData.groupParts = ['g_medulla', 'g_capsule'];
    kit.add('g_medulla', body);
  }
  // The subcapsular sinus: a pale band just inside the capsule.
  {
    const s = new THREE.Shape(ring.map((p) => p.clone().multiplyScalar(0.97)));
    s.holes.push(new THREE.Path(ring.map((p) => p.clone().multiplyScalar(0.9)).reverse()));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), kit.mat('g_sinus', C.sinus, { rough: 0.5, offset: -2 }));
    m.position.z = 0.003; kit.add('g_sinus', m);
  }
  // Paracortex: the deep cortex, a band under the follicles.
  {
    const s = new THREE.Shape(ring.map((p) => p.clone().multiplyScalar(0.86)));
    s.holes.push(new THREE.Path(ring.map((p) => p.clone().multiplyScalar(0.55)).reverse()));
    var para = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), kit.mat('g_paracortex', '#9FA8DA', { rough: 0.7, offset: -1.5 }));
    para.position.z = 0.002; kit.add('g_paracortex', para);
  }
  // Follicles in the outer cortex, each with a pale germinal centre.
  const folls = [];
  for (let k = 0; k < 7; k++) {
    const th = 0.25 + k * 0.45, p = outline(th).multiplyScalar(0.76);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat('g_cortex', C.small, { rough: 0.6 }));
    f.rotation.x = Math.PI / 2; f.position.set(p.x, p.y, 0.005);
    kit.add('g_cortex', f);
    const gc = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat('g_cortex', '#E1D5F5', { rough: 0.6 }));
    gc.rotation.x = Math.PI / 2; gc.position.set(p.x * 0.97, p.y * 0.97, 0.03);
    kit.add('g_cortex', gc);
    folls.push(f);
  }
  // Trabeculae with the radial sinuses along them, then medullary sinuses and cords.
  const radial = [];
  const trab = kit.mat('g_capsule', '#D7B29E', { rough: 0.6 });
  for (let k = 0; k < 6; k++) {
    const th = 0.5 + k * 0.45, a = outline(th).multiplyScalar(0.93), b = outline(th).multiplyScalar(0.45);
    tube(kit, 'g_capsule', [[a.x, a.y, 0.03], [b.x, b.y, 0.03]], 0.014, null, { material: trab, seg: 10, radial: 5 });
    radial.push(new THREE.CatmullRomCurve3([new THREE.Vector3(a.x, a.y, 0.05), new THREE.Vector3((a.x + b.x) / 2 + 0.03, (a.y + b.y) / 2, 0.05), new THREE.Vector3(b.x, b.y, 0.05)]));
  }
  const cordMat = kit.mat('g_medulla', '#C2185B', { rough: 0.6 });
  const medSin = [];
  for (let k = 0; k < 5; k++) {
    const x = -0.45 + k * 0.22;
    tube(kit, 'g_medulla', [[x, 0.25, 0.02], [x + 0.05, 0.0, 0.03], [x * 0.4, -0.35, 0.02]], 0.03, null, { material: cordMat, seg: 20, radial: 6 });
    medSin.push(new THREE.CatmullRomCurve3([new THREE.Vector3(x + 0.1, 0.25, 0.05), new THREE.Vector3(x * 0.6 + 0.05, -0.1, 0.05), new THREE.Vector3(0, -0.6, 0.05)]));
  }
  // Afferent lymphatics on the convex side, the hilum below with the efferent.
  const aff = [-0.6, 0.0, 0.6].map((x) => { const top = outline(Math.atan2(0.75, x) + (x < 0 ? 0.1 : -0.1)); return tube(kit, 'g_afferents', [[x * 1.3, 1.25, 0.1], [top.x * 1.05, top.y + 0.15, 0.05], [top.x, top.y, 0.02]], 0.03, C.lymph, { rough: 0.4, coat: 0.5 }); });
  const eff = tube(kit, 'g_hile', [[0, -0.6, 0.05], [0.02, -0.85, 0.1], [0.05, -1.25, 0.1]], 0.04, C.lymph, { rough: 0.4, coat: 0.5 });
  tube(kit, 'g_hile', [[-0.15, -1.25, 0.0], [-0.12, -0.75, 0.0], [-0.25, -0.35, 0.0]], 0.025, C.art, { rough: 0.4 });
  tube(kit, 'g_hile', [[0.18, -1.25, -0.02], [0.15, -0.75, -0.02], [0.3, -0.35, -0.02]], 0.03, C.vein, { rough: 0.4 });
  // High endothelial venules in the paracortex.
  const hev = [0.9, 2.2].map((th) => { const p = outline(th).multiplyScalar(0.68); return tube(kit, 'g_paracortex', [[p.x - 0.1, p.y - 0.05, 0.02], [p.x, p.y, 0.04], [p.x + 0.1, p.y - 0.06, 0.02]], 0.022, '#7986CB', { rough: 0.4 }).curve; });
  // Macrophages along the sinuses: the biological filter.
  const macAt = radial.map((r) => r.getPointAt(0.5));
  const mm = kit.mat('g_sinus', '#8D6E63', { rough: 0.6 });
  macAt.forEach((p) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035, 1), mm); m.position.copy(p).setZ(0.06); kit.add('g_sinus', m); });

  // ---- the lymph's road
  const marginal = new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const p = outline(0.2 + (i / 29) * 2.75).multiplyScalar(0.935); return new THREE.Vector3(p.x, p.y, 0.05); }));
  const roads = [...aff.map((a) => a.curve), marginal, ...radial, ...medSin, eff.curve];
  const lymph = flow(kit, 140, 0.016, '#DCEDC8', { curves: roads, speed: 0.3, on: false, glow: 0.8 });
  const antigens = flow(kit, 30, 0.02, '#FFEB3B', { curves: radial.map((r, k) => new THREE.CatmullRomCurve3([aff[k % 3].curve.getPointAt(0), r.getPointAt(0), macAt[k]])), speed: 0.3, on: false, glow: 0.9 });
  const homing = flow(kit, 40, 0.024, '#7E57C2', { curves: hev, speed: 0.3, on: false, glow: 0.8 });
  const abs = flow(kit, 40, 0.018, '#80CBC4', { curves: [...medSin, eff.curve], speed: 0.35, on: false, glow: 0.9 });
  let show = null, pGrow = 0, fGrow = 0;

  return {
    view: { pos: [0.3, 0.1, 5.9], target: [0, 0.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      g_capsule: [-1.08, 0.3, 0.1], g_afferents: [0.0, 1.15, 0.12], g_sinus: outline(2.6).multiplyScalar(0.94).toArray().concat(0.08),
      g_cortex: folls[3].position.toArray(), g_paracortex: outline(1.6).multiplyScalar(0.68).toArray().concat(0.06), g_medulla: [0.15, 0.05, 0.08], g_hile: [0.05, -0.95, 0.15],
    },
    mech(id, s) {
      show = id === 'lymphe' ? s : null;
      lymph.on = !!show;
      antigens.on = show === 'filtration';
      homing.on = show === 'homing' || show === 'cellulaire';
      abs.on = show === 'humorale';
    },
    tick(dt) {
      lymph.speed = show === 'filtration' ? 0.15 : 0.3;
      lymph.tick(dt); antigens.tick(dt); homing.tick(dt); abs.tick(dt);
      pGrow = approach(pGrow, show === 'cellulaire' ? 1 : 0, dt * 1.5);
      fGrow = approach(fGrow, show === 'humorale' ? 1 : 0, dt * 1.5);
      para.scale.setScalar(1 + 0.06 * pGrow);
      folls.forEach((f) => f.scale.setScalar(1 + 0.35 * fGrow));
    },
    legend(id, s) {
      if (id !== 'lymphe') return null;
      const L = [['#DCEDC8', 'Lymphe']];
      if (s === 'filtration') L.push(['#FFEB3B', 'Antigènes captés']);
      if (s === 'homing' || s === 'cellulaire') L.push(['#7E57C2', 'Lymphocytes du sang']);
      if (s === 'humorale') L.push(['#80CBC4', 'Anticorps']);
      return L;
    },
  };
}

// ============================================ LA RATE (×40)

export function rate(kit) {
  const { THREE } = kit;
  // Red pulp: the background block.
  const red = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, 1.0), kit.mat('r_billroth', '#B23A48', { rough: 0.8, coat: 0, opacity: 0.35 }));
  red.position.set(0, 0, -0.45);
  kit.add('r_billroth', red);
  // Cords of Billroth: clumps of cells between the sinuses.
  const cords = [];
  for (let i = 0; i < 220; i++) cords.push({ p: new THREE.Vector3((rnd(i) - 0.5) * 2.8, (rnd(i + 1) - 0.5) * 2.4, -0.2 - rnd(i + 2) * 0.6), r: 0.03, c: rnd(i + 3) < 0.6 ? '#D32F2F' : rnd(i + 3) < 0.8 ? '#7E57C2' : '#8D6E63' });
  const cordIm = cloud(kit, 'r_billroth', cords.filter((c) => Math.hypot(c.p.x + 0.2, c.p.y - 0.1) > 0.75), 0.03, '#ffffff');
  // Venous sinuses: wide pale-blue channels.
  const sinCurves = [];
  const sm = kit.mat('r_sinus', '#7E9CD8', { rough: 0.4, opacity: 0.7 });
  [[-1.3, -0.9], [0.9, -0.8], [1.0, 0.8], [-1.25, 0.95], [0.3, -1.1]].forEach(([x, y], k) => {
    const t = tube(kit, 'r_sinus', [[x, y, -0.25], [x + 0.25 * Math.cos(k), y + 0.2, -0.2], [x + 0.5 * Math.cos(k + 1), y + 0.1, -0.25], [x + 0.7, y - 0.15, -0.3]], 0.07, null, { material: sm, seg: 40, radial: 10 });
    sinCurves.push(t.curve);
  });
  // A trabecula with its artery and vein.
  const trab = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.6, 0.5), kit.mat('r_capsule', '#E8CDB8', { rough: 0.6 }));
  trab.position.set(-1.3, 0, -0.2); trab.rotation.z = 0.15;
  kit.add('r_capsule', trab);
  const tart = tube(kit, 'r_trabeculaire', [[-1.4, -1.3, 0.05], [-1.33, -0.4, 0.05], [-1.22, 0.3, 0.05]], 0.05, C.art, { rough: 0.4 });
  tube(kit, 'r_capsule', [[-1.22, -1.3, 0.0], [-1.18, -0.4, 0.0], [-1.08, 0.3, 0.0]], 0.06, C.vein, { rough: 0.4 });
  // The central artery leaving it, through the white pulp, ending in penicillar branches.
  const central = tube(kit, 'r_trabeculaire', [[-1.22, 0.3, 0.05], [-0.7, 0.15, 0.05], [-0.2, 0.1, 0.05], [0.4, 0.0, 0.05]], 0.032, C.art, { rough: 0.4 });
  swept(kit, 'r_manchon', central.curve.getPoints(20).slice(5).map((p) => p.toArray()), () => 0.2, '#ECEFF1', { opacity: 0.55, rough: 0.5 });
  const malp = new THREE.Mesh(new THREE.SphereGeometry(0.48, 28, 20, 0, Math.PI * 2, 0, Math.PI), kit.mat('r_malpighi', '#B0BEC5', { opacity: 0.5, rough: 0.5 }));
  malp.position.set(-0.2, 0.32, 0.0);
  kit.add('r_malpighi', malp);
  const gc = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), kit.mat('r_malpighi', '#E1D5F5', { rough: 0.5 }));
  gc.position.set(-0.2, 0.42, 0.0);
  kit.add('r_malpighi', gc);
  const marg = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20, Math.PI * 0.55, Math.PI * 1.9), kit.mat('r_marginale', '#F8BBD0', { opacity: 0.22, rough: 0.5, side: THREE.DoubleSide }));
  marg.position.copy(malp.position);
  kit.add('r_marginale', marg);
  // Collaterals to the marginal zone.
  const coll = [0.3, 0.55, 0.75].map((t) => { const p = central.curve.getPointAt(t); return tube(kit, 'r_trabeculaire', [p.toArray(), p.clone().add(new THREE.Vector3(0.1, 0.35, 0.1)).toArray(), p.clone().add(new THREE.Vector3(0.15, 0.6, 0.15)).toArray()], 0.012, C.art, { rough: 0.4 }).curve; });
  // The penicillar bouquet.
  const end = central.curve.getPointAt(1);
  const pen = [];
  for (let k = 0; k < 5; k++) {
    const a = -0.9 + k * 0.45;
    const tip = end.clone().add(new THREE.Vector3(Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.15 - 0.05 * k));
    pen.push(tube(kit, 'r_penicillees', [end.toArray(), end.clone().lerp(tip, 0.5).add(new THREE.Vector3(0, 0.05, 0)).toArray(), tip.toArray()], 0.012, C.art, { rough: 0.4 }).curve);
  }

  // ---- blood: closed circuit into a sinus, open circuit into the cords
  const arterial = flow(kit, 60, 0.022, '#FF5252', { curves: [tart.curve, central.curve], speed: 0.35, on: false, glow: 0.7 });
  const toMargin = flow(kit, 30, 0.02, '#FF5252', { curves: coll, speed: 0.35, on: false, glow: 0.7 });
  const closedRoad = [0, 1].map((k) => new THREE.CatmullRomCurve3([...pen[k].getPoints(5), sinCurves[1].getPointAt(0), ...sinCurves[1].getPoints(8).slice(1)]));
  const closed = flow(kit, 40, 0.022, '#FF5252', { curves: closedRoad, speed: 0.35, on: false, glow: 0.7 });
  const open = flow(kit, 50, 0.022, '#FF5252', { curves: pen.slice(2).map((c) => new THREE.CatmullRomCurve3([...c.getPoints(5), c.getPointAt(1).clone().add(new THREE.Vector3(0.15, -0.1, -0.05)), c.getPointAt(1).clone().add(new THREE.Vector3(0.25, 0.15, -0.1)), sinCurves[2].getPointAt(0.3)])), speed: 0.18, on: false, glow: 0.7 });
  const macro = exchange(kit, 30, 0.03, '#8D6E63', { glow: 0.2 });
  let show = null;

  return {
    view: { pos: [0.5, 0.3, 5.8], target: [-0.05, 0.05, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      r_capsule: [-1.3, 0.9, 0.1], r_trabeculaire: [-0.85, 0.2, 0.12], r_manchon: [0.25, -0.15, 0.18], r_malpighi: [-0.2, 0.8, 0.1],
      r_penicillees: [0.75, 0.25, 0.0], r_billroth: [1.1, -0.2, -0.1], r_sinus: sinCurves[1].getPointAt(0.6).toArray(), r_marginale: [-0.75, 0.75, 0.15],
    },
    mech(id, s) {
      show = id === 'circulation' ? s : null;
      arterial.on = !!show;
      toMargin.on = show === 'marginale';
      closed.on = show === 'ferme';
      open.on = show === 'ouvert' || show === 'macrophages';
      macro.sources = show === 'macrophages' ? sinCurves.map((c) => ({ curve: c, a: 0, b: 1, out: -1, reach: 0.1 })) : [];
    },
    tick(dt) { arterial.tick(dt); toMargin.tick(dt); closed.tick(dt); open.tick(dt); macro.tick(dt); cordIm.material.emissiveIntensity = 0.05; },
    legend(id, s) {
      if (id !== 'circulation') return null;
      if (s === 'ouvert') return [['#FF5252', 'Sang déversé dans les cordons']];
      if (s === 'ferme') return [['#FF5252', 'Sang vers les sinus']];
      return [['#FF5252', 'Sang artériel']];
    },
  };
}

export const SCENES = { organes, follicule, thymus, ganglion, rate };
