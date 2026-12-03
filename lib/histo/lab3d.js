// The histology lab's 3D stage: one scene at a time — the organ, a nephron, a
// corpuscle, the filtration barrier — each built from code by a scene builder
// (lib/histo/scenes/*), each structure in it a part the student can touch.
//
// What the engine does for every scene:
//   - a touch that did not move picks the part under the finger;
//   - the chosen part glows (nothing else is made see-through);
//   - names float over their parts when asked for, and are touchable too;
//   - «diving» into a part flies the camera into it and opens the next scene
//     coming out of it, so going from the kidney to the barrier feels like
//     turning the objective, not like changing pages;
//   - a mechanism step is handed to the scene, which animates it.
//
// A builder is `(kit) => scene`, where scene = { view, limits?, tick?(dt, t),
// mech?(id, step), param?(name, v), anchors?, dispose? }. It registers its
// parts through kit.part / kit.add so the engine can pick and light them.

import * as THREE from 'three';
import CameraControls from 'camera-controls';
import { studio, qualityTier } from '../anatomy/material.js';

CameraControls.install({ THREE });

const MAX_DPR = { high: 2, mid: 1.75, lite: 1.5 };
const SPIN = 7;   // seconds the model sways by itself when a level opens
const ACCENT = new THREE.Color('#FF7A2F');   // what a chosen structure turns

export function createLab(el, { onPick } = {}) {
  let dead = false;
  const tier = qualityTier();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR[tier]));
  renderer.setSize(el.clientWidth, el.clientHeight, false);
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const unstudio = studio(renderer, scene, tier);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa9b4c9, tier === 'lite' ? 2 : 0.95));
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  const rim = new THREE.DirectionalLight(0xbfe6ff, 0.55);
  rim.position.set(-3, 2, -4);
  scene.add(key, key.target, rim);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60);
  const controls = new CameraControls(camera, renderer.domElement);
  controls.smoothTime = 0.25;
  controls.draggingSmoothTime = 0.06;
  controls.dollyToCursor = true;
  controls.dollySpeed = 0.7;
  controls.restThreshold = 0.003;
  controls.mouseButtons.left = CameraControls.ACTION.ROTATE;
  controls.mouseButtons.right = CameraControls.ACTION.TRUCK;
  controls.mouseButtons.wheel = CameraControls.ACTION.DOLLY;
  controls.touches.one = CameraControls.ACTION.TOUCH_ROTATE;
  controls.touches.two = CameraControls.ACTION.TOUCH_DOLLY_TRUCK;
  controls.touches.three = CameraControls.ACTION.TOUCH_TRUCK;

  let cur = null;          // the scene on stage
  let parts = new Map();   // part id → { mats: Set, objs: [] }
  let pickables = [];
  let sel = null;
  let labels = null;       // { host, svg, names, els: Map, only: Set|null }
  // How much of the stage a side panel covers (x: + on the right, - on the
  // left; y: from the bottom): the picture slides away from it.
  let inset = { x: 0, y: 0 }, insetNow = { x: 0, y: 0 };
  // Opening a level, the model turns a little by itself until a finger takes it.
  let spin = 0;

  // ---------- the kit a builder builds with ----------
  const makeKit = (root) => {
    const kit = {
      THREE,
      root,
      tier,
      /** A material that belongs to a part: lighting the part lights it. */
      mat(part, color, o = {}) {
        const m = new THREE.MeshPhysicalMaterial({
          color,
          roughness: o.rough ?? 0.55,
          metalness: 0,
          clearcoat: o.coat ?? 0.25,
          clearcoatRoughness: 0.5,
          transparent: (o.opacity ?? 1) < 1 || !!o.transparent,
          opacity: o.opacity ?? 1,
          side: o.side ?? THREE.FrontSide,
          vertexColors: !!o.vertexColors,
          depthWrite: o.depthWrite ?? ((o.opacity ?? 1) >= 1),
          polygonOffset: o.offset != null,
          polygonOffsetFactor: o.offset ?? 0,
          polygonOffsetUnits: o.offset ?? 0,
          emissive: o.emissive ?? 0x000000,
        });
        m.userData.baseEmissive = m.emissive.clone();
        if (part) kit.own(part, m);
        return m;
      },
      own(part, m) {
        if (!m.userData.baseEmissive) m.userData.baseEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0);
        if (!parts.has(part)) parts.set(part, { mats: new Set(), objs: [] });
        parts.get(part).mats.add(m);
      },
      /** Puts an object on stage as (part of) a part; `part` null = scenery. */
      add(part, obj, parent = root) {
        parent.add(obj);
        // A group knows its part too: what is put in it later is found by
        // walking up from the mesh a finger hits.
        if (part) obj.userData.part = part;
        obj.traverse((o) => {
          if (!o.isMesh) return;
          if (part) {
            o.userData.part = part;
            pickables.push(o);
          }
        });
        if (part) {
          if (!parts.has(part)) parts.set(part, { mats: new Set(), objs: [] });
          parts.get(part).objs.push(obj);
        }
        return obj;
      },
    };
    return kit;
  };

  const disposeTree = (o) => o.traverse((x) => {
    x.geometry?.dispose?.();
    const ms = Array.isArray(x.material) ? x.material : x.material ? [x.material] : [];
    ms.forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
  });

  /** Where a part is, for its floating name: the scene says, or its box does. */
  const anchorOf = (id) => {
    const p = parts.get(id);
    // A part that is not on show has no name on screen either.
    if (p && p.objs.length && !p.objs.some((o) => isShown(o))) return null;
    const a = cur?.anchors?.[id];
    if (a) return Array.isArray(a) ? new THREE.Vector3(...a) : a;
    if (!p || !p.objs.length) return null;
    const box = new THREE.Box3();
    p.objs.forEach((o) => box.expandByObject(o));
    return box.getCenter(new THREE.Vector3());
  };

  // ---------- loading a scene ----------
  function load(builder, { arrive = false } = {}) {
    if (cur) {
      cur.dispose?.();
      scene.remove(cur.root);
      disposeTree(cur.root);
    }
    parts = new Map();
    pickables = [];
    sel = null;
    const root = new THREE.Group();
    scene.add(root);
    const built = builder(makeKit(root));
    cur = { ...built, root };
    const { pos, target } = cur.view;
    const l = cur.limits || {};
    controls.minDistance = l.minDistance ?? 0.3;
    controls.maxDistance = l.maxDistance ?? 12;
    // Every direction is allowed: a student turns a structure all the way round.
    controls.minPolarAngle = 0.001;
    controls.maxPolarAngle = Math.PI - 0.001;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    spin = SPIN;
    if (arrive) {
      // Coming out of the part we dived into: start close, pull back.
      const t = new THREE.Vector3(...target);
      const p = new THREE.Vector3(...pos);
      const near = t.clone().lerp(p, 0.12);
      controls.setLookAt(near.x, near.y, near.z, t.x, t.y, t.z, false);
      controls.setLookAt(p.x, p.y, p.z, t.x, t.y, t.z, true);
    } else {
      controls.setLookAt(...pos, ...target, false);
    }
    fit(false);
    if (labels) buildLabels();
  }

  function reset() {
    if (!cur) return;
    controls.setLookAt(...cur.view.pos, ...cur.view.target, true);
    fit(true);
  }

  // ---------- framing ----------
  // The views were set for an upright phone. Seen from the same place, the
  // model is measured on screen and the lens zoomed until it fills the
  // stage, whatever the stage's shape: a phone held sideways, an iPad, a
  // phone upright. Particles do not count.
  const probe = new THREE.PerspectiveCamera();
  const box = new THREE.Box3(), bb = new THREE.Box3(), corner = new THREE.Vector3();
  function fit(smooth = false) {
    if (!cur || !el.clientWidth || !el.clientHeight) return;
    box.makeEmpty();
    cur.root.updateMatrixWorld(true);
    cur.root.traverseVisible((o) => {
      if (!o.isMesh) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m?.userData?.fx || o.userData.nofit) return;
      if (o.isInstancedMesh) { o.computeBoundingBox(); bb.copy(o.boundingBox); } else {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bb.copy(o.geometry.boundingBox);
      }
      box.union(bb.applyMatrix4(o.matrixWorld));
    });
    if (box.isEmpty()) return;
    probe.fov = camera.fov; probe.aspect = el.clientWidth / el.clientHeight; probe.near = camera.near; probe.far = camera.far;
    probe.position.set(...cur.view.pos);
    probe.lookAt(...cur.view.target);
    probe.updateMatrixWorld(); probe.updateProjectionMatrix();
    let ex = 0, ey = 0;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(probe);
      if (corner.z > 1) continue;
      ex = Math.max(ex, Math.abs(corner.x)); ey = Math.max(ey, Math.abs(corner.y));
    }
    if (!ex || !ey) return;
    // A box's corners stand out past the model, so it may fill a little more.
    const z = Math.max(0.5, Math.min(3, Math.min(1.02 / ex, 1.02 / ey)));
    controls.zoomTo(z, smooth);
  }

  // ---------- the chosen part ----------
  /**
   * Everything but the chosen part turns see-through, so what was touched is
   * unmistakable. Particles (a mechanism's moving things) are left alone.
   */
  function ghost(id, level) {
    if (!cur) return;
    const keep = id && parts.has(id) ? parts.get(id).mats : null;
    cur.root.traverse((o) => {
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      ms.forEach((m) => {
        if (m.isSpriteMaterial || m.userData.fx) return;
        if (!m.userData.orig) m.userData.orig = { opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite };
        const o0 = m.userData.orig;
        if (!keep || keep.has(m)) {
          m.opacity = o0.opacity; m.transparent = o0.transparent; m.depthWrite = o0.depthWrite;
        } else {
          m.opacity = Math.min(o0.opacity, level); m.transparent = true; m.depthWrite = false;
        }
        m.needsUpdate = true;
      });
    });
  }

  function select(id, { fly = true, center = false, see = 0.16 } = {}) {
    sel = parts.has(id) || cur?.anchors?.[id] ? id : null;
    // The chosen part takes the accent colour itself (a glow added to a pale
    // tissue only washes it out to white); every other part gets its own back.
    for (const [pid, p] of parts) {
      p.mats.forEach((m) => {
        if (!m.userData.baseColor) m.userData.baseColor = m.color.clone();
        if (pid === sel) m.color.copy(ACCENT);
        else { m.color.copy(m.userData.baseColor); m.emissive.copy(m.userData.baseEmissive); }
      });
    }
    ghost(sel && parts.has(sel) ? sel : null, see);
    if (sel) spin = 0;
    if (labels) labels.els.forEach((e, k) => e.classList.toggle('on', k === sel));
    if (!sel || !fly) return;
    const v = cur.views?.[sel];
    if (v) { controls.setLookAt(...v.pos, ...v.target, true); return; }
    // A mechanism's step brings what it is about to the middle of the view.
    const a = center && anchorOf(sel);
    if (a) controls.moveTo(a.x, a.y, a.z, true);
  }

  /** Flies into a part before the next scene opens. */
  async function dive(id) {
    const a = anchorOf(id);
    if (!a) return;
    const p = camera.position.clone();
    const to = a.clone().lerp(p, 0.08);
    // Not to rest: the next scene takes over as soon as we are well inside.
    await Promise.race([controls.setLookAt(to.x, to.y, to.z, a.x, a.y, a.z, true), new Promise((r) => setTimeout(r, 650))]);
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster();
  let down = null;
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; spin = 0; };
  const onUp = (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 450;
    down = null;
    if (moved > 7 || !quick || !cur) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const hits = ray.intersectObject(cur.root, true).filter((h) => h.object.isMesh && isShown(h.object));
    let id = null;
    // A see-through shell (a lung over its bronchi) lets the tap through to
    // what is solid inside it; only when nothing solid is hit does it count.
    const solid = (h) => { const m = Array.isArray(h.object.material) ? h.object.material[h.face?.materialIndex ?? 0] : h.object.material; return !m || m.opacity >= 0.5; };
    hits.sort((a, b) => (solid(b) ? 1 : 0) - (solid(a) ? 1 : 0) || a.distance - b.distance);
    for (const h of hits) {
      let pid = null;
      for (let x = h.object; x && x !== cur.root && !pid; x = x.parent) {
        const g = x.userData.groupParts;
        pid = g ? g[h.face?.materialIndex ?? 0] : x.userData.part || null;
      }
      if (pid) { id = pid; break; }
    }
    onPick?.(id);
  };
  const isShown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  // ---------- names, in columns at the sides, a line to each place ----------
  // The way a plate in a book sets them: a name printed where it lands covers
  // the thing it names. Each name goes to the side its structure is on (or,
  // with a panel open, to the side the panel leaves free), stacked so none
  // overlap, with a line and a dot to where it points.
  const SVGNS = 'http://www.w3.org/2000/svg';
  function buildLabels() {
    if (!labels) return;
    labels.host.textContent = '';
    labels.svg = document.createElementNS(SVGNS, 'svg');
    labels.svg.setAttribute('class', 'hl-lines');
    labels.host.appendChild(labels.svg);
    labels.els = new Map();
    for (const id of new Set([...parts.keys(), ...Object.keys(cur?.anchors || {})])) {
      const name = labels.names[id];
      if (!name) continue;
      const btn = document.createElement('button');
      btn.className = 'hl-label';
      btn.dir = 'ltr';
      btn.textContent = name;
      btn.onclick = () => onPick?.(id);
      labels.host.appendChild(btn);
      const line = document.createElementNS(SVGNS, 'line');
      const dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('r', '3.5');
      labels.svg.appendChild(line);
      labels.svg.appendChild(dot);
      btn._line = line; btn._dot = dot;
      if (id === sel) btn.classList.add('on');
      labels.els.set(id, btn);
    }
  }
  function showLabels(host, names) {
    if (!host) { if (labels) labels.host.textContent = ''; labels = null; return; }
    labels = { host, names, els: new Map(), only: labels?.only || null };
    buildLabels();
  }
  /** Only these names (a mechanism's step), or all of them (null). */
  function labelsOnly(ids) { if (labels) labels.only = ids ? new Set(ids) : null; }
  const v3 = new THREE.Vector3();
  const hideLabel = (btn) => { btn.style.display = 'none'; btn._line.style.display = 'none'; btn._dot.style.display = 'none'; };
  function placeLabels() {
    if (!labels) return;
    const W = el.clientWidth, H = el.clientHeight;
    const M = 8, GAP = 4;
    const cols = { l: [], r: [] };
    for (const [id, btn] of labels.els) {
      const a = (!labels.only || labels.only.has(id)) ? anchorOf(id) : null;
      if (!a) { hideLabel(btn); continue; }
      v3.copy(a).project(camera);
      if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { hideLabel(btn); continue; }
      btn.style.display = '';
      const ax = ((v3.x + 1) / 2) * W, ay = ((1 - v3.y) / 2) * H;
      // A panel on one side sends every name to the other.
      const side = insetNow.x > 20 ? 'l' : insetNow.x < -20 ? 'r' : ax < W / 2 ? 'l' : 'r';
      cols[side].push({ btn, ax, ay, y: ay });
    }
    const usable = W - Math.abs(insetNow.x);
    const mw = Math.round(usable * 0.44);
    for (const list of Object.values(cols)) for (const it of list) {
      if (it.btn._mw !== mw) { it.btn.style.maxWidth = mw + 'px'; it.btn._mw = mw; it.btn._w = it.btn.offsetWidth; it.btn._h = it.btn.offsetHeight; }
    }
    for (const [side, list] of Object.entries(cols)) {
      list.sort((p, q) => p.ay - q.ay);
      // Stack: each name near its point, never overlapping, inside the stage.
      let y = M;
      for (const it of list) { it.y = Math.max(it.ay - it.btn._h / 2, y); y = it.y + it.btn._h + GAP; }
      let over = y - GAP - (H - M);
      if (over > 0) {
        // Too low: push the column up as one, but not above the top.
        const shift = Math.min(over, list.length ? list[0].y - M : 0);
        list.forEach((it) => { it.y -= shift; });
      }
      for (const it of list) {
        const w = it.btn._w;
        const x = side === 'l' ? (insetNow.x < -20 ? -insetNow.x : 0) + M : W - (insetNow.x > 20 ? insetNow.x : 0) - M - w;
        it.btn.style.transform = 'translate(' + x + 'px, ' + it.y + 'px)';
        const lx = side === 'l' ? x + w : x, ly = it.y + it.btn._h / 2;
        it.btn._line.setAttribute('x1', lx); it.btn._line.setAttribute('y1', ly);
        it.btn._line.setAttribute('x2', it.ax); it.btn._line.setAttribute('y2', it.ay);
        it.btn._dot.setAttribute('cx', it.ax); it.btn._dot.setAttribute('cy', it.ay);
        it.btn._line.style.display = ''; it.btn._dot.style.display = '';
        const on = it.btn.classList.contains('on') ? 'on' : '';
        it.btn._line.setAttribute('class', on); it.btn._dot.setAttribute('class', on);
      }
    }
  }

  // ---------- the loop ----------
  const clock = new THREE.Clock();
  let time = 0;
  const loop = () => {
    if (dead) return;
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    if (spin > 0) {
      // A slow sway, not a merry-go-round: enough to show it is in 3D.
      const t0 = SPIN - spin;
      spin = Math.max(0, spin - dt);
      const t1 = SPIN - spin;
      controls.rotate(0.35 * (Math.sin(t1 * 0.8) - Math.sin(t0 * 0.8)), 0.06 * (Math.sin(t1 * 0.5) - Math.sin(t0 * 0.5)), false);
    }
    controls.update(dt);
    if (Math.abs(insetNow.x - inset.x) > 0.5 || Math.abs(insetNow.y - inset.y) > 0.5) {
      insetNow.x += (inset.x - insetNow.x) * Math.min(1, dt * 8);
      insetNow.y += (inset.y - insetNow.y) * Math.min(1, dt * 8);
      const w = el.clientWidth, h = el.clientHeight;
      if (Math.abs(insetNow.x) < 0.5 && Math.abs(insetNow.y) < 0.5) camera.clearViewOffset();
      else camera.setViewOffset(w, h, insetNow.x / 2, insetNow.y / 2, w, h);
    }
    key.position.copy(camera.position).add(new THREE.Vector3(1.5, 2.5, 1).multiplyScalar(0.6));
    key.target.position.copy(controls.getTarget(new THREE.Vector3()));
    cur?.tick?.(dt, time);
    if (sel && parts.has(sel)) {
      // The chosen part takes the accent colour, pulsing: unmistakable on any tissue.
      const k = 0.12 + 0.12 * Math.sin(time * 3.5);
      parts.get(sel).mats.forEach((m) => m.emissive.copy(ACCENT).multiplyScalar(k));
    }
    renderer.render(scene, camera);
    placeLabels();
  };
  loop();

  const ro = new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit(true);
  });
  ro.observe(el);
  camera.aspect = (el.clientWidth || 1) / (el.clientHeight || 1);
  camera.updateProjectionMatrix();

  if (new URLSearchParams(location.search).has('debug3d')) window.__mpLab = { THREE, renderer, camera, controls, scene, get cur() { return cur; } };

  return {
    load,
    reset,
    select,
    dive,
    showLabels,
    mech: (id, step) => cur?.mech?.(id, step),
    param(name, v) { cur?.param?.(name, v); if (name === 'variant') fit(true); },
    legend: (id, show) => cur?.legend?.(id, show) || null,
    inset(v) { inset = typeof v === 'number' ? { x: 0, y: Math.max(0, v) } : { x: v?.x || 0, y: Math.max(0, v?.y || 0) }; },
    labelsOnly,
    stopSpin() { spin = 0; },
    dispose() {
      dead = true;
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      if (cur) { cur.dispose?.(); disposeTree(cur.root); }
      controls.dispose();
      unstudio();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
