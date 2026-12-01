// BigBrain kit v36: Rocket EP5 — MED BAY balcony (2 hospital beds, IV stands, live vitals monitor, medicine cabinet, defibrillator, named doctor chairs),
// navigator holo-table for MISSION CONTROL, stabilizer fins + bolt-on booster reveal for the YouTube rocket, second launch pad.
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
import * as K4 from './models34.js';
const { boxAt, cylAt, merge, beam } = MD;
const { cv, tex, M_, rbox, balcony, initSM, SM } = X;
const TAU = Math.PI * 2, RR = Z.RR;
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (c, i = 1.5) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });
const K = {};
function initK() { if (K.ok) return; K.ok = 1; initSM();
  K.white = phys({ color: 0xf2f4f7, roughness: .3, clearcoat: 1, clearcoatRoughness: .15 }); K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .12 });
  K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 }); K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .3, clearcoat: .4 }); K.black = phys({ color: 0x15171c, roughness: .4, clearcoat: .5 });
  K.rubber = std({ color: 0x1a1b1e, roughness: .9 }); K.mattress = std({ color: 0xbfe4f0, roughness: .85 }); K.sheet = std({ color: 0xf6f8fa, roughness: .9 }); K.teal = std({ color: 0x18b4a4, roughness: .5 });
  K.glass = phys({ color: 0xd6f0ff, transparent: true, opacity: .2, roughness: .03, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  K.bag = phys({ color: 0xeaf6ff, transparent: true, opacity: .55, roughness: .1, clearcoat: 1, depthWrite: false });
  K.green = glow(0x30ff9a, 1.6); K.cyan = glow(0x2fe0ff, 1.8); K.red = glow(0xff3a3a, 1.8); K.amber = glow(0xffb23a, 1.6); K.yellow = std({ color: 0xffc21a, roughness: .5 }); }
const scr = (t, w, h, ei = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: ei, roughness: .25 }));
// ---------------- hospital bed ----------------
function bed() { const G = new THREE.Group();
  G.add(M_(merge([rbox(1.0, .12, 2.1, .04).translate(0, .62, 0)]), K.white)); // frame
  G.add(M_(merge([cylAt(-.42, .32, -.95, .035, .035, .6, 10), cylAt(.42, .32, -.95, .035, .035, .6, 10), cylAt(-.42, .32, .95, .035, .035, .6, 10), cylAt(.42, .32, .95, .035, .035, .6, 10), boxAt(0, .16, 0, .9, .05, 1.9)]), K.chrome));
  const wh = []; for (const x of [-.42, .42]) for (const z of [-.95, .95]) wh.push(cylAt(0, 0, 0, .06, .06, .05, 14).rotateZ(Math.PI / 2).translate(x, .06, z)); G.add(M_(merge(wh), K.rubber));
  G.add(M_(rbox(.92, .16, 2.0, .07).translate(0, .76, .0), K.mattress)); G.add(M_(rbox(.94, .05, 1.3, .03).translate(0, .855, .32), K.sheet));
  const pil = rbox(.62, .12, .34, .06); pil.rotateX(-.25); pil.translate(0, .92, -.78); G.add(M_(pil, K.sheet));
  G.add(M_(merge([rbox(1.0, .62, .07, .04).translate(0, 1.0, -1.06), rbox(1.0, .4, .07, .04).translate(0, .88, 1.06)]), K.white)); G.add(new THREE.Mesh(boxAt(0, 1.18, -1.1, .5, .05, .01), K.teal));
  for (const s of [-1, 1]) G.add(M_(merge([cylAt(0, 0, 0, .02, .02, .9, 8).rotateX(Math.PI / 2).translate(s * .5, 1.0, -.1), cylAt(0, 0, 0, .02, .02, .9, 8).rotateX(Math.PI / 2).translate(s * .5, .86, -.1), cylAt(s * .5, .9, -.55, .02, .02, .2, 8), cylAt(s * .5, .9, .35, .02, .02, .2, 8)]), K.chrome));
  return G; }
function ivStand() { const G = new THREE.Group(); const legs = []; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; legs.push(beam([0, .08, 0], [Math.sin(a) * .26, .03, Math.cos(a) * .26], .02)); }
  G.add(M_(merge(legs.concat([cylAt(0, .95, 0, .016, .016, 1.8, 8), boxAt(0, 1.84, 0, .32, .015, .015)])), K.chrome));
  const bg = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .14, 4, 12).scale(1, 1, .45), K.bag); bg.position.set(.12, 1.68, 0); G.add(bg); G.add(new THREE.Mesh(cylAt(.12, 1.63, 0, .05, .05, .1, 8), std({ color: 0xffd0d0, transparent: true, opacity: .5 })));
  G.add(M_(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.12, 1.56, 0), new THREE.Vector3(.18, 1.2, .1), new THREE.Vector3(.3, .95, .25)]), 16, .006, 6), K.bag)); return G; }
function ecgTex() { const [c, g] = cv(512, 320); const draw = (t) => { g.fillStyle = '#04110d'; g.fillRect(0, 0, 512, 320); g.strokeStyle = 'rgba(60,255,160,.15)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); } for (let y = 0; y < 320; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    const beat = (x) => { const p = ((x / 120) % 1); return p > .42 && p < .46 ? -70 : p > .46 && p < .5 ? 50 : p > .38 && p < .42 ? 10 : p > .6 && p < .7 ? -12 * Math.sin((p - .6) * 31) : 0; };
    g.strokeStyle = '#3dff9a'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < 360; x += 2) g.lineTo(x, 110 + beat(x + t * 160)); g.stroke();
    g.strokeStyle = '#2fe0ff'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < 360; x += 2) g.lineTo(x, 230 + 18 * Math.sin((x + t * 120) * .05)); g.stroke();
    g.font = '64px Anton, Impact, sans-serif'; g.fillStyle = '#3dff9a'; g.textAlign = 'left'; g.fillText(String(72 + Math.round(3 * Math.sin(t))), 380, 130); g.font = '26px Anton, Impact, sans-serif'; g.fillText('BPM', 384, 160);
    g.fillStyle = '#2fe0ff'; g.font = '50px Anton, Impact, sans-serif'; g.fillText('98%', 380, 250); g.font = '24px Anton, Impact, sans-serif'; g.fillText('SpO2', 384, 278); };
  draw(0); const t = tex(c); t.userData = { draw: (tt) => { draw(tt); t.needsUpdate = true; } }; return t; }
function medCabinet() { const G = new THREE.Group(); G.add(M_(rbox(1.2, 1.3, .32, .03).translate(0, 0, .16), K.white));
  for (const y of [-.32, .05, .42]) G.add(M_(boxAt(0, y, .17, 1.08, .025, .26), K.steel));
  const cols = [0xff6a6a, 0x6ab8ff, 0xffd86a, 0x7affb0, 0xffffff]; const R = (k) => (Math.sin(k * 12.9898) * 43758.5453) % 1;
  for (const [y, n] of [[-.32, 7], [.05, 6], [.42, 8]]) for (let i = 0; i < n; i++) { const h = .1 + .08 * Math.abs(R(i + y * 10)); const m = std({ color: cols[((i + Math.round(y * 10)) % 5 + 5) % 5], roughness: .4 }); G.add(new THREE.Mesh(cylAt(-.48 + i * (0.96 / (n - 1)), y + .015 + h / 2, .16, .035, .035, h, 10), m)); }
  const gd = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.22), K.glass); gd.position.z = .335; G.add(gd); G.add(M_(merge([boxAt(-.56, 0, .33, .03, 1.24, .03), boxAt(.56, 0, .33, .03, 1.24, .03), boxAt(0, 0, .33, .03, 1.24, .03)]), K.chrome));
  const cr = new THREE.Group(); cr.position.set(0, .86, .03); G.add(cr); cr.add(new THREE.Mesh(merge([boxAt(0, 0, 0, .34, .1, .03), boxAt(0, 0, 0, .1, .34, .03)]), K.green)); return G; }
function defib() { const G = new THREE.Group(); G.add(M_(rbox(.42, .5, .16, .04).translate(0, 0, .08), K.yellow)); G.add(new THREE.Mesh(boxAt(0, .08, .165, .26, .16, .005), std({ color: 0x1a1d22 })));
  G.add(new THREE.Mesh(merge([boxAt(0, -.12, .165, .1, .03, .005), boxAt(0, -.12, .165, .03, .1, .005)]), K.green)); return G; }
export function addMedBay(rocket, docs, opts = {}) { initK(); const g = new THREE.Group(); g.rotation.y = opts.theta ?? Math.PI; const b = balcony('MED BAY', ['#18b4a4', '#0a5a52']); b.position.set(0, opts.y ?? 58, RR + .2); g.add(b);
  b.add(M_(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 5.85, 0, Math.PI, false); return s; })(), { depth: .02, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2).translate(0, .47, -.25), std({ color: 0xdff3f0, roughness: .35, metalness: .05 })));
  const F = new THREE.Group(); F.position.y = .47; b.add(F);
  for (const [x, rot] of [[-2.1, .12], [2.1, -.12]]) { const bd = bed(); bd.position.set(x, 0, 1.55); bd.rotation.y = rot; F.add(bd); const iv = ivStand(); iv.position.set(x + (x < 0 ? -.85 : .85), 0, .9); iv.rotation.y = x < 0 ? Math.PI : 0; F.add(iv); }
  const et = ecgTex(); for (const x of [-2.1, 2.1]) { const mon = new THREE.Group(); mon.position.set(x, 2.05, .12); F.add(mon); mon.add(M_(rbox(.98, .66, .08, .03).translate(0, 0, -.03), K.black)); const s = scr(et, .9, .56, 1.1); s.position.z = .015; mon.add(s); mon.add(M_(boxAt(0, -.45, -.04, .06, .28, .06), K.gun)); }
  const mc = medCabinet(); mc.position.set(0, 2.0, .0); F.add(mc); const df = defib(); df.position.set(0, .95, .0); F.add(df);
  const names = docs || []; const chairs = names.map((n, i) => { const ch = K4.crewChair(K4.rolePlate('DOCTOR', n, '#3fe0c0'), K.green); ch.position.set(i === 0 ? -.9 : .9, 0, 3.3); ch.rotation.y = i === 0 ? .5 : -.5; F.add(ch); return ch; });
  rocket.add(g); return { root: g, deck: b, chairs, tick: (t) => et.userData.draw(t) }; }
// ---------------- navigator holo-table (on the MISSION CONTROL deck) ----------------
function starMapTex() { const [c, g] = cv(512, 512); const draw = (t) => { g.clearRect(0, 0, 512, 512); const cx = 256, cy = 256;
    g.strokeStyle = 'rgba(47,224,255,.45)'; g.lineWidth = 2; for (const r of [80, 150, 220]) { g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * .1; g.beginPath(); g.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70); g.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240); g.stroke(); }
    let s = 9; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 120; i++) { const a = R() * 6.283, r = 30 + R() * 220; g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2); }
    g.strokeStyle = '#ffb23a'; g.lineWidth = 4; g.setLineDash([10, 10]); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(cx - 150, cy + 60); g.quadraticCurveTo(cx, cy - 210, cx + 170, cy - 40); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#2f8cff'; g.beginPath(); g.arc(cx - 150, cy + 60, 22, 0, 6.3); g.fill(); g.fillStyle = '#ddd'; g.beginPath(); g.arc(cx + 170, cy - 40, 15, 0, 6.3); g.fill(); }; draw(0); const tt = tex(c); tt.userData = { draw: (x) => { draw(x); tt.needsUpdate = true; } }; return tt; }
export function addNavigator(deck, name) { initK(); const G = new THREE.Group(); G.position.set(0, .47, 3.15); deck.add(G);
  G.add(M_(merge([cylAt(0, .42, 0, .55, .7, .84, 40), cylAt(0, .87, 0, .82, .82, .08, 48)]), K.gun)); G.add(new THREE.Mesh(cylAt(0, .915, 0, .7, .7, .015, 48), K.cyan));
  const mt = starMapTex(); const disc = new THREE.Mesh(new THREE.CircleGeometry(.68, 48), std({ map: mt, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: 1.2, transparent: true, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = .93; G.add(disc);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.55, .25, .7, 32, 1, true), std({ color: 0x2fe0ff, emissive: 0x2fe0ff, emissiveIntensity: .6, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); cone.position.y = 1.3; G.add(cone);
  const holo = new THREE.Group(); holo.position.y = 1.45; G.add(holo); const e = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), std({ color: 0x3a8cff, emissive: 0x2a6cff, emissiveIntensity: .9, transparent: true, opacity: .85 })); e.position.x = -.3; holo.add(e);
  const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 14), std({ color: 0xdddddd, emissive: 0xaaaaaa, emissiveIntensity: .5, transparent: true, opacity: .85 })); m.position.set(.32, .06, 0); holo.add(m);
  const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.3, 0, 0), new THREE.Vector3(0, .35, .05), new THREE.Vector3(.32, .06, 0)), 24, .008, 6), K.amber); holo.add(arc);
  const ch = K4.crewChair(K4.rolePlate('NAVIGATOR', name, '#ffb23a'), K.amber); ch.position.set(0, 0, 1.2); G.add(ch);
  return { root: G, chair: ch, tick: (t) => { mt.userData.draw(t); holo.rotation.y = t * .5; } }; }
// ---------------- YouTube rocket: stabilizer fins + bolt-on boosters ----------------
export function addFins(rocket, accent = 0xff0033, angs = [0.52, -0.52, 2.62, -2.62]) { initK(); const out = []; const ac = std({ color: accent, roughness: .45 });
  for (const a of angs) { const g = new THREE.Group(); g.rotation.y = a; rocket.add(g); const f = new THREE.Group(); f.position.set(0, 0, RR + .1); g.add(f);
    const s = new THREE.Shape(); s.moveTo(0, 1.0); s.lineTo(0, 15); s.lineTo(6.2, 6.4); s.lineTo(6.2, 1.6); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 3 }); geo.translate(0, 0, -.2); geo.rotateY(-Math.PI / 2);
    f.add(M_(geo, K.white)); const tip = new THREE.Shape(); tip.moveTo(5.0, 1.75); tip.lineTo(6.2, 1.6); tip.lineTo(6.2, 6.4); tip.lineTo(5.0, 8.1); tip.closePath(); const tg = new THREE.ExtrudeGeometry(tip, { depth: .66, bevelEnabled: false }); tg.translate(0, 0, -.33); tg.rotateY(-Math.PI / 2); f.add(M_(tg, ac));
    f.add(M_(merge([boxAt(0, 8, .15, .9, 14.4, .5)]), K.gun)); const bolts = []; for (let y = 2; y < 15; y += 1.6) for (const s2 of [-1, 1]) bolts.push(cylAt(0, 0, 0, .07, .07, .06, 8).rotateZ(Math.PI / 2).translate(s2 * .47, y, .2)); f.add(M_(merge(bolts), K.chrome));
    out.push(f); }
  return { fins: out, set: (k) => out.forEach((f, i) => { const kk = Math.max(0, Math.min(1, k * 1.25 - i * .08)); f.scale.set(1, 1, Math.max(1e-3, kk)); f.visible = kk > 0; }) }; }
export function boostersReveal(BOOST) { const base = BOOST.map(g => g.userData.b.position.clone()); const st = BOOST.map(g => g.children.filter(c => c !== g.userData.b));
  return (k) => BOOST.forEach((g, i) => { const kk = Math.max(0, Math.min(1, k * 1.3 - i * .1)); const e = kk === 1 ? 1 : 1 - Math.pow(1 - kk, 3); const b = g.userData.b; b.position.set(base[i].x, base[i].y + (1 - e) * 26, base[i].z + (1 - e) * 16); b.visible = kk > 0; st[i].forEach(s => s.visible = kk > .85); }); }
// ---------------- a second launch pad (simple, for the twin) ----------------
export function addTwinPad(S, X0, Z0, concreteMap, towerMat) { initK(); const G = new THREE.Group(); G.position.set(X0, 0, Z0); S.add(G); const PH = 42;
  const ct = concreteMap.clone(); ct.needsUpdate = true; ct.repeat.set(8, 8); const pad = new THREE.Mesh(new THREE.BoxGeometry(PH * 2, .8, PH * 2), std({ map: ct, color: 0x9a948a, roughness: .9 })); pad.position.y = .15; pad.receiveShadow = true; G.add(pad);
  const [sc, g2] = cv(256, 32); g2.fillStyle = '#ffc21a'; g2.fillRect(0, 0, 256, 32); g2.fillStyle = '#16181d'; for (let x = -32; x < 288; x += 32) { g2.beginPath(); g2.moveTo(x, 32); g2.lineTo(x + 16, 32); g2.lineTo(x + 32, 0); g2.lineTo(x + 16, 0); g2.fill(); }
  const st = tex(sc); st.wrapS = THREE.RepeatWrapping; st.repeat.set(34, 1); const sm = std({ map: st, roughness: .7 });
  for (const [x, z, rot] of [[0, -PH, 0], [0, PH, 0], [-PH, 0, 1], [PH, 0, 1]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(PH * 2 + .6, .9, .6), sm); e.position.set(x, .2, z); e.rotation.y = rot * Math.PI / 2; G.add(e); }
  { const r = new THREE.Mesh(new THREE.RingGeometry(23, 23.8, 96), std({ color: 0xffc21a, roughness: .6, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); r.rotation.x = -Math.PI / 2; r.position.y = .56; G.add(r); }
  const T = MD.makeTower({ H: 104 }); T.position.set(26, 0, -8); T.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); G.add(T);
  const arm = new THREE.Mesh(merge([boxAt(13, 96, -8, 22, 2.6, 3), boxAt(13, 97.6, -8, 22, .3, 3.2)]), towerMat); arm.castShadow = true; G.add(arm);
  const pole = [], pnl = []; for (const [sx, sz] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { const x = sx * (PH - 5), z = sz * (PH - 5); pole.push(cylAt(x, 11, z, .32, .5, 22, 12)); const a = Math.atan2(-x, -z); pnl.push(boxAt(x + Math.sin(a) * .5, 22.8, z + Math.cos(a) * .5, 4.2, 2.2, .7, a)); }
  const pm = new THREE.Mesh(merge(pole), towerMat); pm.castShadow = true; G.add(pm); G.add(new THREE.Mesh(merge(pnl), std({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: .8 })));
  return G; }

// ---------- Earth ground: grass terrain, dirt around pads, distant hills, instanced trees ----------
export function addGround(S, pads = [[0, 0], [100, -10]], o = {}) {
  const N = o.tex || 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  let s0 = 91; const R = () => { s0 = (s0 * 1664525 + 1013904223) >>> 0; return s0 / 4294967296; };
  g.fillStyle = '#d8dcc8'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 600; i++) { const x = R() * N, y = R() * N, r = 20 + R() * 70, v = 200 + R() * 55 | 0; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v + 4},${v - 20},.35)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.lineCap = 'round';
  for (let i = 0; i < (o.blades || 26000); i++) { const x = R() * N, y = R() * N, l = 4 + R() * 9, a = -1.57 + (R() - .5) * .9, v = 150 + R() * 105 | 0, yel = R() < .2;
    g.strokeStyle = yel ? `rgb(${v + 20},${v + 10},${v - 50})` : `rgb(${v - 25},${v},${v - 45})`; g.lineWidth = .8 + R() * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 1500; i++) { const v = 90 + R() * 60 | 0; g.fillStyle = `rgba(${v + 30},${v + 10},${v - 10},.7)`; g.beginPath(); g.arc(R() * N, R() * N, .6 + R() * 1.6, 0, 6.3); g.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(9000 / 9, 9000 / 9); tx.anisotropy = 8; tx.colorSpace = THREE.SRGBColorSpace;
  const SEG = o.seg || 240, geo = new THREE.PlaneGeometry(9000, 9000, SEG, SEG); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3); const cx = 50, cz = -5;
  const nz = (x, z) => Math.sin(x * .0021 + 1.3) * Math.cos(z * .0017 - .4) + .5 * Math.sin(x * .0053 - z * .0041 + 2) + .25 * Math.sin(x * .013 + z * .011);
  const C = (h) => new THREE.Color(h); const G1 = C(0x4f7a2e), G2 = C(0x7d8a3c), G3 = C(0x3d6a2a), DIRT = C(0x8a7458), tmp = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x - cx, z - cz);
    const k = Math.min(1, Math.max(0, (r - 520) / 1600)); const h = k * k * (3 - 2 * k) * (60 + 110 * (nz(x, z) * .5 + .5)) + (r > 300 ? 2.5 * nz(x * 3, z * 3) * Math.min(1, (r - 300) / 200) : 0); P.setY(i, h);
    const n = nz(x * 2.3, z * 2.3) * .5 + .5, m = nz(x * 6 + 300, z * 6) * .5 + .5;
    tmp.copy(G1).lerp(G2, n * .8).lerp(G3, m * .45);
    let dmin = 1e9; for (const [px, pz] of pads) dmin = Math.min(dmin, Math.hypot(x - px, z - pz)); const d = Math.max(0, Math.min(1, (dmin - 55) / 70)); tmp.lerp(DIRT, (1 - d) * .85);
    tmp.lerp(C(0x8f9a7a), k * .35); col.set([tmp.r, tmp.g, tmp.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, vertexColors: true, roughness: .96, metalness: 0 })); ground.receiveShadow = true; S.add(ground);
  // instanced trees
  const NT = o.trees ?? 420, trunkG = new THREE.CylinderGeometry(.35, .55, 4, 7); trunkG.translate(0, 2, 0);
  const crownG = MD.merge([[0, 6, 0, 2.6], [1.4, 5, .6, 1.9], [-1.3, 5.2, -.4, 2], [.2, 7.4, -.3, 1.8], [-.4, 4.6, 1.3, 1.7]].map(([x, y, z, r]) => { const q = new THREE.IcosahedronGeometry(r, 0); q.translate(x, y, z); return q; }));
  const TR = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5b3f28, roughness: .9 }), NT), CR = new THREE.InstancedMesh(crownG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, flatShading: true }), NT);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(); let n = 0, guard = 0;
  while (n < NT && guard++ < 20000) { const ang = R() * 6.283, rr = 230 + Math.pow(R(), .7) * 1500; const x = cx + Math.cos(ang) * rr, z = cz + Math.sin(ang) * rr;
    if (z > 40 && Math.abs(x - cx) < 420 && rr < 700) continue; // keep the camera side open
    const cl = nz(x * 4, z * 4); if (cl < -.2 && R() < .7) continue; if (pads.some(([px, pz]) => Math.hypot(x - px, z - pz) < 140)) continue;
    const kk = Math.min(1, Math.max(0, (Math.hypot(x - cx, z - cz) - 520) / 1600)); const y = kk * kk * (3 - 2 * kk) * (60 + 110 * (nz(x, z) * .5 + .5));
    const s = 2.2 + R() * 2.4; Q.setFromAxisAngle(V.set(0, 1, 0), R() * 6.28); M4.compose(V.set(x, y - .3, z), Q, SC.set(s, s * (.85 + R() * .4), s)); TR.setMatrixAt(n, M4); CR.setMatrixAt(n, M4);
    CR.setColorAt(n, new THREE.Color().setHSL(.24 + R() * .08, .45 + R() * .2, .22 + R() * .12)); n++; }
  TR.count = CR.count = n; TR.castShadow = CR.castShadow = true; S.add(TR); S.add(CR);
  return { ground, trees: [TR, CR] };
}
