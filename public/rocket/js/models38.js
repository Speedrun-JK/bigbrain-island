// BigBrain kit v38: Rocket EP7 — Instagram OMNI ENGINE (halo reactor rings, big-bang containment cores, warp aura),
// YouTube CREW DECK (LED name board, PA speakers, radio room + antenna mast, cinema lounge w/ projector, sofas, bunk beds, flight computer).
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
const cl = (x) => Math.min(1, Math.max(0, x)); const ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const ease = (k) => { k = cl(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const K = {};
function initK() { if (K.ok) return; K.ok = 1;
  K.white = phys({ color: 0xf2f4f7, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 }); K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .12 });
  K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 }); K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .3, clearcoat: .4 }); K.dark = std({ color: 0x1a1d22, roughness: .6 });
  K.black = std({ color: 0x111317, roughness: .5 }); K.rubber = std({ color: 0x1a1b1e, roughness: .9 }); K.gold = std({ color: 0xffc04a, metalness: 1, roughness: .22 });
  K.glass = phys({ color: 0xcfeaff, transparent: true, opacity: .18, roughness: .02, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  K.cyan = glow(0x2fe0ff, 1.8); K.amber = glow(0xffb23a, 1.8); K.red = glow(0xff2a3a, 1.8); K.green = glow(0x3dff8a, 1.6);
  K.fabric = std({ color: 0x8a1420, roughness: .95 }); K.fabric2 = std({ color: 0x2a2f3a, roughness: .95 }); K.wood = std({ color: 0x6b4428, roughness: .6 });
  K.sheet = std({ color: 0xeef1f6, roughness: .9 }); K.pillow = std({ color: 0xffffff, roughness: .95 }); K.deck = std({ color: 0x30353f, roughness: .55, metalness: .4 }); }
function rnd(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ======================================================= OMNI ENGINE (Instagram) =======================================================
function runeTex() { const [c, g] = cv(2048, 64); const T = tex(c); T.wrapS = THREE.RepeatWrapping;
  const gr = g.createLinearGradient(0, 0, 2048, 0); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, ['#ff2fa0', '#ff7a1a', '#ffd23a', '#b03aff', '#ff2fa0', '#ff7a1a', '#ff2fa0'][i]);
  g.fillStyle = '#12020e'; g.fillRect(0, 0, 2048, 64); g.fillStyle = gr; g.fillRect(0, 22, 2048, 20); const r = rnd(7);
  g.fillStyle = 'rgba(255,255,255,.95)'; for (let x = 0; x < 2048; x += 18) { const h = 6 + r() * 14; g.fillRect(x, 32 - h / 2, 4 + r() * 6, h); }
  g.font = 'bold 40px Anton, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.fillStyle = '#12020e'; g.fillRect(k * 512 + 150, 6, 230, 52); g.fillStyle = '#ffffff'; g.fillText('OMNI ENGINE', k * 512 + 160, 34); }
  return T; }
function coreTex() { const [c, g] = cv(256, 256); const T = tex(c); const draw = (t) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.18, '#fff2c0'); gr.addColorStop(.38, '#ff8a3a'); gr.addColorStop(.62, '#ff2f9a'); gr.addColorStop(.85, '#5a10a0'); gr.addColorStop(1, '#100018'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'lighter'; const r = rnd(3); for (let i = 0; i < 70; i++) { const a = r() * TAU + t * (r() - .5) * 2, d = 20 + r() * 100; g.fillStyle = `rgba(255,${180 + r() * 70 | 0},${120 + r() * 120 | 0},${.25 + .5 * r()})`; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 1 + r() * 3, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over'; T.needsUpdate = true; }; draw(0); T.userData.draw = draw; return T; }
export function addOmniEngine(rocket, opts = {}) { initK(); const G = new THREE.Group(); rocket.add(G);
  const RO = opts.r || 20.5, HY = opts.ys || [7, 19, 31];
  const rt = runeTex(); const band = std({ side: THREE.DoubleSide, map: rt, emissive: 0xffffff, emissiveMap: rt, emissiveIntensity: 1.6, roughness: .3, metalness: .2 });
  const hot = std({ color: 0xff3aa8, emissive: 0xff3aa8, emissiveIntensity: 2.4, roughness: .3 });
  const rings = []; HY.forEach((y, i) => { const ring = new THREE.Group(); ring.position.y = y; G.add(ring); const R = RO - i * .4;
    // chrome C-channel profile ring
    const prof = [[-.9, -1.4], [.9, -1.4], [.9, -1.1], [.3, -1.1], [.3, 1.1], [.9, 1.1], [.9, 1.4], [-.9, 1.4], [-.9, -1.4]].map(([x, y2]) => new THREE.Vector2(R + x, y2));
    ring.add(M_(new THREE.LatheGeometry(prof, 160), K.chrome));
    const b = new THREE.Mesh(new THREE.CylinderGeometry(R + .32, R + .32, 2.0, 160, 1, true), band); b.material = band; rt.repeat.set(3, 1); ring.add(b);
    const bi = new THREE.Mesh(new THREE.CylinderGeometry(R - .92, R - .92, 2.0, 160, 1, true), band); bi.material = band; ring.add(bi);
    // studs / emitters around the ring
    const st = [], em = []; for (let k = 0; k < 48; k++) { const a = k * TAU / 48; st.push(boxAt(Math.sin(a) * (R + .98), 1.45, Math.cos(a) * (R + .98), .6, .16, .4, a), boxAt(Math.sin(a) * (R + .98), -1.45, Math.cos(a) * (R + .98), .6, .16, .4, a));
      if (k % 4 === 0) em.push(new THREE.SphereGeometry(.3, 12, 8).translate(Math.sin(a) * (R + .45), 0, Math.cos(a) * (R + .45))); }
    ring.add(M_(merge(st), K.gun)); ring.add(new THREE.Mesh(merge(em), hot));
    rings.push(ring); });
  // pylons + radial struts (angles chosen clear of boosters & fins)
  const PA = [.5, -.5, 2.72, -2.72]; const py = [], ps = [];
  for (const a of PA) { const x = Math.sin(a) * RO, z = Math.cos(a) * RO;
    py.push(cylAt(x, (HY[0] + HY[2]) / 2, z, .45, .45, HY[2] - HY[0] + 3, 16), cylAt(x, HY[2] + 2.2, z, .2, .45, 1.6, 16), cylAt(x, HY[0] - 2.0, z, .45, .2, 1.4, 16));
    for (const y of HY) { py.push(beam([Math.sin(a) * (RR + .2), y, Math.cos(a) * (RR + .2)], [Math.sin(a) * (RO - .7), y, Math.cos(a) * (RO - .7)], .28)); ps.push(boxAt(Math.sin(a) * (RR + .4), y, Math.cos(a) * (RR + .4), 1.4, 1.4, .6, a)); }
    for (let k = 0; k < 2; k++) { const y0 = HY[k], y1 = HY[k + 1]; py.push(beam([Math.sin(a) * (RR + .3), y0 + .5, Math.cos(a) * (RR + .3)], [Math.sin(a) * (RO - .8), y1 - .6, Math.cos(a) * (RO - .8)], .14)); } }
  G.add(M_(merge(py), K.gun)); G.add(M_(merge(ps), K.chrome));
  // plasma coils spiralling up each pylon
  const coilM = std({ color: 0xff6a2a, emissive: 0xff4a8a, emissiveIntensity: 2.2, roughness: .3 }); const coils = [];
  for (const a of PA) { const pts = []; for (let i = 0; i <= 220; i++) { const u = i / 220, y = HY[0] - 1 + (HY[2] - HY[0] + 2) * u, ph = u * TAU * 9; pts.push(new THREE.Vector3(Math.sin(a) * RO + Math.cos(ph) * .75, y, Math.cos(a) * RO + Math.sin(ph) * .75)); }
    coils.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .09, 6)); }
  G.add(new THREE.Mesh(merge(coils), coilM));
  // big-bang containment cores on pylons (glass sphere, gold cage, swirling core)
  const ct = coreTex(); const coreM = new THREE.MeshBasicMaterial({ map: ct, toneMapped: false, transparent: true });
  const cores = PA.map((a, i) => { const C = new THREE.Group(); C.position.set(Math.sin(a) * (RO + 1.9), (HY[1] + HY[2]) / 2, Math.cos(a) * (RO + 1.9)); C.rotation.y = a; G.add(C);
    C.add(M_(merge([cylAt(0, -2.1, 0, 1.2, 1.5, .5, 32), cylAt(0, 2.1, 0, 1.5, 1.2, .5, 32), cylAt(0, -2.45, 0, .6, .8, .3, 24), cylAt(0, 2.45, 0, .8, .6, .3, 24)]), K.chrome));
    C.add(M_(merge([beam([0, 0, -1.9], [0, 0, -.6], .35), beam([0, 0, -1.9], [0, 2.1, -1.2], .16), beam([0, 0, -1.9], [0, -2.1, -1.2], .16)]), K.gun));
    const cage = []; for (let k = 0; k < 8; k++) { const ang = k * TAU / 8; const pts = []; for (let j = 0; j <= 16; j++) { const v = -Math.PI / 2 + Math.PI * j / 16; pts.push(new THREE.Vector3(Math.cos(v) * Math.sin(ang) * 1.72, Math.sin(v) * 1.9, Math.cos(v) * Math.cos(ang) * 1.72)); } cage.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .05, 5)); }
    for (const y of [-.9, 0, .9]) { const r = Math.sqrt(1 - (y / 1.9) ** 2) * 1.72; cage.push(new THREE.TorusGeometry(r, .05, 6, 48).rotateX(Math.PI / 2).translate(0, y, 0)); }
    C.add(M_(merge(cage), K.gold));
    const gl = new THREE.Mesh(new THREE.SphereGeometry(1.6, 40, 28), K.glass); gl.renderOrder = 4; C.add(gl);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.9, 40, 28), coreM); C.add(core);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: MD.smokeTex ? undefined : undefined, color: 0xff7ac0, transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(6); C.add(sp);
    const lt = new THREE.PointLight(0xff5aa8, 0, 14, 1.8); C.add(lt);
    return { C, core, sp, lt }; });
  // glow halo texture for sprites
  { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,150,210,.7)'); gr.addColorStop(1, 'rgba(255,60,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = tex(c); cores.forEach(o => { o.sp.material.map = t; o.sp.material.needsUpdate = true; }); }
  // engine skirt: omni thrust collar around the main engines
  const collar = new THREE.Group(); G.add(collar); collar.position.y = .2;
  collar.add(M_(new THREE.LatheGeometry([[RR + .05, 0], [RR + 1.3, .3], [RR + 1.5, 1.6], [RR + .9, 2.6], [RR + .05, 2.8]].map(([x, y]) => new THREE.Vector2(x, y)), 128), K.gun));
  const vents = []; for (let k = 0; k < 32; k++) { const a = k * TAU / 32; vents.push(new THREE.PlaneGeometry(.35, 1.0).rotateY(a).translate(Math.sin(a) * (RR + 1.53), 1.2, Math.cos(a) * (RR + 1.53))); }
  collar.add(new THREE.Mesh(merge(vents), hot));
  // warp aura (fresnel shell)
  const auraM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { a: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 w = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-w.xyz); vY = position.y; gl_Position = projectionMatrix*w; }',
    fragmentShader: 'uniform float a; uniform float t; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.-abs(dot(vN,vV)), 5.); float s = .6+.4*sin(vY*.35 - t*6.); vec3 c = mix(vec3(1.,.25,.65), vec3(1.,.55,.15), .5+.5*sin(vY*.08+t)); gl_FragColor = vec4(c*f*s*a, 1.); }' });
  const aura = new THREE.Mesh(new THREE.CapsuleGeometry(23, 70, 16, 64), auraM); aura.position.y = 45; aura.renderOrder = 6; G.add(aura);
  G.traverse(o => { if (o.isMesh && o !== aura) o.castShadow = true; });
  const RV = { k: 0 };
  return { root: G, rings, cores, aura,
    set(k, ign, t) { // k: assemble 0..1, ign: ignition 0..1
      rings.forEach((r, i) => { const u = ease(cl(k * 3 - i * .9)); r.visible = u > 0; r.scale.setScalar(Math.max(1e-4, .3 + .7 * u)); r.position.y = HY[i] - (1 - ss(cl(k * 3 - i * .9))) * 26; r.rotation.y = t * (.35 + i * .12) * (i % 2 ? -1 : 1) * (.3 + ign * 1.7); r.rotation.x = .035 * Math.sin(t * 1.3 + i * 2) * ign; r.rotation.z = .035 * Math.cos(t * 1.1 + i) * ign; });
      const kv = ss(cl(k * 1.6 - .25)); G.children.forEach(o => { if (!rings.includes(o) && o !== aura && !cores.some(c => c.C === o) && o !== collar) { o.visible = kv > 0.01; o.scale.set(1, Math.max(1e-4, kv), 1); } });
      collar.visible = kv > .01; collar.scale.setScalar(Math.max(1e-4, .6 + .4 * kv));
      cores.forEach((c, i) => { const u = ease(cl(k * 2 - .8 - i * .08)); c.C.visible = u > 0; c.C.scale.setScalar(Math.max(1e-4, u)); const p = .55 + .45 * Math.sin(t * 7 + i * 1.7);
        c.core.scale.setScalar(.35 + .65 * ign + .08 * p * ign); c.core.rotation.set(t * .9, t * 1.3, 0); c.sp.material.opacity = ign * (.6 + .4 * p); c.sp.scale.setScalar(5 + 3 * ign * p); c.lt.intensity = 60 * ign * p; });
      band.emissiveIntensity = .25 + 1.6 * ign; rt.offset.x = -t * .12 * (1 + 3 * ign); hot.emissiveIntensity = .3 + 2.4 * ign * (.8 + .2 * Math.sin(t * 9)); coilM.emissiveIntensity = .2 + 2.2 * ign;
      auraM.uniforms.a.value = ign * .22; auraM.uniforms.t.value = t; aura.visible = ign > .01; ct.userData.draw(t); } };
}

// ======================================================= CREW DECK (YouTube) =======================================================
function nameBoardTex(names) { const [c, g] = cv(1536, 768); const T = tex(c); const draw = (t) => {
    g.fillStyle = '#05070c'; g.fillRect(0, 0, 1536, 768); g.fillStyle = '#ff1e35'; g.fillRect(0, 0, 1536, 110);
    g.font = '78px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('CREW BOARD', 768, 84);
    g.save(); g.beginPath(); g.rect(0, 120, 1536, 648); g.clip(); const cols = 4, rowH = 62, cw = 1536 / cols; const off = (t * 70) % (rowH * Math.ceil(names.length / cols));
    g.font = '40px Anton, Impact, sans-serif'; for (let i = 0; i < names.length * 2; i++) { const n = names[i % names.length]; const col = i % cols, row = Math.floor(i / cols); const y = 170 + row * rowH - off; if (y < 100 || y > 800) continue;
      g.fillStyle = i % 7 === 0 ? '#ffd23a' : '#e8f2ff'; let fs = 40; g.font = fs + 'px Anton, Impact, sans-serif'; while (g.measureText('@' + n).width > cw - 30 && fs > 18) { fs -= 2; g.font = fs + 'px Anton, Impact, sans-serif'; } g.fillText('@' + n, cw * col + cw / 2, y); }
    g.restore(); for (let y = 0; y < 768; y += 4) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 1536, 1.5); } T.needsUpdate = true; }; draw(0); T.userData.draw = draw; return T; }
function flightTex() { const [c, g] = cv(1024, 640); const T = tex(c); const draw = (t) => {
    g.fillStyle = '#03101a'; g.fillRect(0, 0, 1024, 640); g.strokeStyle = 'rgba(47,224,255,.15)'; g.lineWidth = 1; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.fillStyle = '#2fe0ff'; g.font = '46px Anton, Impact, sans-serif'; g.textAlign = 'left'; g.fillText('FLIGHT COMPUTER', 36, 66); g.fillStyle = '#ff2a3a'; g.fillRect(36, 84, 300, 6);
    const rows = [['SPEED', (0).toFixed(0) + ' KM/H', '#3dff8a'], ['ALTITUDE', '0 KM', '#2fe0ff'], ['FUEL', '5,300 L', '#ffb23a'], ['TARGET', 'MOON  384,400 KM', '#ffffff']];
    rows.forEach(([k, v, cc], i) => { const y = 170 + i * 110; g.font = '34px Anton, Impact, sans-serif'; g.fillStyle = '#7fa6c0'; g.fillText(k, 36, y); g.font = '60px Anton, Impact, sans-serif'; g.fillStyle = cc; g.fillText(v, 290, y + 8);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(290, y + 24, 680, 10); g.fillStyle = cc; g.fillRect(290, y + 24, 680 * [0, 0, .14, 0][i] + (i === 3 ? 680 * (.5 + .5 * Math.sin(t * 2)) * .02 : 0), 10); });
    g.strokeStyle = '#3dff8a'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < 300; x++) { const y = 600 - 20 * Math.sin(x * .08 + t * 6) * Math.exp(-(((x - 150) / 90) ** 2)); x ? g.lineTo(700 + x, y) : g.moveTo(700 + x, y); } g.stroke();
    if (Math.sin(t * 5) > 0) { g.fillStyle = '#ff2a3a'; g.beginPath(); g.arc(960, 56, 12, 0, TAU); g.fill(); g.fillStyle = '#ff6a7a'; g.font = '26px Anton, Impact, sans-serif'; g.fillText('PRE-LAUNCH', 790, 66); }
    T.needsUpdate = true; }; draw(0); T.userData.draw = draw; return T; }
function movieTex() { const [c, g] = cv(1024, 512); const T = tex(c); const draw = (t) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b0730'); gr.addColorStop(.6, '#2a1a5a'); gr.addColorStop(1, '#ff8a3a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    const r = rnd(9); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${.3 + .7 * r()})`; g.fillRect(r() * 1024, r() * 330, 2, 2); }
    g.fillStyle = '#d8d8e0'; g.beginPath(); g.arc(760, 140, 70, 0, TAU); g.fill(); const x = 160 + ((t * 60) % 700), y = 380 - ((t * 45) % 300);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 12, y); g.lineTo(x - 12, y); g.fill(); g.fillStyle = '#ffb23a'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x, y + 30 + 10 * Math.sin(t * 30)); g.lineTo(x + 8, y); g.fill();
    g.fillStyle = '#120a10'; g.fillRect(0, 440, 1024, 72); g.fillStyle = '#ffd23a'; g.font = '34px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('NOW SHOWING: MOVIE NIGHT IN ORBIT', 512, 488); T.needsUpdate = true; }; draw(0); T.userData.draw = draw; return T; }
function radioTex() { const [c, g] = cv(512, 256); const T = tex(c); const draw = (t) => { g.fillStyle = '#0a0f08'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3dff8a'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x < 512; x++) { const y = 128 + 50 * Math.sin(x * .05 + t * 8) * Math.sin(x * .013 + t) + 18 * Math.sin(x * .31 - t * 20); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#3dff8a'; g.font = '30px Anton, Impact, sans-serif'; g.fillText('CH 7  ·  EARTH LINK  ·  ' + (145.2 + .1 * Math.floor(t * 3 % 9)).toFixed(1) + ' MHz', 14, 36); T.needsUpdate = true; }; draw(0); T.userData.draw = draw; return T; }
function signTex(txt, bg, fg = '#fff') { const [c, g] = cv(512, 128); g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg; g.font = '72px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(txt, 256, 92); return tex(c); }
const scr = (t, w, h, ei = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: ei, roughness: .25 }));
function sofa(col) { const G = new THREE.Group(); G.add(M_(rbox(2.2, .42, .9, .12).translate(0, .3, 0), col)); G.add(M_(rbox(2.2, .7, .26, .12).translate(0, .75, -.34), col));
  for (const sx of [-1, 1]) G.add(M_(rbox(.24, .55, .9, .1).translate(sx * 1.04, .55, 0), col)); for (const sx of [-.52, .52]) G.add(M_(rbox(1.0, .14, .72, .07).translate(sx, .58, .06), K.fabric2));
  G.add(M_(merge([cylAt(-.95, .05, .35, .04, .04, .1, 8), cylAt(.95, .05, .35, .04, .04, .1, 8), cylAt(-.95, .05, -.35, .04, .04, .1, 8), cylAt(.95, .05, -.35, .04, .04, .1, 8)]), K.chrome)); return G; }
function bunk() { const G = new THREE.Group(); const fr = []; for (const x of [-1.0, 1.0]) for (const z of [-.45, .45]) fr.push(cylAt(x, 1.1, z, .045, .045, 2.2, 8));
  for (const y of [.35, 1.45]) { fr.push(boxAt(0, y, -.45, 2.0, .08, .06), boxAt(0, y, .45, 2.0, .08, .06)); } for (let k = 0; k < 5; k++) fr.push(boxAt(1.0, .7 + k * .28, .55, .05, .04, .14)); G.add(M_(merge(fr), K.chrome));
  for (const y of [.45, 1.55]) { G.add(M_(rbox(1.95, .18, .86, .06).translate(0, y, 0), K.sheet)); G.add(M_(rbox(1.3, .06, .88, .03).translate(.3, y + .1, 0), std({ color: 0xc81a2a, roughness: .9 }))); G.add(M_(rbox(.45, .14, .6, .06).translate(-.7, y + .15, 0), K.pillow)); } return G; }
function projector() { const G = new THREE.Group(); G.add(M_(merge([cylAt(0, .45, 0, .05, .05, .9, 8)].concat([0, 1, 2].map(k => beam([0, .1, 0], [Math.sin(k * TAU / 3) * .35, 0, Math.cos(k * TAU / 3) * .35], .03)))), K.chrome));
  G.add(M_(rbox(.5, .22, .42, .05).translate(0, 1.0, 0), K.white)); G.add(M_(new THREE.CylinderGeometry(.09, .11, .12, 20).rotateX(Math.PI / 2).translate(0, 1.0, .25), K.black));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(.08, 20), glow(0xfff4d8, 3)); lens.position.set(0, 1.0, .275); G.add(lens); return G; }
function speaker() { const G = new THREE.Group(); const horn = new THREE.LatheGeometry([[.06, 0], [.1, .2], [.22, .5], [.42, .75], [.46, .8]].map(([x, y]) => new THREE.Vector2(x, y)), 32); horn.rotateX(Math.PI / 2); G.add(M_(horn, K.white));
  G.add(M_(new THREE.CylinderGeometry(.14, .14, .3, 16).rotateX(Math.PI / 2).translate(0, 0, -.12), K.gun)); const ring = new THREE.TorusGeometry(.44, .025, 6, 32); ring.translate(0, 0, .8); G.add(new THREE.Mesh(ring, K.red)); return G; }
export function addCrewDeck(rocket, opts = {}) { initK(); const names = opts.names || []; const theta = opts.theta ?? 1.7, span = opts.span ?? 1.5, y0 = opts.y ?? 50, RO = RR + 6.4;
  const G = new THREE.Group(); G.position.y = y0; G.rotation.y = theta - span / 2; rocket.add(G); // local arc from angle 0..span, items placed with polar()
  const P = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];
  // deck slab (annular sector), underside frame, LED edge
  const sh = new THREE.Shape(); sh.absarc(0, 0, RO, 0, span, false); sh.absarc(0, 0, RR - .3, span, 0, true); sh.closePath();
  const slab = new THREE.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: false, curveSegments: 64 }); slab.rotateX(-Math.PI / 2); slab.rotateY(0); // shape x->x, y->-z
  const fix = (geo) => { geo.applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.PI / 2)); return geo; };
  const deck = new THREE.Mesh(fix(slab), K.deck); G.add(deck); deck.receiveShadow = true;
  const sh2 = new THREE.Shape(); sh2.absarc(0, 0, RO - .15, 0, span, false); sh2.absarc(0, 0, RR, span, 0, true); sh2.closePath();
  const top = new THREE.ExtrudeGeometry(sh2, { depth: .02, bevelEnabled: false, curveSegments: 64 }); top.rotateX(-Math.PI / 2); top.translate(0, .45, 0); G.add(new THREE.Mesh(fix(top), std({ color: 0x9aa3b2, roughness: .35, metalness: .3 })));
  const edge = []; const ec = []; for (let i = 0; i <= 64; i++) { const a = span * i / 64; ec.push(new THREE.Vector3(...P(a, RO + .02, .22))); } edge.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ec), 96, .08, 6)); G.add(new THREE.Mesh(merge(edge), K.red));
  const sup = []; for (let k = 0; k <= 6; k++) { const a = span * (k + .5) / 7.5; sup.push(beam(P(a, RO - .5, 0), P(a, RR + .2, -3.2), .2), boxAt(...P(a, RR + .3, -3.2), .6, .6, .4, a)); } G.add(M_(merge(sup), K.gun));
  // railing + glass
  const rl = [], rp = []; for (let i = 0; i <= 64; i++) rp.push(new THREE.Vector3(...P(span * i / 64, RO - .1, 1.55))); rl.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 96, .05, 6));
  for (let k = 0; k <= 28; k++) rl.push(cylAt(...P(span * k / 28, RO - .1, 1.0), .035, .035, 1.1, 6)); G.add(M_(merge(rl), K.steel));
  const gr = new THREE.CylinderGeometry(RO - .12, RO - .12, 1.0, 64, 1, true, 0, span); gr.translate(0, .98, 0); G.add(new THREE.Mesh(gr, K.glass));
  // place helper: item at arc angle a, radial distance r, facing outward
  const place = (o, a, r, rot = 0) => { o.position.set(...P(a, r, .47)); o.rotation.y = a + rot; G.add(o); return o; };
  const sec = (txt, a) => { const s = scr(signTex(txt, '#ff1e35'), 2.4, .6, .9); s.position.set(...P(a, RR + .08, 4.2)); s.rotation.y = a; G.add(s); };
  // 1) NAME BOARD (LED wall on the hull)
  const nb = nameBoardTex(names); const NB = new THREE.Group(); place(NB, span * .09, RR + .05);
  NB.add(M_(rbox(4.6, 2.6, .25, .06).translate(0, 2.25, .12), K.black)); const nbs = scr(nb, 4.35, 2.18, 1.1); nbs.position.set(0, 2.25, .26); NB.add(nbs);
  NB.add(M_(merge([boxAt(-2.2, 1.0, .2, .12, 2.0, .12), boxAt(2.2, 1.0, .2, .12, 2.0, .12)]), K.gun));
  // 2) PA SPEAKERS on the hull above the deck (captain announcements)
  const SPK = []; for (const a of [span * .2, span * .5, span * .8]) { const s = speaker(); s.scale.setScalar(.9); s.position.set(...P(a, RR + .45, 5.6)); s.rotation.y = a; s.rotateX(.35); G.add(s); SPK.push(s);
    G.add(M_(boxAt(...P(a, RR + .15, 5.6), .3, .5, .3, a), K.gun)); }
  // 3) RADIO ROOM (glass booth): desk, radio rack, mic, headset, operator chair; antenna mast + dish
  const RD = new THREE.Group(); place(RD, span * .3, RR + 2.6, 0);
  RD.add(M_(merge([boxAt(0, 2.6, 0, 3.4, .12, 2.8), boxAt(-1.68, 1.3, 0, .1, 2.6, 2.8), boxAt(1.68, 1.3, 0, .1, 2.6, 2.8)]), K.white));
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), K.glass); bg.position.set(0, 1.3, 1.4); RD.add(bg);
  RD.add(M_(rbox(2.6, .1, .8, .03).translate(0, .95, -.7), K.wood)); RD.add(M_(merge([boxAt(-1.2, .47, -.7, .08, .95, .7), boxAt(1.2, .47, -.7, .08, .95, .7)]), K.gun));
  const rack = new THREE.Group(); rack.position.set(0, 1.45, -1.05); RD.add(rack); rack.add(M_(rbox(2.4, .9, .5, .04), K.gun));
  const knobs = []; for (let i = 0; i < 9; i++) knobs.push(cylAt(-1.0 + i * .25, -.25, .26, .04, .04, .05, 12).rotateX(Math.PI / 2)); rack.add(M_(merge(knobs), K.chrome));
  const rt2 = radioTex(); const rs = scr(rt2, 1.1, .5, 1.2); rs.position.set(-.45, .12, .26); rack.add(rs); const vu = scr(signTex('ON AIR', '#ff1e35'), .6, .16, 1.6); vu.position.set(.75, .25, .26); rack.add(vu);
  const mic = new THREE.Group(); mic.position.set(.5, 1.0, -.45); RD.add(mic); mic.add(M_(merge([cylAt(0, .02, 0, .1, .12, .04, 16), beam([0, .03, 0], [0, .35, .05], .015), beam([0, .35, .05], [-.05, .5, .22], .015)]), K.chrome)); mic.add(M_(new THREE.CapsuleGeometry(.04, .1, 6, 12).rotateX(.6).translate(-.05, .54, .25), K.black));
  const hs = new THREE.Mesh(new THREE.TorusGeometry(.13, .02, 6, 20, Math.PI), K.black); hs.position.set(-.5, 1.05, -.6); hs.rotation.x = -Math.PI / 2 + .2; RD.add(hs);
  const rch = K4.crewChair(K4.rolePlate('RADIO', opts.radio || 'PM1124Studios', '#ff4a5a'), K.red); rch.position.set(0, 0, .25); rch.rotation.y = Math.PI; RD.add(rch); RD.userData.chair = rch;
  { const sg = scr(signTex('RADIO ROOM', '#111', '#ff4a5a'), 2.0, .5, 1.2); sg.position.set(0, 2.85, 1.38); RD.add(sg); }
  const mast = new THREE.Group(); mast.position.set(1.3, 2.66, -.9); RD.add(mast); const mp = [cylAt(0, 1.8, 0, .06, .1, 3.6, 10)]; for (let k = 0; k < 4; k++) mp.push(boxAt(0, 1.2 + k * .6, 0, .9 - k * .15, .04, .04)); mast.add(M_(merge(mp), K.steel));
  const dish = new THREE.Group(); dish.position.set(0, 3.7, 0); mast.add(dish); dish.add(M_(new THREE.LatheGeometry([[0, 0], [.35, .06], [.6, .2], [.62, .22]].map(([x, y]) => new THREE.Vector2(x, y)), 32).rotateX(Math.PI / 2), K.white));
  dish.add(M_(beam([0, 0, 0], [0, 0, .5], .02), K.steel)); const tipL = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), K.red); tipL.position.z = .52; dish.add(tipL);
  // 4) CINEMA LOUNGE: hull screen, projector, sofas, bunk beds
  const CN = new THREE.Group(); place(CN, span * .57, RR + .05);
  const mt = movieTex(); CN.add(M_(rbox(4.2, 2.3, .15, .05).translate(0, 2.4, .08), K.black)); const ms = scr(mt, 4.0, 2.0, 1.3); ms.position.set(0, 2.4, .17); CN.add(ms);
  { const sg = scr(signTex('CINEMA', '#111', '#ffd23a'), 1.6, .4, 1.3); sg.position.set(0, 3.8, .12); CN.add(sg); }
  const s1 = sofa(K.fabric); s1.position.set(-.9, 0, 2.6); s1.rotation.y = Math.PI + .12; CN.add(s1); const s2 = sofa(K.fabric); s2.position.set(1.4, 0, 3.1); s2.rotation.y = Math.PI - .2; CN.add(s2);
  const pj = projector(); pj.position.set(.3, 0, 4.4); pj.rotation.y = Math.PI; CN.add(pj);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const pb = new THREE.Mesh(new THREE.CylinderGeometry(1.3, .06, 4.1, 4, 1, true), beamM); pb.rotation.x = Math.PI / 2; pb.rotation.y = Math.PI / 4; pb.position.set(.15, 1.9, 2.3); pb.scale.set(1.4, 1, .8); CN.add(pb);
  const pop = new THREE.Group(); pop.position.set(.15, .45, 2.9); CN.add(pop); pop.add(M_(rbox(.7, .38, .45, .04).translate(0, .19, 0), K.wood)); pop.add(M_(cylAt(0, .5, 0, .14, .1, .22, 16), std({ color: 0xe8322c, roughness: .6 }))); pop.add(M_(new THREE.SphereGeometry(.13, 12, 8).translate(0, .63, 0), std({ color: 0xfff2c8, roughness: .9 })));
  const BK = bunk(); place(BK, span * .74, RR + 1.4, Math.PI / 2 + .15);
  { const sg = scr(signTex('RELAX ZONE', '#111', '#7fd6ff'), 1.9, .45, 1.2); sg.position.set(...P(span * .74, RR + .08, 3.4)); sg.rotation.y = span * .74; G.add(sg); }
  // 5) FLIGHT COMPUTER console
  const FC = new THREE.Group(); place(FC, span * .91, RR + 2.2, 0);
  const desk = new THREE.Shape(); desk.absarc(0, 0, 1.55, Math.PI * .15, Math.PI * .85, false); desk.absarc(0, 0, 1.05, Math.PI * .85, Math.PI * .15, true); desk.closePath();
  const dg = new THREE.ExtrudeGeometry(desk, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 32 }); dg.rotateX(Math.PI / 2); dg.translate(0, 1.0, -1.6); FC.add(M_(dg, K.white));
  FC.add(M_(merge([boxAt(-1.0, .5, -.6, .14, 1.0, .14), boxAt(1.0, .5, -.6, .14, 1.0, .14), boxAt(0, .5, -.25, .14, 1.0, .14)]), K.gun));
  const ft = flightTex(); FC.add(M_(rbox(2.7, 1.7, .12, .05).translate(0, 2.05, -.95), K.black)); const fs = scr(ft, 2.55, 1.6, 1.25); fs.position.set(0, 2.05, -.88); FC.add(fs);
  for (const sx of [-1, 1]) { const side = scr(ft, 1.0, .62, 1.0); side.position.set(sx * 1.75, 1.75, -.7); side.rotation.y = -sx * .5; FC.add(M_(rbox(1.1, .72, .08, .03).translate(sx * 1.75, 1.75, -.75).rotateY(0), K.black)); FC.add(side); }
  const keys = []; for (let i = 0; i < 16; i++) keys.push(boxAt(-.75 + (i % 8) * .21, 1.12, -.42 - Math.floor(i / 8) * .16, .16, .04, .12)); FC.add(new THREE.Mesh(merge(keys), K.cyan));
  { const sg = scr(signTex('FLIGHT COMPUTER', '#111', '#2fe0ff'), 2.2, .45, 1.2); sg.position.set(0, 3.15, -.95); FC.add(sg); }
  // deck lights
  const L = new THREE.PointLight(0xffe2c8, 30, 14, 1.6); L.position.set(...P(span * .5, RR + 3, 4)); G.add(L);
  G.traverse(o => { if (o.isMesh && o.material !== K.glass && o !== pb) o.castShadow = true; });
  const W = (o, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z));
  return { root: G, nameBoard: NB, radio: RD, cinema: CN, computer: FC, bunk: BK, speakers: SPK, W, P: (a, r, y) => G.localToWorld(new THREE.Vector3(...P(a, r, y))), span,
    tick(t) { nb.userData.draw(t); ft.userData.draw(t); mt.userData.draw(t); rt2.userData.draw(t); dish.rotation.y = .6 * Math.sin(t * .6); tipL.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 3 : .2; } };
}
