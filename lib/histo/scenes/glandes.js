// The scenes of Les glandes annexes du tube digestif, drawn from code to Pr
// Chakroun's description (lib/histo/systems/glandes.js): the organs, the
// salivary acini, the hepatic lobule, the hepatocyte at its sinusoid, and the
// pancreas with an islet of Langerhans. Schematic, and said to be so.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, tube, swarm, dummyOf, word, flow, exchange, swept } from './common.js';

const rnd = (i) => { const x = Math.sin(i * 57.31) * 43758.5453; return x - Math.floor(x); };
const C = {
  liver: '#9A4A3C', gall: '#7CB342', bile: '#C0CA33', duo: '#F0B48C', panc: '#F2C29B',
  serous: '#C45A8E', mucous: '#E3EEF9', myo: '#8D6E63', duct: '#F3D0C4',
  hep: '#D98074', vp: '#3949AB', ah: '#E53935', cb: '#7CB342', sin: '#B71C1C',
  a: '#F06292', b: '#4DB6AC', d: '#F5F5F5',
};

/** A lobulated gland: a cloud of small rounded lobules. */
function lobulated(kit, part, centre, size, n, color, seed) {
  const { THREE } = kit;
  const m = kit.mat(part, color, { rough: 0.6, coat: 0.3 });
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector3(rnd(seed + i) - 0.5, rnd(seed + i + 50) - 0.5, rnd(seed + i + 90) - 0.5).multiply(new THREE.Vector3(...size));
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + 0.04 * rnd(seed + i + 7), 1), m);
    b.position.copy(p);
    g.add(b);
  }
  g.position.set(...centre);
  kit.add(part, g);
  return g;
}

/**
 * An acinus as a ball of pyramidal cells around a lumen, cut open towards the
 * viewer so the lumen and the apices of the cells are seen.
 */
function acinusOf(kit, part, c, R, color, o = {}) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const cells = [];
  const N = o.n ?? 70;
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    if (dir.z > (o.cut ?? 0.15)) continue;               // the front is cut away
    cells.push(dir);
  }
  const geo = new THREE.ConeGeometry(R * 0.34, R * 0.62, 5);
  geo.rotateX(-Math.PI / 2);                            // apex along -z, towards the lumen once turned
  const im = swarm(kit, part, cells.length, geo, color, { glow: 0.04 });
  const stretch = o.stretch ?? [1, 1, 1];
  const S = new THREE.Vector3(...stretch);
  cells.forEach((dir, i) => {
    const p = dir.clone().multiply(S).multiplyScalar(R * 0.72).add(c);
    d.position.copy(p); d.lookAt(c.clone().add(dir.clone().multiply(S).multiplyScalar(R * 2))); d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  });
  return { im, cells: cells.map((dir) => dir.clone().multiply(S).multiplyScalar(R * 0.72).add(c)), c, R };
}

// ================================================== LES ORGANES (×1)

export function organes(kit) {
  const { THREE } = kit;
  const O = { rough: 0.5, coat: 0.45 };

  // ---- the liver: a wedge, thick on the right, thin on the left
  {
    const g = new THREE.SphereGeometry(1, 48, 32);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setY(i, y * (1.0 - 0.42 * (x + 1) / 2) + (y < 0 ? 0.08 * x : 0));
    }
    g.computeVertexNormals();
    const liver = new THREE.Mesh(g, kit.mat('o_foie', C.liver, { rough: 0.45, coat: 0.6 }));
    liver.scale.set(0.8, 0.42, 0.42); liver.position.set(-0.08, 0.5, -0.12);
    kit.add('o_foie', liver);
  }
  const gb = swept(kit, 'o_vesicule', [[-0.28, 0.16, 0.24], [-0.2, 0.22, 0.26], [-0.1, 0.27, 0.22]], (t) => 0.085 - 0.06 * t, C.gall, O);
  const hep = tube(kit, 'o_voies', [[0.0, 0.32, 0.12], [0.0, 0.18, 0.15], [0.02, 0.06, 0.16]], 0.022, C.bile, O);
  const cyst = tube(kit, 'o_voies', [[-0.1, 0.27, 0.22], [-0.04, 0.16, 0.2], [0.02, 0.06, 0.16]], 0.018, C.bile, O);
  const chol = tube(kit, 'o_voies', [[0.02, 0.06, 0.16], [0.0, -0.15, 0.14], [-0.08, -0.36, 0.1], [-0.14, -0.42, 0.06]], 0.024, C.bile, O);
  // ---- the duodenum's C, the pancreas's head in its concavity
  tube(kit, 'o_duodenum', [[0.18, 0.02, -0.02], [-0.08, -0.04, 0.0], [-0.24, -0.3, 0.0], [-0.12, -0.62, 0.0], [0.22, -0.62, 0.0], [0.45, -0.5, -0.02]], 0.075, C.duo, O);
  {
    const amp = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012, 8, 16), kit.mat('o_duodenum', '#8D6E63', O));
    amp.position.set(-0.16, -0.42, 0.05); amp.rotation.y = 1.2;
    kit.add('o_duodenum', amp);
  }
  const pancPts = [[-0.05, -0.38, 0], [0.15, -0.3, -0.02], [0.4, -0.18, -0.04], [0.7, -0.08, -0.06], [0.98, 0.02, -0.08]];
  swept(kit, 'o_pancreas', pancPts, (t) => (0.15 - 0.08 * t) * (1 + 0.08 * Math.sin(t * 60)), C.panc, { ...O, seg: 120 });
  const wir = tube(kit, 'o_wirsung', [[0.98, 0.02, 0.05], [0.6, -0.1, 0.12], [0.2, -0.28, 0.14], [-0.06, -0.4, 0.12], [-0.14, -0.42, 0.07]], 0.016, '#FFF59D', { ...O, emissive: '#4A4000' });

  // ---- the salivary glands, up by the mouth
  lobulated(kit, 'o_parotide', [0.72, 1.32, -0.05], [0.28, 0.42, 0.2], 26, '#F8BBD0', 3);
  lobulated(kit, 'o_sousmax', [0.55, 0.95, 0.02], [0.24, 0.16, 0.18], 16, '#F48FB1', 40);
  lobulated(kit, 'o_sublinguale', [0.22, 1.0, 0.12], [0.16, 0.08, 0.1], 10, '#EC407A', 80);
  const sten = tube(kit, 'o_parotide', [[0.62, 1.32, 0.08], [0.45, 1.3, 0.16], [0.2, 1.24, 0.2]], 0.012, '#F8BBD0', O);
  const whar = tube(kit, 'o_sousmax', [[0.45, 0.97, 0.12], [0.3, 1.05, 0.18], [0.16, 1.1, 0.2]], 0.011, '#F48FB1', O);
  word(kit, 'Cavité buccale', [-0.08, 1.2, 0.2], 0.07);

  const bile = flow(kit, 50, 0.016, '#DCE775', { curves: [hep.curve, cyst.curve, chol.curve], speed: 0.5, on: true, glow: 0.7 });
  const juice = flow(kit, 40, 0.016, '#FFF59D', { curves: [wir.curve], speed: 0.4, on: true, glow: 0.8 });
  const saliva = flow(kit, 24, 0.012, '#B3E5FC', { curves: [sten.curve, whar.curve], speed: 0.6, on: true, glow: 0.8 });

  return {
    view: { pos: [0.3, 0.35, 6.0], target: [0.12, 0.3, 0] },
    limits: { minDistance: 0.8, maxDistance: 9 },
    anchors: {
      o_foie: [-0.55, 0.62, 0.3], o_vesicule: [-0.33, 0.12, 0.33], o_voies: [0.05, 0.1, 0.22], o_duodenum: [-0.3, -0.5, 0.1],
      o_pancreas: [0.55, -0.2, 0.12], o_wirsung: [0.4, -0.2, 0.17], o_parotide: [0.85, 1.5, 0.15], o_sousmax: [0.6, 0.86, 0.18], o_sublinguale: [0.22, 0.93, 0.2],
    },
    tick(dt) { bile.tick(dt); juice.tick(dt); saliva.tick(dt); },
    legend() { return [['#DCE775', 'Bile'], ['#FFF59D', 'Suc pancréatique'], ['#B3E5FC', 'Salive']]; },
  };
}

// ============================================ LES ACINI SALIVAIRES (×400)

export function salive(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const sero = acinusOf(kit, 's_sereux', new THREE.Vector3(-0.75, 0.75, 0), 0.42, C.serous);
  const muco = acinusOf(kit, 's_muqueux', new THREE.Vector3(0.78, 0.8, 0), 0.42, C.mucous, { stretch: [1, 1.35, 1] });
  const mixed = acinusOf(kit, 's_mixte', new THREE.Vector3(0.0, 1.55, 0), 0.4, C.mucous, { stretch: [1.1, 1, 1] });
  // The serous crescent capping the mixed acinus (Giannuzzi).
  {
    const m = kit.mat('s_mixte', C.serous, { rough: 0.5 });
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * 0.2 + (k / 8) * Math.PI * 0.6;
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), m);
      c.scale.set(1, 0.6, 1);
      c.position.set(Math.cos(a) * 0.5, 1.55 + Math.sin(a) * 0.48, -0.1);
      kit.add('s_mixte', c);
    }
  }
  // Zymogen granules at the apices of the serous cells.
  const gran = swarm(kit, 's_sereux', sero.cells.length * 2, new THREE.SphereGeometry(0.022, 8, 6), '#FF8A65', { glow: 0.3 });
  sero.cells.forEach((p, i) => { for (let k = 0; k < 2; k++) { d.position.copy(p.clone().lerp(sero.c, 0.5 + 0.12 * k)); d.updateMatrix(); gran.setMatrixAt(i * 2 + k, d.matrix); } });
  // Nuclei: round in serous cells, flattened at the base in mucous ones.
  const nucs = swarm(kit, null, sero.cells.length + muco.cells.length, new THREE.SphereGeometry(0.035, 10, 8), '#4A148C', { glow: 0.05 });
  [...sero.cells.map((p) => [p, sero.c, 1.15, [1, 1, 1]]), ...muco.cells.map((p) => [p, muco.c, 1.3, [1.3, 0.5, 1.3]])].forEach(([p, c, k, s], i) => {
    d.position.copy(c.clone().lerp(p, k)); d.scale.set(...s); d.lookAt(c); d.updateMatrix(); nucs.setMatrixAt(i, d.matrix);
  });
  // Myoepithelial cells clasping each acinus.
  const myoMat = kit.mat('s_myo', C.myo, { rough: 0.5 });
  const myoRings = [];
  for (const ac of [sero, muco, mixed]) {
    for (let k = 0; k < 3; k++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(ac.R * 1.02, 0.012, 6, 30, Math.PI * 1.2), myoMat);
      r.position.copy(ac.c); r.rotation.set(Math.PI / 2 + k * 0.6, k * 0.9, Math.PI);
      kit.add('s_myo', r);
      myoRings.push({ r, c: ac.c });
    }
  }

  // ---- the ducts: intercalary from each acinus, then striated, then excretory
  const junction = [0.0, 0.25, -0.05];
  const inter = [sero, muco, mixed].map((ac) => tube(kit, 's_intercalaire', [ac.c.toArray(), ac.c.clone().lerp(new THREE.Vector3(...junction), 0.5).toArray(), junction], 0.035, '#F8BBD0', { rough: 0.5 }));
  const striated = tube(kit, 's_strie', [junction, [0.05, -0.3, -0.05], [0.1, -0.85, -0.05]], 0.09, '#E1A3B8', { rough: 0.5, coat: 0.3 });
  {
    const sm = kit.mat('s_strie', '#C2185B', { rough: 0.5 });
    for (let k = 0; k < 9; k++) {
      const p = striated.curve.getPointAt(0.08 + k * 0.1);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.006, 5, 24), sm);
      ring.position.copy(p); ring.lookAt(p.clone().add(striated.curve.getTangentAt(0.08 + k * 0.1)));
      kit.add('s_strie', ring);
    }
  }
  const sept = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.6), kit.mat('s_cloison', '#F3E5D8', { rough: 0.9, coat: 0, opacity: 0.6 }));
  sept.position.set(0.2, -1.12, -0.1);
  kit.add('s_cloison', sept);
  const excr = tube(kit, 's_cloison', [[0.1, -0.85, -0.05], [0.4, -1.1, -0.05], [1.4, -1.15, -0.05]], 0.12, '#E9C4B5', { rough: 0.5 });
  word(kit, 'Lobule', [-1.05, 1.35, 0.2], 0.07);

  const amylase = exchange(kit, 60, 0.024, '#FF8A65', { glow: 0.8 });
  const mucin = exchange(kit, 50, 0.026, '#FFFFFF', { glow: 0.4 });
  const water = flow(kit, 60, 0.018, '#81D4FA', { curves: [...inter.map((t) => t.curve), striated.curve, excr.curve], speed: 0.4, on: false, glow: 0.8 });
  const toLumen = (ac) => ac.cells.filter((_, i) => i % 3 === 0).map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: p.distanceTo(ac.c) * 0.9, dir: () => ac.c.clone().sub(p) }));
  let show = null, nerf = 0, squeeze = 0;

  return {
    view: { pos: [0.3, 0.4, 6.3], target: [0.05, 0.4, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      s_sereux: [-0.75, 0.25, 0.25], s_muqueux: [0.78, 0.2, 0.25], s_mixte: [0.0, 2.02, 0.2], s_myo: [-1.2, 0.85, 0.1],
      s_intercalaire: [-0.38, 0.5, 0.1], s_strie: [0.16, -0.45, 0.12], s_cloison: [0.9, -1.15, 0.25],
    },
    mech(id, s) {
      show = id === 'salive' ? s : null;
      const sour = show === 'amylase' || (show === 'nerfs' && nerf < 0.5) || show === 'myo';
      amylase.sources = sour ? toLumen(sero) : [];
      mucin.sources = show === 'mucine' || (show === 'nerfs' && nerf >= 0.5) || show === 'myo' ? [...toLumen(muco), ...toLumen(mixed)] : [];
      water.on = show === 'canaux' || show === 'myo' || show === 'nerfs';
    },
    param(name, v) {
      if (name !== 'nerf') return;
      nerf = v;
      if (show === 'nerfs') this.mech('salive', 'nerfs');
    },
    tick(dt, t) {
      amylase.rate = show === 'nerfs' ? 1 - nerf * 0.9 : 1;
      mucin.rate = show === 'nerfs' ? 0.1 + nerf * 0.9 : 1;
      water.density = show === 'nerfs' ? 1 - nerf * 0.8 : 1;
      water.speed = show === 'myo' ? 0.4 + 0.3 * squeeze : 0.4;
      amylase.tick(dt); mucin.tick(dt); water.tick(dt);
      squeeze = show === 'myo' ? 0.5 + 0.5 * Math.sin(t * 3) : approach(squeeze, 0, dt * 3);
      myoRings.forEach(({ r }) => { r.scale.setScalar(1 - 0.06 * squeeze); });
    },
    legend(id) {
      if (id !== 'salive') return null;
      return [['#FF8A65', 'Amylase, lysozyme'], ['#FFFFFF', 'Mucine'], ['#81D4FA', 'Eau et ions']];
    },
  };
}

// ============================================= LE LOBULE HÉPATIQUE (×100)

export function lobule(kit) {
  const { THREE } = kit;
  const R = 1.05, TH = 0.3;
  const d = dummyOf(THREE);

  // ---- the hexagon's floor, faint, and the central vein
  {
    const hex = new THREE.Shape(Array.from({ length: 6 }, (_, k) => new THREE.Vector2(R * Math.cos(k * Math.PI / 3), R * Math.sin(k * Math.PI / 3))));
    const g = new THREE.ExtrudeGeometry(hex, { depth: 0.04, bevelEnabled: false });
    g.translate(0, 0, -TH / 2 - 0.04);
    kit.add(null, new THREE.Mesh(g, kit.mat(null, '#F3D9D1', { rough: 0.9, coat: 0 })));
  }
  const cv = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, TH + 0.06, 28, 1, true), kit.mat('l_centrale', '#5C6BC0', { rough: 0.4, coat: 0.5, side: THREE.DoubleSide }));
  cv.rotation.x = Math.PI / 2;
  kit.add('l_centrale', cv);

  // ---- the plates of hepatocytes, radiating, a little wavy, anastomosing
  const NP = 18, PER = 8;
  const plateCells = [];
  for (let k = 0; k < NP; k++) {
    const a0 = (k / NP) * Math.PI * 2;
    for (let j = 0; j < PER; j++) {
      const r = 0.2 + (j / (PER - 1)) * 0.78;
      const a = a0 + 0.05 * Math.sin(j * 1.7 + k);
      // The hexagon narrows towards its corners' midpoints: stay inside it.
      const lim = R * Math.cos(Math.PI / 6) / Math.cos(((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6);
      if (r > lim - 0.06) continue;
      plateCells.push({ p: new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0), a });
    }
  }
  const cellGeo = new RoundedBoxGeometry(0.1, 0.075, TH, 2, 0.02);
  const plates = swarm(kit, 'l_travees', plateCells.length, cellGeo, C.hep, { glow: 0.03 });
  plateCells.forEach((c, i) => { d.position.copy(c.p); d.rotation.set(0, 0, c.a); d.scale.set(1 + 0.6 * (c.p.length() / R), 1, 1); d.updateMatrix(); plates.setMatrixAt(i, d.matrix); });
  const nuclei = swarm(kit, null, plateCells.length, new THREE.SphereGeometry(0.022, 8, 6), '#4A148C', { glow: 0.05 });
  plateCells.forEach((c, i) => { d.position.copy(c.p).setZ(TH / 2); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); nuclei.setMatrixAt(i, d.matrix); });

  // ---- the sinusoids between the plates, from the edge to the central vein
  const sinMat = kit.mat('l_sinusoides', C.sin, { rough: 0.4, opacity: 0.85 });
  const sinCurves = [];
  for (let k = 0; k < NP; k++) {
    const a = ((k + 0.5) / NP) * Math.PI * 2;
    const lim = R * Math.cos(Math.PI / 6) / Math.cos(((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6) - 0.05;
    const pts = Array.from({ length: 6 }, (_, j) => { const r = lim - (j / 5) * (lim - 0.13); const aa = a + 0.04 * Math.sin(j * 2 + k); return [r * Math.cos(aa), r * Math.sin(aa), TH / 2 - 0.02]; });
    const t = tube(kit, 'l_sinusoides', pts, 0.016, null, { material: sinMat, seg: 30, radial: 6 });
    sinCurves.push(t.curve);
  }

  // ---- the portal spaces at the corners, each with its triad
  const corners = Array.from({ length: 6 }, (_, k) => new THREE.Vector3(R * Math.cos(k * Math.PI / 3), R * Math.sin(k * Math.PI / 3), 0));
  const triad = corners.map((c, k) => {
    const space = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, TH + 0.04, 20), kit.mat('l_porte', '#EFE6D0', { rough: 0.9, coat: 0 }));
    space.rotation.x = Math.PI / 2; space.position.copy(c);
    kit.add('l_porte', space);
    const off = (dx, dy) => c.clone().add(new THREE.Vector3(dx, dy, 0));
    const mk = (part, color, r, p) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, TH + 0.08, 18), kit.mat(part, color, { rough: 0.4, coat: 0.5 })); m.rotation.x = Math.PI / 2; m.position.copy(p); kit.add(part, m); return p; };
    return {
      vp: mk('l_vp', C.vp, 0.06, off(0.03, 0.04)),
      ah: mk('l_ah', C.ah, 0.03, off(-0.07, 0.01)),
      cb: mk('l_cb', C.cb, 0.032, off(0.02, -0.07)),
      k,
    };
  });

  // ---- the blood in, to the centre; the bile out, to the corners
  const inCurves = sinCurves.map((s) => s);
  const blood = flow(kit, 140, 0.017, '#7986CB', { curves: inCurves, speed: 0.35, on: false, glow: 0.7 });
  const exitUp = flow(kit, 30, 0.02, '#5C6BC0', { curves: [new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -TH / 2), new THREE.Vector3(0, 0, TH), new THREE.Vector3(0, 0, 1.2)])], speed: 0.5, on: false, glow: 0.7 });
  const bileCurves = sinCurves.map((s, k) => {
    const end = triad[Math.round(((k + 0.5) / NP) * 6) % 6].cb;
    const pts = s.getPoints(6).reverse().map((p) => p.clone().setZ(TH / 2 + 0.03));
    pts[pts.length - 1] = end.clone().setZ(TH / 2 + 0.03);
    return new THREE.CatmullRomCurve3(pts);
  });
  const bile = flow(kit, 90, 0.015, '#9CCC65', { curves: bileCurves, speed: 0.3, on: false, glow: 0.8 });
  const portalIn = flow(kit, 40, 0.02, '#7986CB', { curves: triad.map((t) => new THREE.CatmullRomCurve3([t.vp.clone().setZ(0.8), t.vp.clone().setZ(TH / 2 + 0.02), t.vp.clone().lerp(new THREE.Vector3(), 0.12).setZ(TH / 2)])), speed: 0.5, on: false, glow: 0.7 });
  const arterialIn = flow(kit, 30, 0.016, '#EF5350', { curves: triad.map((t) => new THREE.CatmullRomCurve3([t.ah.clone().setZ(0.8), t.ah.clone().setZ(TH / 2 + 0.02), t.ah.clone().lerp(new THREE.Vector3(), 0.12).setZ(TH / 2)])), speed: 0.5, on: false, glow: 0.7 });
  const blue = new THREE.Color('#7986CB'), dark = new THREE.Color('#3949AB');

  return {
    view: { pos: [0.7, -1.8, 4.7], target: [0, -0.05, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: {
      l_centrale: [0, 0, TH / 2 + 0.05], l_travees: [0.45, 0.22, TH / 2 + 0.04], l_sinusoides: sinCurves[2].getPointAt(0.4).toArray(),
      l_porte: corners[1].clone().add(new THREE.Vector3(0, 0.12, 0.2)).toArray(), l_vp: triad[0].vp.clone().setZ(TH / 2 + 0.06).toArray(),
      l_ah: triad[3].ah.clone().setZ(TH / 2 + 0.06).toArray(), l_cb: triad[4].cb.clone().setZ(TH / 2 + 0.06).toArray(),
    },
    mech(id, s) {
      const on = id === 'circulation' ? s : null;
      portalIn.on = arterialIn.on = on === 'porte';
      blood.on = on === 'sinusoides' || on === 'centrale' || on === 'porte';
      exitUp.on = on === 'centrale';
      bile.on = on === 'bile';
    },
    tick(dt) {
      portalIn.tick(dt); arterialIn.tick(dt); blood.tick(dt); exitUp.tick(dt); bile.tick(dt);
      if (blood.on) {
        const im = blood.im; const m = new THREE.Matrix4(); const p = new THREE.Vector3();
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); p.setFromMatrixPosition(m); im.setColorAt(i, blue.clone().lerp(dark, 1 - Math.min(1, p.length() / R))); }
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    },
    legend(id, s) {
      if (id !== 'circulation') return null;
      if (s === 'bile') return [['#9CCC65', 'Bile, vers l’espace porte']];
      return [['#7986CB', 'Sang porte'], ['#EF5350', 'Sang artériel'], ['#3949AB', 'Vers la veine centrolobulaire']];
    },
  };
}

// ======================================= L'HÉPATOCYTE ET LE SINUSOÏDE (×5000)

export function travee(kit) {
  const { THREE } = kit;
  const L = 2.6, ZD = 0.55, SR = 0.26, FACE = 0.42;
  const d = dummyOf(THREE);

  // ---- hepatocytes above and below the sinusoid
  const hepMat = kit.mat('t_hepatocyte', C.hep, { rough: 0.6, coat: 0.2 });
  const cellsAt = [];
  for (const s of [1, -1]) {
    for (let k = 0; k < 3; k++) {
      const x = -L / 2 + 0.45 + k * 0.86;
      const c = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.82, ZD * 2, 3, 0.08), hepMat);
      c.position.set(x, s * (FACE + 0.41), 0);
      kit.add('t_hepatocyte', c);
      cellsAt.push(c.position.clone());
      // Nucleus, sometimes two.
      const nm = kit.mat(null, '#6A1B9A', { rough: 0.5 });
      const two = s > 0 && k === 1;
      for (let q = 0; q < (two ? 2 : 1); q++) {
        const n = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), nm);
        n.position.set(x + (two ? (q ? 0.17 : -0.17) : 0), c.position.y, ZD - 0.1);
        kit.add(null, n);
      }
    }
  }
  // Mitochondria scattered in the cells.
  const mito = swarm(kit, 't_hepatocyte', 90, new THREE.CapsuleGeometry(0.02, 0.06, 3, 6), '#FFAB91', { glow: 0.1 });
  for (let i = 0; i < 90; i++) {
    const c = cellsAt[i % 6];
    d.position.set(c.x + (rnd(i) - 0.5) * 0.7, c.y + (rnd(i + 1) - 0.5) * 0.65, ZD + 0.005);
    d.rotation.set(0, 0, rnd(i + 2) * 3); d.updateMatrix(); mito.setMatrixAt(i, d.matrix);
  }

  // ---- the bile canaliculi: between neighbouring hepatocytes, away from the blood
  const canCurves = [];
  for (const s of [1, -1]) {
    for (const x of [-L / 2 + 0.88, -L / 2 + 1.74]) {
      const t = tube(kit, 't_canalicule', [[x, s * (FACE + 0.55), -ZD], [x, s * (FACE + 0.55), 0], [x, s * (FACE + 0.55), ZD + 0.02]], 0.04, '#9CCC65', { rough: 0.4, coat: 0.5 });
      canCurves.push(t.curve);
    }
  }

  // ---- the sinusoid: a discontinuous endothelium, a Kupffer cell, red cells
  const sinus = new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, L, 36, 1, true), kit.mat('t_sinusoide', '#EF9A9A', { opacity: 0.35, side: THREE.DoubleSide, rough: 0.3 }));
  sinus.rotation.z = Math.PI / 2;
  kit.add('t_sinusoide', sinus);
  {
    const pm = new THREE.MeshBasicMaterial({ color: '#2A1416' });
    for (let k = 0; k < 16; k++) {
      const a = (k % 4) * Math.PI / 2 + 0.4, x = -L / 2 + 0.2 + Math.floor(k / 4) * 0.6 + (k % 2) * 0.2;
      const pore = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), pm);
      pore.position.set(x, SR * Math.cos(a) * 1.01, SR * Math.sin(a) * 1.01);
      pore.lookAt(x, 0, 0); pore.rotateY(Math.PI);
      kit.add(null, pore);
    }
  }
  const kup = new THREE.Group();
  {
    const m = kit.mat('t_kupffer', '#8D6E63', { rough: 0.6 });
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 2), m); b.scale.set(1.4, 0.8, 1); kup.add(b);
    for (let k = 0; k < 4; k++) { const ps = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.1, 3, 6), m); ps.position.set(Math.cos(k * 1.6) * 0.15, Math.sin(k * 1.6) * 0.08, 0); ps.rotation.z = k * 1.6 + Math.PI / 2; kup.add(ps); }
    kup.position.set(0.35, -SR + 0.1, 0.05);
    kit.add('t_kupffer', kup);
  }
  const rbc = swarm(kit, null, 5, new THREE.CylinderGeometry(0.1, 0.1, 0.035, 20), '#C62828', { glow: 0.15 });

  // ---- the space of Disse: microvilli, reticulin, an Ito cell
  const mv = swarm(kit, 't_disse', 220, new THREE.CylinderGeometry(0.006, 0.006, FACE - SR - 0.02, 4), '#F8BBD0', { glow: 0.1 });
  for (let i = 0; i < 220; i++) {
    const s = i % 2 ? 1 : -1;
    d.position.set(-L / 2 + 0.05 + rnd(i) * (L - 0.1), s * (SR + (FACE - SR) / 2), -ZD + rnd(i + 3) * ZD * 2);
    d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); mv.setMatrixAt(i, d.matrix);
  }
  const fib = kit.mat('t_disse', '#BCAAA4', { rough: 0.6 });
  for (const s of [1, -1]) tube(kit, 't_disse', Array.from({ length: 8 }, (_, i) => [-L / 2 + i * (L / 7), s * (SR + 0.05 + 0.02 * Math.sin(i)), ZD - 0.08]), 0.005, null, { material: fib, seg: 50, radial: 4 });
  const ito = new THREE.Group();
  {
    const m = kit.mat('t_ito', '#BCAAA4', { rough: 0.6 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), m); b.scale.set(1.8, 0.6, 1); ito.add(b);
    for (const a of [0, 2.2, 4]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.18, 3, 5), m); arm.rotation.z = a; arm.position.set(Math.cos(a + Math.PI / 2) * 0.09, 0, 0); ito.add(arm); }
    const lm = kit.mat('t_ito', '#FFEE58', { rough: 0.3, coat: 0.6 });
    for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), lm); l.position.set(-0.05 + k * 0.05, 0.01, 0.05); ito.add(l); }
    ito.position.set(-0.75, SR + 0.08, 0.2);
    kit.add('t_ito', ito);
  }
  word(kit, 'Sang', [L / 2 - 0.25, 0.0, ZD + 0.05], 0.07);

  // ---- what moves
  const blood = flow(kit, 50, 0.018, '#EF5350', { curves: [new THREE.CatmullRomCurve3([new THREE.Vector3(-L / 2, 0.05, 0.05), new THREE.Vector3(0, -0.04, -0.05), new THREE.Vector3(L / 2, 0.05, 0.05)])], speed: 0.25, on: true, glow: 0.4 });
  const wallSrc = (out) => [1, -1].flatMap((s) => [-0.8, -0.2, 0.4, 0.9].map((x) => ({ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(x - 0.2, s * FACE, 0), new THREE.Vector3(x + 0.2, s * FACE, 0)]), a: 0, b: 1, out, reach: FACE - 0.05, dir: () => new THREE.Vector3(0, -s, 0.2) })));
  const intoCell = (out) => [1, -1].flatMap((s) => [-0.8, -0.2, 0.4, 0.9].map((x) => ({ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(x - 0.2, s * (SR + 0.02), 0), new THREE.Vector3(x + 0.2, s * (SR + 0.02), 0)]), a: 0, b: 1, out, reach: 0.4, dir: () => new THREE.Vector3(0, s, 0.2) })));
  const toCell = exchange(kit, 60, 0.02, '#FFD54F', { glow: 0.8 });
  const toBlood = exchange(kit, 60, 0.02, '#4FC3F7', { glow: 0.8 });
  const bile = flow(kit, 50, 0.018, '#9CCC65', { curves: canCurves, speed: 0.4, on: false, glow: 0.8 });
  const glyco = swarm(kit, null, 120, new THREE.SphereGeometry(0.014, 6, 5), '#FFFFFF', { glow: 0.5 });
  const glycoP = Array.from({ length: 120 }, (_, i) => { const c = cellsAt[i % 6]; return new THREE.Vector3(c.x + (rnd(i + 20) - 0.5) * 0.6, c.y + (rnd(i + 21) - 0.5) * 0.55, ZD + 0.01); });
  const bili = flow(kit, 20, 0.02, '#FFA726', { curves: [new THREE.CatmullRomCurve3([kup.position.clone(), new THREE.Vector3(0.35, -FACE - 0.1, 0.1), new THREE.Vector3(0.38, -FACE - 0.4, 0.2), new THREE.Vector3(-L / 2 + 1.74, -(FACE + 0.55), 0.3)])], speed: 0.35, on: false, glow: 0.9 });
  let show = null, glycoN = 0, eat = 0;

  return {
    view: { pos: [0.6, 0.45, 7.0], target: [0, 0, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: {
      t_hepatocyte: [-0.85, FACE + 0.75, ZD + 0.05], t_canalicule: [-L / 2 + 0.88, FACE + 0.55, ZD + 0.06], t_sinusoide: [-0.9, -0.15, SR + 0.05],
      t_kupffer: [0.35, -SR + 0.2, 0.2], t_disse: [0.75, SR + 0.08, ZD + 0.02], t_ito: [-0.75, SR + 0.16, 0.3],
    },
    mech(id, s) {
      show = id === 'metabolisme' ? s : null;
      toCell.sources = show === 'echanges' || show === 'glycogene' ? intoCell(1) : [];
      toBlood.sources = show === 'echanges' || show === 'proteines' ? wallSrc(1) : [];
      bile.on = show === 'bile' || show === 'kupffer';
      bili.on = show === 'kupffer';
      if (show !== 'glycogene') glycoN = 0;
    },
    tick(dt, t) {
      blood.tick(dt); toCell.tick(dt); toBlood.tick(dt); bile.tick(dt); bili.tick(dt);
      for (let i = 0; i < 5; i++) {
        d.position.set(((t * 0.18 + i / 5) % 1) * L - L / 2, 0.06 * Math.sin(i), 0.08 * Math.cos(i));
        d.rotation.set(0.3, 0, Math.PI / 2 + 0.3 * Math.sin(i)); d.scale.setScalar(show === 'kupffer' && i === 2 ? Math.max(0.2, 1 - eat) : 1); d.updateMatrix(); rbc.setMatrixAt(i, d.matrix);
      }
      rbc.instanceMatrix.needsUpdate = true;
      eat = show === 'kupffer' ? Math.min(1, eat + dt * 0.25) : 0;
      glycoN = show === 'glycogene' ? Math.min(120, glycoN + dt * 30) : 0;
      glycoP.forEach((p, i) => { d.position.copy(p); d.rotation.set(0, 0, 0); d.scale.setScalar(i < glycoN ? 1 : 0); d.updateMatrix(); glyco.setMatrixAt(i, d.matrix); });
      glyco.instanceMatrix.needsUpdate = true;
      kup.rotation.z = Math.sin(t) * 0.1;
    },
    legend(id, s) {
      if (id !== 'metabolisme') return null;
      const L2 = [['#EF5350', 'Sang']];
      if (s === 'echanges' || s === 'glycogene') L2.push(['#FFD54F', 'Vers l’hépatocyte']);
      if (s === 'echanges' || s === 'proteines') L2.push(['#4FC3F7', 'Vers le sang (albumine, urée)']);
      if (s === 'glycogene') L2.push(['#FFFFFF', 'Glycogène']);
      if (s === 'kupffer') L2.push(['#FFA726', 'Bilirubine']);
      if (s === 'bile' || s === 'kupffer') L2.push(['#9CCC65', 'Bile']);
      return L2;
    },
  };
}

// ============================================= LE PANCRÉAS (×400)

export function pancreas(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);

  // ---- exocrine acini around, with centro-acinar cells in their lumen
  const acini = [[-1.0, 0.9], [-0.25, 1.25], [-1.15, 0.05], [-0.55, -0.55], [0.9, 1.15]].map(([x, y], k) => {
    const ac = acinusOf(kit, 'p_acinus', new THREE.Vector3(x, y, 0), 0.34, '#B0558A', { n: 60 });
    const gran = swarm(kit, 'p_acinus', ac.cells.length, new THREE.SphereGeometry(0.02, 8, 6), '#FF8A65', { glow: 0.3 });
    ac.cells.forEach((p, i) => { d.position.copy(p.clone().lerp(ac.c, 0.55)); d.updateMatrix(); gran.setMatrixAt(i, d.matrix); });
    const centro = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), kit.mat('p_centro', '#E0F2F1', { rough: 0.5 }));
    centro.position.copy(ac.c).add(new THREE.Vector3(0.02, -0.02, 0.02));
    kit.add('p_centro', centro);
    ac.gran = gran; ac.k = k;
    return ac;
  });

  // ---- the ducts: intercalary from each acinus to an interlobular duct below
  const duct = tube(kit, 'p_interlob', [[-1.7, -1.15, -0.1], [-0.6, -1.2, -0.1], [0.5, -1.15, -0.1], [1.7, -1.25, -0.1]], 0.12, '#EFC3B5', { rough: 0.5, coat: 0.3 });
  const inter = acini.map((ac, k) => {
    const end = duct.curve.getPointAt(0.15 + k * 0.17);
    return tube(kit, 'p_intercalaire', [ac.c.toArray(), ac.c.clone().lerp(end, 0.5).add(new THREE.Vector3(0.1 * (k % 2 ? 1 : -1), 0, 0)).toArray(), end.toArray()], 0.028, '#F8D7CF', { rough: 0.5 });
  });

  // ---- the islet of Langerhans: B in the core, A at the rim, D among the A
  const IC = new THREE.Vector3(0.55, 0.15, 0), IR = 0.55;
  const islet = { a: [], b: [], d: [] };
  for (let i = 0; i < 260; i++) {
    const y = 1 - (2 * (i + 0.5)) / 260, rr = Math.sqrt(1 - y * y), a = i * 2.39996;
    const shell = 0.35 + 0.65 * rnd(i + 3) ** 0.7;
    const dir = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
    if (dir.z * shell > 0.1) continue;                 // the front half cut away
    const p = dir.multiplyScalar(IR * shell).add(IC);
    const rim = shell > 0.8;
    if (rim) (rnd(i + 9) < 0.28 ? islet.d : islet.a).push(p); else islet.b.push(p);
  }
  const put = (list, part, r, color) => {
    const im = swarm(kit, part, list.length, new THREE.IcosahedronGeometry(r, 1), color, { glow: 0.06 });
    list.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    return im;
  };
  const imB = put(islet.b, 'p_b', 0.055, C.b);
  const imA = put(islet.a, 'p_a', 0.068, C.a);
  const imD = put(islet.d, 'p_d', 0.045, C.d);
  const shellMat = kit.mat('p_ilot', '#FFF3E0', { opacity: 0.12, side: THREE.DoubleSide, rough: 0.3 });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(IR + 0.05, 32, 20), shellMat);
  shell.position.copy(IC);
  kit.add('p_ilot', shell);
  const caps = [];
  {
    const cm = kit.mat('p_capillaires', '#E53935', { rough: 0.35, coat: 0.6 });
    for (let k = 0; k < 4; k++) {
      const pts = Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * Math.PI * 1.8 + k; const r = IR * (0.3 + 0.55 * (i % 2)); return IC.clone().add(new THREE.Vector3(Math.cos(a) * r, (i / 7 - 0.5) * IR * 1.6, -0.15 - 0.1 * Math.sin(a))).toArray(); });
      caps.push(tube(kit, 'p_capillaires', pts, 0.022, null, { material: cm, seg: 60, radial: 6 }).curve);
    }
  }
  word(kit, 'Îlot', [IC.x + 0.35, IC.y + 0.62, 0.2], 0.07);

  // ---- what moves
  const zym = exchange(kit, 80, 0.022, '#FF8A65', { glow: 0.8 });
  const juice = flow(kit, 90, 0.02, '#9E9E9E', { curves: [...inter.map((t) => t.curve), duct.curve], speed: 0.35, on: false, glow: 0.6 });
  const bicarb = exchange(kit, 60, 0.02, '#4FC3F7', { glow: 0.8 });
  const cck = flow(kit, 30, 0.02, '#FFD54F', { curves: acini.map((ac) => new THREE.CatmullRomCurve3([IC.clone().add(new THREE.Vector3(0, -0.4, -0.2)), ac.c.clone().lerp(IC, 0.5).add(new THREE.Vector3(0, 0, -0.3)), ac.c.clone().add(new THREE.Vector3(0, 0, -0.3))])), speed: 0.4, on: false, glow: 0.9 });
  const insulin = flow(kit, 60, 0.018, C.b, { curves: caps, speed: 0.5, on: false, glow: 0.9 });
  const glucagon = flow(kit, 60, 0.018, C.a, { curves: caps, speed: 0.5, on: false, glow: 0.9 });
  const somato = flow(kit, 30, 0.016, '#FFFFFF', { curves: islet.d.slice(0, 10).map((p, i) => new THREE.CatmullRomCurve3([p, p.clone().lerp(islet.a[i % islet.a.length], 0.5).add(new THREE.Vector3(0, 0.05, 0.05)), islet.a[i % islet.a.length]])), speed: 0.4, on: false, glow: 0.8 });
  const grey = new THREE.Color('#9E9E9E'), active = new THREE.Color('#FF7043');
  const toLumen = (ac) => ac.cells.filter((_, i) => i % 3 === 0).map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: p.distanceTo(ac.c) * 0.85, dir: () => ac.c.clone().sub(p) }));
  const ductWall = inter.map((t) => ({ curve: t.curve, a: 0.2, b: 1, out: -1, reach: 0.12 }));
  let show = null, glyc = 0.5;

  return {
    view: { pos: [0.15, 0.1, 6.7], target: [0, 0.05, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      p_acinus: [-1.0, 0.45, 0.25], p_centro: [-0.23, 1.23, 0.08], p_intercalaire: inter[3].curve.getPointAt(0.5).toArray(), p_interlob: [1.2, -1.2, 0.1],
      p_ilot: [IC.x - 0.45, IC.y + 0.5, 0.2], p_b: [IC.x, IC.y, 0.08], p_a: [IC.x + 0.48, IC.y - 0.15, 0.05], p_d: islet.d[0] ? islet.d[0].toArray() : IC.toArray(), p_capillaires: caps[0].getPointAt(0.3).toArray(),
    },
    mech(id, s) {
      show = id ? s : null;
      zym.sources = show === 'zymogene' || show === 'cck' ? acini.flatMap(toLumen) : [];
      juice.on = ['zymogene', 'cck', 'secretine', 'enterokinase'].includes(show);
      bicarb.sources = show === 'secretine' ? ductWall : [];
      cck.on = show === 'cck';
      insulin.on = show === 'insuline';
      glucagon.on = show === 'glucagon' || show === 'somatostatine';
      somato.on = show === 'somatostatine';
    },
    param(name, v) { if (name === 'glycemie') glyc = v; },
    tick(dt, t) {
      zym.rate = show === 'cck' ? 1 : 0.35;
      insulin.density = show === 'insuline' ? 0.1 + 0.9 * glyc : 1;
      glucagon.density = show === 'glucagon' ? 0.1 + 0.9 * (1 - glyc) : show === 'somatostatine' ? 0.15 : 1;
      zym.tick(dt); juice.tick(dt); bicarb.tick(dt); cck.tick(dt); insulin.tick(dt); glucagon.tick(dt); somato.tick(dt);
      // Trypsinogen becomes trypsin only far down the duct: in the duodenum.
      if (juice.on) {
        const im = juice.im; const m = new THREE.Matrix4(); const p = new THREE.Vector3();
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); p.setFromMatrixPosition(m); im.setColorAt(i, show === 'enterokinase' && p.x > 1.0 && p.y < -1 ? active : grey); }
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
      imB.material.emissiveIntensity = show === 'insuline' ? 0.1 + 0.5 * glyc * (0.5 + 0.5 * Math.sin(t * 5)) : 0.06;
      imA.material.emissiveIntensity = show === 'glucagon' ? 0.1 + 0.5 * (1 - glyc) * (0.5 + 0.5 * Math.sin(t * 5)) : show === 'somatostatine' ? 0.0 : 0.06;
      acini.forEach((ac) => { ac.gran.material.emissiveIntensity = show === 'zymogene' || show === 'cck' ? 0.4 + 0.3 * Math.sin(t * 6) : 0.3; });
    },
    legend(id, s) {
      if (!id) return null;
      if (id === 'glycemie') {
        if (s === 'insuline') return [[C.b, 'Insuline']];
        if (s === 'glucagon') return [[C.a, 'Glucagon']];
        return [['#FFFFFF', 'Somatostatine'], [C.a, 'Glucagon freiné']];
      }
      const L = [['#FF8A65', 'Grains de zymogène'], ['#9E9E9E', 'Trypsinogène']];
      if (s === 'cck') L.push(['#FFD54F', 'Gastrine, CCK']);
      if (s === 'secretine') L.push(['#4FC3F7', 'Eau et bicarbonates']);
      if (s === 'enterokinase') L.push(['#FF7043', 'Trypsine (dans le duodénum)']);
      return L;
    },
  };
}

export const SCENES = { organes, salive, lobule, travee, pancreas };
