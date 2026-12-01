// BigBrain kit v37: Rocket EP6 — glass ogive NOSE CONE, docking ESCAPE PODS, MEGA booster upgrade, SECURITY guard post, captain plate.
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
import * as K4 from './models34.js';
const { boxAt, cylAt, merge, beam } = MD;
const { cv, tex, M_, rbox } = X;
const TAU = Math.PI * 2, RR = Z.RR;
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (c, i = 1.5) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });
const K = {};
function initK() { if (K.ok) return; K.ok = 1;
  K.white = phys({ color: 0xf2f4f7, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 }); K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .12 });
  K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 }); K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .3, clearcoat: .4 }); K.dark = std({ color: 0x1a1d22, roughness: .6 });
  K.glass = phys({ color: 0xcfeaff, transparent: true, opacity: .16, roughness: .02, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 });
  K.win = phys({ color: 0x0c1826, roughness: .05, clearcoat: 1, metalness: .2, emissive: 0x2fb8ff, emissiveIntensity: .25 });
  K.red = std({ color: 0xe0102a, roughness: .4 }); K.redG = glow(0xff2a3a, 1.8); K.cyan = glow(0x2fe0ff, 1.8); K.amber = glow(0xffb23a, 1.8); K.blueG = glow(0x2a6bff, 2.2);
  K.orange = glow(0xff7a1a, 2.0); K.yellow = std({ color: 0xffc21a, roughness: .5 }); K.black = std({ color: 0x111317, roughness: .5 }); K.rubber = std({ color: 0x1a1b1e, roughness: .9 }); }
const ease = (k) => { k = Math.min(1, Math.max(0, k)); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const cl = (x) => Math.min(1, Math.max(0, x));
// ---------------- glass ogive nose cone ----------------
export function addNoseCone(rocket, accent = 0xff0033) { initK(); const G = new THREE.Group(); rocket.add(G); const In = new THREE.Group(); G.add(In); G.position.y = Z.Y_TOP;
  const H = 26, R0 = RR + .12, prof = (y) => R0 * Math.pow(Math.max(0, 1 - Math.pow(y / H, 1.7)), .62);
  const pts = []; for (let i = 0; i <= 48; i++) { const y = H * i / 48; pts.push(new THREE.Vector2(Math.max(.05, prof(y)), y)); }
  const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), K.glass); glass.renderOrder = 5; In.add(glass);
  const ribs = []; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; const cv3 = []; for (let i = 0; i <= 40; i++) { const y = H * .97 * i / 40, r = prof(y) + .06; cv3.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)); }
    ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cv3), 48, .13, 6)); }
  for (const y of [5, 11, 16.5, 21]) { const r = prof(y) + .07; const t = new THREE.TorusGeometry(r, .1, 6, 96); t.rotateX(Math.PI / 2); t.translate(0, y, 0); ribs.push(t); }
  In.add(M_(merge(ribs), K.white));
  const base = new THREE.TorusGeometry(R0 + .05, .45, 12, 128); base.rotateX(Math.PI / 2); base.translate(0, .3, 0); In.add(M_(base, K.gun));
  const band = new THREE.CylinderGeometry(R0 + .5, R0 + .5, 1.1, 128, 1, true); band.translate(0, 1.0, 0); In.add(M_(band, std({ color: accent, roughness: .4, side: THREE.DoubleSide })));
  const bolts = []; for (let k = 0; k < 48; k++) { const a = k * TAU / 48; bolts.push(new THREE.SphereGeometry(.12, 8, 6).translate(Math.sin(a) * (R0 + .52), 1.0, Math.cos(a) * (R0 + .52))); } In.add(M_(merge(bolts), K.chrome));
  const tipG = new THREE.LatheGeometry([[0, 0], [.75, 0], [.6, 1.4], [.3, 3.2], [.06, 5.2], [0, 5.4]].map(([x, y]) => new THREE.Vector2(x, y)), 32); tipG.translate(0, H - 1.0, 0); In.add(M_(tipG, K.chrome));
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), K.redG); bl.position.y = H + 4.6; In.add(bl);
  In.traverse(o => { if (o.isMesh && o !== glass) o.castShadow = true; });
  return { root: G, set: (k) => { const e = ease(k); G.visible = k > 0; In.position.y = (1 - e) * 46; In.rotation.y = (1 - e) * 1.2; }, blink: (t) => { bl.visible = Math.sin(t * 6) > 0; } }; }
// ---------------- escape pod ----------------
function makePod(accent) { const G = new THREE.Group();
  const prof = [[0, 0], [1.55, 0], [1.75, .25], [1.7, .55], [1.45, 1.0], [1.1, 2.4], [.85, 3.2], [.55, 3.6], [0, 3.7]].map(([x, y]) => new THREE.Vector2(x, y));
  G.add(M_(new THREE.LatheGeometry(prof, 48), K.white));
  const hs = new THREE.CylinderGeometry(1.78, 1.6, .28, 48); hs.translate(0, .1, 0); G.add(M_(hs, K.gun));
  const st = new THREE.CylinderGeometry(1.36, 1.43, .42, 48, 1, true); st.translate(0, 1.35, 0); G.add(M_(st, std({ color: accent, roughness: .4, side: THREE.DoubleSide })));
  const w = new THREE.SphereGeometry(.42, 24, 16, 0, TAU, 0, Math.PI / 2); w.rotateX(Math.PI / 2); w.scale(1, 1, .45); w.translate(0, 2.2, 1.04); G.add(M_(w, K.win));
  const wr = new THREE.TorusGeometry(.44, .07, 8, 32); wr.translate(0, 2.2, 1.02); wr.rotateX(-.25); G.add(M_(wr, K.chrome));
  const hatch = []; hatch.push(boxAt(0, 1.0, 1.42, .9, .06, .06), boxAt(-.45, .62, 1.47, .06, .8, .06), boxAt(.45, .62, 1.47, .06, .8, .06)); G.add(M_(merge(hatch), K.gun));
  const yl = new THREE.Mesh(boxAt(0, .62, 1.52, .5, .12, .03), K.yellow); G.add(yl);
  const th = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .785; th.push(new THREE.CylinderGeometry(.12, .2, .35, 12).translate(Math.sin(a) * .9, -.14, Math.cos(a) * .9)); } G.add(M_(merge(th), K.gun));
  const rcs = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; rcs.push(boxAt(Math.sin(a) * 1.2, 2.6, Math.cos(a) * 1.2, .22, .22, .22)); } G.add(M_(merge(rcs), K.gun));
  const lt = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), K.redG); lt.position.set(0, 3.72, 0); G.add(lt); G.userData.light = lt;
  const ant = M_(cylAt(.3, 3.9, 0, .025, .025, .8, 6), K.chrome); G.add(ant);
  return G; }
export function addEscapePods(rocket, accent = 0xff0033, angs = [1.25, -1.25, 2.5, -2.5], y = 64) { initK(); const out = [];
  for (const a of angs) { const g = new THREE.Group(); g.rotation.y = a; rocket.add(g);
    const dock = []; dock.push(beam([0, y + 1.4, RR + .05], [0, y + 1.4, RR + 1.0], .32), beam([0, y + 2.6, RR + .05], [0, y + 2.6, RR + 1.0], .22));
    const ring = new THREE.TorusGeometry(.9, .14, 8, 32); ring.translate(0, y + 1.9, RR + .08); dock.push(ring); const dm = M_(merge(dock), K.gun); g.add(dm);
    const lamp = new THREE.Mesh(boxAt(0, y + 3.4, RR + .15, .6, .12, .12), K.amber); g.add(lamp);
    const pod = makePod(accent); pod.position.set(0, y, RR + 2.75); pod.rotation.y = 0; g.add(pod); pod.traverse(o => { if (o.isMesh) o.castShadow = true; });
    out.push({ g, pod, dm, lamp }); }
  return { pods: out, set: (k, t = 0) => out.forEach((o, i) => { const kk = cl(k * 1.35 - i * .12); const e = ease(kk); o.pod.visible = kk > 0; o.dm.visible = o.lamp.visible = kk > .02;
      o.pod.position.set(0, y + (1 - e) * 18, RR + 2.75 + (1 - e) * 22); o.pod.rotation.set((1 - e) * .8, (1 - e) * 2.5, 0); o.pod.userData.light.visible = Math.sin(t * 5 + i) > 0; }) }; }
// ---------------- MEGA booster upgrade (scale up + glowing bands + MEGA plates) ----------------
function megaTex() { const [c, g] = cv(512, 1024); g.fillStyle = '#121418'; g.fillRect(0, 0, 512, 1024); const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#feda75'); gr.addColorStop(.3, '#fa7e1e'); gr.addColorStop(.6, '#d62976'); gr.addColorStop(1, '#962fbf'); g.fillStyle = gr; g.fillRect(20, 20, 472, 984);
  g.fillStyle = '#121418'; g.fillRect(40, 40, 432, 944); g.save(); g.translate(256, 512); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.font = '300px Anton, Impact, sans-serif';
  const gr2 = g.createLinearGradient(-420, 0, 420, 0); gr2.addColorStop(0, '#feda75'); gr2.addColorStop(.5, '#fa7e1e'); gr2.addColorStop(1, '#d62976'); g.fillStyle = gr2; g.fillText('MEGA', 0, 105); g.restore(); return tex(c); }
export function megaBoosters(BOOST) { initK(); const mt = megaTex(); const pm = std({ map: mt, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: .55, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 });
  const base = BOOST.map(g => g.userData.b.position.clone()); const adds = BOOST.map(g => { const b = g.userData.b, A = new THREE.Group(); b.add(A);
    const bands = []; for (const y of [3, 12, 24, 33]) { const t = new THREE.TorusGeometry(2.78, .16, 8, 64); t.rotateX(Math.PI / 2); t.translate(0, y, 0); bands.push(t); } A.add(M_(merge(bands), K.orange));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.4), pm); pl.position.set(0, 19, 2.74); A.add(pl);
    const fin = []; for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 9); sh.lineTo(2.6, 2.4); sh.lineTo(2.6, 0); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: false }); geo.translate(0, 0, -.12); geo.rotateY(-Math.PI / 2 + s * 1.2); geo.translate(Math.sin(s * 1.2) * 2.6, .6, Math.cos(s * 1.2) * 2.6); fin.push(geo); }
    A.add(M_(merge(fin), K.gun)); A.visible = false; return A; });
  return (k, t = 0) => BOOST.forEach((g, i) => { const kk = cl(k * 1.3 - i * .1), e = ease(kk), s = 1 + .38 * e, sy = 1 + .22 * e; const b = g.userData.b;
    b.scale.set(s, sy, s); b.position.set(base[i].x, base[i].y, base[i].z + 2.7 * .38 * e); adds[i].visible = kk > .05; K.orange.emissiveIntensity = 2.0 + 1.2 * Math.max(0, Math.sin(t * 8)); }); }
// ---------------- security guard post ----------------
export function makeSecurityPost(name) { initK(); const G = new THREE.Group();
  const conc = std({ color: 0x8d8a84, roughness: .9 }); G.add(M_(boxAt(0, .15, 0, 7.6, .3, 5.2), conc));
  // booth walls (glass upper)
  const wall = []; wall.push(boxAt(0, .95, -1.9, 4.2, 1.3, .18), boxAt(-2.0, .95, 0, .18, 1.3, 3.8), boxAt(2.0, .95, 0, .18, 1.3, 3.8), boxAt(-1.2, .95, 1.9, 1.8, 1.3, .18), boxAt(1.55, .95, 1.9, 1.1, 1.3, .18));
  G.add(M_(merge(wall), K.white)); const fr = []; for (const [x, z] of [[-2, -1.9], [2, -1.9], [-2, 1.9], [2, 1.9]]) fr.push(boxAt(x, 2.3, z, .2, 2.8, .2)); fr.push(boxAt(0, 1.62, 1.9, 4.2, .08, .22), boxAt(0, 1.62, -1.9, 4.2, .08, .22));
  G.add(M_(merge(fr), K.gun)); for (const [x, z, w, d] of [[0, -1.9, 3.8, .04], [-2, 0, .04, 3.6], [2, 0, .04, 3.6], [0, 1.9, 3.8, .04]]) { const gl = new THREE.Mesh(boxAt(x, 2.45, z, w, 1.6, d), K.glass); G.add(gl); }
  G.add(M_(merge([boxAt(0, 3.75, 0, 4.9, .22, 4.6), boxAt(0, 3.95, 0, 4.4, .2, 4.1)]), K.gun));
  // sign
  const [c, g] = cv(1024, 192); g.fillStyle = '#0d1117'; g.fillRect(0, 0, 1024, 192); g.strokeStyle = '#ffc21a'; g.lineWidth = 10; g.strokeRect(6, 6, 1012, 180); g.textAlign = 'center'; g.font = '130px Anton, Impact, sans-serif'; g.fillStyle = '#ffc21a'; g.fillText('SECURITY', 512, 150);
  const st = tex(c); const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .8), std({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: .7 })); sign.position.set(0, 4.5, 2.0); G.add(sign);
  G.add(M_(boxAt(0, 4.5, 1.95, 4.4, .95, .08), K.gun));
  // light bar
  const lb = new THREE.Group(); lb.position.set(0, 4.15, 0); G.add(lb); lb.add(M_(boxAt(0, 0, 0, 1.8, .14, .4), K.black)); const LR = new THREE.Mesh(boxAt(-.45, .12, 0, .8, .16, .32), K.redG), LB = new THREE.Mesh(boxAt(.45, .12, 0, .8, .16, .32), K.blueG); lb.add(LR, LB);
  // desk + monitors inside
  G.add(M_(boxAt(0, .95, -1.3, 3.2, .1, .9), K.gun)); const mons = []; for (const x of [-.9, 0, .9]) mons.push(boxAt(x, 1.45, -1.55, .8, .5, .05)); G.add(M_(merge(mons), K.black));
  const [c2, g2] = cv(512, 256); const camT = tex(c2); const drawCam = (t) => { g2.fillStyle = '#071a12'; g2.fillRect(0, 0, 512, 256); for (let i = 0; i < 4; i++) { const x = (i % 2) * 256, y = Math.floor(i / 2) * 128; g2.fillStyle = '#0f2a1f'; g2.fillRect(x + 6, y + 6, 244, 116); g2.strokeStyle = '#3dff9a'; g2.strokeRect(x + 6, y + 6, 244, 116);
    g2.fillStyle = '#3dff9a'; g2.font = '20px Anton, Impact, sans-serif'; g2.fillText('CAM ' + (i + 1), x + 14, y + 28); g2.fillRect(x + 20 + ((t * 40 + i * 50) % 200), y + 60, 14, 30); } camT.needsUpdate = true; };
  drawCam(0); for (const x of [-.9, 0, .9]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.74, .44), std({ map: camT, emissive: 0xffffff, emissiveMap: camT, emissiveIntensity: .9 })); s.position.set(x, 1.45, -1.52); G.add(s); }
  // guard chair with name plate (faces the desk, back to the camera side)
  const ch = K4.crewChair(K4.rolePlate('SECURITY', name, '#ffc21a'), 0xffc21a); ch.position.set(0, .3, -.35); ch.rotation.y = 0; G.add(ch);
  // big plate on the front of the booth too
  const pt = K4.rolePlate('SECURITY', name, '#ffc21a'); const bp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .72), std({ map: pt, emissive: 0xffffff, emissiveMap: pt, emissiveIntensity: .6 })); bp.position.set(-1.2, 1.0, 2.0); G.add(bp);
  // barrier gate
  const gate = new THREE.Group(); gate.position.set(2.9, 0, 1.4); G.add(gate); gate.add(M_(merge([boxAt(0, .7, 0, .4, 1.1, .4)]), K.yellow)); const arm = new THREE.Group(); arm.position.set(0, 1.15, 0); gate.add(arm);
  const stripes = []; for (let i = 0; i < 6; i++) stripes.push(boxAt(.4 + i * .9 + .45, 0, 0, .9, .16, .12)); arm.add(new THREE.Mesh(merge(stripes.filter((_, i) => i % 2 === 0)), K.red)); arm.add(new THREE.Mesh(merge(stripes.filter((_, i) => i % 2 === 1)), K.white));
  // spotlight pole
  G.add(M_(merge([cylAt(-3.3, 2.6, -1.8, .08, .1, 5.2, 10), boxAt(-3.3, 5.2, -1.6, .5, .35, .5)]), K.gun)); const lens = new THREE.Mesh(new THREE.CircleGeometry(.2, 16), glow(0xfff2c0, 2.5)); lens.position.set(-3.3, 5.2, -1.34); G.add(lens);
  G.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  return { root: G, tick: (t) => { const on = Math.sin(t * 9) > 0; LR.material = on ? K.redG : K.black; LB.material = on ? K.black : K.blueG; arm.rotation.z = .02 * Math.sin(t); drawCam(t); }, gate: arm }; }
