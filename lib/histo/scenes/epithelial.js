// The scenes of Les épithéliums (PCEM1), drawn from code to the polycopié's
// description (lib/histo/systems/epithelial.js): an epithelium on its
// basement membrane and chorion in each of its forms, the apical
// differentiations, the exocrine glands by shape, the acinus, the three
// modes of secretion, the endocrine glands and the liver lobule.
// Schematic, and said to be so on the screen. Coloured like a section
// stained with hemalun-eosin: pink cytoplasm, violet nuclei.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tube, swarm, dummyOf, word, flow, exchange, approach, ease } from './common.js';
import { rnd, C, registry, cells, bed, grid } from './tissue.js';

// ============================================ L'ÉPITHÉLIUM DE REVÊTEMENT (×400)

export function revetement(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const W = 3.4, D = 1.8, FZ = D / 2;
  const { curve } = bed(kit, R, { w: W, dp: D });
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const nz = (z, last) => (last ? FZ + 0.004 : z);   // a nucleus on the cut face

  // ---- simple pavimenteux: flat, wide cells; the nucleus bulges
  {
    const g = G('pav');
    cells(kit, R, 'pav', 'r_epith', g, grid(6, 4, W, D, (x, z, i, j, last) => ({
      p: [x, 0.07, z], s: [W / 6 - 0.03, 0.12, D / 4 - 0.03],
      n: last ? { p: [x, 0.075, FZ + 0.01], s: [0.14, 0.05, 0.03] } : { p: [x, 0.13, z], s: [0.14, 0.05, 0.1] },
    })), { nucleusPart: 'r_noyau' });
  }
  // ---- simple cubique
  {
    const g = G('cub');
    cells(kit, R, 'cub', 'r_epith', g, grid(8, 4, W, D, (x, z, i, j, last) => ({
      p: [x, 0.21, z], s: [W / 8 - 0.025, 0.4, D / 4 - 0.025],
      n: { p: [x, 0.21, nz(z, last)], s: [0.11, 0.11, last ? 0.03 : 0.11] },
    })), { nucleusPart: 'r_noyau' });
  }
  // ---- simple prismatique
  {
    const g = G('pri');
    cells(kit, R, 'pri', 'r_epith', g, grid(11, 5, W, D, (x, z, i, j, last) => ({
      p: [x, 0.46, z], s: [W / 11 - 0.02, 0.9, D / 5 - 0.02],
      n: { p: [x, 0.3, nz(z, last)], s: [0.075, 0.14, last ? 0.025 : 0.07] },
    })), { nucleusPart: 'r_noyau' });
  }
  // ---- pseudostratifié: basal cells, tall ciliated ones, goblet cells; nuclei at every height
  {
    const g = G('pseudo');
    const tall = [], low = [], gob = [];
    grid(12, 5, W, D, (x, z, i, j, last) => {
      if (i % 4 === 2) gob.push({ x, z, last });
      else tall.push({ p: [x, 0.62, z], s: [W / 12 - 0.03, 1.22, D / 5 - 0.03], n: { p: [x, 0.62 + 0.18 * Math.sin(i * 2.1 + j), nz(z, last)], s: [0.06, 0.12, last ? 0.025 : 0.06] } });
      low.push({ p: [x + W / 24, 0.16, z], s: [0.1, 0.3, D / 5 - 0.05], r: [0, 0, 0.0], n: { p: [x + W / 24, 0.14, nz(z, last)], s: [0.05, 0.07, last ? 0.022 : 0.05] } });
      return null;
    });
    cells(kit, R, 'pseudo', 'r_ciliees', g, tall);
    cells(kit, R, 'pseudo', 'r_basales', g, low, { color: C.cytoDeep });
    // Goblet cells: a cup of mucus on a narrow foot.
    const cup = new THREE.LatheGeometry([[0.001, 0], [0.04, 0.05], [0.05, 0.45], [0.12, 0.75], [0.13, 1.0], [0.1, 1.2], [0.001, 1.22]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
    const gm = kit.mat('r_calic', C.mucus, { rough: 0.3, coat: 0.6 });
    gob.forEach((c) => { const m = new THREE.Mesh(cup, gm); m.position.set(c.x, 0, c.z); R.put('pseudo', 'r_calic', m, g); });
    // Cilia on the tall cells.
    const cil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), kit.mat('r_ciliees', '#F8D3DC', { rough: 0.5 }), tall.length * 9);
    const d = dummyOf(THREE);
    let k = 0;
    tall.forEach((c) => { for (let a = 0; a < 9; a++) { d.position.set(c.p[0] - 0.08 + (a % 3) * 0.08, 1.34, c.p[2] - 0.1 + Math.floor(a / 3) * 0.1); d.rotation.set(0, 0, 0.15); d.scale.setScalar(1); d.updateMatrix(); cil.setMatrixAt(k++, d.matrix); } });
    R.put('pseudo', 'r_ciliees', cil, g);
  }
  // ---- stratifié pavimenteux (malpighien), non kératinisé and kératinisé
  const strat = (v, keratin) => {
    const g = G(v);
    const basal = grid(16, 6, W, D, (x, z, i, j, last) => ({ p: [x, 0.13, z], s: [W / 16 - 0.02, 0.24, D / 6 - 0.02], n: { p: [x, 0.12, nz(z, last)], s: [0.06, 0.08, last ? 0.022 : 0.06] } }));
    cells(kit, R, v, 'r_assise', g, basal, { color: C.cytoDeep });
    const mid = [];
    for (let L = 0; L < 3; L++) {
      grid(10 - L, 5, W, D, (x, z, i, j, last) => { mid.push({ p: [x + (L % 2) * 0.1, 0.42 + L * 0.27, z], s: [W / (10 - L) - 0.03, 0.26, D / 5 - 0.03], n: { p: [x + (L % 2) * 0.1, 0.42 + L * 0.27, nz(z, last)], s: [0.08, 0.08, last ? 0.022 : 0.08] } }); return null; });
    }
    cells(kit, R, v, 'r_moyennes', g, mid);
    const top = [];
    for (let L = 0; L < 2; L++) {
      grid(6, 4, W, D, (x, z, i, j, last) => { top.push({ p: [x + L * 0.15, 1.24 + L * 0.1, z], s: [W / 6 - 0.03, 0.09, D / 4 - 0.03], n: keratin ? null : { p: [x + L * 0.15, 1.24 + L * 0.1, nz(z, last)], s: [0.13, 0.03, last ? 0.02 : 0.05] } }); return null; });
    }
    cells(kit, R, v, keratin ? 'r_moyennes' : 'r_superf', g, top);
    if (keratin) {
      const horn = [];
      for (let L = 0; L < 5; L++) grid(5, 3, W, D, (x, z) => { horn.push({ p: [x + (L % 2) * 0.2, 1.44 + L * 0.07, z], s: [W / 5 + 0.02, 0.05, D / 3 - 0.02] }); return null; });
      cells(kit, R, v, 'r_cornee', g, horn, { color: C.keratin, mat: { rough: 0.7 } });
    }
  };
  strat('malp', false);
  strat('kera', true);
  // ---- urinaire (de transition): basal, raquettes, big superficial cells with a cuticle
  const trans = {};
  {
    const g = G('trans');
    trans.basal = cells(kit, R, 'trans', 'r_t_basale', g, grid(14, 5, W, D, (x, z, i, j, last) => ({ p: [x, 0.11, z], s: [W / 14 - 0.03, 0.2, D / 5 - 0.03], n: { p: [x, 0.1, nz(z, last)], s: [0.06, 0.06, last ? 0.022 : 0.06] } })), { color: C.cytoDeep });
    const pear = new THREE.LatheGeometry([[0.001, 0], [0.06, 0.02], [0.1, 0.12], [0.16, 0.3], [0.15, 0.42], [0.001, 0.44]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
    trans.inter = cells(kit, R, 'trans', 'r_t_inter', g, grid(9, 4, W, D, (x, z, i, j, last) => ({ p: [x, 0.2, z], s: [1, 1, 1], n: { p: [x, 0.46, nz(z, last)], s: [0.07, 0.07, last ? 0.022 : 0.07] } })), { geo: pear });
    trans.sup = cells(kit, R, 'trans', 'r_t_sup', g, grid(5, 3, W, D, (x, z, i, j, last) => ({ p: [x, 0.86, z], s: [W / 5 - 0.04, 0.4, D / 3 - 0.04], n: { p: [x - 0.08, 0.86, nz(z, last)], s: [0.08, 0.08, last ? 0.022 : 0.08] } })));
    trans.cuticle = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.03, D - 0.04), kit.mat('r_t_sup', '#D7C2EE', { rough: 0.3, coat: 0.6 }));
    trans.cuticle.position.set(0, 1.08, 0);
    R.put('trans', 'r_t_sup', trans.cuticle, g);
    trans.group = g;
  }

  let variant = 'pav', show = null, plein = 0, plNow = 0;
  const showVariant = (v) => { variant = groups[v] ? v : 'pav'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('pav');
  // Through the membrane: blood to the cells, never a vessel among them.
  const sang = flow(kit, 40, 0.018, '#FF8A80', { curves: curve ? [curve] : [], speed: 0.4, on: true, glow: 0.6 });
  const nourri = exchange(kit, 30, 0.02, '#FFD54F', { glow: 0.9 });
  const anchors = R.anchors(() => variant);
  word(kit, 'Chorion', [-1.45, -0.75, FZ + 0.02], 0.08, '#8D6E63');

  return {
    view: { pos: [2.3, 1.7, 4.3], target: [0, 0.15, 0] },
    limits: { minDistance: 0.6, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); if (name === 'plein') plein = v; },
    mech(id, s) {
      show = id ? s : null;
      if (s === 'plein') plein = 1; else if (s === 'vide') plein = 0;
      nourri.sources = s === 'echange' && curve ? [{ curve, a: 0.15, b: 0.85, out: 1, reach: 0.55, dir: () => new THREE.Vector3(0, 1, -0.1) }] : [];
    },
    tick(dt) {
      sang.tick(dt); nourri.tick(dt);
      // The bladder fills: the superficial cells flatten and the whole is thinner.
      plNow = approach(plNow, plein, dt * 2);
      const k = ease(plNow);
      trans.sup.scale.set(1 + 0.25 * k, 1 - 0.55 * k, 1 + 0.1 * k);
      trans.cuticle.position.y = 1.08 * (1 - 0.55 * k);
      trans.inter.scale.set(1 + 0.2 * k, 1 - 0.35 * k, 1);
    },
    legend(id, s) {
      if (s === 'echange') return [['#FFD54F', 'Échanges à travers la membrane basale'], ['#FF8A80', 'Sang du chorion']];
      if (s === 'sang') return [['#FF8A80', 'Sang : dans le chorion seulement']];
      return null;
    },
  };
}

// ============================================ LES DIFFÉRENCIATIONS APICALES (×1000)

export function apical(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const W = 3.0, D = 1.0, FZ = D / 2;
  bed(kit, R, { w: W, dp: D, depth: 0.6, cap: false, part: null, basale: 'a_basale' });
  const groups = {};
  const d = dummyOf(THREE);
  const xs = [-1.0, 0, 1.0];
  const H = 2.2;
  const cilia = [];
  for (const v of ['plateau', 'brosse', 'stereo', 'cils']) {
    const g = new THREE.Group(); kit.add(null, g); groups[v] = g;
    const list = xs.map((x, i) => ({ p: [x, H / 2 + 0.01, 0], s: [0.94, H, D - 0.06], n: { p: [x, H * 0.36, FZ + 0.004], s: [0.16, 0.3, 0.03] } }));
    const cellList = v === 'cils' ? list.filter((_, i) => i !== 1) : list;
    cells(kit, R, v, 'a_cellule', g, cellList, { nucleusPart: 'a_noyau' });
    if (v === 'cils') {
      // The non-ciliated cell between, its top domed.
      cells(kit, R, v, 'a_nonciliee', g, [{ p: [0, H / 2 + 0.06, 0], s: [0.94, H + 0.12, D - 0.06], n: { p: [0, H * 0.4, FZ + 0.004], s: [0.16, 0.3, 0.03] } }], { color: C.cytoDeep, nucleusPart: 'a_noyau' });
    }
    // The apical differentiation itself.
    const tops = v === 'cils' ? [xs[0], xs[2]] : xs;
    const part = { plateau: 'a_plateau', brosse: 'a_brosse', stereo: 'a_stereo', cils: 'a_cils' }[v];
    const per = v === 'cils' ? 16 : v === 'stereo' ? 14 : 30;
    if (v === 'stereo') {
      // Long, irregular, the longest in the middle; bent like hairs.
      const sm = kit.mat(part, '#F7C9D4', { rough: 0.5 });
      tops.forEach((x, ci) => {
        for (let k = 0; k < per; k++) {
          const u = (k % 7) / 6 - 0.5, w = Math.floor(k / 7) / 1 - 0.5;
          const h = 0.35 + 0.75 * (1 - Math.abs(u) * 1.8) + 0.12 * rnd(k + ci * 31);
          const bx = x + u * 0.8, bz = w * 0.5;
          R.track(v, part, tube(kit, part, [[bx, H, bz], [bx + 0.05 * Math.sin(k), H + h * 0.5, bz], [bx + 0.12 * Math.sin(k * 1.7), H + h, bz + 0.05]], 0.012, null, { material: sm, seg: 12, radial: 5, parent: g }).mesh);
        }
      });
      continue;
    }
    const geo = new THREE.CylinderGeometry(v === 'cils' ? 0.012 : 0.018, v === 'cils' ? 0.012 : 0.018, 1, 6);
    geo.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(geo, kit.mat(part, v === 'cils' ? '#F3E5F5' : '#F8D3DC', { rough: 0.5, coat: 0.3 }), tops.length * per);
    let n = 0;
    const base = [];
    tops.forEach((x, ci) => {
      for (let k = 0; k < per; k++) {
        const cols = v === 'cils' ? 4 : 10, rows = per / cols;
        const bx = x - 0.4 + (k % cols) * (0.8 / (cols - 1)), bz = -0.3 + Math.floor(k / cols) * (0.6 / Math.max(1, rows - 1));
        const h = v === 'plateau' ? 0.16 : v === 'brosse' ? 0.22 + 0.16 * rnd(k + ci * 17) : 0.75;
        d.position.set(bx, H, bz); d.rotation.set(0, 0, 0); d.scale.set(1, h, 1); d.updateMatrix(); im.setMatrixAt(n++, d.matrix);
        base.push({ bx, bz, h, k });
      }
    });
    R.put(v, part, im, g);
    if (v === 'cils') cilia.push({ im, base });
  }
  let variant = 'plateau', show = null;
  const showVariant = (v) => { variant = groups[v] ? v : 'plateau'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('plateau');
  // The tubal fluid, swept along over the cilia.
  const liquid = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.7, H + 0.95, 0), new THREE.Vector3(0, H + 1.0, 0.1), new THREE.Vector3(1.7, H + 0.95, 0)]);
  const fluid = flow(kit, 30, 0.03, '#90CAF9', { curves: [liquid], speed: 0.35, on: false, glow: 0.5 });
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [1.6, 2.6, 4.4], target: [0, 1.5, 0] },
    limits: { minDistance: 0.6, maxDistance: 9 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; fluid.on = s === 'battement'; },
    tick(dt, t) {
      fluid.tick(dt);
      // Cilia beat in a wave: a quick stroke forwards, a slow return.
      const beat = variant === 'cils';
      for (const { im, base } of cilia) {
        if (!beat) break;
        base.forEach((c, i) => {
          const ph = t * 4 - c.bx * 3;
          const s = Math.sin(ph);
          const a = (s > 0 ? s : s * 0.5) * (show === 'battement' ? 0.6 : 0.3);
          d.position.set(c.bx, H, c.bz); d.rotation.set(0, 0, -a); d.scale.set(1, c.h, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
        });
        im.instanceMatrix.needsUpdate = true;
      }
    },
    legend(id, s) { return s === 'battement' ? [['#90CAF9', 'Liquide tubaire']] : null; },
  };
}

// ============================================ LES GLANDES EXOCRINES (×100)

export function exocrine(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const W = 3.6, D = 1.6, FZ = D / 2, DEPTH = 2.4;
  // A see-through chorion so the gland in it can be seen.
  const ch = new THREE.Mesh(new RoundedBoxGeometry(W, DEPTH, D, 2, 0.04), kit.mat('e_chorion', C.chorion, { rough: 0.8, opacity: 0.32, coat: 0 }));
  ch.position.set(0, -DEPTH / 2 - 0.02, 0);
  R.put('all', 'e_chorion', ch);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  // The surface epithelium, with a gap where a gland opens.
  const surface = (v, g, gaps = [], o = {}) => {
    const w = o.w || W, dd = o.d || D, cols = o.cols || 24, rows = o.rows || 8;
    const list = grid(cols, rows, w, dd, (x, z, i, j, last) => {
      if (gaps.some((gx) => Math.abs(x - gx) < (o.gap || 0.16) && Math.abs(z - (o.gapZ || 0)) < (o.gap || 0.16) + 0.04)) return null;
      return { p: [x, 0.17, z], s: [w / cols - 0.012, 0.32, dd / rows - 0.012], n: { p: [x, 0.11, last ? dd / 2 + 0.004 : z], s: [0.035, 0.06, last ? 0.015 : 0.035] } };
    });
    cells(kit, R, v, 'e_revet', g, list, { color: o.color, mat: {} });
  };
  /** A glandular tube: a wall of cells round a lumen, along points. */
  const gtube = (v, part, g, pts, r = 0.11, color = C.cytoDeep) => {
    const t = tube(kit, part, pts, r, color, { rough: 0.55, coat: 0.2, parent: g, seg: 80, radial: 14 });
    R.track(v, part, t.mesh);
    return t;
  };
  const sac = (v, part, g, p, r, color) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), kit.mat(part, color, { rough: 0.55, coat: 0.2 }));
    m.position.set(...p); R.put(v, part, m, g); return m;
  };

  // ---- one goblet cell in a simple columnar epithelium
  const goblet = {};
  {
    const g = G('cal');
    g.scale.setScalar(2.5);
    surface('cal', g, [0], { w: W / 2.5, d: D / 2.5, cols: 10, rows: 4, gap: 0.04, gapZ: 0.24 });
    const cup = new THREE.LatheGeometry([[0.001, 0], [0.02, 0.03], [0.03, 0.14], [0.07, 0.24], [0.08, 0.32], [0.06, 0.37], [0.001, 0.38]].map(([r, y]) => new THREE.Vector2(r, y)), 22);
    goblet.cell = new THREE.Mesh(cup, kit.mat('e_caliciforme', C.mucus, { rough: 0.3, coat: 0.6 }));
    goblet.cell.position.set(0, -0.02, 0.24);
    R.put('cal', 'e_caliciforme', goblet.cell, g);
    goblet.drop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), kit.mat('e_caliciforme', '#CFE4F6', { rough: 0.2, opacity: 0.85 }));
    goblet.drop.material.userData.fx = true;
    goblet.drop.visible = false;
    kit.add(null, goblet.drop, g);
  }
  // ---- a sheet in which every cell secretes mucus
  {
    const g = G('feuillet');
    g.scale.setScalar(2.5);
    surface('feuillet', g, [], { color: '#D9E6F2', w: W / 2.5, d: D / 2.5, cols: 10, rows: 4 });
    const list = grid(10, 4, W / 2.5, D / 2.5, (x, z) => ({ p: [x, 0.3, z], s: [W / 2.5 / 10 - 0.02, 0.1, D / 2.5 / 4 - 0.02] }));
    cells(kit, R, 'feuillet', 'e_feuillet', g, list, { color: C.mucus, mat: { coat: 0.6, rough: 0.3 } });
  }
  // ---- tubuleuse droite: the crypt of Lieberkühn, Paneth cells at its foot
  {
    const g = G('tub');
    surface('tub', g, [-0.9, 0, 0.9]);
    [-0.9, 0, 0.9].forEach((x) => {
      gtube('tub', 'e_lieberkuhn', g, [[x, 0.3, 0], [x, -0.5, 0], [x, -1.2, 0]], 0.13);
      const pm = kit.mat('e_paneth', '#E57373', { rough: 0.4 });
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pm); s.position.set(x + 0.12 * Math.cos(a), -1.22, 0.12 * Math.sin(a)); R.put('tub', 'e_paneth', s, g); }
    });
  }
  // ---- tubuleuse ramifiée: one tube, then two or three
  {
    const g = G('ram');
    surface('ram', g, [-0.7, 0.7]);
    [-0.7, 0.7].forEach((x) => {
      gtube('ram', 'e_ramifiee', g, [[x, 0.3, 0], [x, -0.6, 0]], 0.12);
      [[-0.35, -0.2], [0, 0.2], [0.35, -0.1]].forEach(([dx, dz]) => gtube('ram', 'e_ramifiee', g, [[x, -0.55, 0], [x + dx * 0.6, -1.1, dz], [x + dx, -1.7, dz * 1.3]], 0.1));
    });
  }
  // ---- pelotonnée: a straight duct, then the coiled glomerulus
  {
    const g = G('pel');
    surface('pel', g, [0]);
    gtube('pel', 'e_canal', g, [[0, 0.3, 0], [0.05, -0.5, 0], [0, -1.1, 0]], 0.07, '#F2C1CE');
    const coil = [];
    for (let i = 0; i <= 60; i++) { const a = i * 0.55; coil.push([0.35 * Math.cos(a) + 0.08 * Math.sin(i), -1.15 - i * 0.012, 0.3 * Math.sin(a)]); }
    gtube('pel', 'e_glomerule', g, coil, 0.1);
  }
  // ---- tubulo-acineuse: Brunner, its ends dilated and tangled
  {
    const g = G('tubac');
    surface('tubac', g, [0]);
    gtube('tubac', 'e_brunner', g, [[0, 0.3, 0], [0, -0.7, 0]], 0.12);
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      const end = [0.75 * Math.cos(a), -1.35 - 0.2 * rnd(b), 0.5 * Math.sin(a)];
      gtube('tubac', 'e_brunner', g, [[0, -0.65, 0], [end[0] * 0.5, -1.0, end[2] * 0.5], end], 0.1);
      sac('tubac', 'e_brunner', g, end, 0.2, '#ECA9BB');
      sac('tubac', 'e_brunner', g, [end[0] + 0.15, end[1] - 0.18, end[2]], 0.13, '#B56FA6');
    }
  }
  // ---- acineuse: a duct branching like a tree, acini at every tip
  const acini = [];
  {
    const g = G('ac');
    surface('ac', g, [0]);
    gtube('ac', 'e_canal', g, [[0, 0.3, 0], [0, -0.55, 0]], 0.08, '#F2C1CE');
    const branch = (from, dir, len, depth) => {
      const to = [from[0] + dir[0] * len, from[1] + dir[1] * len, from[2] + dir[2] * len];
      gtube('ac', 'e_canal', g, [from, to], 0.06 - depth * 0.012, '#F2C1CE');
      if (depth >= 2) {
        for (let k = 0; k < 3; k++) {
          const p = [to[0] + 0.12 * Math.cos(k * 2.1), to[1] - 0.1, to[2] + 0.12 * Math.sin(k * 2.1)];
          acini.push(sac('ac', 'e_acini', g, p, 0.13, '#A45AA0'));
        }
        return;
      }
      [[-0.8, -0.9, 0.3], [0.8, -0.9, -0.3]].forEach((d2) => branch(to, [dir[0] * 0.3 + d2[0] * 0.7, -0.8, dir[2] * 0.3 + d2[2]], len * 0.7, depth + 1));
    };
    branch([0, -0.55, 0], [0, -1, 0], 0.45, 0);
  }

  let variant = 'cal', show = null, life = 0;
  const showVariant = (v) => { variant = groups[v] ? v : 'cal'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('cal');
  const mucus = swarm(kit, null, 24, new THREE.SphereGeometry(0.02, 8, 6), '#90CAF9', { fx: true, glow: 0.6 });
  const md = dummyOf(THREE);
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [2.6, 1.2, 5.2], target: [0, -0.6, 0] },
    limits: { minDistance: 0.6, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; life = 0; },
    tick(dt, t) {
      life += dt;
      // The goblet cell: full, emptied in one block, then made again.
      const c = goblet.cell;
      if (show === 'expulse') {
        const k = Math.min(1, life / 1.6);
        c.scale.set(1 - 0.55 * k, 1 - 0.35 * k, 1 - 0.55 * k);
        goblet.drop.visible = true;
        goblet.drop.position.set(0, 0.36 + 0.8 * ease(k), 0.24);
        goblet.drop.scale.setScalar(1 + 0.6 * k);
      } else if (show === 'renouvelle') {
        const k = Math.min(1, life / 2.4);
        c.scale.set(0.2 + 0.8 * ease(k), 0.4 + 0.6 * ease(k), 0.2 + 0.8 * ease(k));
        goblet.drop.visible = false;
      } else { c.scale.setScalar(1); goblet.drop.visible = false; }
      // Mucus leaving the sheet, slowly, when the feuillet is shown.
      for (let i = 0; i < 24; i++) {
        const on = variant === 'feuillet';
        const u = (t * 0.25 + i / 24) % 1;
        md.position.set(-1.6 + (i / 24) * 3.2, 0.9 + u * 0.7, -0.5 + rnd(i) * 1.0);
        md.scale.setScalar(on ? Math.sin(Math.PI * u) : 0);
        md.updateMatrix(); mucus.setMatrixAt(i, md.matrix);
      }
      mucus.instanceMatrix.needsUpdate = true;
    },
    legend(id, s) { return s === 'expulse' ? [['#CFE4F6', 'Mucus, éliminé en bloc']] : null; },
  };
}

// ============================================ L'ACINUS (×1000)

export function acinus(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const d = dummyOf(THREE);
  /** Pyramidal cells around a lumen, the front half left open. */
  const ring = (v, part, g, { r0, r1, color, n = 26, phiMax = Math.PI, filter = () => true, nucleus = 'round', grains = false }) => {
    const list = [];
    for (let i = 0; i < n; i++) {
      // Spread over a sphere (Fibonacci), keeping the back half.
      const y = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - y * y), a = i * 2.39996;
      const dir = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
      if (dir.z > 0.25 || !filter(dir)) continue;
      list.push(dir);
    }
    const len = r1 - r0;
    const geo = new THREE.CylinderGeometry(0.1 * (r0 / 0.25) + 0.02, 0.27, len, 6);
    const im = new THREE.InstancedMesh(geo, kit.mat(part, color, { rough: 0.55, coat: 0.25 }), list.length);
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((dir, i) => {
      d.position.copy(dir).multiplyScalar(r0 + len / 2);
      d.quaternion.setFromUnitVectors(up, dir.clone().negate());
      d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    });
    R.put(v, part, im, g);
    // Nuclei at the base: round in serous cells, flattened in mucous ones.
    const nm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), kit.mat(part, C.nucleus, { rough: 0.5 }), list.length);
    list.forEach((dir, i) => {
      d.position.copy(dir).multiplyScalar(r1 - (nucleus === 'flat' ? 0.06 : 0.16));
      d.quaternion.setFromUnitVectors(up, dir);
      if (nucleus === 'flat') d.scale.set(0.1, 0.03, 0.1); else d.scale.setScalar(0.075);
      d.updateMatrix(); nm.setMatrixAt(i, d.matrix);
    });
    R.put(v, part, nm, g);
    if (grains) {
      const gr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), kit.mat('c_grains', C.zymogen, { rough: 0.35, coat: 0.6 }), list.length * 5);
      let k = 0;
      list.forEach((dir) => { for (let j = 0; j < 5; j++) { const p = dir.clone().multiplyScalar(r0 + 0.06 + 0.05 * j); p.x += 0.05 * Math.sin(j * 2 + k); p.y += 0.05 * Math.cos(j * 3 + k); d.position.copy(p); d.scale.setScalar(1); d.updateMatrix(); gr.setMatrixAt(k++, d.matrix); } });
      R.put(v, 'c_grains', gr, g);
    }
    return list;
  };
  const lumen = (v, g, r) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), kit.mat('c_lumiere', '#E3F2FD', { rough: 0.2, opacity: 0.55 }));
    R.put(v, 'c_lumiere', m, g);
    const duct = tube(kit, 'c_canal', [[0, r * 0.6, 0], [0.1, 1.0, -0.1], [0.3, 1.8, -0.2]], 0.12, '#F2C1CE', { rough: 0.5, parent: g });
    R.track(v, 'c_canal', duct.mesh);
    return duct.curve;
  };
  const ducts = {};
  { const g = new THREE.Group(); kit.add(null, g); groups.sereux = g;
    ring('sereux', 'c_sereuse', g, { r0: 0.18, r1: 0.95, color: '#C17BB4', grains: true });
    ducts.sereux = lumen('sereux', g, 0.14); }
  { const g = new THREE.Group(); kit.add(null, g); groups.muqueux = g;
    ring('muqueux', 'c_muqueuse', g, { r0: 0.48, r1: 1.0, color: '#DDE7F0', nucleus: 'flat' });
    ducts.muqueux = lumen('muqueux', g, 0.42); }
  { const g = new THREE.Group(); kit.add(null, g); groups.mixte = g;
    ring('mixte', 'c_muqueuse', g, { r0: 0.42, r1: 0.95, color: '#DDE7F0', nucleus: 'flat' });
    ducts.mixte = lumen('mixte', g, 0.38);
    // The serous crescent capping the mucous cells from outside.
    ring('mixte', 'c_gianuzzi', g, { r0: 0.97, r1: 1.3, color: '#C17BB4', n: 60, filter: (dir) => dir.x < -0.2 && dir.y < 0.4, grains: false }); }

  let variant = 'sereux';
  const showVariant = (v) => { variant = groups[v] ? v : 'sereux'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('sereux');
  const out = flow(kit, 26, 0.03, C.zymogen, { curves: [ducts.sereux], speed: 0.25, on: true, glow: 0.7 });
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [0.6, 0.9, 3.8], target: [0, 0.2, 0] },
    limits: { minDistance: 0.5, maxDistance: 8 },
    anchors,
    variant: () => variant,
    param(name, v) {
      if (name !== 'variant') return;
      showVariant(v);
      out.curves = [ducts[variant]];
      out.im.material.color.set(variant === 'sereux' ? C.zymogen : C.mucus);
      out.im.material.emissive.set(variant === 'sereux' ? C.zymogen : C.mucus);
    },
    mech() {},
    tick(dt) { out.tick(dt); },
    legend() { return [[variant === 'sereux' ? C.zymogen : C.mucus, variant === 'sereux' ? 'Enzymes' : 'Mucus']]; },
  };
}

// ============================================ LES MODES DE SÉCRÉTION (×1000)

export function secretion(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  bed(kit, R, { w: 4.2, dp: 1.0, depth: 0.5, cap: false, part: null, basale: null });
  const H = 1.9, xs = { s_merocrine: -1.4, s_holocrine: 0, s_apocrine: 1.4 };
  const body = {}, nuc = {};
  const cellGeo = new RoundedBoxGeometry(1.15, H, 0.9, 3, 0.12);
  cellGeo.translate(0, H / 2, 0);
  for (const [part, x] of Object.entries(xs)) {
    const m = new THREE.Mesh(cellGeo, kit.mat(part, part === 's_holocrine' ? '#F7D9A8' : C.cyto, { rough: 0.6, opacity: 0.88 }));
    m.position.set(x, 0, 0); R.put('all', part, m); body[part] = m;
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), kit.mat(part, C.nucleus, { rough: 0.5 }));
    n.position.set(x, 0.42, 0); R.put('all', part, n); nuc[part] = n;
  }
  word(kit, 'Mérocrine', [-1.4, -0.32, 0.6], 0.1, '#6D4C41');
  word(kit, 'Holocrine', [0, -0.32, 0.6], 0.1, '#6D4C41');
  word(kit, 'Apocrine', [1.4, -0.32, 0.6], 0.1, '#6D4C41');
  // Mérocrine: grains rising to the apex and leaving one by one.
  const grains = swarm(kit, null, 14, new THREE.SphereGeometry(0.07, 12, 8), C.zymogen, { fx: true, glow: 0.4 });
  // Holocrine: the cell full of lipid droplets; then fragments; a new cell from the base.
  const drops = swarm(kit, null, 26, new THREE.SphereGeometry(0.09, 12, 8), '#FFE082', { fx: true, glow: 0.3 });
  const germ = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.3, 0.8, 2, 0.08), kit.mat('s_holocrine', C.cytoDeep, { rough: 0.6 }));
  germ.position.set(0, 0.16, 0); kit.add('s_holocrine', germ);
  // Apocrine: a big droplet at the apex, pinched off with a little cytoplasm.
  const goutte = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16), kit.mat('s_apocrine', '#FFE6A8', { rough: 0.3, coat: 0.6 }));
  goutte.material.userData.fx = true;
  kit.add(null, goutte);
  const d = dummyOf(THREE);
  let show = null, life = 0, cycle = 0;
  const anchors = R.anchors(() => 'all');
  return {
    view: { pos: [0.4, 1.9, 5.6], target: [0, 1.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 10 },
    anchors,
    mech(id, s) { show = id ? s : null; life = 0; },
    tick(dt, t) {
      life += dt; cycle = (cycle + dt / 6) % 1;
      // Which cell plays: the one the step is about, or all three in turn when idle.
      const play = (k) => !show || show === 'intro' || show === k || (k === 'holo' && show === 'regen');
      // ---- mérocrine
      for (let i = 0; i < 14; i++) {
        const u = (t * (play('mero') ? 0.3 : 0.08) + i / 14) % 1;
        const out = u > 0.75;
        d.position.set(-1.4 + 0.35 * Math.sin(i * 2.3), 0.7 + u * 1.25 + (out ? (u - 0.75) * 2.5 : 0), 0.25 * Math.cos(i * 1.7));
        d.scale.setScalar(out ? 1 - (u - 0.75) * 4 : 1);
        d.updateMatrix(); grains.setMatrixAt(i, d.matrix);
      }
      grains.instanceMatrix.needsUpdate = true;
      // ---- holocrine: fill, burst, regenerate
      const hk = show === 'holo' ? Math.min(1, life / 2.2) : show === 'regen' ? 1 : (play('holo') ? (cycle < 0.6 ? 0 : (cycle - 0.6) / 0.25) : 0);
      const regen = show === 'regen' ? Math.min(1, life / 2.5) : (!show && cycle > 0.85 ? (cycle - 0.85) / 0.15 : 0);
      const burst = Math.min(1, Math.max(0, hk)) * (1 - regen);
      body.s_holocrine.scale.set(1 + 0.08 * burst, Math.max(0.05, 1 - burst) + regen * 0.0, 1 + 0.08 * burst);
      body.s_holocrine.visible = burst < 0.98 || regen > 0;
      if (regen > 0) body.s_holocrine.scale.set(1, Math.max(0.15, regen), 1);
      nuc.s_holocrine.scale.setScalar(Math.max(0.3, 1 - burst * 0.7));
      nuc.s_holocrine.position.y = 0.42 * (regen > 0 ? regen : 1);
      for (let i = 0; i < 26; i++) {
        const base = new THREE.Vector3(0.38 * Math.sin(i * 1.9), 0.55 + (i % 9) * 0.15, 0.25 * Math.cos(i * 2.7));
        const fly = burst > 0.6 ? (burst - 0.6) / 0.4 : 0;
        d.position.copy(base).add(new THREE.Vector3(Math.sin(i) * fly * 0.9, fly * 1.4, Math.cos(i * 3) * fly * 0.6));
        d.scale.setScalar((regen > 0 ? 0 : 1) * (1 - fly * 0.7));
        d.updateMatrix(); drops.setMatrixAt(i, d.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
      // ---- apocrine: the droplet grows, pinches off, the apex sinks
      const ak = show === 'apo' ? (life % 4) / 4 : (play('apo') ? (t * 0.15) % 1 : 0);
      const grow = Math.min(1, ak / 0.5), leave = Math.max(0, (ak - 0.55) / 0.45);
      goutte.position.set(1.4, H - 0.05 + grow * 0.25 + leave * 1.0, 0);
      goutte.scale.setScalar(0.4 + 0.6 * grow);
      body.s_apocrine.scale.y = 1 - 0.1 * Math.min(1, leave * 3) * (1 - leave * 0.5);
    },
    legend(id, s) {
      if (s === 'mero') return [[C.zymogen, 'Grains de sécrétion, exocytose']];
      if (s === 'holo' || s === 'regen') return [['#FFE082', 'Contenu cellulaire libéré']];
      if (s === 'apo') return [['#FFE6A8', 'Goutte libérée en bloc']];
      return null;
    },
  };
}

// ============================================ LES GLANDES ENDOCRINES (×400)

export function endocrine(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const groups = {};
  const G = (v) => { const g = new THREE.Group(); kit.add(null, g); groups[v] = g; return g; };
  const capMat = kit.mat('n_capillaire', C.blood, { rough: 0.35, coat: 0.6 });
  const caps = {};
  const cap = (v, g, pts, r = 0.06) => { const t = tube(kit, 'n_capillaire', pts, r, null, { material: capMat, parent: g, seg: 60, radial: 10 }); R.track(v, 'n_capillaire', t.mesh); (caps[v] ??= []).push(t.curve); return t.curve; };
  const d = dummyOf(THREE);
  const src = {};

  // ---- a cell of the diffuse endocrine system, among the intestine's cells
  {
    const v = 'isolee', g = G(v);
    const W = 3.2, D = 1.2;
    bed(kit, R, { w: W, dp: D, depth: 0.8, cap: false, part: null, basale: null, parent: g });
    const b = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), kit.mat(null, C.basale, { rough: 0.4 }));
    b.position.y = -0.015; kit.add(null, b, g);
    cells(kit, R, v, 'n_revet', g, grid(14, 4, W, D, (x, z, i, j, last) => (i === 7 && j >= 2 ? null : { p: [x, 0.5, z], s: [W / 14 - 0.02, 1.0, D / 4 - 0.02], n: { p: [x, 0.32, last ? D / 2 + 0.004 : z], s: [0.06, 0.12, last ? 0.02 : 0.06] } })));
    const ec = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), kit.mat('n_isolee', C.endo, { rough: 0.5 }));
    ec.scale.set(0.85, 1.5, 0.85); ec.position.set(0.11, 0.32, 0.3); R.put(v, 'n_isolee', ec, g);
    const gr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), kit.mat('n_isolee', '#4E342E', { rough: 0.4 }), 24);
    for (let i = 0; i < 24; i++) { d.position.set(0.11 + 0.11 * Math.sin(i * 2.2), 0.08 + 0.06 * rnd(i), 0.3 + 0.11 * Math.cos(i * 1.7)); d.scale.setScalar(1); d.updateMatrix(); gr.setMatrixAt(i, d.matrix); }
    R.put(v, 'n_isolee', gr, g);
    const c = cap(v, g, [[-W / 2, -0.3, 0.35], [0, -0.25, 0.3], [W / 2, -0.32, 0.35]]);
    src[v] = [{ curve: new THREE.LineCurve3(new THREE.Vector3(0.0, 0.05, 0.3), new THREE.Vector3(0.22, 0.05, 0.3)), a: 0, b: 1, out: 1, reach: 0.32, dir: () => new THREE.Vector3(0, -1, 0.2) }];
    void c;
  }
  // ---- an islet among the exocrine acini
  {
    const v = 'amas', g = G(v);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996, r = 1.15 + 0.35 * rnd(i), y = -0.6 + 1.2 * rnd(i + 7);
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), kit.mat('n_acini', '#A45AA0', { rough: 0.55 }));
      s.position.set(r * Math.cos(a), y, r * Math.sin(a) * 0.7 - 0.2); R.put(v, 'n_acini', s, g);
    }
    const isl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 12, 8), kit.mat('n_ilot', '#F1E4F7', { rough: 0.5 }), 110);
    for (let i = 0; i < 110; i++) { const y = 1 - (i + 0.5) / 55, rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, R0 = 0.75 * Math.cbrt(rnd(i + 3)); d.position.set(Math.cos(a) * rr * R0, y * R0 * 0.8, Math.sin(a) * rr * R0); d.scale.setScalar(1); d.updateMatrix(); isl.setMatrixAt(i, d.matrix); }
    R.put(v, 'n_ilot', isl, g);
    for (let k = 0; k < 3; k++) cap(v, g, Array.from({ length: 8 }, (_, i) => [-1.2 + i * 0.35, 0.4 * Math.sin(i * 1.3 + k * 2), 0.4 * Math.cos(i + k * 1.7) + 0.2]), 0.04);
    src[v] = caps[v].map((curve) => ({ curve, a: 0.3, b: 0.7, out: -1, reach: 0.3 }));
  }
  // ---- thyroid follicles: cubic cells round colloid, capillaries between
  {
    const v = 'vesic', g = G(v);
    const centres = [[-0.9, 0.1, -0.2, 0.62], [0.55, 0.35, -0.4, 0.55], [0.15, -0.75, 0.0, 0.5], [1.25, -0.6, 0.1, 0.42]];
    centres.forEach(([x, y, z, r], f) => {
      const n = Math.round(90 * r * r * 4);
      const im = new THREE.InstancedMesh(new RoundedBoxGeometry(0.16, 0.16, 0.12, 1, 0.03), kit.mat('n_follicule', C.cyto, { rough: 0.6 }), n);
      const up = new THREE.Vector3(0, 0, 1);
      let k = 0;
      for (let i = 0; i < n; i++) {
        const yy = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996;
        const dir = new THREE.Vector3(Math.cos(a) * rr, yy, Math.sin(a) * rr);
        if (dir.z > 0.3) continue;
        d.position.set(x + dir.x * r, y + dir.y * r, z + dir.z * r);
        d.quaternion.setFromUnitVectors(up, dir); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(k++, d.matrix);
      }
      im.count = k;
      R.put(v, 'n_follicule', im, g);
      const col = new THREE.Mesh(new THREE.SphereGeometry(r - 0.09, 24, 16), kit.mat('n_colloide', C.colloid, { rough: 0.25, coat: 0.7 }));
      col.position.set(x, y, z); R.put(v, 'n_colloide', col, g);
      void f;
    });
    cap(v, g, [[-1.8, -0.5, 0.2], [-0.3, -0.25, 0.35], [0.95, 0.0, 0.25], [1.9, -0.2, 0.1]]);
    cap(v, g, [[-1.6, 0.9, 0.1], [-0.2, 0.75, 0.2], [1.2, 0.5, 0.1]]);
    src[v] = caps[v].map((curve) => ({ curve, a: 0.2, b: 0.8, out: -1, reach: 0.25 }));
  }
  // ---- reticulated: cords of cells with capillaries between them
  {
    const v = 'reticulee', g = G(v);
    for (let c = 0; c < 4; c++) {
      const z = -0.45 + c * 0.3, xOff = c * 0.05;
      const list = [];
      for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) list.push({ p: [-1.6 + j * 0.24 + xOff, -0.75 + i * 0.3 + 0.03 * Math.sin(j + c), z], s: [0.22, 0.27, 0.2], n: c === 3 ? { p: [-1.6 + j * 0.24 + xOff, -0.75 + i * 0.3, z + 0.105], s: [0.06, 0.06, 0.02] } : null });
      cells(kit, R, v, 'n_cordons', g, list);
      if (c < 3) for (let i = 0; i < 3; i++) cap(v, g, [[-1.9, -0.6 + i * 0.6, z + 0.15], [0, -0.55 + i * 0.6, z + 0.15], [1.9, -0.6 + i * 0.6, z + 0.15]], 0.035);
    }
    src[v] = caps[v].map((curve) => ({ curve, a: 0.1, b: 0.9, out: -1, reach: 0.16 }));
  }
  let variant = 'isolee', show = null;
  const blood = flow(kit, 50, 0.018, '#FF8A80', { curves: caps.isolee, speed: 0.35, on: true, glow: 0.5 });
  const horm = exchange(kit, 40, 0.025, '#FFCA28', { glow: 0.9 });
  const showVariant = (v) => {
    variant = groups[v] ? v : 'isolee';
    Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; });
    blood.curves = caps[variant] || [];
    horm.sources = show === 'liberation' ? src[variant] || [] : [];
  };
  showVariant('isolee');
  const anchors = R.anchors(() => variant);
  return {
    view: { pos: [1.8, 1.3, 4.6], target: [0, 0.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 10 },
    anchors,
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, s) { show = id ? s : null; horm.sources = show === 'liberation' ? src[variant] || [] : []; },
    tick(dt) { blood.tick(dt); horm.tick(dt); },
    legend(id, s) { return s === 'liberation' ? [['#FFCA28', 'Hormones, vers le sang'], ['#FF8A80', 'Sang']] : null; },
  };
}

// ============================================ LE FOIE (×100)

export function foie(kit) {
  const { THREE } = kit;
  const R = registry(kit);
  const RAD = 1.6, H = 0.7, N = 6;
  const corner = (k) => new THREE.Vector3(RAD * Math.cos((k / N) * Math.PI * 2 + Math.PI / 6), 0, RAD * Math.sin((k / N) * Math.PI * 2 + Math.PI / 6));
  // The lobule's outline: a hexagonal prism, faint.
  const prism = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, H, 6, 1, true), kit.mat('f_lobule', '#F3D2C1', { opacity: 0.25, side: THREE.DoubleSide, rough: 0.8 }));
  prism.rotation.y = Math.PI / 6 * 0; R.put('all', 'f_lobule', prism);
  // The centrolobular vein.
  const vcl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, H + 0.25, 20, 1, true), kit.mat('f_vcl', C.vein, { side: THREE.DoubleSide, rough: 0.4, coat: 0.5 }));
  R.put('all', 'f_vcl', vcl);
  // Plates of hepatocytes, radial; capillaries between them; canaliculi inside.
  const d = dummyOf(THREE);
  const PL = 18;
  const hep = new THREE.InstancedMesh(new RoundedBoxGeometry(0.16, 0.16, 0.12, 1, 0.03), kit.mat('f_travees', C.cyto, { rough: 0.6 }), PL * 8 * 3);
  const hn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), kit.mat('f_travees', C.nucleus, { rough: 0.5 }), PL * 8 * 3);
  let k = 0;
  const sinus = [], canal = [];
  for (let p = 0; p < PL; p++) {
    const a = (p / PL) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    // How far the plate runs before the hexagon's edge.
    const edge = Math.round(a / (Math.PI / 3)) * (Math.PI / 3);
    const reach = (RAD * Math.cos(Math.PI / 6)) / Math.cos(a - edge) - 0.14;
    for (let i = 0; i < 8; i++) for (let lay = 0; lay < 3; lay++) {
      const r = 0.25 + (i + 0.5) * (reach - 0.25) / 8;
      d.position.copy(dir).multiplyScalar(r); d.position.y = -0.2 + lay * 0.18;
      d.rotation.set(0, -a, 0); d.scale.setScalar(1); d.updateMatrix();
      hep.setMatrixAt(k, d.matrix); hn.setMatrixAt(k, d.matrix); k++;
    }
    const a2 = a + Math.PI / PL;
    const dir2 = new THREE.Vector3(Math.cos(a2), 0, Math.sin(a2));
    // A capillary between this plate and the next: from the edge to the vein.
    sinus.push(new THREE.CatmullRomCurve3([dir2.clone().multiplyScalar(reach), dir2.clone().multiplyScalar(reach * 0.5).add(new THREE.Vector3(0, 0.03, 0)), dir2.clone().multiplyScalar(0.18)]));
    canal.push(new THREE.CatmullRomCurve3([dir.clone().multiplyScalar(0.3).setY(0.27), dir.clone().multiplyScalar(reach).setY(0.27)]));
  }
  R.put('all', 'f_travees', hep); R.put('all', 'f_travees', hn);
  sinus.forEach((c) => { const t = tube(kit, 'f_sinus', c.points.map((p) => p.toArray()), 0.03, '#C2185B', { rough: 0.4, opacity: 0.8, seg: 30, radial: 6 }); R.track('all', 'f_sinus', t.mesh); });
  canal.forEach((c) => { const t = tube(kit, 'f_canalicule', c.points.map((p) => p.toArray()), 0.012, C.bile, { rough: 0.4, seg: 20, radial: 5 }); R.track('all', 'f_canalicule', t.mesh); });
  // Portal spaces at the corners: a venule and a bile duct each.
  for (let c = 0; c < N; c++) {
    const at = corner(c);
    const ve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, H + 0.2, 16), kit.mat('f_veinule', '#7E57C2', { rough: 0.4, coat: 0.5 }));
    ve.position.copy(at).add(new THREE.Vector3(0.08, 0, 0)); R.put('all', 'f_veinule', ve);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, H + 0.2, 12), kit.mat('f_biliaire', C.bile, { rough: 0.4, coat: 0.5 }));
    bd.position.copy(at).add(new THREE.Vector3(-0.1, 0, 0.08)); R.put('all', 'f_biliaire', bd);
  }
  const sang = flow(kit, 70, 0.025, '#FF8A80', { curves: sinus, speed: 0.3, on: false, glow: 0.6 });
  const bile = flow(kit, 50, 0.02, '#9CCC65', { curves: canal, speed: 0.25, on: false, glow: 0.8 });
  const anchors = R.anchors(() => 'all', false);
  return {
    view: { pos: [0.9, 3.4, 3.2], target: [0, 0, 0] },
    limits: { minDistance: 0.6, maxDistance: 10 },
    anchors,
    mech(id, s) { sang.on = s === 'sang' || s === 'les2'; bile.on = s === 'bile' || s === 'les2'; },
    tick(dt) { sang.tick(dt); bile.tick(dt); },
    legend(id, s) {
      const out = [];
      if (s === 'sang' || s === 'les2') out.push(['#FF8A80', 'Sang : centripète']);
      if (s === 'bile' || s === 'les2') out.push(['#9CCC65', 'Bile : centrifuge']);
      return out.length ? out : null;
    },
  };
}

export const SCENES = { revetement, apical, exocrine, acinus, secretion, endocrine, foie };
