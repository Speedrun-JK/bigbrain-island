import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { toonInstMat, toonSwayMat } from '../lib/materials.js';
import { rng } from '../lib/noise.js';
import { normRadius, riverDist, ISLET_R, RIVER_HALF, LOBE } from './shape.js';
import { PLOTS, PLOT_RADIUS, PATH, OCCUPIED, pathDist } from './layout.js';
import { terrainInfo } from './terrain.js';
import { Burst } from './assemble.js';

// ---- prototype geometries (one merged geometry each => one draw call per type) ----
function roundTree() {
  const k = new Kit();
  k.cyl('#8a5a36', 0.13, 0.2, 1.3, 6);
  k.sphere('#5fbf4a', 0.85, 1, { pos: [0, 1.75, 0] });
  k.sphere('#4ea83f', 0.6, 1, { pos: [0.45, 1.45, 0.2] });
  k.sphere('#6fd055', 0.55, 1, { pos: [-0.35, 2.15, -0.15] });
  return k.geometry();
}
function pineTree() {
  const k = new Kit();
  k.cyl('#7a4e30', 0.1, 0.16, 0.8, 6);
  k.cone('#2f8f5b', 0.95, 1.4, 7, { pos: [0, 0.55, 0] });
  k.cone('#38a466', 0.72, 1.2, 7, { pos: [0, 1.25, 0] });
  k.cone('#43b873', 0.48, 1.0, 7, { pos: [0, 1.9, 0] });
  return k.geometry();
}
function bush() {
  const k = new Kit();
  k.sphere('#55b347', 0.45, 1, { pos: [0, 0.3, 0] });
  k.sphere('#66c552', 0.35, 1, { pos: [0.35, 0.25, 0.1] });
  k.sphere('#4aa23e', 0.3, 1, { pos: [-0.3, 0.22, -0.1] });
  k.sphere('#ff7aa8', 0.07, 0, { pos: [0.1, 0.72, 0.25] });
  k.sphere('#ffe066', 0.07, 0, { pos: [-0.25, 0.55, 0.3] });
  return k.geometry();
}
function rock() {
  const k = new Kit();
  k.add(new THREE.DodecahedronGeometry(0.5, 0), '#a39b90', { pos: [0, 0.2, 0], scale: [1, 0.7, 0.9] });
  k.add(new THREE.DodecahedronGeometry(0.28, 0), '#b8b0a4', { pos: [0.45, 0.1, 0.15] });
  return k.geometry();
}
function flower() {
  const k = new Kit();
  k.cyl('#3f9a3a', 0.02, 0.02, 0.32, 3);
  k.sphere('#ffffff', 0.09, 0, { pos: [0, 0.35, 0] });
  k.sphere('#ffd23f', 0.045, 0, { pos: [0, 0.38, 0.03] });
  return k.geometry();
}
function lamp() {
  const k = new Kit();
  k.cyl('#3b3f4a', 0.05, 0.07, 1.3, 6);
  k.box('#3b3f4a', 0.28, 0.05, 0.28, { pos: [0, 1.32, 0] });
  k.box('#ffd27a', 0.2, 0.24, 0.2, { pos: [0, 1.47, 0], glow: 1 });
  k.cone('#3b3f4a', 0.2, 0.16, 4, { pos: [0, 1.59, 0], rotY: Math.PI / 4 });
  return k.geometry();
}

function clearOf(x, z, margin) {
  if (normRadius(x, z) > 0.9) return false;
  if (riverDist(x, z) < RIVER_HALF + 0.9 + margin * 0.3) return false;
  if (Math.hypot(x, z) < ISLET_R + 1.0) return false;
  if (pathDist(x, z).d < 1.1 + margin) return false;
  return true;
}

export function buildFlora(scene, quality = 1) {
  const r = rng(1234);
  const onPlot = new Map();
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();
  const W = LOBE.cx + LOBE.rx, D = LOBE.rz;

  function scatter(geo, mat, count, { margin = 0.4, minS = 0.8, maxS = 1.3, outer = 0, spacing = 0.9, tint = 0.12, list = [] } = {}) {
    const placed = [];
    let tries = 0;
    while (placed.length < count && tries < count * 60) {
      tries++;
      const x = (r() * 2 - 1) * W, z = (r() * 2 - 1) * D;
      if (!clearOf(x, z, margin)) continue;
      if (outer && r() > Math.pow(normRadius(x, z), outer)) continue; // bias towards the rim
      if (placed.some((o) => Math.hypot(o.x - x, o.z - z) < spacing)) continue;
      placed.push({ x, z, y: terrainInfo(x, z).h, k: minS + r() * (maxS - minS) });
    }
    const im = new THREE.InstancedMesh(geo, mat, placed.length);
    im.userData.inst = [];
    placed.forEach((o, i) => {
      p.set(o.x, o.y - 0.05, o.z);
      q.setFromAxisAngle(up, r() * Math.PI * 2);
      s.setScalar(o.k);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
      im.userData.inst.push({ pos: p.clone(), quat: q.clone(), k: o.k, clear: 0 });
      // remember instances standing on a plot so they can be cleared when something is built there
      const plot = PLOTS.findIndex((pl) => Math.hypot(pl.x - o.x, pl.z - o.z) < PLOT_RADIUS + 0.6);
      if (plot >= 0) {
        if (!onPlot.has(plot)) onPlot.set(plot, []);
        onPlot.get(plot).push({ im, i });
      }
      col.setRGB(1 - tint + r() * tint, 1 - tint * 0.5 + r() * tint * 0.5, 1 - tint + r() * tint);
      im.setColorAt(i, col);
    });
    im.castShadow = true;
    im.receiveShadow = true;
    scene.add(im);
    list.push(...placed);
    return im;
  }

  const trees = [];
  const bushGeo = bush(), flowerGeo = flower();
  const roundIM = scatter(roundTree(), toonSwayMat, Math.round(70 * quality), { outer: 1.2, spacing: 1.3, list: trees });
  const pineIM = scatter(pineTree(), toonSwayMat, Math.round(55 * quality), { outer: 2.2, spacing: 1.2, list: trees });
  const bushIM = scatter(bushGeo, toonSwayMat, Math.round(60 * quality), { margin: 0.1, spacing: 0.8, minS: 0.7, maxS: 1.2 });
  roundIM.userData.pick = { type: 'flora', kind: 'tree' };
  pineIM.userData.pick = { type: 'flora', kind: 'tree' };
  bushIM.userData.pick = { type: 'flora', kind: 'bush' };
  scatter(rock(), toonInstMat, 34, { margin: 0.2, spacing: 1.2, minS: 0.6, maxS: 1.6, outer: 1.0 });
  const fl = scatter(flowerGeo, toonSwayMat, Math.round(260 * quality), { margin: -0.5, spacing: 0.25, minS: 0.8, maxS: 1.4, tint: 0 });
  // colourful petals via instance colours
  const petals = ['#ff7aa8', '#ffd23f', '#ffffff', '#b28dff', '#ff9f43', '#7fd8ff'];
  for (let i = 0; i < fl.count; i++) fl.setColorAt(i, col.set(petals[i % petals.length]));
  fl.castShadow = false;

  // Lamps along the inner side of the path
  const lampGeo = lamp();
  const lampPts = [];
  for (let i = 8; i < PATH.length; i += 19) {
    const a = PATH[i], b = PATH[i + 1] || a;
    let nx = -(b.z - a.z), nz = b.x - a.x;
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    if (nx * a.x + nz * a.z > 0) {
      nx = -nx;
      nz = -nz;
    }
    const x = a.x + nx * 0.95, z = a.z + nz * 0.95;
    if (riverDist(x, z) < RIVER_HALF + 0.7) continue;
    lampPts.push({ x, z, y: terrainInfo(x, z).h });
  }
  const lamps = new THREE.InstancedMesh(lampGeo, toonInstMat, lampPts.length);
  lampPts.forEach((o, i) => {
    m.compose(p.set(o.x, o.y, o.z), q.identity(), s.setScalar(1));
    lamps.setMatrixAt(i, m);
  });
  lamps.castShadow = true;
  scene.add(lamps);

  /** 0 = vegetation fully grown on that plot, 1 = cleared (shrunk away) */
  function setPlotClear(plotIndex, amount) {
    const list = onPlot.get(plotIndex);
    if (!list) return;
    const touched = new Set();
    for (const v of list) {
      const d = v.im.userData.inst[v.i];
      d.clear = amount;
      const k = d.k * Math.max(0, 1 - amount);
      m.compose(d.pos, d.quat, s.setScalar(Math.max(k, 0.0001)));
      v.im.setMatrixAt(v.i, m);
      touched.add(v.im);
    }
    touched.forEach((im) => (im.instanceMatrix.needsUpdate = true));
  }
  OCCUPIED.forEach((i) => setPlotClear(i, 1));

  // ---------------- tap interactions: shake, leaf burst, sprouting ----------------
  const leaves = new Burst(scene, { count: 40, color: '#7fd35a', size: 0.32 });
  const SPROUTS = 48;
  const sproutBush = new THREE.InstancedMesh(bushGeo, toonSwayMat, SPROUTS);
  const sproutFlower = new THREE.InstancedMesh(flowerGeo, toonSwayMat, SPROUTS);
  for (const sm of [sproutBush, sproutFlower]) {
    for (let i = 0; i < SPROUTS; i++) sm.setColorAt(i, col.set('#ffffff'));
    sm.count = 0;
    sm.frustumCulled = false;
    sm.castShadow = false;
    scene.add(sm);
  }
  const sprouts = []; // { im, i, pos, quat, k, t }
  let nextBush = 0, nextFlower = 0;
  const shaking = new Map(); // key -> { im, i, t }
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();

  function poke(im, i) {
    const d = im.userData.inst?.[i];
    if (!d || d.clear > 0.5) return false;
    shaking.set(im.uuid + ':' + i, { im, i, t: 0 });
    const top = d.pos.clone().add(new THREE.Vector3(0, im === bushIM ? 0.5 : 1.8 * d.k, 0));
    leaves.fire(top, { spread: 1.2, up: 1.4, color: im === pineIM ? '#43b873' : '#8be05e' });
    // sprout 3 little plants around the base
    const n = 3;
    for (let j = 0; j < n; j++) {
      const a = Math.random() * Math.PI * 2, rad = (im === bushIM ? 0.55 : 0.75) + Math.random() * 0.5;
      const x = d.pos.x + Math.cos(a) * rad, z = d.pos.z + Math.sin(a) * rad;
      if (!clearOf(x, z, -0.6)) continue;
      const isBush = j === 0 && Math.random() < 0.7;
      const target = isBush ? sproutBush : sproutFlower;
      const idx = isBush ? nextBush++ % SPROUTS : nextFlower++ % SPROUTS;
      target.count = Math.max(target.count, idx + 1);
      if (!isBush) target.setColorAt(idx, col.set(['#ff7aa8', '#ffd23f', '#b28dff', '#ff9f43', '#7fd8ff'][Math.floor(Math.random() * 5)]));
      if (target.instanceColor) target.instanceColor.needsUpdate = true;
      sprouts.push({
        im: target,
        i: idx,
        pos: new THREE.Vector3(x, terrainInfo(x, z).h - 0.03, z),
        quat: new THREE.Quaternion().setFromAxisAngle(up, Math.random() * 6.28),
        k: isBush ? 0.45 + Math.random() * 0.25 : 1 + Math.random() * 0.4,
        t: -j * 0.12 - 0.15,
      });
    }
    return true;
  }

  const backOut = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  function update(dt) {
    leaves.update(dt);
    const dirty = new Set();
    for (const [key, sh] of shaking) {
      sh.t += dt;
      const d = sh.im.userData.inst[sh.i];
      const T = 0.9;
      const f = Math.max(0, 1 - sh.t / T);
      const wob = Math.sin(sh.t * 26) * f;
      tmpE.set(wob * 0.12, 0, wob * 0.16);
      tmpQ.setFromEuler(tmpE).premultiply(d.quat);
      const sy = 1 - Math.sin(Math.min(1, sh.t / 0.18) * Math.PI) * 0.12 + wob * 0.03;
      const sx = 1 + (1 - sy) * 0.6;
      m.compose(d.pos, tmpQ, s.set(d.k * sx, d.k * sy, d.k * sx));
      sh.im.setMatrixAt(sh.i, m);
      dirty.add(sh.im);
      if (sh.t >= T) {
        m.compose(d.pos, d.quat, s.setScalar(d.k));
        sh.im.setMatrixAt(sh.i, m);
        shaking.delete(key);
      }
    }
    for (let j = sprouts.length - 1; j >= 0; j--) {
      const sp = sprouts[j];
      sp.t += dt;
      const u = Math.min(1, Math.max(0, sp.t / 0.45));
      const k = u <= 0 ? 0.0001 : sp.k * backOut(u);
      m.compose(sp.pos, sp.quat, s.setScalar(k));
      sp.im.setMatrixAt(sp.i, m);
      dirty.add(sp.im);
      if (u >= 1) sprouts.splice(j, 1);
    }
    dirty.forEach((im) => (im.instanceMatrix.needsUpdate = true));
  }

  return { lampPts, setPlotClear, poke, update, pickables: [roundIM, pineIM, bushIM] };
}
