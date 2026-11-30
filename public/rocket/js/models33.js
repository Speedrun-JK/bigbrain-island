// BigBrain kit v33: Rocket EP3 upgrades — arcade & gaming lounge, movie theater (+popcorn), donut stand,
// solar wings (accordion deploy), asteroid-defense turret (+asteroid, laser, explosion debris).
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
const { boxAt, cylAt, merge, beam } = MD;
const { cv, tex, M_, rbox, balcony, initSM, SM } = X;
const TAU = Math.PI * 2, RR = Z.RR;
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (col, k = 1.4) => std({ color: col, emissive: col, emissiveIntensity: k, roughness: .4 });
const N = {};
function initN() { if (N.ok) return; N.ok = 1; initSM();
  N.black = phys({ color: 0x15171c, roughness: .35, metalness: .3, clearcoat: .7 }); N.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .32, clearcoat: .5 });
  N.white = phys({ color: 0xf2f4f7, roughness: .28, clearcoat: 1 }); N.chrome = std({ color: 0xe6eaf0, metalness: 1, roughness: .12 });
  N.red = phys({ color: 0xb3121c, roughness: .55, sheen: 1, sheenColor: new THREE.Color(0xff6a6a) }); N.velvet = std({ map: velvetTex(), roughness: .95, side: THREE.DoubleSide });
  N.orange = std({ color: 0xff7a1a, roughness: .45 }); N.purple = glow(0xb44dff, 1.6); N.cyan = glow(0x2fe0ff, 1.6); N.pink = glow(0xff3aa8, 1.6); N.yellow = glow(0xffd23a, 1.4); N.green = glow(0x40ff8a, 1.4);
  N.glass = phys({ color: 0xcfe8ff, transparent: true, opacity: .22, roughness: .05, depthWrite: false, side: THREE.DoubleSide });
  N.rock = std({ map: rockTex(), roughness: .95, metalness: .05 }); N.bulb = std({ color: 0xfff3c8, emissive: 0xffe08a, emissiveIntensity: 1.8 });
  N.dough = std({ color: 0xd99a55, roughness: .7 }); N.pinkIcing = phys({ color: 0xff8ac4, roughness: .3, clearcoat: .8 }); N.choc = phys({ color: 0x5a2e16, roughness: .3, clearcoat: .8 }); N.vanilla = phys({ color: 0xfff1d6, roughness: .3, clearcoat: .8 });
  N.popcorn = std({ color: 0xfff2c4, roughness: .9 }); N.carpet = std({ map: carpetTex(), roughness: 1 });
}
function velvetTex() { const [c, g] = cv(256, 256); const gr = g.createLinearGradient(0, 0, 256, 0); for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, i % 2 ? '#7a0a12' : '#b0141f'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c, [3, 1]); }
function rockTex() { const [c, g] = cv(512, 256); const R = rnd(12); g.fillStyle = '#6b6158'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 600; i++) { const k = 60 + 80 * R(); g.fillStyle = `rgba(${k},${k - 8},${k - 16},.5)`; g.beginPath(); g.arc(R() * 512, R() * 256, 2 + 14 * R(), 0, 6.3); g.fill(); } return tex(c); }
function carpetTex() { const [c, g] = cv(512, 512); g.fillStyle = '#22163f'; g.fillRect(0, 0, 512, 512); const R = rnd(5); const cols = ['rgba(255,58,168,.55)', 'rgba(47,224,255,.55)', 'rgba(255,210,58,.5)'];
  for (let i = 0; i < 26; i++) { g.strokeStyle = cols[i % 3]; g.lineWidth = 3; const x = R() * 512, y = R() * 512; g.beginPath(); if (i % 2) g.arc(x, y, 10, 0, 6.3); else { g.moveTo(x - 12, y + 8); g.lineTo(x, y - 12); g.lineTo(x + 12, y + 8); g.closePath(); } g.stroke(); } return tex(c, [1.2, 1.2]); }
// ---------------- ARCADE CABINET ----------------
function gameScreen(kind) { const [c, g] = cv(256, 320); g.fillStyle = '#05060f'; g.fillRect(0, 0, 256, 320); const R = rnd(kind * 7 + 3);
  if (kind === 0) { for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { g.fillStyle = ['#40ff8a', '#ff3aa8', '#2fe0ff', '#ffd23a'][r]; const x = 22 + k * 32, y = 40 + r * 30; g.fillRect(x, y, 18, 10); g.fillRect(x + 4, y - 4, 10, 4); g.fillRect(x - 2, y + 10, 4, 4); g.fillRect(x + 16, y + 10, 4, 4); }
    g.fillStyle = '#fff'; g.fillRect(120, 280, 18, 12); g.fillRect(126, 270, 6, 10); g.fillStyle = '#fff'; g.fillRect(128, 200, 2, 12); g.font = '20px monospace'; g.fillStyle = '#ffd23a'; g.fillText('SCORE 04210', 10, 20); }
  else if (kind === 1) { g.fillStyle = '#2fe0ff'; for (let i = 0; i < 9; i++) { g.fillRect(0, 300 - i * 30, 256, 3); } g.fillStyle = '#ff3aa8'; for (let i = 0; i < 26; i++) g.fillRect(R() * 256, R() * 250, 3, 3);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(128, 210); g.lineTo(108, 260); g.lineTo(148, 260); g.closePath(); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(122, 260, 12, 14);
    g.fillStyle = '#c8c4bc'; g.beginPath(); g.arc(128, 70, 40, 0, 6.3); g.fill(); g.font = '20px monospace'; g.fillStyle = '#2fe0ff'; g.fillText('MOON RUN  LV 3', 10, 20); }
  else { g.fillStyle = '#7a5cff'; for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) if (R() < .55) { g.fillStyle = ['#7a5cff', '#2fe0ff', '#ff3aa8', '#ffd23a', '#40ff8a'][Math.floor(R() * 5)]; g.fillRect(16 + x * 28, 30 + y * 28, 26, 26); }
    g.font = '20px monospace'; g.fillStyle = '#fff'; g.fillText('BLOCK DROP', 10, 20); }
  for (let y = 0; y < 320; y += 3) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 256, 1); } return tex(c); }
function marqueeTex(t, a, b) { const [c, g] = cv(512, 128); const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  g.font = '86px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(t, 256, 98); g.fillStyle = '#fff'; g.fillText(t, 256, 98); return tex(c); }
function sideArt(a, b) { const [c, g] = cv(256, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-20, 120 + i * 70); g.lineTo(276, 60 + i * 70); g.stroke(); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 60); g.lineTo(100, 150); g.lineTo(156, 150); g.closePath(); g.fill(); return tex(c); }
export function makeArcadeCabinet(kind = 0) { initN(); const G = new THREE.Group(); const cols = [['#ff3aa8', '#5a0a8a', 'MOON INVADERS'], ['#2f7bea', '#0a1a5a', 'ROCKET RUSH'], ['#ffb23a', '#8a2a0a', 'BLOCK DROP']][kind % 3];
  // side profile extruded (classic cabinet silhouette)
  const sp = new THREE.Shape(); sp.moveTo(0, 0); sp.lineTo(.62, 0); sp.lineTo(.62, .95); sp.lineTo(.85, 1.05); sp.lineTo(.85, 1.15); sp.lineTo(.5, 1.3); sp.lineTo(.62, 1.9); sp.lineTo(.62, 2.05); sp.lineTo(0, 2.05); sp.closePath();
  const sideGeo = new THREE.ExtrudeGeometry(sp, { depth: .05, bevelEnabled: false }); const sideM = std({ map: sideArt(cols[0], cols[1]), roughness: .5 });
  for (const x of [-.36, .31]) { const s = new THREE.Mesh(sideGeo, sideM); s.rotation.y = -Math.PI / 2; s.position.set(x + .05, 0, -.3); s.castShadow = true; G.add(s); }
  G.add(M_(merge([boxAt(0, .47, -.02, .66, .94, .6), boxAt(0, 1.98, -.02, .66, .14, .62), boxAt(0, 1.6, -.25, .66, .8, .1)]), N.black));
  const deck = rbox(.66, .1, .34, .03); deck.rotateX(-.2); deck.translate(0, 1.08, .42); G.add(M_(deck, N.black));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.5, .6), std({ map: gameScreen(kind), emissive: 0xffffff, emissiveIntensity: 1.1 })); scr.material.emissiveMap = scr.material.map; scr.position.set(0, 1.58, .2); scr.rotation.x = -.38; G.add(scr); G.userData.screen = scr;
  const bez = new THREE.Mesh(new THREE.PlaneGeometry(.6, .7), N.black); bez.position.set(0, 1.58, .195); bez.rotation.x = -.38; G.add(bez);
  const mq = new THREE.Mesh(new THREE.PlaneGeometry(.64, .16), std({ map: marqueeTex(cols[2], cols[0], cols[1]), emissive: 0xffffff, emissiveIntensity: 1.2 })); mq.material.emissiveMap = mq.material.map; mq.position.set(0, 1.97, .3); G.add(mq);
  // controls: joystick + 6 buttons + coin door
  const js = new THREE.Group(); js.position.set(-.17, 1.13, .44); js.rotation.x = -.2; js.add(M_(cylAt(0, .05, 0, .012, .012, .1, 8), N.chrome)); js.add(M_(new THREE.SphereGeometry(.035, 14, 10).translate(0, .11, 0), N.orange)); G.add(js);
  const bc = [N.pink, N.cyan, N.yellow, N.green, N.pink, N.cyan]; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .02, 14), bc[i]); b.position.set(.02 + (i % 3) * .07, 1.12 + (i < 3 ? .01 : -.02), .4 + (i < 3 ? -.03 : .06)); b.rotation.x = -.2; G.add(b); }
  G.add(new THREE.Mesh(boxAt(0, .45, .29, .24, .16, .01), N.yellow));
  const led = new THREE.Mesh(boxAt(0, .02, .3, .64, .03, .02), kind === 1 ? N.cyan : N.pink); G.add(led);
  return G; }
function monitorTex(i) { const [c, g] = cv(512, 288); const gr = g.createLinearGradient(0, 0, 512, 288); gr.addColorStop(0, ['#1a0a3a', '#06223a', '#2a0a1a'][i]); gr.addColorStop(1, '#05060f'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
  if (i === 1) { g.fillStyle = '#7a8a9a'; g.fillRect(0, 200, 512, 88); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(256, 120); g.lineTo(230, 200); g.lineTo(282, 200); g.closePath(); g.fill(); g.strokeStyle = '#ff3aa8'; g.lineWidth = 3; g.beginPath(); g.arc(256, 144, 10, 0, 6.3); g.stroke(); g.font = '22px monospace'; g.fillStyle = '#40ff8a'; g.fillText('HP 100   AMMO 30/90', 16, 30); }
  else { g.fillStyle = '#2fe0ff'; for (let k = 0; k < 7; k++) { g.fillRect(20, 30 + k * 34, 140 + (k * 53) % 200, 14); } g.fillStyle = '#ff3aa8'; g.font = '24px monospace'; g.fillText(i ? 'LIVE  1.2K' : 'FPS 240', 360, 40); }
  return tex(c); }
export function makeGamingSetup() { initN(); const G = new THREE.Group();
  G.add(M_(merge([boxAt(0, .74, 0, 2.2, .06, .8), boxAt(-1.05, .37, 0, .06, .74, .7), boxAt(1.05, .37, 0, .06, .74, .7)]), N.black));
  G.add(new THREE.Mesh(boxAt(0, .7, .41, 2.2, .02, .02), N.purple));
  // three monitors (centre curved)
  const mon = (i, x, ry) => { const g = new THREE.Group(); g.position.set(x, 1.22, -.18); g.rotation.y = ry;
    const geo = i === 1 ? new THREE.CylinderGeometry(1.6, 1.6, .4, 24, 1, true, -.24, .48).rotateY(Math.PI).translate(0, 0, 1.6) : new THREE.PlaneGeometry(.62, .36);
    const sm = new THREE.Mesh(geo, std({ map: monitorTex(i), emissive: 0xffffff, emissiveIntensity: 1, side: THREE.DoubleSide })); sm.material.emissiveMap = sm.material.map; if (i !== 1) sm.position.z = .012; g.add(sm);
    if (i !== 1) g.add(M_(boxAt(0, 0, 0, .66, .4, .02), N.black)); g.add(M_(merge([boxAt(0, -.3, -.02, .04, .3, .04), boxAt(0, -.46, 0, .22, .02, .16)]), N.black)); G.add(g); };
  mon(0, -.82, .45); mon(1, 0, 0); mon(2, .82, -.45);
  // keyboard RGB + mouse + headset stand
  const [kc, kg] = cv(256, 64); for (let x = 0; x < 256; x += 16) for (let y = 0; y < 64; y += 16) { kg.fillStyle = `hsl(${(x / 256) * 360},90%,55%)`; kg.fillRect(x + 2, y + 2, 12, 12); }
  const kb = new THREE.Mesh(new THREE.BoxGeometry(.5, .025, .16), [N.black, N.black, std({ map: tex(kc), emissive: 0xffffff, emissiveMap: tex(kc), emissiveIntensity: .9 }), N.black, N.black, N.black]); kb.position.set(-.05, .79, .15); G.add(kb);
  G.add(M_(new THREE.CapsuleGeometry(.03, .06, 4, 10).rotateX(Math.PI / 2).translate(.4, .79, .16), N.black));
  // PC tower: glass side + 3 glowing fans
  const pc = new THREE.Group(); pc.position.set(.95, 0, -.05); G.add(pc); pc.add(M_(boxAt(0, .3, 0, .25, .6, .5), N.black)); pc.add(new THREE.Mesh(boxAt(-.126, .3, 0, .005, .56, .46), N.glass));
  const fans = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(.065, .012, 8, 24), [N.pink, N.cyan, N.purple][i]); f.rotation.y = Math.PI / 2; f.position.set(-.1, .12 + i * .16, .1); pc.add(f); fans.push(f); }
  // racing chair
  const ch = new THREE.Group(); ch.position.set(0, 0, .85); ch.rotation.y = Math.PI; G.add(ch);
  ch.add(M_(merge([cylAt(0, .25, 0, .03, .03, .3, 8)]), N.chrome)); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ch.add(M_(beam([0, .08, 0], [Math.sin(a) * .3, .04, Math.cos(a) * .3], .03), N.black)); }
  const seat = rbox(.5, .1, .5, .04); seat.translate(0, .48, 0); ch.add(M_(seat, N.black)); const bk = rbox(.5, .85, .1, .06); bk.rotateX(-.12); bk.translate(0, .95, -.24); ch.add(M_(bk, N.black));
  const st = rbox(.06, .7, .02, .01); st.rotateX(-.12); st.translate(0, .95, -.185); ch.add(new THREE.Mesh(st, N.purple));
  G.userData.tick = (t) => fans.forEach((f, i) => { f.rotation.x = t * (6 + i); });
  return G; }
export function addArcadeBalcony(rocket) { initN(); const g = new THREE.Group(); g.rotation.y = 1.0; const b = balcony('ARCADE', ['#8a2aff', '#3a0a8a']); b.position.set(0, 70, RR + .2); g.add(b);
  const carpet = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 5.85, 0, Math.PI, false); return s; })(), { depth: .02, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2).translate(0, .47, -.25), N.carpet); b.add(carpet);
  const cabs = []; for (let i = 0; i < 3; i++) { const c = makeArcadeCabinet(i); c.position.set(-3.3 + i * 1.0, .47, 1.0 - Math.abs(i - 1) * .25); c.rotation.y = (1 - i) * .18; b.add(c); cabs.push(c); }
  const gs = makeGamingSetup(); gs.position.set(2.3, .47, 1.3); gs.rotation.y = -.25; b.add(gs);
  // neon tube outline on hull
  const neon = new THREE.Mesh(new THREE.TorusGeometry(5.0, .04, 6, 64, Math.PI), N.pink); neon.position.set(0, 4.1, .1); b.add(neon);
  rocket.add(g); return { root: g, deck: b, cabs, gaming: gs }; }
// ---------------- MOVIE THEATER ----------------
function movieTex() { const [c, g] = cv(1024, 480); const state = { t: 0 }; const draw = (t) => { const gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#2a1a4a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 480);
    const R = rnd(4); for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(((R() * 1024 - t * 40) % 1024 + 1024) % 1024, R() * 480, 2, 2); }
    g.fillStyle = '#d8d4cc'; g.beginPath(); g.arc(820, 130, 90, 0, 6.3); g.fill(); g.fillStyle = 'rgba(120,115,110,.5)'; g.beginPath(); g.arc(790, 110, 18, 0, 6.3); g.arc(850, 160, 12, 0, 6.3); g.fill();
    const x = 200 + (t * 60) % 520, y = 360 - (t * 30) % 220; g.save(); g.translate(x, y); g.rotate(-.6); g.fillStyle = '#fff'; g.fillRect(-14, -50, 28, 80); g.beginPath(); g.moveTo(-14, -50); g.lineTo(0, -80); g.lineTo(14, -50); g.fill(); g.fillStyle = '#ff7a1a'; g.fillRect(-14, 20, 28, 8);
    g.fillStyle = '#ffb23a'; g.beginPath(); g.moveTo(-10, 30); g.lineTo(0, 70 + 10 * Math.sin(t * 20)); g.lineTo(10, 30); g.fill(); g.restore();
    g.font = '40px Anton, Impact, sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('TO THE MOON — THE MOVIE', 40, 60); }; draw(0);
  const t = tex(c); t.userData = { draw: (tt) => { draw(tt); t.needsUpdate = true; } }; return t; }
export function makePopcornMachine() { initN(); const G = new THREE.Group();
  G.add(M_(merge([boxAt(0, .35, 0, .7, .7, .55)]), N.red)); for (const x of [-.3, .3]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 8, 20), N.black); w.position.set(x, .12, .3); G.add(w); }
  G.add(M_(merge([boxAt(0, .72, 0, .72, .04, .57), boxAt(0, 1.5, 0, .72, .06, .57)]), N.red)); G.add(new THREE.Mesh(boxAt(0, 1.11, 0, .66, .76, .5), N.glass));
  for (const [x, z] of [[-.34, -.26], [.34, -.26], [-.34, .26], [.34, .26]]) G.add(M_(boxAt(x, 1.11, z, .03, .78, .03), N.chrome));
  const pc = []; const R = rnd(9); for (let i = 0; i < 160; i++) { const s = new THREE.IcosahedronGeometry(.025 + .012 * R(), 0); s.translate(-.3 + .6 * R(), .76 + .12 * R() * R(), -.22 + .44 * R()); pc.push(s); } G.add(new THREE.Mesh(merge(pc), N.popcorn));
  const k = new THREE.Group(); k.position.set(0, 1.35, 0); G.add(k); k.add(M_(new THREE.CylinderGeometry(.12, .1, .12, 20), N.chrome)); G.userData.kettle = k;
  const [c, g] = cv(512, 128); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 512, 128); g.font = '90px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#b3121c'; g.fillText('POPCORN', 256, 100);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(.66, .16), std({ map: tex(c), emissive: 0xffffff, emissiveMap: tex(c), emissiveIntensity: .7 })); s.position.set(0, 1.62, .29); G.add(s);
  const light = new THREE.PointLight(0xffd890, 3, 2, 1.5); light.position.set(0, 1.4, 0); G.add(light);
  return G; }
function recliner() { const G = new THREE.Group(); const seat = rbox(.6, .2, .6, .06); seat.translate(0, .38, 0); G.add(M_(seat, N.red)); const bk = rbox(.6, .7, .16, .07); bk.rotateX(-.25); bk.translate(0, .8, -.27); G.add(M_(bk, N.red));
  for (const x of [-.34, .34]) { const a = rbox(.1, .24, .62, .04); a.translate(x, .48, 0); G.add(M_(a, N.black)); G.add(M_(cylAt(x, .62, .2, .04, .035, .08, 12), N.chrome)); }
  G.add(M_(boxAt(0, .14, 0, .5, .28, .5), N.black)); return G; }
export function addCinemaBalcony(rocket) { initN(); const g = new THREE.Group(); g.rotation.y = -1.0; const b = balcony('CINEMA', ['#d8282a', '#6a0a0a']); b.position.set(0, 70, RR + .2); g.add(b);
  // screen wall with frame + curtains
  const mt = movieTex(); const scr = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 2.8), std({ map: mt, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: 1.1 })); scr.position.set(0, 2.55, .25); b.add(scr);
  b.add(M_(merge([boxAt(0, 4.05, .2, 6.6, .25, .2), boxAt(0, 1.05, .2, 6.6, .2, .2), boxAt(-3.2, 2.55, .2, .2, 3.2, .2), boxAt(3.2, 2.55, .2, .2, 3.2, .2)]), N.black));
  for (const sx of [-1, 1]) { const cg = new THREE.PlaneGeometry(1.0, 3.4, 24, 1); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .08 * Math.sin(p.getX(i) * 18)); cg.computeVertexNormals(); const cu = new THREE.Mesh(cg, N.velvet); cu.position.set(sx * 3.55, 2.45, .35); b.add(cu); }
  // bulb marquee border on top
  const bulbs = []; for (let i = 0; i < 22; i++) bulbs.push(new THREE.SphereGeometry(.06, 8, 6).translate(-3.15 + i * .3, 4.25, .32)); b.add(new THREE.Mesh(merge(bulbs), N.bulb));
  // 3 rows of recliners facing the screen (towards hull = -z)
  for (let r = 0; r < 3; r++) for (let k = 0; k < (r === 0 ? 4 : 5); k++) { const rc = recliner(); const x = (k - ((r === 0 ? 4 : 5) - 1) / 2) * .82; rc.position.set(x, .47 + r * .22, 2.0 + r * .95); rc.rotation.y = Math.PI; b.add(rc);
    if (r > 0) b.add(M_(boxAt(x, .36 + r * .11, 2.0 + r * .95, .82, r * .22, .9), N.black)); }
  const pop = makePopcornMachine(); pop.position.set(-4.0, .47, 2.6); pop.rotation.y = .7; b.add(pop);
  // projector beam from the back
  const beamM = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const bg = new THREE.ConeGeometry(2.2, 5.0, 4, 1, true); bg.rotateX(Math.PI / 2); bg.rotateZ(Math.PI / 4); bg.translate(0, 2.6, 2.9); b.add(new THREE.Mesh(bg, beamM));
  rocket.add(g); return { root: g, deck: b, screenTex: mt, popcorn: pop }; }
// ---------------- DONUT STAND ----------------
function sprinkles(R, n, rr, tube, y0, m) { const g = []; for (let i = 0; i < n; i++) { const a = R() * TAU, r = rr + (R() - .5) * tube * 1.2; const s = new THREE.CapsuleGeometry(.008 * (rr / .2), .03 * (rr / .2), 2, 4); s.rotateZ(R() * 3); s.rotateY(R() * 3); s.translate(Math.cos(a) * r, y0, Math.sin(a) * r); g.push(s); } return g; }
export function makeDonutStand() { initN(); const G = new THREE.Group(); const R = rnd(31);
  const body = rbox(1.9, .95, .9, .08); body.translate(0, .95, 0); G.add(M_(body, phys({ color: 0xff8ac4, roughness: .35, clearcoat: .8 })));
  G.add(M_(boxAt(0, 1.45, 0, 2.0, .06, 1.0), N.white)); for (const x of [-.75, .75]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 10, 24), M2_tire()); w.position.set(x, .25, .48); G.add(w); }
  // glass display with 3 rows of donuts
  G.add(new THREE.Mesh(boxAt(0, 1.75, .05, 1.7, .55, .7), N.glass)); G.add(M_(merge([boxAt(0, 1.62, .05, 1.65, .02, .65), boxAt(0, 1.85, .05, 1.65, .02, .65)]), N.chrome));
  const icings = [N.pinkIcing, N.choc, N.vanilla]; const dough = [], ic = [[], [], []], spr = [];
  for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) { const x = -.68 + k * .27, y = 1.66 + row * .23, z = .05; const d = new THREE.TorusGeometry(.075, .04, 10, 20); d.rotateX(Math.PI / 2); d.translate(x, y, z); dough.push(d);
    const i = new THREE.TorusGeometry(.075, .042, 8, 20, Math.PI * 2); i.rotateX(Math.PI / 2); i.scale(1, .55, 1); i.translate(x, y + .018, z); ic[(k + row) % 3].push(i); spr.push(...sprinkles(R, 6, .075, .04, y + .04, null).map(s => s.translate(x, 0, z))); }
  G.add(M_(merge(dough), N.dough)); ic.forEach((a, k) => G.add(M_(merge(a), icings[k]))); G.add(new THREE.Mesh(merge(spr), N.yellow));
  // giant donut on top
  const top = new THREE.Group(); top.position.set(0, 2.85, -.15); G.add(top); G.add(M_(cylAt(0, 2.25, -.15, .04, .04, .8, 8), N.chrome));
  const gd = new THREE.TorusGeometry(.5, .26, 20, 40); top.add(M_(gd, N.dough)); const gi = new THREE.TorusGeometry(.5, .27, 16, 40, Math.PI * 2); gi.scale(1, 1, .62); gi.translate(0, 0, .1); top.add(M_(gi, N.pinkIcing));
  top.add(new THREE.Mesh(merge(sprinkles(R, 70, .5, .25, 0, null).map(s => { s.rotateX(Math.PI / 2); return s.translate(0, 0, .26); })), N.cyan)); G.userData.top = top;
  // striped awning + sign
  const aw = new THREE.CylinderGeometry(.5, .5, 2.1, 24, 1, true, 0, Math.PI); aw.rotateZ(Math.PI / 2); aw.scale(1, .5, 1.1); aw.translate(0, 2.15, .4); G.add(new THREE.Mesh(aw, SM.ok ? X.M2.stripe : N.white));
  const [c, g] = cv(512, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 128); g.font = '92px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff3aa8'; g.fillText('DONUTS', 256, 102);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .35), std({ map: tex(c), emissive: 0xffffff, emissiveMap: tex(c), emissiveIntensity: .4 })); sg.position.set(0, .95, .47); G.add(sg);
  G.userData.tick = (t) => { top.rotation.y = t * 1.2; };
  return G; }
function M2_tire() { return X.M2.tire; }
// ---------------- SOLAR WINGS ----------------
function solarTex() { const [c, g] = cv(512, 384); g.fillStyle = '#0b1a3a'; g.fillRect(0, 0, 512, 384); for (let y = 0; y < 384; y += 32) for (let x = 0; x < 512; x += 32) { const gr = g.createLinearGradient(x, y, x + 32, y + 32); gr.addColorStop(0, '#1b3a7a'); gr.addColorStop(1, '#0d2250'); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 28, 28); }
  g.strokeStyle = 'rgba(200,220,255,.5)'; g.lineWidth = 1; for (let x = 0; x <= 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } for (let y = 0; y <= 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } return tex(c); }
export function addSolarWings(rocket) { initN(); const pm = phys({ map: solarTex(), roughness: .2, metalness: .4, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide }); const wings = [];
  for (const sx of [-1, 1]) { const root = new THREE.Group(); root.position.set(sx * (RR + .3), 49, 0); rocket.add(root);
    root.add(M_(merge([boxAt(sx * .5, 0, 0, 1.0, .8, .8), cylAt(sx * .9, 0, 0, .35, .35, .9, 16).rotateZ(Math.PI / 2)]), N.gun));
    const segs = []; let parent = root; const W = 4.2, H = 6.4;
    for (let i = 0; i < 4; i++) { const hinge = new THREE.Group(); hinge.position.set(i === 0 ? sx * 1.3 : sx * W, 0, 0); parent.add(hinge);
      const p = new THREE.Mesh(new THREE.BoxGeometry(W - .08, H, .06), [N.gun, N.gun, N.gun, N.gun, pm, pm]); p.position.set(sx * W / 2, 0, 0); p.castShadow = true; hinge.add(p);
      hinge.add(M_(merge([boxAt(sx * W / 2, H / 2, 0, W, .08, .1), boxAt(sx * W / 2, -H / 2, 0, W, .08, .1), cylAt(0, 0, 0, .06, .06, H, 8)]), N.chrome)); segs.push(hinge); parent = hinge; }
    wings.push({ root, segs, sx }); }
  const set = (k) => wings.forEach(({ segs, sx }) => segs.forEach((h, i) => { const kk = THREE.MathUtils.clamp(k * 4 - i * .75, 0, 1); const e = 1 - Math.pow(1 - kk, 3); const folded = (i === 0 ? 1 : (i % 2 ? -1 : 1)) * (i === 0 ? Math.PI / 2 : Math.PI);
    h.rotation.y = sx * folded * (1 - e) * (i === 0 ? -1 : 1); h.visible = k > 0 || i === 0; }));
  set(1); return { wings, set }; }
// ---------------- ASTEROID-DEFENSE TURRET ----------------
export function makeTurret() { initN(); const G = new THREE.Group();
  const zc = (rt, rb, h, z, seg = 20, open = false) => cylAt(0, 0, 0, rt, rb, h, seg, open).rotateX(Math.PI / 2).translate(0, 0, z); // cylinder along +z
  // fixed base ring with bolts
  const prof = [[0, 0], [1.45, 0], [1.45, .22], [1.2, .48], [0, .48]].map(([x, y]) => new THREE.Vector2(x, y)); G.add(M_(new THREE.LatheGeometry(prof, 40), N.gun));
  { const b = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.push(cylAt(1.32 * Math.sin(a), .3, 1.32 * Math.cos(a), .05, .05, .06, 8).rotateZ(0)); } G.add(M_(merge(b), N.chrome)); }
  // rotating head
  const yaw = new THREE.Group(); yaw.position.y = .48; G.add(yaw);
  yaw.add(M_(cylAt(0, .28, 0, 1.0, 1.08, .56, 40), N.white)); yaw.add(new THREE.Mesh(cylAt(0, .5, 0, 1.012, 1.012, .07, 40, true), N.orange));
  const head = rbox(1.6, 1.0, 1.4, .2); head.translate(0, 1.08, -.05); yaw.add(M_(head, N.white));
  const vis = rbox(1.0, .26, .08, .06); vis.translate(0, 1.2, .66); yaw.add(M_(vis, N.black));
  const eye = new THREE.Mesh(new THREE.CircleGeometry(.09, 20), glow(0xff3a3a, 2.2)); eye.position.set(0, 1.2, .705); yaw.add(eye);
  { const v = []; for (const x of [-.45, -.3, -.15, .15, .3, .45]) v.push(boxAt(x, .86, .64, .06, .22, .04)); yaw.add(M_(merge(v), N.gun)); }
  // radar mast + spinning dish (attached on top)
  yaw.add(M_(cylAt(-.5, 1.75, -.4, .05, .06, .35, 10), N.gun)); const dish = new THREE.Group(); dish.position.set(-.5, 1.93, -.4); yaw.add(dish);
  const dg = new THREE.SphereGeometry(.34, 22, 8, 0, TAU, 0, .9); dg.rotateX(Math.PI).translate(0, .38, 0); const dd = new THREE.Group(); dd.rotation.x = .55; dish.add(dd); dd.add(M_(dg, N.white)); dd.add(M_(cylAt(0, .24, 0, .015, .015, .36, 8), N.gun)); dd.add(new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8).translate(0, .42, 0), N.cyan));
  dish.add(M_(cylAt(0, 0, 0, .07, .07, .08, 12), N.gun));
  // side gun pods on trunnions (pitch)
  const pitch = new THREE.Group(); pitch.position.set(0, 1.1, 0); yaw.add(pitch); const barrels = [];
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(cylAt(0, 0, 0, .16, .16, .14, 16).rotateZ(Math.PI / 2).translate(s * .87, 0, 0), N.gun); pitch.add(tr);
    const pod = rbox(.36, .5, 1.0, .1); pod.translate(s * 1.12, 0, .05); pitch.add(M_(pod, N.white)); pitch.add(new THREE.Mesh(boxAt(s * 1.12, 0, .56, .3, .44, .04), N.black));
    const br = new THREE.Group(); br.position.set(s * 1.12, 0, 0); pitch.add(br);
    br.add(M_(zc(.11, .13, 1.9, 1.5), N.gun)); br.add(M_(zc(.16, .16, .22, 2.45), N.black));
    for (let k = 0; k < 4; k++) br.add(new THREE.Mesh(zc(.142, .142, .05, .9 + k * .3, 20, true), N.cyan));
    const mz = new THREE.Mesh(new THREE.CircleGeometry(.1, 16), N.cyan); mz.position.z = 2.565; br.add(mz); br.userData.tipZ = 2.57; barrels.push(br); }
  G.userData = { yaw, pitch, dish, barrels };
  return G; }
export function makeAsteroid(seed = 3, r = 2, detail = 3) { initN(); let g = new THREE.IcosahedronGeometry(r, detail); g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position; const R = rnd(seed); const bumps = Array.from({ length: 10 }, () => new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize());
  const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); let k = 1; bumps.forEach(b => { k -= .22 * Math.max(0, n.dot(b) - .75) * 4; }); k += .06 * Math.sin(n.x * 9 + n.y * 7) ; v.copy(n).multiplyScalar(r * k); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, N.rock); m.castShadow = true; return m; }
export function makeDebris(n = 26, seed = 5) { initN(); const R = rnd(seed); const out = []; for (let i = 0; i < n; i++) { const s = .15 + .45 * R(); const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), N.rock); m.userData.v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(6 + 12 * R()); m.userData.w = new THREE.Vector3(R(), R(), R()).multiplyScalar(6); out.push(m); } return out; }
