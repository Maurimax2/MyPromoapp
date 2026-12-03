// What the tissue labs (PCEM1) build with: cells as instanced boxes with a
// violet nucleus on the cut face, an epithelium's bed (basement membrane,
// chorion, a capillary), a registry that puts each name on the variant shown.
// Coloured like a section stained with hemalun-eosin.

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tube, dummyOf } from './common.js';

export const rnd = (i) => { const x = Math.sin(i * 91.17) * 43758.5453; return x - Math.floor(x); };
export const C = {
  cyto: '#F4B6C4', cytoDeep: '#E99AAE', nucleus: '#5B4B9A', basale: '#B994D6', chorion: '#F6DCCF',
  fibre: '#EBB9A2', blood: '#E53935', vein: '#5C6BC0', mucus: '#A9CDEB', keratin: '#EAD29A',
  zymogen: '#F57C3A', bile: '#43A047', colloid: '#F3A77A', endo: '#E8E2F4',
};

// Every scene registers what it draws by variant, so a name is put on the
// structure in the variant on show, not between all of them.
export function registry(kit) {
  const { THREE } = kit;
  const reg = {};
  const api = {
    put(v, part, obj, parent) {
      kit.add(part, obj, parent);
      if (part) ((reg[v] ??= {})[part] ??= []).push(obj);
      return obj;
    },
    /** Registers what is already on stage (a tube adds itself). */
    track(v, part, obj) { ((reg[v] ??= {})[part] ??= []).push(obj); return obj; },
    /** Each part's point, on the front of what it is in that variant. */
    anchors(current, front = true) {
      kit.root.updateMatrixWorld(true);
      const at = {};
      for (const [v, ps] of Object.entries(reg)) {
        at[v] = {};
        for (const [p, objs] of Object.entries(ps)) {
          const b = new THREE.Box3();
          objs.forEach((o) => b.expandByObject(o));
          const c = b.getCenter(new THREE.Vector3());
          if (front) c.z = b.max.z;
          at[v][p] = c;
        }
      }
      const out = {};
      const ids = new Set(Object.values(at).flatMap((x) => Object.keys(x)));
      for (const id of ids) {
        Object.defineProperty(out, id, { enumerable: true, get: () => at[current()]?.[id] || at.all?.[id] || null });
      }
      return out;
    },
  };
  return api;
}

/** Many cells as one instanced mesh, with a violet nucleus on each cut face. */
export function cells(kit, R, v, part, parent, list, o = {}) {
  const { THREE } = kit;
  const d = dummyOf(THREE);
  const geo = o.geo || new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
  const im = new THREE.InstancedMesh(geo, kit.mat(part, o.color || C.cyto, { rough: 0.6, coat: 0.2, ...(o.mat || {}) }), list.length);
  list.forEach((c, i) => {
    d.position.set(...c.p); d.scale.set(...c.s); d.rotation.set(...(c.r || [0, 0, 0]));
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  R.put(v, part, im, parent);
  const nuc = list.filter((c) => c.n);
  if (nuc.length) {
    const nm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), kit.mat(o.nucleusPart || part, C.nucleus, { rough: 0.5, coat: 0.3 }), nuc.length);
    nuc.forEach((c, i) => {
      d.position.set(...c.n.p); d.scale.set(...c.n.s); d.rotation.set(0, 0, c.n.r || 0);
      d.updateMatrix(); nm.setMatrixAt(i, d.matrix);
    });
    R.put(v, o.nucleusPart || part, nm, parent);
  }
  return im;
}

/** The basement membrane and the chorion under it, with a capillary. */
export function bed(kit, R, { w = 3.4, dp = 1.8, depth = 1.0, cap = true, part = 'r_chorion', basale = 'r_basale', capPart = 'r_capillaire', v = 'all', parent } = {}) {
  const { THREE } = kit;
  const ch = new THREE.Mesh(new RoundedBoxGeometry(w, depth, dp, 2, 0.04), kit.mat(part, C.chorion, { rough: 0.8, coat: 0.05 }));
  ch.position.set(0, -0.03 - depth / 2, 0);
  R.put(v, part, ch, parent);
  // A few collagen fibres on the cut face, so the chorion reads as tissue.
  const fm = kit.mat(part, C.fibre, { rough: 0.7 });
  for (let k = 0; k < 6; k++) {
    const y = -0.18 - k * (depth - 0.25) / 6;
    tube(kit, part, Array.from({ length: 7 }, (_, i) => [-w / 2 + 0.1 + i * (w - 0.2) / 6, y + 0.04 * Math.sin(i * 1.7 + k), dp / 2 + 0.004]), 0.012, null, { material: fm, seg: 40, radial: 5, parent });
  }
  if (basale) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, dp), kit.mat(basale, C.basale, { rough: 0.4, coat: 0.5 }));
    b.position.set(0, -0.018, 0);
    R.put(v, basale, b, parent);
  }
  let curve = null;
  if (cap) {
    const t = tube(kit, capPart, [[-w / 2, -0.42, dp / 2 - 0.25], [-0.6, -0.36, dp / 2 - 0.2], [0.4, -0.46, dp / 2 - 0.22], [w / 2, -0.4, dp / 2 - 0.26]], 0.07, C.blood, { rough: 0.35, coat: 0.6, opacity: 0.85, parent });
    R.track(v, capPart, t.mesh);
    curve = t.curve;
  }
  return { chorion: ch, curve };
}

/** A grid of positions on the epithelium's surface: cols along x, rows along z. */
export const grid = (cols, rows, w, dp, f) => {
  const out = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + (i + 0.5) * (w / cols), z = -dp / 2 + (j + 0.5) * (dp / rows);
    out.push(f(x, z, i, j, j === rows - 1));
  }
  return out.filter(Boolean);
};
