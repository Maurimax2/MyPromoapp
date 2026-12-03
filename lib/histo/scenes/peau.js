// The scenes of La peau et ses annexes, drawn from code to Pr Chakroun Feki's
// description (lib/histo/systems/peau.js): a block of skin with its annexes,
// the epidermis cell by cell, the pilosebaceous unit, the sweat glands, and
// the mammary gland through the stages of life. Schematic, and said to be so.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, tube, swarm, dummyOf, word, flow, exchange, swept } from './common.js';

const rnd = (i) => { const x = Math.sin(i * 73.13) * 43758.5453; return x - Math.floor(x); };
const C = {
  epi: '#E8B49A', jonction: '#FFE082', pap: '#F6CFC4', ret: '#EBB6A6', hypo: '#F7E2A8', fat: '#FFF1B8',
  hair: '#4E342E', art: '#E53935', vein: '#3F6FD8', nerve: '#FFD54F', seb: '#F8E4B8', gland: '#F3A6B6',
};

/**
 * A slab between two surfaces y = bottom(x, z) and y = top(x, z), over the
 * block's footprint: the layers of the skin, closed on every side so the cut
 * faces show.
 */
function slab(kit, part, bottom, top, color, o = {}) {
  const { THREE } = kit;
  const X = o.X ?? 1.3, Z = o.Z ?? 0.5, NX = o.nx ?? 60, NZ = o.nz ?? 24;
  const pos = [], idx = [];
  const grid = (f, flip) => {
    const base = pos.length / 3;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = -X + (2 * X * i) / NX, z = -Z + (2 * Z * j) / NZ;
      pos.push(x, f(x, z), z);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = base + j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
  };
  grid(top, false);
  grid(bottom, true);
  // The four sides, a strip each.
  const side = (pts) => {
    const base = pos.length / 3;
    pts.forEach(([x, z]) => { pos.push(x, bottom(x, z), z); pos.push(x, top(x, z), z); });
    for (let k = 0; k < pts.length - 1; k++) { const a = base + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  };
  const N = 80;
  side(Array.from({ length: N + 1 }, (_, k) => [-X + (2 * X * k) / N, Z]));
  side(Array.from({ length: N + 1 }, (_, k) => [X - (2 * X * k) / N, -Z]));
  side(Array.from({ length: N + 1 }, (_, k) => [X, Z - (2 * Z * k) / N]));
  side(Array.from({ length: N + 1 }, (_, k) => [-X, -Z + (2 * Z * k) / N]));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, kit.mat(part, color, { rough: 0.75, coat: 0.15, side: THREE.DoubleSide, ...o.mat }));
  kit.add(part, m, o.parent);
  return m;
}

// ===================================================== LA PEAU (×20)

export function peau(kit) {
  const { THREE } = kit;
  const TOP = 1.0;
  const papil = (x, z) => 0.8 + 0.07 * Math.sin(x * 9) * Math.cos(z * 6);
  slab(kit, 'k_epiderme', papil, (x, z) => TOP + 0.008 * Math.sin(x * 20 + z * 7), C.epi);
  slab(kit, 'k_jonction', (x, z) => papil(x, z) - 0.014, papil, C.jonction);
  slab(kit, 'k_derme_pap', () => 0.6, (x, z) => papil(x, z) - 0.014, C.pap, { mat: { opacity: 0.45 } });
  slab(kit, 'k_derme_ret', () => 0.06, () => 0.6, C.ret, { mat: { opacity: 0.4 } });
  slab(kit, 'k_hypoderme', () => -0.75, () => 0.06, C.hypo, { mat: { opacity: 0.3 } });
  // Collagen bundles on the cut face, fat lobules in the hypodermis.
  {
    const cm = kit.mat('k_derme_ret', '#D98C7C', { rough: 0.6 });
    for (let k = 0; k < 7; k++) {
      const y = 0.12 + k * 0.065;
      tube(kit, 'k_derme_ret', Array.from({ length: 9 }, (_, i) => [-1.28 + i * 0.32, y + 0.02 * Math.sin(i * 1.7 + k), 0.502]), 0.012, null, { material: cm, seg: 60, radial: 5 });
    }
    const fat = swarm(kit, 'k_hypoderme', 60, new THREE.SphereGeometry(0.075, 14, 10), C.fat, { glow: 0.05 });
    const d = dummyOf(THREE);
    for (let i = 0; i < 60; i++) { d.position.set(-1.2 + (i % 15) * 0.17 + (Math.floor(i / 15) % 2) * 0.08, -0.65 + Math.floor(i / 15) * 0.17, -0.3); d.updateMatrix(); fat.setMatrixAt(i, d.matrix); }
  }

  // ---- a hair follicle, slanted, with its sebaceous gland and arrector muscle
  const fol = [[-0.55, TOP + 0.3, 0.38], [-0.6, TOP, 0.38], [-0.75, 0.5, 0.38], [-0.9, 0.0, 0.38]];
  tube(kit, 'k_poil', fol, 0.022, C.hair, { rough: 0.4, coat: 0.6 });
  tube(kit, 'k_poil', fol.slice(1), 0.065, '#E7A98F', { rough: 0.6, opacity: 0.55 });
  {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), kit.mat('k_poil', '#C48068', { rough: 0.6 }));
    bulb.position.set(-0.91, -0.03, 0.38);
    kit.add('k_poil', bulb);
    const sm = kit.mat('k_sebacee', C.seb, { rough: 0.5 });
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), sm);
      s.position.set(-0.6 + (k % 2) * 0.07, 0.6 - Math.floor(k / 2) * 0.09, 0.38 + (k % 2 ? 0.04 : -0.04));
      kit.add('k_sebacee', s);
    }
  }
  tube(kit, 'k_arrecteur', [[-0.8, 0.3, 0.38], [-0.55, 0.45, 0.38], [-0.35, 0.72, 0.38]], 0.014, '#C2554F', { rough: 0.5 });

  // ---- an eccrine sweat gland: a coil deep in the dermis, a duct to the surface
  const coilPts = Array.from({ length: 40 }, (_, i) => { const a = i * 0.9; return [0.6 + 0.12 * Math.cos(a) + 0.03 * Math.sin(i), 0.12 + 0.02 * Math.sin(a * 1.3) + (i % 7) * 0.006, 0.32 + 0.12 * Math.sin(a)]; });
  tube(kit, 'k_eccrine', coilPts, 0.03, C.gland, { rough: 0.5, seg: 240 });
  const duct = tube(kit, 'k_eccrine', [coilPts[39], [0.55, 0.4, 0.38], [0.5, 0.7, 0.4], [0.53, 0.85, 0.4], [0.5, TOP + 0.01, 0.4]], 0.02, '#E79BAA', { rough: 0.5 });

  // ---- the vessels: deep and superficial plexus, loops in the papillae
  const vMat = kit.mat('k_vaisseaux', C.art, { rough: 0.35, coat: 0.6 });
  const vvMat = kit.mat('k_vaisseaux', C.vein, { rough: 0.35, coat: 0.6 });
  for (const [y, m] of [[0.08, vMat], [0.62, vMat], [0.05, vvMat], [0.58, vvMat]]) {
    tube(kit, 'k_vaisseaux', Array.from({ length: 9 }, (_, i) => [-1.25 + i * 0.31, y + 0.015 * Math.sin(i * 2), m === vMat ? 0.33 : 0.27]), 0.016, null, { material: m, seg: 60, radial: 6 });
  }
  for (const x of [-0.25, 0.25, 1.0]) tube(kit, 'k_vaisseaux', [[x, 0.08, 0.33], [x + 0.03, 0.35, 0.33], [x, 0.62, 0.33]], 0.011, null, { material: vMat, seg: 20, radial: 5 });
  const loops = [];
  const loopMat = kit.mat('k_vaisseaux', '#EF5350', { rough: 0.35, coat: 0.6, emissive: '#000000' });
  for (let k = 0; k < 8; k++) {
    const x = -1.15 + k * 0.33;
    const peak = Math.min(0.86, 0.8 + 0.07 * Math.sin(x * 9) * Math.cos(0.33 * 6) - 0.04);
    const t = tube(kit, 'k_vaisseaux', [[x - 0.03, 0.62, 0.33], [x - 0.025, peak - 0.03, 0.33], [x, peak, 0.33], [x + 0.025, peak - 0.03, 0.33], [x + 0.03, 0.62, 0.33]], 0.009, null, { material: loopMat, seg: 30, radial: 5 });
    loops.push(t);
  }

  // ---- the encapsulated endings: Pacini in the hypodermis, Meissner in a papilla
  const pac = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.05 + k * 0.025, 18, 12), kit.mat('k_pacini', k === 0 ? C.nerve : '#E1F5FE', { opacity: k === 0 ? 1 : 0.28, rough: 0.3 }));
    sh.scale.set(1, 1.5, 1);
    pac.add(sh);
  }
  pac.position.set(0.05, -0.4, 0.35);
  kit.add('k_pacini', pac);
  tube(kit, 'k_pacini', [[0.05, -0.55, 0.35], [0.1, -0.7, 0.35], [0.3, -0.74, 0.35]], 0.01, C.nerve, { rough: 0.4 });
  {
    const mm = kit.mat('k_meissner', '#FFE0B2', { rough: 0.4 });
    for (let k = 0; k < 5; k++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 14), mm);
      disc.position.set(0.95 + (k % 2) * 0.008, 0.69 + k * 0.016, 0.3);
      kit.add('k_meissner', disc);
    }
    tube(kit, 'k_meissner', [[0.95, 0.66, 0.3], [0.97, 0.75, 0.31], [0.95, 0.77, 0.3]], 0.005, C.nerve, { rough: 0.4 });
  }

  // ---- what moves
  const blood = flow(kit, 60, 0.012, '#FF8A80', { curves: loops.map((l) => l.curve), speed: 0.3, glow: 0.7 });
  const sweat = flow(kit, 40, 0.016, '#81D4FA', { curves: [duct.curve], speed: 0.4, on: false, glow: 0.8 });
  const heat = exchange(kit, 50, 0.02, '#FFAB40', { glow: 0.9 });
  const toxins = exchange(kit, 40, 0.02, '#76FF03', { glow: 0.8 });
  const touch = flow(kit, 20, 0.014, C.nerve, { curves: [new THREE.CatmullRomCurve3([new THREE.Vector3(0.05, -0.4, 0.35), new THREE.Vector3(0.1, -0.7, 0.35), new THREE.Vector3(0.3, -0.74, 0.35)])], speed: 0.6, on: false, glow: 1 });
  const surface = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, TOP, 0.2), new THREE.Vector3(1.2, TOP, 0.2)]);
  let show = null, chaleur = 0.5, stretch = 0, pulse = 0;

  return {
    view: { pos: [1.4, 1.1, 5.8], target: [0, 0.15, 0] },
    limits: { minDistance: 0.8, maxDistance: 8 },
    anchors: {
      k_epiderme: [-0.2, TOP + 0.02, 0.52], k_jonction: [0.15, 0.78, 0.52], k_derme_pap: [-0.05, 0.68, 0.52], k_derme_ret: [0.2, 0.35, 0.52],
      k_hypoderme: [-0.4, -0.35, 0.52], k_poil: [-0.58, TOP + 0.2, 0.22], k_sebacee: [-0.55, 0.62, 0.3], k_arrecteur: [-0.42, 0.6, 0.22],
      k_eccrine: [0.62, 0.12, 0.3], k_vaisseaux: [1.1, 0.62, 0.35], k_pacini: [0.05, -0.3, 0.35], k_meissner: [0.95, 0.74, 0.34],
    },
    mech(id, s) {
      show = id ? s : null;
      sweat.on = show === 'sueur' || show === 'perte';
      heat.sources = show === 'perte' || show === 'vaso' ? [{ curve: surface, a: 0, b: 1, out: 1, reach: 0.4, dir: () => new THREE.Vector3(0, 1, 0.1) }] : [];
      toxins.sources = show === 'barriere' ? [{ curve: surface, a: 0, b: 1, out: -1, reach: 0.4, dir: () => new THREE.Vector3(0, 1, 0.1) }] : [];
      touch.on = show === 'tact';
    },
    param(name, v) { if (name === 'chaleur') chaleur = v; },
    tick(dt, t) {
      const hot = show === 'vaso' || show === 'perte' || show === 'sueur' ? chaleur : 0.5;
      blood.speed = 0.15 + 0.4 * hot; blood.density = 0.2 + 0.8 * hot;
      loopMat.emissive.setRGB(0.5 * hot * hot, 0.05 * hot, 0);
      loopMat.userData.baseEmissive.copy(loopMat.emissive);
      loops.forEach((l) => { l.mesh.scale.setScalar(1); });
      sweat.density = show === 'sueur' || show === 'perte' ? Math.max(0.05, chaleur) : 1;
      heat.rate = 0.2 + 0.8 * hot;
      blood.tick(dt); sweat.tick(dt); heat.tick(dt); toxins.tick(dt); touch.tick(dt);
      stretch = approach(stretch, show === 'traction' ? 1 : 0, dt * 2);
      kit.root.scale.x = 1 + 0.07 * stretch * (0.5 + 0.5 * Math.sin(t * 2));
      pulse = show === 'tact' ? 0.5 + 0.5 * Math.sin(t * 8) : approach(pulse, 0, dt * 3);
      pac.scale.setScalar(1 - 0.08 * pulse);
    },
    legend(id, s) {
      if (!id) return null;
      if (id === 'thermo') return [['#FF8A80', 'Sang des papilles'], ['#FFAB40', 'Chaleur perdue'], ['#81D4FA', 'Sueur']];
      if (s === 'barriere') return [['#76FF03', 'Toxines, arrêtées par la couche cornée']];
      if (s === 'tact') return [[C.nerve, 'Influx nerveux']];
      return null;
    },
  };
}

// ================================================== L'ÉPIDERME (×1000)

export function epiderme(kit) {
  const { THREE } = kit;
  const NX = 9, NZ = 3, W = 0.2;
  const X0 = -((NX - 1) * W) / 2, Z0 = -((NZ - 1) * W) / 2;
  const d = dummyOf(THREE);
  const layer = (part, rows, y0, h, w, color, o = {}) => {
    const geo = new RoundedBoxGeometry(w, h, w * (o.zf ?? 1), 2, Math.min(w, h) * 0.25);
    const n = rows * NX * NZ;
    const im = swarm(kit, part, n, geo, color, { glow: 0.03, opacity: o.opacity });
    const list = [];
    let k = 0;
    for (let r = 0; r < rows; r++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = X0 + i * W + (r % 2 ? W / 2 : 0) + (o.jitter ? (rnd(k) - 0.5) * 0.03 : 0), y = y0 + r * h * (o.gap ?? 1.05), z = Z0 + j * W;
      d.position.set(x, y + h / 2, z); d.rotation.set(0, o.twist ? rnd(k + 3) * 0.4 : 0, 0); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(k++, d.matrix);
      list.push(new THREE.Vector3(x, y + h / 2, z));
    }
    return { im, list };
  };
  // ---- the dermal papilla below, and the basement membrane
  {
    const pap = new THREE.Mesh(new THREE.BoxGeometry(NX * W + 0.3, 0.45, NZ * W + 0.2), kit.mat('e_derme', '#F6CFC4', { rough: 0.9, coat: 0 }));
    pap.position.y = -0.245;
    kit.add('e_derme', pap);
    tube(kit, 'e_derme', [[-0.5, -0.4, 0.33], [-0.45, -0.1, 0.33], [-0.3, -0.06, 0.33], [-0.2, -0.1, 0.33], [-0.15, -0.4, 0.33]], 0.022, C.art, { rough: 0.4 });
    const bm = new THREE.Mesh(new THREE.BoxGeometry(NX * W + 0.3, 0.018, NZ * W + 0.2), kit.mat(null, C.jonction, { rough: 0.6 }));
    bm.position.y = -0.012;
    kit.add(null, bm);
  }
  const basal = layer('e_basale', 1, 0, 0.24, 0.17, '#B5651D');
  const spin = layer('e_epineuse', 4, 0.26, 0.15, 0.18, '#E3A37E', { twist: true, jitter: true });
  const gran = layer('e_granuleuse', 3, 0.9, 0.075, 0.2, '#D99A86');
  const clear = layer('e_claire', 1, 1.15, 0.03, 0.21, '#F8E9DF', { opacity: 0.7 });
  const corn = layer('e_cornee', 5, 1.2, 0.022, 0.22, '#F2E3C9', { gap: 1.6 });
  // Nuclei: round low down, flat and dark higher up, none in the corneum.
  const nuclei = swarm(kit, null, basal.list.length + spin.list.length + gran.list.length, new THREE.SphereGeometry(0.04, 10, 8), '#4A148C', { glow: 0.05 });
  [...basal.list.map((p) => [p, [1, 1.2, 1]]), ...spin.list.map((p) => [p, [1, 1, 1]]), ...gran.list.map((p) => [p, [1, 0.45, 1]])].forEach(([p, s], i) => {
    d.position.copy(p).setZ(p.z + 0.06); d.rotation.set(0, 0, 0); d.scale.set(...s); d.updateMatrix(); nuclei.setMatrixAt(i, d.matrix);
  });
  // Keratohyalin granules in the granular cells.
  const kh = swarm(kit, 'e_granuleuse', gran.list.length * 5, new THREE.SphereGeometry(0.012, 6, 5), '#311B92', { glow: 0.05 });
  gran.list.forEach((p, i) => { for (let k = 0; k < 5; k++) { d.position.set(p.x + (rnd(i * 5 + k) - 0.5) * 0.14, p.y, p.z + 0.08 + (rnd(i * 5 + k + 1) - 0.5) * 0.04); d.scale.setScalar(1); d.updateMatrix(); kh.setMatrixAt(i * 5 + k, d.matrix); } });

  // ---- the melanocyte, its dendrites among the keratinocytes
  const melaPos = new THREE.Vector3(X0 + 2 * W + W / 2, 0.12, Z0 + W + 0.1);
  const mela = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), kit.mat('e_melanocyte', '#6D4C41', { rough: 0.5 }));
  mela.scale.set(1, 1.3, 1); mela.position.copy(melaPos);
  kit.add('e_melanocyte', mela);
  const dendrites = [[-0.35, 0.55], [0.0, 0.62], [0.35, 0.5], [0.6, 0.3]].map(([dx, h]) => tube(kit, 'e_melanocyte', [melaPos.toArray(), [melaPos.x + dx * 0.5, melaPos.y + h * 0.5, melaPos.z + 0.02], [melaPos.x + dx, melaPos.y + h, melaPos.z]], 0.014, '#6D4C41', { rough: 0.5 }).curve);
  // ---- the Langerhans cell, high in the spinous layer
  const lang = new THREE.Group();
  {
    const m = kit.mat('e_langerhans', '#ECEFF1', { rough: 0.5 });
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), m); lang.add(b);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.2, 3, 5), m); arm.position.set(Math.cos(a) * 0.12, Math.sin(a) * 0.08, 0.02); arm.rotation.z = a + Math.PI / 2; lang.add(arm); }
    lang.position.set(X0 + 6 * W, 0.66, Z0 + W + 0.12);
    kit.add('e_langerhans', lang);
  }
  // ---- the Merkel cell and the nerve disc under it
  {
    const mk = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), kit.mat('e_merkel', '#B39DDB', { rough: 0.5 }));
    mk.position.set(X0 + 7.5 * W, 0.1, Z0 + W + 0.12);
    kit.add('e_merkel', mk);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 16), kit.mat('e_merkel', C.nerve, { rough: 0.4, emissive: '#3A2C00' }));
    disc.position.set(mk.position.x, 0.03, mk.position.z);
    kit.add('e_merkel', disc);
    tube(kit, 'e_merkel', [[mk.position.x, 0.02, mk.position.z], [mk.position.x + 0.05, -0.15, mk.position.z], [mk.position.x + 0.15, -0.4, mk.position.z]], 0.01, C.nerve, { rough: 0.4 });
  }

  // ---- motion: a tracer keratinocyte climbing, flakes leaving, melanin
  const tracer = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.2, 0.17, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#FFB74D', emissive: '#FF6F00', emissiveIntensity: 0.5, roughness: 0.5 }));
  tracer.visible = false;
  tracer.position.set(X0 + 4 * W, 0.12, Z0 + 2 * W + 0.12);
  kit.root.add(tracer);
  const flakes = swarm(kit, null, 6, new THREE.BoxGeometry(0.22, 0.02, 0.22), '#F2E3C9', { glow: 0.05 });
  const melanin = flow(kit, 50, 0.016, '#3E2723', { curves: dendrites, speed: 0.35, on: false, glow: 0.05 });
  const caps = swarm(kit, 'e_basale', basal.list.length, new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#3E2723', { glow: 0.02 });
  basal.list.forEach((p, i) => { d.position.set(p.x, p.y + 0.06, p.z + 0.06); d.scale.set(1, 0.6, 1); d.updateMatrix(); caps.setMatrixAt(i, d.matrix); });
  caps.visible = false;
  const lipids = exchange(kit, 40, 0.014, '#FFF59D', { glow: 0.7 });
  let show = null, climb = 0, flake = 0, uv = 0;
  const yOf = (c) => (c < 0.2 ? 0.12 : c < 0.55 ? 0.12 + (c - 0.2) * 1.9 : c < 0.75 ? 0.79 + (c - 0.55) * 1.6 : 1.11 + (c - 0.75) * 0.6);

  return {
    view: { pos: [1.2, 1.1, 5.2], target: [0, 0.5, 0] },
    limits: { minDistance: 0.5, maxDistance: 6 },
    anchors: {
      e_basale: [X0 - 0.12, 0.12, 0.3], e_epineuse: [X0 - 0.12, 0.55, 0.3], e_granuleuse: [X0 - 0.1, 1.0, 0.3], e_claire: [X0 - 0.1, 1.17, 0.3],
      e_cornee: [X0 + 0.2, 1.38, 0.3], e_melanocyte: melaPos.toArray(), e_langerhans: lang.position.toArray(), e_merkel: [X0 + 7.5 * W, 0.1, Z0 + W + 0.2], e_derme: [-0.3, -0.25, 0.4],
    },
    mech(id, s) {
      show = id ? s : null;
      tracer.visible = id === 'keratinisation';
      climb = s === 'mitose' ? 0 : s === 'montee' ? 0.3 : s === 'ciment' ? 0.6 : s === 'desquamation' ? 0.85 : climb;
      melanin.on = id === 'melanine' && s !== 'synthese';
      caps.visible = id === 'melanine' && (s === 'coiffe' || s === 'uv');
      lipids.sources = s === 'ciment' ? gran.list.filter((_, i) => i % 3 === 0).map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0.001, 0, 0))]), a: 0, b: 1, out: 1, reach: 0.12, dir: () => new THREE.Vector3(rnd(p.x * 7) - 0.5, 0.2, 0.6) })) : [];
    },
    tick(dt, t) {
      if (show && tracer.visible) {
        climb = Math.min(1, climb + dt * 0.04);
        const c = climb;
        tracer.position.y = yOf(c);
        // It flattens as it climbs, and loses its colour at the top.
        const flat = c < 0.2 ? 1 : c < 0.55 ? 0.75 : c < 0.75 ? 0.38 : 0.12;
        tracer.scale.set(1 + 0.3 * c, flat, 1 + 0.3 * c);
      }
      flake = show === 'desquamation' ? (flake + dt * 0.25) % 1 : 0;
      for (let i = 0; i < 6; i++) {
        const f = (flake + i / 6) % 1;
        d.position.set(X0 + (i % 3) * 0.6 + 0.2, 1.32 + f * 0.6, Z0 + (i % 2) * 0.3); d.rotation.set(f * 0.8, i, f * 0.5); d.scale.setScalar(show === 'desquamation' ? 1 - f * 0.6 : 0); d.updateMatrix(); flakes.setMatrixAt(i, d.matrix);
      }
      flakes.instanceMatrix.needsUpdate = true;
      uv = show === 'uv' ? approach(uv, 1, dt) : approach(uv, 0, dt);
      melanin.speed = 0.3 + 0.4 * uv;
      melanin.tick(dt); lipids.tick(dt);
      mela.material.emissiveIntensity = 0;
      lang.rotation.z = Math.sin(t * 0.5) * 0.1;
    },
    legend(id, s) {
      if (id === 'melanine') return [['#3E2723', 'Grains de mélanine']];
      if (id === 'keratinisation') return s === 'ciment' ? [['#FFB74D', 'Un kératinocyte en ascension'], ['#FFF59D', 'Contenu des kératinosomes']] : [['#FFB74D', 'Un kératinocyte en ascension']];
      return null;
    },
  };
}

// ============================================ L'APPAREIL PILO-SÉBACÉ (×100)

export function follicule(kit) {
  const { THREE } = kit;
  const unit = new THREE.Group();
  kit.root.add(unit);
  const half = (r, h, color, part, o = {}) => {
    const g = new THREE.CylinderGeometry(r, r, h, 32, 1, true, Math.PI / 2, Math.PI);
    const m = new THREE.Mesh(g, kit.mat(part, color, { side: THREE.DoubleSide, rough: 0.6, ...o }));
    m.position.y = -h / 2 + 0.1;
    kit.add(part, m, unit);
    return m;
  };
  // Concentric half-shells, from the shaft out to the fibrous sac.
  const H = 2.2;
  half(0.3, H, '#E8CBB8', 'f_sac');
  half(0.25, H, '#F0B9A3', 'f_gaine_ext');
  half(0.18, H, '#F7D9A8', 'f_gaine_int');
  const shaft = new THREE.Group();
  unit.add(shaft);
  {
    const sm = kit.mat('f_tige', '#5D4037', { rough: 0.4, coat: 0.6 });
    const cortex = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, H + 0.8, 24), sm);
    cortex.position.y = 0.3; shaft.add(cortex);
    const med = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, H + 0.82, 12), kit.mat('f_tige', '#8D6E63', { rough: 0.5 }));
    med.position.set(0, 0.3, 0.09); shaft.add(med);
    kit.add('f_tige', shaft, unit);
  }
  // The bulb, its germinative cells and melanocytes around the papilla.
  const BY = -H + 0.05;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 18, Math.PI / 2, Math.PI), kit.mat('f_bulbe', '#B9785F', { side: THREE.DoubleSide, rough: 0.6 }));
  bulb.position.y = BY;
  kit.add('f_bulbe', bulb, unit);
  const pap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), kit.mat('f_papille', '#F6CFC4', { rough: 0.6 }));
  pap.scale.set(1, 1.3, 1); pap.position.set(0, BY - 0.08, 0.02);
  kit.add('f_papille', pap, unit);
  tube(kit, 'f_papille', [[0.05, BY - 0.5, 0.05], [0.02, BY - 0.2, 0.1], [0, BY + 0.05, 0.12], [-0.03, BY - 0.2, 0.1], [-0.06, BY - 0.5, 0.05]], 0.015, C.art, { rough: 0.4, parent: unit });
  const germ = swarm(kit, 'f_bulbe', 40, new THREE.SphereGeometry(0.035, 10, 8), '#6A3E8C', { glow: 0.1, parent: unit });
  const d = dummyOf(THREE);
  for (let i = 0; i < 40; i++) { const a = Math.PI / 2 + (i / 40) * Math.PI; const r = 0.22 + 0.04 * (i % 2); d.position.set(Math.cos(a) * r, BY + 0.08 + 0.05 * Math.sin(i), -Math.sin(a) * r * 0.9); d.updateMatrix(); germ.setMatrixAt(i, d.matrix); }

  // ---- the sebaceous gland: periphery small and dividing, centre swollen with lipid
  const SG = new THREE.Vector3(-0.62, -0.45, -0.05);
  const sebCells = [];
  for (let i = 0; i < 70; i++) {
    const y = 1 - (2 * (i + 0.5)) / 70, rr = Math.sqrt(1 - y * y), a = i * 2.39996;
    const dir = new THREE.Vector3(Math.cos(a) * rr, y * 1.2, Math.sin(a) * rr);
    if (dir.z > 0.2) continue;
    const shell = 0.35 + 0.65 * rnd(i);
    sebCells.push({ p: dir.multiplyScalar(0.32 * shell).add(SG), shell });
  }
  const sebIm = swarm(kit, 'f_sebacee', sebCells.length, new THREE.IcosahedronGeometry(1, 1), C.seb, { glow: 0.05, parent: unit });
  const sebNuc = swarm(kit, null, sebCells.length, new THREE.SphereGeometry(1, 8, 6), '#4A148C', { glow: 0.05, parent: unit });
  const capsule = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16, Math.PI / 2, Math.PI), kit.mat('f_sebacee', '#E6C79C', { side: THREE.DoubleSide, opacity: 0.45, rough: 0.5 }));
  capsule.scale.y = 1.2; capsule.position.copy(SG);
  kit.add('f_sebacee', capsule, unit);
  const sebDuct = tube(kit, 'f_sebacee', [SG.clone().add(new THREE.Vector3(0.15, 0.3, 0)).toArray(), [-0.32, -0.05, 0], [-0.15, 0.02, 0]], 0.04, '#E6C79C', { rough: 0.5, parent: unit });
  // The arrector, under the gland, up to the epidermis.
  const arr = tube(kit, 'f_arrecteur', [[-0.3, -1.1, 0], [-0.75, -0.85, 0], [-1.1, 0.1, 0], [-1.25, 0.35, 0]], 0.04, '#C2554F', { rough: 0.5, parent: unit });

  // ---- the epidermis on top, the follicle opening through it
  const epi = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 1.0), kit.mat(null, '#E8B49A', { rough: 0.7 }));
  epi.position.set(0, 0.42, -0.1);
  kit.add(null, epi);
  word(kit, 'Épiderme', [1.1, 0.6, 0.3], 0.07);

  // Sebaceous cells laid out by how far they have come: small at the rim, big and pale inside.
  let life = 0;
  const layoutSeb = (shiftIn) => {
    sebCells.forEach((c, i) => {
      const s = ((c.shell + shiftIn) % 1);
      const p = c.p.clone().sub(SG).normalize().multiplyScalar(0.32 * (1 - s * 0.85)).add(SG);
      const size = 0.035 + 0.05 * s;
      d.position.copy(p); d.scale.setScalar(size); d.updateMatrix(); sebIm.setMatrixAt(i, d.matrix);
      d.scale.setScalar(s > 0.85 ? 0.0001 : 0.022 * (1 - 0.6 * s)); d.updateMatrix(); sebNuc.setMatrixAt(i, d.matrix);
      sebIm.setColorAt(i, new THREE.Color(C.seb).lerp(new THREE.Color('#9575CD'), Math.max(0, 0.6 - s)));
    });
    sebIm.instanceMatrix.needsUpdate = true; sebNuc.instanceMatrix.needsUpdate = true;
    if (sebIm.instanceColor) sebIm.instanceColor.needsUpdate = true;
  };
  layoutSeb(0);
  const sebum = flow(kit, 40, 0.025, '#FFF59D', { curves: [new THREE.CatmullRomCurve3([SG.clone(), ...sebDuct.curve.getPoints(6), new THREE.Vector3(-0.1, 0.3, 0.05), new THREE.Vector3(-0.1, 0.55, 0.1), new THREE.Vector3(0.6, 0.53, 0.35)])], speed: 0.3, on: false, glow: 0.8, parent: unit });
  let show = null, lift = 0, tilt = 0;

  unit.rotation.z = -0.38;
  return {
    view: { pos: [0.8, -0.5, 6.6], target: [-0.1, -0.7, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      f_tige: [0.25, 0.85, 0.15], f_gaine_int: [0.08, -0.6, 0.22], f_gaine_ext: [0.2, -1.0, 0.22], f_sac: [0.34, -1.4, 0.22],
      f_bulbe: [0.02, -2.15, 0.3], f_papille: [-0.25, -2.25, 0.2], f_sebacee: [-0.95, -0.4, 0.2], f_arrecteur: [-1.35, -0.25, 0.1],
    },
    mech(id, s) {
      show = id ? s : null;
      sebum.on = s === 'lipides' || s === 'film';
    },
    tick(dt, t) {
      if (show === 'lipides' || show === 'mitoses' || show === 'film') { life = (life + dt * 0.05) % 1; layoutSeb(life); }
      sebum.tick(dt);
      germ.material.emissiveIntensity = show === 'pousse' || show === 'mitoses' ? 0.3 + 0.3 * Math.sin(t * 6) : 0.1;
      lift = show === 'pousse' ? (lift + dt * 0.05) % 0.3 : approach(lift, 0, dt);
      shaft.position.y = lift;
      tilt = approach(tilt, show === 'arrecteur' ? 1 : 0, dt * 1.5);
      unit.rotation.z = -0.38 + 0.3 * tilt;
      arr.mesh.scale.set(1, 1, 1);
    },
    legend(id, s) {
      if (id !== 'sebum') return null;
      if (s === 'lipides' || s === 'film') return [['#FFF59D', 'Sébum'], ['#9575CD', 'Cellules périphériques (mitoses)']];
      return null;
    },
  };
}

// ============================================ LES GLANDES SUDORIPARES (×400)

export function sudoripare(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // The dermis behind, the epidermis above.
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), kit.mat(null, '#F6D5CB', { rough: 0.9, coat: 0 }));
  back.position.set(0, 0.2, -0.6);
  kit.add(null, back);
  const epi = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 1.3), kit.mat(null, '#E8B49A', { rough: 0.7 }));
  epi.position.set(0, 1.62, -0.05);
  kit.add(null, epi);

  // ---- the eccrine coil: a tube made of cells, clear and dark, wrapped in myoepithelium
  const coil = new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const a = i * 0.85; return new THREE.Vector3(-0.55 + 0.32 * Math.cos(a) + 0.08 * Math.sin(i * 0.7), -0.85 + 0.12 * Math.sin(a * 0.6) + (i % 5) * 0.03, 0.28 * Math.sin(a)); }), false, 'centripetal');
  const N = 120, R = 6;
  const clearList = [], darkList = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), p = coil.getPointAt(t), tan = coil.getTangentAt(t);
    const n = new THREE.Vector3(0, 1, 0).cross(tan).normalize(), b = new THREE.Vector3().crossVectors(tan, n);
    for (let k = 0; k < R; k++) {
      const a = (k / R) * Math.PI * 2;
      const dir = n.clone().multiplyScalar(Math.cos(a)).add(b.clone().multiplyScalar(Math.sin(a)));
      ((i + k) % 3 === 0 ? darkList : clearList).push({ p: p.clone().addScaledVector(dir, 0.075), look: p.clone().addScaledVector(dir, 2) });
    }
  }
  const cellGeo = new RoundedBoxGeometry(0.05, 0.05, 0.07, 1, 0.012);
  const put = (list, part, color) => { const im = swarm(kit, part, list.length, cellGeo, color, { glow: 0.04 }); list.forEach((c, i) => { d.position.copy(c.p); d.lookAt(c.look); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); return im; };
  put(clearList, 's_claires', '#F8C9CF');
  put(darkList, 's_sombres', '#7E57C2');
  const myo = tube(kit, 's_myo', Array.from({ length: 200 }, (_, i) => { const t = i / 199, p = coil.getPointAt(t), tan = coil.getTangentAt(t); const n = new THREE.Vector3(0, 1, 0).cross(tan).normalize(), b = new THREE.Vector3().crossVectors(tan, n); const a = t * 80; return p.clone().addScaledVector(n.multiplyScalar(Math.cos(a)).add(b.multiplyScalar(Math.sin(a))), 0.115).toArray(); }), 0.008, '#8D6E63', { rough: 0.5, seg: 600, radial: 4 });
  const duct = tube(kit, 's_excreteur', [coil.getPointAt(1).toArray(), [-0.3, -0.4, 0.1], [-0.4, 0.2, 0.05], [-0.25, 0.8, 0.1], [-0.35, 1.3, 0.05], [-0.28, 1.76, 0.05]], 0.06, '#D98FA0', { rough: 0.5 });
  tube(kit, 's_excreteur', duct.curve.getPoints(30).map((p) => p.toArray()), 0.075, '#EDB9C3', { rough: 0.5, opacity: 0.4 });

  // ---- the apocrine gland: a wide tube, emptying into a hair follicle
  const apo = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => { const a = i * 0.9; return new THREE.Vector3(0.7 + 0.28 * Math.cos(a), -0.95 + 0.06 * i * 0.3, 0.25 * Math.sin(a)); }), false, 'centripetal');
  const apoT = tube(kit, 's_apocrine', apo.getPoints(80).map((p) => p.toArray()), 0.13, '#F3A6B6', { rough: 0.5, opacity: 0.75, seg: 200 });
  tube(kit, 's_apocrine', apo.getPoints(80).map((p) => p.toArray()), 0.06, '#FFF3E0', { rough: 0.5, seg: 200 });
  const apoDuct = tube(kit, 's_apocrine', [apo.getPointAt(1).toArray(), [0.85, -0.3, 0.05], [0.95, 0.2, 0.0]], 0.045, '#E79BAA', { rough: 0.5 });
  tube(kit, null, [[1.25, 1.9, 0], [1.1, 1.0, 0], [0.95, 0.2, 0], [0.85, -0.2, 0]], 0.09, '#E7A98F', { rough: 0.6, opacity: 0.6 });
  tube(kit, null, [[1.3, 2.3, 0], [1.1, 1.0, 0], [0.92, 0.2, 0]], 0.03, '#4E342E', { rough: 0.4 });
  word(kit, 'Poil', [1.45, 1.95, 0.2], 0.07);

  // ---- capillaries round the coil
  const caps = [0, 1, 2].map((k) => tube(kit, 's_capillaires', Array.from({ length: 10 }, (_, i) => { const a = i * 0.8 + k * 2; return [-0.55 + 0.45 * Math.cos(a), -0.85 + 0.25 * Math.sin(i * 0.6 + k), 0.4 * Math.sin(a)]; }), 0.018, C.art, { rough: 0.35, coat: 0.6 }).curve);

  const filtrate = exchange(kit, 50, 0.02, '#81D4FA', { glow: 0.8 });
  const lumen = flow(kit, 60, 0.018, '#81D4FA', { curves: [coil], speed: 0.25, on: false, glow: 0.8 });
  const out = flow(kit, 50, 0.02, '#4FC3F7', { curves: [duct.curve], speed: 0.4, on: false, glow: 0.8 });
  const drops = exchange(kit, 20, 0.04, '#B3E5FC', { glow: 0.6 });
  const blue = new THREE.Color('#81D4FA'), salty = new THREE.Color('#FFE082');
  let show = null, sq = 0;

  return {
    view: { pos: [0.4, 0.1, 6.5], target: [0.1, 0.05, 0] },
    limits: { minDistance: 0.6, maxDistance: 8 },
    anchors: {
      s_claires: coil.getPointAt(0.3).add(new THREE.Vector3(0, 0.1, 0.1)).toArray(), s_sombres: coil.getPointAt(0.55).add(new THREE.Vector3(0, -0.1, 0.1)).toArray(),
      s_myo: coil.getPointAt(0.8).add(new THREE.Vector3(0, 0.12, 0.1)).toArray(), s_excreteur: [-0.42, 0.4, 0.15], s_apocrine: [0.95, -0.75, 0.3], s_capillaires: caps[0].getPointAt(0.3).toArray(),
    },
    mech(id, s) {
      show = id === 'sueur' ? s : null;
      filtrate.sources = show === 'filtrat' ? caps.map((c) => ({ curve: c, a: 0, b: 1, out: 1, reach: 0.15 })) : [];
      lumen.on = ['secretion', 'myo', 'excretion'].includes(show);
      out.on = show === 'excretion' || show === 'myo';
      drops.sources = show === 'excretion' ? [{ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 1.76, 0.05), new THREE.Vector3(-0.26, 1.76, 0.05)]), a: 0, b: 1, out: 1, reach: 0.35, dir: () => new THREE.Vector3(0, 1, 0.3) }] : [];
    },
    tick(dt, t) {
      sq = show === 'myo' ? 0.5 + 0.5 * Math.sin(t * 3) : approach(sq, 0, dt * 3);
      lumen.speed = 0.25 + 0.3 * sq; out.speed = 0.4 + 0.3 * sq;
      myo.mesh.scale.setScalar(1 - 0.02 * sq);
      filtrate.tick(dt); lumen.tick(dt); out.tick(dt); drops.tick(dt);
      // The filtrate becomes sweat, rich in urea and sodium, on its way up the duct.
      if (out.on) {
        const im = out.im; const m = new THREE.Matrix4(); const p = new THREE.Vector3();
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); p.setFromMatrixPosition(m); im.setColorAt(i, blue.clone().lerp(salty, Math.min(1, Math.max(0, (p.y + 0.4) / 2)))); }
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    },
    legend(id, s) {
      if (id !== 'sueur') return null;
      const L = [['#81D4FA', 'Ultrafiltrat du plasma']];
      if (s === 'excretion') L.push(['#FFE082', 'Sueur définitive (urée, sodium)']);
      return L;
    },
  };
}

// ============================================ LA GLANDE MAMMAIRE (×5)

export function mamelle(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // The breast, cut in half to show the lobes; the nipple pointing at the viewer's right.
  const skin = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28, 0, Math.PI), kit.mat(null, '#F1C2A8', { opacity: 0.18, side: THREE.DoubleSide, rough: 0.5 }));
  skin.rotation.y = Math.PI / 2; skin.scale.set(1, 1, 0.8);
  kit.add(null, skin);
  const NIP = new THREE.Vector3(1.05, 0, 0);
  const nip = new THREE.Group();
  {
    const areola = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.04, 30), kit.mat('m_mamelon', '#A1665E', { rough: 0.6 }));
    areola.rotation.z = Math.PI / 2; areola.position.set(0.96, 0, 0); nip.add(areola);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 20), kit.mat('m_mamelon', '#8D5249', { rough: 0.6 }));
    n.rotation.z = Math.PI / 2; n.position.set(1.06, 0, 0); nip.add(n);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const tub = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), kit.mat('m_mamelon', '#B57A70', { rough: 0.6 })); tub.position.set(0.99, Math.cos(a) * 0.23, Math.sin(a) * 0.23); nip.add(tub); }
    kit.add('m_mamelon', nip);
  }
  // Fat and connective tissue filling the breast.
  const fatN = 160;
  const fat = swarm(kit, 'm_tissu', fatN, new THREE.SphereGeometry(1, 12, 9), C.fat, { glow: 0.03, opacity: 0.85 });
  const fatP = Array.from({ length: fatN }, (_, i) => { const r = Math.cbrt(rnd(i)) * 1.0, a = rnd(i + 1) * Math.PI * 2, y = (rnd(i + 2) - 0.5) * 2; const rr = Math.sqrt(1 - y * y); return new THREE.Vector3(Math.abs(rr * Math.cos(a)) * r * 0.95, y * r, -Math.abs(rr * Math.sin(a)) * r * 0.75); });

  // ---- the lobes: a galactophore each, branching to lobules of alveoli
  const ductMat = kit.mat('m_galacto', '#F8BBD0', { rough: 0.4, coat: 0.5 });
  const alvMat = kit.mat('m_lobules', '#F48FB1', { rough: 0.5, coat: 0.3 });
  const lobes = [];
  const alveoli = [];
  const ductMeshes = [];
  const milkCurves = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    const dir = new THREE.Vector3(-1, Math.cos(a) * 0.9, -Math.abs(Math.sin(a)) * 0.6).normalize();
    const start = NIP.clone().add(new THREE.Vector3(-0.05, Math.cos(a) * 0.04, -Math.abs(Math.sin(a)) * 0.04));
    const mid = start.clone().addScaledVector(dir, 0.45);
    const main = tube(kit, 'm_galacto', [start.toArray(), start.clone().lerp(mid, 0.5).add(new THREE.Vector3(0, 0, 0.02)).toArray(), mid.toArray()], 0.03, null, { material: ductMat, seg: 20, radial: 7 });
    ductMeshes.push({ mesh: main.mesh, level: 0 });
    for (let j = 0; j < 3; j++) {
      const bd = dir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), (j - 1) * 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), (rnd(k * 3 + j) - 0.5) * 0.6);
      const end = mid.clone().addScaledVector(bd, 0.35);
      const br = tube(kit, 'm_galacto', [mid.toArray(), mid.clone().lerp(end, 0.5).toArray(), end.toArray()], 0.018, null, { material: ductMat, seg: 14, radial: 6 });
      ductMeshes.push({ mesh: br.mesh, level: 1 });
      milkCurves.push(new THREE.CatmullRomCurve3([end, mid, start, NIP.clone().add(new THREE.Vector3(0.1, 0, 0))]));
      // A lobule: a grape of alveoli round the branch's end.
      for (let q = 0; q < 9; q++) {
        const off = new THREE.Vector3(rnd(k * 40 + j * 9 + q) - 0.5, rnd(k * 40 + j * 9 + q + 1) - 0.5, rnd(k * 40 + j * 9 + q + 2) - 0.5).normalize().multiplyScalar(0.09);
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), alvMat);
        m.position.copy(end).add(off);
        kit.add('m_lobules', m);
        alveoli.push({ m, rank: q });
      }
      lobes.push(end);
    }
  }

  const STAGES = {
    enfant: { alv: 0, alvR: 0, duct1: false, fat: 0.25, ductR: 0.6 },
    repos: { alv: 2, alvR: 0.03, duct1: true, fat: 1, ductR: 1 },
    grossesse: { alv: 7, alvR: 0.045, duct1: true, fat: 0.55, ductR: 1.1 },
    lactation: { alv: 9, alvR: 0.06, duct1: true, fat: 0.4, ductR: 1.25 },
    menopause: { alv: 1, alvR: 0.022, duct1: true, fat: 1.2, ductR: 0.7 },
  };
  let variant = 'enfant', cur = { ...STAGES.enfant }, show = null;
  const apply = (s) => {
    alveoli.forEach(({ m, rank }) => { const on = rank < s.alv; m.visible = on || s.alvR > 0.001 && rank < Math.ceil(s.alv); m.scale.setScalar(Math.max(0.0001, on ? s.alvR : s.alvR * Math.max(0, s.alv - rank))); });
    ductMeshes.forEach(({ mesh, level }) => { mesh.visible = level === 0 || s.duct1 > 0.5 || s.duct1 === true; mesh.scale.setScalar(s.ductR); });
    fatP.forEach((p, i) => { d.position.copy(p); d.scale.setScalar(0.11 * Math.min(1, s.fat * (0.6 + 0.6 * rnd(i + 9)))); d.updateMatrix(); fat.setMatrixAt(i, d.matrix); });
    fat.instanceMatrix.needsUpdate = true;
  };
  apply(cur);
  const milk = flow(kit, 80, 0.02, '#FFFFFF', { curves: milkCurves, speed: 0.3, on: false, glow: 0.6 });
  const antibodies = exchange(kit, 30, 0.016, '#AED581', { glow: 0.9 });

  return {
    view: { pos: [0.4, 0.35, 4.6], target: [0.15, 0, -0.1] },
    limits: { minDistance: 0.8, maxDistance: 8 },
    anchors: { m_mamelon: [1.15, 0.2, 0.05], m_galacto: [0.55, 0.12, 0.05], m_lobules: lobes[4].toArray(), m_tissu: [-0.3, -0.6, -0.2] },
    param(name, v) {
      if (name !== 'variant') return;
      variant = STAGES[v] ? v : 'enfant';
      milk.on = variant === 'lactation' && show === 'lactation';
    },
    mech(id, s) {
      show = id ? s : null;
      milk.on = s === 'lactation';
      antibodies.sources = s === 'lactation' ? lobes.slice(0, 6).map((p) => ({ curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0.001, 0, 0))]), a: 0, b: 1, out: -1, reach: 0.25, dir: () => new THREE.Vector3(-0.3, 0.6, 0.6) })) : [];
    },
    tick(dt) {
      // Glide from one stage of life to the next, rather than jump.
      const to = STAGES[variant];
      const k = Math.min(1, dt * 1.5);
      cur = { alv: cur.alv + (to.alv - cur.alv) * k, alvR: cur.alvR + (to.alvR - cur.alvR) * k, duct1: to.duct1, fat: cur.fat + (to.fat - cur.fat) * k, ductR: cur.ductR + (to.ductR - cur.ductR) * k };
      apply(cur);
      milk.tick(dt); antibodies.tick(dt);
    },
    legend(id, s) {
      if (s === 'lactation') return [['#FFFFFF', 'Lait'], ['#AED581', 'Anticorps (transcytose)']];
      return null;
    },
  };
}

export const SCENES = { peau, epiderme, follicule, sudoripare, mamelle };
