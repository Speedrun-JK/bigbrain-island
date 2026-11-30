// BigBrain kit v31: "Build a Rocket to Space" — ASCENDA MOONSHOT rocket with open top + 5,000 seats,
// fuel sight-glass gauge, launch mount w/ hold-down clamps, hologram parts (fins/boosters/pizza oven), moon.
import * as THREE from 'three';
import * as MD from './models24.js';
const { boxAt, cylAt, merge, beam } = MD;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function tex(c, rep = null) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
export const RR = 10;             // rocket radius (m)
export const Y_TANK0 = 7, Y_TANK1 = 41, Y_PAX0 = 44, DECKH = 4, NDECK = 10;
export const Y_TOP = Y_PAX0 + DECKH * NDECK; // 84
export const CUT = 1.75;           // cutaway width (rad), centered on +z
export const SEATS_PER_DECK = 500, NSEAT = 5000;
const TAU = Math.PI * 2;
// ---------------- textures ----------------
function hullTex(kind) { // kind: 'tank' | 'pax'
  const W = 4096, Hh = kind === 'tank' ? 1536 : 1800; const [c, g] = cv(W, Hh); const R = rnd(kind === 'tank' ? 31 : 37);
  g.fillStyle = '#eef0f3'; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '150,155,165'},${.025 + .04 * R()})`; g.fillRect(R() * W, R() * Hh, 60 + 300 * R(), 30 + 160 * R()); }
  const rows = kind === 'tank' ? 9 : 10, cols = 48;
  for (let r = 0; r <= rows; r++) { const y = r * Hh / rows; g.fillStyle = 'rgba(90,96,106,.55)'; g.fillRect(0, y - 2, W, 3); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, y + 1, W, 2);
    for (let x = 0; x < W; x += 22) { g.fillStyle = 'rgba(110,115,125,.5)'; g.beginPath(); g.arc(x + 11, y + 9, 2.2, 0, 6.3); g.fill(); } }
  for (let cI = 0; cI < cols; cI++) { const x = cI * W / cols; g.fillStyle = 'rgba(95,100,110,.35)'; g.fillRect(x, 0, 2, Hh); }
  // u = 0.5 faces +z (thetaStart = PI). accent stripes
  g.fillStyle = '#ff7a1a'; if (kind === 'tank') { g.fillRect(0, 40, W, 26); g.fillRect(0, Hh - 70, W, 18); } else { g.fillRect(0, Hh - 40, W, 22); }
  g.fillStyle = '#1d2230'; if (kind === 'tank') g.fillRect(0, 70, W, 10);
  if (kind === 'tank') { // vertical logo, right of front (theta ~ +0.42)
    const u = ((0.42 - Math.PI) / TAU % 1 + 1) % 1; g.save(); g.translate(u * W, Hh / 2); g.rotate(-Math.PI / 2);
    g.font = 'bold 230px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#151a26'; g.fillText('ASCENDA', 0, 0);
    g.font = '90px Anton, Impact, sans-serif'; g.fillStyle = '#ff7a1a'; g.fillText('MOONSHOT · 5000', 0, 190); g.restore();
    // soot gradient bottom
    const gr = g.createLinearGradient(0, Hh * .78, 0, Hh); gr.addColorStop(0, 'rgba(40,30,25,0)'); gr.addColorStop(1, 'rgba(40,30,25,.35)'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  }
  for (let i = 0; i < 20000; i++) { g.fillStyle = `rgba(0,0,0,${.035 * R()})`; g.fillRect(R() * W, R() * Hh, 2, 2); }
  return tex(c);
}
function hazardTex() { const [c, g] = cv(1024, 64); g.fillStyle = '#f2c21b'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#1a1a1c';
  for (let x = -64; x < 1100; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.closePath(); g.fill(); } return tex(c, [24, 1]); }
function floorTex() { const [c, g] = cv(1024, 1024); g.fillStyle = '#5d6673'; g.fillRect(0, 0, 1024, 1024); const R = rnd(4);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${.05 * R()})`; g.fillRect(R() * 1024, R() * 1024, 3, 3); }
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(1024, x); g.stroke(); }
  // aisle rings (floor uv: circle geometry maps disc to square)
  g.strokeStyle = 'rgba(255,150,60,.55)'; g.lineWidth = 5; g.setLineDash([22, 16]);
  for (let r = 0.2; r < .5; r += .08) { g.beginPath(); g.arc(512, 512, r * 1024, 0, 6.3); g.stroke(); }
  return tex(c); }
export function plateTex(num, name, state = 'empty') { // seat nameplate canvas
  const [c, g] = cv(512, 256); g.fillStyle = state === 'empty' ? '#1b2130' : '#2a1608'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = state === 'empty' ? '#5c6a85' : '#ff8a2a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 240);
  g.font = '58px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff9a3a'; g.fillText('SEAT #' + String(num).padStart(4, '0'), 256, 82);
  g.font = (name.length > 12 ? 52 : 70) + 'px Anton, Impact, sans-serif'; g.fillStyle = state === 'empty' ? '#9aa6bd' : '#ffffff'; g.fillText(name, 256, 190); return tex(c); }
// ---------------- materials ----------------
export const MM = {};
function phys(col, rough = .4, metal = 0, extra = {}) { return new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, metalness: metal, ...extra }); }
export function initMat() {
  MD.initMaterials();
  MM.hullTank = phys(0xffffff, .32, .05, { map: hullTex('tank'), clearcoat: .6, clearcoatRoughness: .2 });
  MM.hullPax = phys(0xffffff, .32, .05, { map: hullTex('pax'), clearcoat: .6, clearcoatRoughness: .2 });
  MM.inner = new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: .7, metalness: .1, side: THREE.BackSide });
  MM.cutFace = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: .55, metalness: .1, emissive: 0x3a1400, emissiveIntensity: .4 });
  MM.dark = new THREE.MeshStandardMaterial({ color: 0x232731, roughness: .45, metalness: .6 });
  MM.black = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: .6, metalness: .3 });
  MM.metal = new THREE.MeshStandardMaterial({ color: 0xb8bec8, roughness: .28, metalness: .9 });
  MM.floor = new THREE.MeshStandardMaterial({ map: floorTex(), roughness: .8, metalness: .1 });
  MM.hazard = new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: .6 });
  MM.led = new THREE.MeshStandardMaterial({ color: 0xffe2b8, emissive: 0xffd09a, emissiveIntensity: 1.1, roughness: .5 });
  MM.port = new THREE.MeshStandardMaterial({ color: 0x223044, emissive: 0xffb36a, emissiveIntensity: .55, roughness: .1, metalness: .3 });
  MM.seatFrame = new THREE.MeshStandardMaterial({ color: 0xd9dde4, roughness: .35, metalness: .6 });
  MM.cushion = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .75, metalness: 0 });
  MM.glass = phys(0x9fc6e8, .35, 0, { transparent: true, opacity: .18, depthWrite: false });
  MM.fuel = new THREE.MeshStandardMaterial({ color: 0x3fd0ff, emissive: 0x1a9ad8, emissiveIntensity: .9, roughness: .2, transparent: true, opacity: .92 });
  MM.red = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1a1a, emissiveIntensity: 0, roughness: .4 });
  MM.yellow = new THREE.MeshStandardMaterial({ color: 0xf2c21b, roughness: .45, metalness: .3 });
  MM.holo = new THREE.MeshBasicMaterial({ color: 0x46d6ff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  MM.holoLine = new THREE.LineBasicMaterial({ color: 0x8ae8ff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
}
const M_ = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
// ---------------- seats ----------------
export function seatGeo() { // local: seat faces +z, origin at floor. ~0.56 wide
  const frame = [boxAt(0, .2, 0, .08, .4, .08), boxAt(0, .02, 0, .42, .04, .42), boxAt(-.25, .55, -.02, .05, .06, .42), boxAt(.25, .55, -.02, .05, .06, .42),
    boxAt(-.25, .45, .14, .04, .18, .04), boxAt(.25, .45, .14, .04, .18, .04), boxAt(0, .74, -.25, .5, .7, .05)];
  const cush = [boxAt(0, .45, .02, .5, .1, .48), boxAt(0, .8, -.21, .46, .62, .1), boxAt(0, 1.2, -.22, .42, .24, .12)];
  return [merge(frame), merge(cush)];
}
export function seatLayout() { // returns array of {deck, x, z, a, r} — index 0 = seat #0001 (top deck, front)
  const radii = []; for (let r = 2.7; r <= 9.05; r += .79) radii.push(r);
  const sum = radii.reduce((a, b) => a + b, 0); const counts = radii.map(r => Math.round(SEATS_PER_DECK * r / sum));
  counts[counts.length - 1] += SEATS_PER_DECK - counts.reduce((a, b) => a + b, 0);
  const out = [];
  for (let d = NDECK - 1; d >= 0; d--) { // top deck first
    for (let ri = radii.length - 1; ri >= 0; ri--) { const n = counts[ri], r = radii[ri];
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + (ri % 2) * .5 / n * TAU; out.push({ deck: d, r, a, x: r * Math.sin(a), z: r * Math.cos(a) }); } } }
  return out;
}
// ---------------- rocket ----------------
export function makeRocket() {
  const G = new THREE.Group(); const U = G.userData;
  // ENGINE SKIRT 0..7
  G.add(M_(new THREE.CylinderGeometry(RR, RR * 1.04, Y_TANK0, 128, 1, true), MM.black)).position.y = Y_TANK0 / 2;
  { const p = []; for (let i = 0; i < 48; i++) { const a = TAU * i / 48; p.push(boxAt(RR * 1.045 * Math.sin(a), 3.2, RR * 1.045 * Math.cos(a), .35, 5.4, .3, a)); }
    p.push(cylAt(0, 6.9, 0, RR * 1.012, RR * 1.012, .35, 128, true), cylAt(0, .25, 0, RR * 1.05, RR * 1.05, .5, 128, true)); G.add(M_(merge(p), MM.dark)); }
  { const base = new THREE.Mesh(new THREE.CylinderGeometry(RR * 1.03, RR * 1.03, .4, 96), MM.black); base.position.y = .05; G.add(base);
    const eng = MD.engineCluster(24, 12, 5, 4.5); eng.scale.setScalar(2.05); eng.position.y = -.05; G.add(eng); U.eng = eng;
    const plume = MD.makePlume(RR * .95, 60); plume.position.y = -4; G.add(plume); U.plume = plume; }
  // FUEL TANK 7..41 (thetaStart PI so u=.5 faces +z)
  { const t = M_(new THREE.CylinderGeometry(RR, RR, Y_TANK1 - Y_TANK0, 160, 1, true, Math.PI, TAU), MM.hullTank); t.position.y = (Y_TANK0 + Y_TANK1) / 2; G.add(t); }
  { const p = []; // stringers + raceway + RCS pods + chines
    for (const a of [1.35, -2.2]) p.push(boxAt(RR * 1.02 * Math.sin(a), 24, RR * 1.02 * Math.cos(a), .9, 33, .55, a));
    for (const a of [1.6, 1.72]) p.push(cylAt(RR * 1.02 * Math.sin(a), 24, RR * 1.02 * Math.cos(a), .16, .16, 34, 8));
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; const x = RR * 1.03 * Math.sin(a), z = RR * 1.03 * Math.cos(a); p.push(boxAt(x, 38.2, z, 1.6, 2.2, .8, a)); for (const dy of [-.5, .5]) p.push(cylAt(x * 1.03, 38.2 + dy, z * 1.03, .18, .25, .5, 10)); }
    G.add(M_(merge(p), MM.metal)); }
  // fuel sight-glass gauge at theta = -0.42
  { const a = -0.42, gx = Math.sin(a), gz = Math.cos(a), H = 28, y0 = 10; const g = new THREE.Group(); g.position.set(gx * (RR + .05), 0, gz * (RR + .05)); g.rotation.y = a; G.add(g);
    const fr = [boxAt(-1.45, y0 + H / 2, .25, .35, H + .9, .55), boxAt(1.45, y0 + H / 2, .25, .35, H + .9, .55), boxAt(0, y0 - .3, .25, 3.25, .45, .55), boxAt(0, y0 + H + .3, .25, 3.25, .45, .55)];
    for (let i = 1; i < 8; i++) fr.push(boxAt(0, y0 + i * H / 8, .5, 2.6, .07, .06));
    g.add(M_(merge(fr), MM.dark));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.6, H), new THREE.MeshStandardMaterial({ color: 0x0c1420, roughness: .4 })); back.position.set(0, y0 + H / 2, .06); g.add(back);
    const fuelGeo = new THREE.BoxGeometry(2.5, 1, .3); fuelGeo.translate(0, .5, 0); const fuel = new THREE.Mesh(fuelGeo, MM.fuel); fuel.position.set(0, y0, .25); fuel.scale.y = .001; g.add(fuel);
    const surf = new THREE.Mesh(new THREE.BoxGeometry(2.5, .12, .32), new THREE.MeshBasicMaterial({ color: 0xbff4ff })); surf.position.set(0, y0, .25); g.add(surf);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.7, H), MM.glass); gl.position.set(0, y0 + H / 2, .54); g.add(gl);
    // tick labels canvas
    const [c, cx] = cv(256, 2048); cx.fillStyle = 'rgba(16,22,34,.9)'; cx.fillRect(0, 0, 256, 2048); cx.font = '64px Anton, Impact, sans-serif'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    for (let i = 0; i <= 8; i++) { const y = 2048 - 40 - i * (2048 - 80) / 8; cx.fillStyle = '#ffffff'; cx.fillRect(0, y - 4, 60, 8); cx.fillStyle = i === 8 ? '#ffb23a' : '#e8eef8';
      cx.fillText(i === 8 ? '38.4K L' : (i * 4.8).toFixed(1).replace('.0', '') + 'K', 72, y); }
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.2, H + 1.1), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); lab.position.set(2.85, y0 + H / 2, .12); g.add(lab);
    const [c2, x2] = cv(512, 128); x2.font = '92px Anton, Impact, sans-serif'; x2.textAlign = 'center'; x2.fillStyle = '#1d2230'; x2.fillText('FUEL', 256, 100);
    const ft = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .85), new THREE.MeshBasicMaterial({ map: tex(c2), transparent: true })); ft.position.set(0, y0 + H + 1.3, .2); g.add(ft);
    U.gauge = g; U.setFuel = (k) => { fuel.scale.y = Math.max(.001, H * k); surf.position.y = y0 + H * k + .02; surf.visible = k > .002; };
    U.gaugeY = [y0, H]; }
  // INTERSTAGE 41..44
  { const p = [cylAt(0, 42.5, 0, RR * .995, RR * .995, 3, 128, true)]; G.add(M_(merge(p), MM.black));
    const v = []; for (let i = 0; i < 60; i++) { const a = TAU * i / 60; v.push(boxAt(RR * 1.005 * Math.sin(a), 42.5, RR * 1.005 * Math.cos(a), .5, 2.2, .12, a)); }
    v.push(cylAt(0, 41.05, 0, RR * 1.015, RR * 1.015, .25, 128, true), cylAt(0, 43.95, 0, RR * 1.015, RR * 1.015, .25, 128, true)); G.add(M_(merge(v), MM.metal)); }
  // PASSENGER SECTION 44..84 with cutaway centered on +z
  const th0 = CUT / 2, thL = TAU - CUT, wallT = .45, Hp = Y_TOP - Y_PAX0, yc = (Y_PAX0 + Y_TOP) / 2;
  { const o = M_(new THREE.CylinderGeometry(RR, RR, Hp, 160, 1, true, th0, thL), MM.hullPax); o.position.y = yc; G.add(o);
    const i = new THREE.Mesh(new THREE.CylinderGeometry(RR - wallT, RR - wallT, Hp, 160, 1, true, th0, thL), MM.inner); i.position.y = yc; i.receiveShadow = true; G.add(i);
    const cf = []; for (const a of [th0, -th0]) { const b = boxAt(0, yc, RR - wallT / 2, .02, Hp, wallT); b.rotateY(a); cf.push(b); }
    // cut face thickness: thin boxes rotated to the cut angle (rotate about y after placing at +z radius)
    const faces = []; for (const a of [th0, -th0]) { const b = new THREE.BoxGeometry(.06, Hp, wallT); b.translate(0, yc, RR - wallT / 2); b.rotateY(a); faces.push(b); }
    G.add(M_(merge(faces), MM.cutFace)); }
  // portholes on hull (skip cut)
  { const fr = [], gl = [];
    for (let d = 0; d < NDECK; d++) { const y = Y_PAX0 + d * DECKH + 2.0; for (let k = 0; k < 40; k++) { const a = TAU * (k + .5 * (d % 2)) / 40; const aa = ((a + Math.PI) % TAU) - Math.PI; if (Math.abs(aa) < th0 + .08) continue;
      const r1 = new THREE.TorusGeometry(.42, .09, 8, 24); r1.rotateY(a); r1.translate(RR * 1.005 * Math.sin(a), y, RR * 1.005 * Math.cos(a)); fr.push(r1);
      const c = new THREE.CircleGeometry(.4, 20); c.rotateY(a); c.translate(RR * 1.002 * Math.sin(a), y, RR * 1.002 * Math.cos(a)); gl.push(c); } }
    G.add(M_(merge(fr), MM.metal)); G.add(new THREE.Mesh(merge(gl), MM.port)); }
  // decks: floors, ceilings LED rings, core
  { const fl = [], edge = [], led = [];
    for (let d = 0; d < NDECK; d++) { const y = Y_PAX0 + d * DECKH; const f = new THREE.CylinderGeometry(RR - wallT, RR - wallT, .3, 120); f.translate(0, y + .15, 0); fl.push(f);
      edge.push(cylAt(0, y + .15, 0, RR - wallT + .02, RR - wallT + .02, .32, 120, true));
      for (const rr of [4.6, 7.4]) { const t = new THREE.TorusGeometry(rr, .07, 6, 120); t.rotateX(Math.PI / 2); t.translate(0, y + DECKH - .05, 0); if (d < NDECK - 1) led.push(t); } }
    const floors = new THREE.Mesh(merge(fl), MM.floor); floors.receiveShadow = true; floors.castShadow = true; G.add(floors);
    G.add(M_(merge(edge), MM.dark)); if (led.length) G.add(new THREE.Mesh(merge(led), MM.led));
    const core = M_(new THREE.CylinderGeometry(1.8, 1.8, Hp + 2, 48), MM.metal); core.position.y = yc + 1; G.add(core);
    const cs = []; for (let d = 0; d < NDECK; d++) { cs.push(cylAt(0, Y_PAX0 + d * DECKH + 2.2, 0, 1.83, 1.83, .12, 48, true)); }
    G.add(new THREE.Mesh(merge(cs), MM.led));
    // core door per deck facing +z + deck number signs
    const doors = []; for (let d = 0; d < NDECK; d++) doors.push(boxAt(0, Y_PAX0 + d * DECKH + 1.4, 1.79, 1.1, 2.2, .06)); G.add(M_(merge(doors), MM.dark));
    for (let d = 0; d < NDECK; d++) { const [c, g] = cv(256, 128); g.fillStyle = '#ff8a2a'; g.font = '96px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('DECK ' + (NDECK - d), 128, 100);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true })); s.position.set(0, Y_PAX0 + d * DECKH + 3.1, 1.85); G.add(s); } }
  // top rim: hazard ring, railing, lights
  { const rim = new THREE.Mesh(new THREE.CylinderGeometry(RR + .15, RR + .15, .7, 160, 1, true), MM.hazard); rim.position.y = Y_TOP + .1; G.add(rim);
    const p = [cylAt(0, Y_TOP + .5, 0, RR + .2, RR + .2, .12, 160, true), cylAt(0, Y_TOP - .2, 0, RR + .2, RR + .2, .12, 160, true)];
    const rail = []; const rt = new THREE.TorusGeometry(RR - .6, .06, 6, 160); rt.rotateX(Math.PI / 2); rt.translate(0, Y_TOP + 1.1, 0); rail.push(rt);
    for (let k = 0; k < 64; k++) { const a = TAU * k / 64; rail.push(cylAt((RR - .6) * Math.sin(a), Y_TOP + .55, (RR - .6) * Math.cos(a), .04, .04, 1.1, 6)); }
    G.add(M_(merge(p), MM.dark)); G.add(M_(merge(rail), MM.metal));
    const lights = []; for (let k = 0; k < 24; k++) { const a = TAU * k / 24; lights.push(cylAt((RR + .22) * Math.sin(a), Y_TOP + .1, (RR + .22) * Math.cos(a), .12, .12, .2, 8)); }
    const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff3a2a, emissiveIntensity: 1.4 }); G.add(new THREE.Mesh(merge(lights), lm)); U.rimLights = lm;
    // little open-top banner ring sign
  }
  // SEATS (instanced): frame + cushion (instanceColor)
  const [fg, cg] = seatGeo(); const L = seatLayout(); U.layout = L;
  const frames = new THREE.InstancedMesh(fg, MM.seatFrame, NSEAT), cush = new THREE.InstancedMesh(cg, MM.cushion, NSEAT);
  frames.castShadow = cush.castShadow = true; frames.receiveShadow = cush.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), yax = new THREE.Vector3(0, 1, 0);
  U.base = L.map(s => { p.set(s.x, Y_PAX0 + s.deck * DECKH + .3, s.z); q.setFromAxisAngle(yax, s.a); return [p.clone(), q.clone()]; });
  const EMPTY = new THREE.Color(0x56637d), FULL = new THREE.Color(0xff8a2a);
  U.setSeats = (fn) => { // fn(i) -> [scale, fill(0..1)]
    const c = new THREE.Color();
    for (let i = 0; i < NSEAT; i++) { const [sc, fill] = fn(i); const [pp, qq] = U.base[i]; m4.compose(pp, qq, s1.clone().multiplyScalar(Math.max(sc, 1e-4))); frames.setMatrixAt(i, m4); cush.setMatrixAt(i, m4);
      c.copy(EMPTY).lerp(FULL, fill); cush.setColorAt(i, c); }
    frames.instanceMatrix.needsUpdate = cush.instanceMatrix.needsUpdate = true; cush.instanceColor.needsUpdate = true; };
  U.setSeats(() => [1, 0]); G.add(frames); G.add(cush); U.frames = frames; U.cush = cush;
  // hero seats with nameplates (first 7 seats of top deck outer ring = #0001..)
  U.heroes = [];
  for (let i = 0; i < 7; i++) { const hs = new THREE.Group(); const [pp, qq] = U.base[i]; hs.position.copy(pp); hs.quaternion.copy(qq);
    hs.add(M_(fg, MM.seatFrame)); const cm = new THREE.MeshStandardMaterial({ color: 0x56637d, roughness: .75 }); hs.add(M_(cg, cm));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), new THREE.MeshStandardMaterial({ map: plateTex(i + 1, 'EMPTY'), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0, roughness: .4 }));
    plate.material.emissiveMap = plate.material.map; plate.material.emissiveIntensity = .55; plate.position.set(0, 1.2, -.155); hs.add(plate);
    hs.userData = { cm, plate, i }; G.add(hs); U.heroes.push(hs); }
  U.setPlate = (i, name, state) => { const h = U.heroes[i]; h.userData.plate.material.map = h.userData.plate.material.emissiveMap = plateTex(i + 1, name, state); h.userData.plate.material.needsUpdate = true; };
  return G;
}
// ---------------- launch mount + clamps ----------------
export function makeMount() {
  const G = new THREE.Group(); const p = [], d = [];
  const ring = new THREE.LatheGeometry([new THREE.Vector2(RR + .5, 0), new THREE.Vector2(RR + 5, 0), new THREE.Vector2(RR + 5, 2.4), new THREE.Vector2(RR + .5, 2.4), new THREE.Vector2(RR + .5, 0)], 96); ring.translate(0, 14, 0); p.push(ring);
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.push(beam([Math.sin(a) * (RR + 3), 14, Math.cos(a) * (RR + 3)], [Math.sin(a) * (RR + 8), 0, Math.cos(a) * (RR + 8)], 2.2, 2.2)); }
  G.add(M_(merge(p), MD.M.tower));
  const plate = M_(new THREE.CylinderGeometry(RR + 9, RR + 10, 1.2, 64), MD.M.concrete); plate.position.y = .6; G.add(plate);
  for (const a of [0, 2.1, 4.2]) d.push(cylAt(Math.sin(a) * (RR + 7), 7, Math.cos(a) * (RR + 7), .7, .7, 14, 12)); G.add(M_(merge(d), MM.metal));
  // flame trench glow disc
  const tr = new THREE.Mesh(new THREE.CircleGeometry(RR - .5, 64), new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 })); tr.rotation.x = -Math.PI / 2; tr.position.y = 1.25; G.add(tr);
  // clamps (6): yellow arms hugging skirt at y 14..19
  G.userData.clamps = []; const lockM = MM.red;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const cg = new THREE.Group(); cg.rotation.y = a;
    const arm = new THREE.Group(); arm.position.set(0, 16.4, RR + 2.6);
    arm.add(M_(merge([boxAt(0, 1.4, 0, 1.6, 3.6, 2.2), boxAt(0, 3.2, -1.2, 1.5, .9, 2.6), boxAt(0, .2, 1.4, 1.2, 1.2, 1.2)]), MM.yellow));
    arm.add(M_(merge([boxAt(0, 2.5, 1.2, .5, 2.2, .5)]), MM.metal));
    const lk = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 10), lockM); lk.position.set(0, 3.9, .4); arm.add(lk);
    cg.add(arm); G.add(cg); G.userData.clamps.push(arm); }
  G.userData.setClamp = (open) => { for (const a of G.userData.clamps) { a.position.z = RR + 2.6 + 2.2 * open; a.rotation.x = .5 * open; } };
  return G;
}
// ---------------- holograms (comment parts) ----------------
function holoize(geo) { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, MM.holo.clone())); const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), MM.holoLine.clone()); g.add(e);
  g.userData.setA = (a) => { g.visible = a > .01; g.children[0].material.opacity = .35 * a; e.material.opacity = .9 * a; }; return g; }
export function holoFins() { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(6, -2); s.lineTo(6, -6); s.lineTo(0, -1); s.lineTo(0, 12); s.closePath();
  const parts = []; for (let k = 0; k < 4; k++) { const e = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }); e.translate(RR - .2, 4, -.25); e.rotateY(Math.PI / 4 + k * Math.PI / 2); parts.push(e); } return holoize(merge(parts)); }
export function holoBoosters() { const parts = []; for (const sx of [-1, 1]) { parts.push(cylAt(sx * (RR + 4), 26, 0, 3, 3, 44, 32)); const n = new THREE.ConeGeometry(3, 8, 32); n.translate(sx * (RR + 4), 52, 0); parts.push(n);
  parts.push(beam([sx * (RR + 1), 40, 0], [sx * (RR + 4), 40, 0], .6), beam([sx * (RR + 1), 12, 0], [sx * (RR + 4), 12, 0], .6)); const b = new THREE.CylinderGeometry(1.6, 2.6, 3, 24); b.translate(sx * (RR + 4), 2.5, 0); parts.push(b); } return holoize(merge(parts)); }
export function holoPizza() { const parts = []; const dome = new THREE.SphereGeometry(4, 32, 16, 0, TAU, 0, Math.PI / 2); parts.push(dome); parts.push(cylAt(0, -.4, 0, 4.6, 4.6, .8, 32));
  const ch = cylAt(1.6, 4.6, -1, .6, .7, 3.4, 16); parts.push(ch); const mouth = new THREE.TorusGeometry(1.6, .25, 8, 24, Math.PI); mouth.translate(0, 0, 3.9); parts.push(mouth);
  const pz = cylAt(0, .2, 6.5, 2.2, 2.2, .15, 32); parts.push(pz); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; parts.push(cylAt(Math.sin(a) * 1.2, .32, 6.5 + Math.cos(a) * 1.2, .35, .35, .08, 12)); } return holoize(merge(parts)); }
export function labelSprite(text, col = '#8ae8ff', w = 8) { const [c, g] = cv(1024, 256); g.font = '150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 18; g.strokeStyle = 'rgba(0,20,40,.85)'; g.strokeText(text, 512, 128); g.fillStyle = col; g.fillText(text, 512, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), transparent: true, depthWrite: false, depthTest: false })); s.scale.set(w, w / 4, 1); s.renderOrder = 10; return s; }
// ---------------- moon ----------------
export function moonTex() { const W = 1024, H = 512; const [c, g] = cv(W, H); const R = rnd(77); g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(70,70,75,${.15 + .2 * R()})`; g.beginPath(); g.ellipse(R() * W, H * (.25 + .5 * R()), 30 + 110 * R(), 20 + 60 * R(), R() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 900; i++) { const x = R() * W, y = R() * H, r = 1.5 + 14 * R() ** 3; g.fillStyle = 'rgba(60,58,55,.35)'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(235,232,225,.4)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x - r * .2, y - r * .2, r, 2.5, 5.5); g.stroke(); }
  for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(0,0,0,${.05 * R()})`; g.fillRect(R() * W, R() * H, 2, 2); } return tex(c); }
