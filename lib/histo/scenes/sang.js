// The scenes of Sang et hématopoïèse (PCEM1), drawn from code to the
// polycopié's description (lib/histo/systems/sang.js): blood in a vessel,
// the red cell and its skeleton, the platelet, the five leucocytes, the
// compartments of haematopoiesis, the red line's stages and the
// megakaryocyte. Schematic, and said to be so on the screen. Coloured as a
// smear stained with May-Grünwald-Giemsa.

import { tube, swarm, dummyOf, word, flow, exchange, approach, ease } from './common.js';
import { rnd, registry } from './tissue.js';

const M = { rbc: '#E57373', rbcPale: '#F4B9B2', plasma: '#FFF3D6', plt: '#B39DDB', nucleus: '#5B4B9A', wall: '#F3C9C0', neutro: '#F6DCE4', eosGr: '#FF7043', basoGr: '#3949AB', lymphoCyto: '#B3C7F2', monoCyto: '#D9D3EE', azur: '#8E24AA' };

/** A red cell: a biconcave disc, drawn as a lathe. */
function discGeo(THREE, r = 0.4, t = 0.12, dip = 0.55, seg = 24) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * Math.PI;
    const x = r * Math.sin(a);
    const centre = 1 - dip * Math.exp(-Math.pow(x / (r * 0.5), 2));
    pts.push(new THREE.Vector2(Math.max(0.001, x), (t / 2) * Math.cos(a) * (Math.abs(Math.cos(a)) > 0.2 ? centre : 1)));
  }
  return new THREE.LatheGeometry(pts, seg);
}

/** A white cell: a sphere of cytoplasm, a nucleus of a few lobes, granules. */
function leuco(kit, part, at, o) {
  const { THREE } = kit;
  const g = new THREE.Group(); g.position.set(...at);
  kit.add(part, g, o.parent);
  const body = new THREE.Mesh(new THREE.SphereGeometry(o.r, 26, 18), kit.mat(o.bodyPart || part, o.cyto, { rough: 0.55, opacity: o.opacity ?? 0.55 }));
  kit.add(o.bodyPart || part, body, g);
  const nm = kit.mat(o.nucleusPart || part, M.nucleus, { rough: 0.5 });
  const lobes = o.lobes || [[0, 0, 0, o.r * 0.6]];
  lobes.forEach(([x, y, z, r], i) => {
    const n = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), nm);
    n.position.set(x, y, z); if (o.squash) n.scale.set(...o.squash); kit.add(o.nucleusPart || part, n, g);
    if (i > 0 && o.join) { const a = new THREE.Vector3(...lobes[i - 1]), b = new THREE.Vector3(x, y, z); const t = tube(kit, o.nucleusPart || part, [a.toArray(), a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, 0.02)).toArray(), b.toArray()], r * 0.18, null, { material: nm, parent: g, seg: 10, radial: 5 }); void t; }
  });
  if (o.granules) {
    const [n, r, color, gpart] = o.granules;
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), kit.mat(gpart || part, color, { rough: 0.4, coat: 0.4 }), n);
    const d = dummyOf(THREE);
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - y * y), a = i * 2.39996, R0 = o.r * (0.55 + 0.35 * rnd(i + 3)); d.position.set(Math.cos(a) * rr * R0, y * R0, Math.sin(a) * rr * R0); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    kit.add(gpart || part, im, g);
  }
  return g;
}

// ============================================ LE SANG (×1000)

export function vaisseau(kit) {
  const { THREE } = kit;
  const L = 6, RV = 1.0;
  // The vessel opened along its length: the back half of its wall.
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(RV, RV, L, 48, 1, true, Math.PI / 2, Math.PI), kit.mat('v_endothelium', M.wall, { side: THREE.DoubleSide, rough: 0.6 }));
  wall.rotation.z = Math.PI / 2; kit.add('v_endothelium', wall);
  // Endothelial nuclei on the inside.
  const en = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 10, 8), kit.mat('v_endothelium', M.nucleus, { rough: 0.5 }), 36);
  const d = dummyOf(THREE);
  for (let i = 0; i < 36; i++) { const x = -L / 2 + 0.3 + (i % 12) * 0.48, th = Math.PI / 2 + 0.35 + Math.floor(i / 12) * ((Math.PI - 0.7) / 2); d.position.set(x, 0.97 * RV * Math.sin(th), 0.97 * RV * Math.cos(th)); d.scale.set(1.6, 1, 0.4); d.lookAt(x, 0, 0); d.updateMatrix(); en.setMatrixAt(i, d.matrix); }
  kit.add('v_endothelium', en);
  // A breach, and the collagen under it.
  const coll = new THREE.Group(); coll.position.set(0.8, -RV - 0.05, 0); kit.add('v_collagene', coll);
  for (let k = 0; k < 6; k++) tube(kit, 'v_collagene', Array.from({ length: 6 }, (_, i) => [-0.5 + i * 0.2, -0.05 * k + 0.03 * Math.sin(i + k), -0.4 + k * 0.16]), 0.035, '#EE8FA8', { parent: coll, seg: 30, radial: 6 });
  coll.visible = false;
  // Plasma.
  const plasma = new THREE.Mesh(new THREE.CylinderGeometry(RV * 0.96, RV * 0.96, L, 40, 1, false), kit.mat('v_plasma', M.plasma, { opacity: 0.12, rough: 0.2 }));
  plasma.rotation.z = Math.PI / 2; kit.add('v_plasma', plasma);
  // The figured elements, flowing along.
  const NR = 70, NP = 26, NL = 4;
  const rbc = new THREE.InstancedMesh(discGeo(THREE, 0.2, 0.07), kit.mat('v_hematies', M.rbc, { rough: 0.45, coat: 0.4 }), NR);
  kit.add('v_hematies', rbc);
  const plt = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), kit.mat('v_plaquettes', M.plt, { rough: 0.5 }), NP);
  kit.add('v_plaquettes', plt);
  const st = Array.from({ length: NR + NP }, (_, i) => ({ x: -L / 2 + rnd(i) * L, r: 0.85 * Math.sqrt(rnd(i + 99)), a: rnd(i + 7) * Math.PI * 2, s: 0.6 + 0.4 * rnd(i + 3), spin: rnd(i + 5) * 6 }));
  const wbc = [
    leuco(kit, 'v_leucocytes', [-1.5, 0.2, 0.3], { r: 0.28, cyto: M.neutro, lobes: [[-0.1, 0.05, 0, 0.09], [0.0, -0.06, 0.03, 0.09], [0.11, 0.04, 0, 0.09]], join: true }),
    leuco(kit, 'v_leucocytes', [1.4, -0.3, -0.2], { r: 0.22, cyto: M.lymphoCyto, lobes: [[0, 0, 0.02, 0.17]] }),
  ];
  // Outside the vessel, where a neutrophil will go: bacteria.
  const bac = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.035, 0.12, 4, 8), kit.mat(null, '#43A047', { rough: 0.5 }), 8);
  bac.material.userData.fx = true;
  kit.add(null, bac);
  const bacAt = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(-1.2 + 0.15 * Math.cos(i * 2.1), -RV - 0.5 - 0.15 * Math.sin(i * 1.3), 0.5 + 0.12 * Math.sin(i)));
  const ros = swarm(kit, null, 30, new THREE.SphereGeometry(0.02, 6, 5), '#FFEB3B', { fx: true, glow: 1 });
  word(kit, 'Lumière', [-2.4, 0.75, 0.2], 0.14, '#8D6E63');
  let show = null, life = 0, squeeze = 0;
  const stuck = Array.from({ length: NP }, (_, i) => new THREE.Vector3(0.8 + (rnd(i + 40) - 0.5) * 0.8, -RV * 0.88 + 0.08 * Math.floor(i / 8), (rnd(i + 41) - 0.5) * 0.7));
  return {
    view: { pos: [0.4, 1.8, 5.0], target: [0, -0.2, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    mech(id, s) { show = id ? s : null; life = 0; coll.visible = id === 'hemostase' && s !== 'calme'; },
    tick(dt, t) {
      life += dt;
      const agg = show === 'agregation' || show === 'thromboxane';
      const adhere = show === 'breche' || agg;
      squeeze = approach(squeeze, show === 'thromboxane' ? 1 : 0, dt * 1.5);
      const sc = 1 - 0.18 * squeeze;
      wall.scale.set(1, 1, 1); wall.scale.x = sc; wall.scale.z = sc; plasma.scale.x = sc; plasma.scale.z = sc;
      for (let i = 0; i < NR + NP; i++) {
        const q = st[i];
        q.x += dt * (0.5 + 0.4 * (1 - q.r)) * (show === 'thromboxane' ? 0.5 : 1);
        if (q.x > L / 2) q.x -= L;
        const p = new THREE.Vector3(q.x, q.r * Math.cos(q.a) * sc, q.r * Math.sin(q.a) * sc);
        if (i < NR) {
          d.position.copy(p); d.rotation.set(q.spin + t * 0.8, q.spin * 2 + t * 0.5, 0); d.scale.setScalar(1); d.updateMatrix(); rbc.setMatrixAt(i, d.matrix);
        } else {
          const k = i - NR;
          if (adhere && k < (agg ? NP : 8)) { const w = Math.min(1, life / 2); d.position.lerpVectors(p, stuck[k], ease(w)); d.scale.set(1 + 0.6 * w * (agg ? 1 : 0.5), 1, 1); }
          else { d.position.copy(p); d.scale.set(1.3, 0.5, 1.3); }
          d.rotation.set(0, 0, 0); d.updateMatrix(); plt.setMatrixAt(k, d.matrix);
        }
      }
      rbc.instanceMatrix.needsUpdate = true; plt.instanceMatrix.needsUpdate = true;
      // The neutrophil: out to the bacteria, round them, and they are gone.
      const neu = wbc[0];
      if (show === 'chimio') { const w = Math.min(1, life / 3); neu.position.lerpVectors(new THREE.Vector3(-1.5, 0.2, 0.3), new THREE.Vector3(-1.2, -RV - 0.45, 0.45), ease(w)); }
      else if (show === 'phago' || show === 'tue') neu.position.set(-1.2, -RV - 0.45, 0.45);
      else neu.position.set(-1.5 + ((t * 0.3) % 1) * 0, 0.2, 0.3);
      neu.scale.setScalar(show === 'phago' ? 1 + 0.08 * Math.sin(t * 4) : 1);
      const eaten = show === 'tue' ? Math.min(1, life / 3) : 0;
      for (let i = 0; i < 8; i++) {
        const inside = show === 'phago' || show === 'tue';
        d.position.copy(inside ? bacAt[i].clone().lerp(neu.position, 0.75) : bacAt[i]);
        d.rotation.set(i, i * 2, 0);
        d.scale.setScalar(id8(show) ? 1 - eaten : 0);
        d.updateMatrix(); bac.setMatrixAt(i, d.matrix);
      }
      bac.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 30; i++) { const u = (t * 0.6 + i / 30) % 1; d.position.copy(neu.position).add(new THREE.Vector3(Math.cos(i * 2.4) * 0.3 * u, Math.sin(i * 1.7) * 0.3 * u, Math.sin(i) * 0.2 * u)); d.scale.setScalar(show === 'tue' ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); ros.setMatrixAt(i, d.matrix); }
      ros.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) {
      if (id === 'hemostase' && s !== 'calme') return [[M.plt, 'Plaquettes'], ['#EE8FA8', 'Collagène exposé']];
      if (s === 'chimio' || s === 'phago') return [['#43A047', 'Bactéries']];
      if (s === 'tue') return [['#FFEB3B', 'H2O2, radicaux oxydants']];
      return null;
    },
  };
}
const id8 = (s) => s === 'chimio' || s === 'phago' || s === 'tue';

// ============================================ L'HÉMATIE (×10 000)

export function hematie(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const d = dummyOf(THREE);
  const groups = {};
  const live = {};
  // ---- the red cell: see-through, its skeleton and haemoglobin inside
  {
    const v = 'hematie', g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const cell = new THREE.Group(); g.add(cell); live.cell = cell;
    const disc = new THREE.Mesh(discGeo(THREE, 1.4, 0.5, 0.55, 64), kit.mat('h_globule', M.rbc, { rough: 0.4, coat: 0.5, opacity: 0.38, side: THREE.DoubleSide }));
    R.put(v, 'h_globule', disc, cell);
    // Spectrin: a net just under the membrane (on the upper face).
    const sm = kit.mat('h_spectrine', '#5E35B1', { rough: 0.4 });
    const nodes = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6 + r * 5; k++) { const rr = 0.2 + r * 0.33, a = (k / (6 + r * 5)) * Math.PI * 2 + r; nodes.push(new THREE.Vector3(rr * Math.cos(a), 0, rr * Math.sin(a))); }
    const y = (p) => { const x = Math.hypot(p.x, p.z); return 0.25 * (1 - 0.55 * Math.exp(-Math.pow(x / 0.7, 2))) - 0.03; };
    nodes.forEach((p) => { p.y = y(p); });
    nodes.forEach((p, i) => {
      const near = nodes.map((q, j) => [j, q.distanceTo(p)]).filter(([j, dd]) => j > i && dd < 0.45).slice(0, 3);
      near.forEach(([j]) => { const q = nodes[j]; const mid = p.clone().lerp(q, 0.5); mid.y = y(mid) - 0.01; R.track(v, 'h_spectrine', tube(kit, 'h_spectrine', [p.toArray(), mid.toArray(), q.toArray()], 0.012, null, { material: sm, parent: cell, seg: 8, radial: 4 }).mesh); });
    });
    // Anchors (ankyrin + band 3) at the junctions, glycophorins outside.
    const anc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 8), kit.mat('h_ancrage', '#00897B', { rough: 0.4 }), 18);
    for (let i = 0; i < 18; i++) { const p = nodes[(i * 3) % nodes.length]; d.position.set(p.x, p.y + 0.04, p.z); d.scale.setScalar(1); d.updateMatrix(); anc.setMatrixAt(i, d.matrix); }
    R.put(v, 'h_ancrage', anc, cell);
    const gly = new THREE.InstancedMesh(new THREE.ConeGeometry(0.02, 0.14, 6), kit.mat('h_glycophorine', '#FDD835', { rough: 0.4 }), 26);
    for (let i = 0; i < 26; i++) { const p = nodes[(i * 2 + 1) % nodes.length]; d.position.set(p.x * 1.02, p.y + 0.12, p.z * 1.02); d.scale.setScalar(1); d.updateMatrix(); gly.setMatrixAt(i, d.matrix); }
    R.put(v, 'h_glycophorine', gly, cell);
    // Haemoglobin: many small molecules filling the cell.
    const hb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), kit.mat('h_hemoglobine', '#C62828', { rough: 0.4 }), 140);
    live.hb = [];
    for (let i = 0; i < 140; i++) { const a = i * 2.39996, rr = 1.25 * Math.sqrt((i + 0.5) / 140); const p = new THREE.Vector3(rr * Math.cos(a), 0, rr * Math.sin(a)); p.y = (rnd(i) - 0.5) * 2 * Math.max(0.03, y(p) - 0.06); live.hb.push(p); d.position.copy(p); d.scale.setScalar(1); d.updateMatrix(); hb.setMatrixAt(i, d.matrix); }
    R.put(v, 'h_hemoglobine', hb, cell);
    live.o2 = swarm(kit, null, 60, new THREE.SphereGeometry(0.03, 8, 6), '#4FC3F7', { fx: true, glow: 0.8, parent: g });
    // A capillary of three microns, for the cell to squeeze through.
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 5.2, 32, 1, true), kit.mat(null, '#F3C9C0', { side: THREE.DoubleSide, opacity: 0.25, rough: 0.6 }));
    cap.rotation.z = Math.PI / 2; cap.position.set(0, 0, 0); cap.visible = false; g.add(cap); live.cap = cap;
  }
  // ---- the reticulocyte: bigger, a few organelles left
  {
    const v = 'reticulocyte', g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const disc = new THREE.Mesh(discGeo(THREE, 1.6, 0.6, 0.35, 64), kit.mat('h_reticulocyte', '#D7A6B8', { rough: 0.4, coat: 0.4, opacity: 0.4, side: THREE.DoubleSide }));
    R.put(v, 'h_reticulocyte', disc, g);
    const rib = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 5), kit.mat('h_ribosomes', '#3949AB', { rough: 0.4 }), 120);
    for (let i = 0; i < 120; i++) { const a = i * 2.39996, rr = 1.4 * Math.sqrt((i + 0.5) / 120); d.position.set(rr * Math.cos(a), (rnd(i) - 0.5) * 0.25, rr * Math.sin(a)); d.scale.setScalar(1); d.updateMatrix(); rib.setMatrixAt(i, d.matrix); }
    R.put(v, 'h_ribosomes', rib, g);
    const mi = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 0.16, 3, 8), kit.mat('h_ribosomes', '#8D6E63', { rough: 0.4 }), 6);
    for (let i = 0; i < 6; i++) { d.position.set(0.2 * Math.cos(i), 0, 0.2 * Math.sin(i * 1.3)); d.rotation.set(0, i, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); mi.setMatrixAt(i, d.matrix); }
    R.put(v, 'h_ribosomes', mi, g);
  }
  let variant = 'hematie', show = null, life = 0, sq = 0;
  const showVariant = (v) => { variant = groups[v] ? v : 'hematie'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('hematie');
  const anchors = R.anchors(() => variant, false);
  return {
    view: { pos: [0.0, 2.6, 3.2], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; life = 0; live.cap.visible = s === 'capillaire'; },
    tick(dt, t) {
      life += dt;
      // Oxygen: picked up, carried, let go.
      for (let i = 0; i < 60; i++) {
        const u = (t * 0.25 + i / 60) % 1, h = live.hb[(i * 2) % live.hb.length];
        const out = new THREE.Vector3(h.x * 1.6, 0.9 + 0.3 * Math.sin(i), h.z * 1.6);
        d.position.copy(u < 0.5 ? out.clone().lerp(h, ease(u * 2)) : h.clone().lerp(out.clone().setY(-0.9), ease((u - 0.5) * 2)));
        d.scale.setScalar(show === 'o2' ? 1 : 0); d.updateMatrix(); live.o2.setMatrixAt(i, d.matrix);
      }
      live.o2.instanceMatrix.needsUpdate = true;
      // Squeezing through a three-micron capillary.
      sq = approach(sq, show === 'capillaire' ? 1 : 0, dt * 1.5);
      // Folded narrow enough for the vessel, sliding along it.
      live.cell.scale.set(1 + 0.3 * sq, 1, 1 - 0.62 * sq);
      live.cell.position.x = sq * 1.1 * Math.sin(t * 0.7);
    },
    legend(id, s) { return s === 'o2' ? [['#4FC3F7', 'Oxygène']] : null; },
  };
}

// ============================================ LA PLAQUETTE (×20 000)

export function plaquette(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const d = dummyOf(THREE);
  const cell = new THREE.Group(); kit.add(null, cell);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 48, 24), kit.mat('p_plaquette', M.plt, { rough: 0.4, coat: 0.4, opacity: 0.34, side: THREE.DoubleSide }));
  body.scale.set(1, 0.36, 0.8); R.put('all', 'p_plaquette', body, cell);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 10, 80), kit.mat('p_microtubules', '#00897B', { rough: 0.4 }));
  ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.8, 1); R.put('all', 'p_microtubules', ring, cell);
  const alpha = [];
  const am = kit.mat('p_alpha', '#AB47BC', { rough: 0.4, opacity: 0.85 }), nm = kit.mat('p_alpha', '#4A148C', { rough: 0.4 });
  for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.85 * Math.sqrt((i + 0.5) / 16); const g = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), am); g.position.set(r * Math.cos(a), 0.04 * Math.sin(i), r * Math.sin(a) * 0.8); R.put('all', 'p_alpha', g, cell); const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), nm); n.position.copy(g.position); R.put('all', 'p_alpha', n, cell); alpha.push(g, n); }
  const dense = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 12, 8), kit.mat('p_denses', '#212121', { rough: 0.3 }), 4);
  [[0.5, 0, -0.4], [-0.6, 0, 0.3], [0.1, 0, 0.6], [-0.2, 0, -0.65]].forEach((p, i) => { d.position.set(...p); d.scale.setScalar(1); d.updateMatrix(); dense.setMatrixAt(i, d.matrix); });
  R.put('all', 'p_denses', dense, cell);
  const tm = kit.mat('p_tubulaire', '#5C6BC0', { rough: 0.4 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.28, 3, 8), tm); t.position.set(1.02 * Math.cos(a), 0, 0.82 * Math.sin(a)); t.rotation.set(Math.PI / 2, 0, a); t.scale.set(1, 1, 0.5); R.put('all', 'p_tubulaire', t, cell); }
  const cm = kit.mat('p_canaliculaire', '#FFF59D', { rough: 0.3, coat: 0.5 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.6; R.track('all', 'p_canaliculaire', tube(kit, 'p_canaliculaire', [[0.2 * Math.cos(a), 0, 0.2 * Math.sin(a)], [0.7 * Math.cos(a + 0.3), 0.08, 0.55 * Math.sin(a + 0.3)], [1.3 * Math.cos(a + 0.2), 0.12, 1.05 * Math.sin(a + 0.2)]], 0.045, null, { material: cm, parent: cell, seg: 30, radial: 8 }).mesh); }
  const mi = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.06, 0.18, 3, 8), kit.mat('p_mito', '#8D6E63', { rough: 0.4 }), 3);
  [[0.4, 0, 0.25], [-0.35, 0, -0.3], [-0.7, 0, -0.05]].forEach((p, i) => { d.position.set(...p); d.rotation.set(0, i, Math.PI / 2); d.scale.setScalar(1); d.updateMatrix(); mi.setMatrixAt(i, d.matrix); });
  R.put('all', 'p_mito', mi, cell);
  const glyco = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 5), kit.mat('p_mito', '#90A4AE', { rough: 0.5 }), 40);
  for (let i = 0; i < 40; i++) { d.position.set(-0.2 + 0.4 * rnd(i), 0.02, 0.1 + 0.3 * rnd(i + 3)); d.scale.setScalar(1); d.updateMatrix(); glyco.setMatrixAt(i, d.matrix); }
  R.put('all', 'p_mito', glyco, cell);
  // Pseudopods, when activated.
  const pseudo = new THREE.Group(); cell.add(pseudo);
  const pm = kit.mat('p_pseudopodes', '#9575CD', { rough: 0.4 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, L = 0.6 + 0.6 * rnd(i); R.track('activee', 'p_pseudopodes', tube(kit, 'p_pseudopodes', [[1.25 * Math.cos(a), 0, 1.0 * Math.sin(a)], [(1.3 + L * 0.5) * Math.cos(a + 0.05), 0.05 * Math.sin(i), (1.05 + L * 0.5) * Math.sin(a + 0.05)], [(1.3 + L) * Math.cos(a + 0.1), 0.1 * Math.cos(i), (1.05 + L) * Math.sin(a + 0.1)]], 0.04, null, { material: pm, parent: pseudo, seg: 16, radial: 6 }).mesh); }
  const out = exchange(kit, 40, 0.04, '#CE93D8', { glow: 0.8 });
  const canalCurves = [];
  cell.traverse((o) => { if (o.isMesh && o.userData.part === 'p_canaliculaire' && o.geometry.parameters?.path) canalCurves.push(o.geometry.parameters.path); });
  let variant = 'repos', show = null, act = 0;
  const showVariant = (v) => { variant = v === 'activee' ? 'activee' : 'repos'; };
  const anchors = R.anchors(() => (variant === 'activee' ? 'activee' : 'all'), false);
  return {
    view: { pos: [0.0, 3.2, 2.6], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; out.sources = s === 'extrusion' ? canalCurves.map((curve) => ({ curve, a: 0.85, b: 1, out: 1, reach: 0.6, dir: (tt, p) => new THREE.Vector3(p.x, 0.3, p.z) })) : []; },
    tick(dt, t) {
      out.tick(dt);
      act = approach(act, variant === 'activee' ? 1 : 0, dt * 2);
      pseudo.visible = act > 0.02;
      pseudo.scale.setScalar(Math.max(0.01, act));
      body.scale.set(1 - 0.12 * act, 0.36 + 0.3 * act, 0.8 + 0.08 * act);
      ring.scale.set(1 - 0.3 * act, 0.8 - 0.25 * act, 1);
      if (show === 'extrusion') alpha.forEach((m, i) => m.position.multiplyScalar(1 + 0.0 * i));
      void t;
    },
    legend(id, s) { return s === 'extrusion' ? [['#CE93D8', 'Contenu des granulations']] : null; },
  };
}

// ============================================ LES LEUCOCYTES (×1000)

export function leucocytes(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const add = (v, o, extra) => {
    const g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const c = leuco(kit, 'l_cellule', [0, 0, 0], { ...o, parent: g, nucleusPart: 'l_noyau' });
    R.track(v, 'l_cellule', c.children[0]);
    c.children.slice(1).forEach((ch) => { const p = ch.userData.part || (ch.isInstancedMesh ? null : 'l_noyau'); if (p) R.track(v, p, ch); });
    extra?.(g, c);
  };
  // Neutrophile: 3–4 lobes, many fine granules of two kinds.
  add('neutrophile', { r: 1.0, cyto: M.neutro, lobes: [[-0.45, 0.15, 0.1, 0.25], [-0.15, -0.2, 0.2, 0.26], [0.2, 0.0, 0.25, 0.25], [0.48, 0.25, 0.05, 0.22]], join: true, granules: [220, 0.025, '#C2A2C8', 'l_specifiques'] }, (g, c) => {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), kit.mat('l_azurophiles', M.azur, { rough: 0.4 }), 40);
    const d = dummyOf(THREE);
    for (let i = 0; i < 40; i++) { d.position.set((rnd(i) - 0.5) * 1.4, (rnd(i + 2) - 0.5) * 1.4, (rnd(i + 4) - 0.5) * 1.2); if (d.position.length() > 0.9) d.position.setLength(0.85); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    kit.add('l_azurophiles', im, c); R.track('neutrophile', 'l_azurophiles', im);
    c.traverse((o) => { if (o.userData.part === 'l_specifiques') R.track('neutrophile', 'l_specifiques', o); });
  });
  // Éosinophile: bilobed, big orange granules.
  add('eosinophile', { r: 0.9, cyto: '#F9E0D9', lobes: [[-0.25, 0.05, 0.15, 0.3], [0.25, 0.05, 0.15, 0.3]], join: true, granules: [110, 0.075, M.eosGr, 'l_eosino'] }, (g, c) => { c.traverse((o) => { if (o.userData.part === 'l_eosino') R.track('eosinophile', 'l_eosino', o); }); });
  // Basophile: big dark granules over the nucleus.
  add('basophile', { r: 0.6, cyto: '#E3DDF2', lobes: [[-0.1, 0, 0, 0.25], [0.15, 0.05, 0, 0.22]], join: true, granules: [60, 0.085, M.basoGr, 'l_baso'] }, (g, c) => { c.traverse((o) => { if (o.userData.part === 'l_baso') R.track('basophile', 'l_baso', o); }); });
  // Lymphocyte: a round nucleus filling it, a thin rim.
  add('lymphocyte', { r: 0.6, cyto: M.lymphoCyto, lobes: [[0.03, 0, 0.03, 0.5]], opacity: 0.45 }, (g) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.025, 8, 60), kit.mat('l_types', '#26A69A', { rough: 0.4 }));
    R.put('lymphocyte', 'l_types', ring, g);
  });
  // Monocyte: the biggest, a kidney nucleus, a few azurophil grains, expansions.
  add('monocyte', { r: 1.2, cyto: M.monoCyto, lobes: [[-0.25, 0.1, 0.2, 0.42], [0.1, 0.35, 0.2, 0.3], [0.1, -0.2, 0.2, 0.32]], granules: [26, 0.04, M.azur, 'l_lysosomes'] }, (g, c) => {
    c.traverse((o) => { if (o.userData.part === 'l_lysosomes') R.track('monocyte', 'l_lysosomes', o); });
    const pm = kit.mat('l_cellule', M.monoCyto, { rough: 0.5, opacity: 0.6 });
    for (let k = 0; k < 6; k++) { const a = k * 1.05; const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), pm); b.position.set(1.15 * Math.cos(a), 1.15 * Math.sin(a) * 0.8, 0.1); g.add(b); }
  });
  let variant = 'neutrophile';
  const showVariant = (v) => { variant = groups[v] ? v : 'neutrophile'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('neutrophile');
  const anchors = R.anchors(() => variant, false);
  return {
    view: { pos: [0.3, 0.6, 3.6], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech() {},
    tick(dt, t) { Object.values(groups).forEach((g) => { g.rotation.y = 0.15 * Math.sin(t * 0.3); }); },
    legend() { return null; },
  };
}

// ============================================ L'HÉMATOPOÏÈSE

export function hematopoiese(kit) {
  const { THREE } = kit;
  const cell = (part, at, r, color, nucleus = true) => {
    const g = new THREE.Group(); g.position.set(...at); kit.add(part, g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), kit.mat(part, color, { rough: 0.5, coat: 0.3 })));
    if (nucleus) { const n = new THREE.Mesh(new THREE.SphereGeometry(r * 0.6, 14, 10), kit.mat(part, M.nucleus, { rough: 0.5 })); n.position.z = r * 0.45; g.add(n); }
    return g;
  };
  const link = (a, b, part) => tube(kit, part, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05, 0], b], 0.02, '#B0BEC5', { rough: 0.6, seg: 12, radial: 5 });
  // Column 1: the stem cell; 2: lymphoid / CFU-GEMM; 3: progenitors; 4: precursors; 5: mature.
  const S = [-3.2, 0, 0];
  const stem = cell('e_souche', S, 0.32, '#C5CAE9');
  const lymph = [-1.8, 1.6, 0], gemm = [-1.8, -0.4, 0];
  cell('e_lymphoide', lymph, 0.24, '#B3C7F2'); cell('e_gemm', gemm, 0.24, '#D1C4E9');
  link(S, lymph, 'e_lymphoide'); link(S, gemm, 'e_gemm');
  const lines = [
    { prog: 'CFU-GM', pre: 'Myéloblaste', mat: 'neutro', y: 0.5 },
    { prog: 'CFU-M', pre: 'Monoblaste', mat: 'mono', y: -0.15 },
    { prog: 'CFU-E', pre: 'Myéloblaste', mat: 'eos', y: -0.8 },
    { prog: 'CFU-B', pre: 'Myéloblaste', mat: 'baso', y: -1.45 },
    { prog: 'CFU-MK', pre: 'Mégacaryoblaste', mat: 'plt', y: -2.1 },
    { prog: 'BFU-E', pre: 'Proérythroblaste', mat: 'rbc', y: -2.75 },
  ];
  word(kit, 'Lymphoblaste', [1.15, 1.95, 0.2], 0.12, '#5D4037');
  cell('e_precurseurs', [1.1, 1.6, 0], 0.2, '#B3C7F2'); link(lymph, [1.1, 1.6, 0], 'e_precurseurs');
  cell('e_matures', [3.0, 1.6, 0], 0.15, M.lymphoCyto); link([1.1, 1.6, 0], [3.0, 1.6, 0], 'e_matures');
  word(kit, 'Lymphocytes T et B', [3.0, 1.95, 0.2], 0.12, '#5D4037');
  const progs = [];
  lines.forEach((l, i) => {
    const P = [-0.4, l.y, 0], Q = [1.1, l.y, 0], Z = [3.0, l.y, 0];
    progs.push(cell('e_progeniteurs', P, 0.17, '#D1C4E9'));
    link(gemm, P, 'e_progeniteurs');
    word(kit, l.prog, [-0.4, l.y + 0.3, 0.2], 0.1, '#5D4037');
    cell('e_precurseurs', Q, 0.2, '#9FA8DA'); link(P, Q, 'e_precurseurs');
    word(kit, l.pre, [1.1, l.y + 0.32, 0.2], 0.1, '#5D4037');
    link(Q, Z, 'e_matures');
    if (l.mat === 'rbc') { const m = new THREE.Mesh(discGeo(THREE, 0.18, 0.06), kit.mat('e_matures', M.rbc, { rough: 0.4 })); m.position.set(...Z); m.rotation.x = 1.2; kit.add('e_matures', m); }
    else if (l.mat === 'plt') { for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), kit.mat('e_matures', M.plt, { rough: 0.4 })); m.position.set(Z[0] - 0.12 + k * 0.08, Z[1] + 0.04 * Math.sin(k * 2), 0); m.scale.y = 0.5; kit.add('e_matures', m); } }
    else cell('e_matures', Z, l.mat === 'mono' ? 0.2 : 0.16, l.mat === 'eos' ? '#FFAB91' : l.mat === 'baso' ? '#9FA8DA' : l.mat === 'mono' ? M.monoCyto : M.neutro);
    void i;
  });
  word(kit, 'Cellule souche', [-3.2, 0.5, 0.2], 0.12, '#5D4037');
  word(kit, 'CFU-GEMM', [-1.8, -0.05, 0.2], 0.11, '#5D4037');
  // The marrow behind it all.
  const moelle = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.4, 0.15), kit.mat('e_moelle', '#FBE9E7', { rough: 0.8, opacity: 0.5 }));
  moelle.position.set(0, -0.5, -0.4); kit.add('e_moelle', moelle);
  const heads = ['Cellules souches', 'Progéniteurs', 'Précurseurs', 'Cellules matures'];
  [-2.5, -0.4, 1.1, 3.0].forEach((x, i) => word(kit, heads[i], [x, 2.4, 0.2], 0.14, '#3E2723'));
  // Self-renewal: a copy of the stem cell splits off and rejoins.
  const twin = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), kit.mat(null, '#C5CAE9', { rough: 0.5, opacity: 0.7 }));
  twin.material.userData.fx = true; kit.add(null, twin); twin.visible = false;
  const pulses = swarm(kit, null, 40, new THREE.SphereGeometry(0.04, 8, 6), '#FFB74D', { fx: true, glow: 1 });
  const d = dummyOf(THREE);
  let show = null;
  const stage = { souche: 0, auto: 0, diff: 1, prog: 2, prec: 3, mat: 4 };
  const X = [-3.2, -1.8, -0.4, 1.1, 3.0];
  return {
    view: { pos: [0.0, -0.3, 8.2], target: [0, -0.4, 0] },
    limits: { minDistance: 0.6, maxDistance: 14 },
    mech(id, s) { show = id ? s : null; twin.visible = s === 'auto'; },
    tick(dt, t) {
      if (show === 'auto') { const u = 0.5 + 0.5 * Math.sin(t * 1.5); twin.position.set(-3.2, -0.55 * u - 0.05, 0.1); twin.scale.setScalar(0.6 + 0.4 * u); }
      stem.scale.setScalar(show === 'souche' || show === 'auto' ? 1 + 0.08 * Math.sin(t * 4) : 1);
      // A wave of light running from the stem cell to the column being read.
      const upto = show ? stage[show] ?? 4 : -1;
      for (let i = 0; i < 40; i++) {
        const u = (t * 0.35 + i / 40) % 1;
        const x = X[0] + (X[Math.max(1, upto)] - X[0]) * u;
        const line = lines[i % lines.length];
        d.position.set(x, x < X[1] ? -0.2 * (x - X[0]) / (X[1] - X[0]) : line.y, 0.15);
        d.scale.setScalar(upto >= 1 ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); pulses.setMatrixAt(i, d.matrix);
      }
      pulses.instanceMatrix.needsUpdate = true;
      progs.forEach((p) => p.scale.setScalar(show === 'prog' ? 1 + 0.1 * Math.sin(t * 4) : 1));
    },
    legend() { return null; },
  };
}

// ============================================ LA LIGNÉE ÉRYTHROCYTAIRE (×1000)

export function erythro(kit) {
  const { THREE } = kit;
  // Smaller at each stage; the cytoplasm from blue to pink; the nucleus shrinks and condenses, then leaves.
  const stages = [
    { part: 'r_pro', r: 0.62, cyto: '#5C6BC0', nr: 0.42, nc: '#7E57C2' },
    { part: 'r_baso', r: 0.5, cyto: '#7986CB', nr: 0.3, nc: '#5E35B1' },
    { part: 'r_poly', r: 0.42, cyto: '#B39DDB', nr: 0.22, nc: '#4527A0' },
    { part: 'r_acido', r: 0.36, cyto: '#EF9A9A', nr: 0.14, nc: '#311B92', off: 0.15 },
    { part: 'r_reti', r: 0.36, cyto: '#E57373', nr: 0, nc: null },
    { part: 'r_gr', r: 0.33, cyto: M.rbc, nr: 0, nc: null, disc: true },
  ];
  const groups = [];
  stages.forEach((s, i) => {
    const x = -3.2 + i * 1.28;
    const g = new THREE.Group(); g.position.set(x, 0, 0); kit.add(s.part, g); groups.push(g);
    if (s.disc) { const m = new THREE.Mesh(discGeo(THREE, s.r, 0.14), kit.mat(s.part, s.cyto, { rough: 0.4, coat: 0.4 })); m.rotation.x = 1.3; g.add(m); }
    else g.add(new THREE.Mesh(new THREE.SphereGeometry(s.r, 24, 16), kit.mat(s.part, s.cyto, { rough: 0.5, opacity: 0.75 })));
    if (s.nr) { const n = new THREE.Mesh(new THREE.SphereGeometry(s.nr, 18, 12), kit.mat(s.part, s.nc, { rough: 0.4 })); n.position.set(s.off || 0, 0, s.r * 0.35); g.add(n); g.userData.nucleus = n; }
    if (i < stages.length - 1) tube(kit, null, [[x + s.r + 0.05, 0, 0], [x + 1.28 - stages[i + 1].r - 0.05, 0, 0]], 0.015, '#B0BEC5', { rough: 0.6, seg: 4, radial: 4 });
  });
  // The nucleus leaving the acidophilic erythroblast.
  const exp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), kit.mat(null, '#311B92', { rough: 0.4 }));
  exp.material.userData.fx = true; exp.visible = false; kit.add(null, exp);
  const epo = swarm(kit, null, 30, new THREE.SphereGeometry(0.04, 8, 6), '#26A69A', { fx: true, glow: 0.9 });
  const d = dummyOf(THREE);
  let show = null, life = 0;
  const idx = { pro: 0, baso: 1, poly: 2, acido: 3, expulse: 4 };
  return {
    view: { pos: [0.0, 0.9, 5.2], target: [0, 0, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    mech(id, s) { show = id ? s : null; life = 0; },
    tick(dt, t) {
      life += dt;
      groups.forEach((g, i) => g.scale.setScalar(show && idx[show] === i ? 1.12 + 0.04 * Math.sin(t * 4) : 1));
      if (show === 'expulse') { exp.visible = true; const k = Math.min(1, life / 2.5); exp.position.set(groups[4].position.x + 0.05 * k, 0.35 * ease(k) + 0.05, 0.45 * ease(k) + 0.1); }
      else exp.visible = false;
      for (let i = 0; i < 30; i++) { const u = (t * 0.4 + i / 30) % 1; d.position.set(-3.2 + (i % 4) * 1.28 + 0.6 * Math.cos(i * 2.4) * (1 - u), 1.6 * (1 - u) + 0.1, 0.4 * Math.sin(i)); d.scale.setScalar(show === 'epo' ? Math.sin(Math.PI * u) : 0); d.updateMatrix(); epo.setMatrixAt(i, d.matrix); }
      epo.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) { return s === 'epo' ? [['#26A69A', 'Érythropoïétine (rein)']] : null; },
  };
}

// ============================================ LE MÉGACARYOCYTE (×1000)

export function megacaryocyte(kit) {
  const { THREE } = kit;
  // The sinusoid the cell pushes into, along the top.
  const sinCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.4, 1.7, 0), new THREE.Vector3(-1, 1.85, 0.1), new THREE.Vector3(1, 1.75, -0.1), new THREE.Vector3(3.4, 1.8, 0)]);
  const sin = new THREE.Mesh(new THREE.TubeGeometry(sinCurve, 80, 0.5, 24, false), kit.mat('k_sinusoide', '#F3C9C0', { opacity: 0.35, side: THREE.DoubleSide, rough: 0.6 }));
  kit.add('k_sinusoide', sin);
  const mk = new THREE.Group(); mk.position.set(0, -0.4, 0); kit.add('k_mk', mk);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 40, 28), kit.mat('k_mk', '#D1C4E9', { rough: 0.5, opacity: 0.55 }));
  mk.add(body);
  // The polyploid nucleus: lobes in a crown.
  const nm = kit.mat('k_noyau', M.nucleus, { rough: 0.45 });
  const crown = new THREE.Group(); mk.add(crown); kit.add('k_noyau', crown, mk);
  const lobeAt = [];
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; const p = new THREE.Vector3(0.5 * Math.cos(a), 0.15 * Math.sin(a * 2), 0.5 * Math.sin(a)); lobeAt.push(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), nm); l.position.copy(p); crown.add(l); }
  for (let k = 0; k < 9; k++) tube(kit, 'k_noyau', [lobeAt[k].toArray(), lobeAt[(k + 1) % 9].toArray()], 0.05, null, { material: nm, parent: crown, seg: 6, radial: 5 });
  // Granules, and the demarcation membranes marking out platelet fields.
  const gr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), kit.mat('k_mk', '#AB47BC', { rough: 0.4 }), 200);
  const d = dummyOf(THREE);
  for (let i = 0; i < 200; i++) { const y = 1 - (i + 0.5) / 100, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R0 = 0.85 + 0.45 * rnd(i); d.position.set(Math.cos(a) * rr * R0, y * R0, Math.sin(a) * rr * R0); d.scale.setScalar(1); d.updateMatrix(); gr.setMatrixAt(i, d.matrix); }
  kit.add('k_mk', gr, mk);
  const dem = new THREE.Group(); mk.add(dem); kit.add('k_demarcation', dem, mk);
  const dm = kit.mat('k_demarcation', '#00897B', { rough: 0.4, opacity: 0.9 });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.012, 6, 80), dm); ring.rotation.set(Math.PI / 2, a, 0); dem.add(ring); }
  for (let k = 0; k < 5; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3 * Math.cos((k - 2) * 0.4), 0.012, 6, 80), dm); ring.position.y = 1.3 * Math.sin((k - 2) * 0.4); ring.rotation.x = Math.PI / 2; dem.add(ring); }
  // A pseudopod through the sinusoid wall, budding platelets into the blood.
  const pseudo = tube(kit, 'k_sinusoide', [[0.2, 0.9, 0], [0.3, 1.3, 0.05], [0.4, 1.7, 0], [0.9, 1.85, 0]], 0.13, '#D1C4E9', { rough: 0.5, seg: 30, radial: 12 });
  pseudo.mesh.visible = false;
  const blood = new THREE.CatmullRomCurve3([new THREE.Vector3(0.9, 1.82, 0), new THREE.Vector3(2.2, 1.78, -0.05), new THREE.Vector3(3.4, 1.8, 0)]);
  const plt = flow(kit, 26, 0.06, '#B39DDB', { curves: [blood], speed: 0.4, on: false, glow: 0.3 });
  let show = null, grow = 0;
  return {
    view: { pos: [0.6, 1.0, 5.6], target: [0, 0.4, 0] },
    limits: { minDistance: 0.4, maxDistance: 10 },
    mech(id, s) { show = id ? s : null; plt.on = s === 'libere'; },
    tick(dt, t) {
      plt.tick(dt);
      grow = approach(grow, show === 'pseudo' || show === 'libere' ? 1 : 0, dt * 1.2);
      pseudo.mesh.visible = grow > 0.02;
      pseudo.mesh.scale.setScalar(Math.max(0.02, grow));
      dem.children.forEach((r) => { r.material.emissive.setRGB(0, show === 'demarc' ? 0.3 + 0.2 * Math.sin(t * 4) : 0, show === 'demarc' ? 0.2 : 0); });
    },
    legend(id, s) { return s === 'libere' ? [['#B39DDB', 'Plaquettes libérées']] : null; },
  };
}

export const SCENES = { vaisseau, hematie, plaquette, leucocytes, hematopoiese, erythro, megacaryocyte };
