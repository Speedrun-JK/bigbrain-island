// BigBrain kit v32: Rocket EP2 upgrades — name-plate hero seat pool (front+back plates, golden style), 4 hyper boosters,
// aft+forward flaps, heat-shield tiles, captain/pilot hub + life support, food balcony (pizza oven + hotdog stand),
// garage balcony + cars, hologram blaster (for the "no" gag).
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
const { boxAt, cylAt, merge, beam } = MD;
const TAU = Math.PI * 2, RR = Z.RR;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function tex(c, rep = null) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
const M_ = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const polar = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
export const M2 = {};
export function initMat2() {
  M2.gold = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: .85, roughness: .22, emissive: 0x6a4200, emissiveIntensity: .35 });
  M2.goldCush = new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: .5, roughness: .3, emissive: 0x7a4c00, emissiveIntensity: .45 });
  M2.orangeCush = new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: .75 });
  M2.white = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: .3, metalness: .05, clearcoat: .6, clearcoatRoughness: .25 });
  M2.orange = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: .45 });
  M2.dark = new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: .45, metalness: .6 });
  M2.steel = new THREE.MeshStandardMaterial({ color: 0xb9bfc8, roughness: .3, metalness: .9 });
  M2.brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: .9 });
  M2.fire = new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff6a10, emissiveIntensity: 2.2 });
  M2.red = new THREE.MeshStandardMaterial({ color: 0xd8282a, roughness: .45 });
  M2.stripe = new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: .6, side: THREE.DoubleSide });
  M2.sausage = new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: .45 });
  M2.bun = new THREE.MeshStandardMaterial({ color: 0xe0a86a, roughness: .8 });
  M2.green = new THREE.MeshStandardMaterial({ color: 0x2fae6a, roughness: .35, metalness: .4 });
  M2.greenGlow = new THREE.MeshStandardMaterial({ color: 0x7dffb0, emissive: 0x2aff8a, emissiveIntensity: 1.2 });
  M2.tile = new THREE.MeshStandardMaterial({ map: hexTex(), roughness: .85, metalness: .1 });
  M2.glass = new THREE.MeshPhysicalMaterial({ color: 0x1b2a3a, roughness: .08, metalness: .2, clearcoat: 1 });
  M2.tire = new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: .9 });
  M2.screen = new THREE.MeshStandardMaterial({ map: screenTex(), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: .9 }); M2.screen.emissiveMap = M2.screen.map;
  M2.lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 1.4 });
  M2.deck = new THREE.MeshStandardMaterial({ map: deckTex(), roughness: .8 });
  M2.paint = new THREE.MeshBasicMaterial({ color: 0xf2f2f2 });
}
function brickTex() { const [c, g] = cv(512, 512); const R = rnd(3); g.fillStyle = '#6b4636'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = -64 + (y / 32 % 2) * 32; x < 512; x += 64) { const k = .8 + .3 * R(); g.fillStyle = `rgb(${170 * k | 0},${82 * k | 0},${52 * k | 0})`; g.fillRect(x + 3, y + 3, 58, 26); } return tex(c, [3, 2]); }
function stripeTex() { const [c, g] = cv(512, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#d8282a'; g.fillRect(i * 64, 0, 64, 64); } return tex(c); }
function hexTex() { const [c, g] = cv(1024, 1024); const R = rnd(9); g.fillStyle = '#0d0e11'; g.fillRect(0, 0, 1024, 1024); const s = 26, h = s * Math.sqrt(3);
  for (let row = 0; row < 1024 / h + 2; row++) for (let col = 0; col < 1024 / (s * 1.5) + 2; col++) { const cx = col * s * 1.5, cy = row * h + (col % 2) * h / 2; const k = 18 + 18 * R();
    g.fillStyle = `rgb(${k},${k + 2},${k + 6})`; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(cx + (s - 2.5) * Math.cos(a), cy + (s - 2.5) * Math.sin(a)); } g.closePath(); g.fill(); }
  return tex(c, [10, 6]); }
function screenTex() { const [c, g] = cv(512, 256); g.fillStyle = '#04121c'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#2fe0ff'; g.lineWidth = 3;
  g.beginPath(); for (let x = 0; x < 240; x++) g.lineTo(10 + x, 180 - 60 * Math.sin(x / 22) * Math.exp(-x / 300)); g.stroke(); g.fillStyle = '#ffb23a'; g.font = '40px Anton, Impact, sans-serif'; g.fillText('MOON  384,000 KM', 270, 70);
  g.fillStyle = '#7dffb0'; g.fillText('O2  98%', 270, 140); g.fillStyle = '#ff6a6a'; g.fillText('SEATS 345/5000', 270, 210); return tex(c); }
function deckTex() { const [c, g] = cv(512, 512); g.fillStyle = '#7a6a58'; g.fillRect(0, 0, 512, 512); const R = rnd(5);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = `rgba(0,0,0,${.15 + .1 * R()})`; g.fillRect(0, y, 512, 3); for (let x = 0; x < 512; x += 8) { g.fillStyle = `rgba(255,240,220,${.04 * R()})`; g.fillRect(x, y + 4, 8, 26); } } return tex(c, [3, 3]); }
// ---------- name plates / hero seat pool ----------
export function namePlate(num, name, gold, reserved) {
  const [c, g] = cv(512, 256);
  if (gold) { const gr = g.createLinearGradient(0, 0, 512, 256); gr.addColorStop(0, '#ffe58a'); gr.addColorStop(.5, '#e2a21a'); gr.addColorStop(1, '#fff0b0'); g.fillStyle = gr; } else g.fillStyle = '#1b2130';
  g.fillRect(0, 0, 512, 256); g.strokeStyle = gold ? '#7a4a00' : '#ff8a2a'; g.lineWidth = 12; g.strokeRect(8, 8, 496, 240);
  g.textAlign = 'center'; g.font = '62px Anton, Impact, sans-serif'; g.fillStyle = gold ? '#4a2a00' : '#ff9a3a'; g.fillText((gold ? '★ ' : '') + 'SEAT #' + String(num).padStart(4, '0') + (gold ? ' ★' : ''), 256, 84);
  let fs = 74; g.font = fs + 'px Anton, Impact, sans-serif'; const nm = reserved ? '?????' : '@' + name; while (g.measureText(nm).width > 470 && fs > 30) { fs -= 3; g.font = fs + 'px Anton, Impact, sans-serif'; }
  g.fillStyle = gold ? '#2a1600' : '#ffffff'; g.fillText(nm, 256, 196); return tex(c); }
export function makeHeroPool(rocket, n = 40) {
  const [fg, cg] = Z.seatGeo(); const U = rocket.userData; const pool = [];
  for (let i = 0; i < n; i++) { const hs = new THREE.Group(); const fm = new THREE.Mesh(fg, Z.MM.seatFrame); fm.castShadow = fm.receiveShadow = true; hs.add(fm);
    const cm = new THREE.Mesh(cg, M2.orangeCush); cm.castShadow = cm.receiveShadow = true; hs.add(cm);
    const pm = new THREE.MeshStandardMaterial({ roughness: .4, emissive: 0xffffff, emissiveIntensity: .5 });
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(.4, .2), pm); p1.position.set(0, 1.2, -.155); hs.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(.46, .23), pm); p2.position.set(0, .92, -.28); p2.rotation.y = Math.PI; hs.add(p2);
    hs.visible = false; hs.userData = { fm, cm, pm, key: '' }; rocket.add(hs); pool.push(hs); }
  const cache = {};
  U.heroAssign = (list) => { // list of {i: seatIndex, name, gold, reserved}
    U.heroIdx = new Set(list.map(o => o.i));
    pool.forEach((hs, k) => { const o = list[k]; if (!o) { hs.visible = false; return; } hs.visible = true; const [pp, qq] = U.base[o.i]; hs.position.copy(pp); hs.quaternion.copy(qq);
      const key = o.i + '|' + o.name + '|' + !!o.gold + '|' + !!o.reserved; if (hs.userData.key !== key) { hs.userData.key = key; const tk = key; cache[tk] = cache[tk] || namePlate(o.i + 1, o.name, o.gold, o.reserved);
        hs.userData.pm.map = hs.userData.pm.emissiveMap = cache[tk]; hs.userData.pm.needsUpdate = true; }
      hs.userData.cm.material = o.gold ? M2.goldCush : (o.name ? M2.orangeCush : hs.userData.cm.material); hs.userData.fm.material = o.gold ? M2.gold : Z.MM.seatFrame;
      hs.userData.pm.emissiveIntensity = o.gold ? .35 : .5; hs.scale.setScalar(o.s == null ? 1 : Math.max(1e-4, o.s)); }); };
  U.heroAssign([]); return pool;
}
// ---------- boosters ----------
function boosterTex() { const [c, g] = cv(1024, 2048); g.fillStyle = '#f2f3f6'; g.fillRect(0, 0, 1024, 2048); const R = rnd(21);
  for (let y = 0; y < 2048; y += 256) { g.fillStyle = 'rgba(90,95,105,.5)'; g.fillRect(0, y, 1024, 4); }
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = 'rgba(90,95,105,.3)'; g.fillRect(x, 0, 3, 2048); }
  g.fillStyle = '#ff7a1a'; g.fillRect(0, 120, 1024, 60); g.fillRect(0, 1830, 1024, 40); g.fillStyle = '#1d2230'; g.fillRect(0, 190, 1024, 18);
  g.save(); g.translate(512, 1050); g.rotate(-Math.PI / 2); g.font = 'bold 210px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#151a26'; g.fillText('HYPER', 0, 0); g.restore();
  const gr = g.createLinearGradient(0, 1600, 0, 2048); gr.addColorStop(0, 'rgba(40,30,25,0)'); gr.addColorStop(1, 'rgba(40,30,25,.4)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${.04 * R()})`; g.fillRect(R() * 1024, R() * 2048, 2, 2); } return tex(c); }
export function makeBooster() {
  const G = new THREE.Group(); const Rb = 2.7, Hb = 36, mat = new THREE.MeshPhysicalMaterial({ map: boosterTex(), roughness: .3, metalness: .05, clearcoat: .6 });
  const body = M_(new THREE.CylinderGeometry(Rb, Rb, Hb, 64, 1, true, Math.PI, TAU), mat); body.position.y = Hb / 2; G.add(body);
  const nose = M_(new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => { const k = i / 15; return new THREE.Vector2(Rb * Math.sqrt(1 - k * k * .98), k * 8); }), 64), M2.white); nose.position.y = Hb; G.add(nose);
  const tip = M_(new THREE.SphereGeometry(.35, 16, 8), M2.orange); tip.position.y = Hb + 8; G.add(tip);
  const p = [cylAt(0, .4, 0, Rb * 1.03, Rb * 1.03, .8, 48), cylAt(0, Hb - .2, 0, Rb * 1.02, Rb * 1.02, .4, 48, true), cylAt(0, 14, 0, Rb * 1.02, Rb * 1.02, .3, 48, true)];
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; p.push(boxAt(Math.sin(a) * Rb * 1.02, 30, Math.cos(a) * Rb * 1.02, .35, 3, .35, a)); }
  G.add(M_(merge(p), M2.dark));
  const bells = []; const bin = [];
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5; const x = Math.sin(a) * 1.25, z = Math.cos(a) * 1.25;
    const b = new THREE.LatheGeometry([new THREE.Vector2(.45, 0), new THREE.Vector2(.55, -.4), new THREE.Vector2(.95, -2.2), new THREE.Vector2(1.0, -2.3)], 32); b.translate(x, 0, z); bells.push(b);
    const bi = new THREE.CircleGeometry(.9, 24); bi.rotateX(Math.PI / 2); bi.translate(x, -2.25, z); bin.push(bi); }
  G.add(M_(merge(bells), M2.steel)); const inner = new THREE.Mesh(merge(bin), MD.M.bellIn); G.add(inner);
  // grid fins at top
  const gf = []; for (let k = 0; k < 2; k++) { const a = k * Math.PI + Math.PI / 2; const [x, , z] = polar(a, Rb + .9, 0);
    const fr = new THREE.BoxGeometry(1.8, 1.4, .12); fr.rotateY(a); fr.translate(x, Hb - 2, z); gf.push(fr); }
  G.add(M_(merge(gf), M2.dark));
  const plume = MD.makePlume(1.6, 14); plume.position.y = -2.3; G.add(plume); G.userData.plume = plume;
  return G;
}
export function addBoosters(rocket) { const out = [];
  for (const a of [1.02, -1.02, 2.25, -2.25]) { const g = new THREE.Group(); g.rotation.y = a; const b = makeBooster(); b.position.set(0, 2.4, RR + 2.95); g.add(b);
    const st = []; for (const y of [8, 22, 36]) st.push(beam([0, y, RR + .1], [0, y + 1.5, RR + .5], .5), boxAt(0, y + 1, RR + .4, 1.2, .5, .7)); g.add(M_(merge(st), M2.dark));
    rocket.add(g); g.userData.b = b; out.push(g); }
  return out; }
// ---------- flaps ----------
export function makeFlap(w, rootH, tipH) { const s = new THREE.Shape(); s.moveTo(0, -rootH / 2); s.lineTo(w, -tipH / 2); s.lineTo(w, tipH / 2); s.lineTo(0, rootH / 2); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .45, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 2 }); geo.translate(0, 0, -.22); geo.rotateY(-Math.PI / 2);
  const g = new THREE.Group(); g.add(M_(geo, M2.tile)); g.add(M_(cylAt(0, 0, 0, .32, .32, rootH + .4, 12), M2.steel)); return g; }
export function addFlaps(rocket) { const out = [];
  for (const [a, y, w, rh, th, sg] of [[Math.PI / 2, 22, 6, 10, 6, 1], [-Math.PI / 2, 22, 6, 10, 6, -1], [Math.PI / 2, 77, 3.8, 6, 3.6, 1], [-Math.PI / 2, 77, 3.8, 6, 3.6, -1]]) {
    const g = new THREE.Group(); g.rotation.y = a; const hp = new THREE.Group(); hp.position.set(sg * .9, y, RR + .3); g.add(hp); hp.add(makeFlap(w, rh, th)); hp.userData.sg = sg; rocket.add(g); out.push(hp); }
  return out; } // deploy: hp.rotation.y = sg * (1 - k) * 1.45
// ---------- heat shield (back half hex tiles) ----------
export function addHeatShield(rocket) { const g = new THREE.Group();
  const t = M_(new THREE.CylinderGeometry(RR + .06, RR + .06, Z.Y_TOP - Z.Y_TANK0, 128, 1, true, Math.PI / 2 + .25, Math.PI - .5), M2.tile); t.geometry.translate(0, (Z.Y_TOP - Z.Y_TANK0) / 2, 0); g.add(t);
  g.position.y = Z.Y_TANK0; rocket.add(g); return g; } // animate scale.y 0..1
// ---------- captain hub (pilot seat + life support) on top of the core ----------
function captainPlate(nm = '@_patrick._24') { const [c, g] = cv(512, 192); g.fillStyle = '#10161f'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#ffc23a'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 180);
  g.textAlign = 'center'; g.font = '64px Anton, Impact, sans-serif'; g.fillStyle = '#ffc23a'; g.fillText('★ CAPTAIN ★', 256, 80); g.font = '60px Anton, Impact, sans-serif'; g.fillStyle = '#fff'; g.fillText(nm, 256, 160); return tex(c); }
function copilotPlate() { const [c, g] = cv(512, 192); g.fillStyle = '#10161f'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#7fd6ff'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 180);
  g.textAlign = 'center'; g.font = '62px Anton, Impact, sans-serif'; g.fillStyle = '#7fd6ff'; g.fillText('CO-PILOT', 256, 80); g.font = '56px Anton, Impact, sans-serif'; g.fillStyle = '#fff'; g.fillText('@chinmaygehlot', 256, 158); return tex(c); }
function rshape(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
function rbox(w, h, d, r) { const g = new THREE.ExtrudeGeometry(rshape(w, h, Math.min(r, w / 2 - .01, h / 2 - .01)), { depth: Math.max(.01, d - 2 * r * .6), bevelEnabled: true, bevelSize: r * .6, bevelThickness: r * .6, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * r * .6) / 2); return g; }
function holoTex() { const [c, g] = cv(1024, 384); g.fillStyle = 'rgba(4,20,32,.92)'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#2fe0ff'; g.lineWidth = 3; g.strokeRect(6, 6, 1012, 372);
  g.globalAlpha = .25; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } g.globalAlpha = 1;
  g.strokeStyle = '#ffb23a'; g.lineWidth = 5; g.beginPath(); g.arc(200, 210, 120, Math.PI * .8, Math.PI * 2.2); g.stroke(); g.fillStyle = '#ffb23a'; g.font = '64px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('3.4%', 200, 230);
  g.font = '28px Anton, Impact, sans-serif'; g.fillStyle = '#9fe8ff'; g.fillText('TO THE MOON', 200, 275);
  g.textAlign = 'left'; g.font = '40px Anton, Impact, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('CAPTAIN  @_patrick._24', 380, 90); g.fillStyle = '#7dffb0'; g.fillText('O2  98%   LIFE SUPPORT OK', 380, 160);
  g.fillStyle = '#ff9a3a'; g.fillText('SEATS 857 / 5000', 380, 230); g.fillStyle = '#9fe8ff'; g.fillText('FUEL 1,300 L   ALT 0 KM', 380, 300); return tex(c); }
export function makeCaptainHub(opts = {}) { const G = new THREE.Group();
  const gun = new THREE.MeshPhysicalMaterial({ color: 0x2b3038, metalness: .85, roughness: .32, clearcoat: .6 }), shell = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9, roughness: .25, metalness: .1, clearcoat: 1, clearcoatRoughness: .08 });
  const cushion = new THREE.MeshStandardMaterial({ color: 0x1c1f26, roughness: .85 }), accent = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: .5, roughness: .4 });
  const cyan = new THREE.MeshStandardMaterial({ color: 0x9ff4ff, emissive: 0x2fe0ff, emissiveIntensity: 1.6 });
  // stepped platform (lathe) + glowing inlay rings
  const prof = [[0, 0], [2.75, 0], [2.75, .12], [2.62, .26], [2.62, .32], [1.4, .36], [0, .36]].map(([x, y]) => new THREE.Vector2(x, y));
  G.add(M_(new THREE.LatheGeometry(prof, 64), gun));
  for (const r of [2.5, 1.55]) { const t = new THREE.TorusGeometry(r, .03, 6, 96); t.rotateX(Math.PI / 2); t.translate(0, .37, 0); G.add(new THREE.Mesh(t, cyan)); }
  // rear arch with LED strip
  const arch = new THREE.TorusGeometry(2.2, .09, 12, 64, Math.PI); arch.rotateY(Math.PI); arch.translate(0, .36, -.35); G.add(M_(arch, shell));
  const archL = new THREE.TorusGeometry(2.2, .025, 6, 64, Math.PI); archL.rotateY(Math.PI); archL.translate(0, .36, -.26); G.add(new THREE.Mesh(archL, cyan));
  // captain chair: pedestal + sculpted shell + cushions + wings + armrest panels
  const buildChair = (plateT) => { const ch = new THREE.Group();
  ch.add(M_(new THREE.CylinderGeometry(.16, .34, .55, 24).translate(0, .28, 0), gun)); ch.add(new THREE.Mesh(new THREE.TorusGeometry(.2, .02, 6, 24).rotateX(Math.PI / 2).translate(0, .45, 0), cyan));
  const seat = rbox(.9, .14, .85, .07); seat.translate(0, .64, .05); ch.add(M_(seat, shell));
  const sc = rbox(.74, .09, .72, .045); sc.translate(0, .74, .07); ch.add(M_(sc, cushion));
  const back = rbox(.86, 1.25, .14, .1); back.rotateX(-.22); back.translate(0, 1.32, -.42); ch.add(M_(back, shell));
  const bc = rbox(.66, 1.0, .08, .05); bc.rotateX(-.22); bc.translate(0, 1.3, -.33); ch.add(M_(bc, cushion));
  const head = rbox(.52, .3, .14, .08); head.rotateX(-.22); head.translate(0, 2.03, -.57); ch.add(M_(head, shell));
  for (const sx of [-1, 1]) { const wing = rbox(.12, .55, .3, .05); wing.rotateX(-.22); wing.translate(sx * .44, 1.55, -.42); ch.add(M_(wing, shell));
    const arm = rbox(.16, .1, .7, .04); arm.translate(sx * .52, .98, .08); ch.add(M_(arm, gun)); ch.add(M_(boxAt(sx * .52, .82, .0, .07, .3, .07), gun));
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(.12, .4), new THREE.MeshStandardMaterial({ map: screenTex(), emissive: 0xffffff, emissiveIntensity: .8 })); pad.material.emissiveMap = pad.material.map; pad.rotation.x = -Math.PI / 2; pad.position.set(sx * .52, 1.04, .12); ch.add(pad);
    const joy = new THREE.Group(); joy.position.set(sx * .52, 1.04, .36); joy.add(M_(cylAt(0, .09, 0, .02, .025, .18, 12), gun)); joy.add(M_(new THREE.SphereGeometry(.045, 16, 10).translate(0, .2, 0), accent)); ch.add(joy); }
  const bk = new THREE.Group(); bk.position.set(0, 1.32, -.42); bk.rotation.x = -.22; ch.add(bk); // frame of the backrest (tilted)
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(.05, .5), accent); stripe.position.set(0, -.28, -.078); stripe.rotation.y = Math.PI; bk.add(stripe);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.62, .23), new THREE.MeshStandardMaterial({ map: plateT, emissive: 0xffffff, emissiveIntensity: .55, polygonOffset: true, polygonOffsetFactor: -2 })); pl.material.emissiveMap = pl.material.map;
  pl.position.set(0, .22, -.08); pl.rotation.y = Math.PI; bk.add(pl);
  return ch; };
  const cap = buildChair(opts.plate || captainPlate()); cap.position.set(opts.copilot ? -.62 : 0, .36, -.15); G.add(cap); G.userData.captain = cap;
  if (opts.copilot) { const co = buildChair(opts.coplate || copilotPlate()); co.scale.setScalar(.92); co.position.set(.74, .36, -.05); co.rotation.y = -.1; G.add(co); G.userData.copilot = co; }
  // curved console with three curved holo screens
  const desk = new THREE.Shape(); desk.absarc(0, 0, 1.55, Math.PI * .2, Math.PI * .8, false); desk.absarc(0, 0, 1.15, Math.PI * .8, Math.PI * .2, true); desk.closePath();
  const dg = new THREE.ExtrudeGeometry(desk, { depth: .12, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 32 }); dg.rotateX(Math.PI / 2); dg.translate(0, 1.05, -.1); G.add(M_(dg, shell));
  for (const a of [.32, .5, .68]) { const x = Math.cos(a * Math.PI) * 1.35, z = Math.sin(a * Math.PI) * 1.35 - .1; G.add(M_(boxAt(x, .7, z, .12, .7, .12), gun)); }
  const ht = holoTex(); const scrM = new THREE.MeshBasicMaterial({ map: ht, transparent: true, opacity: .92, side: THREE.DoubleSide, toneMapped: false });
  const scr = new THREE.CylinderGeometry(1.5, 1.5, .62, 48, 1, true, Math.PI * .2 - Math.PI / 2 + Math.PI, Math.PI * .6); // facing the chair
  scr.translate(0, 1.55, -.1); const sm = new THREE.Mesh(scr, scrM); sm.rotation.y = Math.PI; G.add(sm);
  const frame = new THREE.TorusGeometry(1.5, .02, 6, 48, Math.PI * .6); frame.rotateX(Math.PI / 2); frame.rotateY(-Math.PI * .2); for (const y of [1.24, 1.86]) { const f = frame.clone(); f.translate(0, y, -.1); G.add(new THREE.Mesh(f, cyan)); }
  // holographic moon over the console
  const hm = new THREE.Mesh(new THREE.SphereGeometry(.22, 24, 16), new THREE.MeshBasicMaterial({ color: 0x7ff0ff, wireframe: true, transparent: true, opacity: .6 })); hm.position.set(0, 2.15, 1.05); G.add(hm);
  // life support: 4 sleek capsule tanks with glowing bands + pipes into the platform
  const tk = [], bands = [], pipes = [];
  for (let k = 0; k < 4; k++) { const a = Math.PI + (k - 1.5) * .42; const x = Math.sin(a) * 2.05, z = Math.cos(a) * 2.05;
    tk.push(new THREE.CapsuleGeometry(.22, .9, 8, 20).translate(x, 1.05, z)); tk.push(cylAt(x, .5, z, .26, .3, .14, 20));
    for (const y of [.85, 1.25]) bands.push(cylAt(x, y, z, .228, .228, .05, 24, true));
    const c3 = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 1.58, z), new THREE.Vector3(x * 1.08, 1.72, z * 1.08), new THREE.Vector3(x * 1.2, 1.2, z * 1.2), new THREE.Vector3(x * 1.22, .62, z * 1.22), new THREE.Vector3(x * 1.2, .3, z * 1.2)]); pipes.push(new THREE.TubeGeometry(c3, 24, .035, 8)); }
  G.add(M_(merge(tk), shell)); G.add(new THREE.Mesh(merge(bands), M2.greenGlow)); G.add(M_(merge(pipes), gun));
  const ring = new THREE.TorusGeometry(2.62, .05, 6, 96); ring.rotateX(Math.PI / 2); ring.translate(0, .27, 0); G.add(new THREE.Mesh(ring, M2.greenGlow));
  G.userData.tick = (t) => { hm.rotation.y = t * .6; scrM.opacity = .85 + .08 * Math.sin(t * 3); };
  return G; }

// ---------- detailed props (v2) ----------
function woodTex(base = '#8a5a34') { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512); const R = rnd(14);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, 512, 3); }
  for (let i = 0; i < 900; i++) { const y = R() * 512; g.strokeStyle = `rgba(${R() < .5 ? '40,20,5' : '255,220,170'},${.05 + .08 * R()})`; g.lineWidth = 1 + 2 * R(); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6 * R() - 3, 340, y + 6 * R() - 3, 512, y + 4 * R() - 2); g.stroke(); }
  return tex(c, [1, 1]); }
function marbleTex() { const [c, g] = cv(512, 512); g.fillStyle = '#ecebe8'; g.fillRect(0, 0, 512, 512); const R = rnd(8);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(110,110,120,${.08 + .15 * R()})`; g.lineWidth = .6 + 1.5 * R(); g.beginPath(); let x = R() * 512, y = R() * 512; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += 60 * R() - 20; y += 60 * R() - 30; g.lineTo(x, y); } g.stroke(); } return tex(c); }
function brickTex2() { const [c, g] = cv(1024, 512); g.fillStyle = '#d9cfc0'; g.fillRect(0, 0, 1024, 512); const R = rnd(33);
  for (let y = 0; y < 512; y += 28) for (let x = -60 + (y / 28 % 2) * 30; x < 1024; x += 60) { const k = .75 + .35 * R(); const r = 168 * k, gg = 78 * k + 10 * R(), b = 48 * k;
    const gr = g.createLinearGradient(0, y, 0, y + 24); gr.addColorStop(0, `rgb(${r + 18 | 0},${gg + 10 | 0},${b + 6 | 0})`); gr.addColorStop(1, `rgb(${r - 18 | 0},${gg - 10 | 0},${b - 8 | 0})`); g.fillStyle = gr; g.fillRect(x + 3, y + 3, 54, 22);
    if (R() < .25) { g.fillStyle = 'rgba(20,10,5,.25)'; g.fillRect(x + 3, y + 3, 54 * R(), 22); } }
  return tex(c, [4, 2]); }
function stoneTex() { const [c, g] = cv(512, 512); g.fillStyle = '#6d6a66'; g.fillRect(0, 0, 512, 512); const R = rnd(41);
  for (let i = 0; i < 70; i++) { const x = R() * 512, y = R() * 512, w = 50 + 70 * R(), h = 30 + 40 * R(); const k = 90 + 70 * R(); g.fillStyle = `rgb(${k},${k - 4},${k - 10})`; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, R(), 0, 6.3); g.fill(); g.strokeStyle = 'rgba(30,28,25,.6)'; g.lineWidth = 3; g.stroke(); } return tex(c, [2, 1]); }
function chalkMenu(title, lines, accent = '#ffd23a') { const [c, g] = cv(512, 640); g.fillStyle = '#1d2321'; g.fillRect(0, 0, 512, 640); g.strokeStyle = '#7a5a3a'; g.lineWidth = 26; g.strokeRect(13, 13, 486, 614);
  g.textAlign = 'center'; g.font = '86px Anton, Impact, sans-serif'; g.fillStyle = accent; g.fillText(title, 256, 120); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(90, 145, 332, 4);
  g.font = '44px Anton, Impact, sans-serif'; lines.forEach(([a, b], i) => { g.textAlign = 'left'; g.fillStyle = '#f2efe6'; g.fillText(a, 60, 225 + i * 82); g.textAlign = 'right'; g.fillStyle = accent; g.fillText(b, 452, 225 + i * 82); });
  return tex(c); }
function signTex(text, bg, fg, w = 1024, h = 256, font = 170) { const [c, g] = cv(w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.font = font + 'px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeText(text, w / 2, h / 2 + 6); g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6); return tex(c); }
const SM = {};
function initSM() { if (SM.ok) return; SM.ok = 1;
  SM.wood = new THREE.MeshStandardMaterial({ map: woodTex(), roughness: .75 }); SM.woodDark = new THREE.MeshStandardMaterial({ map: woodTex('#4a2e1a'), roughness: .7 });
  SM.marble = new THREE.MeshPhysicalMaterial({ map: marbleTex(), roughness: .18, clearcoat: .8 }); SM.brick = new THREE.MeshStandardMaterial({ map: brickTex2(), roughness: .85 });
  SM.stone = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: .9 }); SM.copper = new THREE.MeshStandardMaterial({ color: 0xc77a48, metalness: .9, roughness: .32 });
  SM.iron = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, metalness: .8, roughness: .45 }); SM.chrome = new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 1, roughness: .12 });
  SM.steel = new THREE.MeshStandardMaterial({ color: 0xc4c9d0, metalness: .9, roughness: .28 }); SM.ember = new THREE.MeshStandardMaterial({ color: 0xff5a10, emissive: 0xff4a00, emissiveIntensity: 1.6 });
  SM.flame = new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false });
  SM.flame2 = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
  SM.dough = new THREE.MeshStandardMaterial({ color: 0xe2b26a, roughness: .85 }); SM.cheese = new THREE.MeshStandardMaterial({ color: 0xf6d26a, roughness: .6 }); SM.sauce = new THREE.MeshStandardMaterial({ color: 0xc23a1e, roughness: .6 });
  SM.basil = new THREE.MeshStandardMaterial({ color: 0x2f8a2a, roughness: .6, side: THREE.DoubleSide }); SM.pep = new THREE.MeshStandardMaterial({ color: 0xa82418, roughness: .5 });
  SM.bulb = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffd890, emissiveIntensity: 1.6 }); SM.wire = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .8 });
  SM.ketchup = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: .3 }); SM.mustard = new THREE.MeshStandardMaterial({ color: 0xf2c21b, roughness: .35 });
  SM.cladding = new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = cv(512, 512); g.fillStyle = '#2e3440'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 32) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, 0, 6, 512); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 6, 0, 3, 512); } return tex(c, [3, 1]); })(), metalness: .6, roughness: .45 });
  SM.door = new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = cv(512, 512); g.fillStyle = '#c9ced6'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 48) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, y, 512, 4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y + 4, 512, 2); for (let x = 30; x < 512; x += 120) { g.fillStyle = 'rgba(40,50,60,.6)'; g.fillRect(x, y + 14, 80, 18); } } return tex(c, [1, 1]); })(), metalness: .7, roughness: .35, side: THREE.DoubleSide });
  SM.epoxy = new THREE.MeshPhysicalMaterial({ color: 0x3a4250, roughness: .12, metalness: .1, clearcoat: 1 });
  SM.led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff2ff, emissiveIntensity: 1.8 });
  SM.peg = new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = cv(512, 256); g.fillStyle = '#5a4a3a'; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = 10; y < 256; y += 18) for (let x = 10; x < 512; x += 18) { g.beginPath(); g.arc(x, y, 2.5, 0, 6.3); g.fill(); }
    g.strokeStyle = '#d0d4da'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 40 + i * 52; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + (i % 2 ? 6 : -6), 40 + 70 + 40 * (i % 3)); g.stroke(); }
    g.fillStyle = '#d8282a'; g.fillRect(60, 180, 120, 50); g.fillStyle = '#2a6bd8'; g.fillRect(220, 175, 90, 55); g.fillStyle = '#f2c21b'; g.fillRect(340, 185, 130, 45); return tex(c); })(), roughness: .8 });
  SM.cone = new THREE.MeshStandardMaterial({ color: 0xff6a10, roughness: .6 }); SM.white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .5 });
}
function stringLights(pts, n, sag = .35) { const g = new THREE.Group(); const wires = [], bulbs = [];
  for (let s = 0; s < pts.length - 1; s++) { const a = pts[s], b = pts[s + 1]; const cur = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2), new THREE.Vector3(...b));
    wires.push(new THREE.TubeGeometry(cur, 16, .015, 4)); for (let k = 1; k < n; k++) { const p = cur.getPoint(k / n); const bg = new THREE.SphereGeometry(.06, 8, 6); bg.translate(p.x, p.y - .07, p.z); bulbs.push(bg); } }
  g.add(new THREE.Mesh(merge(wires.map(w => w.toNonIndexed ? w : w)), SM.wire)); g.add(new THREE.Mesh(merge(bulbs), SM.bulb)); return g; }
function flameMesh(h, r, m) { const g = new THREE.ConeGeometry(r, h, 10, 1, true); g.translate(0, h / 2, 0); return new THREE.Mesh(g, m); }
export function makePizzaOven() { initSM(); const G = new THREE.Group();
  // stone plinth with log niche
  G.add(M_(merge([boxAt(-1.0, .55, 0, .7, 1.1, 2.3), boxAt(1.0, .55, 0, .7, 1.1, 2.3), boxAt(0, .55, -.95, 1.3, 1.1, .4), boxAt(0, 1.15, 0, 2.9, .18, 2.5)]), SM.stone));
  const logs = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const l = cylAt(-.45 + k * .3 + r * .15, .18 + r * .26, .1, .13, .13, 1.6, 10); l.rotateX(Math.PI / 2); l.translate(0, 0, 0); logs.push(l); }
  const logG = merge(logs.map(l => l)); const lm = M_(logG, SM.wood); G.add(lm);
  // dome + arch
  const dome = M_(new THREE.SphereGeometry(1.25, 48, 24, 0, TAU, 0, Math.PI / 2), SM.brick); dome.scale.set(1, .82, 1.05); dome.position.y = 1.24; G.add(dome);
  const archBricks = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; const b = new THREE.BoxGeometry(.2, .26, .32); b.rotateZ(a - Math.PI / 2); b.translate(Math.cos(a) * .66, 1.24 + .1 + Math.sin(a) * .66, 1.12); archBricks.push(b); }
  archBricks.push(boxAt(-.66, 1.3, 1.12, .26, .2, .32), boxAt(.66, 1.3, 1.12, .26, .2, .32)); G.add(M_(merge(archBricks), SM.brick));
  const arch = new THREE.Shape(); arch.moveTo(-.52, 0); arch.lineTo(-.52, .1); arch.absarc(0, .1, .52, Math.PI, 0, true); arch.lineTo(.52, 0); arch.closePath();
  const mouth = new THREE.Mesh(new THREE.ShapeGeometry(arch, 24), new THREE.MeshBasicMaterial({ color: 0x1a0904 })); mouth.position.set(0, 1.25, 1.06); G.add(mouth);
  // fire inside: embers + flames
  const emb = []; for (let i = 0; i < 9; i++) { const e = new THREE.SphereGeometry(.07 + .04 * (i % 3), 8, 6); e.translate(-.3 + (i % 5) * .15, 1.28, .55 + (i % 3) * .08); emb.push(e); } G.add(new THREE.Mesh(merge(emb), SM.ember));
  const flames = []; for (let i = 0; i < 5; i++) { const f = flameMesh(.35 + .1 * (i % 3), .09, i % 2 ? SM.flame : SM.flame2); f.position.set(-.24 + i * .12, 1.27, .62); G.add(f); flames.push(f); }
  // copper chimney + cap + smoke
  G.add(M_(merge([cylAt(0, 2.25, .55, .17, .2, 1.0, 16), cylAt(0, 2.8, .55, .3, .3, .06, 16)]), SM.copper)); const cap = new THREE.ConeGeometry(.32, .22, 16); cap.translate(0, 2.98, .55); G.add(M_(cap, SM.copper));
  const smk = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: MD.smokeTex(), color: 0xcfc8c0, transparent: true, depthWrite: false, opacity: 0 })); G.add(s); smk.push(s); }
  // iron door leaning, peel, side counter with marble + pizza
  const door = M_(merge([boxAt(0, 0, 0, .9, .6, .05), boxAt(0, .1, .05, .5, .06, .1)]), SM.iron); door.position.set(-1.25, 1.55, 1.15); door.rotation.set(-.2, .35, 0); G.add(door);
  const peel = new THREE.Group(); peel.add(M_(cylAt(0, 0, 0, .3, .3, .02, 24), SM.wood)); const h = cylAt(0, 0, -.9, .025, .025, 1.3, 8); h.rotateX(Math.PI / 2); peel.add(M_(h, SM.wood)); peel.position.set(1.25, 1.95, .9); peel.rotation.set(1.1, -.4, 0); G.add(peel);
  const ctr = new THREE.Group(); ctr.position.set(2.25, 0, .55); G.add(ctr);
  ctr.add(M_(boxAt(0, .52, 0, 1.3, 1.04, .9), SM.woodDark)); ctr.add(M_(boxAt(0, 1.08, 0, 1.4, .08, 1.0), SM.marble));
  const pz = new THREE.Group(); pz.position.set(-.1, 1.13, .05); ctr.add(pz); pz.add(M_(cylAt(0, 0, 0, .38, .4, .05, 32), SM.dough)); pz.add(M_(cylAt(0, .03, 0, .33, .33, .02, 32), SM.sauce)); pz.add(M_(cylAt(0, .045, 0, .3, .3, .015, 32), SM.cheese));
  const pp = [], bs = []; for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .3, r = i ? .2 : 0; pp.push(cylAt(Math.cos(a) * r, .06, Math.sin(a) * r, .055, .055, .015, 12)); const l = new THREE.CircleGeometry(.04, 6); l.scale(1.6, 1, 1); l.rotateX(-Math.PI / 2); l.rotateY(a); l.translate(Math.cos(a + .5) * .13, .072, Math.sin(a + .5) * .13); bs.push(l); }
  pz.add(M_(merge(pp), SM.pep)); pz.add(new THREE.Mesh(merge(bs), SM.basil));
  ctr.add(M_(merge([cylAt(.45, 1.24, -.25, .12, .14, .26, 12)]), SM.white)); // flour jar
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(.85, 1.06), new THREE.MeshStandardMaterial({ map: chalkMenu('PIZZA', [['MARGHERITA', '$8'], ['PEPPERONI', '$9'], ['ROCKET SPECIAL', '$12'], ['MOON CHEESE', '$10']]), roughness: .9 }));
  menu.position.set(-2.0, .95, .9); menu.rotation.set(-.12, .45, 0); G.add(menu); G.add(M_(merge([boxAt(-2.0, .45, .85, .06, .9, .06)]), SM.woodDark));
  const glow = new THREE.PointLight(0xff8a30, 16, 6, 1.5); glow.position.set(0, 1.45, 1.4); G.add(glow);
  G.userData = { fire: flames[0], glow, tick: (t) => { flames.forEach((f, i) => { f.scale.set(1, .75 + .35 * Math.abs(Math.sin(t * (9 + i * 2.3) + i)), 1); f.rotation.z = .15 * Math.sin(t * 7 + i); });
    glow.intensity = 14 + 5 * Math.sin(t * 17) + 3 * Math.sin(t * 29); smk.forEach((s, i) => { const u = ((t * .45 + i / smk.length) % 1); s.position.set(.1 * Math.sin(u * 6 + i), 3.05 + u * 2.4, .55 - u * .4); s.scale.setScalar(.35 + u * 1.2); s.material.opacity = .4 * Math.sin(u * Math.PI); }); } };
  return G; }
function hotdogLivery() { const [c, g] = cv(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#e02a24'); gr.addColorStop(1, '#a8141a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#ffd23a'; g.fillRect(0, 400, 1024, 26); g.fillStyle = '#ffffff'; g.fillRect(0, 432, 1024, 10);
  // cartoon hot dog (original)
  g.save(); g.translate(250, 220); g.rotate(-.18); g.fillStyle = '#e8a860'; g.beginPath(); g.ellipse(0, 18, 190, 62, 0, 0, 6.3); g.fill(); g.fillStyle = '#b4532a'; g.beginPath(); g.ellipse(0, -8, 215, 40, 0, 0, 6.3); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); for (let x = -170; x <= 170; x += 34) g.lineTo(x, -14 + (x / 34 % 2 ? 16 : -12)); g.stroke(); g.restore();
  g.font = '150px Anton, Impact, sans-serif'; g.textAlign = 'left'; g.lineWidth = 14; g.strokeStyle = '#5a0a0a'; g.strokeText('HOT', 520, 200); g.strokeText('DOGS', 520, 360); g.fillStyle = '#ffd23a'; g.fillText('HOT', 520, 200); g.fillStyle = '#ffffff'; g.fillText('DOGS', 520, 360);
  return tex(c); }
export function makeHotdogStand() { initSM(); const G = new THREE.Group();
  // rounded cart body
  const s = new THREE.Shape(); const w = 1.4, h = .55, r = .18; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const body = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); body.translate(0, 1.0, -.65);
  const red = new THREE.MeshPhysicalMaterial({ color: 0xc81c1c, roughness: .3, clearcoat: .8 }); G.add(M_(body, red)); const livT = hotdogLivery();
  for (const sz of [1, -1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshPhysicalMaterial({ map: livT, roughness: .3, clearcoat: .8 })); pl.position.set(0, 1.0, sz * .715); if (sz < 0) pl.rotation.y = Math.PI; G.add(pl); }
  G.add(M_(merge([boxAt(0, 1.62, 0, 2.95, .08, 1.5), boxAt(0, .42, 0, 2.7, .06, 1.25)]), SM.steel));
  // wheels with spokes
  for (const x of [-.95, .95]) { const wg = new THREE.Group(); wg.position.set(x, .45, .74); wg.add(new THREE.Mesh(new THREE.TorusGeometry(.4, .07, 10, 32), M2.tire));
    const sp = []; for (let k = 0; k < 8; k++) { const b = new THREE.BoxGeometry(.03, .76, .03); b.rotateZ(k * Math.PI / 8); sp.push(b); } sp.push(cylAt(0, 0, 0, .08, .08, .08, 12).rotateX(Math.PI / 2)); wg.add(new THREE.Mesh(merge(sp), SM.chrome)); G.add(wg); }
  const hb = new THREE.TorusGeometry(.35, .035, 8, 24, Math.PI); hb.rotateZ(-Math.PI / 2); hb.translate(-1.6, 1.15, 0); G.add(M_(merge([hb, beam([-1.42, 1.15, .35], [-1.6, 1.15, .35], .05), beam([-1.42, 1.15, -.35], [-1.6, 1.15, -.35], .05)]), SM.chrome));
  // grill with rollers + sausages
  G.add(M_(boxAt(-.35, 1.7, 0, 1.5, .1, 1.1), SM.iron)); const rollers = new THREE.Group(); rollers.position.set(-.35, 1.82, 0); G.add(rollers);
  for (let i = 0; i < 6; i++) { const z = -.4 + i * .16; const rl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.3, 10), SM.chrome); rl.rotation.z = Math.PI / 2; rl.position.z = z; rollers.add(rl);
    const sg = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .55, 4, 10), M2.sausage); sg.rotation.z = Math.PI / 2; sg.position.set(-.25 + (i % 2) * .5 - .1, .085, z); rollers.add(sg); }
  // buns tray + finished hotdogs on counter
  G.add(M_(boxAt(.75, 1.72, 0, .8, .1, 1.0), SM.steel)); const dogs = [];
  for (let i = 0; i < 3; i++) { const z = -.3 + i * .3; const b = new THREE.CapsuleGeometry(.09, .42, 4, 10); b.rotateZ(Math.PI / 2); b.scale(1, .75, 1.35); b.translate(.75, 1.86, z); dogs.push(['bun', b]);
    const sgg = new THREE.CapsuleGeometry(.055, .5, 4, 10); sgg.rotateZ(Math.PI / 2); sgg.translate(.75, 1.93, z); dogs.push(['dog', sgg]);
    const zz = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => new THREE.Vector3(.75 - .22 + k * .055, 1.99, z + (k % 2 ? .035 : -.035)))); dogs.push(['must', new THREE.TubeGeometry(zz, 24, .014, 5)]); }
  G.add(M_(merge(dogs.filter(d => d[0] === 'bun').map(d => d[1])), M2.bun)); G.add(M_(merge(dogs.filter(d => d[0] === 'dog').map(d => d[1])), M2.sausage)); G.add(new THREE.Mesh(merge(dogs.filter(d => d[0] === 'must').map(d => d[1])), SM.mustard));
  // condiments + napkins
  for (const [x, m] of [[1.25, SM.ketchup], [1.12, SM.mustard]]) { G.add(M_(merge([cylAt(x, 1.82, .5, .06, .07, .22, 12), cylAt(x, 1.97, .5, .015, .03, .1, 8)]), m)); }
  G.add(M_(boxAt(1.25, 1.75, .25, .15, .12, .1), SM.white));
  // scalloped umbrella
  G.add(M_(cylAt(.0, 2.6, -.25, .035, .035, 2.0, 8), SM.chrome));
  const um = new THREE.ConeGeometry(1.75, .6, 16, 1, true); const pos = um.attributes.position; for (let i = 0; i < pos.count; i++) { if (pos.getY(i) < 0) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); pos.setY(i, pos.getY(i) - .08 * Math.abs(Math.sin(a * 8))); } } um.computeVertexNormals();
  const umb = new THREE.Mesh(um, M2.stripe); umb.position.set(0, 3.55, -.25); umb.castShadow = true; G.add(umb); G.add(M_(new THREE.SphereGeometry(.07, 10, 6).translate(0, 3.88, -.25), SM.chrome));
  // giant 3D hotdog sign on top of umbrella pole? -> on a bracket at back
  const sign = new THREE.Group(); sign.position.set(.0, 2.25, -.72); G.add(sign);
  const sb = new THREE.CapsuleGeometry(.2, 1.1, 6, 16); sb.rotateZ(Math.PI / 2); sb.scale(1, .7, 1.4); sign.add(M_(sb, M2.bun)); const ss2 = new THREE.CapsuleGeometry(.12, 1.35, 6, 16); ss2.rotateZ(Math.PI / 2); ss2.translate(0, .12, 0); sign.add(M_(ss2, M2.sausage));
  const zz2 = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, k) => new THREE.Vector3(-.6 + k * .1, .25, k % 2 ? .07 : -.07))); sign.add(new THREE.Mesh(new THREE.TubeGeometry(zz2, 40, .025, 6), SM.mustard));
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(.7, .87), new THREE.MeshStandardMaterial({ map: chalkMenu('MENU', [['CLASSIC', '$4'], ['CHEESE DOG', '$5'], ['ROCKET DOG', '$7'], ['LEMONADE', '$2']]), roughness: .9 }));
  menu.position.set(1.5, 1.05, .2); menu.rotation.y = Math.PI / 2; G.add(menu);
  const steam = []; for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: MD.smokeTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 })); G.add(sp); steam.push(sp); }
  const lamp = new THREE.PointLight(0xffd8a0, 8, 4, 1.6); lamp.position.set(0, 2.9, .2); G.add(lamp);
  G.userData = { tick: (t) => { rollers.children.forEach((o, i) => { if (o.geometry.type === 'CapsuleGeometry') o.rotation.x = t * 3 + i; });
    steam.forEach((s, i) => { const u = ((t * .5 + i / steam.length) % 1); s.position.set(-.6 + i * .25, 1.95 + u * 1.2, .1 * Math.sin(u * 5 + i)); s.scale.setScalar(.2 + .6 * u); s.material.opacity = .3 * Math.sin(u * Math.PI); }); } };
  return G; }
export function makeCar(col = 0x2a6bd8) { initSM(); const G = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: col, roughness: .18, metalness: .6, clearcoat: 1, clearcoatRoughness: .05 });
  const s = new THREE.Shape(); s.moveTo(-2.25, .42); s.lineTo(2.15, .42); s.bezierCurveTo(2.35, .45, 2.4, .7, 2.3, .82); s.bezierCurveTo(1.7, .92, 1.1, 1.0, .75, 1.05); s.bezierCurveTo(.4, 1.42, -.2, 1.5, -.75, 1.48);
  s.bezierCurveTo(-1.3, 1.45, -1.8, 1.2, -2.2, 1.05); s.bezierCurveTo(-2.35, .95, -2.38, .6, -2.25, .42);
  const body = new THREE.ExtrudeGeometry(s, { depth: 1.62, bevelEnabled: true, bevelSize: .16, bevelThickness: .16, bevelSegments: 5, curveSegments: 24 }); body.translate(0, 0, -.81); body.rotateY(Math.PI / 2); G.add(M_(body, pm));
  const gl = new THREE.Shape(); gl.moveTo(.68, 1.1); gl.bezierCurveTo(.35, 1.4, -.2, 1.47, -.7, 1.45); gl.bezierCurveTo(-1.2, 1.42, -1.6, 1.2, -1.85, 1.08); gl.closePath();
  const gg = new THREE.ExtrudeGeometry(gl, { depth: 1.78, bevelEnabled: false, curveSegments: 16 }); gg.translate(0, 0, -.89); gg.rotateY(Math.PI / 2); G.add(new THREE.Mesh(gg, M2.glass));
  G.add(M_(merge([boxAt(-1.0, .36, 0, .1, .14, 4.2), boxAt(1.0, .36, 0, .1, .14, 4.2)]), SM.iron)); // side skirts
  const sp = merge([boxAt(0, 1.3, -2.15, 1.7, .06, .32), boxAt(-.6, 1.15, -2.1, .08, .28, .12), boxAt(.6, 1.15, -2.1, .08, .28, .12)]); G.add(M_(sp, SM.iron)); // spoiler
  for (const [x, z] of [[-.95, 1.35], [.95, 1.35], [-.95, -1.4], [.95, -1.4]]) { const wg = new THREE.Group(); wg.position.set(x, .42, z);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 28), M2.tire); t.rotation.z = Math.PI / 2; wg.add(t);
    const rimG = [cylAt(0, 0, 0, .28, .28, .32, 20).rotateZ(Math.PI / 2)]; for (let k = 0; k < 5; k++) { const sb = new THREE.BoxGeometry(.06, .27, .07); sb.translate(0, .13, 0); sb.rotateX(k * TAU / 5); sb.translate(x > 0 ? .17 : -.17, 0, 0); rimG.push(sb); }
    const rm = new THREE.Mesh(merge(rimG), SM.chrome); wg.add(rm);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(.1, .16, .2), M2.red); cal.position.set(x > 0 ? -.05 : .05, .12, 0); wg.add(cal); G.add(wg); }
  const hl = merge([boxAt(-.6, .82, 2.32, .5, .07, .06), boxAt(.6, .82, 2.32, .5, .07, .06)]); G.add(new THREE.Mesh(hl, SM.led));
  G.add(new THREE.Mesh(boxAt(0, .95, -2.4, 1.5, .06, .05), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 1.4 })));
  G.add(M_(boxAt(0, .55, 2.36, 1.2, .18, .05), SM.iron)); // grille
  return G; }
function balcony(signText, signCol) { initSM(); const G = new THREE.Group(); // attaches at hull (z=0), extends +z
  const sh = new THREE.Shape(); sh.absarc(0, 0, 6, 0, Math.PI, false); const deck = new THREE.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: false, curveSegments: 32 }); deck.rotateX(Math.PI / 2); deck.translate(0, .45, -.25);
  G.add(M_(deck, M2.deck)); G.add(M_(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2).translate(0, 0, -.25), M2.dark));
  const edge = new THREE.TorusGeometry(6, .12, 8, 48, Math.PI); edge.rotateX(-Math.PI / 2); edge.translate(0, .22, -.25);
  // supports: short brackets tucked under the deck, anchored to hull ABOVE booster noses
  const p = [edge]; for (const x of [-4.2, -1.4, 1.4, 4.2]) { const zEdge = Math.sqrt(36 - x * x) * .85 - .25; p.push(beam([x, -.05, zEdge], [x * .55, -2.2, -.2], .22)); p.push(boxAt(x * .55, -2.2, -.15, .5, .5, .3)); }
  G.add(M_(merge(p), M2.dark));
  const rt = new THREE.TorusGeometry(6, .05, 6, 64, Math.PI); rt.rotateX(-Math.PI / 2); rt.translate(0, 1.55, -.25); const rail = [rt];
  for (let k = 0; k <= 20; k++) { const a = k * Math.PI / 20; rail.push(cylAt(6 * Math.cos(a), 1.0, 6 * Math.sin(a) - .25, .035, .035, 1.1, 6)); }
  G.add(M_(merge(rail), M2.steel));
  const glassRail = new THREE.CylinderGeometry(5.98, 5.98, 1.0, 48, 1, true, -Math.PI / 2, Math.PI); glassRail.translate(0, .98, -.25); G.add(new THREE.Mesh(glassRail, new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: .16, roughness: .05, side: THREE.DoubleSide, depthWrite: false })));
  // overhead sign mounted on hull above deck
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshStandardMaterial({ map: signTex(signText, signCol, '#ffffff'), emissive: 0xffffff, emissiveIntensity: .45 })); sg.material.emissiveMap = sg.material.map;
  sg.position.set(0, 5.6, .12); G.add(sg); G.add(M_(merge([boxAt(-2.7, 5.6, .06, .12, 1.5, .12), boxAt(2.7, 5.6, .06, .12, 1.5, .12)]), M2.steel));
  const lamp = new THREE.PointLight(0xffd8a8, 30, 13, 1.6); lamp.position.set(0, 4.5, 2.2); G.add(lamp);
  return G; }
export function addFoodBalcony(rocket) { const g = new THREE.Group(); g.rotation.y = 1.0; const b = balcony('FOOD COURT', ['#e8322c', '#a8141a']); b.position.set(0, 58, RR + .2); g.add(b);
  const pz = makePizzaOven(); pz.position.set(-2.6, .45, 1.0); pz.rotation.y = .3; b.add(pz); const hd = makeHotdogStand(); hd.position.set(2.7, .45, 1.6); hd.rotation.y = -.4; b.add(hd);
  // bistro tables + string lights
  const tb = []; for (const [x, z] of [[0, 3.6], [-1.6, 4.4], [1.8, 4.3]]) { tb.push(cylAt(x, 1.2, z, .45, .45, .05, 24), cylAt(x, .82, z, .04, .04, .75, 8), cylAt(x, .47, z, .25, .25, .04, 16)); }
  b.add(M_(merge(tb), SM.iron)); b.add(stringLights([[-5.6, 3.2, .3], [-3.5, 3.0, 3.8], [0, 3.1, 5.4], [3.5, 3.0, 3.8], [5.6, 3.2, .3]], 7, .35));
  rocket.add(g); return { root: g, deck: b, pizza: pz, hotdog: hd }; }
export function addGarage(rocket) { initSM(); const g = new THREE.Group(); g.rotation.y = -1.0; const b = balcony('ROCKET GARAGE', ['#2f7bea', '#1a4aa8']); b.position.set(0, 58, RR + .2); g.add(b);
  b.add(M_(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 5.85, 0, Math.PI, false); return s; })(), { depth: .02, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2).translate(0, .47, -.25), SM.epoxy));
  // garage: cladding box with glass side, LED strips, pegboard wall, roll-up door
  const gb = new THREE.Group(); gb.position.set(-2.6, .47, 1.2); b.add(gb); const W2 = 4.2, H2 = 3.0, D2 = 3.4;
  gb.add(M_(merge([boxAt(W2 / 2, H2 / 2, 0, .2, H2, D2), boxAt(0, H2 + .1, 0, W2 + .3, .2, D2 + .2), boxAt(0, H2 / 2, -D2 / 2, W2, H2, .15)]), SM.cladding));
  gb.add(new THREE.Mesh(boxAt(-W2 / 2, H2 / 2, 0, .08, H2, D2), new THREE.MeshPhysicalMaterial({ color: 0xa8d0f0, transparent: true, opacity: .25, roughness: .05, depthWrite: false })));
  gb.add(M_(boxAt(-W2 / 2, H2 / 2, 0, .15, H2, .15).translate(0, 0, D2 / 2 - .08), SM.iron)); gb.add(M_(boxAt(-W2 / 2, H2 / 2, -D2 / 2 + .08, .15, H2, .15), SM.iron));
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(W2 - .3, 1.3), SM.peg); pg.position.set(0, 1.9, -D2 / 2 + .09); gb.add(pg);
  gb.add(new THREE.Mesh(merge([boxAt(-1, H2 - .05, 0, .1, .04, D2 - .4), boxAt(1, H2 - .05, 0, .1, .04, D2 - .4)]), SM.led)); const gl = new THREE.PointLight(0xe8f4ff, 14, 6, 1.6); gl.position.set(0, H2 - .4, 0); gb.add(gl);
  const doorG = new THREE.Group(); doorG.position.set(0, H2, D2 / 2 + .05); gb.add(doorG); const dpl = new THREE.Mesh(new THREE.PlaneGeometry(W2 - .2, H2), SM.door); dpl.position.y = -H2 / 2; doorG.add(dpl);
  doorG.add(M_(cylAt(0, .12, -.1, .22, .22, W2 - .1, 16).rotateZ(Math.PI / 2), SM.iron));
  const car1 = makeCar(0xd8282a); car1.scale.setScalar(.62); car1.position.set(0, .02, .1); gb.add(car1);
  // tool chest + EV charger + cones + sign
  gb.add(M_(boxAt(1.6, .55, -1.2, .6, 1.1, .5), M2.red)); gb.add(M_(merge([boxAt(1.6, .3, -.94, .55, .02, .02), boxAt(1.6, .6, -.94, .55, .02, .02), boxAt(1.6, .9, -.94, .55, .02, .02)]), SM.chrome));
  const ev = new THREE.Group(); ev.position.set(2.0, .47, 3.4); b.add(ev); ev.add(M_(merge([boxAt(0, .8, 0, .45, 1.6, .3)]), SM.white)); ev.add(new THREE.Mesh(boxAt(0, 1.3, .16, .3, .2, .01), new THREE.MeshStandardMaterial({ color: 0x2aff8a, emissive: 0x2aff8a, emissiveIntensity: 1.2 })));
  const cab = new THREE.CatmullRomCurve3([new THREE.Vector3(.18, .9, .1), new THREE.Vector3(.5, .3, .4), new THREE.Vector3(.9, .1, .6), new THREE.Vector3(1.3, .5, .5)]); ev.add(new THREE.Mesh(new THREE.TubeGeometry(cab, 20, .03, 6), SM.wire));
  const cones = []; for (const [x, z] of [[-.2, 4.9], [1.0, 5.2]]) { cones.push(new THREE.ConeGeometry(.16, .45, 16).translate(x, .7, z), boxAt(x, .49, z, .34, .04, .34)); } b.add(M_(merge(cones), SM.cone));
  const car2 = makeCar(0x2a6bd8); car2.scale.setScalar(.6); car2.position.set(2.3, .47, 1.2); car2.rotation.y = .15; b.add(car2);
  const ln = []; for (const x0 of [1.05, 3.55]) ln.push(boxAt(x0, .495, 1.6, .07, .005, 3.0)); const pS = new THREE.CircleGeometry(.5, 32); pS.rotateX(-Math.PI / 2); pS.translate(2.3, .496, 3.0); ln.push(pS); b.add(new THREE.Mesh(merge(ln), M2.paint));
  rocket.add(g); return { root: g, deck: b, door: doorG, car2, H2 }; }

// ---------- hologram blaster (gag) ----------
export function holoBlaster() { const p = [boxAt(0, 0, 0, 6, 1.6, 1.4), boxAt(3.8, .2, 0, 3, .7, .7), boxAt(-1.5, -1.6, 0, 1.2, 2.4, 1.0), boxAt(.6, 1.2, 0, 2.6, .6, .8), cylAt(5.6, .2, 0, .5, .5, .4, 16)];
  p[4].rotateZ(Math.PI / 2); const geo = merge(p); const g = new THREE.Group(); const m = new THREE.Mesh(geo, Z.MM.holo.clone()); m.material.color.set(0xff5a5a); g.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), Z.MM.holoLine.clone()); e.material.color.set(0xffa0a0); g.add(e);
  g.userData.setA = (a) => { g.visible = a > .01; m.material.opacity = .35 * a; e.material.opacity = .9 * a; }; return g; }

export { cv, tex, M_, rbox, rshape, balcony, signTex, initSM, SM, captainPlate };
