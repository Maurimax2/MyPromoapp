// The scenes of L'appareil digestif, drawn from code to Dr Chakroun's
// description (lib/histo/systems/digestif.js): the tube from the œsophage to
// the anal canal, its wall in four segments, a fundic gland cell by cell, and
// a villus with its crypt. Schematic, and said to be so on the screen.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { approach, tube, swarm, dummyOf, word, flow, exchange, swept } from './common.js';

const C = {
  oeso: '#E9A3A0', estomac: '#E5897B', grele: '#EFB38A', colon: '#D7A169', anal: '#C08470', appendice: '#D9A877',
  epi: '#F2C9C6', chorion: '#F4D9D2', mm: '#C86F6A', sm: '#F7E6D8', circ: '#C2554F', long: '#D9736A', oblique: '#A9443F',
  serosa: '#F7EFE8', nerve: '#FFE082', gland: '#F8E1EC', villus: '#F0B9A8',
  mucus: '#E3F2FD', principale: '#6A6FD1', bordante: '#EF6F8E', collet: '#B9C7E8', endo: '#FFC94D',
  enterocyte: '#F3A98F', brush: '#FFF3E0', goblet: '#E6F7FB', mcell: '#9575CD', paneth: '#7E57C2', indiff: '#A5C9B9',
  chyle: '#FFF6DC', cap: '#E53935', brucke: '#9C6B5A',
};

// ======================================================= LE TUBE (×1)

export function tube_(kit) {
  const { THREE } = kit;
  const O = { rough: 0.45, coat: 0.55 };

  const oeso = tube(kit, 't_oesophage', [[0.02, 1.7, -0.05], [0.0, 1.2, 0], [0.03, 0.8, 0.02], [0.1, 0.52, 0.03]], 0.06, C.oeso, O);
  const cardia = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 10, 28), kit.mat('t_cardia', '#F7C8A0', O));
  cardia.position.set(0.11, 0.5, 0.03); cardia.rotation.x = Math.PI / 2; cardia.rotation.y = -0.4;
  kit.add('t_cardia', cardia);
  const stomachPts = [[0.11, 0.5, 0.03], [0.36, 0.6, 0], [0.5, 0.35, 0], [0.42, 0.04, 0.02], [0.18, -0.12, 0.04], [-0.08, -0.04, 0.05], [-0.2, 0.05, 0.05]];
  const stomach = swept(kit, 't_estomac', stomachPts, (t) => 0.07 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (t < 0.85 ? 1 : (1 - t) / 0.15), C.estomac, { ...O, seg: 120, radial: 28 });
  const pylore = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.024, 10, 28), kit.mat('t_pylore', '#F7C8A0', O));
  pylore.position.set(-0.2, 0.05, 0.05); pylore.rotation.y = Math.PI / 2;
  kit.add('t_pylore', pylore);
  const duo = tube(kit, 't_duodenum', [[-0.2, 0.05, 0.05], [-0.36, -0.03, 0.04], [-0.42, -0.25, 0.02], [-0.3, -0.42, 0], [-0.08, -0.4, 0]], 0.058, '#F2C08F', O);
  // The jejuno-ileum folded in loops below the stomach.
  const coil = [[-0.08, -0.4, 0]];
  for (let r = 0; r < 5; r++) {
    const y = -0.52 - r * 0.13;
    const dir = r % 2 ? -1 : 1;
    for (let k = 0; k <= 4; k++) {
      const x = dir * (-0.32 + k * 0.16);
      coil.push([x, y + 0.04 * Math.sin(k * 2.2 + r), (k % 2 ? 0.06 : -0.06) + 0.03 * r]);
    }
  }
  coil.push([-0.36, -1.18, 0.02]);
  const grele = tube(kit, 't_grele', coil, 0.048, C.grele, { ...O, seg: 300 });
  const colonPts = [[-0.5, -1.12, 0.06], [-0.58, -0.7, 0.12], [-0.58, -0.32, 0.16], [-0.48, -0.2, 0.2], [0, -0.27, 0.27], [0.5, -0.16, 0.2],
    [0.62, -0.35, 0.16], [0.63, -0.9, 0.12], [0.48, -1.24, 0.12], [0.18, -1.2, 0.14], [0.03, -1.38, 0.06], [0.0, -1.6, 0.0]];
  const colon = swept(kit, 't_colon', colonPts, (t) => 0.082 * (1 + 0.14 * Math.abs(Math.sin(t * 70))), C.colon, { ...O, seg: 360, radial: 18 });
  {
    const caecum = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), kit.mat('t_colon', C.colon, O));
    caecum.position.set(-0.5, -1.2, 0.06);
    kit.add('t_colon', caecum);
  }
  tube(kit, 't_appendice', [[-0.52, -1.3, 0.06], [-0.5, -1.42, 0.08], [-0.42, -1.5, 0.08]], 0.022, C.appendice, O);
  const anal = tube(kit, 't_anal', [[0.0, -1.6, 0], [0.0, -1.7, 0], [0.0, -1.8, 0]], 0.045, C.anal, O);

  // The bolus, travelling the segment the step is about.
  const curves = { oesophage: oeso.curve, estomac: stomach.curve, duodenum: duo.curve, grele: grele.curve, colon: colon.curve, anal: anal.curve };
  const bolus = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshStandardMaterial({ color: '#FFCA6B', emissive: '#FF9F1C', emissiveIntensity: 0.5, roughness: 0.5 }));
  bolus.visible = false;
  kit.root.add(bolus);
  let along = null, t0 = 0;

  return {
    view: { pos: [0.0, -0.05, 6.2], target: [0.0, -0.05, 0] },
    limits: { minDistance: 1.2, maxDistance: 9 },
    anchors: {
      t_oesophage: [0.02, 1.2, 0.08], t_cardia: [0.2, 0.52, 0.12], t_estomac: [0.42, 0.25, 0.25], t_pylore: [-0.2, 0.12, 0.12],
      t_duodenum: [-0.45, -0.22, 0.08], t_grele: [0.05, -0.78, 0.2], t_colon: [0.66, -0.6, 0.25], t_appendice: [-0.46, -1.5, 0.12], t_anal: [0.08, -1.74, 0.06],
    },
    mech(id, show) {
      along = id === 'bol' ? curves[show] || null : null;
      bolus.visible = !!along;
      t0 = 0;
    },
    tick(dt) {
      if (!along) return;
      t0 = (t0 + dt * 0.22) % 1;
      bolus.position.copy(along.getPointAt(t0));
      bolus.scale.setScalar(1 + 0.08 * Math.sin(t0 * 40));
    },
    legend(id) { return id === 'bol' ? [['#FFCA6B', 'Bol alimentaire']] : null; },
  };
}

// ======================================================= LA PAROI (×10)

export function paroi(kit) {
  const { THREE } = kit;
  const L = 1.4;                                   // length along the axis
  const A0 = Math.PI - 0.18, A1 = 2 * Math.PI + 0.18;  // the lower half: a trough seen from above

  /** A tunic: the ring between two radii (each may vary with the angle), extruded along the axis. */
  const shell = (group, part, rin, rout, color, o = {}) => {
    const fIn = typeof rin === 'function' ? rin : () => rin;
    const fOut = typeof rout === 'function' ? rout : () => rout;
    const N = 160, pts = [];
    for (let i = 0; i <= N; i++) { const a = A0 + ((A1 - A0) * i) / N; pts.push(new THREE.Vector2(fOut(a) * Math.cos(a), fOut(a) * Math.sin(a))); }
    for (let i = N; i >= 0; i--) { const a = A0 + ((A1 - A0) * i) / N; pts.push(new THREE.Vector2(fIn(a) * Math.cos(a), fIn(a) * Math.sin(a))); }
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: o.depth ?? L, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, o.z ?? -L / 2);
    const m = new THREE.Mesh(g, kit.mat(part, color, { rough: 0.7, coat: 0.15, side: THREE.DoubleSide, ...o.mat }));
    kit.add(part, m, group);
    return m;
  };
  /** Things standing on the wall along the radius: glands, villi. */
  const radial = (group, part, n, geo, color, place, o = {}) => {
    const im = swarm(kit, part, n, geo, color, { glow: 0.02, parent: group, material: o.material });
    const d = dummyOf(THREE);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const q = place(i);
      if (!q) continue;
      const [a, r, z, s = 1] = q;
      d.position.set(r * Math.cos(a), r * Math.sin(a), z);
      d.lookAt(0, 0, z);
      d.rotateX(Math.PI / 2);
      d.scale.setScalar(s);
      d.updateMatrix();
      im.setMatrixAt(k++, d.matrix);
    }
    im.count = k;
    return im;
  };
  /** A plexus: knots of nerve cells on a ring, linked. */
  const plexus = (group, part, r) => {
    const m = kit.mat(part, C.nerve, { rough: 0.4, coat: 0.6, emissive: '#5A4300' });
    for (let k = 0; k < 7; k++) {
      const a = A0 + 0.25 + k * ((A1 - A0 - 0.5) / 6);
      for (const z of [L / 2 + 0.002]) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), m);
        b.position.set(r * Math.cos(a), r * Math.sin(a), z);
        kit.add(part, b, group);
      }
    }
    const pts = Array.from({ length: 25 }, (_, i) => { const a = A0 + 0.2 + (i / 24) * (A1 - A0 - 0.4); return [r * Math.cos(a), r * Math.sin(a), L / 2 + 0.002]; });
    tube(kit, part, pts, 0.006, null, { material: m, parent: group, seg: 120, radial: 5 });
  };
  const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

  const groups = {};
  const R0 = 0.55;

  // ---------- œsophage ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.oesophage = g;
    const fold = (a) => R0 - 0.06 * Math.max(0, Math.sin(a * 9)) ** 2;
    shell(g, 'muqueuse', fold, (a) => fold(a) + 0.07, '#F6DCDC');                       // stratified epithelium
    shell(g, 'muqueuse', (a) => fold(a) + 0.07, 0.79, C.chorion);
    shell(g, 'mm', 0.79, 0.83, C.mm);
    shell(g, 'sousmuqueuse', 0.83, 1.02, C.sm);
    shell(g, 'm_circ', 1.02, 1.17, C.circ);
    shell(g, 'm_long', 1.19, 1.3, C.long);
    shell(g, 'externe', 1.3, 1.36, '#F3E6C9');
    plexus(g, 'meissner', 0.93);
    plexus(g, 'auerbach', 1.18);
    // Œsophageal glands in the submucosa, their ducts reaching the surface.
    const gm = kit.mat('glandes', '#F9F1D0', { rough: 0.5 });
    for (const a of [A0 + 0.8, A0 + 1.9, A0 + 2.9]) {
      for (const z of [-0.3, 0.25]) {
        for (let k = 0; k < 5; k++) {
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), gm);
          const r = 0.9 + 0.04 * Math.cos(k * 2), aa = a + 0.05 * Math.sin(k * 2.5);
          b.position.set(r * Math.cos(aa), r * Math.sin(aa), z + 0.04 * Math.sin(k));
          kit.add('glandes', b, g);
        }
        tube(kit, 'glandes', [[0.88 * Math.cos(a), 0.88 * Math.sin(a), z], [0.7 * Math.cos(a + 0.03), 0.7 * Math.sin(a + 0.03), z], [0.56 * Math.cos(a), 0.56 * Math.sin(a), z]], 0.008, null, { material: gm, parent: g, seg: 20, radial: 5 });
      }
    }
  }

  // ---------- estomac ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.estomac = g;
    const fold = (a) => R0 - 0.035 * Math.max(0, Math.sin(a * 6)) ** 2;
    shell(g, 'muqueuse', fold, (a) => fold(a) + 0.02, '#F8D9D4');
    shell(g, 'muqueuse', (a) => fold(a) + 0.02, 0.79, C.chorion, { mat: { opacity: 0.55, transparent: true } });
    // Glands standing in the chorion, side by side, and the crypts they open into.
    const gland = new THREE.CylinderGeometry(0.016, 0.016, 0.2, 8);
    gland.translate(0, -0.1, 0);
    radial(g, 'glandes', 900, gland, '#F3A7BC', (i) => {
      const a = A0 + 0.06 + rnd(i) * (A1 - A0 - 0.12), z = -L / 2 + 0.03 + rnd(i + 7) * (L - 0.06);
      return [a, fold(a) + 0.03, z];
    });
    radial(g, 'cryptes', 260, new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10), '#9B3D4B', (i) => {
      const a = A0 + 0.06 + rnd(i + 3) * (A1 - A0 - 0.12), z = -L / 2 + 0.03 + rnd(i + 11) * (L - 0.06);
      return [a, fold(a) - 0.002, z];
    });
    shell(g, 'mm', 0.79, 0.82, C.mm);
    shell(g, 'sousmuqueuse', 0.82, 0.98, C.sm);
    shell(g, 'm_oblique', 0.98, 1.06, C.oblique);
    shell(g, 'm_circ', 1.06, 1.18, C.circ);
    shell(g, 'm_long', 1.2, 1.29, C.long);
    shell(g, 'externe', 1.29, 1.32, C.serosa);
    plexus(g, 'meissner', 0.9);
    plexus(g, 'auerbach', 1.19);
  }

  // ---------- intestin grêle ----------
  const villiSets = [];
  {
    const g = new THREE.Group(); kit.root.add(g); groups.grele = g;
    shell(g, 'muqueuse', R0, 0.72, C.chorion);
    shell(g, 'mm', 0.72, 0.75, C.mm);
    shell(g, 'sousmuqueuse', 0.75, 0.97, C.sm);
    shell(g, 'm_circ', 0.97, 1.14, C.circ);
    shell(g, 'm_long', 1.16, 1.24, C.long);
    shell(g, 'externe', 1.24, 1.27, C.serosa);
    plexus(g, 'meissner', 0.86);
    plexus(g, 'auerbach', 1.15);
    // Valvules conniventes: circular folds of the submucosa, mucosa over them.
    const VZ = [-0.42, 0.02, 0.44];
    for (const z of VZ) {
      shell(g, 'valvules', 0.33, R0 + 0.01, C.sm, { depth: 0.07, z: z - 0.035 });
      shell(g, 'valvules', 0.31, 0.33, C.villus, { depth: 0.09, z: z - 0.045 });
    }
    // Villi everywhere on the surface, on the floor and on the folds.
    const villus = new THREE.CapsuleGeometry(0.014, 0.05, 3, 8);
    villus.translate(0, 0.037, 0);
    villiSets.push(radial(g, 'villosites', 1500, villus, C.villus, (i) => {
      const a = A0 + 0.05 + rnd(i) * (A1 - A0 - 0.1), z = -L / 2 + 0.02 + rnd(i + 5) * (L - 0.04);
      if (VZ.some((v) => Math.abs(v - z) < 0.05)) return null;
      return [a, R0 + 0.002, z];
    }));
    villiSets.push(radial(g, 'villosites', 420, villus, C.villus, (i) => {
      const a = A0 + 0.05 + rnd(i + 99) * (A1 - A0 - 0.1), z = VZ[i % 3];
      return [a, 0.31, z + (rnd(i + 3) - 0.5) * 0.06, 0.9];
    }));
    // Lieberkühn's glands, short tubes at the feet of the villi.
    const lg = new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6);
    lg.translate(0, -0.06, 0);
    radial(g, 'glandes', 500, lg, '#F6C9D9', (i) => {
      const a = A0 + 0.05 + rnd(i + 40) * (A1 - A0 - 0.1), z = -L / 2 + 0.03 + rnd(i + 41) * (L - 0.06);
      return [a, R0 + 0.025, z];
    });
  }

  // ---------- côlon ----------
  {
    const g = new THREE.Group(); kit.root.add(g); groups.colon = g;
    shell(g, 'muqueuse', R0, 0.565, '#F6E3E3');
    shell(g, 'muqueuse', 0.565, 0.8, C.chorion, { mat: { opacity: 0.5, transparent: true } });
    // Long straight glands, packed like a comb.
    const cg = new THREE.CylinderGeometry(0.017, 0.017, 0.22, 8);
    cg.translate(0, -0.11, 0);
    radial(g, 'glandes', 1100, cg, '#F2F0F6', (i) => {
      const a = A0 + 0.05 + rnd(i + 2) * (A1 - A0 - 0.1), z = -L / 2 + 0.03 + rnd(i + 9) * (L - 0.06);
      return [a, R0 + 0.012, z];
    });
    shell(g, 'mm', 0.8, 0.83, C.mm);
    shell(g, 'sousmuqueuse', 0.83, 1.0, C.sm);
    shell(g, 'm_circ', 1.0, 1.17, C.circ);
    // The longitudinal coat thinned, gathered into a band: a taenia.
    const taenia = (a) => 1.24 + 0.14 * Math.exp(-(((a - 1.5 * Math.PI) / 0.32) ** 2));
    shell(g, 'm_long', 1.19, taenia, C.long);
    shell(g, 'externe', taenia, (a) => taenia(a) + 0.03, C.serosa);
    plexus(g, 'meissner', 0.92);
    plexus(g, 'auerbach', 1.18);
    // Lymphoid nodules in the submucosa.
    const nm = kit.mat('sousmuqueuse', '#B39DDB', { rough: 0.6 });
    for (const [a, z] of [[A0 + 1.2, -0.2], [A0 + 2.5, 0.3]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), nm);
      b.position.set(0.9 * Math.cos(a), 0.9 * Math.sin(a), z);
      kit.add('sousmuqueuse', b, g);
    }
  }

  let variant = 'grele', pulse = 0, emph = null;
  const showVariant = (v) => { variant = groups[v] ? v : 'grele'; Object.entries(groups).forEach(([k, gr]) => { gr.visible = k === variant; }); };
  showVariant('grele');

  word(kit, 'Lumière', [0, -0.2, 0], 0.08);

  const Z = L / 2 + 0.03;
  const at = (r, a = 1.5 * Math.PI + 0.55) => [r * Math.cos(a), r * Math.sin(a), Z];
  return {
    view: { pos: [1.3, 1.45, 5.2], target: [0, -0.62, 0] },
    limits: { minDistance: 0.6, maxDistance: 6 },
    anchors: {
      muqueuse: at(0.64, 1.5 * Math.PI - 0.6), glandes: at(0.66, 1.5 * Math.PI - 0.15), mm: at(0.8, 1.5 * Math.PI + 0.25),
      sousmuqueuse: at(0.9, 1.5 * Math.PI - 0.35), meissner: at(0.9, 1.5 * Math.PI + 0.62), m_oblique: at(1.02, 1.5 * Math.PI - 0.9),
      m_circ: at(1.08, 1.5 * Math.PI + 0.1), auerbach: at(1.17, 1.5 * Math.PI + 0.75), m_long: at(1.23, 1.5 * Math.PI - 0.5),
      externe: at(1.3, 1.5 * Math.PI + 0.42), valvules: [0.0, -0.36, 0.02], villosites: [0.32, -0.42, 0.25], replis: [0.0, -0.52, 0.0],
      cryptes: [0.0, -0.52, 0.3],
    },
    variant: () => variant,
    param(name, v) { if (name === 'variant') showVariant(v); },
    mech(id, show) { emph = id ? show : null; },
    tick(dt, t) {
      // Villi sway a little: they are alive.
      pulse = emph === 'villosites' || emph === 'microvillosites' ? 1 : approach(pulse, 0, dt * 2);
      for (const im of villiSets) im.material.emissiveIntensity = 0.02 + 0.5 * pulse * (0.5 + 0.5 * Math.sin(t * 5));
    },
    legend() { return null; },
  };
}

// ============================================= LA GLANDE FUNDIQUE (×400)

export function fundique(kit) {
  const { THREE } = kit;
  const TOP = 1.25, NECK = 0.78, BODY = 0.45, BASE = -0.45, FLOOR = -1.2;
  const GX = [-0.2, 0.2];                       // the two glands opening into one crypt
  const rnd = (i) => { const x = Math.sin(i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const d = dummyOf(THREE);

  // ---- the chorion behind, its capillaries, the muscularis mucosae
  {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.7), kit.mat('f_chorion', '#F6E1DA', { rough: 0.9, coat: 0 }));
    back.position.set(0, 0.05, -0.32);
    kit.add('f_chorion', back);
    const cm = kit.mat('f_chorion', C.cap, { rough: 0.35, coat: 0.6 });
    for (const x of [-0.62, 0, 0.62]) {
      const pts = Array.from({ length: 12 }, (_, i) => [x + 0.06 * Math.sin(i * 1.3), FLOOR + 0.1 + (i / 11) * (TOP - FLOOR - 0.25), -0.2 + 0.05 * Math.cos(i)]);
      tube(kit, 'f_chorion', pts, 0.022, null, { material: cm, seg: 80, radial: 8 });
    }
    const mm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.6), kit.mat('f_mm', C.mm, { rough: 0.6 }));
    mm.position.set(0, FLOOR - 0.12, -0.05);
    kit.add('f_mm', mm);
    const rm = kit.mat('f_mm', '#B6625D', { rough: 0.6 });
    for (const x of [-0.45, 0.45, -0.85, 0.85]) {
      tube(kit, 'f_mm', [[x, FLOOR - 0.08, -0.1], [x + 0.03, -0.6, -0.12], [x - 0.02, 0.0, -0.12]], 0.012, null, { material: rm, seg: 30, radial: 5 });
    }
  }

  // ---- the cells: instanced, one mesh per kind
  const box = (w, h, dd) => new RoundedBoxGeometry(w, h, dd, 2, Math.min(w, h, dd) * 0.3);
  const kinds = {
    surface: { geo: box(0.07, 0.07, 0.2), color: '#F0C7CF', part: 'f_surface', list: [] },
    crypte: { geo: box(0.07, 0.07, 0.17), color: '#EDBFC8', part: 'f_crypte', list: [] },
    collet: { geo: box(0.06, 0.08, 0.07), color: C.collet, part: 'f_collet', list: [] },
    principale: { geo: box(0.07, 0.07, 0.1), color: C.principale, part: 'f_principales', list: [] },
    bordante: { geo: new THREE.SphereGeometry(0.065, 16, 12), color: C.bordante, part: 'f_bordantes', list: [] },
    endo: { geo: new THREE.SphereGeometry(0.03, 12, 8), color: C.endo, part: 'f_endocrines', list: [] },
  };
  const put = (kind, pos, look, s = [1, 1, 1]) => kinds[kind].list.push({ pos, look, s });

  // The surface on both sides of the crypt.
  for (let side of [-1, 1]) {
    for (let k = 0; k < 9; k++) {
      const x = side * (0.42 + k * 0.08);
      for (const z of [-0.12, -0.04, 0.04]) put('surface', new THREE.Vector3(x, TOP - 0.1, z), new THREE.Vector3(x, TOP + 1, z));
    }
  }
  // The crypt: a funnel from the surface down to the two glands, back half.
  for (let j = 0; j < 6; j++) {
    const y = TOP - 0.06 - j * ((TOP - NECK) / 6);
    const r = 0.38 - j * 0.03;
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      const p = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a) * 0.55);
      put('crypte', p, new THREE.Vector3(0, y, 0));
    }
  }
  // The glands, ring by ring.
  let n = 0;
  const bordantes = [], endos = [];
  for (const gx of GX) {
    for (let y = NECK; y > FLOOR; y -= 0.085) {
      for (let k = 0; k <= 6; k++) {
        const a = Math.PI + (k / 6) * Math.PI;
        const axis = new THREE.Vector3(gx + 0.015 * Math.sin(y * 6), y, 0);
        const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        n++;
        const r = rnd(n);
        let kind;
        if (y > BODY) kind = 'collet';
        else if (y > BASE) kind = r < 0.42 ? 'bordante' : 'principale';
        else kind = r < 0.14 ? 'bordante' : r < 0.24 ? 'endo' : 'principale';
        if (kind === 'bordante') {
          const p = axis.clone().addScaledVector(dir, 0.155);
          put('bordante', p, axis, [1, 1.1, 1]);
          bordantes.push(p);
        } else if (kind === 'endo') {
          const p = axis.clone().addScaledVector(dir, 0.17);
          put('endo', p, axis);
          endos.push(p);
          put('principale', axis.clone().addScaledVector(dir, 0.1), axis);
        } else {
          put(kind, axis.clone().addScaledVector(dir, 0.11), axis);
        }
      }
    }
  }
  for (const k of Object.values(kinds)) {
    const im = swarm(kit, k.part, k.list.length, k.geo, k.color, { glow: 0.04 });
    k.list.forEach((c, i) => {
      d.position.copy(c.pos); d.lookAt(c.look); d.scale.set(...c.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    });
    k.im = im;
  }
  // Mucus vesicles on the surface cells' apices.
  {
    const ves = swarm(kit, 'f_surface', kinds.surface.list.length + kinds.crypte.list.length, new THREE.SphereGeometry(0.03, 10, 8), '#FFFFFF', { glow: 0.2 });
    [...kinds.surface.list, ...kinds.crypte.list].forEach((c, i) => {
      const dir = c.look.clone().sub(c.pos).normalize();
      d.position.copy(c.pos).addScaledVector(dir, 0.07); d.scale.setScalar(1); d.updateMatrix(); ves.setMatrixAt(i, d.matrix);
    });
  }
  // The mucus coat over the surface.
  const mucus = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.5), new THREE.MeshPhysicalMaterial({ color: C.mucus, transparent: true, opacity: 0.35, roughness: 0.1, transmission: 0.2, depthWrite: false }));
  mucus.position.set(0, TOP + 0.03, -0.04);
  kit.root.add(mucus);

  // ---- the lumen of each gland, up into the crypt and out
  const lumens = GX.map((gx) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(gx, FLOOR + 0.05, 0), new THREE.Vector3(gx, BASE, 0), new THREE.Vector3(gx, BODY, 0),
    new THREE.Vector3(gx * 0.6, NECK, 0), new THREE.Vector3(0, NECK + 0.25, 0), new THREE.Vector3(0, TOP + 0.35, 0.05),
  ]));
  const pepsin = flow(kit, 70, 0.022, '#FFFFFF', { curves: lumens, speed: 0.35, on: false, glow: 0.12 });
  const pepsinColor = new THREE.Color('#7E57C2'), activeColor = new THREE.Color('#FF4081');
  const hcl = exchange(kit, 90, 0.02, '#FF7043', { glow: 0.8 });
  const fi = exchange(kit, 24, 0.024, '#66BB6A', { glow: 0.8 });
  const mucusOut = exchange(kit, 50, 0.022, '#FFFFFF', { glow: 0.4 });
  const capLine = (from) => new THREE.CatmullRomCurve3([new THREE.Vector3(from.x > 0 ? 0.62 : -0.62, from.y - 0.1, -0.2), from.clone().lerp(new THREE.Vector3(0, from.y, -0.2), 0.5), from.clone()]);
  const gastrin = flow(kit, 40, 0.02, '#FFD54F', { curves: bordantes.slice(0, 10).map(capLine), speed: 0.5, on: false, glow: 0.9 });
  const somato = flow(kit, 30, 0.02, '#B0BEC5', { curves: bordantes.slice(4, 12).map((b) => new THREE.CatmullRomCurve3([endos[0] || b, b.clone().add(new THREE.Vector3(0, 0.1, 0.05)), b])), speed: 0.45, on: false, glow: 0.6 });
  const renew = flow(kit, 30, 0.025, '#B3E5FC', { curves: GX.map((gx) => new THREE.CatmullRomCurve3([new THREE.Vector3(gx * 1.2, BODY + 0.1, -0.1), new THREE.Vector3(gx * 1.8, NECK + 0.1, -0.12), new THREE.Vector3(gx * 2.2, TOP - 0.15, -0.1)])), speed: 0.25, on: false, glow: 0.6 });
  const bordanteSources = bordantes.map((p) => ({ curve: new THREE.CatmullRomCurve3([p.clone(), p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: 0.16, dir: () => new THREE.Vector3(p.x > 0 ? -1 : 1, 0.6, 0.4) }));
  let show = null, mucusTo = 0.05, hclRate = 1;

  return {
    view: { pos: [0.9, 0.25, 5.6], target: [0, 0.0, 0] },
    limits: { minDistance: 0.6, maxDistance: 7 },
    views: {
      f_endocrines: { pos: [0.35, -0.75, 1.6], target: [0, -0.8, 0] },
      f_principales: { pos: [0.4, -0.6, 1.8], target: [0, -0.7, 0] },
      f_collet: { pos: [0.35, 0.75, 1.6], target: [0, 0.65, 0] },
    },
    anchors: {
      f_surface: [-0.85, TOP + 0.02, 0.1], f_crypte: [0.0, TOP - 0.25, 0.1], f_collet: [GX[1] + 0.05, NECK - 0.15, 0.12],
      f_bordantes: [GX[0] - 0.12, 0.05, 0.12], f_principales: [GX[1] + 0.08, -0.85, 0.12], f_endocrines: endos[0] ? endos[0].toArray() : [0, -1, 0],
      f_chorion: [0.62, 0.55, -0.15], f_mm: [0.0, FLOOR - 0.12, 0.25],
    },
    mech(id, s) {
      show = id === 'gastrique' ? s : null;
      mucusTo = show === 'mucus' ? 0.16 : 0.05;
      pepsin.on = show === 'pepsinogene' || show === 'pepsine';
      hcl.sources = ['hcl', 'pepsine', 'gastrine', 'somatostatine'].includes(show) ? bordanteSources : [];
      fi.sources = show === 'hcl' ? bordanteSources : [];
      mucusOut.sources = show === 'mucus' ? [{ curve: new THREE.CatmullRomCurve3([new THREE.Vector3(-1.1, TOP, 0), new THREE.Vector3(1.1, TOP, 0)]), a: 0, b: 1, out: 1, reach: 0.18, dir: () => new THREE.Vector3(0, 1, 0.2) }] : [];
      gastrin.on = show === 'gastrine';
      somato.on = show === 'somatostatine';
      renew.on = show === 'renouvellement';
      hclRate = show === 'gastrine' ? 1 : show === 'somatostatine' ? 0.15 : 0.6;
    },
    tick(dt, t) {
      mucus.scale.y = approach(mucus.scale.y, mucusTo / 0.05, dt * 2);
      hcl.rate = hclRate;
      pepsin.tick(dt); hcl.tick(dt); fi.tick(dt); mucusOut.tick(dt); gastrin.tick(dt); somato.tick(dt); renew.tick(dt);
      // Pepsinogen becomes pepsin once it has passed the parietal cells.
      if (pepsin.on) {
        const im = pepsin.im;
        const m = new THREE.Matrix4(), p = new THREE.Vector3();
        for (let i = 0; i < im.count; i++) {
          im.getMatrixAt(i, m); p.setFromMatrixPosition(m);
          im.setColorAt(i, show === 'pepsine' && p.y > 0.1 ? activeColor : pepsinColor);
        }
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
      kinds.bordante.im.material.emissiveIntensity = show === 'somatostatine' ? 0.0 : show === 'gastrine' || show === 'hcl' ? 0.3 + 0.25 * Math.sin(t * 6) : 0.04;
      kinds.collet.im.material.emissiveIntensity = show === 'renouvellement' ? 0.3 + 0.3 * Math.sin(t * 7) : 0.04;
    },
    legend(id, s) {
      if (id !== 'gastrique') return null;
      const L = [];
      if (s === 'mucus') L.push(['#FFFFFF', 'Mucus']);
      if (s === 'pepsinogene' || s === 'pepsine') L.push(['#7E57C2', 'Pepsinogène']);
      if (s === 'pepsine') L.push(['#FF4081', 'Pepsine']);
      if (['hcl', 'pepsine', 'gastrine', 'somatostatine'].includes(s)) L.push(['#FF7043', 'HCl']);
      if (s === 'hcl') L.push(['#66BB6A', 'Facteur intrinsèque']);
      if (s === 'gastrine') L.push(['#FFD54F', 'Gastrine (par le sang)']);
      if (s === 'somatostatine') L.push(['#B0BEC5', 'Somatostatine']);
      if (s === 'renouvellement') L.push(['#B3E5FC', 'Cellules nouvelles']);
      return L;
    },
  };
}

// =========================================== LA VILLOSITÉ (×400)

export function villosite(kit) {
  const { THREE } = kit;
  const H = 1.7, RB = 0.3, RT = 0.24;
  const rnd = (i) => { const x = Math.sin(i * 39.3467) * 43758.5453; return x - Math.floor(x); };
  const d = dummyOf(THREE);
  const villus = new THREE.Group();
  kit.root.add(villus);

  // ---- the floor: mucosa between the villi, the muscularis mucosae under it
  {
    // A back wall, so the crypts in front of it are seen whole.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.95), kit.mat('v_chorion', '#F3D3CA', { rough: 0.9, coat: 0 }));
    floor.position.set(0, -0.47, -0.32);
    kit.add('v_chorion', floor);
    const mm = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.0), kit.mat(null, C.mm, { rough: 0.6 }));
    mm.position.set(0, -0.96, -0.3);
    kit.add(null, mm);
  }

  // ---- inside the villus: chorion, capillaries, chyliferous vessel, Brücke
  {
    const core = swept(kit, 'v_chorion', [[0, 0, 0], [0, H * 0.5, 0], [0, H - 0.02, 0]], (t) => (RB - 0.075) - (RB - RT) * t - (t > 0.9 ? (t - 0.9) * 1.4 : 0), '#F8E3DC', { opacity: 0.5, transparent: true, rough: 0.9, parent: villus });
    core.mesh.renderOrder = 1;
  }
  const chyl = tube(kit, 'v_chylifere', [[0, -0.85, -0.05], [0, -0.3, 0], [0, 0.6, 0], [0, H - 0.2, 0]], 0.05, C.chyle, { rough: 0.3, coat: 0.7, opacity: 0.85, parent: villus });
  const capCurves = [];
  {
    const am = kit.mat('v_chorion', C.cap, { rough: 0.35, coat: 0.6 });
    const vm = kit.mat('v_chorion', '#5C6BC0', { rough: 0.35, coat: 0.6 });
    for (let k = 0; k < 4; k++) {
      const a0 = Math.PI + 0.3 + k * 0.75;
      const up = Array.from({ length: 14 }, (_, i) => { const y = -0.05 + (i / 13) * (H - 0.15); const r = 0.17 - 0.03 * (y / H); const a = a0 + 0.25 * Math.sin(i * 0.9); return [r * Math.cos(a), y, r * Math.sin(a)]; });
      const t = tube(kit, 'v_chorion', up, 0.014, null, { material: k % 2 ? vm : am, parent: villus, seg: 80, radial: 6 });
      capCurves.push(t.curve);
    }
    const bm = kit.mat('v_brucke', C.brucke, { rough: 0.5 });
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + 0.35 + k * 0.6;
      tube(kit, 'v_brucke', [[0.085 * Math.cos(a), -0.1, 0.085 * Math.sin(a)], [0.08 * Math.cos(a), H * 0.5, 0.08 * Math.sin(a)], [0.07 * Math.cos(a), H - 0.25, 0.07 * Math.sin(a)]], 0.01, null, { material: bm, parent: villus, seg: 40, radial: 5 });
    }
  }

  // ---- the epithelium: enterocytes with their brush border, goblet cells, M cells
  const cell = new RoundedBoxGeometry(0.06, 0.06, 0.16, 2, 0.018);
  const brushG = new THREE.BoxGeometry(0.06, 0.06, 0.012);
  const goblet = (() => {
    const prof = []; for (let i = 0; i <= 12; i++) { const y = i / 12; prof.push(new THREE.Vector2(0.012 + 0.03 * Math.sin(Math.PI * Math.min(1, y * 1.1)) * (y > 0.3 ? 1 : 0.4), y * 0.16)); }
    const g = new THREE.LatheGeometry(prof, 12); g.rotateX(Math.PI / 2); return g;
  })();
  const slots = [];
  const NU = 22, NT = 12;
  for (let i = 0; i < NU; i++) for (let j = 0; j <= NT; j++) slots.push({ u: (i + 0.5) / NU, th: Math.PI + (j / NT) * Math.PI, i, j });
  const kindOf = (s, k) => {
    const r = rnd(k + 1);
    if (s.u < 0.18 && (k === 14 || k === 40)) return 'm';
    if (r < 0.12) return 'goblet';
    if (r < 0.15) return 'sed';
    return 'ent';
  };
  const lists = { ent: [], goblet: [], m: [], sed: [] };
  slots.forEach((s, k) => lists[kindOf(s, k)].push(s));
  const ims = {
    ent: swarm(kit, 'v_enterocytes', lists.ent.length, cell, C.enterocyte, { glow: 0.03, parent: villus }),
    brush: swarm(kit, 'v_enterocytes', lists.ent.length, brushG, C.brush, { glow: 0.3, parent: villus }),
    goblet: swarm(kit, 'v_caliciformes', lists.goblet.length, goblet, C.goblet, { glow: 0.1, parent: villus }),
    m: swarm(kit, 'v_m', lists.m.length, cell, C.mcell, { glow: 0.15, parent: villus }),
    sed: swarm(kit, 'v_sed', lists.sed.length, cell, C.endo, { glow: 0.2, parent: villus }),
  };
  const surf = (u, th) => {
    const y = u * (H - 0.18);
    const r = RB - (RB - RT) * u;
    return { p: new THREE.Vector3(r * Math.cos(th), y, r * Math.sin(th)), n: new THREE.Vector3(Math.cos(th), 0, Math.sin(th)) };
  };
  let shift = 0;
  const placeCells = () => {
    const doList = (list, im, extra, sink = 0.08) => list.forEach((s, i) => {
      const u = (s.u + shift) % 1;
      const { p, n } = surf(u, s.th);
      d.position.copy(p).addScaledVector(n, -sink);
      d.lookAt(p.clone().addScaledVector(n, 1));
      d.scale.setScalar(u > 0.95 ? (1 - u) * 20 : u < 0.03 ? u * 33 : 1);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      if (extra) {
        d.position.copy(p).addScaledVector(n, 0.006);
        d.updateMatrix();
        extra.setMatrixAt(i, d.matrix);
      }
    });
    doList(lists.ent, ims.ent, ims.brush);
    doList(lists.goblet, ims.goblet, null, 0.15);
    doList(lists.m, ims.m);
    doList(lists.sed, ims.sed);
    Object.values(ims).forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  };
  placeCells();
  // The tip, and a faint front half so the villus reads as a finger.
  {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(RT + 0.005, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat('v_enterocytes', C.enterocyte, { rough: 0.6 }));
    cap.position.y = H - 0.18;
    kit.add('v_enterocytes', cap, villus);
    const front = swept(kit, null, [[0, 0, 0], [0, (H - 0.18) / 2, 0], [0, H - 0.18, 0]], (t) => RB - (RB - RT) * t + 0.005, '#F3B9A5', { opacity: 0.18, transparent: true, side: THREE.DoubleSide, parent: villus });
    front.mesh.renderOrder = 3;
  }

  // ---- neighbouring villi, plain
  for (const x of [-0.95, 0.95]) {
    swept(kit, null, [[x, -0.02, -0.25], [x, 0.7, -0.25], [x, 1.35, -0.25]], (t) => 0.26 - 0.06 * t, C.villus, { rough: 0.6, coat: 0.3 });
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat(null, C.villus, { rough: 0.6 }));
    c.position.set(x, 1.35, -0.25);
    kit.add(null, c);
  }

  // ---- the crypts of Lieberkühn between the villi
  const crypt = { cells: [], paneth: [], indiff: [], sed: [] };
  const CX = [-0.48, 0.48];
  const gran = [];
  for (const cx of CX) {
    for (let y = -0.1; y > -0.88; y -= 0.07) {
      for (let k = 0; k <= 6; k++) {
        const a = Math.PI + (k / 6) * Math.PI;
        const axis = new THREE.Vector3(cx, y, -0.05);
        const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        const p = axis.clone().addScaledVector(dir, 0.11);
        const entry = { p, axis };
        if (y < -0.72) { crypt.paneth.push(entry); gran.push(p.clone().lerp(axis, 0.45)); }
        else if (y > -0.3) crypt.indiff.push(entry);
        else if (rnd(k + y * 100) < 0.12) crypt.sed.push(entry);
        else crypt.cells.push(entry);
      }
    }
  }
  const cryptCell = new RoundedBoxGeometry(0.06, 0.06, 0.1, 2, 0.015);
  const cryptIm = (list, part, color) => {
    const im = swarm(kit, part, list.length, cryptCell, color, { glow: 0.04 });
    list.forEach((c, i) => { d.position.copy(c.p); d.lookAt(c.axis); d.scale.setScalar(1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    return im;
  };
  cryptIm(crypt.cells, 'v_lieberkuhn', '#F1B7A2');
  cryptIm(crypt.indiff, 'v_indiff', C.indiff);
  cryptIm(crypt.sed, 'v_sed', C.endo);
  const panethIm = cryptIm(crypt.paneth, 'v_paneth', C.paneth);
  const granIm = swarm(kit, 'v_paneth', gran.length, new THREE.SphereGeometry(0.016, 8, 6), '#FF5252', { glow: 0.7 });
  gran.forEach((p, i) => { d.position.copy(p); d.scale.setScalar(1); d.updateMatrix(); granIm.setMatrixAt(i, d.matrix); });

  // ---- what moves
  const lumenDrop = exchange(kit, 70, 0.02, '#FFD54F', { glow: 0.7 });
  const blood = flow(kit, 60, 0.018, '#FF8A80', { curves: capCurves, speed: 0.4, on: false, glow: 0.7 });
  const lymph = flow(kit, 40, 0.024, '#FFFFFF', { curves: [new THREE.CatmullRomCurve3([...chyl.curve.getPoints(20)].reverse())], speed: 0.3, on: false, glow: 0.8 });
  const antigen = exchange(kit, 30, 0.022, '#76FF03', { glow: 0.9 });
  const defens = exchange(kit, 40, 0.016, '#FF5252', { glow: 0.9 });
  const hormone = exchange(kit, 40, 0.022, '#FFD54F', { glow: 0.9 });
  const hormoneColor = { cck: '#FFD54F', gip: '#4DD0E1', secretine: '#AED581' };
  const villusSources = (u0, u1) => [0, 1, 2, 3, 4, 5].map((k) => {
    const th = Math.PI + 0.3 + k * 0.5;
    const pts = [surf(u0, th).p, surf((u0 + u1) / 2, th).p, surf(u1, th).p];
    return { curve: new THREE.CatmullRomCurve3(pts), a: 0, b: 1, out: -1, reach: 0.3, dir: () => new THREE.Vector3(Math.cos(th), 0.1, Math.sin(th)) };
  });
  const mSources = lists.m.map((s) => { const { p, n } = surf(s.u, s.th); return { curve: new THREE.CatmullRomCurve3([p, p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: -1, reach: 0.35, dir: () => n.clone().add(new THREE.Vector3(0, 0.2, 0.3)) }; });
  const panethSources = crypt.paneth.map((c) => ({ curve: new THREE.CatmullRomCurve3([c.p, c.p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: 0.12, dir: () => c.axis.clone().sub(c.p).add(new THREE.Vector3(0, 0.3, 0)) }));
  const sedSources = [...crypt.sed, ...lists.sed.slice(0, 6).map((s) => { const q = surf(s.u, s.th); return { p: q.p, axis: q.p.clone().addScaledVector(q.n, -1) }; })]
    .map((c) => ({ curve: new THREE.CatmullRomCurve3([c.p, c.p.clone().add(new THREE.Vector3(0, 0.001, 0))]), a: 0, b: 1, out: 1, reach: 0.25, dir: () => c.p.clone().sub(c.axis).negate().add(new THREE.Vector3(0, -0.2, 0)) }));

  let show = null, beat = 0;
  return {
    view: { pos: [0.7, 0.6, 5.0], target: [0, 0.35, 0] },
    limits: { minDistance: 0.5, maxDistance: 7 },
    views: {
      v_paneth: { pos: [0.6, -0.55, 1.6], target: [0.25, -0.75, 0] },
      v_indiff: { pos: [0.6, -0.1, 1.6], target: [0.25, -0.25, 0] },
      v_lieberkuhn: { pos: [0.7, -0.35, 1.9], target: [0.3, -0.5, 0] },
    },
    anchors: {
      v_enterocytes: surf(0.62, Math.PI + 0.2).p.toArray(), v_caliciformes: surf(0.45, 1.75 * Math.PI).p.toArray(),
      v_m: lists.m[0] ? surf(lists.m[0].u, lists.m[0].th).p.toArray() : [0, 0.2, 0], v_chylifere: [0, 1.0, 0.06],
      v_chorion: [0.12, 0.45, 0.12], v_brucke: [-0.08, 1.25, 0.05], v_lieberkuhn: [CX[1] + 0.12, -0.5, 0.1],
      v_paneth: [CX[0], -0.82, 0.12], v_indiff: [CX[0] - 0.12, -0.18, 0.1], v_sed: crypt.sed[0] ? crypt.sed[0].p.toArray() : [0.5, -0.5, 0],
    },
    mech(id, s) {
      show = id ? s : null;
      lumenDrop.sources = show === 'absorption' ? villusSources(0.15, 0.95) : [];
      blood.on = show === 'capillaires' || ['cck', 'gip', 'secretine'].includes(show);
      lymph.on = show === 'chylifere' || show === 'brucke';
      antigen.sources = show === 'antigenes' ? mSources : [];
      defens.sources = show === 'paneth' ? panethSources : [];
      hormone.sources = ['cck', 'gip', 'secretine'].includes(show) ? sedSources : [];
      if (hormoneColor[show]) { hormone.im?.material?.color?.set?.(hormoneColor[show]); }
    },
    tick(dt, t) {
      // Brücke: the villus shortens and lengthens, pumping the lymph.
      beat = show === 'brucke' ? approach(beat, 1, dt * 2) : approach(beat, 0, dt * 2);
      villus.scale.y = 1 - 0.14 * beat * (0.5 + 0.5 * Math.sin(t * 2.4));
      lymph.speed = show === 'brucke' ? 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.4)) : 0.3;
      // Renewal: the epithelium climbs from the crypt to the tip.
      if (show === 'renouvellement') { shift = (shift + dt * 0.03) % 1; placeCells(); }
      lumenDrop.tick(dt); blood.tick(dt); lymph.tick(dt); antigen.tick(dt); defens.tick(dt); hormone.tick(dt);
      panethIm.material.emissiveIntensity = show === 'paneth' ? 0.3 + 0.3 * Math.sin(t * 6) : 0.04;
    },
    legend(id, s) {
      if (!id) return null;
      const L = [];
      if (s === 'absorption') L.push(['#FFD54F', 'Produits de la digestion']);
      if (s === 'capillaires') L.push(['#FF8A80', 'Sang']);
      if (s === 'chylifere' || s === 'brucke') L.push(['#FFFFFF', 'Lymphe']);
      if (s === 'antigenes') L.push(['#76FF03', 'Antigènes']);
      if (s === 'paneth') L.push(['#FF5252', 'Lysozyme, défensines']);
      if (s === 'renouvellement') L.push([C.indiff, 'Cellules indifférenciées']);
      if (s === 'cck') L.push([hormoneColor.cck, 'CCK']);
      if (s === 'gip') L.push([hormoneColor.gip, 'GIP']);
      if (s === 'secretine') L.push([hormoneColor.secretine, 'Sécrétine']);
      return L;
    },
  };
}

export const SCENES = { tube: tube_, paroi, fundique, villosite };
