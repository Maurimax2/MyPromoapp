// The scenes of L'appareil urinaire, built from code: no atlas has a kidney
// cut open with its pyramids, a nephron with its segments, a corpuscle with
// its juxtaglomerular apparatus or the three layers of the filtration
// barrier as separate pieces, so they are drawn here to the course's own
// description (lib/histo/systems/urinaire.js), schematic and said to be so.
//
// Each builder takes the lab's kit (lib/histo/lab3d.js) and returns its
// view, its animation (tick), and what each mechanism step shows (mech).

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { ease, approach, tube, stretch, swarm, dummyOf, word, flow, exchange } from './common.js';

// The colours, kept together so the five scenes agree with one another.
const C = {
  cortex: '#B4544B', cortexLight: '#C66A5F', capsule: '#E8D3CB', pyrA: '#8E2F31', pyrB: '#A4413E',
  ferrein: '#9A3A38', sinus: '#EAD9A4', calice: '#F1E4D6', artery: '#D32F2F', vein: '#3F6FD8',
  tcp: '#E07A5F', desc: '#F2CC8F', asc: '#81B29A', tcd: '#5B8DEF', macula: '#203F9A', coll: '#9B7ED9',
  water: '#4FC3F7', na: '#FFB74D', glucose: '#FFFFFF', h: '#F06292', renin: '#66BB6A', epo: '#BA68C8',
};

// =========================================================== LE REIN (×1)

export function rein(kit) {
  const { THREE } = kit;
  const H = new THREE.Vector2(0.2, 0); // where the pyramids point: the sinus

  // The kidney's outline: an ellipse with the hilum pressed in on the +x side.
  const outline = (th) => new THREE.Vector2(0.72 * Math.cos(th) - 0.3 * Math.exp(-((th / 0.42) ** 2)), 1.0 * Math.sin(th));
  const ring = Array.from({ length: 220 }, (_, i) => outline(-Math.PI + (2 * Math.PI * i) / 220));
  // How far the outline is from H, in a direction (degrees, 0 = towards the hilum).
  const reach = (deg) => {
    const a = (deg * Math.PI) / 180;
    let best = 0, bestErr = 9;
    for (const p of ring) {
      const v = p.clone().sub(H);
      let e = Math.abs(Math.atan2(v.y, v.x) - a);
      e = Math.min(e, 2 * Math.PI - e);
      if (e < bestErr) { bestErr = e; best = v.length(); }
    }
    return best;
  };
  const SX = 0.16, SY = 0.38, SC = new THREE.Vector2(0.22, 0);   // the sinus
  const sinusR = (deg) => { const a = (deg * Math.PI) / 180; return 1 / Math.sqrt((Math.cos(a) / SX) ** 2 + (Math.sin(a) / SY) ** 2); };
  const at = (deg, r) => { const a = (deg * Math.PI) / 180; return new THREE.Vector2(H.x + r * Math.cos(a), H.y + r * Math.sin(a)); };

  // ---- the kidney itself: cut face (cortex) and its side (capsule)
  const shape = new THREE.Shape(ring);
  const DEPTH = 0.34, BEV = 0.07;
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV, bevelSize: 0.06, bevelSegments: 5, curveSegments: 64, steps: 1 }),
    [kit.mat('cortex', C.cortex, { rough: 0.7 }), kit.mat(null, C.capsule, { rough: 0.45, coat: 0.5 })],
  );
  body.position.z = -(DEPTH + BEV);
  body.userData.groupParts = ['cortex', null];
  kit.add('cortex', body);
  // The capsule's material is scenery: lighting the cortex must not light it.
  // (kit.add registered the mesh; picking reads groupParts first.)

  const flat = (part, pts, color, z, o = {}) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts), 24);
    const m = new THREE.Mesh(g, o.material || kit.mat(part, color, { rough: 0.75, offset: -1 - z * 200, ...o }));
    m.position.z = z;
    kit.add(part, m);
    return m;
  };

  // ---- cortex corticis: a band under the capsule
  {
    const s = new THREE.Shape(ring);
    s.holes.push(new THREE.Path(ring.map((p) => p.clone().multiplyScalar(0.935)).reverse()));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), kit.mat('corticis', '#C97A6E', { rough: 0.7, offset: -1 }));
    m.position.z = 0.002;
    kit.add('corticis', m);
  }

  // ---- the pyramids of Malpighi, striped from apex to base
  const DIRS = [70, 106, 142, 180, 218, 254, 290];
  const HW = 13;
  const pyramids = DIRS.map((deg) => {
    const apex = at(deg, sinusR(deg) + 0.03);
    const base = Array.from({ length: 15 }, (_, k) => { const a = deg - HW + (2 * HW * k) / 14; return at(a, 0.7 * reach(a)); });
    return { deg, apex, base };
  });
  {
    const pos = [], col = [];
    const cA = new THREE.Color(C.pyrA), cB = new THREE.Color(C.pyrB);
    for (const P of pyramids) {
      for (let k = 0; k < P.base.length - 1; k++) {
        const c = k % 2 ? cA : cB;
        // The papilla: the apex rounded by three short points.
        for (const v of [P.apex, P.base[k], P.base[k + 1]]) { pos.push(v.x, v.y, 0.004); col.push(c.r, c.g, c.b); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    kit.add('pyramide', new THREE.Mesh(g, kit.mat('pyramide', '#ffffff', { vertexColors: true, rough: 0.7, offset: -2, side: THREE.DoubleSide })));
  }
  // The papillae, a pale tip on each apex.
  pyramids.forEach((P) => {
    const tip = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), kit.mat('papille', '#D98C84', { offset: -3, rough: 0.6 }));
    const a = (P.deg * Math.PI) / 180;
    tip.position.set(P.apex.x + 0.02 * Math.cos(a), P.apex.y + 0.02 * Math.sin(a), 0.006);
    kit.add('papille', tip);
  });

  // ---- the columns of Bertin, cortex reaching down between the pyramids
  for (let i = 0; i < pyramids.length - 1; i++) {
    const A = pyramids[i], B = pyramids[i + 1];
    const mid = (A.deg + B.deg) / 2;
    flat('bertin', [
      A.base[14], B.base[0],
      B.apex.clone().lerp(B.base[0], 0.22),
      at(mid, sinusR(mid) + 0.005),
      A.apex.clone().lerp(A.base[14], 0.22),
    ], C.cortexLight, 0.003);
  }

  // ---- the pyramids of Ferrein: rays from each base into the cortex
  pyramids.forEach((P) => {
    for (const off of [-7.5, 0, 7.5]) {
      const a = P.deg + off, ar = (a * Math.PI) / 180;
      const r0 = 0.7 * reach(a), r1 = 0.9 * reach(a);
      const n = new THREE.Vector2(-Math.sin(ar), Math.cos(ar));
      const b0 = at(a, r0), b1 = at(a, r1);
      flat('ferrein', [
        b0.clone().addScaledVector(n, 0.017), b1.clone().addScaledVector(n, 0.004),
        b1.clone().addScaledVector(n, -0.004), b0.clone().addScaledVector(n, -0.017),
      ], C.ferrein, 0.005);
    }
  });

  // ---- the glomeruli, red dots in the labyrinth (scenery: they belong to the cortex)
  {
    const pts = [];
    pyramids.forEach((P) => {
      for (const off of [-11, -3.8, 3.8, 11]) {
        const a = P.deg + off;
        for (let k = 0; k < 4; k++) pts.push(at(a + (k % 2 ? 1 : -1) * 0.8, (0.74 + k * 0.045) * reach(a)));
      }
    });
    const im = new THREE.InstancedMesh(new THREE.CircleGeometry(0.011, 10), new THREE.MeshBasicMaterial({ color: '#6E1218' }), pts.length);
    const d = dummyOf(THREE);
    pts.forEach((p, i) => { d.position.set(p.x, p.y, 0.007); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    kit.add(null, im);
  }

  // ---- the sinus, its fat, and the excretory tree
  {
    const pts = Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * Math.PI * 2; return new THREE.Vector2(SC.x + SX * Math.cos(a), SC.y + SY * Math.sin(a)); });
    flat(null, pts, C.sinus, 0.006, { material: new THREE.MeshStandardMaterial({ color: C.sinus, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }) });
  }
  const Z = 0.035;
  const G = { up: [0.27, 0.24, Z], mid: [0.25, 0.0, Z], lo: [0.27, -0.24, Z] };
  const groupOf = (deg) => (deg < 125 ? 'up' : deg < 200 ? 'mid' : 'lo');
  const calMat = kit.mat('calices', C.calice, { rough: 0.45, coat: 0.5 });
  pyramids.forEach((P) => {
    const a = (P.deg * Math.PI) / 180;
    const cup = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 20, Math.PI * 1.1), calMat);
    cup.position.set(P.apex.x - 0.005 * Math.cos(a), P.apex.y - 0.005 * Math.sin(a), Z);
    cup.rotation.z = a + Math.PI / 2 - Math.PI * 0.05 + Math.PI;
    kit.add('calices', cup);
    const from = [P.apex.x - 0.05 * Math.cos(a), P.apex.y - 0.05 * Math.sin(a), Z];
    const g = G[groupOf(P.deg)];
    tube(kit, 'calices', [from, [(from[0] + g[0]) / 2, (from[1] + g[1]) / 2, Z], g], 0.024, C.calice, { material: calMat });
  });
  const B = [0.36, -0.03, Z];
  for (const g of Object.values(G)) tube(kit, 'calices', [g, [(g[0] + B[0]) / 2, (g[1] + B[1]) / 2, Z], B], 0.04, C.calice, { material: calMat });
  {
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), kit.mat('bassinet', '#F3E7DA', { rough: 0.45, coat: 0.5 }));
    pelvis.scale.set(0.1, 0.13, 0.06);
    pelvis.position.set(...B);
    kit.add('bassinet', pelvis);
  }
  tube(kit, 'uretere', [B, [0.47, -0.16, Z], [0.58, -0.42, Z], [0.62, -0.8, Z], [0.6, -1.25, Z]], 0.034, '#EEDFD0', { rough: 0.45, coat: 0.5 });

  // ---- the arteries: renal → interlobar → arcuate → interlobular
  const VZ = 0.022;
  const arteryMat = kit.mat('arteres', C.artery, { rough: 0.4, coat: 0.6 });
  const veinMat = kit.mat('veines', C.vein, { rough: 0.4, coat: 0.6 });
  const V = { renale: [], interlobaires: [], arquees: [], interlobulaires: [], afferentes: [], veines: [] };
  const vessel = (kind, pts, r, mat = arteryMat, part = 'arteres') => {
    const t = tube(kit, part, pts.map(([x, y]) => [x, y, part === 'veines' ? VZ - 0.006 : VZ]), r, null, { material: mat, seg: 40, radial: 8 });
    V[kind].push(t);
    return t;
  };
  const hilum = [0.3, 0.07];
  vessel('renale', [[1.02, 0.2], [0.72, 0.15], [0.48, 0.1], hilum], 0.026);
  for (let i = 0; i < pyramids.length - 1; i++) {
    const A = pyramids[i], Bp = pyramids[i + 1];
    const mid = (A.deg + Bp.deg) / 2;
    const s = at(mid, sinusR(mid) - 0.03), e = at(mid, 0.69 * reach(mid));
    vessel('interlobaires', [hilum, [s.x, s.y], [(s.x + e.x) / 2, (s.y + e.y) / 2], [e.x, e.y]], 0.0085);
  }
  pyramids.forEach((P) => {
    const arc = Array.from({ length: 9 }, (_, k) => { const a = P.deg - HW - 4 + ((2 * HW + 8) * k) / 8; const p = at(a, 0.715 * reach(a)); return [p.x, p.y]; });
    vessel('arquees', arc, 0.0075);
    for (const off of [-3.8, 3.8, -11, 11]) {
      const a = P.deg + off;
      const p0 = at(a, 0.715 * reach(a)), p1 = at(a, 0.93 * reach(a));
      const t = vessel('interlobulaires', [[p0.x, p0.y], [(p0.x + p1.x) / 2, (p0.y + p1.y) / 2], [p1.x, p1.y]], 0.0045);
      // Afferent arterioles: short twigs off each interlobular to its glomeruli.
      for (let k = 0; k < 3; k++) {
        const q = t.curve.getPointAt(0.25 + 0.25 * k);
        const side = k % 2 ? 1 : -1, ar = (a * Math.PI) / 180;
        const n = [-Math.sin(ar) * side * 0.022, Math.cos(ar) * side * 0.022];
        vessel('afferentes', [[q.x, q.y], [q.x + n[0], q.y + n[1]]], 0.003);
      }
    }
  });
  // The veins run with the arteries, a hair to the side; shown when asked for.
  const veinGroup = new THREE.Group();
  kit.root.add(veinGroup);
  {
    const shift = (pts, d) => pts.map(([x, y]) => [x + d, y - d]);
    vessel('veines', shift([[1.02, 0.02], [0.72, 0.0], [0.48, 0.0], [0.3, 0.0]], 0), 0.032, veinMat, 'veines');
    for (let i = 0; i < pyramids.length - 1; i++) {
      const mid = (pyramids[i].deg + pyramids[i + 1].deg) / 2 + 3;
      const s = at(mid, sinusR(mid) - 0.03), e = at(mid, 0.69 * reach(mid));
      vessel('veines', [[0.3, 0.0], [s.x, s.y], [e.x, e.y]], 0.013, veinMat, 'veines');
    }
    pyramids.forEach((P) => {
      const arc = Array.from({ length: 9 }, (_, k) => { const a = P.deg - HW - 4 + ((2 * HW + 8) * k) / 8; const p = at(a, 0.735 * reach(a)); return [p.x, p.y]; });
      vessel('veines', arc, 0.011, veinMat, 'veines');
    });
  }
  const veins = V.veines.map((t) => t.mesh);
  veins.forEach((m) => { m.visible = false; });

  // ---- the lobe and lobule, outlined when the mechanism asks
  const veil = (pts) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts), 24), new THREE.MeshBasicMaterial({ color: '#FFF4C2', transparent: true, opacity: 0, depthWrite: false }));
    m.position.z = 0.03;
    m.renderOrder = 5;
    kit.root.add(m);
    return m;
  };
  const P3 = pyramids[3];
  const lobe = veil([
    ...Array.from({ length: 13 }, (_, k) => { const a = P3.deg - 18 + (36 * k) / 12; return at(a, 0.995 * reach(a)); }),
    ...Array.from({ length: 13 }, (_, k) => { const a = P3.deg + 18 - (36 * k) / 12; return at(a, sinusR(a) + 0.01); }),
  ]);
  const lobule = veil([
    ...Array.from({ length: 7 }, (_, k) => { const a = P3.deg - 3.8 + (7.6 * k) / 6; return at(a, 0.995 * reach(a)); }),
    ...Array.from({ length: 7 }, (_, k) => { const a = P3.deg + 3.8 - (7.6 * k) / 6; return at(a, 0.7 * reach(a)); }),
  ]);

  // ---- blood flowing, by step
  const blood = flow(kit, 140, 0.009, '#FF5252', { speed: 0.35, on: false, glow: 0.8 });
  const venous = flow(kit, 90, 0.009, '#82B1FF', { speed: 0.3, on: false, glow: 0.8 });
  let veil1 = 0, veil2 = 0, vt1 = 0, vt2 = 0;


  const curvesOf = (...kinds) => kinds.flatMap((k) => V[k].map((t) => t.curve));
  const SHOW = {
    renale: ['renale'], interlobaires: ['interlobaires'], arquees: ['arquees'],
    interlobulaires: ['interlobulaires'], afferentes: ['interlobulaires', 'afferentes'],
  };

  return {
    view: { pos: [0.08, -0.05, 5.0], target: [0.08, -0.08, 0] },
    limits: { minDistance: 1.1, maxDistance: 7, minAzimuth: -1.1, maxAzimuth: 1.1, minPolar: 0.6, maxPolar: Math.PI - 0.6 },
    anchors: {
      cortex: [-0.55, 0.62, 0.01], corticis: [-0.12, 0.985, 0.01], pyramide: at(180, 0.5).toArray().concat(0.01),
      papille: at(180, sinusR(180) + 0.03).toArray().concat(0.02), bertin: at(160, 0.43).toArray().concat(0.01),
      ferrein: at(218, 0.8 * reach(218)).toArray().concat(0.01), calices: [...G.up.slice(0, 2), 0.05],
      bassinet: [B[0] + 0.02, B[1], 0.06], uretere: [0.62, -0.95, 0.05], arteres: [0.78, 0.17, 0.04], veines: [0.78, -0.02, 0.04],
    },
    mech(id, show) {
      blood.on = false; venous.on = false; vt1 = 0; vt2 = 0;
      veins.forEach((m) => { m.visible = false; });
      if (id === 'vasc' && show) {
        if (SHOW[show]) { blood.curves = curvesOf(...SHOW[show]); blood.on = true; }
        if (show === 'veines') {
          veins.forEach((m) => { m.visible = true; });
          venous.curves = V.veines.map((t) => t.curve);
          venous.on = true;
        }
      }
      if (id === 'lobe') { vt1 = show === 'lobe' ? 0.42 : 0; vt2 = show === 'lobule' ? 0.55 : 0; }
    },
    tick(dt) {
      blood.tick(dt); venous.tick(dt);
      veil1 = approach(veil1, vt1, dt * 4); veil2 = approach(veil2, vt2, dt * 4);
      lobe.material.opacity = veil1; lobule.material.opacity = veil2;
    },
    legend(id, show) {
      if (id !== 'vasc') return null;
      return show === 'veines' ? [['#82B1FF', 'Sang veineux']] : [['#FF5252', 'Sang artériel']];
    },
  };
}

// ======================================================= LE NÉPHRON (×40)

export function nephron(kit) {
  const { THREE } = kit;

  // ---- the interstitium behind: cortex above y = 0.2, medulla below,
  // coloured by how concentrated it is (the counter-current's gradient).
  const W = 2.4, TOP = 1.45, BOT = -1.7, ROWS = 48;
  const panelG = new THREE.PlaneGeometry(W, TOP - BOT, 1, ROWS);
  panelG.translate(0.05, (TOP + BOT) / 2, 0);
  const colors = new Float32Array(panelG.attributes.position.count * 3);
  panelG.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const panel = new THREE.Mesh(panelG, kit.mat('interstitium', '#ffffff', { vertexColors: true, rough: 0.9, coat: 0 }));
  panel.position.z = -0.32;
  kit.add('interstitium', panel);
  const cBase = new THREE.Color('#F4DCD6'), cMed = new THREE.Color('#EBCBC4'), cHot = new THREE.Color('#E37B2E');
  let grad = 0.25, gradTo = 0.25;
  const paint = () => {
    const pos = panelG.attributes.position;
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0.2) c.copy(cBase);
      else {
        const deep = Math.min(1, (0.2 - y) / (0.2 - BOT));
        c.copy(cMed).lerp(cHot, deep * grad);
      }
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    panelG.attributes.color.needsUpdate = true;
  };
  paint();
  {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.008), new THREE.MeshBasicMaterial({ color: '#B98D86' }));
    line.position.set(0.05, 0.2, -0.31);
    kit.add(null, line);
  }
  word(kit, 'Corticale', [-0.42, 0.3, -0.25], 0.07, '#7A4A44');
  word(kit, 'Médullaire', [-0.42, 0.1, -0.25], 0.07, '#7A4A44');

  const O = { opacity: 0.72, rough: 0.35, coat: 0.6, side: THREE.DoubleSide };

  // ---- the corpuscle
  const GC = new THREE.Vector3(-0.55, 1.0, 0);
  {
    const caps = new THREE.Mesh(new THREE.SphereGeometry(0.105, 28, 18), kit.mat('n_corpuscule', '#F1D9EC', { opacity: 0.55, rough: 0.3, coat: 0.6 }));
    caps.position.copy(GC);
    kit.add('n_corpuscule', caps);
    const knot = kit.mat('n_corpuscule', '#C62828', { rough: 0.4 });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      tube(kit, 'n_corpuscule', [
        [GC.x - 0.02, GC.y + 0.06, 0], [GC.x + 0.05 * Math.cos(a), GC.y - 0.02, 0.05 * Math.sin(a)], [GC.x + 0.02, GC.y + 0.06, 0],
      ], 0.012, null, { material: knot, seg: 24, radial: 6 });
    }
    tube(kit, 'n_corpuscule', [[GC.x - 0.03, GC.y + 0.09, 0], [GC.x - 0.12, GC.y + 0.22, 0.02], [GC.x - 0.2, GC.y + 0.34, 0]], 0.016, null, { material: knot });
    tube(kit, 'n_corpuscule', [[GC.x + 0.03, GC.y + 0.09, 0], [GC.x + 0.06, GC.y + 0.22, -0.02], [GC.x + 0.03, GC.y + 0.36, 0]], 0.012, null, { material: knot });
  }

  // ---- the tubule, segment by segment
  const P_TCP = [[-0.55, 0.9, 0], [-0.44, 0.78, 0.07], [-0.27, 0.85, -0.05], [-0.33, 1.05, 0.06], [-0.17, 1.13, -0.04],
    [-0.04, 0.97, 0.07], [-0.2, 0.74, 0], [-0.1, 0.58, 0.05], [-0.08, 0.36, 0], [-0.07, 0.14, 0]];
  const P_DESC = [[-0.07, 0.14, 0], [-0.065, -0.5, 0], [-0.05, -1.18, 0], [0.0, -1.34, 0]];
  const P_ASC = [[0.0, -1.34, 0], [0.055, -1.18, 0], [0.07, -0.5, 0], [0.08, 0.14, 0], [0.09, 0.55, 0]];
  const P_TCD = [[0.09, 0.55, 0], [-0.04, 0.84, 0.05], [-0.36, 1.1, 0.06], [-0.2, 1.22, -0.03], [0.04, 1.15, 0.06],
    [0.2, 1.26, -0.05], [0.33, 1.13, 0.04], [0.45, 1.2, 0], [0.56, 1.17, 0]];
  const P_COLL = [[0.56, 1.17, 0], [0.585, 0.6, 0], [0.6, 0.0, 0], [0.615, -0.62, 0]];
  const P_BELL = [[0.615, -0.62, 0], [0.63, -1.1, 0], [0.64, -1.6, 0]];

  const tcp = tube(kit, 'tcp', P_TCP, 0.04, C.tcp, O);
  const desc = tube(kit, 'henle_desc', P_DESC, 0.018, C.desc, O);
  const asc = tube(kit, 'henle_asc', P_ASC, 0.025, C.asc, O);
  const tcd = tube(kit, 'tcd', P_TCD, 0.032, C.tcd, O);
  // The macula densa: where the distal tube touches its own glomerulus.
  const mdA = 0.27, mdB = 0.37;
  tube(kit, 'n_macula', stretch(tcd.curve, mdA, mdB), 0.037, C.macula, { ...O, opacity: 0.9 });
  const coll = tube(kit, 'collecteur', P_COLL, 0.042, C.coll, O);
  const bell = tube(kit, 'collecteur', P_BELL, 0.062, C.coll, O);
  // Other nephrons' distal tubes joining the collecting duct.
  for (const [y, x] of [[0.85, 0.95], [0.35, 1.0]]) {
    tube(kit, null, [[x, y + 0.12, -0.05], [(x + 0.6) / 2, y + 0.05, -0.02], [0.59, y, 0]], 0.025, '#C9C2D6', { opacity: 0.55, transparent: true, side: THREE.DoubleSide });
  }

  // ---- what runs through it
  const lumen = new THREE.CatmullRomCurve3([...P_TCP, ...P_DESC.slice(1), ...P_ASC.slice(1), ...P_TCD.slice(1), ...P_COLL.slice(1), ...P_BELL.slice(1)].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const filtrate = flow(kit, 120, 0.016, '#FFE082', { curves: [lumen], speed: 0.38, glow: 0.6 });
  const water = exchange(kit, 90, 0.026, C.water, { glow: 0.6 });
  const sodium = exchange(kit, 80, 0.026, C.na, { glow: 0.7 });
  const glucose = exchange(kit, 40, 0.026, C.glucose, { glow: 0.3 });
  const proton = exchange(kit, 40, 0.024, C.h, { glow: 0.8 });
  let adh = 1;
  let mode = null;

  const setSources = (show) => {
    water.sources = []; sodium.sources = []; glucose.sources = []; proton.sources = [];
    switch (show) {
      case 'reabs':
        water.sources = [{ curve: tcp.curve, a: 0.05, b: 1, out: 1 }];
        glucose.sources = [{ curve: tcp.curve, a: 0.05, b: 0.6, out: 1 }];
        break;
      case 'na_tcp':
        sodium.sources = [{ curve: tcp.curve, a: 0.05, b: 1, out: 1 }];
        water.sources = [{ curve: tcp.curve, a: 0.05, b: 1, out: 1 }];
        break;
      case 'distal':
        sodium.sources = [{ curve: tcd.curve, a: 0.4, b: 1, out: 1 }];
        proton.sources = [{ curve: tcd.curve, a: 0.4, b: 1, out: -1 }];
        break;
      case 'eau_desc':
        water.sources = [{ curve: desc.curve, a: 0.15, b: 1, out: 1 }];
        break;
      case 'na_asc':
        sodium.sources = [{ curve: asc.curve, a: 0, b: 0.85, out: 1 }];
        break;
      case 'gradient':
        water.sources = [{ curve: desc.curve, a: 0.15, b: 1, out: 1 }];
        sodium.sources = [{ curve: asc.curve, a: 0, b: 0.85, out: 1 }];
        break;
      case 'eau_coll':
      case 'adh':
        water.sources = [{ curve: coll.curve, a: 0.3, b: 1, out: 1 }, { curve: bell.curve, a: 0, b: 1, out: 1 }];
        break;
      default:
    }
  };

  return {
    view: { pos: [0.04, -0.15, 5.9], target: [0.04, -0.15, 0] },
    limits: { minDistance: 0.6, maxDistance: 7, minAzimuth: -1.0, maxAzimuth: 1.0, minPolar: 0.55, maxPolar: Math.PI - 0.55 },
    anchors: {
      n_corpuscule: [GC.x - 0.02, GC.y + 0.16, 0.1], tcp: [-0.3, 0.9, 0.1], henle_desc: [-0.07, -0.55, 0.05],
      henle_asc: [0.08, -0.85, 0.05], tcd: [0.25, 1.24, 0.05], n_macula: tcd.curve.getPointAt(0.32).toArray(),
      collecteur: [0.6, -0.15, 0.06], interstitium: [-0.62, -1.05, -0.2],
    },
    mech(id, show) {
      mode = id ? show : null;
      setSources(show);
      gradTo = (id === 'contre' && (show === 'gradient' || show === 'eau_coll')) ? 1 : id === 'adh' ? 1 : 0.25;
      filtrate.speed = show === 'filtre' ? 0.6 : 0.38;
    },
    param(name, v) { if (name === 'adh') adh = v; },
    tick(dt) {
      filtrate.tick(dt);
      water.rate = mode === 'adh' ? Math.max(0.03, adh) : 1;
      water.tick(dt); sodium.tick(dt); glucose.tick(dt); proton.tick(dt);
      if (Math.abs(grad - gradTo) > 0.002) { grad = approach(grad, gradTo, dt * 1.5); paint(); }
    },
    legend(id, show) {
      const L = [['#FFE082', 'Urine primitive']];
      if (['reabs', 'na_tcp', 'eau_desc', 'gradient', 'eau_coll', 'adh'].includes(show)) L.push([C.water, 'Eau']);
      if (['na_tcp', 'distal', 'na_asc', 'gradient'].includes(show)) L.push([C.na, 'Na+']);
      if (show === 'reabs') L.push(['#E0E0E0', 'Glucose']);
      if (show === 'distal') L.push([C.h, 'H+']);
      if (id === 'contre' || id === 'adh') L.push(['#F0A35E', 'Interstitium hypertonique']);
      return L;
    },
  };
}

// =================================================== LE CORPUSCULE (×400)

export function corpuscule(kit) {
  const { THREE } = kit;

  // ---- Bowman's capsule, opened towards the viewer
  {
    const g = new THREE.SphereGeometry(1, 56, 36, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0.3, Math.PI - 0.62);
    kit.add('parietal', new THREE.Mesh(g, kit.mat('parietal', '#EBD6E8', { side: THREE.DoubleSide, rough: 0.5, coat: 0.4, opacity: 0.94 })));
    const lip = new THREE.Mesh(new THREE.SphereGeometry(1.04, 56, 36, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0.3, Math.PI - 0.62), kit.mat('parietal', '#D9BCD5', { side: THREE.BackSide, rough: 0.6 }));
    kit.add('parietal', lip);
  }

  // ---- the arterioles at the vascular pole
  const aff = tube(kit, 'afferente', [[-1.9, 2.35, 0.1], [-1.1, 1.75, 0.05], [-0.55, 1.3, 0], [-0.17, 0.92, 0]], 0.17, '#C62828', { rough: 0.35, coat: 0.6 });
  const eff = tube(kit, 'efferente', [[0.17, 0.92, 0], [0.55, 1.3, 0], [1.05, 1.72, -0.05], [1.7, 2.25, -0.1]], 0.12, '#A31F34', { rough: 0.35, coat: 0.6 });

  // ---- the flocculus: loops from the afferent end back to the efferent one
  const loops = [];
  const capMat = kit.mat('flocculus', '#D84343', { rough: 0.35, coat: 0.7 });
  // Ten loops spread round the tuft, each leaving the pole, swinging out to
  // the capsule and back through the axis, where the mesangium is.
  const NL = 10;
  for (let k = 0; k < NL; k++) {
    const y = 0.4 - (1.35 * (k + 0.5)) / NL;
    const rr = Math.sqrt(1 - y * y);
    const a = k * 2.39996 + 0.4;
    const dir = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
    const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(0.2);
    const deep = 0.7 + 0.06 * Math.sin(k * 1.7);
    const p = (s, o) => dir.clone().multiplyScalar(s).add(o).toArray();
    const sd = (m) => side.clone().multiplyScalar(m);
    const pts = [[-0.12, 0.84, 0], p(deep * 0.35, sd(-0.8)), p(deep * 0.8, sd(-1.1)), p(deep, sd(-0.3)),
      p(deep, sd(0.4)), p(deep * 0.8, sd(1.1)), p(deep * 0.35, sd(0.8)), [0.12, 0.84, 0]];
    loops.push(tube(kit, 'flocculus', pts, 0.07, null, { material: capMat, seg: 72, radial: 10 }));
  }

  // ---- the podocytes on the loops, their feet wrapped round the capillary
  {
    const body = kit.mat('podocytes', '#8D6BD1', { rough: 0.45, coat: 0.5 });
    const geoBody = new THREE.SphereGeometry(1, 16, 12);
    loops.forEach((L, li) => {
      for (const t of [0.38, 0.62]) {
        const at = L.curve.getPointAt(t);
        const tan = L.curve.getTangentAt(t);
        const out = at.clone().normalize();
        const n = out.clone().sub(tan.clone().multiplyScalar(out.dot(tan))).normalize();
        const b = new THREE.Mesh(geoBody, body);
        b.scale.set(0.085, 0.06, 0.085);
        b.position.copy(at).addScaledVector(n, 0.13);
        b.lookAt(at);
        kit.add('podocytes', b);
        // Two arms, each curling round the capillary.
        const bin = new THREE.Vector3().crossVectors(tan, n).normalize();
        for (const s of [-1, 1]) {
          const pts = [];
          for (let k = 0; k <= 6; k++) {
            const ang = (s * (k / 6) * Math.PI * 0.75);
            const rr = 0.094;
            const off = n.clone().multiplyScalar(Math.cos(ang) * rr).add(bin.clone().multiplyScalar(Math.sin(ang) * rr));
            pts.push(at.clone().add(off).addScaledVector(tan, (k / 6) * 0.05 * s + (li % 2 ? 0.02 : -0.02)).toArray());
          }
          pts.unshift(b.position.toArray());
          tube(kit, 'podocytes', pts, 0.014, null, { material: body, seg: 20, radial: 6 });
        }
      }
    });
  }

  // ---- the mesangium in the axis of the tuft
  {
    const m = kit.mat('mesangium', '#F4B23E', { rough: 0.6 });
    for (const [x, y, z, s] of [[0, 0.52, 0, 0.11], [0.04, 0.22, 0.04, 0.12], [-0.05, -0.06, -0.03, 0.1], [0.02, 0.36, -0.08, 0.08]]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), m);
      b.position.set(x, y, z);
      b.scale.set(1, 1.3, 1);
      kit.add('mesangium', b);
    }
  }

  // ---- the urinary pole and the start of the proximal tube
  tube(kit, 'pole_urinaire', [[0, -0.96, 0], [0.06, -1.25, 0.08], [0.4, -1.75, 0.05], [1.05, -2.05, 0], [1.7, -2.05, -0.1]], 0.21, C.tcp, { rough: 0.45, coat: 0.5 });

  // ---- the distal tube coming back to its own corpuscle, and its macula densa
  const dist = tube(kit, 'c_tcd', [[-0.6, 1.25, 1.7], [-0.15, 1.17, 0.7], [0.0, 1.15, 0.0], [0.15, 1.2, -0.7], [0.65, 1.3, -1.7]], 0.13, C.tcd, { rough: 0.4, coat: 0.5, opacity: 0.82, side: THREE.DoubleSide });
  const mdCells = [];
  {
    const m = kit.mat('macula', '#2B4BB0', { rough: 0.45 });
    const g = new THREE.BoxGeometry(0.034, 0.13, 0.05);
    for (let k = 0; k < 9; k++) {
      const t = 0.4 + (k / 8) * 0.2;
      const at = dist.curve.getPointAt(t);
      const c = new THREE.Mesh(g, m);
      c.position.set(at.x, at.y - 0.075, at.z);
      c.lookAt(at.x, at.y - 0.075, at.z + 1);
      c.rotation.y = Math.atan2(dist.curve.getTangentAt(t).x, dist.curve.getTangentAt(t).z);
      kit.add('macula', c);
      mdCells.push(c);
    }
  }

  // ---- the granular (Ruyter) cells round the end of the afferent arteriole
  const jg = [];
  const grains = [];
  {
    const m = kit.mat('ruyter', '#C2185B', { rough: 0.5, coat: 0.3 });
    const g = new RoundedBoxGeometry(0.075, 0.075, 0.075, 2, 0.015);
    for (const t of [0.72, 0.8, 0.88]) {
      const at = aff.curve.getPointAt(t);
      const tan = aff.curve.getTangentAt(t);
      const n = new THREE.Vector3(0, 0, 1);
      const b = new THREE.Vector3().crossVectors(tan, n).normalize();
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2;
        const off = n.clone().multiplyScalar(Math.cos(a) * 0.205).add(b.clone().multiplyScalar(Math.sin(a) * 0.205));
        const c = new THREE.Mesh(g, m);
        c.position.copy(at).add(off);
        c.lookAt(at);
        kit.add('ruyter', c);
        jg.push(c);
        grains.push(c.position.clone());
      }
    }
  }
  const grainIm = swarm(kit, null, grains.length * 3, new THREE.SphereGeometry(0.014, 8, 6), '#FFE082', { glow: 0.9 });
  {
    const d = dummyOf(THREE);
    grains.forEach((p, i) => {
      for (let k = 0; k < 3; k++) {
        d.position.copy(p).add(new THREE.Vector3((k - 1) * 0.02, (k % 2) * 0.02 - 0.01, 0.03));
        d.updateMatrix();
        grainIm.setMatrixAt(i * 3 + k, d.matrix);
      }
    });
  }

  // ---- the lacis: cells stacked like plates between the two arterioles
  const lacis = [];
  {
    const m = kit.mat('lacis', '#9C7A6B', { rough: 0.6 });
    const g = new THREE.CylinderGeometry(0.075, 0.075, 0.018, 18);
    for (let k = 0; k < 7; k++) {
      const c = new THREE.Mesh(g, m);
      c.position.set(-0.09 + k * 0.03, 1.02 + k * 0.004, 0.0);
      c.rotation.z = Math.PI / 2;
      kit.add('lacis', c);
      lacis.push(c);
    }
  }

  // ---- what moves
  const loopCurves = loops.map((L) => L.curve);
  const bloodIn = flow(kit, 50, 0.028, '#FF5252', { curves: [aff.curve], speed: 1.2, glow: 0.4 });
  const bloodLoop = flow(kit, 90, 0.026, '#FF5252', { curves: loopCurves, speed: 0.9, glow: 0.4 });
  const bloodOut = flow(kit, 40, 0.025, '#E53950', { curves: [eff.curve], speed: 1.0, glow: 0.4 });
  const nacl = flow(kit, 60, 0.022, C.na, { curves: [dist.curve], speed: 0.6, on: false, glow: 0.7 });
  const renin = exchange(kit, 50, 0.022, C.renin, { glow: 0.8 });
  const epo = exchange(kit, 30, 0.022, C.epo, { glow: 0.8 });
  const signals = flow(kit, 24, 0.016, '#FFFFFF', { speed: 0.5, on: false, glow: 1 });
  const sigCurves = jg.filter((_, i) => i % 3 === 0).map((c, i) => {
    const from = mdCells[i % mdCells.length].position;
    return new THREE.CatmullRomCurve3([from.clone(), from.clone().lerp(c.position, 0.5).add(new THREE.Vector3(0, 0.08, 0)), c.position.clone()]);
  });
  signals.curves = sigCurves;
  const lacisCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.03, 0), new THREE.Vector3(0.05, 1.3, 0.1)]);
  let pressure = 1, pressureTo = 1, squeeze = 0, show = null;

  return {
    view: { pos: [0.5, 0.75, 6.6], target: [0, 0.1, 0] },
    limits: { minDistance: 1.4, maxDistance: 9 },
    views: {
      ruyter: { pos: [-1.2, 1.9, 2.2], target: [-0.45, 1.15, 0] },
      macula: { pos: [0.4, 0.75, 2.4], target: [0, 1.0, 0] },
      lacis: { pos: [0.25, 1.15, 1.7], target: [0, 1.03, 0] },
    },
    anchors: {
      afferente: [-1.25, 1.95, 0.25], efferente: [1.25, 1.9, 0.1], flocculus: [-0.45, -0.25, 0.55], podocytes: [0.5, 0.05, 0.6],
      parietal: [-0.95, -0.45, -0.1], mesangium: [0.0, 0.55, 0.14], pole_urinaire: [0.45, -1.78, 0.25],
      ruyter: aff.curve.getPointAt(0.8).add(new THREE.Vector3(0, 0, 0.25)).toArray(), macula: [0.05, 0.98, 0.32],
      lacis: [0.0, 1.05, 0.12], c_tcd: [-0.45, 1.25, 1.35],
    },
    mech(id, s) {
      show = id === 'renine' ? s : null;
      pressureTo = show === 'pression' ? 0.35 : 1;
      nacl.on = show === 'nacl' || show === 'signal';
      signals.on = show === 'signal';
      renin.sources = show === 'pression' || show === 'signal'
        ? [{ curve: aff.curve, a: 0.7, b: 0.92, out: -1, reach: 0.2 }] : [];
      epo.sources = show === 'lacis' ? [{ curve: lacisCurve, a: 0, b: 0.4, out: 1, reach: 0.5 }] : [];
    },
    tick(dt, t) {
      pressure = approach(pressure, pressureTo, dt * 1.5);
      bloodIn.speed = 1.2 * pressure; bloodLoop.speed = 0.9 * pressure; bloodOut.speed = 1.0 * pressure;
      bloodIn.density = 0.4 + 0.6 * pressure; bloodLoop.density = 0.4 + 0.6 * pressure; bloodOut.density = 0.4 + 0.6 * pressure;
      bloodIn.tick(dt); bloodLoop.tick(dt); bloodOut.tick(dt); nacl.tick(dt); signals.tick(dt); renin.tick(dt); epo.tick(dt);
      grainIm.material.emissiveIntensity = show === 'grains' ? 0.9 + 0.6 * Math.sin(t * 5) : 0.6;
      // The lacis contracting: the plates press together and part.
      squeeze = show === 'lacis' ? 0.5 + 0.5 * Math.sin(t * 3) : approach(squeeze, 0, dt * 3);
      lacis.forEach((c, k) => { c.position.x = -0.09 + k * (0.03 - 0.008 * squeeze); });
    },
    legend(id, s) {
      if (id !== 'renine') return [['#FF5252', 'Sang']];
      const L = [['#FF5252', 'Sang']];
      if (s === 'grains') L.push(['#FFE082', 'Grains de rénine']);
      if (s === 'pression' || s === 'signal') L.push([C.renin, 'Rénine libérée']);
      if (s === 'nacl' || s === 'signal') L.push([C.na, 'Na+ et Cl-']);
      if (s === 'signal') L.push(['#FFFFFF', 'Signal de la macula densa']);
      if (s === 'lacis') L.push([C.epo, 'Érythropoïétine']);
      return L;
    },
  };
}

// ============================================ LA BARRIÈRE (×20 000)

export function barriere(kit) {
  const { THREE } = kit;
  const X = 1.25, ZD = 0.62;

  // ---- the endothelium, its fenestrations, its negative coat
  const holes = [];
  for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) holes.push([i * 0.225 + (j % 2 ? 0.11 : 0), j * 0.24]);
  {
    const s = new THREE.Shape([new THREE.Vector2(-X, -ZD), new THREE.Vector2(X, -ZD), new THREE.Vector2(X, ZD), new THREE.Vector2(-X, ZD)]);
    holes.forEach(([x, z]) => {
      if (Math.abs(x) > X - 0.08) return;
      const p = new THREE.Path();
      p.absarc(x, z, 0.055, 0, Math.PI * 2, true);
      s.holes.push(p);
    });
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 16 });
    g.rotateX(Math.PI / 2);
    g.translate(0, 0.63, 0);
    kit.add('endothelium', new THREE.Mesh(g, kit.mat('endothelium', '#E77B7B', { rough: 0.45, coat: 0.5 })));
  }
  const coat = [];
  {
    const n = 260;
    const im = swarm(kit, 'endothelium', n, new THREE.CylinderGeometry(0.006, 0.006, 0.05, 5), '#64B5F6', { glow: 0.3 });
    const d = dummyOf(THREE);
    let i = 0;
    while (i < n) {
      const x = (Math.random() * 2 - 1) * (X - 0.03), z = (Math.random() * 2 - 1) * (ZD - 0.03);
      if (holes.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 0.075)) continue;
      d.position.set(x, 0.665, z);
      d.rotation.set((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5);
      d.updateMatrix();
      im.setMatrixAt(i++, d.matrix);
      coat.push([x, z]);
    }
    im.userData.coat = true;
  }
  // The charges: «−» on the coat.
  const minus = swarm(kit, null, 40, new THREE.BoxGeometry(0.035, 0.008, 0.008), '#1E88E5', { glow: 0.6 });
  {
    const d = dummyOf(THREE);
    for (let i = 0; i < 40; i++) {
      const [x, z] = coat[(i * 7) % coat.length];
      d.position.set(x, 0.71, z); d.updateMatrix(); minus.setMatrixAt(i, d.matrix);
    }
  }

  // ---- the basement membrane in three layers
  const layer = (part, y0, y1, color, o = {}) => {
    const g = new THREE.BoxGeometry(X * 2, y1 - y0, ZD * 2);
    const m = new THREE.Mesh(g, kit.mat(part, color, { rough: 0.8, coat: 0.1, ...o }));
    m.position.y = (y0 + y1) / 2;
    kit.add(part, m);
    return m;
  };
  layer('rara_int', 0.49, 0.555, '#F1E7CB', { opacity: 0.88 });
  layer('densa', 0.35, 0.49, '#B49A62');
  layer('rara_ext', 0.285, 0.35, '#F1E7CB', { opacity: 0.88 });
  // The laminae rarae carry heparan sulfate: negative too (both courses).
  const minusMB = swarm(kit, null, 36, new THREE.BoxGeometry(0.035, 0.008, 0.008), '#1E88E5', { glow: 0.6 });
  {
    const d = dummyOf(THREE);
    for (let i = 0; i < 36; i++) {
      const x = -X + 0.1 + (i % 18) * ((2 * X - 0.2) / 17), y = i < 18 ? 0.522 : 0.317;
      d.position.set(x, y, ZD + 0.006); d.updateMatrix(); minusMB.setMatrixAt(i, d.matrix);
    }
  }

  // ---- the pedicels of two podocytes, interlaced, and the slit diaphragms
  const slits = [];
  {
    const mA = kit.mat('pedicelles', '#9B7FD8', { rough: 0.45, coat: 0.5 });
    const mB = kit.mat('pedicelles', '#7A5BC4', { rough: 0.45, coat: 0.5 });
    const g = new THREE.CapsuleGeometry(0.085, ZD * 2 - 0.17, 6, 14);
    g.rotateX(Math.PI / 2);
    for (let k = 0; k < 10; k++) {
      const x = -X + 0.13 + k * 0.255;
      const f = new THREE.Mesh(g, k % 2 ? mA : mB);
      f.position.set(x, 0.195, 0);
      kit.add('pedicelles', f);
      if (k < 9) slits.push(x + 0.1275);
    }
    // The cell bodies' processes below, one per podocyte.
    const pg = new THREE.CapsuleGeometry(0.11, X * 2 - 0.3, 6, 14);
    pg.rotateZ(Math.PI / 2);
    const a = new THREE.Mesh(pg, mA); a.position.set(0, -0.06, -0.3); kit.add('pedicelles', a);
    const b = new THREE.Mesh(pg, mB); b.position.set(0, -0.06, 0.3); kit.add('pedicelles', b);
    const dm = kit.mat('diaphragme', '#FFF176', { opacity: 0.85, side: THREE.DoubleSide, rough: 0.4 });
    for (const x of slits) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.09, ZD * 2 - 0.05), dm);
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, 0.14, 0);
      kit.add('diaphragme', p);
    }
  }

  // ---- what is in the blood, and what gets through
  const KINDS = [
    { id: 'eau', n: 80, r: 0.016, color: C.water, pass: true, v: 0.55 },
    { id: 'glucose', n: 24, r: 0.024, color: '#F5F5F5', pass: true, v: 0.45 },
    { id: 'petites', n: 7, r: 0.034, color: '#26A69A', pass: true, v: 0.26 },
    { id: 'albumine', n: 12, r: 0.062, color: '#FFD54F', pass: false, v: 0.3 },
  ];
  // Hemoglobin is not drawn: it is inside the red cells, and a protein-free
  // filtrate is what the corpuscle makes. Drawing it through the filter, as
  // the first version did, taught the one thing a physiology teacher catches.
  const TOP = 1.55, FLOOR = -0.55;
  const mols = KINDS.map((k) => {
    const im = swarm(kit, null, k.n, new THREE.SphereGeometry(k.r, 12, 8), k.color, { glow: 0.35 });
    const ps = Array.from({ length: k.n }, () => ({
      x: (Math.random() * 2 - 1) * (X - 0.1), y: 0.75 + Math.random() * (TOP - 0.75), z: (Math.random() * 2 - 1) * (ZD - 0.1),
      vy: -k.v * (0.6 + Math.random() * 0.6), hx: 0, hz: 0, sx: 0,
    }));
    return { ...k, im, ps };
  });
  // Red cells: never leave the lumen.
  const rbc = swarm(kit, null, 3, new THREE.CylinderGeometry(0.26, 0.26, 0.07, 28), '#C62828', { glow: 0.15 });
  const rbcP = [[-0.7, 1.25, -0.1], [0.2, 1.4, 0.2], [0.9, 1.15, -0.25]];
  const d = dummyOf(THREE);
  let speed = 1, emph = null;

  const nearest = (x, z) => holes.reduce((b, h) => (Math.hypot(h[0] - x, h[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? h : b));
  const nearestSlit = (x) => slits.reduce((b, s) => (Math.abs(s - x) < Math.abs(b - x) ? s : b));

  // ---- the three pressures (Dr Beichar, p. 29): 55 out, 30 and 15 back.
  // Side by side where the camera looks on the step, each named on a dark tag.
  const press = [];
  {
    const Z = ZD + 0.25;
    const tag = (text, pos, color, h = 0.1) => {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const font = '700 60px Alexandria, system-ui, sans-serif';
      g.font = font; const w = Math.ceil(g.measureText(text).width) + 56; c.width = w; c.height = 96;
      g.fillStyle = 'rgba(15,74,59,0.92)'; g.beginPath(); g.roundRect(0, 4, w, 88, 30); g.fill();
      g.font = font; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 28, 50);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set((h * w) / 96, h, 1); sp.position.set(...pos); sp.renderOrder = 12;
      kit.add(null, sp); press.push(sp);
    };
    const arrow = (x, from, to, color) => {
      const up = to > from, len = Math.abs(to - from), head = 0.13;
      const m = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, len - head, 12), m);
      shaft.position.set(x, (up ? from : to + head) + (len - head) / 2, Z);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.065, head, 16), m);
      cone.position.set(x, up ? to - head / 2 : to + head / 2, Z);
      if (!up) cone.rotation.z = Math.PI;
      for (const o of [shaft, cone]) { o.renderOrder = 11; kit.add(null, o); press.push(o); }
    };
    arrow(-0.95, 1.5, 0.3, 0xFB8C00);
    tag('P capillaire 55 mmHg', [-0.95, 1.6, Z], '#FFCC80');
    arrow(-0.35, 0.3, 1.3, 0x43A047);
    tag('P oncotique 30 mmHg', [-0.35, 1.4, Z], '#A5D6A7');
    arrow(0.25, -0.55, 0.05, 0x43A047);
    tag('P de Bowman 15 mmHg', [0.78, -0.3, Z], '#A5D6A7');
    tag('Pnf = 55 − (30 + 15) = 10 mmHg', [-0.35, 1.84, Z], '#FFFFFF', 0.12);
    press.forEach((o) => { o.visible = false; });
  }

  word(kit, 'Lumière capillaire', [-0.6, 1.62, 0.3], 0.075, '#ffffff');
  word(kit, 'Chambre urinaire', [-0.6, -0.42, 0.65], 0.075, '#ffffff');

  return {
    view: { pos: [2.1, 1.5, 4.1], target: [0, 0.45, 0] },
    limits: { minDistance: 0.8, maxDistance: 6 },
    anchors: {
      endothelium: [0.95, 0.68, 0.64], rara_int: [-1.05, 0.52, 0.64], densa: [-1.05, 0.42, 0.64], rara_ext: [-1.05, 0.31, 0.64],
      pedicelles: [0.55, 0.12, 0.66], diaphragme: [slits[4], 0.14, 0.6], lumiere: [0.2, 1.3, 0.2], chambre: [0.2, -0.35, 0.3], pressions: [-0.35, 0.55, 0.9],
    },
    // The pressure steps frame the three arrows whole, left of the step's card.
    views: { pressions: { pos: [0.5, 1.25, 5.6], target: [-0.3, 0.55, 0] } },
    mech(id, s) {
      emph = id === 'filtration' ? s : null;
      speed = emph === 'seuil' || emph === 'pnf' ? 1.6 : 1;
      const p = emph === 'pression' || emph === 'pnf';
      press.forEach((o) => { o.visible = p; });
    },
    tick(dt, t) {
      for (const k of mols) {
        const glowing = ((emph === 'endo' || emph === 'charge' || emph === 'tri') && k.id === 'albumine')
          || (emph === 'petites' && k.id === 'petites') || ((emph === 'seuil' || emph === 'tri') && k.pass)
          || ((emph === 'pression' || emph === 'pnf') && k.id === 'eau');
        k.im.material.emissiveIntensity = glowing ? 0.9 + 0.4 * Math.sin(t * 6) : 0.35;
        for (let i = 0; i < k.n; i++) {
          const p = k.ps[i];
          p.y += p.vy * dt * speed;
          p.x += Math.sin(t * 1.3 + i) * dt * 0.05;
          if (k.pass) {
            // Through a fenestration, then through a slit.
            if (p.y < 0.78 && p.y > 0.55) { const [hx, hz] = nearest(p.x, p.z); p.x = approach(p.x, hx, dt * 10); p.z = approach(p.z, hz, dt * 10); }
            if (p.y < 0.3 && p.y > 0.08) { p.x = approach(p.x, nearestSlit(p.x), dt * 12); }
            if (p.y < FLOOR) { p.y = TOP; p.x = (Math.random() * 2 - 1) * (X - 0.1); p.z = (Math.random() * 2 - 1) * (ZD - 0.1); }
          } else {
            // Albumin: pushed back by the negative coat.
            if (p.y < 0.76 && p.vy < 0) p.vy = Math.abs(p.vy) * 0.9;
            if (p.y > TOP) p.vy = -Math.abs(p.vy);
          }
          d.position.set(p.x, p.y, p.z);
          d.scale.setScalar(1);
          d.updateMatrix();
          k.im.setMatrixAt(i, d.matrix);
        }
        k.im.instanceMatrix.needsUpdate = true;
      }
      const neg = emph === 'charge' || emph === 'endo' || emph === 'tri';
      minus.material.emissiveIntensity = minusMB.material.emissiveIntensity = neg ? 1 + 0.6 * Math.sin(t * 6) : 0.6;
      rbcP.forEach((q, i) => {
        d.position.set(((q[0] + t * 0.12 + 1.2) % 2.4) - 1.2, q[1] + Math.sin(t + i) * 0.04, q[2]);
        d.rotation.set(0.4 + Math.sin(t * 0.7 + i) * 0.2, 0, 0.3);
        d.updateMatrix();
        rbc.setMatrixAt(i, d.matrix);
        d.rotation.set(0, 0, 0);
      });
      rbc.instanceMatrix.needsUpdate = true;
    },
    legend() {
      return [[C.water, 'Eau et ions'], ['#F5F5F5', 'Glucose'], ['#26A69A', 'Petites protéines'], ['#FFD54F', 'Albumine (chargée −)'], ['#1E88E5', 'Charges négatives'], ['#C62828', 'Hématie']];
    },
  };
}

// ================================================ L'UROTHÉLIUM (×400)

export function urothelium(kit) {
  const { THREE } = kit;
  const X = 1.1, ZD = 0.5;

  // ---- the basement membrane and the chorion under it
  {
    const lb = new THREE.Mesh(new THREE.BoxGeometry(X * 2, 0.025, ZD * 2), kit.mat('u_basale', '#FFE08A', { rough: 0.6 }));
    lb.position.y = -0.0125;
    kit.add('u_basale', lb);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(X * 2, 0.55, ZD * 2), kit.mat('u_chorion', '#F6C4D3', { rough: 0.85, coat: 0 }));
    ch.position.y = -0.3;
    kit.add('u_chorion', ch);
    const fm = kit.mat('u_chorion', '#EC8FB0', { rough: 0.6 });
    for (let k = 0; k < 9; k++) {
      const z = ZD + 0.005, y = -0.08 - k * 0.05;
      const pts = Array.from({ length: 7 }, (_, i) => [-X + (i / 6) * X * 2, y + Math.sin(i * 1.7 + k) * 0.02, z]);
      tube(kit, 'u_chorion', pts, 0.006, null, { material: fm, seg: 40, radial: 5 });
    }
  }

  // ---- the cells, as instanced shapes reshaped by `s` (0 empty, 1 full)
  const NX = 9, NZ = 4;
  const basal = swarm(kit, 'u_basales', NX * NZ, new RoundedBoxGeometry(1, 1, 1, 2, 0.18), '#CE93D8', { glow: 0.05 });
  const racket = (() => {
    const prof = [];
    for (let i = 0; i <= 16; i++) {
      const y = i / 16;
      const r = y < 0.45 ? 0.12 + 0.18 * y : 0.5 * Math.sin(Math.PI * Math.min(1, (y - 0.3) / 0.7)) + 0.04;
      prof.push(new THREE.Vector2(Math.max(0.02, r), y));
    }
    return new THREE.LatheGeometry(prof, 16);
  })();
  const NI = 8;
  const inter = swarm(kit, 'u_intermediaires', NI * NZ * 2, racket, '#B66CC9', { glow: 0.05 });
  const dome = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const NU = 4, NUZ = 2;
  const umb = swarm(kit, 'u_parapluie', NU * NUZ, dome, '#A64DBB', { glow: 0.05 });
  const nuclei = swarm(kit, null, NX * NZ + NI * NZ * 2 + NU * NUZ * 2, new THREE.SphereGeometry(1, 12, 8), '#4A148C', { glow: 0.1 });
  const ves = swarm(kit, null, NU * NUZ * 8, new THREE.SphereGeometry(1, 8, 6), '#E1F5FE', { glow: 0.4 });
  const cut = new THREE.Mesh(new THREE.BoxGeometry(X * 2, 0.02, ZD * 2), kit.mat('u_cuticule', '#7FDDE9', { opacity: 0.55, rough: 0.2, coat: 1 }));
  kit.add('u_cuticule', cut);

  const d = dummyOf(THREE);
  let s = 0, sTo = 0, dirty = true;

  const layout = () => {
    // Empty: tall, crowded, many layers. Full: flat, spread, few.
    const e = ease(s);
    const bh = 0.2 - 0.08 * e, bw = (X * 2) / NX - 0.012 - 0.04 * e;
    let n = 0, ni = 0;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = -X + ((i + 0.5) * 2 * X) / NX, z = -ZD + ((j + 0.5) * 2 * ZD) / NZ;
      d.position.set(x, bh / 2, z); d.scale.set(bw, bh, (2 * ZD) / NZ - 0.02); d.rotation.set(0, 0, 0); d.updateMatrix();
      basal.setMatrixAt(n++, d.matrix);
      d.position.set(x, bh * 0.5, z + ZD / NZ - 0.03); d.scale.setScalar(0.045 - 0.008 * e); d.updateMatrix(); nuclei.setMatrixAt(ni++, d.matrix);
    }
    // Two tiers of racket cells when empty; they slide into one when full.
    const tierH = [0.42 - 0.22 * e, 0.66 - 0.38 * e];
    let k = 0;
    for (let tier = 0; tier < 2; tier++) for (let i = 0; i < NI; i++) for (let j = 0; j < NZ; j++) {
      const x = -X + ((i + 0.5 + (tier ? 0.5 : 0)) * 2 * X) / NI - (tier ? X / NI : 0), z = -ZD + ((j + 0.5) * 2 * ZD) / NZ;
      const h = tierH[tier] + 0.02 * Math.sin(i + j);
      const w = (0.24 + 0.1 * e) * (tier ? 1.05 : 0.9);
      d.position.set(x, 0, z); d.scale.set(w, h, 0.2 + 0.05 * e); d.updateMatrix();
      inter.setMatrixAt(k++, d.matrix);
      d.position.set(x, h * 0.72, z + 0.075 + 0.02 * e); d.scale.setScalar(0.042); d.updateMatrix(); nuclei.setMatrixAt(ni++, d.matrix);
    }
    const top = Math.max(...tierH) + 0.02;
    const uh = 0.24 - 0.17 * e, uw = (X * 2) / NU / 2 + 0.02 + 0.06 * e;
    let u = 0, v = 0;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NUZ; j++) {
      const x = -X + ((i + 0.5) * 2 * X) / NU, z = -ZD + ((j + 0.5) * 2 * ZD) / NUZ;
      d.position.set(x, top - 0.05, z); d.scale.set(uw, uh, ZD / NUZ + 0.03); d.updateMatrix();
      umb.setMatrixAt(u, d.matrix);
      // Sometimes two nuclei.
      const two = (i + j) % 2 === 0;
      for (let q = 0; q < 2; q++) {
        d.position.set(x + (two ? (q ? 0.09 : -0.09) : 0), top + uh * 0.35, z + ZD / NUZ - 0.02);
        d.scale.setScalar(two || q === 0 ? 0.05 : 0.0001);
        d.updateMatrix();
        nuclei.setMatrixAt(ni++, d.matrix);
      }
      // Membrane reserves: many vesicles when empty, spent when stretched.
      for (let q = 0; q < 8; q++) {
        const a = (q / 8) * Math.PI * 2;
        d.position.set(x + Math.cos(a) * uw * 0.55, top + uh * 0.55, z + Math.sin(a) * 0.12);
        d.scale.setScalar(0.022 * (1 - e) + 0.0001);
        d.updateMatrix();
        ves.setMatrixAt(v++, d.matrix);
      }
      u++;
    }
    cut.position.y = top - 0.05 + uh + 0.012;
    cut.scale.y = 1;
    [basal, inter, umb, nuclei, ves].forEach((im) => { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere?.(); });
    anchors.u_basales = [X - 0.1, bh / 2, ZD + 0.02];
    anchors.u_intermediaires = [X - 0.15, tierH[0] * 0.8, ZD + 0.02];
    anchors.u_parapluie = [0, top + uh * 0.5, ZD + 0.02];
    anchors.u_cuticule = [-0.6, cut.position.y + 0.02, ZD];
  };
  const anchors = { u_basale: [-X + 0.12, -0.012, ZD + 0.02], u_chorion: [0.2, -0.32, ZD + 0.02] };
  layout();

  return {
    view: { pos: [2.2, 1.35, 3.9], target: [0, 0.32, 0] },
    limits: { minDistance: 0.8, maxDistance: 6 },
    anchors,
    mech(id, show) {
      if (id === 'remplissage') sTo = show === 'plein' ? 1 : 0;
    },
    param(name, v) { if (name === 'plein') sTo = v; },
    tick(dt) {
      if (Math.abs(s - sTo) > 0.001) { s = approach(s, sTo, dt * 2.5); dirty = true; }
      if (dirty) { layout(); dirty = false; }
    },
    legend() { return null; },
  };
}

export const SCENES = { rein, nephron, corpuscule, barriere, urothelium };
