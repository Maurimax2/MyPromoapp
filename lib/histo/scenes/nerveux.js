// The scenes of Le tissu nerveux (PCEM1), drawn from code to the polycopié's
// description (lib/histo/systems/nerveux.js): the neuron, its types, the
// nerve and the myelin sheath, the ganglion, the sensory endings, the
// cerebellar cortex, the meninges and the glia. Schematic, and said to be so
// on the screen.

import { tube, swarm, dummyOf, word, flow } from './common.js';
import { rnd, C, registry } from './tissue.js';

const K = { soma: '#F3C6CF', nissl: '#5E35B1', axon: '#F7D3DA', myelin: '#FFF3C4', schwann: '#B3E5FC', spike: '#FFEB3B', glia: '#C5E1A5', astro: '#AED581', vessel: '#E53935', csf: '#81D4FA' };

/** A branching tree of tubes from a point, for dendrites. */
function tree(kit, part, from, dir, len, r, depth, color, parent, seed = 1, out = []) {
  const { THREE } = kit;
  const d = new THREE.Vector3(...dir).normalize();
  const a = new THREE.Vector3(...from);
  const b = a.clone().addScaledVector(d, len);
  const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0.05 * Math.sin(seed), 0.05 * Math.cos(seed * 2), 0.04));
  const t = tube(kit, part, [a.toArray(), mid.toArray(), b.toArray()], r, color, { rough: 0.5, parent, seg: 12, radial: 6 });
  out.push(t.curve);
  if (depth > 0) {
    for (const s of [-1, 1]) {
      const nd = d.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), s * (0.45 + 0.2 * rnd(seed * 3 + s))).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.4 * (rnd(seed + s * 7) - 0.5));
      tree(kit, part, b.toArray(), nd.toArray(), len * 0.7, r * 0.7, depth - 1, color, parent, seed * 2 + (s > 0 ? 1 : 0), out);
    }
  }
  return out;
}

// ============================================ LE NEURONE (×1000)

export function neurone(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const soma = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 22), kit.mat('n_pericaryon', K.soma, { rough: 0.5, opacity: 0.6 }));
  soma.scale.set(1.15, 1, 0.9); kit.add('n_pericaryon', soma);
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 16), kit.mat('n_noyau', '#E8EAF6', { rough: 0.4, opacity: 0.85 }));
  kit.add('n_noyau', nuc);
  const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), kit.mat('n_noyau', '#311B92', { rough: 0.4 }));
  nucleolus.position.set(0.05, 0.04, 0.12); kit.add('n_noyau', nucleolus);
  const nissl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), kit.mat('n_nissl', K.nissl, { rough: 0.5 }), 40);
  for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; d.position.set(Math.cos(a) * rr * 0.45, y * 0.4, Math.sin(a) * rr * 0.4); d.scale.set(1.4, 0.7, 1); d.updateMatrix(); nissl.setMatrixAt(i, d.matrix); }
  kit.add('n_nissl', nissl);
  const golgi = new THREE.Group(); golgi.position.set(-0.3, 0.15, 0.15); kit.add('n_golgi', golgi);
  for (let k = 0; k < 4; k++) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.1 - k * 0.012, 0.012, 6, 20, Math.PI), kit.mat('n_golgi', '#FFB300', { rough: 0.4 })); g.position.y = k * 0.03; kit.add('n_golgi', g, golgi); }
  // Dendrites: many, short, branched, with spines.
  const dendrites = [];
  [[-1, 0.6, 0.1], [-0.8, -0.7, 0.2], [0.1, 1, -0.1], [-0.2, -1, -0.2], [-1, 0.0, -0.5]].forEach((dir, i) => {
    const start = new THREE.Vector3(...dir).normalize().multiplyScalar(0.6).toArray();
    dendrites.push(...tree(kit, 'n_dendrites', start, dir, 0.7, 0.08, 2, K.soma, undefined, i + 1));
  });
  const spines = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 6, 5), kit.mat('n_epines', '#EC407A', { rough: 0.4 }), 60);
  for (let i = 0; i < 60; i++) { const c = dendrites[i % dendrites.length]; const p = c.getPointAt(0.3 + 0.6 * rnd(i)); d.position.copy(p).add(new THREE.Vector3(0.04 * Math.cos(i), 0.04 * Math.sin(i * 1.7), 0.03)); d.scale.setScalar(1); d.updateMatrix(); spines.setMatrixAt(i, d.matrix); }
  kit.add('n_epines', spines);
  // The axon: a cone of emergence, then the axon running off right, myelinated, to its boutons.
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 16), kit.mat('n_cone', '#F8BBD0', { rough: 0.5 }));
  cone.rotation.z = Math.PI / 2; cone.position.set(0.85, -0.05, 0); kit.add('n_cone', cone);
  const axonCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.95, -0.05, 0), new THREE.Vector3(2.0, -0.1, 0.05), new THREE.Vector3(3.2, 0.0, -0.05), new THREE.Vector3(4.3, -0.15, 0)]);
  kit.add('n_axone', new THREE.Mesh(new THREE.TubeGeometry(axonCurve, 80, 0.045, 8), kit.mat('n_axone', K.axon, { rough: 0.5 })));
  for (let k = 0; k < 4; k++) { const a = 0.16 + k * 0.2; const pts = [axonCurve.getPointAt(a), axonCurve.getPointAt(a + 0.08), axonCurve.getPointAt(a + 0.16)]; kit.add('n_myeline', new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.11, 14), kit.mat('n_myeline', K.myelin, { rough: 0.4, coat: 0.5 }))); }
  const ends = [];
  for (let k = 0; k < 3; k++) { const e = new THREE.Vector3(4.8, -0.5 + k * 0.4, 0.1 * k); const t = tube(kit, 'n_axone', [axonCurve.getPointAt(1).toArray(), [4.55, -0.2 + k * 0.15, 0], e.toArray()], 0.03, K.axon, { rough: 0.5, seg: 12, radial: 6 }); ends.push(t.curve); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), kit.mat('n_boutons', '#F48FB1', { rough: 0.4 })); b.position.copy(e); kit.add('n_boutons', b); }
  // Neurofilaments inside the soma, toward the axon.
  const nf = kit.mat('n_cyto', '#8D6E63', { rough: 0.4 });
  for (let k = 0; k < 6; k++) tube(kit, 'n_cyto', [[-0.4, -0.3 + k * 0.12, 0.25], [0.2, -0.2 + k * 0.08, 0.28], [0.85, -0.08 + k * 0.012, 0.0]], 0.008, null, { material: nf, seg: 16, radial: 4 });
  // Impulses and transport.
  const toSoma = dendrites.filter((_, i) => i % 7 === 0).map((c) => new THREE.CatmullRomCurve3(c.points.slice().reverse()));
  const inDend = flow(kit, 30, 0.04, K.spike, { curves: toSoma, speed: 0.6, on: false, glow: 1 });
  const inAxon = flow(kit, 20, 0.05, K.spike, { curves: [axonCurve, ...ends], speed: 0.9, on: false, glow: 1 });
  const cargo = flow(kit, 20, 0.035, '#4DB6AC', { curves: [axonCurve], speed: 0.25, on: false, glow: 0.6 });
  let show = null;
  return {
    view: { pos: [1.4, 0.8, 5.6], target: [1.6, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 11 },
    mech(id, s) { show = id ? s : null; inDend.on = s === 'dendrite'; inAxon.on = s === 'axone'; cargo.on = s === 'transport'; },
    tick(dt, t) {
      inDend.tick(dt); inAxon.tick(dt); cargo.tick(dt);
      soma.material.emissive.setRGB(show === 'dendrite' ? 0.2 + 0.15 * Math.sin(t * 6) : 0, show === 'dendrite' ? 0.15 : 0, 0);
    },
    legend(id, s) {
      if (s === 'dendrite' || s === 'axone') return [[K.spike, 'Influx nerveux']];
      if (s === 'transport') return [['#4DB6AC', 'Organites transportés']];
      return null;
    },
  };
}

// ============================================ LES TYPES DE NEURONES (×400)

export function types(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const soma = (v, g, geo, at = [0, 0, 0], scale = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, kit.mat('t_neurone', K.soma, { rough: 0.5 })); m.position.set(...at); m.scale.set(...scale); R.put(v, 't_neurone', m, g);
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), kit.mat('t_neurone', '#3F3D8F', { rough: 0.4 })); n.position.set(at[0], at[1], at[2] + 0.22); R.put(v, 't_neurone', n, g);
  };
  const ax = (v, g, pts, r = 0.05) => R.track(v, 't_axone', tube(kit, 't_axone', pts, r, '#F48FB1', { rough: 0.5, parent: g, seg: 40, radial: 8 }).mesh);
  const den = (v, g, from, dir, len, depth, seed) => { const before = g.children.length; tree(kit, 't_dendrites', from, dir, len, 0.07, depth, K.soma, g, seed); g.children.slice(before).forEach((m) => R.track(v, 't_dendrites', m)); };
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  // Pseudo-unipolar: one process, splitting in a T.
  { const v = 'pseudo', g = G(v); soma(v, g, new THREE.SphereGeometry(0.45, 24, 16), [0, 0.6, 0]); ax(v, g, [[0, 0.15, 0], [0.05, -0.3, 0], [0, -0.7, 0]]); ax(v, g, [[0, -0.7, 0], [-1.2, -0.75, 0], [-2.4, -0.7, 0]]); ax(v, g, [[0, -0.7, 0], [1.2, -0.75, 0], [2.4, -0.7, 0]]); }
  // Bipolar: one dendrite and one axon from opposite poles.
  { const v = 'bipolaire', g = G(v); soma(v, g, new THREE.SphereGeometry(0.42, 24, 16), [0, 0, 0], [1.3, 1, 1]); den(v, g, [-0.55, 0, 0], [-1, 0.1, 0], 0.9, 1, 3); ax(v, g, [[0.55, 0, 0], [1.4, -0.05, 0], [2.6, 0.05, 0]]); }
  // Multipolar: a star.
  { const v = 'multipolaire', g = G(v); soma(v, g, new THREE.IcosahedronGeometry(0.5, 1)); [[-1, 0.8, 0], [-1, -0.8, 0.2], [0.2, 1, 0], [0.3, -1, 0], [-0.6, 0.1, 0.8]].forEach((dir, i) => den(v, g, new THREE.Vector3(...dir).normalize().multiplyScalar(0.45).toArray(), dir, 0.7, 2, i + 1)); ax(v, g, [[0.5, 0, 0], [1.6, -0.1, 0], [2.8, 0.05, 0]]); }
  // Betz: a triangular body, an apical dendrite, basal dendrites.
  { const v = 'betz', g = G(v); soma(v, g, new THREE.ConeGeometry(0.5, 0.9, 3), [0, 0, 0]); den(v, g, [0, 0.45, 0], [0, 1, 0], 1.0, 2, 5); den(v, g, [-0.4, -0.4, 0], [-1, -0.4, 0], 0.6, 1, 6); den(v, g, [0.4, -0.4, 0], [1, -0.4, 0], 0.6, 1, 7); ax(v, g, [[0, -0.45, 0], [0.05, -1.3, 0], [0, -2.2, 0]]); }
  // Purkinje: a pear-shaped body under a flat fan of dendrites.
  { const v = 'purkinje', g = G(v); soma(v, g, new THREE.SphereGeometry(0.42, 24, 16), [0, -0.6, 0], [1, 1.25, 1]);
    const before = g.children.length; tree(kit, 't_dendrites', [0, -0.1, 0], [0, 1, 0], 0.6, 0.09, 4, K.soma, g, 9); g.children.slice(before).forEach((m) => { m.scale.z = 0.15; R.track(v, 't_dendrites', m); });
    ax(v, g, [[0, -1.1, 0], [0.05, -1.8, 0], [0, -2.5, 0]]); }
  let variant = 'pseudo';
  const showVariant = (v) => { variant = groups[v] ? v : 'pseudo'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('pseudo');
  const anchors = R.anchors(() => variant, false);
  return {
    view: { pos: [0.3, 0.3, 6.0], target: [0, -0.2, 0] },
    limits: { minDistance: 0.4, maxDistance: 11 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    tick() {},
    legend() { return null; },
  };
}

// ============================================ LE NERF (×100)

export function nerf(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  // The nerve cut across at the near end, its sheaths stopping in turn.
  const epi = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 3.0, 48, 1, false), kit.mat('r_epinevre', '#F6DCCF', { rough: 0.8, opacity: 0.55 }));
  epi.rotation.z = Math.PI / 2; epi.position.x = -0.6; kit.add('r_epinevre', epi);
  const fas = [[0, 0.45, 0.2, 0.42], [0, -0.45, 0.25, 0.38], [0, 0.05, -0.55, 0.4], [0, -0.1, 0.65, 0.3]];
  fas.forEach(([, y, z, r], i) => {
    const peri = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.6, 32, 1, true), kit.mat('r_perinevre', '#E8A68C', { side: THREE.DoubleSide, rough: 0.6 }));
    peri.rotation.z = Math.PI / 2; peri.position.set(-0.3, y, z); kit.add('r_perinevre', peri);
    const endo = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, 3.55, 32), kit.mat('r_endonevre', '#FBE9E7', { rough: 0.8, opacity: 0.35 }));
    endo.rotation.z = Math.PI / 2; endo.position.set(-0.3, y, z); kit.add('r_endonevre', endo);
    // Axo-Schwann complexes: myelinated rings (yellow) round axons (pink).
    const n = Math.round(r * r * 60);
    const my = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), kit.mat('r_fibres', K.myelin, { rough: 0.4 }), n);
    const axn = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), kit.mat('r_fibres', '#F48FB1', { rough: 0.4 }), n);
    for (let k = 0; k < n; k++) { const a = k * 2.39996, rr = (r - 0.08) * Math.sqrt((k + 0.5) / n); const len = 4.0 + 0.2 * rnd(k + i * 50); d.position.set(-0.3 + (len - 3.6) / 2, y + rr * Math.cos(a), z + rr * Math.sin(a)); d.rotation.set(0, 0, Math.PI / 2); d.scale.set(1, len, 1); d.updateMatrix(); my.setMatrixAt(k, d.matrix); d.scale.set(1, len + 0.08, 1); d.position.x += 0.04; d.updateMatrix(); axn.setMatrixAt(k, d.matrix); }
    kit.add('r_fibres', my); kit.add('r_fibres', axn);
  });
  const vm = kit.mat('r_vaisseaux', K.vessel, { rough: 0.4 });
  [[0.85, 0.5], [-0.8, -0.6], [0.2, 0.95]].forEach(([y, z]) => tube(kit, 'r_vaisseaux', [[-2.0, y, z], [0, y + 0.05, z], [1.2, y, z]], 0.05, null, { material: vm, seg: 20, radial: 8 }));
  return { view: { pos: [3.4, 1.4, 3.0], target: [0.3, 0, 0] }, limits: { minDistance: 0.4, maxDistance: 10 }, tick() {}, legend() { return null; } };
}

// ============================================ LA GAINE DE MYÉLINE (×5000)

export function myeline(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const live = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  // ---- myelinated: Schwann cells end to end along the axon, nodes between
  {
    const v = 'myelinise', g = G(v);
    const axon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6.4, 20), kit.mat('y_axone', '#F48FB1', { rough: 0.5 }));
    axon.rotation.z = Math.PI / 2; R.put(v, 'y_axone', axon, g);
    live.sheaths = [];
    [-2.1, 0, 2.1].forEach((x, k) => {
      // The sheath, cut open on the near side so the turns of membrane show.
      const sh = new THREE.Group(); sh.position.x = x; R.put(v, 'y_myeline', sh, g);
      for (let L = 0; L < 6; L++) { const r = 0.22 + L * 0.06; const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.9, 40, 1, true, 0.5, Math.PI * 2 - 1.0), kit.mat('y_myeline', L % 2 ? '#FFE9A8' : K.myelin, { side: THREE.DoubleSide, rough: 0.4 })); m.rotation.z = Math.PI / 2; m.rotation.x = 0; kit.add('y_myeline', m, sh); }
      live.sheaths.push(sh);
      // The Schwann cell's body and nucleus on the outside.
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), kit.mat('y_schwann', K.schwann, { rough: 0.5 })); sc.scale.set(1.8, 0.5, 0.9); sc.position.set(x + 0.2, 0.58, -0.1); R.put(v, 'y_schwann', sc, g);
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), kit.mat('y_schwann', C.nucleus, { rough: 0.4 })); n.scale.set(1.8, 0.6, 1); n.position.set(x + 0.2, 0.62, -0.05); R.put(v, 'y_schwann', n, g);
      // An incisure: a little cytoplasm crossing the turns.
      if (k === 1) { const inc = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 40), kit.mat('y_incisures', '#90CAF9', { rough: 0.4 })); inc.rotation.y = Math.PI / 2 + 0.4; inc.position.x = x + 0.4; R.put(v, 'y_incisures', inc, g); }
    });
    [-1.05, 1.05].forEach((x) => { const node = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 30), kit.mat('y_ranvier', '#E53935', { rough: 0.4 })); node.rotation.y = Math.PI / 2; node.position.x = x; R.put(v, 'y_ranvier', node, g); });
    live.nodes = [-3.1, -1.05, 1.05, 3.1];
  }
  // ---- unmyelinated: one Schwann cell holding several neurites in its folds
  {
    const v = 'amyelinique', g = G(v);
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 4.0, 40), kit.mat('y_schwann', K.schwann, { rough: 0.5, opacity: 0.55 }));
    sc.rotation.z = Math.PI / 2; R.put(v, 'y_schwann', sc, g);
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), kit.mat('y_schwann', C.nucleus, { rough: 0.4 })); n.scale.set(2, 0.6, 1); R.put(v, 'y_schwann', n, g);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.6, 14), kit.mat('y_axone', '#F48FB1', { rough: 0.5 })); ax.rotation.z = Math.PI / 2; ax.position.set(0, 0.52 * Math.cos(a), 0.52 * Math.sin(a)); R.put(v, 'y_axone', ax, g); }
  }
  // ---- central: one oligodendrocyte, sheathing several axons
  {
    const v = 'oligo', g = G(v);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), kit.mat('y_oligo', '#C5E1A5', { rough: 0.5 })); body.position.set(0, 1.3, 0); R.put(v, 'y_oligo', body, g);
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), kit.mat('y_oligo', '#33691E', { rough: 0.4 })); n.position.set(0, 1.3, 0.18); R.put(v, 'y_oligo', n, g);
    [[-1.4, -0.2, 0], [0, -0.4, 0.4], [1.4, -0.1, -0.2], [0.6, 0.2, -0.9]].forEach(([x, y, z]) => {
      const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.0, 14), kit.mat('y_axone', '#F48FB1', { rough: 0.5 })); ax.rotation.x = Math.PI / 2; ax.position.set(x, y, z); R.put(v, 'y_axone', ax, g);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 24), kit.mat('y_myeline', K.myelin, { rough: 0.4 })); sh.rotation.x = Math.PI / 2; sh.position.set(x, y, z); R.put(v, 'y_myeline', sh, g);
      R.track(v, 'y_oligo', tube(kit, 'y_oligo', [[0, 1.3, 0], [x * 0.5, 0.7, z * 0.5], [x, y + 0.2, z]], 0.05, '#C5E1A5', { rough: 0.5, parent: g, seg: 16, radial: 6 }).mesh);
    });
  }
  let variant = 'myelinise', show = null, life = 0;
  const spike = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), kit.mat(null, K.spike, { emissive: K.spike, rough: 0.3 }));
  spike.material.userData.fx = true; spike.visible = false; kit.add(null, spike, groups.myelinise);
  const showVariant = (v) => { variant = groups[v] ? v : 'myelinise'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('myelinise');
  const anchors = R.anchors(() => variant, false);
  return {
    view: { pos: [1.6, 1.6, 4.4], target: [0, 0.2, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; life = 0; },
    tick(dt, t) {
      life += dt;
      // Winding: the sheath grows turn by turn.
      const wind = show === 'enroule' ? Math.min(1, life / 3) : 1;
      live.sheaths.forEach((sh) => sh.children.forEach((m, L) => { m.visible = L / 6 < wind + 0.01; }));
      // Saltatory: the impulse jumps from node to node.
      spike.visible = show === 'saute';
      if (spike.visible) { const k = Math.floor((t * 1.6) % 4); const f = ((t * 1.6) % 1); spike.position.set(live.nodes[k], 0, 0); spike.scale.setScalar(0.6 + 0.6 * Math.sin(Math.PI * f)); }
    },
    legend(id, s) { return s === 'saute' ? [[K.spike, 'L’influx saute de nœud en nœud']] : null; },
  };
}

// ============================================ LE GANGLION (×400)

export function ganglion(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(2.0, 40, 28), kit.mat('g_capsule', '#F6DCCF', { opacity: 0.22, side: THREE.DoubleSide, rough: 0.7 }));
  cap.scale.set(1.5, 1, 0.7); kit.add('g_capsule', cap);
  const somaAt = [];
  for (let i = 0; i < 16; i++) { for (let tries = 0; tries < 40; tries++) { const p = new THREE.Vector3((rnd(i * 7 + tries) - 0.5) * 4.0, (rnd(i * 3 + tries * 5) - 0.5) * 2.4, (rnd(i * 11 + tries) - 0.5) * 1.2); if (somaAt.every((q) => q.distanceTo(p) > 0.85)) { somaAt.push(p); break; } } }
  const sm = kit.mat('g_pericaryons', K.soma, { rough: 0.5 }), nm = kit.mat('g_pericaryons', '#E8EAF6', { rough: 0.4 }), nl = kit.mat('g_pericaryons', '#311B92', { rough: 0.4 });
  const capsMat = kit.mat('g_capsulaires', '#7986CB', { rough: 0.5 });
  const caps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), capsMat, somaAt.length * 12);
  let c = 0;
  somaAt.forEach((p) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.33, 22, 16), sm); s.position.copy(p); kit.add('g_pericaryons', s);
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), nm); n.position.copy(p).add(new THREE.Vector3(0, 0, 0.22)); kit.add('g_pericaryons', n);
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), nl); o.position.copy(p).add(new THREE.Vector3(0.02, 0.02, 0.33)); kit.add('g_pericaryons', o);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; d.position.copy(p).add(new THREE.Vector3(0.4 * Math.cos(a), 0.4 * Math.sin(a), 0.05)); d.scale.set(1.4, 0.7, 0.7); d.lookAt(p); d.updateMatrix(); caps.setMatrixAt(c++, d.matrix); }
  });
  kit.add('g_capsulaires', caps);
  const am = kit.mat('g_neurites', '#F48FB1', { rough: 0.5 });
  for (let k = 0; k < 7; k++) tube(kit, 'g_neurites', [[-3.2, -0.9 + k * 0.3, 0.1], [-1, -0.8 + k * 0.28 + 0.1 * Math.sin(k), 0.3], [1, -0.85 + k * 0.29, 0.2], [3.2, -0.9 + k * 0.3, 0]], 0.03, null, { material: am, seg: 40, radial: 6 });
  const vm = kit.mat('g_capillaires', K.vessel, { rough: 0.4 });
  [-0.5, 0.6].forEach((y) => tube(kit, 'g_capillaires', [[-2.6, y, -0.3], [0, y + 0.1, -0.4], [2.6, y, -0.3]], 0.04, null, { material: vm, seg: 30, radial: 6 }));
  return { view: { pos: [0.6, 0.9, 6.0], target: [0, 0, 0] }, limits: { minDistance: 0.4, maxDistance: 12 }, tick() {}, legend() { return null; } };
}

// ============================================ LES TERMINAISONS SENSITIVES (×400)

export function terminaisons(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const live = { curves: {} };
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const epith = (v, g) => {
    const cells = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), kit.mat('e_epithelium', '#F8C9D4', { rough: 0.6, opacity: 0.45 }), 4 * 13 * 4);
    const d = dummyOf(THREE); let k = 0;
    for (let L = 0; L < 4; L++) for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) { d.position.set(-1.8 + i * 0.3 + (L % 2) * 0.1, 0.3 + L * 0.32, -0.45 + j * 0.3); d.scale.set(1, L === 3 ? 0.4 : 1, 1); d.updateMatrix(); cells.setMatrixAt(k++, d.matrix); }
    R.put(v, 'e_epithelium', cells, g);
  };
  const dermis = (v, g, part) => { const m = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 1.4), kit.mat(part, '#F6DCCF', { opacity: 0.3, rough: 0.8 })); m.position.y = -0.9; part ? R.put(v, part, m, g) : g.add(m); };
  const fibre = (v, g, pts, myelin = true) => {
    const t = tube(kit, 'e_dendrite', pts, 0.04, '#F48FB1', { rough: 0.5, parent: g, seg: 40, radial: 8 }); R.track(v, 'e_dendrite', t.mesh);
    if (myelin) R.track(v, 'e_dendrite', tube(kit, 'e_dendrite', pts.slice(0, 2), 0.09, K.myelin, { rough: 0.4, parent: g, seg: 20, radial: 10 }).mesh);
    (live.curves[v] ??= []).push(new THREE.CatmullRomCurve3(t.curve.points.slice().reverse()));
    return t.curve;
  };
  // Free ending: branches running up between the epithelial cells.
  { const v = 'libre', g = G(v); epith(v, g); dermis(v, g, null);
    const stem = [[0, -1.6, 0.2], [0, -0.6, 0.2], [0, 0.1, 0.2]];
    fibre(v, g, stem);
    [[-0.5, 1.0], [-0.15, 1.2], [0.25, 1.1], [0.55, 0.9]].forEach(([x, y]) => { const pts = [[0, 0.1, 0.2], [x * 0.6, 0.5, 0.2], [x, y, 0.15]]; R.track(v, 'e_libre', tube(kit, 'e_libre', pts, 0.022, '#EC407A', { rough: 0.4, parent: g, seg: 20, radial: 6 }).mesh); (live.curves[v] ??= []).push(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))); }); }
  // Meissner: a pear-shaped capsule just under the epidermis, a coiled dendrite in it.
  { const v = 'meissner', g = G(v); epith(v, g); dermis(v, g, 'e_derme');
    const prof = []; for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(0.02 + 0.3 * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.7 + 0.3 * t), t * 1.0 - 0.5)); }
    const cap = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), kit.mat('e_meissner', '#E1F5FE', { opacity: 0.45, side: THREE.DoubleSide, rough: 0.3 })); cap.position.set(0, -0.35, 0.2); R.put(v, 'e_meissner', cap, g);
    const coil = []; for (let i = 0; i <= 60; i++) { const a = i * 0.55; coil.push([0.18 * Math.cos(a), -0.75 + i * 0.013, 0.2 + 0.18 * Math.sin(a)]); }
    R.track(v, 'e_meissner', tube(kit, 'e_meissner', coil, 0.025, '#EC407A', { rough: 0.4, parent: g, seg: 160, radial: 5 }).mesh);
    fibre(v, g, [[0.4, -1.7, 0.2], [0.2, -1.2, 0.2], [0, -0.78, 0.2]]); }
  // Pacini: onion lamellae round a bare ending, deep in the dermis.
  { const v = 'pacini', g = G(v); dermis(v, g, 'e_derme');
    const lam = new THREE.Group(); lam.position.set(0, -0.6, 0); R.put(v, 'e_pacini', lam, g); live.lam = lam;
    for (let L = 0; L < 9; L++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15 + L * 0.07, 28, 18, 0, Math.PI * 1.5), kit.mat('e_pacini', L % 2 ? '#E3F2FD' : '#BBDEFB', { side: THREE.DoubleSide, rough: 0.4, opacity: 0.85 })); m.scale.set(1.9, 1, 1); kit.add('e_pacini', m, lam); }
    R.track(v, 'e_pacini', tube(kit, 'e_pacini', [[-1.0, -0.6, 0], [0.0, -0.6, 0], [0.9, -0.6, 0]], 0.04, '#EC407A', { rough: 0.4, parent: g, seg: 20, radial: 6 }).mesh);
    fibre(v, g, [[2.4, -0.7, 0], [1.6, -0.65, 0], [0.95, -0.6, 0]]); }
  let variant = 'libre', show = null;
  const spikes = flow(kit, 20, 0.045, K.spike, { curves: live.curves.libre, speed: 0.7, on: false, glow: 1 });
  const press = swarm(kit, null, 1, new THREE.ConeGeometry(0.12, 0.35, 12), '#FF7043', { fx: true, glow: 0.6 });
  const d = dummyOf(THREE);
  const showVariant = (v) => { variant = groups[v] ? v : 'libre'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); spikes.curves = live.curves[variant] || []; };
  showVariant('libre');
  const anchors = R.anchors(() => variant, false);
  return {
    view: { pos: [0.6, 0.8, 5.0], target: [0, -0.3, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; spikes.on = s === 'stimule'; },
    tick(dt, t) {
      spikes.tick(dt);
      const on = show === 'stimule';
      const push = on ? 0.5 + 0.5 * Math.sin(t * 3) : 0;
      d.position.set(0, variant === 'pacini' ? 0.7 - 0.3 * push : 1.95 - 0.2 * push, 0.2); d.rotation.set(Math.PI, 0, 0); d.scale.setScalar(on ? 1 : 0); d.updateMatrix(); press.setMatrixAt(0, d.matrix); press.instanceMatrix.needsUpdate = true;
      if (live.lam) live.lam.scale.set(1, 1 - 0.15 * push * (variant === 'pacini' ? 1 : 0), 1);
    },
    legend(id, s) { return s === 'stimule' ? [['#FF7043', 'Stimulus'], [K.spike, 'Influx nerveux']] : null; },
  };
}

// ============================================ LE CORTEX CÉRÉBELLEUX (×100)

export function cervelet(kit) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const W = 4.4, D = 1.4;
  // Three layers over the white matter: molecular (top), Purkinje row, granular.
  const slab = (part, y0, y1, color, op = 0.35) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, y1 - y0, D), kit.mat(part, color, { opacity: op, rough: 0.7 })); m.position.y = (y0 + y1) / 2; kit.add(part, m); return m; };
  slab('c_blanche', -2.2, -1.3, '#FFFDE7', 0.75);
  slab('c_granuleuse', -1.3, -0.15, '#7E57C2', 0.35);
  slab('c_moleculaire', 0.15, 1.6, '#F3E5F5', 0.3);
  slab('c_grise', -1.3, 1.6, '#ECEFF1', 0.05);
  // Grains: many small dark cells.
  const gr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), kit.mat('c_granuleuse', '#311B92', { rough: 0.4 }), 260);
  for (let i = 0; i < 260; i++) { d.position.set((rnd(i) - 0.5) * (W - 0.2), -1.25 + rnd(i + 3) * 1.05, (rnd(i + 5) - 0.5) * (D - 0.2)); d.scale.setScalar(1); d.updateMatrix(); gr.setMatrixAt(i, d.matrix); }
  kit.add('c_granuleuse', gr);
  // Purkinje cells in a row, their fans up into the molecular layer, axons down.
  for (let k = 0; k < 5; k++) {
    const x = -1.7 + k * 0.85;
    const g = new THREE.Group(); g.position.set(x, 0, 0.1); kit.add('c_purkinje', g);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), kit.mat('c_purkinje', K.soma, { rough: 0.5 })); s.scale.set(1, 1.25, 1); kit.add('c_purkinje', s, g);
    const before = g.children.length;
    tree(kit, 'c_purkinje', [0, 0.18, 0], [0, 1, 0], 0.42, 0.04, 3, K.soma, g, k + 3);
    g.children.slice(before).forEach((m) => { m.scale.z = 0.2; });
    tube(kit, 'c_purkinje', [[0, -0.18, 0], [0.03, -1.0, 0], [0, -1.8, 0]], 0.025, '#F48FB1', { rough: 0.4, parent: g, seg: 20, radial: 6 });
  }
  // Stellate and basket cells, few, in the molecular layer.
  const st = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), kit.mat('c_moleculaire', '#9575CD', { rough: 0.4 }), 14);
  for (let i = 0; i < 14; i++) { d.position.set((rnd(i + 40) - 0.5) * (W - 0.3), 0.4 + rnd(i + 41) * 1.1, (rnd(i + 42) - 0.5) * (D - 0.3)); d.scale.setScalar(1); d.updateMatrix(); st.setMatrixAt(i, d.matrix); }
  kit.add('c_moleculaire', st);
  // Parallel fibres: the grains' axons running along the molecular layer.
  const pm = kit.mat('c_moleculaire', '#CE93D8', { rough: 0.4 });
  for (let k = 0; k < 8; k++) tube(kit, 'c_moleculaire', [[-W / 2, 0.35 + k * 0.15, -0.5 + (k % 3) * 0.4], [W / 2, 0.35 + k * 0.15, -0.5 + (k % 3) * 0.4]], 0.008, null, { material: pm, seg: 4, radial: 4 });
  word(kit, 'Couche moléculaire', [-1.6, 1.45, D / 2 + 0.05], 0.12, '#4A148C');
  word(kit, 'Couche ganglionnaire', [-1.5, 0.05, D / 2 + 0.05], 0.12, '#880E4F');
  word(kit, 'Couche granuleuse', [-1.6, -0.75, D / 2 + 0.05], 0.12, '#311B92');
  word(kit, 'Substance blanche', [-1.6, -1.8, D / 2 + 0.05], 0.12, '#5D4037');
  return { view: { pos: [1.0, 0.4, 5.6], target: [0, -0.3, 0] }, limits: { minDistance: 0.4, maxDistance: 11 }, tick() {}, legend() { return null; } };
}

// ============================================ LES MÉNINGES (×20)

export function meninges(kit) {
  const { THREE } = kit;
  const W = 4.2, D = 1.6;
  const layer = (part, y0, y1, color, op = 1, rough = 0.7) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, y1 - y0, D), kit.mat(part, color, { opacity: op, rough })); m.position.y = (y0 + y1) / 2; kit.add(part, m); return m; };
  layer('m_os', 1.4, 2.1, '#EFEBE9');
  layer('m_dure', 1.0, 1.4, '#E8B9A6');
  layer('m_arachnoide', 0.92, 1.0, '#F3E5F5', 0.9);
  const sas = layer(null, 0.12, 0.92, K.csf, 0.18, 0.2);
  void sas;
  layer('m_pie', 0.06, 0.12, '#F8BBD0', 0.95);
  // The cortex, folded: a wavy top.
  const geo = new THREE.BoxGeometry(W, 1.8, D, 60, 1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) + 0.12 * Math.sin(pos.getX(i) * 3));
  geo.computeVertexNormals();
  const cx = new THREE.Mesh(geo, kit.mat('m_cortex', '#E0BBC6', { rough: 0.7 })); cx.position.y = -0.9; kit.add('m_cortex', cx);
  // Arachnoid trabeculae crossing the subarachnoid space.
  const tm = kit.mat('m_arachnoide', '#CE93D8', { rough: 0.5 });
  for (let k = 0; k < 9; k++) { const x = -1.8 + k * 0.45; tube(kit, 'm_arachnoide', [[x, 0.92, 0.2], [x + 0.08, 0.5, 0.3], [x - 0.05, 0.14, 0.2]], 0.02, null, { material: tm, seg: 10, radial: 5 }); }
  // A venous sinus in the dura, and a Paccioni granulation pushing into it.
  const sinus = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, D + 0.02, 24), kit.mat('m_sinus', '#5C6BC0', { rough: 0.4 }));
  sinus.rotation.x = Math.PI / 2; sinus.position.set(1.2, 1.2, 0); kit.add('m_sinus', sinus);
  const pac = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), kit.mat('m_paccioni', '#E1BEE7', { rough: 0.4 })); pac.scale.set(1, 1.6, 1); pac.position.set(1.2, 1.0, 0.3); kit.add('m_paccioni', pac);
  const csfCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.0, 0.4, 0.4), new THREE.Vector3(-0.5, 0.55, 0.35), new THREE.Vector3(0.8, 0.6, 0.3), new THREE.Vector3(1.2, 1.0, 0.3), new THREE.Vector3(1.2, 1.2, 0.2)]);
  const csf = flow(kit, 36, 0.035, K.csf, { curves: [csfCurve], speed: 0.4, on: false, glow: 0.7 });
  const made = swarm(kit, null, 24, new THREE.SphereGeometry(0.035, 8, 6), K.csf, { fx: true, glow: 0.8 });
  const d = dummyOf(THREE);
  word(kit, 'Espace sous-arachnoïdien', [-1.2, 0.55, D / 2 + 0.05], 0.1, '#01579B');
  let show = null;
  return {
    view: { pos: [1.2, 0.8, 5.2], target: [0, 0.4, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    mech(id, s) { show = id ? s : null; csf.on = s === 'circule' || s === 'resorbe'; },
    tick(dt, t) {
      csf.tick(dt);
      for (let i = 0; i < 24; i++) { const u = (t * 0.4 + i / 24) % 1; d.position.set(-1.9 + (i % 6) * 0.15, 0.1 + u * 0.4, 0.3 + 0.1 * Math.sin(i)); d.scale.setScalar(show === 'produit' ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); made.setMatrixAt(i, d.matrix); }
      made.instanceMatrix.needsUpdate = true;
      pac.scale.y = 1.6 + (show === 'resorbe' ? 0.2 * Math.sin(t * 4) : 0);
    },
    legend(id, s) { return s === 'produit' || s === 'circule' || s === 'resorbe' ? [[K.csf, 'Liquide céphalo-rachidien']] : null; },
  };
}

// ============================================ LES CELLULES GLIALES (×1000)

export function glie(kit) {
  const { THREE } = kit;
  // A capillary with an astrocyte's end feet wrapped round it, a neuron, an
  // oligodendrocyte, a microglial cell, and ependyma lining a cavity below.
  const capCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-3, 1.0, -0.2), new THREE.Vector3(-1, 1.1, -0.3), new THREE.Vector3(1, 0.95, -0.2), new THREE.Vector3(3, 1.05, -0.3)]);
  kit.add('a_capillaire', new THREE.Mesh(new THREE.TubeGeometry(capCurve, 60, 0.28, 20), kit.mat('a_capillaire', '#EF9A9A', { opacity: 0.55, rough: 0.4 })));
  const astro = new THREE.Group(); astro.position.set(0, 0, 0.2); kit.add('a_astrocyte', astro);
  const ab = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), kit.mat('a_astrocyte', K.astro, { rough: 0.5 })); kit.add('a_astrocyte', ab, astro);
  const am = kit.mat('a_astrocyte', K.astro, { rough: 0.5 });
  const feet = [];
  [-0.9, -0.3, 0.3, 0.9].forEach((x) => { tube(kit, 'a_astrocyte', [[0, 0.1, 0], [x * 0.6, 0.55, -0.2], [x, 0.78, -0.4]], 0.04, null, { material: am, parent: astro, seg: 16, radial: 6 }); const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), am); f.scale.set(1.4, 0.5, 1.2); f.position.set(x, 0.8, -0.42); kit.add('a_astrocyte', f, astro); feet.push(f); });
  [[1.2, -0.6, 0], [-1.3, -0.4, 0.1], [0.4, -1, 0.3]].forEach((e) => tube(kit, 'a_astrocyte', [[0, 0, 0], [e[0] * 0.5, e[1] * 0.5, e[2]], e], 0.035, null, { material: am, parent: astro, seg: 14, radial: 5 }));
  // The neuron the astrocyte touches.
  const neu = new THREE.Group(); neu.position.set(1.9, -0.8, 0.3); kit.add('a_neurone', neu);
  kit.add('a_neurone', new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), kit.mat('a_neurone', K.soma, { rough: 0.5 })), neu);
  tube(kit, 'a_neurone', [[0.3, 0, 0], [1.0, -0.2, 0], [1.6, 0, 0]], 0.05, '#F48FB1', { rough: 0.5, parent: neu, seg: 16, radial: 6 });
  // Oligodendrocyte and microglia.
  const ol = new THREE.Group(); ol.position.set(-2.0, -0.6, 0.2); kit.add('a_oligo', ol);
  kit.add('a_oligo', new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), kit.mat('a_oligo', '#C5E1A5', { rough: 0.5 })), ol);
  [[-0.5, 0.5], [0.5, 0.45], [0.0, -0.6]].forEach(([x, y]) => { tube(kit, 'a_oligo', [[0, 0, 0], [x * 0.6, y * 0.6, 0.1], [x, y, 0]], 0.03, '#C5E1A5', { rough: 0.5, parent: ol, seg: 10, radial: 5 }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 14), kit.mat('a_oligo', K.myelin, { rough: 0.4 })); s.rotation.z = Math.PI / 2; s.position.set(x, y, 0); kit.add('a_oligo', s, ol); });
  const mg = new THREE.Group(); mg.position.set(-0.6, -1.3, 0.4); kit.add('a_microglie', mg);
  const mn = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8), kit.mat('a_microglie', '#4E342E', { rough: 0.4 })); mn.rotation.z = Math.PI / 2; kit.add('a_microglie', mn, mg);
  const before = mg.children.length;
  tree(kit, 'a_microglie', [0.1, 0, 0], [1, 0.3, 0], 0.3, 0.02, 2, '#A1887F', mg, 4);
  tree(kit, 'a_microglie', [-0.1, 0, 0], [-1, -0.2, 0], 0.3, 0.02, 2, '#A1887F', mg, 8);
  void before;
  // Ependyma: cuboidal cells lining a cavity at the bottom.
  const ep = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.3, 0.6), kit.mat('a_ependyme', '#F8C9D4', { rough: 0.6 }), 16);
  const d = dummyOf(THREE);
  for (let i = 0; i < 16; i++) { d.position.set(-2.4 + i * 0.32, -2.0, 0); d.scale.setScalar(1); d.updateMatrix(); ep.setMatrixAt(i, d.matrix); }
  kit.add('a_ependyme', ep);
  word(kit, 'Cavité (ventricule)', [0, -2.5, 0.4], 0.11, '#01579B');
  const block = swarm(kit, null, 30, new THREE.SphereGeometry(0.04, 8, 6), '#FF7043', { fx: true, glow: 0.8 });
  let show = null;
  return {
    view: { pos: [0.4, 0.2, 6.2], target: [0, -0.4, 0] },
    limits: { minDistance: 0.4, maxDistance: 12 },
    mech(id, s) { show = id ? s : null; },
    tick(dt, t) {
      feet.forEach((f) => f.material.emissive.setRGB(0, show === 'pieds' ? 0.25 + 0.15 * Math.sin(t * 5) : 0, 0));
      // Molecules from the blood stopped at the wall.
      for (let i = 0; i < 30; i++) { const u = (t * 0.4 + i / 30) % 1; const p = capCurve.getPointAt((i / 30 + t * 0.05) % 1); d.position.copy(p).add(new THREE.Vector3(0, -0.25 * Math.min(1, u * 2), 0.05)); d.scale.setScalar(show === 'barriere' ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); block.setMatrixAt(i, d.matrix); }
      block.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) { return s === 'barriere' ? [['#FF7043', 'Molécules retenues par la barrière']] : null; },
  };
}

export const SCENES = { neurone, types, nerf, myeline, ganglion, terminaisons, cervelet, meninges, glie };
