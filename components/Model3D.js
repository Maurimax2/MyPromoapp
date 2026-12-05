'use client';

// A model on screen: turn it, pinch it, tap a bone to be told its name.
//
// Geometry arrives as one file — positions, normals and indices laid out the
// way the GPU wants them — so nothing here parses anything. The buffer is
// sliced and handed over.
//
// Two things are deliberate. Bitmaps and buffers are freed on the way out,
// for the same reason the file viewer only keeps a window of drawn pages: a
// student moves between screens all day and a phone does not forgive a leak.
// And the device pixel ratio is capped, because a retina tablet asked for
// four times the pixels will render a skull at a slideshow.

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Icon from '@/components/Icon';
import { CREDIT, boneOf, bundleOf, familyOf } from '@/lib/anatomy/bundles';
import { noteFor, SECTIONS } from '@/lib/anatomy/notes';
import { loadScene, boundsOf, frameOf, keyOf } from '@/lib/anatomy/scene';
import { tissueOf, colourOf } from '@/lib/anatomy/tissue';
import { tissueMaterial, axisOf, studio, qualityTier, setDetail } from '@/lib/anatomy/material';
import { useT } from '@/components/Lang';
import { Viewer as PlateViewer } from '@/components/Planches';

// Sharp enough on a 3x screen without drawing nine pixels for every one shown.
const MAX_DPR = { high: 1.75, lite: 1.5 };
// Accent- and case-blind, for matching a name that arrived in a URL. The
// search module has its own copy; importing it here would drag its whole
// index into every screen that draws a model.
const same = (a, b) => !!a && !!b && String(a)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, ' ')
  .toLowerCase().trim()
  === String(b)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, ' ')
    .toLowerCase().trim();

export default function Model3D({
  id, title, hidden = [], facing = null, credit = CREDIT,
  // A composed scene. `layers` is every bundle drawn, in order; `lead` is the
  // one whose list opens first; `frame` is the box the camera opens on.
  //
  // A structure is not understood by seeing it alone. The median nerve on a
  // white background answers none of the four questions a student is actually
  // asking — where is it, what is it next to, where does it come from, where
  // does it go — and all four are answered by drawing the arm around it.
  layers = null, lead = null, frame = null,
  // Which groups of a bundle this region takes, if not all of them.
  takes = null,
  // Arriving from a search: a structure (or a named part of a bone) to hold,
  // or a landmark to read. Applied once, after the geometry is up.
  pick = null, point = null,
  // In a study room: the host's taps are reported (onPicked, with the
  // structure's name) and everyone else's model follows them (follow). A
  // name rather than an id, because it is what travels between phones.
  follow = undefined, onPicked = null,
  // A lesson's drawings, opened over the model (lib/anatomy/lessons.js).
  plates = [],
  // The other side's tooth: the scans are of the left, the right is its mirror.
  mirror = false,
}) {
  const t = useT();
  // One tooth by itself opens as a plate does: every part coloured, named, and
  // an arrow from each name to its part (a dental student's ask, 2026-12-04).
  const tooth = /^dent-(sup|inf)-\d$/.test(id);
  // 11 and 21 are one scan and its mirror: the switch says which side is shown,
  // so what is mesial on one is on the other side of the screen on the other.
  const [right, setRight] = useState(mirror);
  const fdi = tooth ? (() => { const [, a, d] = id.match(/^dent-(sup|inf)-(\d)$/); return a === 'sup' ? [10 + +d, 20 + +d] : [40 + +d, 30 + +d]; })() : null;
  const host = useRef(null);
  const api = useRef(null);           // everything three.js owns
  const [parts, setParts] = useState([]);
  const [picked, setPicked] = useState(null);
  const [listing, setListing] = useState(false);
  const [plate, setPlate] = useState(tooth);   // every bone its own colour
  // CONTEXT · FOCUS · ISOLATE. Everything is opaque at every level — nothing
  // is ever ghosted — so moving between them takes structures off the screen
  // rather than making them see-through. An X-ray of twenty overlapping
  // structures is a picture of none of them.
  const [mode, setMode] = useState('context');
  const only = mode === 'isolate';     // the one you picked, by itself
  const [points, setPoints] = useState([]);    // the named places on the bones
  const [pins, setPins] = useState(false);     // …named on screen or not
  const [pin, setPin] = useState(null);        // …and which one is being read
  const [gone, setGone] = useState([]);        // bones taken off to see behind
  const [open, setOpen] = useState(false);     // the description, read or not
  const [sub, setSub] = useState(null);        // which part of the bone
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sheet, setSheet] = useState(false);   // the lesson's drawings
  const [plateAt, setPlateAt] = useState(null);

  // Selection is read by the scene and written by both the canvas and the
  // list, so it lives in a ref as well — the render loop must not close over
  // a stale one.
  const chosen = useRef(null);
  const all = useRef(false);
  const alone = useRef(false);
  // At FOCUS, what stays on screen beside the thing you picked.
  const near = useRef(new Set());
  const level = useRef('context');
  const showing = useRef(false);
  const naming = useRef(false);       // a tooth's parts, named round it
  const reading = useRef(null);
  const off = useRef(new Set());
  const piece = useRef(null);
  useEffect(() => {
    chosen.current = picked;
    all.current = plate;
    alone.current = only;
    level.current = mode;
    // …and never while the list is open: the labels floated over its rows and
    // made the one screen that is pure text unreadable.
    showing.current = pins && !listing && !open;
    naming.current = tooth && !pins && !listing && !open;
    off.current = new Set(gone);
    piece.current = sub;
    reading.current = pin;
    api.current?.paint();
  }, [picked, plate, mode, only, pins, pin, listing, gone, open, sub]);

  // Showing one bone by itself re-aims the camera at it, and putting the rest
  // back re-aims at the skull. Only on those two moves: re-framing every time
  // a bone is touched would throw away the zoom the student just set.
  const framed = useRef(null);
  useEffect(() => { setOpen(false); }, [picked, pin]);

  useEffect(() => {
    const want = only && picked ? picked : null;
    if (framed.current === want) return;
    framed.current = want;
    api.current?.focusOn(want);
  }, [only, picked]);

  /**
   * Arriving from a search, once the scene is up.
   *
   * A hit has to land ON the thing, not merely in the region that holds it:
   * the foramen ovale opens the base of the skull with the point named and
   * the model turned to look at it from underneath, which is the only place
   * it can be seen. Everything else stays drawn — this chooses a structure,
   * it does not isolate one.
   */
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current || loading || (!pick && !point)) return;
    if (!parts.length) return;
    arrived.current = true;

    if (point) {
      // A point on a paired bone is placed twice — « Foramen ovale gauche »
      // and « … droit ». The search names the pair; either dot answers.
      const q = points.find((p) => same(p.name, point))
        || points.find((p) => same(boneOf(p.name), point));
      if (!q) return;
      setPins(true);
      setPin(q.i);
      // The dot belongs to a bone; holding it narrows the points to that bone
      // and gives the panel something to read.
      if (q.part) { setPicked(q.part); setMode('focus'); }
      api.current?.faceTo(q.i);
      return;
    }

    // A whole structure, by its own name or the name of the bone it is a
    // copy of — « Os frontal » matches « Os frontal gauche ».
    const one = parts.find((p) => same(p.name, pick))
      || parts.find((p) => same(boneOf(p.name), pick));
    if (one) {
      setPicked(one.id);
      setMode('focus');
      api.current?.focusOn(one.id);
      return;
    }
    // …or one named part of a divided bone: the acetabulum is a territory of
    // the hip bone, so the bone is held and the part within it is named.
    for (const p of parts) {
      const bit = (p.groups || []).find((g) => same(g.name, pick));
      if (!bit) continue;
      setPicked(p.id);
      setSub(bit.name);
      // The parts of a bone only tell themselves apart in the coloured plate,
      // so arriving at one turns it on: otherwise the acetabulum is named in
      // the bar and nothing on the screen has moved.
      setPlate(true);
      setMode('focus');
      api.current?.focusOn(p.id);
      return;
    }
  }, [loading, parts, points, pick, point]);

  // What the host holds, told to the room.
  const told = useRef(null);
  useEffect(() => {
    if (!onPicked) return;
    const name = parts.find((p) => p.id === picked)?.name || null;
    if (name === told.current) return;
    told.current = name;
    onPicked(name);
  }, [picked, parts, onPicked]);

  // …and what the room shows, following the host. Only when it changes: the
  // viewer is free to turn the model in between.
  const followed = useRef(undefined);
  useEffect(() => {
    if (follow === undefined || loading || !parts.length) return;
    if (followed.current === follow) return;
    followed.current = follow;
    if (!follow) { setPicked(null); setSub(null); setMode('context'); return; }
    const one = parts.find((p) => same(p.name, follow));
    if (!one) return;
    setPicked(one.id);
    setMode('focus');
    api.current?.focusOn(one.id);
  }, [follow, loading, parts]);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;

    let dead = false;
    const tier = qualityTier();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR[tier]));
    setDetail(true);
    renderer.setSize(el.clientWidth, el.clientHeight, false);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const unstudio = studio(renderer, scene, tier);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 20);
    const group = new THREE.Group();
    scene.add(group);

    // Flat, even light. A dramatic key light looks better in a screenshot and
    // hides exactly the sutures and foramina somebody opened this to look at.
    // The studio environment (lib/anatomy/material.js) now carries part of the
    // fill, so the direct lights are lower than they were on their own.
    // The light tier has no reflections to fill the shadows, so it keeps the
    // original flat lighting the models had before there was an environment.
    const lite = tier === 'lite';
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b2c9, lite ? 2.1 : 0.85));
    const key = new THREE.DirectionalLight(0xffffff, lite ? 1.25 : 1.6);
    key.position.set(0.6, 1, 0.8);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, lite ? 0.55 : 0.4);
    fill.position.set(-0.7, -0.2, -0.6);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.rotateSpeed = 0.9;

    const meshes = [];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    // The named places on the bones. They are not geometry — a foramen is a
    // hole and a process is a bump, and the atlas has no separate piece for
    // either — so each one is a point on the surface with a label over it,
    // drawn as ordinary HTML above the canvas rather than as something in the
    // scene. That way the text is our own font at our own size and stays
    // crisp, and tapping one is a button press rather than a ray cast.
    const marks = [];
    let dots = [], tags = [], rules = [];
    const flat = new THREE.Vector3();
    const away = new THREE.Vector3();

    // How a plate in a book does it: the name sits in a column down the side
    // and a line runs from it to the place it names. Thirty names printed
    // where they land would cover the skull and each other.
    const COLUMN = 210;   // how wide a name is allowed to be
    const PITCH = 32;     // …and how much room one takes, wrapped to two lines
    const EDGE = 8;
    const PARKED = 'translate(-9999px, -9999px)';
    const GUTTER = 56;    // the column of buttons, which nothing may sit under

    const stack = (list, top, bottom) => {
      // Each name wants to be level with its own point and has to give way to
      // the one above it. Pushed down first, then squeezed back up if the run
      // has fallen off the bottom.
      let y = top;
      for (const s of list) { s.ly = Math.max(s.y, y); y = s.ly + PITCH; }
      if (y - PITCH > bottom) {
        let cur = bottom;
        for (let k = list.length - 1; k >= 0; k--) {
          // Clamped at the top as well: without it a long run pushed the first
          // few names up off the canvas and into the header.
          list[k].ly = Math.max(top, Math.min(list[k].ly, cur));
          cur = list[k].ly - PITCH;
        }
      }
    };

    // ---- a tooth's parts, each with its name and an arrow
    // A part is a patch of surface, so its arrow lands wherever that patch can
    // be seen from here. That is worked out when the model comes to rest; while
    // it turns, each arrow stays on its spot until the spot faces away.
    const legend = [];
    let names = [], arrows = [], resting = 0;
    const stood = new THREE.Vector3(1e9, 0, 0);
    const facingUs = (s) => away.copy(s.at).sub(camera.position).normalize().dot(s.out) < -0.12;
    const settle = () => {
      const ray = new THREE.Vector3(), mean = new THREE.Vector3();
      group.updateMatrixWorld(true);
      for (const part of legend) {
        const seen = part.spots.filter(facingUs);
        mean.set(0, 0, 0);
        seen.forEach((s) => mean.add(s.at));
        mean.divideScalar(seen.length || 1);
        seen.sort((a, b) => a.at.distanceToSquared(mean) - b.at.distanceToSquared(mean));
        part.now = seen.slice(0, 6).find((s) => {
          ray.copy(s.at).sub(camera.position);
          const far = ray.length();
          raycaster.set(camera.position, ray.normalize());
          const hit = raycaster.intersectObjects(meshes, false)[0];
          return !hit || hit.distance > far - 0.0015;
        }) || null;
      }
    };
    // Names down both sides, shared out evenly, each level with its part.
    const columns = (list, tagOf, lineOf) => {
      const w = el.clientWidth, h = el.clientHeight;
      const side = Math.min(150, Math.max(92, w * 0.27));
      const byX = [...list].sort((a, b) => a.x - b.x);
      const half = Math.ceil(byX.length / 2);
      [byX.slice(0, half), byX.slice(half)].forEach((col, right) => {
        col.sort((a, b) => a.y - b.y);
        const floor = h - RESERVE - 10;
        const pitch = Math.min(50, (floor - 24) / Math.max(1, col.length));
        let y = 24;
        for (const s of col) { s.ly = Math.max(s.y, y); y = s.ly + pitch; }
        let cap = floor;
        for (let k = col.length - 1; k >= 0; k--) { col[k].ly = Math.min(col[k].ly, cap); cap = col[k].ly - pitch; }
        for (const s of col) {
          const tag = tagOf(s.i), line = lineOf(s.i);
          tag.hidden = false;
          tag.dataset.at = right ? 'right' : 'left';
          tag.style.width = `${side}px`;
          tag.style.transform = `translate(${right ? w - 6 - side : 6}px, ${s.ly}px) translateY(-50%)`;
          line.setAttribute('x1', right ? w - 6 - side : 6 + side); line.setAttribute('y1', s.ly);
          line.setAttribute('x2', s.x); line.setAttribute('y2', s.y);
        }
      });
    };
    const moveNames = () => {
      if (!legend.length) return;
      if (names.length !== legend.length) {
        names = [...el.parentElement.querySelectorAll('.m3d-leg')];
        arrows = [...el.parentElement.querySelectorAll('.m3d-arrow')];
        if (names.length !== legend.length || arrows.length !== legend.length) { names = []; return; }
        settle(); stood.copy(camera.position);
      }
      if (stood.distanceToSquared(camera.position) > 1e-9) {
        stood.copy(camera.position);
        clearTimeout(resting);
        resting = setTimeout(() => { if (!dead) { settle(); moveNames(); } }, 130);
      }
      const w = el.clientWidth, h = el.clientHeight, shown = [];
      legend.forEach((part, i) => {
        names[i].hidden = true;
        ['x1', 'y1', 'x2', 'y2'].forEach((k) => arrows[i].setAttribute(k, -99));
        if (!naming.current || !part.now || !facingUs(part.now)) return;
        flat.copy(part.now.at).project(camera);
        shown.push({ i, x: (flat.x * 0.5 + 0.5) * w, y: (-flat.y * 0.5 + 0.5) * h });
      });
      columns(shown, (i) => names[i], (i) => arrows[i]);
    };

    const movePins = () => {
      moveNames();
      if (!marks.length) return;
      if (dots.length !== marks.length) {
        const host = el.parentElement;
        dots = [...host.querySelectorAll('.m3d-pin')];
        tags = [...host.querySelectorAll('.m3d-tag')];
        rules = [...host.querySelectorAll('.m3d-rule')];
        if (dots.length !== marks.length || tags.length !== marks.length) return;
      }
      const w = el.clientWidth, h = el.clientHeight;
      const on = showing.current;
      // With one bone chosen, only that bone is named. Seventeen names at once
      // is a wall of text; the same screen with a bone picked is a plate.
      const just = chosen.current;

      const seen = [];
      marks.forEach((mark, i) => {
        // Parked as well as hidden: a name that is hidden without being moved
        // will show at the top corner of the canvas the moment anything else
        // makes it visible again.
        dots[i].hidden = true;
        tags[i].hidden = true;
        tags[i].style.transform = PARKED;
        // All four ends, not just one: a line with a fresh start and a stale
        // finish is still a line, and sixteen of them fan across the screen.
        const line = rules[i];
        line.setAttribute('x1', -99); line.setAttribute('y1', -99);
        line.setAttribute('x2', -99); line.setAttribute('y2', -99);
        if (!on || !mark.mesh.visible) return;
        if (just && mark.mesh.userData.id !== just) return;
        // A name on the far side of the head would otherwise be drawn through
        // the bone. Normalised, because the unnormalised version scaled the
        // test by how far away the camera was and hid two thirds of them.
        away.copy(mark.at).sub(camera.position).normalize();
        if (away.dot(mark.out) > 0.15) return;
        flat.copy(mark.at).project(camera);
        const x = (flat.x * 0.5 + 0.5) * w;
        const y = (-flat.y * 0.5 + 0.5) * h;
        if (flat.z > 1 || x < 0 || y < 0 || x > w || y > h) return;
        seen.push({ i, x, y });
      });

      // Every landmark that is facing you gets its dot. Only the one being read
      // gets its name: thirty names printed at once is somebody else's diagram
      // covering the skull, and the whole point of a labelled point is that you
      // ask it what it is. Choose one — a dot or a row in the list — and that
      // name appears in the column with its line.
      for (const s of seen) {
        dots[s.i].hidden = false;
        dots[s.i].style.transform =
          `translate(-50%, -50%) translate(${s.x}px, ${s.y}px)`;
      }

      // On a tooth, asking for the reliefs names every one that faces you.
      if (tooth && reading.current == null) {
        columns(seen, (i) => tags[i], (i) => rules[i]);
        return;
      }

      const read = seen.filter((s) => s.i === reading.current);
      if (!read.length) return;

      // The buttons run down one side, so the name on that side starts after
      // them rather than underneath them.
      const near = GUTTER + EDGE;
      const side = Math.min(COLUMN, Math.max((w - near - EDGE * 2) * 0.42, 116));
      const left = read.filter((s) => s.x < w / 2).sort((a, b) => a.y - b.y);
      const right = read.filter((s) => s.x >= w / 2).sort((a, b) => a.y - b.y);
      // The bottom of the column is above the name card, not the bottom of the
      // canvas: a name that landed low ran on underneath it and was unreadable.
      const floor = h - RESERVE + PITCH / 2;
      stack(left, EDGE + PITCH / 2, floor);
      stack(right, EDGE + PITCH / 2, floor);

      for (const s of read) {
        const at = s.x < w / 2 ? 'left' : 'right';
        const from = at === 'left' ? near : w - EDGE - side;
        const edge = at === 'left' ? near + side : w - EDGE - side;
        const tag = tags[s.i];
        tag.hidden = false;
        tag.dataset.at = at;
        tag.style.width = `${side}px`;
        tag.style.transform = `translate(${from}px, ${s.ly - PITCH / 2}px)`;
        const line = rules[s.i];
        line.setAttribute('x1', edge); line.setAttribute('y1', s.ly);
        line.setAttribute('x2', s.x); line.setAttribute('y2', s.y);
      }
    };

    // Nothing is ever made see-through. Ghosting the rest of the skull to
    // point at one bone turned the whole thing into an X-ray, and an X-ray of
    // twenty-two overlapping bones is not a picture of any of them. The bone
    // you touched takes its colour and the others stay bone.
    const paint = () => {
      for (const m of meshes) {
        const on = chosen.current === m.userData.id;
        // A bone can be taken off to see what is behind it — the parietal over
        // the temporal, the mandible over the base of the skull. The one you
        // are looking at stays whatever else is hidden.
        const away = off.current.has(m.userData.id) && !on;
        // CONTEXT shows everything. ISOLATE shows the one you picked. FOCUS
        // shows it with the group it is taught in and the bones of the region,
        // which is what "immediately relevant" means when the data says so:
        // the biceps with the rest of the anterior compartment, on the humerus
        // it pulls on. Nothing is made see-through at any level.
        const kept = level.current === 'context' || chosen.current == null
          || on
          || (level.current === 'focus' && near.current.has(m.userData.id));
        m.visible = !away && kept;

        // Colour means the same thing at both levels. With no bone chosen it
        // separates the bones; with one chosen it separates that bone's parts,
        // which is how the squama, the rocher and the mastoïde are told apart
        // on a bone the atlas drew as one piece.
        const bits = m.userData.groups;
        // A model of one structure — a tooth by itself — has no bones to tell
        // apart, so its colours go straight to its parts.
        const split = (on || meshes.length === 1) && all.current && bits;
        const coats = Array.isArray(m.material) ? m.material : [m.material];
        coats.forEach((coat, g) => {
          coat.color.set(split ? bits[g].tint : (all.current || on ? m.userData.tint : m.userData.skin));
          // In the coloured plate everything already has a colour of its own,
          // so what you picked is lifted rather than recoloured.
          coat.emissive.set(split ? bits[g].tint : m.userData.tint);
          const lifted = split ? bits[g].name === piece.current : on && all.current;
          coat.emissiveIntensity = lifted ? 0.45 : 0;
        });
      }
      movePins();
      draw();
    };

    // Named `pending`, not `frame`: there is a `frame` prop now — the box the
    // camera opens on — and a local of the same name shadowed it, so a region
    // that said exactly where to look was framed on everything instead. It
    // looked like the frame had been ignored, because it had.
    let pending = 0;
    const draw = () => {
      if (pending || dead) return;
      pending = requestAnimationFrame(() => {
        pending = 0; renderer.render(scene, camera); movePins();
      });
    };

    // The frame-rate governor. While the model is being turned, the time
    // between frames is what the phone can do: if it averages under about 30
    // frames a second, quality steps down — first the resolution and the
    // reflections, then the surface noise — rather than leaving the student
    // to fight a slideshow. It only ever goes down, and it starts again on
    // the next model.
    let live = true;
    let last = 0, avg = 16, seen = 0, stage = 0;
    const stepDown = () => {
      stage += 1;
      if (stage === 1) {
        renderer.setPixelRatio(1);
        renderer.setSize(el.clientWidth, el.clientHeight, false);
        scene.environment = null;
      } else {
        setDetail(false);
      }
      avg = 16; seen = 0;
    };
    const loop = () => {
      if (!live) return;
      requestAnimationFrame(loop);
      const now = performance.now();
      if (controls.update()) {
        renderer.render(scene, camera); movePins();
        if (last && now - last < 250) {
          avg = avg * 0.9 + (now - last) * 0.1;
          seen += 1;
          if (seen > 24 && avg > 30 && stage < 2) stepDown();
        }
        last = now;
      } else {
        last = 0;
        // React draws the labels a tick after the geometry arrives, so the first
        // placement has nothing to place. Without this they stay where they were
        // born — the corner of the screen — until the first drag.
        if (dots.length !== marks.length) movePins();
      }
    };

    // How far back the camera has to stand for the whole thing to be on
    // screen — worked out rather than guessed, because a guess that frames a
    // skull on a laptop crops it on a phone held upright. A portrait screen
    // is narrow, so it is the sideways angle of view that decides, and the
    // radius is the model's half-diagonal so that turning it never pushes a
    // corner off the edge.
    let wide = 1, tall = 1, drop = 0;
    const middle = new THREE.Vector3();
    // What the camera is framing: the whole skull, or the one bone left on
    // screen. Showing a bone by itself and leaving the camera where the whole
    // head was put a maxilla in the corner at the size of a stamp.
    let whole = null;
    const look = (box) => {
      const [lo, hi] = box;
      wide = Math.max(hi[0] - lo[0], hi[2] - lo[2]) / 2;
      tall = Math.max(hi[1] - lo[1], hi[2] - lo[2]) / 2;
      middle.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    };
    const MARGIN = 1.06;
    // The name of what you touched, and the credit under it, float over the
    // canvas. Framing against the whole canvas therefore puts the mandible
    // behind the card — so the model is fitted to, and centred in, what is
    // left above it.
    const RESERVE = 138;
    const place = () => {
      const h = Math.max(el.clientHeight, 1);
      const free = Math.max(h - RESERVE, h * 0.55);
      const up = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const across = up * camera.aspect;
      // A tooth leaves room on both sides for the names of its parts.
      const w = Math.max(el.clientWidth, 1);
      const room = tooth ? w / Math.max(w * 0.36, w - 320) : 1;
      const d = Math.max((wide * room) / across, (tall * h) / (up * free)) * MARGIN;
      drop = -((h - free) / 2) * ((2 * d * up) / h);
      return d;
    };
    // Which way a model opens. Face-on is right for a skull, which is how
    // every textbook draws one; a brain is drawn from the side, and opening a
    // brain on its frontal poles shows the one view that says least. A bundle
    // may say which way to look from; the default is straight at the front.
    const from = new THREE.Vector3(...(facing || [0, 0, 1])).normalize();
    const reframe = () => {
      const d = place();
      // The name of what you touched sits along the bottom, so the model is
      // drawn a little above the middle rather than under it.
      camera.position.set(middle.x, middle.y + drop, middle.z).addScaledVector(from, d);
      controls.target.set(middle.x, middle.y + drop, middle.z);
      controls.minDistance = d * 0.35;
      controls.maxDistance = d * 2.2;
      controls.update();
      draw();
    };

    /**
     * Turn the skull so a landmark is facing you.
     *
     * Half of them are underneath or behind — the foramen magnum is on the
     * base and the occipital protuberance is at the back — so choosing one
     * from the list and being left looking at the face is choosing nothing.
     */
    const faceTo = (i) => {
      const mark = marks[i];
      if (!mark) return;
      const d = camera.position.distanceTo(controls.target);
      // Nudged off the vertical: straight underneath is the one place an
      // orbit has no sideways left, and the view snaps as soon as you drag.
      const from = mark.out.clone();
      if (Math.abs(from.y) > 0.94) from.z += from.y > 0 ? -0.3 : 0.3;
      camera.position.copy(controls.target).addScaledVector(from.normalize(), d);
      controls.update();
      draw();
    };

    /** Frame one structure, or the whole model again when given nothing. */
    const focusOn = (id) => {
      const one = id && meshes.find((m) => m.userData.id === id);
      look(one ? one.userData.box : whole);
      reframe();
    };

    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep the distance the student chose; only re-frame what they have not
      // touched, so rotating a tablet does not undo a zoom.
      const grown = place() / MARGIN;
      controls.minDistance = grown * 0.35 * MARGIN;
      controls.maxDistance = grown * 2.2 * MARGIN;
      draw();
    };

    // A tap is a tap and a drag is a drag. Without this, letting go after
    // turning the skull selects whatever happened to be under your thumb.
    let down = null;
    const start = (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; };
    const end = (e) => {
      if (!down) return;
      const slid = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const held = Date.now() - down.t;
      down = null;
      if (slid > 8 || held > 600) return;
      const box = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = -((e.clientY - box.top) / box.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(meshes.filter((m) => m.visible), false)[0];
      setPicked(hit ? hit.object.userData.id : null);
      // …and which part of it, on a bone that has been divided. One tap gives
      // both: the temporal, and the mastoid you actually touched.
      // Which group was hit comes from the renderer, not from arithmetic on
      // the face number: it knows which draw group it was walking, and working
      // it out here named the wrong part of the bone.
      const bits = hit?.object.userData.groups;
      const which = hit?.face?.materialIndex;
      setSub(bits && which != null ? bits[which]?.name || null : null);
      // Touching the background puts everything back: leaving the skull with
      // one bone in it and no way to tell why is worse than losing a choice.
      if (!hit) setMode('context');
    };

    (async () => {
      try {
        const want = layers && layers.length ? layers : [id];
        const stack = await loadScene(want);
        if (dead) return;
        if (!stack.length) throw new Error('geometry');

        // Every bundle is carved in the same world frame, so the scene is
        // centred once on everything in it rather than each layer on itself.
        // Centring per bundle is what would pull a hand off the end of its own
        // forearm.
        const [lo, hi] = boundsOf(stack);
        const mid = new THREE.Vector3(
          (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);

        const catalogue = [];
        for (const layer of stack) {
        const { meta, bin } = layer;
        const book = bundleOf(layer.id);
        // A region may take only part of a bundle. « Bras » wants the two
        // compartments of the arm, not the whole shoulder girdle that lives in
        // the same file: framed on the arm, the latissimus dorsi is a red
        // curtain across the screen and the humerus is behind it.
        //
        // Named by the groups the bundle already declares, because those are
        // the groups the subject is taught in.
        const keep = takes?.[layer.id] ? new Set(takes[layer.id]) : null;
        for (const p of meta.parts) {
          if (keep && !keep.has(p.family)) continue;
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.BufferAttribute(
            new Float32Array(bin, p.positions, p.vertexCount * 3), 3));
          g.setAttribute('normal', new THREE.BufferAttribute(
            new Int16Array(bin, p.normals, p.vertexCount * 3), 3, true));
          g.setIndex(new THREE.BufferAttribute(
            new Uint32Array(bin, p.indices, p.indexCount), 1));

          // The plate convention: muscle red, tendon pearl, bone ivory, nerve
          // yellow, artery red, vein blue. Colour is how a student reads which
          // tissue they are looking at before they have read a label, so it
          // cannot be one default for everything.
          const kind = tissueOf(book, p.name, p.family);
          const skin = colourOf(book, p.name, p.family);
          // Surface after the tissue (lib/anatomy/material.js): fibres along
          // the structure's own long axis, a porous grain on bone, a wet coat
          // on vessels and viscera.
          const axis = axisOf(g.attributes.position.array);
          const coat = () => tissueMaterial(kind, skin, axis, tier);
          // One draw group per part, so a bone can be coloured by its parts
          // without the geometry being cut into separate objects.
          if (p.groups) {
            p.groups.forEach((q, gi) => g.addGroup(q.start, q.count, gi));
          }
          const mesh = new THREE.Mesh(g,
            p.groups ? p.groups.map(coat) : coat());
          mesh.position.sub(mid);
          // Two bundles can each hold a `Corps (diaphyse)`. Addressing a
          // structure by its name alone would light up the wrong bone, so the
          // bundle is part of the address and is carried on the mesh, which is
          // also how its description is looked up in the right book.
          mesh.userData.id = keyOf(layer.id, p.id);
          mesh.userData.bundle = layer.id;
          mesh.userData.tint = new THREE.Color(p.tint);
          mesh.userData.skin = new THREE.Color(skin);
          mesh.userData.box = p.bounds.map((v) => v.map((n, i) => n - mid.getComponent(i)));
          mesh.userData.groups = p.groups || null;
          group.add(mesh);
          meshes.push(mesh);
          catalogue.push({
            id: mesh.userData.id, bundle: layer.id, name: p.name, tint: p.tint,
            fma: p.fma, groups: p.groups || null,
          });
        }
        }

        // Turning it must not push it off the edge, but a sphere around the
        // whole thing is too careful: the skull is orbited sideways, so what
        // can arrive at the left and right is its width or its depth,
        // whichever is greater, and the same again for tilting it.
        // A model may say which box to open on: a nerve that runs the length
        // of the body is still part of the model, but it is not what the
        // screen is for.
        const [flo, fhi] = frame || frameOf(stack, null, lead || want[0]);
        whole = [flo, fhi].map((v) => v.map((n, i) => n - mid.getComponent(i)));
        look(whole);

        const byPart = new Map(meshes.map((m) => [m.userData.id, m]));
        for (const layer of stack) {
          for (const q of layer.points) {
            const mesh = byPart.get(keyOf(layer.id, q.part));
            if (!mesh) continue;
            marks.push({
              name: q.name,
              bundle: layer.id,
              mesh,
              at: new THREE.Vector3(...q.at).sub(mid),
              out: new THREE.Vector3(...q.out),
            });
          }
        }
        if (tooth && meshes[0]?.userData.groups) {
          const { position: P, normal: N } = meshes[0].geometry.attributes, ix = meshes[0].geometry.index;
          for (const g of meshes[0].userData.groups) {
            const spots = [], n = Math.min(90, g.count / 3);
            for (let k = 0; k < n; k++) {
              const v = ix.getX(g.start + 3 * Math.floor((k + 0.5) * (g.count / 3 / n)));
              spots.push({
                at: new THREE.Vector3().fromBufferAttribute(P, v).sub(mid),
                out: new THREE.Vector3().fromBufferAttribute(N, v).normalize(),
              });
            }
            legend.push({ name: g.name, spots, now: null });
          }
        }
        if (right) {
          group.scale.x = -1;
          for (const s of [...marks, ...legend.flatMap((q) => q.spots)]) { s.at.x *= -1; s.out.x *= -1; }
        }
        // The bone a point sits on travels with it: arriving at a landmark
        // holds that bone, which is what narrows the dots to it.
        setPoints(marks.map((m, i) => ({
          i, name: m.name, bundle: m.bundle, part: m.mesh.userData.id,
        })));

        setParts(catalogue);
        // A model may start with something taken off — the platysma over the
        // neck. It is in the list like any other, marked off, one tap back.
        if (hidden.length) {
          const away = new Set(hidden);
          setGone(catalogue.filter((p) => away.has(boneOf(p.name))).map((p) => p.id));
        }
        setLoading(false);
        api.current = { paint, focusOn, faceTo, home: () => focusOn(null) };
        // Upright, and facing the way this model asks to be opened.
        fit();
        reframe();
        loop();
      } catch {
        if (!dead) { setLoading(false); setError(t('تعذّر تحميل النموذج')); }
      }
    })();

    const watcher = new ResizeObserver(fit);
    watcher.observe(el);
    renderer.domElement.addEventListener('pointerdown', start);
    renderer.domElement.addEventListener('pointerup', end);

    return () => {
      dead = true; live = false; clearTimeout(resting);
      watcher.disconnect();
      renderer.domElement.removeEventListener('pointerdown', start);
      renderer.domElement.removeEventListener('pointerup', end);
      controls.dispose();
      for (const m of meshes) {
        m.geometry.dispose();
        for (const c of [m.material].flat()) c.dispose();
      }
      unstudio();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // Stringified because the deps are arrays: a parent that rebuilds the
    // same list on every render would otherwise tear the scene down and
    // reload thirty megabytes of geometry to draw exactly what was already
    // on the screen.
  }, [id, right, lead, JSON.stringify(layers), JSON.stringify(frame), JSON.stringify(takes)]);

  // What FOCUS keeps on screen: the group the picked structure is taught in —
  // « les muscles sous-hyoïdiens » is how the question is asked, and the
  // bundle already names its groups — together with the bones of the region,
  // so a muscle is never shown without what it pulls on.
  const kin = useMemo(() => {
    const set = new Set();
    const me = parts.find((p) => p.id === picked);
    if (!me) return set;
    const book = bundleOf(me.bundle);
    const mine = book ? familyOf(book, me.name) : null;
    const bones = lead || id;
    for (const p of parts) {
      if (p.bundle === bones) { set.add(p.id); continue; }
      if (!mine || p.bundle !== me.bundle) continue;
      const theirs = book ? familyOf(book, p.name) : null;
      if (theirs === mine) set.add(p.id);
    }
    return set;
  }, [parts, picked, lead, id]);
  useEffect(() => { near.current = kin; api.current?.paint(); }, [kin]);

  // The rows, under the model each came from and in the order the scene draws
  // them, so the list reads the way the screen looks.
  const groups = useMemo(() => {
    const out = [];
    for (const p of parts) {
      let g = out.find((x) => x.id === p.bundle);
      if (!g) out.push((g = { id: p.bundle, title: bundleOf(p.bundle)?.title || p.bundle, rows: [] }));
      g.rows.push(p);
    }
    return out;
  }, [parts]);

  // The card along the bottom says one thing at a time: the landmark you
  // touched, or the bone. A landmark is the finer answer so it wins.
  const spot = pin != null ? points.find((q) => q.i === pin)?.name : null;
  const held = parts.find((p) => p.id === picked) || null;
  const bone = held?.name || null;
  const name = spot || bone;
  const bits = (picked && parts.find((p) => p.id === picked)?.groups) || [];
  const clear = () => {
    setPin(null); setPicked(null); setSub(null); setMode('context'); setOpen(false);
  };

  // What the thing you touched actually is. This is the reason a model is
  // worth opening at all: the name alone is a picture, and what is revised is
  // the parts, the attachments and what runs through it.
  // A part's description lives on its bone: touching the mastoïde opens what
  // is written about the temporal, which is where its parts are listed.
  // Looked up in the book the structure came from. In a composed scene the
  // humerus and the biceps are in different bundles, and asking one book about
  // the other's structure comes back blank.
  const from = (pin != null ? points.find((q) => q.i === pin)?.bundle : held?.bundle) || id;
  const note = (spot || bone) ? noteFor(from, spot || bone) : null;

  return (
    <div className="m3d">
      <div className="m3d-stage" ref={host} />
      {fdi && (
        <div className="m3d-side" dir="ltr" role="group">
          {[true, false].map((r, k) => (
            <button key={k} type="button" className={right === r ? 'on' : ''} onClick={() => setRight(r)}>
              <b>{fdi[k]}</b><small>{r ? 'droite' : 'gauche'}</small>
            </button>
          ))}
        </div>
      )}

      {/* Positioned from the render loop, not from React: these move with
          every frame of a drag and re-rendering thirty nodes at sixty hertz
          is how a phone starts dropping frames. */}
      <svg className="m3d-lines" aria-hidden="true">
        {tooth && (
          <defs>
            <marker id="m3d-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0.5 8 4 0 7.5z" />
            </marker>
          </defs>
        )}
        {tooth && (parts[0]?.groups || []).map((g) => (
          <line key={g.name} className="m3d-arrow" markerEnd="url(#m3d-tip)" x1="-99" y1="-99" x2="-99" y2="-99" />
        ))}
        {points.map((q) => (
          <line key={q.i} className="m3d-rule" x1="-99" y1="-99" x2="-99" y2="-99" />
        ))}
      </svg>
      {points.map((q) => (
        <button
          key={q.i}
          className={`m3d-pin${pin === q.i ? ' on' : ''}`}
          hidden
          onClick={() => setPin(pin === q.i ? null : q.i)}
          aria-label={q.name}
        />
      ))}
      {points.map((q) => (
        <button
          key={`t${q.i}`}
          className={`m3d-tag${pin === q.i ? ' on' : ''}`}
          hidden
          onClick={() => setPin(pin === q.i ? null : q.i)}
          dir="auto"
        >
          {q.name}
        </button>
      ))}

      {tooth && (parts[0]?.groups || []).map((g) => (
        <button key={g.name} className={`m3d-leg${sub === g.name ? ' on' : ''}`} hidden dir="ltr"
          style={{ '--part': g.tint }}
          onClick={() => { setPicked(parts[0].id); setSub(g.name); }}>
          {g.name}
        </button>
      ))}

      {loading && <div className="m3d-msg">…</div>}
      {error && <div className="m3d-msg m3d-bad">{error}</div>}

      {!loading && !error && (
        <>
          {/* While a description is open the model controls are in the way of
              reading it, and the column sat over the panel's own close. */}
          <div className="m3d-acts" hidden={open}>
            <button className={`icobtn${plate ? ' on' : ''}`}
              onClick={() => setPlate((v) => !v)} aria-label={t('تلوين كل العظام')}>
              <Icon name="palette" size={20} /><s>{t('الألوان')}</s>
            </button>
            {/* Some of these are buried: the sphenoid and the vomer are behind
                everything else, and picking one out of the list would change
                nothing you can see without this. */}
            {/* CONTEXT → FOCUS → ISOLATE, on one button. Where is it, what is
                it next to, and then the thing by itself — and back in a tap.
                Disabled until something is picked, because all three are the
                same screen when nothing is. */}
            <button className={`icobtn${mode !== 'context' ? ' on' : ''}`} disabled={!picked}
              onClick={() => setMode(
                mode === 'context' ? 'focus' : mode === 'focus' ? 'isolate' : 'context')}
              aria-label={mode === 'context' ? t('المحيط القريب')
                : mode === 'focus' ? t('إظهار المحدَّد وحده') : t('أظهِر المنطقة كاملة')}>
              <Icon name="focus" size={20} /><s>{mode === 'isolate' ? t('وحده') : mode === 'focus' ? t('ما حوله') : t('التركيز')}</s>
            </button>
            {/* Off to begin with. Thirty labelled points on the first open is
                somebody else's diagram, not a skull. */}
            {points.length > 0 && (
              <button className={`icobtn${pins ? ' on' : ''}`}
                onClick={() => { setPins((v) => !v); setPin(null); }}
                aria-label={t('أسماء المعالم')}>
                <Icon name="pin" size={20} /><s>{t('المعالم')}</s>
              </button>
            )}
            <button className={`icobtn${listing ? ' on' : ''}`}
              onClick={() => { setListing((v) => !v); setSheet(false); }} aria-label={t('القائمة')}>
              <Icon name="list" size={20} /><s>{t('القائمة')}</s>
            </button>
            {plates.length > 0 && (
              <button className={`icobtn${sheet ? ' on' : ''}`}
                onClick={() => { setSheet((v) => !v); setListing(false); }} aria-label={t('اللوحات')}>
                <Icon name="images" size={20} /><s>{t('اللوحات')}</s>
              </button>
            )}
            <button className="icobtn"
              onClick={() => { setMode('context'); setGone([]); api.current?.home(); }}
              aria-label={t('إعادة الضبط')}>
              <Icon name="again" size={20} /><s>{t('إعادة')}</s>
            </button>
          </div>

          <div className="m3d-name">
            {name
              ? (
                <button className="m3d-nm" disabled={!note} onClick={() => setOpen(true)}>
                  <span className="m3d-nm-lines">
                    <span className={`m3d-nm-t${spot ? ' m3d-spot' : ''}`} dir="auto">
                      {name}
                    </span>
                    {/* Which part of it, under the bone rather than instead of
                        it: touching the temporal must still say « temporal ». */}
                    {sub && !spot && <span className="m3d-nm-s" dir="auto">{sub}</span>}
                  </span>
                  {note && <Icon name="chev" size={15} />}
                </button>
              )
              : <span className="m3d-hint">{t('أدر النموذج، والمس أي جزء لمعرفة اسمه')}</span>}
            {picked && !spot && (
              <button className="m3d-clear" aria-label={t('أخفِ هذا العظم')}
                onClick={() => { setGone((g) => [...g, picked]); setPicked(null); setMode('context'); }}>
                <Icon name="eyeOff" size={17} />
              </button>
            )}
            {name && (
              <button className="m3d-clear" onClick={clear} aria-label={t('إلغاء التحديد')}>
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          {open && note && (
            <div className="m3d-note">
              <div className="m3d-note-top">
                <div className="m3d-note-t" dir="auto">{name}</div>
                <button className="m3d-clear" onClick={() => setOpen(false)}
                  aria-label={t('إغلاق')}>
                  <Icon name="x" size={17} />
                </button>
              </div>
              <div className="m3d-note-body" dir="auto">
                <p className="m3d-what">{note.what}</p>
                {SECTIONS.map(([key, title]) => (note[key]?.length ? (
                  <section key={key} className="m3d-part">
                    <h3>{title}</h3>
                    <ul>{note[key].map((t) => <li key={t}>{t}</li>)}</ul>
                  </section>
                ) : null))}
                {note.note && <p className="m3d-aside">{note.note}</p>}
              </div>
            </div>
          )}

          {listing && (
            <div className="m3d-list">
              {/* Grouped by the model each structure came from, because a
                  composed scene holds bones and muscles and nerves at once and
                  one flat list of ninety rows is a wall. */}
              {groups.map((g) => (
                <div key={g.id}>
                <div className="m3d-head" dir="auto">{g.title}</div>
                {g.rows.map((p) => (
                <div key={p.id} className={`m3d-line${gone.includes(p.id) ? ' away' : ''}`}>
                  <button
                    className={`m3d-row${picked === p.id ? ' on' : ''}`}
                    onClick={() => {
                      setSub(null);
                      setPicked(picked === p.id ? null : p.id);
                    }}
                    dir="auto"
                  >
                    {/* The list is the key to the coloured plate. Fourteen
                        colours on a skull say nothing without the names. */}
                    <span className="m3d-swatch" style={{ background: p.tint }} />
                    {p.name}
                  </button>
                  {/* The other way to put a bone back, and the only way to see
                      which ones are off without closing the list. */}
                  <button
                    className="m3d-off"
                    aria-label={gone.includes(p.id) ? t('أظهر') : t('أخفِ')}
                    onClick={() => setGone((g) => (
                      g.includes(p.id) ? g.filter((x) => x !== p.id) : [...g, p.id]))}
                  >
                    <Icon name={gone.includes(p.id) ? 'eyeOff' : 'eye'} size={16} />
                  </button>
                </div>
                ))}
                </div>
              ))}

              {bits.length > 0 && (
                <>
                  {/* The key to the colours on the bone you have chosen. */}
                  <div className="m3d-head" dir="auto">{bone}</div>
                  {bits.map((q) => (
                    <div key={q.name} className="m3d-line">
                      <button
                        className={`m3d-row${sub === q.name ? ' on' : ''}`}
                        onClick={() => { setSub(sub === q.name ? null : q.name); setPlate(true); }}
                        dir="auto"
                      >
                        <span className="m3d-swatch" style={{ background: q.tint }} />
                        {q.name}
                      </button>
                    </div>
                  ))}
                </>
              )}

              {points.length > 0 && (
                <>
                  <div className="m3d-head">{t('المعالم')}</div>
                  {points.map((q) => (
                    <button
                      key={q.i}
                      className={`m3d-row${pin === q.i ? ' on' : ''}`}
                      onClick={() => {
                        setPin(q.i); setPins(true);
                        api.current?.faceTo(q.i);
                      }}
                      dir="auto"
                    >
                      <span className="m3d-swatch m3d-dot" />
                      {q.name}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </>
      )}

      {sheet && (
        <div className="m3d-list m3d-plates">
          <div className="m3d-head">{t('اللوحات')}</div>
          <div className="bd-plates">
            {plates.map((pl, i) => (
              <button key={pl.id} onClick={() => setPlateAt(i)}>
                <span><img src={`/planches/${pl.id}-t.webp`} alt="" loading="lazy" /></span>
                <b dir="ltr">{pl.t}</b>
              </button>
            ))}
          </div>
        </div>
      )}
      {plateAt != null && plates[plateAt] && (
        <PlateViewer
          key={plates[plateAt].id}
          plate={plates[plateAt]}
          index={plateAt + 1} total={plates.length}
          onClose={() => setPlateAt(null)}
          onStep={(d) => setPlateAt((i) => (i + d + plates.length) % plates.length)}
        />
      )}

      <div className="m3d-credit" dir="auto">{credit}</div>
    </div>
  );
}
