// The scenes of Les glandes endocrines, drawn from code to Pr Chakroun's
// description (lib/histo/systems/endocrine.js): the hypothalamo-pituitary
// axis, the anterior lobe's cords, the thyroid follicle at rest and at work,
// the parathyroid with the bone it acts on, and the adrenal's zones.
// Schematic, and said to be so on the screen.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tube, swarm, dummyOf, word, flow, exchange } from './common.js';

const rnd = (i) => { const x = Math.sin(i * 47.77) * 43758.5453; return x - Math.floor(x); };
const C = { art: '#E53935', vein: '#3F6FD8', portal: '#7E57C2', nerve: '#FFD54F' };

// ======================================== L'AXE HYPOTHALAMO-HYPOPHYSAIRE (×5)

export function axe(kit) {
  const { THREE } = kit;
  const O = { rough: 0.5, coat: 0.4 };
  // The hypothalamus: the floor of the brain around the third ventricle.
  const hyp = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.9, 1.0, 3, 0.15), kit.mat('h_hypothalamus', '#E9C9C2', { opacity: 0.35, rough: 0.6 }));
  hyp.position.set(0, 1.45, -0.1);
  kit.add('h_hypothalamus', hyp);
  const v3 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.9), kit.mat(null, '#B3E5FC', { opacity: 0.4, rough: 0.3 }));
  v3.position.set(0, 1.55, -0.1);
  kit.add(null, v3);
  word(kit, 'IIIe ventricule', [0.0, 2.0, 0.3], 0.07);
  // Magnocellular neurons (to the posterior lobe), parvocellular ones (to the eminence).
  const magno = [[-0.6, 1.6, 0.1], [0.6, 1.55, 0.1]].map((p) => new THREE.Vector3(...p));
  const parvo = [[-0.3, 1.25, 0.25], [0.3, 1.25, 0.25], [0.0, 1.32, 0.3]].map((p) => new THREE.Vector3(...p));
  const nm = kit.mat('h_hypothalamus', '#FFB74D', O), pm = kit.mat('h_hypothalamus', '#4FC3F7', O);
  magno.forEach((p) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), nm); n.position.copy(p); kit.add('h_hypothalamus', n); });
  parvo.forEach((p) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), pm); n.position.copy(p); kit.add('h_hypothalamus', n); });

  // ---- the median eminence and the stalk
  const em = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), kit.mat('h_eminence', '#F3C9BB', { rough: 0.5 }));
  em.scale.set(1.2, 0.6, 1); em.position.set(0.05, 0.92, 0.05);
  kit.add('h_eminence', em);
  const stalk = tube(kit, 'h_tige', [[0.05, 0.92, 0.0], [0.08, 0.55, 0.0], [0.15, 0.15, -0.05]], 0.1, '#F1D3C5', { ...O, opacity: 0.7 });
  // Tuberal lobe: a sleeve over the front of the stalk.
  tube(kit, 'h_tuberal', [[0.02, 0.85, 0.08], [0.0, 0.55, 0.1], [-0.05, 0.25, 0.15]], 0.06, '#F7A98A', O);

  // ---- the two lobes: anterior in front, intermediate between, posterior behind
  const ant = new THREE.Mesh(new THREE.SphereGeometry(0.48, 32, 22), kit.mat('h_anterieur', '#F08A6C', { rough: 0.5, coat: 0.4 }));
  ant.scale.set(1.1, 0.85, 0.75); ant.position.set(-0.25, -0.25, 0.3);
  kit.add('h_anterieur', ant);
  const post = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 20), kit.mat('h_posterieur', '#F3E5C7', { rough: 0.5, coat: 0.4 }));
  post.scale.set(1, 0.95, 0.9); post.position.set(0.3, -0.2, -0.3);
  kit.add('h_posterieur', post);
  const inter = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.5), kit.mat('h_intermediaire', '#E7B2A0', { rough: 0.5 }));
  inter.position.set(0.08, -0.2, 0.0); inter.rotation.y = 0.6;
  kit.add('h_intermediaire', inter);
  {
    const cm = kit.mat('h_intermediaire', '#FFF8E1', { opacity: 0.7, rough: 0.2 });
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), cm); c.position.set(0.12, -0.38 + k * 0.12, 0.05 - k * 0.03); kit.add('h_intermediaire', c); }
  }
  // ---- the sella turcica under it all
  const sella = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 16, Math.PI, Math.PI, Math.PI * 0.55, Math.PI * 0.45), kit.mat('h_selle', '#ECE6D8', { side: THREE.DoubleSide, rough: 0.5 }));
  sella.position.set(0.0, 0.2, 0.0);
  kit.add('h_selle', sella);

  // ---- axons: magnocellular down the stalk to the posterior lobe, parvocellular to the eminence
  const axonMat = kit.mat('h_tige', C.nerve, { rough: 0.4, emissive: '#2A2000' });
  const magnoAx = magno.map((p, k) => tube(kit, 'h_tige', [p.toArray(), [p.x * 0.4, 1.1, 0.0], [0.07, 0.6, -0.02], [0.2, 0.05, -0.2], [0.3 + (k ? 0.1 : -0.1), -0.25, -0.3]], 0.012, null, { material: axonMat, seg: 60, radial: 5 }).curve);
  const hering = magnoAx.map((c) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), kit.mat('h_posterieur', '#FFCA28', { rough: 0.4 })); b.position.copy(c.getPointAt(1)); kit.add('h_posterieur', b); return b; });
  const parvoAx = parvo.map((p) => tube(kit, 'h_hypothalamus', [p.toArray(), [p.x * 0.5, 1.08, 0.15], [0.05, 0.95, 0.12]], 0.008, '#4FC3F7', { rough: 0.4, seg: 30, radial: 5 }).curve);

  // ---- the portal system: primary plexus in the eminence, long portal veins, secondary plexus
  const capMat = kit.mat('h_porte', C.art, { rough: 0.35, coat: 0.6 });
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const loop = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16), capMat); loop.position.set(0.05 + Math.cos(a) * 0.12, 0.92, 0.05 + Math.sin(a) * 0.12); loop.rotation.set(a, 0, 0.5); kit.add('h_porte', loop); }
  tube(kit, 'h_porte', [[-0.8, 1.0, 0.3], [-0.4, 0.98, 0.2], [-0.05, 0.94, 0.12]], 0.022, C.art, O);
  tube(kit, 'h_porte', [[0.9, -0.55, -0.2], [0.6, -0.4, -0.3], [0.45, -0.25, -0.35]], 0.022, C.art, O);
  const portal = [[-0.03, 0.88, 0.14], [-0.06, 0.88, 0.18]].map((s, k) => tube(kit, 'h_porte', [s, [-0.1 - k * 0.04, 0.5, 0.22], [-0.2 - k * 0.05, 0.1, 0.3]], 0.018, C.portal, O).curve);
  const secondary = Array.from({ length: 4 }, (_, k) => tube(kit, 'h_porte', Array.from({ length: 8 }, (_, i) => { const a = i * 0.9 + k; return [-0.25 + 0.3 * Math.cos(a), -0.25 + 0.2 * Math.sin(a * 1.3), 0.3 + 0.15 * Math.sin(a)]; }), 0.012, null, { material: capMat, seg: 50, radial: 5 }).curve);
  const efferent = tube(kit, 'h_porte', [[-0.6, -0.35, 0.3], [-0.9, -0.5, 0.2], [-1.2, -0.55, 0.1]], 0.025, C.vein, O).curve;

  const factors = flow(kit, 30, 0.018, '#4FC3F7', { curves: parvoAx, speed: 0.4, on: false, glow: 0.9 });
  const down = flow(kit, 30, 0.02, '#4FC3F7', { curves: portal, speed: 0.4, on: false, glow: 0.9 });
  const inLobe = flow(kit, 40, 0.018, '#4FC3F7', { curves: secondary, speed: 0.4, on: false, glow: 0.9 });
  const hormones = flow(kit, 30, 0.022, '#FF8A65', { curves: [efferent], speed: 0.4, on: false, glow: 0.9 });
  const neuro = flow(kit, 50, 0.02, '#FFCA28', { curves: magnoAx, speed: 0.25, on: false, glow: 0.9 });
  let show = null;

  return {
    view: { pos: [0.9, 0.5, 5.6], target: [0, 0.45, 0] },
    limits: { minDistance: 0.8, maxDistance: 8 },
    anchors: {
      h_hypothalamus: [-0.8, 1.75, 0.35], h_eminence: [0.3, 0.95, 0.2], h_tige: [0.2, 0.55, 0.1], h_posterieur: [0.6, -0.3, -0.1],
      h_anterieur: [-0.55, -0.4, 0.55], h_intermediaire: [0.1, -0.5, 0.15], h_tuberal: [-0.1, 0.62, 0.2], h_porte: [-0.17, 0.4, 0.3], h_selle: [0.0, -0.75, 0.3],
    },
    mech(id, s) {
      show = id ? s : null;
      factors.on = s === 'parvo' || s === 'portales';
      down.on = s === 'portales' || s === 'sortie';
      inLobe.on = s === 'portales' || s === 'sortie';
      hormones.on = s === 'sortie' || s === 'controle';
      neuro.on = id === 'neuro';
    },
    tick(dt, t) {
      factors.tick(dt); down.tick(dt); inLobe.tick(dt); hormones.tick(dt); neuro.tick(dt);
      hering.forEach((h) => h.scale.setScalar(show === 'hering' ? 1 + 0.25 * (0.5 + 0.5 * Math.sin(t * 4)) : 1));
    },
    legend(id) {
      if (id === 'porte') return [['#4FC3F7', 'Facteurs hypothalamiques'], ['#FF8A65', 'Hormones antéhypophysaires']];
      if (id === 'neuro') return [['#FFCA28', 'Ocytocine, vasopressine']];
      return null;
    },
  };
}

// ============================================ LE LOBE ANTÉRIEUR (×400)

export function antehypo(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const TYPES = {
    somato: { part: 'a_somato', color: '#FF9800' },
    mammo: { part: 'a_mammo', color: '#E53935' },
    thyreo: { part: 'a_thyreo', color: '#1E88E5' },
    cortico: { part: 'a_cortico', color: '#8E24AA' },
    gonado: { part: 'a_gonado', color: '#5E35B1' },
    chromo: { part: 'a_chromo', color: '#ECEFF1' },
  };
  const lists = Object.fromEntries(Object.keys(TYPES).map((k) => [k, []]));
  // Cords running across, wavy; capillaries between them.
  const cords = [];
  for (let c = 0; c < 4; c++) {
    const y = -0.9 + c * 0.6;
    cords.push(new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) => new THREE.Vector3(-1.5 + i * 0.5, y + 0.12 * Math.sin(i * 1.3 + c), -0.1 + 0.08 * Math.cos(i + c)))));
  }
  let n = 0;
  cords.forEach((cord) => {
    for (let s = 0; s <= 26; s++) {
      const t = s / 26, p = cord.getPointAt(t), tan = cord.getTangentAt(t);
      const nn = new THREE.Vector3(0, 0, 1).cross(tan).normalize(), bb = new THREE.Vector3().crossVectors(tan, nn);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const dir = nn.clone().multiplyScalar(Math.cos(a)).add(bb.clone().multiplyScalar(Math.sin(a)));
        if (dir.z > 0.6) continue;                        // open the front of each cord
        const r = rnd(++n);
        const outer = Math.abs(dir.y) > 0.5;
        const type = outer && r < 0.65 ? 'somato' : r < 0.18 ? 'mammo' : r < 0.42 ? 'cortico' : r < 0.52 ? 'gonado' : r < 0.58 ? 'thyreo' : r < 0.7 ? 'chromo' : 'somato';
        lists[type].push({ p: p.clone().addScaledVector(dir, 0.13), look: p });
      }
    }
  });
  const ims = {};
  for (const [k, ty] of Object.entries(TYPES)) {
    const geo = k === 'thyreo' ? new RoundedBoxGeometry(0.12, 0.09, 0.12, 2, 0.025) : new THREE.IcosahedronGeometry(k === 'gonado' ? 0.055 : 0.06, 1);
    const im = swarm(kit, ty.part, lists[k].length, geo, ty.color, { glow: 0.06 });
    lists[k].forEach((c, i) => { d.position.copy(c.p); d.lookAt(c.look); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    ims[k] = im;
  }
  // Folliculo-stellate cells: a few white stars among the cords.
  const fs = kit.mat('a_stellaires', '#FFFFFF', { rough: 0.4 });
  for (let k = 0; k < 5; k++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), fs));
    for (let j = 0; j < 4; j++) { const a = (j / 4) * Math.PI * 2; const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.12, 3, 5), fs); arm.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0); arm.rotation.z = a + Math.PI / 2; g.add(arm); }
    const p = cords[k % 4].getPointAt(0.15 + k * 0.17);
    g.position.copy(p).add(new THREE.Vector3(0, 0, 0.02));
    kit.add('a_stellaires', g);
  }
  // Fenestrated capillaries between the cords.
  const caps = [];
  for (let c = 0; c < 3; c++) {
    const y = -0.6 + c * 0.6;
    caps.push(tube(kit, 'a_capillaires', Array.from({ length: 7 }, (_, i) => [-1.5 + i * 0.5, y + 0.05 * Math.sin(i * 1.7 + c), -0.2]), 0.06, '#EF9A9A', { rough: 0.4, opacity: 0.75 }).curve);
  }

  const stim = flow(kit, 30, 0.022, '#4FC3F7', { curves: caps, speed: 0.4, on: false, glow: 0.9 });
  const release = exchange(kit, 40, 0.022, '#FFEB3B', { glow: 0.9 });
  const feedback = flow(kit, 30, 0.022, '#EF5350', { curves: caps.map((c) => new THREE.CatmullRomCurve3(c.getPoints(10).reverse())), speed: 0.4, on: false, glow: 0.9 });
  let show = null, phase = 0;
  const target = { tsh: 'thyreo', acth: 'cortico', gh: 'somato' };

  return {
    view: { pos: [0.3, 0.2, 4.4], target: [0, 0.05, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: {
      a_somato: lists.somato[3].p.toArray(), a_mammo: lists.mammo[5].p.toArray(), a_thyreo: lists.thyreo[2].p.toArray(), a_cortico: lists.cortico[8].p.toArray(),
      a_gonado: lists.gonado[4].p.toArray(), a_chromo: lists.chromo[6].p.toArray(), a_stellaires: cords[1].getPointAt(0.32).toArray(), a_capillaires: caps[1].getPointAt(0.7).toArray(),
    },
    mech(id, s) { show = id === 'regulation' ? s : null; phase = 0; },
    tick(dt, t) {
      phase = show ? (phase + dt) % 6 : 0;
      const ty = show && target[show];
      stim.on = !!ty && phase < 2;
      release.sources = ty && phase >= 2 && phase < 4 ? lists[ty].filter((_, i) => i % 2 === 0).map((c) => ({ curve: new THREE.CatmullRomCurve3([c.p, c.p.clone().add(new THREE.Vector3(0.001, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.2 })) : [];
      feedback.on = !!ty && phase >= 4;
      for (const [k, im] of Object.entries(ims)) {
        const lit = k === ty;
        im.material.emissiveIntensity = lit ? (phase < 4 ? 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(t * 6)) : 0.0) : 0.06;
      }
      stim.tick(dt); release.tick(dt); feedback.tick(dt);
    },
    legend(id, s) {
      if (id !== 'regulation') return null;
      const L = { tsh: ['TRH', 'TSH', 'T3, T4 (feed-back)'], acth: ['CRH', 'ACTH', 'Glucocorticoïdes (feed-back)'], gh: ['GRF', 'GH', 'Somatostatine'] }[s];
      return L ? [['#4FC3F7', L[0]], ['#FFEB3B', L[1]], ['#EF5350', L[2]]] : null;
    },
  };
}

// ============================================ LA THYROÏDE (×400)

export function thyroide(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const centres = [[-0.75, 0.55], [0.1, 0.7], [0.85, 0.45], [-0.45, -0.25], [0.45, -0.3], [-1.05, -0.8], [0.0, -0.95], [1.05, -0.85]].map(([x, y]) => new THREE.Vector3(x, y, -0.1));
  const N = 150;
  const dirs = [];
  for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const v = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); if (v.z <= 0.2) dirs.push(v); }
  const cells = swarm(kit, 'y_thyreocytes', centres.length * dirs.length, new RoundedBoxGeometry(1, 1, 1, 2, 0.15), '#F3A0A8', { glow: 0.04 });
  const colloidMat = kit.mat('y_colloide', '#F06292', { rough: 0.25, coat: 0.6, side: THREE.DoubleSide });
  const colloids = centres.map((c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, Math.PI, Math.PI), colloidMat); m.position.copy(c); kit.add('y_colloide', m); return m; });
  const vac = swarm(kit, 'y_colloide', centres.length * 8, new THREE.SphereGeometry(1, 10, 8), '#FFFFFF', { glow: 0.3 });
  // C cells: pale and large, set in the epithelium but never touching the colloid.
  const cAt = [[-0.3, 0.3], [0.5, 0.2], [-0.85, -0.05], [0.25, -0.75]].map(([x, y]) => new THREE.Vector3(x, y, -0.05));
  const cc = kit.mat('y_cellulesC', '#F5F5F5', { rough: 0.4 });
  cAt.forEach((p) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 2), cc); m.position.copy(p); kit.add('y_cellulesC', m); });
  // Capillaries wrapping the follicles.
  const capCurves = [];
  for (let k = 0; k < 4; k++) capCurves.push(tube(kit, 'y_capillaires', Array.from({ length: 10 }, (_, i) => [-1.6 + i * 0.36, -1.1 + k * 0.72 + 0.12 * Math.sin(i * 1.4 + k), -0.55]), 0.03, '#E53935', { rough: 0.4 }).curve);

  const S = { repos: { R: 0.42, h: 0.05, col: '#F06292', vac: 0 }, active: { R: 0.3, h: 0.13, col: '#7986CB', vac: 1 } };
  let cur = { ...S.repos }, variant = 'repos', show = null;
  const layout = () => {
    let i = 0;
    centres.forEach((c, f) => {
      dirs.forEach((dir) => {
        const p = c.clone().addScaledVector(dir, cur.R + cur.h / 2);
        d.position.copy(p); d.lookAt(c.clone().addScaledVector(dir, 3)); d.scale.set(0.085 + 0.025 * (1 - cur.vac), 0.085, cur.h); d.updateMatrix(); cells.setMatrixAt(i++, d.matrix);
      });
      colloids[f].scale.setScalar(cur.R * 0.99);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        d.position.copy(c).add(new THREE.Vector3(Math.cos(a) * cur.R * 0.85, Math.sin(a) * cur.R * 0.85, 0.02)); d.lookAt(c); d.scale.setScalar(0.035 * cur.vac + 0.0001); d.updateMatrix(); vac.setMatrixAt(f * 8 + k, d.matrix);
      }
    });
    cells.instanceMatrix.needsUpdate = true; vac.instanceMatrix.needsUpdate = true;
  };
  const target = new THREE.Color();
  layout();
  const calc = exchange(kit, 30, 0.02, '#FFEB3B', { glow: 0.9 });
  const hormones = exchange(kit, 40, 0.018, '#FFAB91', { glow: 0.8 });

  return {
    view: { pos: [0.3, 0.2, 4.6], target: [0, -0.1, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: { y_thyreocytes: centres[1].clone().add(new THREE.Vector3(0.0, 0.48, 0.1)).toArray(), y_colloide: centres[3].clone().add(new THREE.Vector3(0, 0, 0.1)).toArray(), y_cellulesC: cAt[1].toArray(), y_capillaires: capCurves[2].getPointAt(0.85).toArray() },
    param(name, v) { if (name === 'variant') variant = S[v] ? v : 'repos'; },
    mech(id, s) {
      show = id ? s : null;
      calc.sources = s === 'calcitonine' ? cAt.map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0.001, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.35, dir: () => new THREE.Vector3(0, -0.3, -1) })) : [];
      hormones.sources = s === 'active' ? centres.map((c) => ({ curve: new THREE.CatmullRomCurve3([c.clone().add(new THREE.Vector3(-0.3, 0, 0)), c.clone().add(new THREE.Vector3(0.3, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.3, dir: () => new THREE.Vector3(0, 0, -1) })) : [];
    },
    tick(dt, t) {
      const to = S[variant], k = Math.min(1, dt * 1.5);
      const before = cur.R;
      cur.R += (to.R - cur.R) * k; cur.h += (to.h - cur.h) * k; cur.vac += (to.vac - cur.vac) * k;
      if (Math.abs(before - cur.R) > 1e-4 || show === 'resorption') {
        if (show === 'resorption') cur.vac = 1 + 0.3 * Math.sin(t * 4);
        layout();
      }
      target.set(to.col); colloidMat.color.lerp(target, k);
      calc.tick(dt); hormones.tick(dt);
    },
    legend(id, s) {
      if (s === 'calcitonine') return [['#FFEB3B', 'Calcitonine']];
      if (s === 'active') return [['#FFAB91', 'T3, T4']];
      return null;
    },
  };
}

// ======================================== LES PARATHYROÏDES ET LE CALCIUM (×400)

export function para(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // The gland on the left: cords of chief cells, oxyphils, fat.
  const chief = [], oxy = [];
  for (let c = 0; c < 4; c++) {
    for (let i = 0; i < 16; i++) {
      const p = new THREE.Vector3(-1.5 + i * 0.065 * 1.2, -0.9 + c * 0.55 + 0.08 * Math.sin(i * 0.8 + c), -0.1 + 0.05 * Math.cos(i));
      for (let k = 0; k < 2; k++) (rnd(c * 40 + i * 2 + k) < 0.15 ? oxy : chief).push(p.clone().add(new THREE.Vector3(0, k * 0.09, (k - 0.5) * 0.08)));
    }
  }
  const put = (list, part, r, color) => { const im = swarm(kit, part, list.length, new THREE.IcosahedronGeometry(r, 1), color, { glow: 0.05 }); list.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); return im; };
  const chiefIm = put(chief, 'p_principales', 0.045, '#F3E5F5');
  put(oxy, 'p_oxyphiles', 0.065, '#F06292');
  const fat = kit.mat('p_adipocytes', '#FFF3B0', { rough: 0.4 });
  [[-1.2, 0.95], [-0.6, 0.9], [-1.4, -1.15], [-0.75, -1.2]].forEach(([x, y]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), fat); f.position.set(x, y, -0.15); kit.add('p_adipocytes', f); });
  word(kit, 'Parathyroïde', [-1.0, 1.35, 0.2], 0.07);

  // The bone on the right: a trabecula with osteoclasts in their lacunae and a row of osteoblasts.
  const bone = new THREE.Mesh(new RoundedBoxGeometry(1.0, 2.2, 0.6, 3, 0.1), kit.mat('p_os', '#ECE3D0', { rough: 0.6 }));
  bone.position.set(1.15, 0, -0.15);
  kit.add('p_os', bone);
  const ocl = [-0.6, 0.1, 0.7].map((y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), kit.mat('p_os', '#7B1FA2', { rough: 0.5 })); m.scale.set(0.8, 1.3, 1); m.position.set(0.64, y, 0.0); kit.add('p_os', m); return m; });
  const obl = Array.from({ length: 7 }, (_, k) => { const m = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.12, 0.12, 2, 0.03), kit.mat('p_os', '#1E88E5', { rough: 0.5 })); m.position.set(0.6, -0.95 + k * 0.08 + (k > 3 ? 1.2 : 0), 0.05); kit.add('p_os', m); return m; });
  word(kit, 'Os', [1.2, 1.3, 0.25], 0.08);
  // The capillary between them.
  const cap = tube(kit, 'p_sang', [[-1.6, -0.2, 0.15], [-0.6, -0.1, 0.2], [0.1, 0.0, 0.2], [0.45, 0.0, 0.15]], 0.06, '#EF9A9A', { rough: 0.4, opacity: 0.8 });

  const pth = flow(kit, 40, 0.022, '#FFEB3B', { curves: [cap.curve], speed: 0.35, on: false, glow: 0.9 });
  const calcitonin = flow(kit, 30, 0.022, '#80DEEA', { curves: [new THREE.CatmullRomCurve3([new THREE.Vector3(0.0, 1.4, 0.2), new THREE.Vector3(0.3, 0.6, 0.2), obl[5].position.clone()])], speed: 0.35, on: false, glow: 0.9 });
  const caOut = exchange(kit, 40, 0.022, '#FFFFFF', { glow: 0.6 });
  const caIn = exchange(kit, 40, 0.022, '#FFFFFF', { glow: 0.6 });
  let show = null;

  return {
    view: { pos: [0.1, 0.15, 6.0], target: [-0.15, 0, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    anchors: { p_principales: chief[30].toArray(), p_oxyphiles: oxy[3] ? oxy[3].toArray() : [-1, 0, 0], p_adipocytes: [-0.6, 0.9, 0.05], p_os: [1.15, -0.2, 0.2], p_sang: [-0.3, -0.12, 0.3] },
    mech(id, s) {
      show = id === 'calcium' ? s : null;
      pth.on = s === 'pth' || s === 'osteoclastes' || s === 'rein';
      calcitonin.on = s === 'osteoblastes' || s === 'rein';
      caOut.sources = s === 'osteoclastes' ? ocl.map((m) => ({ curve: new THREE.CatmullRomCurve3([m.position, m.position.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: 0.4, dir: () => new THREE.Vector3(-1, 0.2, 0.3) })) : [];
      caIn.sources = s === 'osteoblastes' ? obl.map((m) => ({ curve: new THREE.CatmullRomCurve3([m.position, m.position.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: -1, reach: 0.4, dir: () => new THREE.Vector3(-1, 0.1, 0.3) })) : [];
    },
    tick(dt, t) {
      pth.tick(dt); calcitonin.tick(dt); caOut.tick(dt); caIn.tick(dt);
      chiefIm.material.emissiveIntensity = show === 'pth' ? 0.2 + 0.3 * Math.sin(t * 5) : 0.05;
      ocl.forEach((m) => { m.scale.set(0.8, 1.3, 1).multiplyScalar(show === 'osteoclastes' ? 1 + 0.1 * Math.sin(t * 5) : 1); });
      obl.forEach((m) => { m.material.emissive.setRGB(0, 0, show === 'osteoblastes' ? 0.3 + 0.2 * Math.sin(t * 5) : 0); m.material.userData.baseEmissive?.copy(m.material.emissive); });
    },
    legend(id) { return id === 'calcium' ? [['#FFEB3B', 'Parathormone'], ['#80DEEA', 'Calcitonine (cellules C)'], ['#FFFFFF', 'Calcium']] : null; },
  };
}

// ============================================ LA SURRÉNALE (×40)

export function surrenale(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const W = 2.6, Z = 0.5;
  const band = (part, y0, y1, color, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(W, y1 - y0, Z * 2), kit.mat(part, color, { rough: 0.8, coat: 0, opacity: o.opacity ?? 0.45 }));
    m.position.set(0, (y0 + y1) / 2, -0.05); kit.add(part, m); return m;
  };
  band('s_capsule', 1.3, 1.4, '#E9D5C1', { opacity: 0.9 });
  band('s_glomerulee', 1.0, 1.3, '#F6E0A8');
  band('s_fasciculee', 0.0, 1.0, '#FBF3D5');
  band('s_reticulee', -0.5, 0.0, '#D99A74');
  band('s_medulla', -1.4, -0.5, '#B98A6A');
  const cell = new RoundedBoxGeometry(1, 1, 1, 2, 0.2);
  const put = (part, list, color, sz) => { const im = swarm(kit, part, list.length, cell, color, { glow: 0.04 }); list.forEach((p, i) => { d.position.copy(p); d.scale.set(...sz); d.rotation.set(0, 0, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); return im; };
  // Glomerulosa: arches. Fasciculata: straight columns of big spongy cells. Reticularis: a net.
  const glo = [];
  for (let k = 0; k < 6; k++) for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); glo.push(new THREE.Vector3(-1.1 + k * 0.44 + Math.cos(a) * 0.17, 1.05 + Math.sin(a) * 0.17, 0.3)); }
  const fas = [];
  for (let k = 0; k < 9; k++) for (let i = 0; i < 8; i++) fas.push(new THREE.Vector3(-1.15 + k * 0.29, 0.06 + i * 0.12, 0.3));
  const ret = [];
  for (let i = 0; i < 60; i++) ret.push(new THREE.Vector3(-1.2 + rnd(i) * 2.4, -0.45 + rnd(i + 1) * 0.4, 0.3));
  const med = [];
  for (let i = 0; i < 70; i++) { const p = new THREE.Vector3(-1.2 + rnd(i + 9) * 2.4, -1.35 + rnd(i + 10) * 0.8, 0.3); if (Math.hypot(p.x, p.y + 1.0) > 0.28) med.push(p); }
  const imG = put('s_glomerulee', glo, '#E6B84D', [0.07, 0.07, 0.07]);
  const imF = put('s_fasciculee', fas, '#FFF8E1', [0.12, 0.1, 0.1]);
  const imR = put('s_reticulee', ret, '#A1574A', [0.06, 0.06, 0.06]);
  const medList = med.map((p, i) => ({ p, ad: rnd(i + 99) < 0.7 }));
  const imAd = put('s_medulla', medList.filter((m) => m.ad).map((m) => m.p), '#8D5524', [0.085, 0.085, 0.085]);
  const imNa = put('s_medulla', medList.filter((m) => !m.ad).map((m) => m.p), '#C68642', [0.085, 0.085, 0.085]);
  // Vacuoles in the spongiocytes.
  const vac = swarm(kit, 's_fasciculee', fas.length * 2, new THREE.SphereGeometry(0.018, 8, 6), '#FFFFFF', { glow: 0.2 });
  fas.forEach((p, i) => { for (let k = 0; k < 2; k++) { d.position.set(p.x + (k - 0.5) * 0.04, p.y, p.z + 0.05); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix(); vac.setMatrixAt(i * 2 + k, d.matrix); } });

  // Vessels: capsular artery, short loops through the cortex, long arteries to the medulla, central vein.
  const capArt = tube(kit, 's_capsule', [[-1.3, 1.36, 0.4], [0, 1.37, 0.42], [1.3, 1.36, 0.4]], 0.04, C.art, { rough: 0.4 });
  const loops = [-0.95, -0.35, 0.25, 0.85].map((x) => tube(kit, 's_capsule', [[x, 1.34, 0.38], [x + 0.05, 0.7, 0.38], [x - 0.03, 0.05, 0.38], [x + 0.03, -0.45, 0.38]], 0.014, '#EF5350', { rough: 0.4, seg: 30, radial: 5 }).curve);
  const longs = [-0.65, 0.55].map((x) => tube(kit, 's_capsule', [[x, 1.34, 0.42], [x, 0.0, 0.42], [x * 0.6, -0.8, 0.42]], 0.022, C.art, { rough: 0.4 }).curve);
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, Z * 2 + 0.1, 28, 1, true), kit.mat('s_veine', C.vein, { side: THREE.DoubleSide, rough: 0.35, coat: 0.5 }));
  vein.rotation.x = Math.PI / 2; vein.position.set(0, -1.0, -0.05);
  kit.add('s_veine', vein);
  const sinus = [-0.8, 0.8].map((x) => new THREE.CatmullRomCurve3([new THREE.Vector3(x, -0.5, 0.38), new THREE.Vector3(x * 0.6, -0.8, 0.38), new THREE.Vector3(0, -1.0, 0.3)]));

  const blood = flow(kit, 80, 0.02, '#FF5252', { curves: [capArt.curve, ...loops, ...longs, ...sinus], speed: 0.35, on: false, glow: 0.7 });
  const zoneOut = exchange(kit, 50, 0.02, '#FFEB3B', { glow: 0.9 });
  const catecho = exchange(kit, 50, 0.02, '#FF5252', { glow: 0.9 });
  const src = (list) => list.filter((_, i) => i % 3 === 0).map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0.001, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.25, dir: () => new THREE.Vector3(0, -0.4, 0.8) }));
  const colors = { aldo: '#FFEB3B', cortisol: '#FF9800', androgenes: '#BA68C8' };
  let show = null;

  return {
    view: { pos: [0.4, 0.2, 5.4], target: [0, 0.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      s_capsule: [1.1, 1.38, 0.5], s_glomerulee: [-1.1, 1.15, 0.4], s_fasciculee: [0.9, 0.5, 0.4], s_reticulee: [-0.9, -0.25, 0.4],
      s_medulla: [0.9, -1.15, 0.4], s_veine: [0, -1.0, 0.45],
    },
    mech(id, s) {
      show = id === 'surrenale' ? s : null;
      blood.on = !!show;
      zoneOut.sources = s === 'aldo' ? src(glo) : s === 'cortisol' ? src(fas) : s === 'androgenes' ? src(ret) : [];
      if (colors[s]) zoneOut.im.material.color.set(colors[s]), zoneOut.im.material.emissive.set(colors[s]);
      catecho.sources = s === 'stress' ? src(med) : [];
    },
    tick(dt, t) {
      blood.speed = show === 'stress' ? 0.6 : 0.35;
      blood.tick(dt); zoneOut.tick(dt); catecho.tick(dt);
      const pulse = 0.25 + 0.25 * Math.sin(t * 5);
      imG.material.emissiveIntensity = show === 'aldo' ? pulse : 0.04;
      imF.material.emissiveIntensity = show === 'cortisol' ? pulse : 0.04;
      imR.material.emissiveIntensity = show === 'androgenes' ? pulse : 0.04;
      imAd.material.emissiveIntensity = imNa.material.emissiveIntensity = show === 'stress' ? pulse : 0.04;
    },
    legend(id, s) {
      if (id !== 'surrenale') return null;
      if (s === 'aldo') return [[colors.aldo, 'Aldostérone']];
      if (s === 'cortisol') return [[colors.cortisol, 'Cortisol']];
      if (s === 'androgenes') return [[colors.androgenes, 'Androgènes (DHEA)']];
      if (s === 'stress') return [['#FF5252', 'Adrénaline, noradrénaline'], ['#8D5524', 'Cellules à adrénaline'], ['#C68642', 'Cellules à noradrénaline']];
      return [['#FF5252', 'Sang']];
    },
  };
}

export const SCENES = { axe, antehypo, thyroide, para, surrenale };
