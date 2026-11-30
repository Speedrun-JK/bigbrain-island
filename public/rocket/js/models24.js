import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// ---------------- procedural textures ----------------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function steelTex() {
  const [c, g] = cv(1024, 2048); const R = rnd(7);
  g.fillStyle = '#c9ced5'; g.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '90,95,105'},${.03 + .05 * R()})`; g.fillRect(R() * 1024, 0, 6 + 40 * R(), 2048); }
  const rings = 34;
  for (let i = 0; i <= rings; i++) {
    const y = i * 2048 / rings;
    g.fillStyle = 'rgba(70,72,78,.55)'; g.fillRect(0, y - 2, 1024, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + 1, 1024, 2);
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${R() < .5 ? '150,120,90' : '110,115,125'},${.06 * R()})`; g.fillRect(R() * 1024, y, 80 + 300 * R(), 2048 / rings); }
  }
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = 'rgba(80,84,92,.25)'; g.fillRect(x, 0, 2, 2048); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${.05 * R()})`; g.fillRect(R() * 1024, R() * 2048, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function tileTex() {
  const [c, g] = cv(512, 512); g.fillStyle = '#16171a'; g.fillRect(0, 0, 512, 512); const R = rnd(3);
  const s = 32, h = s * Math.sqrt(3) / 2;
  for (let row = -1; row < 512 / h + 1; row++) for (let col = -1; col < 512 / s + 1; col++) {
    const x = col * s + (row % 2 ? s / 2 : 0), y = row * h; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(x + Math.cos(a) * s * .56, y + Math.sin(a) * s * .56); }
    g.closePath(); const v = 22 + 18 * R(); g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fill(); g.strokeStyle = '#4a4c52'; g.lineWidth = 1.5; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function concreteTex() {
  const [c, g] = cv(1024, 1024); const R = rnd(11); g.fillStyle = '#b9b7b2'; g.fillRect(0, 0, 1024, 1024);
  
  for (let i = 0; i < 25000; i++) { g.fillStyle = `rgba(0,0,0,${.06 * R()})`; g.fillRect(R() * 1024, R() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(60,58,55,.6)'; g.lineWidth = 3; for (let x = 0; x <= 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(1024, x); g.stroke(); }
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(40,38,36,.08)'; g.beginPath(); g.ellipse(R() * 1024, R() * 1024, 80 + 120 * R(), 40 + 60 * R(), R() * 3, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function noiseTex(base, var_, seed = 5, n = 30000, sz = 3) {
  const [c, g] = cv(1024, 1024); const R = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${var_},${.08 * R()})`; g.beginPath(); g.arc(R() * 1024, R() * 1024, 20 + 90 * R(), 0, 6.3); g.fill(); }
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${.08 * R()})`; g.fillRect(R() * 1024, R() * 1024, sz, sz); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function waterNormal() {
  const N = 256; const [c, g] = cv(N, N); const img = g.createImageData(N, N); const R = rnd(17);
  const waves = []; for (let i = 0; i < 14; i++) waves.push([1 + Math.floor(R() * 6), Math.floor(R() * 7) - 3, R() * 6.28, .3 + .7 * R()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let dx = 0, dy = 0;
    for (const [kx, ky, ph, a] of waves) { const s = Math.cos(2 * Math.PI * (kx * x + ky * y) / N + ph) * a; dx += s * kx; dy += s * ky; }
    const i = (y * N + x) * 4; img.data[i] = 128 + dx * 6; img.data[i + 1] = 128 + dy * 6; img.data[i + 2] = 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function softTex(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,.5)') {
  const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(.45, mid); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
export function smokeTex() {
  const [c, g] = cv(256, 256); const R = rnd(21);
  for (let i = 0; i < 40; i++) {
    const x = 128 + (R() - .5) * 110, y = 128 + (R() - .5) * 110, r = 30 + 50 * R(); const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  const m = g.createRadialGradient(128, 128, 60, 128, 128, 128); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
export function gradTex(stops) {
  const [c, g] = cv(4, 256); const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  return new THREE.CanvasTexture(c);
}
// ---------------- geometry helpers ----------------
const _up = new THREE.Vector3(0, 1, 0);
export function beam(a, b, w, d = w) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B);
  const g = new THREE.BoxGeometry(w, L, d); const q = new THREE.Quaternion().setFromUnitVectors(_up, B.clone().sub(A).normalize());
  const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)); g.applyMatrix4(m); return g;
}
export function boxAt(x, y, z, w, h, d, ry = 0) { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; }
export function cylAt(x, y, z, rt, rb, h, seg = 24, open = false) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open); g.translate(x, y, z); return g; }
export function merge(list) { return mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)); }
// ---------------- materials ----------------
export const M = {};
export function initMaterials() {
  const st = steelTex();
  M.steel = new THREE.MeshStandardMaterial({ color: 0xffffff, map: st, metalness: .82, roughness: .3 });
  M.steel2 = new THREE.MeshStandardMaterial({ color: 0xe6e8ec, map: st, metalness: .82, roughness: .34 });
  M.steelPlain = new THREE.MeshStandardMaterial({ color: 0xc6cad1, metalness: .85, roughness: .28 });
  M.dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, metalness: .6, roughness: .45 });
  M.darker = new THREE.MeshStandardMaterial({ color: 0x141518, metalness: .4, roughness: .6 });
  const tt = tileTex(); tt.repeat.set(14, 18);
  M.tiles = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tt, metalness: .1, roughness: .75 });
  M.bell = new THREE.MeshStandardMaterial({ color: 0x3a3c41, metalness: .9, roughness: .3, side: THREE.FrontSide });
  M.bellIn = new THREE.MeshStandardMaterial({ color: 0x24262a, metalness: .5, roughness: .5, side: THREE.BackSide, emissive: 0xff7a2a, emissiveIntensity: 0 });
  M.tower = new THREE.MeshStandardMaterial({ color: 0x6b7079, metalness: .55, roughness: .55 });
  M.towerD = new THREE.MeshStandardMaterial({ color: 0x3d4148, metalness: .5, roughness: .6 });
  M.arm = new THREE.MeshStandardMaterial({ color: 0x8d939d, metalness: .6, roughness: .45 });
  M.pad = new THREE.MeshStandardMaterial({ color: 0xffb020, metalness: .2, roughness: .5 });
  M.yellow = new THREE.MeshStandardMaterial({ color: 0xf0c020, metalness: .2, roughness: .5 });
  M.hydro = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: .95, roughness: .15 });
  M.white = new THREE.MeshPhysicalMaterial({ color: 0xf6f7fa, metalness: .05, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x1b2a3c, metalness: .2, roughness: .05, clearcoat: 1 });
  M.legRed = new THREE.MeshStandardMaterial({ color: 0xff3030, transparent: true, opacity: .6, emissive: 0xff1010, emissiveIntensity: .5 });
  const ct = concreteTex(); ct.repeat.set(5, 5); M.concrete = new THREE.MeshStandardMaterial({ map: ct, roughness: .9 });
  const sd = noiseTex('#b99d74', '120,95,60', 9); sd.repeat.set(320, 320); M.sand = new THREE.MeshStandardMaterial({ map: sd, roughness: 1 });
  const gr = noiseTex('#6d9a4a', '40,70,25', 13); gr.repeat.set(40, 40); M.grass = new THREE.MeshStandardMaterial({ map: gr, roughness: 1 });
  const on = waterNormal(); on.repeat.set(2200, 2200); M.ocean = new THREE.MeshStandardMaterial({ color: 0x1a4766, metalness: .1, roughness: .08, normalMap: on, normalScale: new THREE.Vector2(.3, .3) });
  M.tank = new THREE.MeshStandardMaterial({ color: 0xe9ebef, metalness: .5, roughness: .35 });
  M.building = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: .7, metalness: .2 });
  M.buildingD = new THREE.MeshStandardMaterial({ color: 0x5b6068, roughness: .6, metalness: .3 });
}
// ---------------- engines ----------------
function bellGeo(r0, r1, L) {
  const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(u, .7), -L * u)); }
  return new THREE.LatheGeometry(pts, 28);
}
export function engineCluster(n_out = 20, n_mid = 10, n_c = 3, R = 4.5) {
  const g = new THREE.Group(); const outer = [], inner = [];
  const rings = [[n_out, R * .85, .2, .6, 1.5], [n_mid, R * .53, .22, .66, 1.9], [n_c, R * .17, .24, .7, 2.1]];
  for (const [n, rr, r0, r1, L] of rings) for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * i / n + (n === n_mid ? .3 : 0); const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    const b = bellGeo(r0, r1, L); b.translate(x, 0, z); outer.push(b);
    const bi = bellGeo(r0 * .92, r1 * .94, L * .98); bi.translate(x, -.02, z); inner.push(bi);
    outer.push(cylAt(x, .25, z, r0 * 1.3, r0 * 1.1, .5, 14));
  }
  g.add(new THREE.Mesh(merge(outer), M.bell)); g.add(new THREE.Mesh(merge(inner), M.bellIn)); return g;
}
// ---------------- plume ----------------
export function makePlume(R = 4.5, L = 30) {
  const g = new THREE.Group();
  const at = gradTex([[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]);
  const layers = [[R * .95, R * 1.5, L, 0xff7a2a, .55], [R * .8, R * 1.05, L * .75, 0xffb05a, .7], [R * .55, R * .6, L * .45, 0xfff1d0, .95]];
  g.userData.cones = [];
  for (const [rt, rb, h, col, op] of layers) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, 40, 1, true); geo.translate(0, -h / 2, 0);
    const m = new THREE.MeshBasicMaterial({ color: col, alphaMap: at, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, m); g.add(mesh); g.userData.cones.push([mesh, op]);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex('rgba(255,240,210,1)', 'rgba(255,140,60,.45)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.scale.set(R * 7, R * 7, 1); sp.position.y = -1.5; g.add(sp); g.userData.sprite = sp;
  const pl = new THREE.PointLight(0xff9a4a, 0, 260, 1.4); pl.position.y = -6; g.add(pl); g.userData.light = pl;
  g.userData.set = (v, t) => {
    g.visible = v > .01; const fl = 1 + .07 * Math.sin(t * 53) + .05 * Math.sin(t * 31.7);
    for (const [mesh, op] of g.userData.cones) { mesh.material.opacity = op * v; mesh.scale.set(fl, (.6 + .4 * v) * (1 + .1 * Math.sin(t * 23)), fl); }
    sp.material.opacity = v; pl.intensity = 900 * v;
  };
  return g;
}
// ---------------- booster ----------------
export function makeBooster({ legs = false } = {}) {
  const g = new THREE.Group(); const L = 71, R = 4.5;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 61, 96, 1, true), M.steel); body.position.y = 5 + 30.5; body.material.map.repeat.set(2, 1); g.add(body);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.02, 5, 96, 1, true), M.steel2); skirt.position.y = 2.5; g.add(skirt);
  const d = [];
  // hot stage ring with vents
  d.push(cylAt(0, 68.25, 0, R * .97, R * .97, 4.5, 64, true));
  const vents = [];
  for (let i = 0; i < 36; i++) { const a = 2 * Math.PI * i / 36; vents.push(boxAt(Math.cos(a) * R * .99, 68.25, Math.sin(a) * R * .99, .35, 3.6, .7, -a)); }
  g.add(new THREE.Mesh(merge(d), M.darker));
  g.add(new THREE.Mesh(merge(vents), M.steelPlain));
  const bands = [cylAt(0, 66.1, 0, R * 1.01, R * 1.01, .3, 96, true), cylAt(0, 70.4, 0, R * 1.01, R * 1.01, .3, 96, true), cylAt(0, 5.1, 0, R * 1.012, R * 1.012, .25, 96, true)];
  g.add(new THREE.Mesh(merge(bands), M.steelPlain));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(R * .99, R * .99, .3, 96), M.steelPlain); cap.position.y = 70.7; g.add(cap);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R * .9, 48, 12, 0, Math.PI * 2, 0, .5), M.steelPlain); dome.position.y = 68; g.add(dome);
  // chines / raceway / pipes
  const ch = [];
  for (const a of [Math.PI / 2, -Math.PI / 2]) ch.push(boxAt(Math.cos(a) * (R + .18), 34, Math.sin(a) * (R + .18), .5, 58, .9, -a));
  ch.push(boxAt(Math.cos(.9) * (R + .2), 35, Math.sin(.9) * (R + .2), .6, 60, .45, -.9));
  for (const a of [2.2, 2.4]) ch.push(cylAt(Math.cos(a) * (R + .15), 35, Math.sin(a) * (R + .15), .12, .12, 60, 8));
  g.add(new THREE.Mesh(merge(ch), M.steelPlain));
  // catch pins (aligned with x axis, toward arms)
  const pins = []; for (const s of [-1, 1]) { pins.push(boxAt(s * (R + .6), 62.5, 0, 1.4, 1.2, 1.6)); pins.push(boxAt(s * (R + 1.2), 63.2, 0, .5, .4, 1.8)); }
  g.add(new THREE.Mesh(merge(pins), M.dark));
  // grid fins (4) at 45 deg
  const fin = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2; const parts = [];
    const W = 5.2, D = 4.2, T = .7;
    parts.push(boxAt(0, 0, -W / 2, D, T, .3), boxAt(0, 0, W / 2, D, T, .3), boxAt(D / 2, 0, 0, .3, T, W), boxAt(-D / 2, 0, 0, .3, T, W));
    for (let i = -14; i <= 14; i++) { const c0 = i * .42;
      for (const sg of [1, -1]) { const t0 = Math.max(-D / 2 - c0, -W / 2 * (sg > 0 ? 1 : 1)), t1 = Math.min(D / 2 - c0, W / 2);
        const lo = sg > 0 ? Math.max(-D / 2 - c0, -W / 2) : Math.max(-D / 2 - c0, -W / 2), hi = Math.min(D / 2 - c0, W / 2);
        if (hi - lo < .1) continue; const ax0 = c0 + lo, az0 = sg * lo, ax1 = c0 + hi, az1 = sg * hi; const ln = Math.hypot(ax1 - ax0, az1 - az0); const bb = new THREE.BoxGeometry(ln, T * .95, .07); bb.rotateY(Math.atan2(-(az1 - az0), ax1 - ax0)); bb.translate((ax0 + ax1) / 2, 0, (az0 + az1) / 2); parts.push(bb); } }
    const fg = merge(parts.map(p => p));
    // clip lattice roughly by scaling: keep as is but inside frame bounding
    const hinge = [boxAt(-D / 2 - .6, 0, 0, 1.4, 1.2, 1.6), boxAt(-D / 2 - 1.2, -.9, 0, .5, 2.0, .8)];
    const all = merge([fg, ...hinge]); all.translate(R + .6 + D / 2 + .5, 0, 0); all.rotateY(-a); all.translate(0, 64.5, 0); fin.push(all);
  }
  const finMesh = new THREE.Mesh(merge(fin), M.dark); g.add(finMesh);
  // aft
  const aft = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R * .95, .6, 64), M.darker); aft.position.y = .1; g.add(aft);
  const eng = engineCluster(); eng.position.y = -.2; g.add(eng);
  const plume = makePlume(R, 34); plume.position.y = -2; g.add(plume); g.userData.plume = plume;
  if (legs) {
    const lg = [];
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      const top = [ca * (R + .3), 16, sa * (R + .3)], foot = [ca * (R + 8), -3, sa * (R + 8)], mid = [ca * (R + .3), 4, sa * (R + .3)];
      lg.push(beam(top, foot, 1.0, .8), beam(mid, [ca * (R + 5.5), 3.2, sa * (R + 5.5)], .45), cylAt(foot[0], foot[1] + .2, foot[2], 1.1, 1.3, .5, 20));
    }
    const legMesh = new THREE.Mesh(merge(lg), M.dark); g.add(legMesh); g.userData.legs = legMesh;
  }
  g.userData.setFire = (v, t) => { plume.userData.set(v, t); M.bellIn.emissiveIntensity = 1.6 * v; };
  return g;
}
export function makeShip() {
  const g = new THREE.Group(); const R = 4.5;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 34, 96, 1, true), M.steel); body.position.y = 17; g.add(body);
  const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24; prof.push(new THREE.Vector2(R * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - .05 * u) + .001, 16 * u)); }
  const nose = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), M.steelPlain); nose.position.y = 34; g.add(nose);
  // heat shield half
  const hs = new THREE.Mesh(new THREE.CylinderGeometry(R + .04, R + .04, 34, 64, 1, true, Math.PI * .5, Math.PI), M.tiles); hs.position.y = 17; g.add(hs);
  const hsn = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x + .04, p.y)), 64, Math.PI * .5, Math.PI), M.tiles); hsn.position.y = 34; g.add(hsn);
  // flaps
  const fl = [];
  const flap = (y, w, h, sgn) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, h * .15); s.lineTo(w * .95, h * .85); s.lineTo(0, h); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: .35, bevelEnabled: false }); e.translate(0, 0, -.17); e.rotateY(sgn > 0 ? 0 : Math.PI); e.translate(sgn * (R - .2), y, 0); return e; };
  fl.push(flap(1.5, 4.6, 11, 1), flap(1.5, 4.6, 11, -1), flap(37, 3.2, 7, 1), flap(37, 3.2, 7, -1));
  g.add(new THREE.Mesh(merge(fl), M.tiles));
  const eng = engineCluster(3, 3, 0, 3.2); eng.position.y = -.1; g.add(eng);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, .3, 96, 1, true), M.steelPlain); band.position.y = .2; g.add(band);
  return g;
}
// ---------------- tower ----------------
export const ARM_Y = 84 - 21.5; // arm height relative... (set in scene)
export function makeTower({ H = 145 } = {}) {
  const g = new THREE.Group(); const S = 6.0; const parts = [], dparts = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(boxAt(sx * S, H / 2, sz * S, 1.1, H, 1.1));
  const bay = 9;
  for (let y = 6; y < H - 2; y += bay) {
    for (const [a, b] of [[[-S, y, -S], [S, y, -S]], [[-S, y, S], [S, y, S]], [[-S, y, -S], [-S, y, S]], [[S, y, -S], [S, y, S]]]) parts.push(beam(a, b, .7));
    const y2 = Math.min(y + bay, H - 2);
    for (const f of [[[-S, -S], [S, -S]], [[-S, S], [S, S]], [[-S, -S], [-S, S]], [[S, -S], [S, S]]]) {
      const [p, q] = f; parts.push(beam([p[0], y, p[1]], [q[0], y2, q[1]], .4), beam([q[0], y, q[1]], [p[0], y2, p[1]], .4));
    }
    dparts.push(beam([-S, y + bay / 2, -S], [S, y + bay / 2, S], .3), beam([S, y + bay / 2, -S], [-S, y + bay / 2, S], .3));
  }
  // rails on front face
  for (const sx of [-1, 1]) parts.push(boxAt(sx * 3.2, H / 2, -S - .7, .9, H - 6, .9));
  // top crane
  parts.push(boxAt(0, H + 1, 0, 2 * S + 2, 1.2, 2 * S + 2));
  parts.push(beam([-4, H + 1.5, -4], [-4, H + 9, -4], .8), beam([-4, H + 9, -4], [14, H + 4, -4], .9), beam([-4, H + 9, -4], [-10, H + 3, -4], .7));
  g.add(new THREE.Mesh(merge(parts), M.tower)); g.add(new THREE.Mesh(merge(dparts), M.towerD));
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.12, .45, 22, 10), M.towerD); rod.position.set(3, H + 12, 3); g.add(rod);
  // interior pipes / elevator shaft
  const inner = [boxAt(0, H / 2, 0, 5, H, 5)]; g.add(new THREE.Mesh(merge(inner), M.towerD));
  for (const [x, z] of [[4, 4], [-4, 4]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, H, 12), M.steelPlain); p.position.set(x, H / 2, z); g.add(p); }
  return g;
}
export function makeCarriage() {
  const g = new THREE.Group(); const S = 6;
  const p = [boxAt(0, 0, -S - 1.8, 2 * S + 3, 7, 1.4), boxAt(-S - 1.2, 0, -S + 1, 1.2, 7, 6), boxAt(S + 1.2, 0, -S + 1, 1.2, 7, 6)];
  for (let i = -3; i <= 3; i++) p.push(beam([i * 2, -3.5, -S - 2.6], [i * 2 + 2, 3.5, -S - 2.6], .35));
  p.push(boxAt(0, 4, -S - 1.8, 2 * S + 4, .6, 3), boxAt(0, -4, -S - 1.8, 2 * S + 4, .6, 3));
  g.add(new THREE.Mesh(merge(p), M.tower)); return g;
}
export function makeArm(side) {
  // arm local: hinge at origin, extends along -z, length 32
  const g = new THREE.Group(); const L = 32, Ht = 4.2; const p = [], pads = [];
  const s = side;
  for (const y of [Ht / 2, -Ht / 2]) for (const x of [-.9, .9]) p.push(beam([x, y, -1], [x * .8, y * .85, -L], 1.0, 1.0));
  for (let z = -2; z > -L + 1; z -= 3) {
    p.push(beam([-.9, -Ht / 2, z], [-.9, Ht / 2, z - 3], .35), beam([.9, -Ht / 2, z], [.9, Ht / 2, z - 3], .35));
    p.push(beam([-.9, Ht / 2, z], [.9, Ht / 2, z], .3), beam([-.9, -Ht / 2, z], [.9, -Ht / 2, z], .3));
  }
  p.push(boxAt(0, 0, -1.5, 2.8, Ht + 1.2, 4), boxAt(0, 0, -L + .4, 2.2, Ht * .9, 1.4));
  // side skin near root
  p.push(boxAt(-s * 1.05, 0, -6, .15, Ht, 9));
  g.add(new THREE.Mesh(merge(p), M.arm));
  // catch rails + shock pads on top inner edge
  pads.push(boxAt(-s * 1.0, Ht / 2 + .55, -L / 2 - 4, 1.0, .8, L - 14));
  for (let z = -10; z > -L + 3; z -= 4) pads.push(boxAt(-s * 1.0, Ht / 2 + 1.05, z, 1.1, .35, 1.6));
  g.add(new THREE.Mesh(merge(pads), M.pad));
  // hydraulic actuator
  const hy = new THREE.Mesh(merge([beam([s * 2.5, 0, 1.5], [s * .4, .5, -12], .6)]), M.hydro); g.add(hy);
  return g;
}
export function makeMount() {
  const g = new THREE.Group(); const p = [];
  const prof = [new THREE.Vector2(6.5, 0), new THREE.Vector2(10.5, 0), new THREE.Vector2(10.5, 3.2), new THREE.Vector2(6.5, 3.2)];
  const ring = new THREE.LatheGeometry([...prof, prof[0]], 64); ring.translate(0, 17, 0); p.push(ring);
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; p.push(beam([Math.cos(a) * 9, 17, Math.sin(a) * 9], [Math.cos(a) * 13, 0, Math.sin(a) * 13], 2.4, 2.4)); }
  for (let i = 0; i < 20; i++) { const a = 2 * Math.PI * i / 20; p.push(boxAt(Math.cos(a) * 7.2, 20.6, Math.sin(a) * 7.2, .8, .8, .8)); }
  g.add(new THREE.Mesh(merge(p), M.tower));
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 1.2, 48), M.darker); plate.position.y = .6; g.add(plate);
  const pipes = []; for (const a of [0, 2.1, 4.2]) pipes.push(cylAt(Math.cos(a) * 12, 9, Math.sin(a) * 12, .6, .6, 18, 12));
  g.add(new THREE.Mesh(merge(pipes), M.steelPlain));
  return g;
}
export function makeTankFarm() {
  const g = new THREE.Group(); const tk = [], dk = [];
  for (let i = 0; i < 6; i++) { const x = 75 + i * 11, z = 50 + (i % 2) * 14; tk.push(cylAt(x, 14, z, 4.5, 4.5, 28, 40)); const s = new THREE.SphereGeometry(4.5, 32, 12, 0, 6.3, 0, Math.PI / 2); s.translate(x, 28, z); tk.push(s); dk.push(boxAt(x, .5, z, 11, 1, 11)); }
  for (let i = 0; i < 3; i++) { const s = new THREE.SphereGeometry(7, 40, 24); s.translate(-80 - i * 17, 9, 70); tk.push(s); for (let k = 0; k < 4; k++) dk.push(cylAt(-80 - i * 17 + (k % 2 ? 5 : -5), 3, 70 + (k < 2 ? 5 : -5), .5, .5, 6, 8)); }
  for (let i = 0; i < 4; i++) { const c = new THREE.CylinderGeometry(3, 3, 30, 32); c.rotateZ(Math.PI / 2); c.translate(60 + 0, 3.5, 95 + i * 8); tk.push(c); }
  g.add(new THREE.Mesh(merge(tk), M.tank)); g.add(new THREE.Mesh(merge(dk), M.buildingD));
  const b = [boxAt(-90, 8, -40, 30, 16, 22), boxAt(-60, 5, -90, 18, 10, 14), boxAt(110, 10, -60, 26, 20, 30), boxAt(-140, 12, 30, 40, 24, 30)];
  g.add(new THREE.Mesh(merge(b), M.building));
  return g;
}
// ---------------- airliner ----------------
export function makePlane() {
  const g = new THREE.Group(); const prof = [];
  const L = 16, R = 1.3;
  for (let i = 0; i <= 40; i++) { const u = i / 40; let r = R; if (u < .12) r = R * Math.sqrt(u / .12) ** .8; if (u > .72) r = R * (1 - (u - .72) / .28 * .82); prof.push(new THREE.Vector2(Math.max(.02, r), u * L)); }
  const fus = new THREE.LatheGeometry(prof, 48); fus.rotateZ(-Math.PI / 2); fus.translate(-L / 2, 0, 0);
  // geometry axis: +x forward? lathe along y -> rotateZ(-90) maps y->x : nose at x = -L/2 ... flip so nose at +x
  fus.rotateY(Math.PI);
  g.add(new THREE.Mesh(fus, M.white));
  // windows strip
  const w = []; for (let i = 0; i < 22; i++) for (const s of [-1, 1]) w.push(boxAt(-4.5 + i * .5, .45, s * (R - .02), .22, .3, .06));
  w.push(boxAt(7.3, .55, 0, .5, .35, 1.6));
  g.add(new THREE.Mesh(merge(w), M.glass));
  const wing = (s) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.6, 0); sh.lineTo(-1.2, 8.5); sh.lineTo(-2.4, 8.5); sh.closePath(); const e = new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .08, bevelThickness: .06, bevelSegments: 2 }); e.rotateX(s * Math.PI / 2); e.translate(.5, -.55, 0); if (s < 0) { } return e; };
  const wg = [wing(-1), wing(1)];
  const tail = (s) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.3, 0); sh.lineTo(-.6, 3.2); sh.lineTo(-1.3, 3.2); sh.closePath(); const e = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); e.rotateX(s * Math.PI / 2); e.translate(-6.6, .3, 0); return e; };
  wg.push(tail(-1), tail(1));
  g.add(new THREE.Mesh(merge(wg), M.white));
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(2.8, 0); fin.lineTo(.2, 4.2); fin.lineTo(-.9, 4.2); fin.closePath();
  const fg = new THREE.ExtrudeGeometry(fin, { depth: .18, bevelEnabled: false }); fg.translate(-7.8, .8, -.09);
  const finMat = new THREE.MeshStandardMaterial({ color: 0xff6a1f, roughness: .35, metalness: .1 });
  g.add(new THREE.Mesh(fg, finMat));
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(R + .01, R + .01, 10, 48, 1, true, Math.PI * .1, Math.PI * .8), finMat); stripe.rotation.z = Math.PI / 2; stripe.position.set(-.5, 0, 0); stripe.scale.set(1, 1, 1);
  const ng = []; for (const s of [-1, 1]) { const n = new THREE.CylinderGeometry(.55, .5, 2.6, 28); n.rotateZ(Math.PI / 2); n.translate(1.2, -1.1, s * 3.3); ng.push(n); ng.push(beam([1.4, -.6, s * 3.3], [1.0, -.25, s * 3.3], .25)); }
  g.add(new THREE.Mesh(merge(ng), M.steelPlain));
  const intake = []; for (const s of [-1, 1]) { const d = new THREE.CircleGeometry(.47, 24); d.rotateY(Math.PI / 2); d.translate(2.51, -1.1, s * 3.3); intake.push(d); }
  g.add(new THREE.Mesh(merge(intake), M.darker));
  return g;
}
export function makeBin() {
  const g = new THREE.Group(); const green = new THREE.MeshStandardMaterial({ color: 0x2f6b46, roughness: .55, metalness: .05 });
  const prof = [new THREE.Vector2(.01, 0), new THREE.Vector2(7, 0), new THREE.Vector2(8.4, 13), new THREE.Vector2(8.9, 13.3), new THREE.Vector2(8.9, 13.9), new THREE.Vector2(8.0, 13.9), new THREE.Vector2(7.6, 1.2), new THREE.Vector2(.01, 1.2)];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), green));
  const ribs = []; for (let i = 0; i < 16; i++) { const a = 2 * Math.PI * i / 16; ribs.push(beam([Math.cos(a) * 7.1, .6, Math.sin(a) * 7.1], [Math.cos(a) * 8.5, 12.6, Math.sin(a) * 8.5], .5, .4)); }
  g.add(new THREE.Mesh(merge(ribs), green));
  const lid = new THREE.Group(); const lidMesh = new THREE.Mesh(merge([cylAt(0, .3, 0, 9.3, 9.3, .6, 64), cylAt(0, .8, 0, 8.6, 9.2, .5, 64), boxAt(0, 1.2, -7.6, 3, .5, 1.2)]), new THREE.MeshStandardMaterial({ color: 0x2a5c3d, roughness: .5 }));
  lidMesh.position.z = -9.0; lid.add(lidMesh); lid.position.set(0, 13.9, 9.0); g.add(lid); g.userData.lid = lid;
  const wh = []; for (const s of [-1, 1]) { const c = new THREE.CylinderGeometry(1.4, 1.4, .9, 24); c.rotateZ(Math.PI / 2); c.translate(s * 6.8, 1.4, 6.5); wh.push(c); }
  g.add(new THREE.Mesh(merge(wh), M.darker)); return g;
}
export function makeTree(x, z, s = 1) {
  const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35 * s, .5 * s, 4 * s, 10), new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .9 })); tr.position.y = 2 * s; g.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: .85 });
  for (const [dx, dy, dz, r] of [[0, 6, 0, 2.6], [1.4, 5, .6, 1.9], [-1.3, 5.2, -.4, 2], [.2, 7.3, -.3, 1.8]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 2), lm); b.position.set(dx * s, dy * s, dz * s); g.add(b); }
  g.position.set(x, 0, z); return g;
}
