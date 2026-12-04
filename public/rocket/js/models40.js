// BigBrain kit v40: Rocket EP9 (v2 models)
// Shader engine plumes (vacuum / atmosphere), SUPER BOOSTER v2, ESCAPE POD XL v2, IG AERO nose cone v2,
// realistic Moon surface scene with an engraved names monument.
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
const { boxAt, cylAt, merge, beam } = MD; const { cv, tex, M_ } = X;
const TAU = Math.PI * 2, RR = Z.RR;
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (c, i = 1.5) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });
const cl = (x) => Math.min(1, Math.max(0, x)); const ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const eob = (k) => { k = cl(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function rnd(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const K = {};
function initK() { if (K.ok) return; K.ok = 1;
  K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .12 }); K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 }); K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .35, clearcoat: .3 });
  K.dark = std({ color: 0x15171b, roughness: .55, metalness: .4 }); K.red = phys({ color: 0xd80f2a, roughness: .35, clearcoat: .8 }); K.redG = glow(0xff1f3c, 2.2); K.white = phys({ color: 0xf2f3f5, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  K.gold = std({ color: 0xd8a640, metalness: 1, roughness: .22 }); K.copper = std({ color: 0xb06a3a, metalness: 1, roughness: .3 }); K.amber = glow(0xffc070, 1.6);
  K.win = phys({ color: 0x0a1420, roughness: .04, metalness: .2, clearcoat: 1, emissive: 0x2a4a70, emissiveIntensity: .35 }); }
function noiseCanvas(w, h, base, amp, seed, grain = 2) { const [c, g] = cv(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let i = 0; i < w * h / 6; i++) { const v = (r() - .5) * amp; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(r() * w, r() * h, grain, grain); } return [c, g]; }

// =============================================== SHADER PLUME ===============================================
const PV = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const PF = `uniform float uT, uI, uSeed; uniform vec3 uHot, uMid, uTail; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float a = clamp(vUv.y, 0.0, 1.0); float f = abs(dot(vN, vV)); if (!(f >= 0.0) || f > 1.0) f = 0.0; float edge = pow(f, 1.7);
  float fall = pow(1.0 - a, 1.6) * smoothstep(0.0, 0.03, a);
  float ang = vUv.x * 6.2832;
  float n = 0.78 + 0.22 * sin(a * 46.0 - uT * 38.0 + ang * 3.0 + uSeed) * sin(a * 19.0 - uT * 21.0 - ang * 2.0);
  float shock = 1.0 + 0.35 * pow(max(0.0, sin(a * 28.0 - 0.5)), 8.0) * (1.0 - a);
  vec3 col = mix(uHot, uMid, smoothstep(0.0, 0.28, a)); col = mix(col, uTail, smoothstep(0.35, 0.95, a));
  vec3 o = max(col * uI * edge * fall * n * shock, vec3(0.0)); if (!(o.r < 1e4) || !(o.g < 1e4) || !(o.b < 1e4)) o = vec3(0.0); gl_FragColor = vec4(min(o, vec3(8.0)), 1.0); }`;
function plumeMat(hot, mid, tail, seed) { return new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  uniforms: { uT: { value: 0 }, uI: { value: 1 }, uSeed: { value: seed }, uHot: { value: new THREE.Color(hot) }, uMid: { value: new THREE.Color(mid) }, uTail: { value: new THREE.Color(tail) } } }); }
function lathePl(r, len, spread, pinch = .9) { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; const w = r * (pinch + (1 - pinch) * Math.min(1, k * 12)) * (1 + (spread - 1) * Math.pow(k, .55)) * (1 - .25 * Math.pow(k, 3)); pts.push(new THREE.Vector2(Math.max(.01, w), -k * len)); }
  return new THREE.LatheGeometry(pts, 48); }
let _glowT; function glowT() { if (_glowT) return _glowT; const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); _glowT = tex(c); return _glowT; }
// vac: 1 = vacuum (wide, bluish edge), 0 = sea level (tight, bright, shock diamonds)
export function makeVPlume(r = 2, len = 40, opts = {}) { const G = new THREE.Group(); const seed = opts.seed ?? Math.random() * 10;
  const core = new THREE.Mesh(lathePl(r * .7, len * .32, 1.05, .95), plumeMat(0xffffff, 0xfff0c0, 0xffa040, seed));
  const body = new THREE.Mesh(lathePl(r, len, 1.6), plumeMat(0xfff2d0, 0xff9a3c, 0xc0301a, seed + 1));
  const haze = new THREE.Mesh(lathePl(r * 1.1, len * 1.35, 3.2), plumeMat(0xffd6a0, 0xff7a40, 0x5a3cff, seed + 2));
  const vac = new THREE.Mesh(lathePl(r * 1.05, len * 1.1, 4.8, 1), plumeMat(0xd8e8ff, 0x8aa8ff, 0x3a2aa0, seed + 3));
  G.add(core, body, haze, vac);
  const dia = []; for (let k = 0; k < 5; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xfff4e0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.position.y = -len * (.09 + k * .085); G.add(s); dia.push(s); }
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0xffb070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); gl.position.y = -r * .4; G.add(gl);
  const mats = [core, body, haze, vac].map(m => m.material);
  G.userData.set = (k, t, v = 0) => { G.visible = k > .01; if (!G.visible) return; const fl = 1 + .05 * Math.sin(t * 47 + seed) + .03 * Math.sin(t * 29);
    mats[0].uniforms.uI.value = 2.6 * k; mats[1].uniforms.uI.value = 1.5 * k * (1 - .3 * v); mats[2].uniforms.uI.value = .5 * k * (1 - .6 * v); mats[3].uniforms.uI.value = .55 * k * v;
    mats.forEach(m => m.uniforms.uT.value = t); core.scale.set(fl, k * fl, fl); body.scale.set(fl * (1 + .15 * v), k * (1 + .05 * Math.sin(t * 19)), fl * (1 + .15 * v)); haze.scale.set(1 + .4 * v, k, 1 + .4 * v); vac.scale.set(1, k, 1);
    dia.forEach((s, i) => { s.material.opacity = (1 - v) * k * (.8 - i * .13) * (.85 + .15 * Math.sin(t * 40 + i)); s.scale.set(r * 1.5 * (1 - i * .08), r * .9, 1); });
    gl.material.opacity = .9 * k; gl.scale.setScalar(r * (5 + 3 * v) * k); };
  G.userData.set(0, 0); return G; }

// =============================================== SUPER BOOSTER v2 ===============================================
function sbSkin() { const W = 1024, H = 2048; const [c, g] = noiseCanvas(W, H, '#25292f', .08, 7);
  // stainless-dark panels with welds and rivets
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 5; for (let y = 140; y < H; y += 200) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 4); g.lineTo(W, y + 4); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 5; }
  for (let x = 64; x < W; x += 128) for (let y = 0; y < H; y += 200) { const off = (y / 200 % 2) * 64; g.beginPath(); g.moveTo(x + off, y + 140); g.lineTo(x + off, y + 340); g.stroke(); }
  g.fillStyle = 'rgba(200,205,215,.35)'; for (let y = 140; y < H; y += 200) for (let x = 8; x < W; x += 20) { g.beginPath(); g.arc(x, y - 9, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + 13, 2.2, 0, 7); g.fill(); }
  // soot toward the bottom
  const sg = g.createLinearGradient(0, H, 0, H * .62); sg.addColorStop(0, 'rgba(0,0,0,.75)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, H * .62, W, H * .38);
  g.fillStyle = '#d40f2a'; g.fillRect(0, 70, W, 46); g.fillRect(0, 1650, W, 30); g.fillStyle = '#e9e9ea'; g.fillRect(0, 122, W, 10);
  g.save(); g.translate(512, 900); g.rotate(-Math.PI / 2); g.font = 'bold 170px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(236,236,238,.95)'; g.fillText('SUPER BOOSTER', 0, 0); g.restore();
  g.save(); g.translate(512, 1450); g.rotate(-Math.PI / 2); g.font = 'bold 70px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d40f2a'; g.fillText('SB-1 · YT', 0, 0); g.restore();
  g.font = 'bold 34px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(235,235,238,.8)'; g.fillText('IDEA BY @iks_kir', 512, 1720); g.fillText('▲ HAZARD · HIGH THRUST ▲', 0 + 256, 1720); g.fillText('▲ HAZARD · HIGH THRUST ▲', 768, 1720);
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function ventTex() { const [c, g] = cv(1024, 128); g.fillStyle = '#1a1c20'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#050607'; for (let x = 10; x < 1024; x += 32) g.fillRect(x, 22, 18, 84); g.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 10; x < 1024; x += 32) g.fillRect(x, 22, 18, 3); const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function gridFin() { const parts = []; const W = 2.6, H = 2.3, D = .55; // frame
  parts.push(boxAt(0, H / 2, 0, W, .14, D), boxAt(0, -H / 2, 0, W, .14, D), boxAt(W / 2, 0, 0, .14, H, D), boxAt(-W / 2, 0, 0, .14, H, D));
  for (let i = -5; i <= 5; i++) { const L = Math.hypot(W, H) * 1.1; const a = boxAt(0, 0, 0, .05, L, D * .9); a.rotateZ(Math.PI / 4); a.translate(i * .36, 0, 0); const b = boxAt(0, 0, 0, .05, L, D * .9); b.rotateZ(-Math.PI / 4); b.translate(i * .36, 0, 0); parts.push(a, b); }
  // clip lattice to frame by scaling: approximate by keeping only parts (visual) - lattice extends slightly, hidden by frame thickness
  return merge(parts); }
export function addSuperBoosterV2(rocket, ang = Math.PI) { initK(); const R = 4.2, D = RR + R + 1.6; const g = new THREE.Group(); g.rotation.y = ang; rocket.add(g); const B = new THREE.Group(); B.position.set(0, 1.0, D); g.add(B);
  const sk = sbSkin(); const skM = phys({ map: sk, roughness: .42, metalness: .55, clearcoat: .25 });
  // aft skirt + heat shield
  B.add(M_(new THREE.LatheGeometry([[R * 1.22, 0], [R * 1.22, .5], [R * 1.12, 1.2], [R * 1.02, 3.0], [R, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)), 96), K.gun));
  B.add(M_(new THREE.CylinderGeometry(R * 1.2, R * 1.2, .25, 96).translate(0, .1, 0), K.dark));
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; B.add(M_(boxAt(Math.sin(a) * R * 1.15, 1.2, Math.cos(a) * R * 1.15, .9, 2.4, .9, a), K.steel)); }
  const body = M_(new THREE.CylinderGeometry(R, R, 38, 96, 1, true), skM); body.position.y = 22.6; B.add(body);
  // raceway + stringers
  const rw = []; rw.push(boxAt(0, 22.6, R + .25, .9, 38, .5)); for (let y = 5; y < 41; y += 2.4) rw.push(boxAt(0, y, R + .52, 1.1, .18, .1)); rw.push(boxAt(R * .7, 22, R * .72, .22, 36, .22, Math.PI / 4)); B.add(M_(merge(rw), K.gun));
  // interstage with vents
  const vt = ventTex(); vt.wrapS = THREE.RepeatWrapping; vt.repeat.set(3, 1); B.add(M_(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 2.4, 96, 1, true).translate(0, 42.8, 0), std({ map: vt, roughness: .6, metalness: .6 })));
  B.add(M_(merge([cylAt(0, 41.5, 0, R * 1.035, R * 1.035, .3, 96), cylAt(0, 44.1, 0, R * 1.035, R * 1.035, .3, 96), cylAt(0, 3.8, 0, R * 1.03, R * 1.03, .35, 96)]), K.chrome));
  // nose: dark tangent ogive with red band + chrome tip
  const ogv = []; for (let i = 0; i <= 30; i++) { const k = i / 30; const rr = R * Math.sqrt(Math.max(0, 1 - Math.pow(k, 1.6))); ogv.push(new THREE.Vector2(Math.max(.02, rr), 44.25 + k * 10)); }
  B.add(M_(new THREE.LatheGeometry(ogv, 96), phys({ color: 0x1d2026, roughness: .35, metalness: .6, clearcoat: .6 })));
  B.add(M_(cylAt(0, 46.2, 0, R * .93, R * .96, .7, 96), K.red)); B.add(M_(cylAt(0, 54.1, 0, .06, .3, 2.6, 16), K.chrome));
  // grid fins (folded flat against body, deployed look)
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; const f = M_(gridFin(), K.steel); f.position.set(Math.sin(a) * (R + 1.5), 39.4, Math.cos(a) * (R + 1.5)); f.rotation.y = a; f.rotation.x = .12; B.add(f);
    B.add(M_(boxAt(Math.sin(a) * (R + .25), 39.4, Math.cos(a) * (R + .25), .6, .9, .6, a), K.gun)); }
  // 7 engines (1 + 6 ring) with gimbal actuators and hot glow
  const inM = std({ color: 0x220806, emissive: 0xff9a4a, emissiveIntensity: 0, side: THREE.BackSide }); const plumes = [];
  const eng = (x, z, s) => { const bell = []; for (let i = 0; i <= 14; i++) { const u = i / 14; bell.push(new THREE.Vector2((.55 + .85 * Math.pow(u, 1.5)) * s, -u * 2.9 * s)); }
    const bg = new THREE.LatheGeometry(bell, 48); bg.translate(x, 0, z); B.add(M_(bg, K.gun)); const rings = []; for (const u of [.3, .6, .95]) rings.push(new THREE.TorusGeometry((.56 + .85 * Math.pow(u, 1.5)) * s, .04 * s, 6, 40).rotateX(Math.PI / 2).translate(x, -u * 2.9 * s, z)); B.add(M_(merge(rings), K.copper));
    const ig = new THREE.LatheGeometry(bell.map(v => new THREE.Vector2(v.x * .95, v.y)), 32); ig.translate(x, 0, z); B.add(new THREE.Mesh(ig, inM));
    B.add(M_(merge([cylAt(x, .25, z, .45 * s, .55 * s, .6, 16), beam([x + .5 * s, .6, z], [x + .3 * s, -.6 * s, z], .06), beam([x - .5 * s, .6, z], [x - .3 * s, -.6 * s, z], .06)]), K.steel));
    const p = makeVPlume(1.4 * s, 30 * s, { seed: x * 3 + z }); p.position.set(x, -2.9 * s, z); B.add(p); plumes.push(p); };
  eng(0, 0, 1.05); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; eng(Math.sin(a) * 2.75, Math.cos(a) * 2.75, .9); }
  // struts to the hull
  const st = []; for (const y of [8, 24, 38]) { st.push(beam([0, y, RR - .1], [0, y, D - R + .1], .5), beam([-1.3, y - 1.6, RR - .1], [0, y, D - R + .1], .26), beam([1.3, y - 1.6, RR - .1], [0, y, D - R + .1], .26), boxAt(0, y, RR + .2, 2.8, 1.5, .6)); }
  const sm = M_(merge(st), K.gun); g.add(sm); const lamps = new THREE.Mesh(merge([8, 24, 38].map(y => boxAt(0, y + .95, RR + .55, .6, .14, .14))), K.redG); g.add(lamps);
  B.traverse(o => { if (o.isMesh && !o.material.blending) o.castShadow = true; });
  const base = B.position.clone();
  return { g, B, set: (k) => { const e = eob(cl(k)); B.visible = k > 0; B.position.set(base.x, base.y - (1 - e) * 50, base.z + (1 - e) * 4); [sm, lamps].forEach(o => { o.visible = k > .6; o.scale.setScalar(Math.max(1e-3, ss((k - .6) / .4))); }); },
    fire: (k, t, v = 0) => { inM.emissiveIntensity = 3 * k; plumes.forEach((p, i) => p.userData.set(k, t + i * 1.3, v)); } }; }

// =============================================== ESCAPE POD XL v2 ===============================================
function tileTex() { const W = 1024, H = 512; const [c, g] = noiseCanvas(W, H, '#e9ecf0', .06, 13);
  g.strokeStyle = 'rgba(70,76,86,.45)'; g.lineWidth = 2; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const r = rnd(5); for (let i = 0; i < 80; i++) { const v = .03 + r() * .08; g.fillStyle = `rgba(0,0,0,${v})`; g.fillRect((r() * 32 | 0) * 32, (r() * 16 | 0) * 32, 32, 32); }
  const sg = g.createLinearGradient(0, 0, 0, 140); sg.addColorStop(0, 'rgba(40,30,20,.55)'); sg.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, 140); // scorch near shield
  g.fillStyle = '#ff6a00'; g.fillRect(0, 300, W, 26); g.fillStyle = '#d40f2a'; g.fillRect(0, 330, W, 8);
  g.fillStyle = '#15171b'; g.font = 'bold 62px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('ESCAPE POD XL', 256, 280); g.fillText('ESCAPE POD XL', 768, 280);
  g.font = 'bold 26px Anton, Impact, sans-serif'; g.fillText('500 CREW · IDEA BY @iks_kir', 256, 380); g.fillText('RESCUE ▸ PULL HANDLE', 768, 380);
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function addEscapePodXLV2(rocket, ang = Math.PI, y0 = 62) { initK(); const g = new THREE.Group(); g.rotation.y = ang; rocket.add(g); const P = new THREE.Group(); const D = RR + 8.2; P.position.set(0, y0, D); P.scale.setScalar(1.5); g.add(P);
  const prof = [[0, -.55], [3.3, -.45], [3.95, -.15], [4.12, .2], [4.1, .55], [3.5, 2.2], [2.4, 4.6], [1.55, 6.1], [1.3, 6.5], [0, 6.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const tt = tileTex(); P.add(M_(new THREE.LatheGeometry(prof, 128), std({ map: tt, roughness: .55, metalness: .1 })));
  // ablative heat shield (dish)
  P.add(M_(new THREE.SphereGeometry(6, 64, 16, 0, TAU, Math.PI * .78, Math.PI * .22).translate(0, 5.3, 0).scale(1, 1, 1), std({ color: 0x4a2f1e, roughness: .95 })));
  P.add(M_(merge([new THREE.TorusGeometry(4.12, .12, 10, 128).rotateX(Math.PI / 2).translate(0, .38, 0), new THREE.TorusGeometry(1.4, .12, 10, 64).rotateX(Math.PI / 2).translate(0, 6.5, 0)]), K.chrome));
  // docking ring on top
  P.add(M_(merge([cylAt(0, 6.85, 0, 1.25, 1.35, .5, 48), cylAt(0, 7.15, 0, 1.0, 1.0, .2, 48)]), K.steel));
  // windows (5) with frames
  const wins = [], frames = []; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + Math.PI / 6; const m = new THREE.Matrix4().makeRotationX(-.44); const m2 = new THREE.Matrix4().makeRotationY(a);
    wins.push(new THREE.CircleGeometry(.38, 24).applyMatrix4(m).applyMatrix4(m2).translate(Math.sin(a) * 3.36, 2.55, Math.cos(a) * 3.36)); frames.push(new THREE.TorusGeometry(.42, .06, 8, 24).applyMatrix4(m).applyMatrix4(m2).translate(Math.sin(a) * 3.38, 2.55, Math.cos(a) * 3.38)); }
  P.add(new THREE.Mesh(merge(wins), K.win)); P.add(M_(merge(frames), K.chrome));
  // RCS quads (4)
  const rcs = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; const x = Math.sin(a) * 3.0, z = Math.cos(a) * 3.0; const blk = boxAt(0, 0, 0, .7, .6, .35); blk.rotateX(-.45); blk.rotateY(a); blk.translate(x, 3.4, z); rcs.push(blk);
    for (const [dx, dy] of [[-.25, 0], [.25, 0], [0, .25], [0, -.25]]) { const n = cylAt(0, 0, 0, .05, .11, .22, 8); n.rotateZ(dx ? (dx > 0 ? -Math.PI / 2 : Math.PI / 2) : (dy > 0 ? 0 : Math.PI)); n.rotateX(-.45); n.rotateY(a); n.translate(x + Math.cos(a) * dx * 1.4, 3.4 + dy * 1.2, z - Math.sin(a) * dx * 1.4); rcs.push(n); } }
  P.add(M_(merge(rcs), K.gun));
  // hatch with window and handrails (facing outward, +z)
  const hatch = new THREE.Group(); hatch.position.set(0, 2.5, 3.52); hatch.rotation.x = -.44; P.add(hatch);
  hatch.add(M_(boxAt(0, 0, 0, 1.6, 2.1, .14), K.steel)); hatch.add(M_(boxAt(0, 0, .02, 1.4, 1.9, .14), std({ color: 0xdfe3e8, roughness: .5 }))); const hw = new THREE.Mesh(new THREE.CircleGeometry(.28, 20), K.win); hw.position.set(0, .45, .1); hatch.add(hw);
  hatch.add(M_(merge([beam([-.95, -.7, .12], [-.95, .7, .12], .04), beam([.95, -.7, .12], [.95, .7, .12], .04), beam([-.3, -.6, .12], [.3, -.6, .12], .05)]), K.gold));
  // launch abort tower: truss + motor + 4 canted nozzles + blinking beacon
  const tw = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .78; tw.push(beam([Math.sin(a) * 1.15, 7.3, Math.cos(a) * 1.15], [Math.sin(a) * .55, 10.6, Math.cos(a) * .55], .07)); tw.push(beam([Math.sin(a) * .9, 8.4, Math.cos(a) * .9], [Math.sin(a + 1.57) * .78, 9.6, Math.cos(a + 1.57) * .78], .04)); }
  P.add(M_(merge(tw), K.steel)); P.add(M_(merge([cylAt(0, 12.0, 0, .55, .6, 2.8, 32), new THREE.ConeGeometry(.55, 1.6, 32).translate(0, 14.2, 0)]), K.red));
  const nz = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; const n = cylAt(0, 0, 0, .12, .24, .5, 12); n.rotateX(.9); n.rotateY(a); n.translate(Math.sin(a) * .62, 10.8, Math.cos(a) * .62); nz.push(n); } P.add(M_(merge(nz), K.gun));
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8).translate(0, 15.1, 0), K.redG); P.add(bl);
  // docking tunnel to the hull (pressurised, ribbed)
  const tn = [new THREE.CylinderGeometry(1.5, 1.5, 4.4, 40).rotateX(Math.PI / 2).translate(0, y0 + 3.6, RR + 2.0), boxAt(0, y0 - .6, RR + 2.9, 1.3, .4, 5.8)];
  for (let k = 0; k < 4; k++) tn.push(new THREE.TorusGeometry(1.56, .1, 8, 32).translate(0, y0 + 3.6, RR + .4 + k * 1.1)); for (const s of [-1, 1]) tn.push(beam([s * 1.1, y0 - .4, RR + .1], [s * 1.3, y0 + 1.6, RR + 4.6], .14));
  const tunnel = M_(merge(tn), K.steel); g.add(tunnel); const tl = new THREE.Mesh(merge([-1, 1].map(s => boxAt(s * 1.55, y0 + 3.6, RR + 2.0, .06, .12, 3.6))), K.amber); g.add(tl);
  P.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const base = P.position.clone();
  return { g, P, set: (k) => { const e = eob(cl(k)); P.visible = k > 0; [tunnel, tl].forEach(o => o.visible = k > .7); P.position.set(base.x, base.y + (1 - e) * 26, base.z + (1 - e) * 14); P.rotation.y = (1 - e) * 2.4; } }; }

// =============================================== INSTAGRAM AERO NOSE CONE v2 ===============================================
function noseTex() { const W = 2048, H = 1024; const [c, g] = noiseCanvas(W, H, '#f3f4f6', .035, 31, 2);
  // vertical gore panels (alternating subtle tones) + seams
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.04)'; g.fillRect(k * W / 16, 0, W / 16, H); }
  g.strokeStyle = 'rgba(90,96,108,.5)'; g.lineWidth = 3; for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(k * W / 16, 0); g.lineTo(k * W / 16, H); g.stroke(); }
  for (const y of [260, 520, 760]) { g.beginPath(); g.moveTo(0, H - y); g.lineTo(W, H - y); g.stroke(); }
  // IG gradient band near base + thin pinstripe, and gradient fade to the tip section
  const ig = g.createLinearGradient(0, 0, W, 0); [[0, '#feda75'], [.25, '#fa7e1e'], [.5, '#d62976'], [.75, '#962fbf'], [1, '#4f5bd5']].forEach(([k, s]) => ig.addColorStop(k, s));
  g.fillStyle = ig; g.fillRect(0, H - 120, W, 56); g.fillRect(0, H - 50, W, 10);
  const tip = g.createLinearGradient(0, 160, 0, 0); tip.addColorStop(0, 'rgba(214,41,118,0)'); tip.addColorStop(1, 'rgba(214,41,118,.9)'); g.fillStyle = tip; g.fillRect(0, 0, W, 160);
  g.fillStyle = '#16181d'; g.font = 'bold 54px Anton, Impact, sans-serif'; g.textAlign = 'center'; for (const x of [W * .25, W * .75]) { g.fillText('AERO-1', x, H - 190); g.font = 'bold 30px Anton, Impact, sans-serif'; g.fillText('IDEA BY @veo_fdx.44', x, H - 150); g.font = 'bold 54px Anton, Impact, sans-serif'; }
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function addSharpNoseV2(rocket, y0 = Z.Y_TOP, R0 = RR + .3) { initK(); const G = new THREE.Group(); G.position.y = y0; rocket.add(G); const H = 32;
  // tangent ogive: r(y) = sqrt(rho^2 - (y)^2) + R - rho (y measured from base, rho = (R^2 + L^2)/(2R))
  const rho = (R0 * R0 + H * H) / (2 * R0); const prof = (y) => Math.max(0, Math.sqrt(Math.max(0, rho * rho - y * y)) + R0 - rho);
  const pts = []; for (let i = 0; i <= 80; i++) { const y = H * Math.pow(i / 80, .85); pts.push(new THREE.Vector2(Math.max(.03, prof(y)), y)); }
  const t = noseTex(); const geo = new THREE.LatheGeometry(pts, 160); // remap v so texture fits height
  const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / H);
  const cone = M_(geo, phys({ map: t, roughness: .2, clearcoat: 1, clearcoatRoughness: .06, metalness: .05 })); G.add(cone);
  // chrome rings at panel joints, base adapter with bolts
  const rings = [new THREE.TorusGeometry(R0 + .08, .38, 14, 160).rotateX(Math.PI / 2).translate(0, .3, 0)]; for (const y of [H * .3, H * .58]) rings.push(new THREE.TorusGeometry(prof(y) + .04, .1, 8, 160).rotateX(Math.PI / 2).translate(0, y, 0));
  G.add(M_(merge(rings), K.chrome)); const bolts = []; for (let k = 0; k < 64; k++) { const a = k * TAU / 64; bolts.push(new THREE.SphereGeometry(.1, 6, 4).translate(Math.sin(a) * (R0 + .44), .3, Math.cos(a) * (R0 + .44))); } G.add(M_(merge(bolts), K.steel));
  // polished metal tip + pitot probe + nav light
  const ty = H * .86; const tip = []; for (let i = 0; i <= 20; i++) { const y = ty + (H - ty) * i / 20; tip.push(new THREE.Vector2(Math.max(.02, prof(y) + .02), y)); } G.add(M_(new THREE.LatheGeometry(tip, 64), K.chrome));
  G.add(M_(merge([cylAt(0, H + 2.6, 0, .05, .16, 5.4, 12), cylAt(0, H + .3, 0, .22, .3, .6, 16)]), K.steel)); const bl = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), K.redG); bl.position.y = H + 5.4; G.add(bl);
  // 4 small canards near the base (aerodynamic control)
  const cn = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.4, -.5); sh.lineTo(2.4, -1.2); sh.lineTo(0, -2.6); sh.lineTo(0, 0);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 2 }); eg.translate(0, 0, -.07); eg.rotateY(-Math.PI / 2 + 0); eg.translate(0, 6.5, 0);
    const m = new THREE.Matrix4().makeRotationY(a); eg.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0)); const gg = eg.clone(); gg.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0));
    gg.applyMatrix4(new THREE.Matrix4().makeRotationY(0)); gg.translate(0, 0, prof(5.5) - .05); gg.applyMatrix4(m); cn.push(gg); }
  G.add(M_(merge(cn), phys({ color: 0x1b1d22, roughness: .3, metalness: .5, clearcoat: .8 })));
  G.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { G, set: (k) => { const e = eob(cl(k)); G.visible = k > 0; G.position.y = y0 + (1 - e) * 40; G.scale.setScalar(Math.max(1e-3, .6 + .4 * e)); }, flow: () => {} }; }

// =============================================== MOON SURFACE + NAMES MONUMENT ===============================================
function regolithTex() { const [c, g] = noiseCanvas(1024, 1024, '#8c8a86', .22, 77, 2); const r = rnd(78);
  for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024, rad = 1 + r() * 6; g.fillStyle = `rgba(${r() < .5 ? '40,40,40' : '230,230,225'},${.15 + r() * .25})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, rad = 6 + r() * 30; const gr = g.createRadialGradient(x, y, rad * .3, x, y, rad); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.8, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function namesTex(names) { const W = 2048, H = 3072; const [c, g] = noiseCanvas(W, H, '#b9bcc0', .07, 91, 2);
  // brushed metal streaks
  const r = rnd(92); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${.03 + r() * .05})`; g.fillRect(0, r() * H, W, 1); }
  const bump = document.createElement('canvas'); bump.width = W; bump.height = H; const b = bump.getContext('2d'); b.fillStyle = '#ffffff'; b.fillRect(0, 0, W, H);
  const eng = (txt, x, y, size, align = 'center', col = 'rgba(28,30,34,.92)') => { for (const ctx of [g, b]) { ctx.font = `bold ${size}px Anton, Impact, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = ctx === g ? col : '#000'; ctx.fillText(txt, x, y); } };
  for (const ctx of [g, b]) { ctx.strokeStyle = ctx === g ? 'rgba(30,32,36,.9)' : '#000'; ctx.lineWidth = 10; ctx.strokeRect(70, 70, W - 140, H - 140); ctx.lineWidth = 4; ctx.strokeRect(100, 100, W - 200, H - 200); }
  eng('PROJECT ROCKET', W / 2, 250, 150); eng('THE FIRST CREW TO THE MOON', W / 2, 400, 80); eng('★  INSTAGRAM  ·  YOUTUBE  ★', W / 2, 510, 54);
  for (const ctx of [g, b]) { ctx.fillStyle = ctx === g ? 'rgba(30,32,36,.9)' : '#000'; ctx.fillRect(300, 580, W - 600, 6); }
  const cols = 5, colW = (W - 300) / cols, top = 680, rowH = 46; let i = 0;
  for (let row = 0; row < 48; row++) for (let col = 0; col < cols; col++) { const nm = names[i++ % names.length]; if (row >= 21 && row <= 26 && col >= 1 && col <= 3) continue; eng('@' + nm.slice(0, 20), 150 + colW * (col + .5), top + row * rowH, 30); }
  // center plate: YOUR NAME?
  g.fillStyle = '#c9a24a'; g.fillRect(560, top + 21 * rowH - 10, W - 1120, rowH * 5.6); g.strokeStyle = 'rgba(40,30,10,.9)'; g.lineWidth = 6; g.strokeRect(575, top + 21 * rowH + 5, W - 1150, rowH * 5.6 - 30);
  eng('YOUR NAME HERE?', W / 2, top + 23.7 * rowH, 96, 'center', 'rgba(50,35,10,.95)'); eng('FOLLOW · SUBSCRIBE · GET A SEAT', W / 2, top + 25.6 * rowH, 40, 'center', 'rgba(50,35,10,.9)');
  eng('5,000 SEATS · EVERY NAME LEFT ON THE MOON · FOREVER', W / 2, H - 200, 50);
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const bt = new THREE.CanvasTexture(bump); bt.anisotropy = 16; return [t, bt]; }
export function makeMoonScene(names, earthTex, R) { const S = new THREE.Scene(); S.background = new THREE.Color(0x000000);
  // ground: craters + fbm
  const N = 260, SZ = 700; const geo = new THREE.PlaneGeometry(SZ, SZ, N, N); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position; const r = rnd(123);
  const cr = []; for (let i = 0; i < 160; i++) { const rr = 1.5 + Math.pow(r(), 3) * 55; let x = (r() - .5) * SZ, z = (r() - .5) * SZ; if (Math.hypot(x, z) < rr + 10) { x += 40 + rr; } cr.push([x, z, rr, rr * (.12 + r() * .06)]); }
  const vn = (x, z) => Math.sin(x * .05 + Math.sin(z * .031) * 2) * .6 + Math.sin(z * .043 + x * .017) * .5 + Math.sin(x * .17 + z * .13) * .15 + Math.sin(x * .41 - z * .37) * .06;
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); let h = vn(x, z) * 1.6; let shade = 0;
    for (const [cx, cz, rr, d] of cr) { const q = Math.hypot(x - cx, z - cz) / rr; if (q < 1) { h -= d * (1 - q * q); shade -= .05 * (1 - q); } else if (q < 1.6) { const w = Math.exp(-Math.pow((q - 1) / .22, 2)); h += d * .35 * w; shade += .06 * w; } }
    const fade = ss((Math.hypot(x, z) - 10) / 60); h *= .12 + .88 * fade; pos.setY(i, h); const v = .52 + shade + vn(x * 3, z * 3) * .02; cols.set([v, v * .985, v * .965], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const rt = regolithTex(); rt.repeat.set(90, 90); const gm = std({ map: rt, bumpMap: rt, bumpScale: 1.2, vertexColors: true, roughness: 1, metalness: 0 });
  const ground = new THREE.Mesh(geo, gm); ground.receiveShadow = true; S.add(ground);
  // rocks
  const rk = []; for (let i = 0; i < 260; i++) { const s = .06 + Math.pow(r(), 5) * 1.4; const d = 6 + r() * 120, a = r() * TAU; if (Math.abs(Math.sin(a) * d - 6) < 6 && Math.cos(a) * d > 4 && Math.cos(a) * d < 34) continue; const gg = new THREE.IcosahedronGeometry(s, 2); const p = gg.attributes.position; for (let j = 0; j < p.count; j++) p.setXYZ(j, p.getX(j) * (.7 + r() * .5), p.getY(j) * (.45 + r() * .3), p.getZ(j) * (.7 + r() * .5)); gg.computeVertexNormals(); gg.translate(Math.sin(a) * d, s * .2, Math.cos(a) * d); rk.push(gg); }
  const rocks = new THREE.Mesh(merge(rk), std({ color: 0x77756f, roughness: 1, bumpMap: rt, bumpScale: .6 })); rocks.castShadow = true; rocks.receiveShadow = true; S.add(rocks);
  // stars + Earth
  const sp = new Float32Array(3000 * 3); for (let i = 0; i < 3000; i++) { const u = r() * 2 - 1, a = r() * TAU, d = 900; const s = Math.sqrt(1 - u * u); sp.set([Math.cos(a) * s * d, Math.abs(u) * d * .9 + 20, Math.sin(a) * s * d], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, opacity: .85, fog: false })));
  if (earthTex) { const E = new THREE.Mesh(new THREE.SphereGeometry(40, 64, 32), std({ map: earthTex, roughness: .8, emissive: 0x0a1a30, emissiveIntensity: .2 })); E.position.set(-160, 170, -620); E.rotation.y = 2.2; S.add(E);
    const at = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT(), color: 0x6aa8ff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); at.position.copy(E.position); at.scale.setScalar(118); S.add(at); S.userData.earth = E; }
  // sun: hard low light + faint fill
  const sun = new THREE.DirectionalLight(0xfff6ea, 5.2); sun.position.set(60, 26, 40); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 200; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; S.add(sun); S.add(sun.target);
  S.add(new THREE.HemisphereLight(0x9ab0d0, 0x2a2826, .25)); const fill = new THREE.DirectionalLight(0x8aa0c8, .35); fill.position.set(-40, 10, -30); S.add(fill);
  // ---------- the monument ----------
  initK(); const M = new THREE.Group(); S.add(M); M.rotation.y = -.15;
  const plinth = [boxAt(0, .25, 0, 7.6, .5, 4.2), boxAt(0, .75, 0, 6.6, .5, 3.4), boxAt(0, 1.2, 0, 5.6, .4, 2.6)]; M.add(M_(merge(plinth), std({ color: 0x3a3c40, roughness: .85, metalness: .3, bumpMap: rt, bumpScale: .3 })));
  M.add(M_(merge([boxAt(0, .51, 2.12, 7.7, .06, .06), boxAt(0, 1.01, 1.72, 6.7, .06, .06), boxAt(0, 1.41, 1.32, 5.7, .06, .06)]), K.chrome));
  const [nt, nb] = namesTex(names); const slabM = phys({ map: nt, bumpMap: nb, bumpScale: 4, metalness: .85, roughness: .32, clearcoat: .3 });
  const slab = new THREE.Group(); slab.position.set(0, 1.4, 0); slab.rotation.x = -.08; M.add(slab); const SW = 4.4, SH = 6.6, ST = .45;
  const sm = [slabM, slabM, slabM, slabM, slabM, std({ color: 0x9a9da2, metalness: .9, roughness: .4 })]; const sg2 = new THREE.BoxGeometry(SW, SH, ST); const sl = new THREE.Mesh(sg2, [K.steel, K.steel, K.steel, K.steel, slabM, K.steel]); sl.position.y = SH / 2; sl.castShadow = true; sl.receiveShadow = true; slab.add(sl);
  slab.add(M_(merge([boxAt(-SW / 2 - .1, SH / 2, 0, .2, SH + .2, ST + .15), boxAt(SW / 2 + .1, SH / 2, 0, .2, SH + .2, ST + .15), boxAt(0, SH + .1, 0, SW + .4, .2, ST + .15)]), K.gold));
  // mini gold rocket on top
  const rk2 = [cylAt(0, SH + .9, 0, .32, .32, 1.4, 24), new THREE.ConeGeometry(.32, .8, 24).translate(0, SH + 2.0, 0)]; for (let k = 0; k < 3; k++) { const a = k * TAU / 3; rk2.push(boxAt(Math.sin(a) * .42, SH + .45, Math.cos(a) * .42, .06, .55, .35, a)); }
  slab.add(M_(merge(rk2), K.gold));
  // footprints (boot prints) around
  const [fc, fg] = cv(128, 256); fg.fillStyle = 'rgba(0,0,0,0)'; fg.clearRect(0, 0, 128, 256); fg.fillStyle = 'rgba(30,30,30,.55)'; fg.beginPath(); fg.ellipse(64, 80, 40, 66, 0, 0, 7); fg.fill(); fg.beginPath(); fg.ellipse(64, 200, 34, 44, 0, 0, 7); fg.fill();
  fg.strokeStyle = 'rgba(0,0,0,.6)'; fg.lineWidth = 5; for (let y = 30; y < 240; y += 18) { fg.beginPath(); fg.moveTo(30, y); fg.lineTo(98, y); fg.stroke(); } const ft = tex(fc);
  const fm = new THREE.MeshStandardMaterial({ map: ft, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }); const fp = [];
  for (let i = 0; i < 40; i++) { const t = i / 40; const a = -1.2 + t * 2.6, d = 5.5 + 3 * Math.sin(t * 7); const x = Math.sin(a) * d + (i % 2 ? .25 : -.25), z = Math.cos(a) * d + 1; const p = new THREE.PlaneGeometry(.32, .62); p.rotateX(-Math.PI / 2); p.rotateY(a + Math.PI / 2 + (i % 2 ? .1 : -.1)); p.translate(x, .03, z); fp.push(p); }
  S.add(new THREE.Mesh(merge(fp), fm));
  S.userData.slab = slab; S.userData.SH = SH; S.userData.mon = M; return S; }
