// What every scene of the histology lab builds with: tubes, swarms of
// particles that run along a curve or cross a wall, words on the scene.
// Used by lib/histo/scenes/*.

export const ease = (x) => x * x * (3 - 2 * x);
export const approach = (a, b, k) => a + (b - a) * Math.min(1, k);

/** A tube along points, as (part of) a part. */
export function tube(kit, part, pts, r, color, o = {}) {
  const { THREE } = kit;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const g = new THREE.TubeGeometry(curve, o.seg ?? Math.max(24, pts.length * 14), r, o.radial ?? 12, false);
  const m = new THREE.Mesh(g, o.material || kit.mat(part, color, o));
  kit.add(part, m, o.parent);
  return { mesh: m, curve };
}

/** Points along a stretch of a curve, for a tube over part of another. */
export const stretch = (curve, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(a + ((b - a) * i) / n).toArray());

/** Many copies of one small thing, moved every frame. */
export function swarm(kit, part, n, geo, color, o = {}) {
  const { THREE } = kit;
  const m = o.material || new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: o.glow ?? 0.35, roughness: 0.45,
    transparent: o.opacity != null, opacity: o.opacity ?? 1,
  });
  if (part && !o.material) kit.own(part, m);
  if (o.fx) m.userData.fx = true;
  const im = new THREE.InstancedMesh(geo, m, n);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  kit.add(part, im, o.parent);
  return im;
}

export const dummyOf = (THREE) => new THREE.Object3D();

/** A word written on the scene (a zone's name), always facing the camera. */
export function word(kit, text, pos, h = 0.12, color = '#ffffff') {
  const { THREE } = kit;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = '600 64px Alexandria, system-ui, sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 24;
  c.width = w; c.height = 92;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 12, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 0.85 }));
  s.scale.set((h * w) / 92, h, 1);
  s.position.set(...pos);
  s.renderOrder = 10;
  kit.add(null, s);
  return s;
}

/**
 * Particles running along curves — blood in a vessel, filtrate in a tube.
 * `curves` may change (a mechanism step switches which vessels flow).
 */
export function flow(kit, n, r, color, o = {}) {
  const { THREE } = kit;
  const im = swarm(kit, null, n, new THREE.SphereGeometry(r, 8, 6), color, { ...o, fx: true });
  const d = dummyOf(THREE);
  const state = Array.from({ length: n }, (_, i) => ({ c: i, t: Math.random() }));
  const api = {
    curves: o.curves || [],
    speed: o.speed ?? 0.25,
    on: o.on ?? true,
    density: 1,
    im,
    tick(dt) {
      const cs = api.curves;
      const shown = api.on && cs.length ? Math.round(n * api.density) : 0;
      for (let i = 0; i < n; i++) {
        const s = state[i];
        if (i >= shown) { d.scale.setScalar(0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); continue; }
        const c = cs[s.c % cs.length];
        const len = c.getLength ? c.getLength() : 1;
        s.t += (dt * api.speed) / Math.max(0.2, len);
        if (s.t > 1) { s.t -= 1; s.c = Math.floor(Math.random() * 1000); }
        d.position.copy(c.getPointAt(Math.min(1, s.t)));
        d.scale.setScalar(1);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}

/**
 * Particles leaving a tube through its wall (reabsorption) or entering it
 * (secretion): born on the wall, drifting outwards a short way, fading.
 */
export function exchange(kit, n, r, color, o = {}) {
  const { THREE } = kit;
  const im = swarm(kit, null, n, new THREE.SphereGeometry(r, 8, 6), color, { ...o, fx: true });
  const d = dummyOf(THREE);
  const ps = Array.from({ length: n }, () => ({ life: -Math.random() * 2, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  const api = {
    im,
    sources: [],   // { curve, a, b, out: +1 leaves / -1 enters, reach, dir? }
    rate: 1,
    tick(dt) {
      for (let i = 0; i < n; i++) {
        const q = ps[i];
        q.life += dt * (0.55 + 0.2 * (i % 3));
        if (q.life >= 1) {
          const srcs = api.sources;
          if (!srcs.length || Math.random() > api.rate) { q.life = -Math.random(); }
          else {
            const s = srcs[i % srcs.length];
            const t = s.a + Math.random() * (s.b - s.a);
            const at = s.curve.getPointAt(t);
            const tan = s.curve.getTangentAt(t);
            // Outwards: away from the tube's axis, in the plane of the drawing
            // and a little towards the viewer so it is seen leaving.
            let nrm;
            if (s.dir) nrm = s.dir(t, at).clone().normalize();
            else {
              nrm = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
              if (Math.random() < 0.5) nrm.negate();
              nrm.z += 0.35;
              nrm.normalize();
            }
            const reach = s.reach ?? 0.22;
            if (s.out > 0) { q.p.copy(at); q.v.copy(nrm).multiplyScalar(reach); }
            else { q.p.copy(at).addScaledVector(nrm, reach); q.v.copy(nrm).multiplyScalar(-reach); }
            q.life = 0;
          }
        }
        if (q.life < 0) { d.scale.setScalar(0); }
        else {
          d.position.copy(q.p).addScaledVector(q.v, ease(q.life));
          d.scale.setScalar(Math.sin(Math.PI * q.life) * 1.1 + 0.05);
        }
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}

/**
 * A tube whose radius changes along its length (radius(t), t from 0 to 1):
 * a stomach swelling from the cardia, a villus narrowing to its tip.
 */
export function swept(kit, part, pts, radius, color, o = {}) {
  const { THREE } = kit;
  const curve = Array.isArray(pts) ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal') : pts;
  const N = o.seg ?? 96, R = o.radial ?? 20;
  const fr = curve.computeFrenetFrames(N, false);
  const pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = curve.getPointAt(t), r = radius(t);
    for (let j = 0; j <= R; j++) {
      const a = (j / R) * Math.PI * 2;
      const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
      const rr = typeof r === 'function' ? r(a) : r;
      pos.push(c.x + n.x * rr, c.y + n.y * rr, c.z + n.z * rr);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) {
    const a = i * (R + 1) + j, b = a + R + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, o.material || kit.mat(part, color, o));
  kit.add(part, m, o.parent);
  return { mesh: m, curve };
}
