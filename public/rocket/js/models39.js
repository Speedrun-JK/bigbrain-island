// BigBrain kit v39: Rocket EP8
// YouTube: SONIC OMNIVERSE BOOSTERS (twin side boosters, glass "infinite universes" core, shock collar, Mach-diamond plume, vapor cone + sonic boom ring)
//          SUPPLY BAY (food / air / water balcony with tanks, O2 spheres, crates, pipes into the hull)
// Instagram: TELEPORTER (plinth, hex pad, 3 arched pylons + halo ring, infinity power core, console, beam + particles) and an arrival flash.
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
const { boxAt, cylAt, merge, beam } = MD;
const { cv, tex, M_ } = X;
const TAU = Math.PI * 2, RR = Z.RR;
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (c, i = 1.5) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });
const add = (o) => new THREE.MeshBasicMaterial({ color: o.color ?? 0xffffff, map: o.map || null, transparent: true, opacity: o.opacity ?? 1, blending: THREE.AdditiveBlending, depthWrite: false, side: o.side ?? THREE.DoubleSide, toneMapped: false, fog: false });
const cl = (x) => Math.min(1, Math.max(0, x)); const ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const eob = (k) => { k = cl(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function rnd(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const K = {};
function initK() { if (K.ok) return; K.ok = 1;
  K.white = phys({ color: 0xf2f4f7, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }); K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .14 });
  K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 }); K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .32, clearcoat: .4 }); K.dark = std({ color: 0x1a1d22, roughness: .6 });
  K.red = std({ color: 0xe0102c, roughness: .4, metalness: .1 }); K.redG = glow(0xff1f3c, 1.8); K.cyan = glow(0x5fe8ff, 2.0); K.amber = glow(0xffb23a, 1.8); K.green = glow(0x3dff8a, 1.6);
  K.glass = phys({ color: 0xdff2ff, transparent: true, opacity: .16, roughness: .03, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  K.grate = std({ color: 0x4a515c, metalness: .7, roughness: .45 }); K.rail = std({ color: 0xd8dde4, metalness: .8, roughness: .25 });
  K.crate = std({ color: 0xe0782a, roughness: .7 }); K.crate2 = std({ color: 0x6f7a3a, roughness: .8 }); K.cratew = std({ color: 0xd9d4c4, roughness: .75 });
  K.water = phys({ color: 0x2aa8ff, transparent: true, opacity: .72, roughness: .05, emissive: 0x0a4a88, emissiveIntensity: .5 });
  K.o2 = phys({ color: 0xe9eef4, roughness: .25, clearcoat: 1 }); K.o2cap = std({ color: 0x2f7dff, roughness: .35, metalness: .3 });
  K.igA = glow(0xff3aa8, 2.2); K.igB = glow(0xff8a2a, 2.0); K.pur = glow(0xa040ff, 2.0); }

// ---------- canvas textures ----------
function sonicSkin() { const [c, g] = cv(1024, 2048); g.fillStyle = '#f1f3f6'; g.fillRect(0, 0, 1024, 2048);
  const r = rnd(3); for (let i = 0; i < 9000; i++) { const v = 228 + r() * 22 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},.5)`; g.fillRect(r() * 1024, r() * 2048, 2, 2); }
  g.strokeStyle = 'rgba(90,98,110,.45)'; g.lineWidth = 3; for (let y = 128; y < 2048; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 2048); g.stroke(); }
  g.fillStyle = 'rgba(60,66,76,.6)'; for (let y = 128; y < 2048; y += 256) for (let x = 6; x < 1024; x += 24) { g.beginPath(); g.arc(x, y + 8, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 8, 2.4, 0, 7); g.fill(); }
  // red chevrons + stripe (front = u .5)
  g.fillStyle = '#e8102e'; g.fillRect(0, 1640, 1024, 70); g.fillRect(0, 1740, 1024, 22);
  for (let k = 0; k < 6; k++) { const y = 300 + k * 90; g.beginPath(); g.moveTo(330, y); g.lineTo(512, y + 60); g.lineTo(694, y); g.lineTo(694, y + 30); g.lineTo(512, y + 90); g.lineTo(330, y + 30); g.closePath(); g.fill(); }
  g.save(); g.translate(512, 1180); g.rotate(-Math.PI / 2); g.font = 'bold 150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16181d'; g.fillText('SONIC', 0, 0); g.restore();
  g.save(); g.translate(512 + 512, 1180); g.rotate(-Math.PI / 2); g.font = 'bold 150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16181d'; g.fillText('MACH 1+', 0, 0); g.restore();
  g.save(); g.translate(0, 1180); g.rotate(-Math.PI / 2); g.font = 'bold 150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16181d'; g.fillText('MACH 1+', 0, 0); g.restore();
  g.fillStyle = '#16181d'; g.font = 'bold 44px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('▲ NO STEP ▲', 512, 1880); g.fillText('OMNIVERSE DRIVE · YT-1', 512, 1990);
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function galaxyTex() { const W = 1024, H = 512; const [c, g] = cv(W, H); const r = rnd(11);
  g.fillStyle = '#02020a'; g.fillRect(0, 0, W, H);
  const blob = (x, y, rad, col) => { for (const dx of [-W, 0, W]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2); } };
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) blob(r() * W, r() * H, 60 + r() * 170, ['rgba(255,40,90,.32)', 'rgba(120,60,255,.30)', 'rgba(40,160,255,.30)', 'rgba(255,150,60,.22)'][i % 4]);
  // little spiral galaxies = "universes"
  for (let k = 0; k < 14; k++) { const cx = r() * W, cy = 60 + r() * (H - 120), s = 18 + r() * 30, rot = r() * 6; for (let i = 0; i < 260; i++) { const a = i * .09 + rot, d = i / 260 * s * 2.2, arm = (i % 2) * Math.PI;
      const x = cx + Math.cos(a + arm) * d, y = cy + Math.sin(a + arm) * d * .55; g.fillStyle = `rgba(255,${200 + r() * 55 | 0},${220 + r() * 35 | 0},${.5 * (1 - i / 260) + .15})`; g.fillRect(x, y, 2, 2); } blob(cx, cy, s * .7, 'rgba(255,240,220,.8)'); }
  for (let i = 0; i < 2600; i++) { const a = r(); g.fillStyle = `rgba(255,255,255,${.25 + .75 * a})`; g.fillRect(r() * W, r() * H, a > .96 ? 2.5 : 1.2, a > .96 ? 2.5 : 1.2); }
  g.globalCompositeOperation = 'source-over'; const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
function streakTex(cols) { const [c, g] = cv(64, 512); const gr = g.createLinearGradient(0, 0, 0, 512); cols.forEach(([k, s]) => gr.addColorStop(k, s)); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  const r = rnd(5); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${.3 + r() * .5})`; g.fillRect(r() * 64, r() * 512, 2 + r() * 4, 20 + r() * 80); }
  const t = tex(c); t.wrapT = THREE.RepeatWrapping; return t; }
function radialTex(inner = 'rgba(255,255,255,1)') { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); }
function ringTex() { const [c, g] = cv(512, 512); const gr = g.createRadialGradient(256, 256, 150, 256, 256, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.0)'); gr.addColorStop(.8, 'rgba(255,255,255,.9)'); gr.addColorStop(.88, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); return tex(c); }
function cloudTex() { const [c, g] = cv(512, 256); const r = rnd(21); g.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 256, rad = 10 + r() * 34; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${.18 + r() * .22})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  const t = tex(c); t.wrapS = THREE.RepeatWrapping; return t; }
function signTex(txt, sub, bg, fg = '#fff', w = 1024, h = 256) { const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${sub ? h * .46 : h * .6}px Anton, Impact, sans-serif`; g.fillText(txt, w / 2, sub ? h * .4 : h / 2);
  if (sub) { g.font = `bold ${h * .2}px Anton, Impact, sans-serif`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(sub, w / 2, h * .8); } return tex(c); }
function hexTex() { const [c, g] = cv(1024, 1024); g.fillStyle = '#12030e'; g.fillRect(0, 0, 1024, 1024); const s = 46, hh = s * Math.sqrt(3);
  const gr = g.createRadialGradient(512, 512, 0, 512, 512, 512); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(.4, '#ff3aa8'); gr.addColorStop(.8, '#a040ff'); gr.addColorStop(1, '#5a18c8');
  g.strokeStyle = gr; g.lineWidth = 7; for (let row = -1; row < 1024 / hh + 2; row++) for (let col = -1; col < 1024 / (s * 1.5) + 2; col++) { const x = col * s * 1.5, y = row * hh + (col % 2 ? hh / 2 : 0); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(x + Math.cos(a) * s * .92, y + Math.sin(a) * s * .92); } g.closePath(); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 12; for (const rr of [500, 380]) { g.beginPath(); g.arc(512, 512, rr, 0, 7); g.stroke(); }
  return tex(c); }
function consoleTex() { const [c, g] = cv(1024, 512); const draw = (t, k) => { g.fillStyle = '#060a14'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#ff3aa8'; g.lineWidth = 6; g.strokeRect(8, 8, 1008, 496);
    g.font = 'bold 64px Anton, Impact, sans-serif'; g.fillStyle = '#ff7ac8'; g.fillText('TELEPORTER  T-1', 40, 90);
    g.font = 'bold 46px Anton, Impact, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('DESTINATION:', 40, 190); g.fillStyle = (Math.sin(t * 9) > 0) ? '#ffd23a' : '#ff5a3a'; g.fillText('??? UNKNOWN ???', 380, 190);
    g.fillStyle = '#8affc8'; g.fillText('POWER: ∞', 40, 280); g.fillStyle = '#ffffff'; g.fillText('CHARGE', 40, 370);
    g.fillStyle = '#20263a'; g.fillRect(260, 330, 700, 50); const gg = g.createLinearGradient(260, 0, 960, 0); gg.addColorStop(0, '#ff3aa8'); gg.addColorStop(1, '#ffb23a'); g.fillStyle = gg; g.fillRect(260, 330, 700 * k, 50);
    g.font = '32px monospace'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('X: ERR   Y: ERR   Z: ERR', 40, 460); T.needsUpdate = true; };
  const T = tex(c); draw(0, 0); T.userData.draw = draw; return T; }

// ======================================================= SONIC OMNIVERSE BOOSTER =======================================================
export function makeSonicBooster() { initK(); const G = new THREE.Group(); const R = 3.1;
  const skin = sonicSkin(); const skinM = phys({ map: skin, roughness: .32, clearcoat: .7, clearcoatRoughness: .15 });
  // aft skirt flare + engine section
  G.add(M_(new THREE.LatheGeometry([[R * 1.22, 0], [R * 1.22, .5], [R * 1.08, 1.6], [R, 3.2], [R, 3.4]].map(([x, y]) => new THREE.Vector2(x, y)), 96), K.gun));
  const low = M_(new THREE.CylinderGeometry(R, R, 13, 96, 1, true), skinM); low.position.y = 3.4 + 6.5; skin.repeat.set(1, 1); G.add(low);
  // OMNIVERSE CORE: glass window band with galaxies inside (y 16.4 .. 24.4)
  const gt = galaxyTex(); const coreM = new THREE.MeshBasicMaterial({ map: gt, toneMapped: false, side: THREE.DoubleSide }); gt.repeat.set(1.5, 1);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(R * .84, R * .84, 7.4, 96, 1, true), coreM); core.position.y = 20.4; G.add(core);
  const glassBand = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 7.6, 96, 1, true), K.glass); glassBand.position.y = 20.4; glassBand.renderOrder = 2; G.add(glassBand);
  const ribs = []; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ribs.push(boxAt(Math.sin(a) * R * 1.0, 20.4, Math.cos(a) * R * 1.0, .32, 7.6, .32, a)); }
  ribs.push(cylAt(0, 16.5, 0, R * 1.05, R * 1.05, .5, 96), cylAt(0, 24.3, 0, R * 1.05, R * 1.05, .5, 96), cylAt(0, 16.5, 0, R * .86, R * .86, .3, 64), cylAt(0, 24.3, 0, R * .86, R * .86, .3, 64));
  G.add(M_(merge(ribs), K.chrome));
  // floating mini-universes between core and glass
  const uni = new THREE.Group(); G.add(uni); const r = rnd(9); const orbs = [];
  for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: [0xff6ab0, 0x9a7aff, 0x6fd8ff, 0xffc070][i % 4], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .9 }));
    const a = r() * TAU, y = 17.2 + r() * 6.4, d = R * (.88 + r() * .1); s.position.set(Math.sin(a) * d, y, Math.cos(a) * d); s.scale.setScalar(.35 + r() * .5); s.userData = { a, y, d, w: .4 + r() * .8 }; uni.add(s); orbs.push(s); }
  // upper body + nose (ogive) + shock collar + spike
  const up = M_(new THREE.CylinderGeometry(R, R, 10, 96, 1, true), K.white); up.position.y = 24.6 + 5; G.add(up);
  const stripe = M_(merge([cylAt(0, 27, 0, R * 1.008, R * 1.008, .6, 96, true), cylAt(0, 33.2, 0, R * 1.008, R * 1.008, .35, 96, true)]), K.red); G.add(stripe);
  const ogv = []; for (let i = 0; i <= 24; i++) { const k = i / 24; ogv.push(new THREE.Vector2(R * Math.pow(1 - k, .85) * (1 - .06 * Math.sin(k * Math.PI)), 34.6 + k * 9.5)); }
  const nose = M_(new THREE.LatheGeometry(ogv, 96), K.red); G.add(nose);
  G.add(M_(merge([cylAt(0, 34.6, 0, R * 1.03, R * 1.03, .4, 96), cylAt(0, 43.8, 0, .12, .25, 3.4, 16)]), K.chrome));
  // shock collar (Mach ring) with vanes
  const col = []; const cr = R * .62; const collarY = 39.2; col.push(new THREE.TorusGeometry(cr + .25, .16, 12, 64).rotateX(Math.PI / 2).translate(0, collarY, 0));
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6; col.push(boxAt(Math.sin(a) * (cr + .05), collarY, Math.cos(a) * (cr + .05), .1, .9, .5, a)); }
  G.add(M_(merge(col), K.chrome)); const collarGlow = new THREE.Mesh(new THREE.TorusGeometry(cr + .25, .06, 8, 64).rotateX(Math.PI / 2).translate(0, collarY - .2, 0), K.cyan); G.add(collarGlow);
  // nozzle: big bell + regen rings + inner glow
  const bell = []; for (let i = 0; i <= 14; i++) { const k = i / 14; bell.push(new THREE.Vector2(1.1 + 1.6 * Math.pow(k, 1.6), -k * 3.4)); }
  const noz = M_(new THREE.LatheGeometry(bell, 64), K.gun); noz.material = K.gun; G.add(noz); noz.material.side = THREE.DoubleSide;
  const nr = []; for (const k of [.25, .5, .75, .97]) { const rr = 1.1 + 1.6 * Math.pow(k, 1.6); nr.push(new THREE.TorusGeometry(rr + .04, .07, 8, 64).rotateX(Math.PI / 2).translate(0, -k * 3.4, 0)); } G.add(M_(merge(nr), K.steel));
  const bellIn = std({ color: 0x330a10, emissive: 0x6fc8ff, emissiveIntensity: 0, roughness: .6, side: THREE.BackSide }); const bin = new THREE.Mesh(new THREE.LatheGeometry(bell.map(v => new THREE.Vector2(v.x * .97, v.y)), 48), bellIn); G.add(bin);
  // plume: blue-white core + Mach diamonds + orange outer
  const PL = new THREE.Group(); PL.position.y = -3.4; G.add(PL);
  const st1 = streakTex([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 4.4, 30, 32, 1, true).translate(0, -15, 0), add({ map: st1, color: 0xff8a3a, opacity: .75 }));
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.9, 22, 32, 1, true).translate(0, -11, 0), add({ map: st1, color: 0xffb0d8, opacity: .75 }));
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.2, 16, 32, 1, true).translate(0, -8, 0), add({ map: st1, color: 0xbfe8ff, opacity: .95 }));
  PL.add(outer, mid, inner); const dia = []; for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xd8f2ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.y = -3.2 - k * 3.3; PL.add(s); dia.push(s); }
  const pglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xaad8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pglow.position.y = -1; PL.add(pglow);
  // vapor cone (Prandtl-Glauert cloud) around the upper body + sonic boom ring
  const ct = cloudTex(); const vap = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.15, R * 3.6, 7, 64, 1, true).translate(0, -3.5, 0), new THREE.MeshBasicMaterial({ map: ct, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  vap.position.y = 36.4; G.add(vap); G.userData.vapor = 0;
  const boom = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add({ map: ringTex(), color: 0xe8f6ff, opacity: 0 })); boom.position.y = -16.9; G.add(boom);
  const boom2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), add({ map: ringTex(), color: 0xffffff, opacity: 0 })); boom2.position.y = -6; G.add(boom2);
  G.traverse(o => { if (o.isMesh && o.material !== K.glass && !o.material.blending) { o.castShadow = true; } });
  const U = G.userData;
  U.PL = PL; U.fire = (k, t) => { PL.visible = k > .01; bellIn.emissiveIntensity = 2.6 * k; if (k <= .01) return; const fl = 1 + .06 * Math.sin(t * 47) + .04 * Math.sin(t * 31);
    outer.scale.set(fl, k * (1 + .05 * Math.sin(t * 23)), fl); mid.scale.set(fl, k, fl); inner.scale.set(1, k * (.9 + .1 * Math.sin(t * 37)), 1);
    [outer, mid, inner].forEach((m, i) => { m.material.map.offset.y = -t * (2.2 + i * .7); });
    dia.forEach((s, i) => { const kk = cl(k * 1.4 - i * .12); s.material.opacity = kk * (.85 - i * .1) * (.85 + .15 * Math.sin(t * 50 + i)); s.scale.set(2.2 - i * .15, 1.4 - i * .1, 1); s.position.y = -3.2 - i * 3.3 * (.85 + .15 * k); });
    pglow.material.opacity = k; pglow.scale.setScalar(14 * k); };
  U.boom = (u) => { // u: seconds since sonic boom (can be negative)
    const a = u > -.6 && u < 1.6 ? (u < 0 ? ss((u + .6) / .6) : 1 - ss(u / 1.6)) : 0; vap.material.opacity = .85 * a * (G.userData.vapor || 0); vap.scale.set(1 + .25 * cl(u + .6), 1 + .4 * cl(u + .6), 1 + .25 * cl(u + .6)); vap.material.map.offset.x = u * .05;
    const b = u > 0 && u < 1.4 ? u / 1.4 : -1; boom.material.opacity = b < 0 ? 0 : (1 - b) * .95; boom.scale.setScalar(b < 0 ? 1 : 6 + 120 * Math.pow(b, .6));
    boom2.material.opacity = b < 0 ? 0 : (1 - b) * .6; boom2.scale.setScalar(b < 0 ? 1 : 4 + 70 * Math.pow(b, .6)); collarGlow.material.emissiveIntensity = 2 + 6 * a; };
  U.tick = (t) => { gt.offset.x = -t * .05; core.rotation.y = t * .25; orbs.forEach(s => { const u = s.userData; const a = u.a + t * u.w; s.position.set(Math.sin(a) * u.d, u.y + .25 * Math.sin(t * 1.3 + u.a), Math.cos(a) * u.d); }); };
  U.billboard = (camQ) => { boom2.quaternion.copy(camQ); };
  U.fire(0, 0); U.boom(-9); return G; }
export function addSonicBoosters(rocket, angs = [Math.PI / 2, -Math.PI / 2]) { initK(); const out = []; const R = 3.1, D = RR + R + 1.3;
  for (const a of angs) { const g = new THREE.Group(); g.rotation.y = a; rocket.add(g); const b = makeSonicBooster(); b.position.set(0, 1.6, D); g.add(b);
    const st = []; for (const y of [7, 19.5, 31]) { st.push(beam([0, y, RR - .1], [0, y, D - R + .1], .42), beam([-.9, y - 1.2, RR - .1], [0, y, D - R + .1], .22), beam([.9, y - 1.2, RR - .1], [0, y, D - R + .1], .22)); st.push(boxAt(0, y, RR + .15, 2.2, 1.2, .5)); }
    const sm = M_(merge(st), K.gun); g.add(sm); const lamps = new THREE.Mesh(merge([7, 19.5, 31].map(y => boxAt(0, y + .8, RR + .45, .5, .12, .12))), K.redG); g.add(lamps);
    g.userData = { b, st: [sm, lamps], base: b.position.clone() }; out.push(g); }
  return { list: out, set: (k) => out.forEach((g, i) => { const kk = cl(k * 1.35 - i * .18); const e = eob(kk); const U = g.userData; U.b.position.set(U.base.x, U.base.y + (1 - e) * 30, U.base.z + (1 - e) * 10); U.b.visible = kk > 0;
      U.st.forEach(s => { s.visible = kk > .55; s.scale.setScalar(Math.max(1e-3, ss((kk - .55) / .45))); }); }),
    fire: (k, t) => out.forEach((g, i) => g.userData.b.userData.fire(k, t + i * 1.7)), boom: (u) => out.forEach(g => g.userData.b.userData.boom(u)), tick: (t) => out.forEach(g => g.userData.b.userData.tick(t)),
    bill: (q) => out.forEach(g => g.userData.b.userData.billboard(q)) }; }

// ======================================================= SUPPLY BAY (food / air / water) =======================================================
export function addSupplyBay(rocket, opts = {}) { initK(); const a0 = opts.angle ?? 1.87, y0 = opts.y ?? 55.6, credit = opts.credit || 'SamanthaFedelis-x5y';
  const G = new THREE.Group(); G.rotation.y = a0; rocket.add(G); const B = new THREE.Group(); B.position.set(0, y0, RR - .1); G.add(B); // local: x across, z outward, y up
  const Wd = 7.4, Dp = 4.6, Hh = 6.6;
  // floor grate + frame + under-truss to hull
  const fr = [boxAt(0, .1, Dp / 2, Wd, .25, Dp), boxAt(0, -.25, Dp - .1, Wd + .2, .5, .3), boxAt(-Wd / 2, -.25, Dp / 2, .3, .5, Dp), boxAt(Wd / 2, -.25, Dp / 2, .3, .5, Dp)];
  for (const x of [-Wd / 2 + .2, 0, Wd / 2 - .2]) fr.push(beam([x, -3.2, .15], [x, -.3, Dp - .25], .2));
  // roof + back columns + side frames
  fr.push(boxAt(0, Hh, Dp / 2 - .2, Wd + .4, .3, Dp + .2)); for (const x of [-Wd / 2, Wd / 2]) for (const z of [.3, Dp - .1]) fr.push(boxAt(x, Hh / 2, z, .28, Hh, .28));
  fr.push(boxAt(0, Hh - .5, Dp - .1, Wd, .3, .2));
  B.add(M_(merge(fr), K.gun));
  // railing (front + sides)
  const rl = []; for (const y of [.65, 1.2]) { rl.push(cylAt(0, y, Dp - .05, .05, .05, Wd, 10).rotateZ(Math.PI / 2).translate(0, 0, 0)); }
  const rlg = rl.map(g => g); const posts = []; for (let x = -Wd / 2; x <= Wd / 2 + .01; x += Wd / 6) posts.push(cylAt(x, .65, Dp - .05, .05, .05, 1.2, 8));
  B.add(M_(merge([...rlg.map((g, i) => { const gg = new THREE.CylinderGeometry(.05, .05, Wd, 10); gg.rotateZ(Math.PI / 2); gg.translate(0, i ? 1.2 : .65, Dp - .05); return gg; }), ...posts]), K.rail));
  // --- WATER (left): 3 glass tanks with water + caps + gauge
  const water = new THREE.Group(); B.add(water); const wx = -2.5;
  for (const [dx, dz] of [[-.75, 1.1], [.6, 1.0], [-.05, 2.5]]) { const x = wx + dx; water.add(M_(merge([cylAt(x, .55, dz, .72, .72, .4, 32), cylAt(x, 4.25, dz, .72, .72, .4, 32), cylAt(x, 4.55, dz, .3, .3, .3, 16)]), K.chrome));
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, 3.4, 32, 1, true), K.glass); gl.position.set(x, 2.4, dz); water.add(gl);
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.9, 32), K.water); wt.position.set(x, 2.2, dz); water.add(wt); }
  water.add(M_(merge([beam([wx - .75, 4.6, 1.1], [wx - .75, 4.6, .1], .09), beam([wx + .6, 4.6, 1.0], [wx + .6, 4.6, .1], .09), beam([wx - .05, 4.6, 2.5], [wx - .05, 4.6, .1], .09)]), K.steel));
  // --- AIR (middle): 4 O2 spheres in a frame
  const air = new THREE.Group(); B.add(air); const ax = .1; const sph = [], caps = [];
  for (const [dx, y, dz] of [[-.65, 1.25, 1.2], [.65, 1.25, 1.2], [-.65, 1.25, 2.8], [.65, 1.25, 2.8], [0, 3.0, 2.0]]) { sph.push(new THREE.SphereGeometry(.72, 32, 20).translate(ax + dx, y, dz)); caps.push(cylAt(ax + dx, y + .78, dz, .16, .2, .22, 16), cylAt(ax + dx, y - .74, dz, .3, .36, .2, 16)); }
  air.add(M_(merge(sph), K.o2)); air.add(M_(merge(caps), K.o2cap));
  const afr = []; for (const y of [.35, 2.15]) afr.push(boxAt(ax, y, 2.0, 2.9, .12, 3.2)); for (const [dx, dz] of [[-1.4, .45], [1.4, .45], [-1.4, 3.55], [1.4, 3.55]]) afr.push(boxAt(ax + dx, 2.0, dz, .12, 4.0, .12)); air.add(M_(merge(afr), K.steel));
  air.add(M_(merge([beam([ax, 3.8, 2.0], [ax, 4.9, .1], .1), beam([ax - .65, 2.0, 1.2], [ax - .65, 2.0, .1], .08), beam([ax + .65, 2.0, 1.2], [ax + .65, 2.0, .1], .08)]), K.chrome));
  // --- FOOD (right): shelving with crates
  const food = new THREE.Group(); B.add(food); const fx = 2.55; const shelf = [];
  for (const y of [.4, 2.0, 3.6, 5.2]) shelf.push(boxAt(fx, y, 1.9, 2.0, .12, 3.4)); for (const [dx, dz] of [[-1, .25], [1, .25], [-1, 3.55], [1, 3.55]]) shelf.push(boxAt(fx + dx, 2.8, dz, .1, 5.6, .1)); food.add(M_(merge(shelf), K.steel));
  const crates = []; const r = rnd(17); const mats = [K.crate, K.cratew, K.crate2];
  for (const y of [.46, 2.06, 3.66]) for (const dz of [.95, 2.15, 3.05]) { const s = .75 + r() * .3; const m = mats[(crates.length) % 3]; const c = new THREE.Mesh(new THREE.BoxGeometry(1.5, s * 1.1, s), m); c.position.set(fx + (r() - .5) * .2, y + s * .55, dz); c.rotation.y = (r() - .5) * .2; c.castShadow = true; food.add(c); crates.push(c); }
  // stencil labels on front crates
  const lab = (txt, col) => new THREE.MeshStandardMaterial({ map: signTex(txt, null, col, '#fff', 512, 256), roughness: .7 });
  // signs above each section + big header
  const sgn = (txt, sub, bg, x, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .25), new THREE.MeshStandardMaterial({ map: signTex(txt, sub, bg), emissive: 0xffffff, emissiveMap: signTex(txt, sub, bg), emissiveIntensity: .55, roughness: .5 })); m.position.set(x, 5.5, Dp - .02); B.add(m); return m; };
  sgn('WATER', 'H₂O · 6,000 GAL', '#0a64b8', wx, 2.3); sgn('AIR', 'O₂ · 5,000 CREW', '#2f7dff', ax, 2.3); sgn('FOOD', '∞ MEALS', '#d8601a', fx, 2.3);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.0), new THREE.MeshStandardMaterial({ map: signTex('SUPPLY BAY', null, '#c8102e', '#fff', 1024, 160), emissive: 0xffffff, emissiveMap: signTex('SUPPLY BAY', null, '#c8102e', '#fff', 1024, 160), emissiveIntensity: .7 }));
  head.position.set(0, Hh + .75, Dp - .1); B.add(head); B.add(M_(boxAt(0, Hh + .75, Dp - .25, 6.6, 1.15, .2), K.gun));
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .46), new THREE.MeshStandardMaterial({ map: signTex('@' + credit, 'IDEA BY', '#1a1216', '#fff', 1024, 180), emissive: 0xffffff, emissiveMap: signTex('@' + credit, 'IDEA BY', '#1a1216', '#fff', 1024, 180), emissiveIntensity: .5 }));
  cr.position.set(0, .95, Dp + .06); B.add(cr);
  // ceiling lights
  const lights = new THREE.Mesh(merge([-2.5, .1, 2.55].map(x => boxAt(x, Hh - .2, Dp / 2, 1.6, .08, .4))), glow(0xfff0d8, 2.2)); B.add(lights);
  const pl = new THREE.PointLight(0xfff0d8, 30, 10, 1.6); pl.position.set(0, Hh - 1, Dp / 2 + .5); B.add(pl);
  B.traverse(o => { if (o.isMesh && o.material !== K.glass) o.castShadow = true; });
  const parts = [water, air, food];
  return { root: G, B, W: (x, y, z) => B.localToWorld(new THREE.Vector3(x, y, z)),
    set: (k) => { B.visible = k > 0; B.scale.set(1, 1, Math.max(1e-3, eob(cl(k * 1.6)))); parts.forEach((p, i) => { const kk = cl(k * 1.6 - .5 - i * .25); p.visible = kk > 0; p.scale.setScalar(Math.max(1e-3, eob(kk))); });
      crates.forEach((c, i) => { const kk = cl(k * 2 - 1 - i * .05); c.visible = kk > 0; c.userData.y0 ??= c.position.y; c.position.y = c.userData.y0 + (1 - ss(kk)) * 3; }); } }; }

// ======================================================= TELEPORTER (Instagram) =======================================================
export function makeTeleporter() { initK(); const G = new THREE.Group(); const Rp = 3.2;
  // stepped plinth
  G.add(M_(new THREE.LatheGeometry([[0, 0], [Rp + 1.4, 0], [Rp + 1.4, .3], [Rp + .9, .3], [Rp + .9, .6], [Rp + .3, .6], [Rp + .3, .95], [0, .95]].map(([x, y]) => new THREE.Vector2(x, y)), 8), K.gun));
  const ht = hexTex(); const padM = std({ color: 0x110814, map: ht, emissive: 0xffffff, emissiveMap: ht, emissiveIntensity: .9, roughness: .35, metalness: .3 });
  const pad = new THREE.Mesh(new THREE.CircleGeometry(Rp, 64).rotateX(-Math.PI / 2), padM); pad.position.y = .97; G.add(pad);
  G.add(M_(new THREE.TorusGeometry(Rp + .05, .12, 10, 96).rotateX(Math.PI / 2).translate(0, .98, 0), K.chrome));
  // 6 emitters on the rim
  const em = [], emg = []; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + TAU / 12; const x = Math.sin(a) * (Rp + .55), z = Math.cos(a) * (Rp + .55); em.push(cylAt(x, 1.1, z, .22, .3, .5, 16)); emg.push(new THREE.SphereGeometry(.16, 12, 8).translate(x, 1.42, z)); }
  G.add(M_(merge(em), K.chrome)); const emM = glow(0xff3aa8, 2.5); G.add(new THREE.Mesh(merge(emg), emM));
  // 3 arched pylons to the halo ring
  const HY = 7.6, HR = 2.1; const py = [], strip = [];
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + Math.PI; const s = Math.sin(a), c = Math.cos(a);
    const crv = new THREE.CatmullRomCurve3([new THREE.Vector3(s * (Rp + .9), .6, c * (Rp + .9)), new THREE.Vector3(s * (Rp + 1.3), 3.4, c * (Rp + 1.3)), new THREE.Vector3(s * (Rp + .6), 6.2, c * (Rp + .6)), new THREE.Vector3(s * (HR + .2), HY, c * (HR + .2))]);
    py.push(new THREE.TubeGeometry(crv, 40, .34, 14)); strip.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crv.points.map(p => { const q = p.clone(); q.x -= s * .3; q.z -= c * .3; return q; })), 40, .1, 8));
    py.push(boxAt(s * (Rp + 1.0), .9, c * (Rp + 1.0), 1.3, .7, 1.3, a)); }
  G.add(M_(merge(py), K.gun)); const stripM = glow(0xff6ac8, 2.4); G.add(new THREE.Mesh(merge(strip), stripM));
  G.add(M_(merge([new THREE.TorusGeometry(HR + .2, .28, 14, 72).rotateX(Math.PI / 2).translate(0, HY, 0), new THREE.TorusGeometry(HR + .2, .14, 10, 72).rotateX(Math.PI / 2).translate(0, HY + .42, 0)]), K.chrome));
  const halo = new THREE.Mesh(new THREE.TorusGeometry(HR - .15, .1, 10, 72).rotateX(Math.PI / 2).translate(0, HY - .1, 0), glow(0xffb0e8, 3)); G.add(halo);
  // INFINITY CORE (beside the pad): glass capsule with a glowing ∞, on a base, cables to the plinth
  const CX = -(Rp + 3.4), CZ = .8; const core = new THREE.Group(); core.position.set(CX, 0, CZ); G.add(core);
  core.add(M_(merge([cylAt(0, .45, 0, 1.5, 1.7, .9, 32), cylAt(0, 4.5, 0, 1.2, 1.3, .5, 32), cylAt(0, 4.85, 0, .5, .8, .3, 24)]), K.gun));
  core.add(M_(merge([cylAt(0, .95, 0, 1.25, 1.25, .15, 32), cylAt(0, 4.2, 0, 1.25, 1.25, .15, 32)]), K.chrome));
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .4; core.add(M_(boxAt(Math.sin(a) * 1.18, 2.6, Math.cos(a) * 1.18, .12, 3.3, .12, a), K.chrome)); }
  const cg = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 3.2, 32, 1, true), K.glass); cg.position.y = 2.6; core.add(cg);
  const inf = new THREE.Group(); inf.position.y = 2.6; core.add(inf);
  const lem = new THREE.Curve(); lem.getPoint = (u) => { const t = u * TAU; const d = 1 + Math.sin(t) ** 2; return new THREE.Vector3(.85 * Math.cos(t) / d, .85 * Math.sin(t) * Math.cos(t) / d, 0); };
  const infM = glow(0xff4ab8, 3.2); inf.add(new THREE.Mesh(new THREE.TubeGeometry(lem, 160, .1, 12, true), infM));
  const infG = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xff5ab8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .7 })); infG.scale.setScalar(3.2); inf.add(infG);
  const ip = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .7), new THREE.MeshStandardMaterial({ map: signTex('∞ INFINITE POWER', null, '#2a0a24', '#ffd0ef', 1024, 256), emissive: 0xffffff, emissiveMap: signTex('∞ INFINITE POWER', null, '#2a0a24', '#ffd0ef', 1024, 256), emissiveIntensity: .6 }));
  ip.position.set(0, .45, 1.72); core.add(ip);
  // cables core -> plinth
  const cab = []; for (const dz of [-.4, 0, .4]) { const crv = new THREE.CatmullRomCurve3([new THREE.Vector3(CX + 1.4, .35, CZ + dz), new THREE.Vector3(CX + 2.4, .08, CZ + dz * 1.5), new THREE.Vector3(-(Rp + 1.2), .08, dz * 2), new THREE.Vector3(-(Rp + .6), .4, dz * 2)]); cab.push(new THREE.TubeGeometry(crv, 24, .11, 8)); }
  G.add(M_(merge(cab), K.dark));
  // console (front-right)
  const cn = new THREE.Group(); cn.position.set(Rp + 2.6, 0, 1.6); cn.rotation.y = -.9; G.add(cn);
  cn.add(M_(merge([boxAt(0, .55, 0, 1.8, 1.1, .9), boxAt(0, 1.25, -.1, 1.9, .3, 1.1)]), K.gun)); const scT = consoleTex();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .95), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false })); scr.position.set(0, 1.85, -.35); scr.rotation.x = -.35; cn.add(scr); cn.add(M_(boxAt(0, 1.85, -.42, 2.05, 1.08, .1).rotateX(-.35), K.gun));
  // steps in front
  G.add(M_(merge([boxAt(0, .15, Rp + 1.8, 2.4, .3, .9), boxAt(0, .45, Rp + 1.35, 2.4, .3, .6)]), K.steel));
  // nameplate
  const np = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .4), new THREE.MeshStandardMaterial({ map: signTex('TELEPORTER · @saravana_sai23_king', null, '#160a14', '#ffb0e0', 1024, 140), emissive: 0xffffff, emissiveMap: signTex('TELEPORTER · @saravana_sai23_king', null, '#160a14', '#ffb0e0', 1024, 140), emissiveIntensity: .6 }));
  np.position.set(0, .62, Rp + 1.06); G.add(np);
  // FX: beam column, swirl particles, flash
  const bt = streakTex([[0, 'rgba(255,255,255,0)'], [.15, 'rgba(255,255,255,.9)'], [.85, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  const beamM = add({ map: bt, color: 0xff7ad0, opacity: 0 }); const beamC = new THREE.Mesh(new THREE.CylinderGeometry(HR - .1, Rp - .3, HY - 1, 48, 1, true), beamM); beamC.position.y = .97 + (HY - 1) / 2; G.add(beamC);
  const beamM2 = add({ map: bt, color: 0xffe0f4, opacity: 0 }); const beamI = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.3, HY - 1, 32, 1, true), beamM2); beamI.position.copy(beamC.position); G.add(beamI);
  const NP = 180, pp = new Float32Array(NP * 3), seeds = []; const r = rnd(33); for (let i = 0; i < NP; i++) seeds.push([r() * TAU, .4 + r() * (Rp - .6), r(), .6 + r() * 1.4]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); const pM = new THREE.PointsMaterial({ map: radialTex(), color: 0xffb8e8, size: .35, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(pg, pM); G.add(pts);
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xffd0f0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); fl.position.y = 2.2; G.add(fl);
  const lt = new THREE.PointLight(0xff5ab8, 0, 18, 1.5); lt.position.y = 3; G.add(lt);
  G.traverse(o => { if (o.isMesh && o.material !== K.glass && !o.material.blending && o.material.type !== 'MeshBasicMaterial') o.castShadow = true; });
  const parts = [...G.children];
  const U = G.userData;
  U.set = (k) => { G.visible = k > 0; parts.forEach((p, i) => { if (p === beamC || p === beamI || p === pts || p === fl || p === lt) return; const kk = cl(k * 1.5 - (i / parts.length) * .5); p.visible = kk > 0; p.scale.setScalar(Math.max(1e-3, eob(kk))); }); };
  U.fx = (charge, beam, flash, t) => { // charge 0..1 (spin-up), beam 0..1 (column), flash 0..1
    padM.emissiveIntensity = .7 + 1.6 * charge + .3 * Math.sin(t * 8) * charge; emM.emissiveIntensity = 2 + 4 * charge * (.6 + .4 * Math.sin(t * 20)); stripM.emissiveIntensity = 2 + 3 * charge; halo.material.emissiveIntensity = 3 + 6 * beam;
    beamM.opacity = .55 * beam; beamM2.opacity = .8 * beam; bt.offset.y = -t * 1.6; beamC.scale.set(1 + .03 * Math.sin(t * 30), 1, 1 + .03 * Math.sin(t * 30));
    pM.opacity = Math.max(charge * .6, beam); for (let i = 0; i < NP; i++) { const [a0, rr, h0, sp] = seeds[i]; const a = a0 + t * sp * (1 + 2 * beam); const h = ((h0 + t * .35 * sp * (.3 + beam)) % 1); const rad = rr * (1 - .5 * h * beam);
      pp.set([Math.sin(a) * rad, 1.0 + h * (HY - 1.2), Math.cos(a) * rad], i * 3); } pg.attributes.position.needsUpdate = true;
    fl.material.opacity = flash; fl.scale.setScalar(4 + 16 * flash); lt.intensity = 40 * charge + 160 * beam + 400 * flash; };
  U.tick = (t, k = 1) => { inf.rotation.y = t * .9; inf.rotation.x = .25 * Math.sin(t * .7); infM.emissiveIntensity = 2.6 + .8 * Math.sin(t * 5); infG.material.opacity = .5 + .25 * Math.sin(t * 5); scT.userData.draw(t, k); };
  U.fx(0, 0, 0, 0); return G; }
// arrival flash (somewhere unexpected)
export function makeArrival() { const G = new THREE.Group(); const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xffc8ee, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); fl.position.y = 1.2; G.add(fl);
  const bt = streakTex([[0, 'rgba(255,255,255,0)'], [.2, 'rgba(255,255,255,.9)'], [.8, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.2, 5, 32, 1, true), add({ map: bt, color: 0xff8ad8, opacity: 0 })); col.position.y = 2.5; G.add(col);
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add({ map: ringTex(), color: 0xff9ad8, opacity: 0 })); ring.position.y = .62; G.add(ring);
  const lt = new THREE.PointLight(0xff6ac0, 0, 14, 1.5); lt.position.y = 2; G.add(lt);
  G.userData.set = (u, t) => { const a = u < 0 ? 0 : u < .15 ? u / .15 : Math.max(0, 1 - (u - .15) / .7); fl.material.opacity = a; fl.scale.setScalar(3 + 8 * a); col.material.opacity = .8 * a; col.material.map.offset.y = -t * 2;
    const b = u < 0 || u > 1 ? -1 : u; ring.material.opacity = b < 0 ? 0 : (1 - b) * .9; ring.scale.setScalar(b < 0 ? 1 : 1 + 9 * b); lt.intensity = 120 * a; };
  G.userData.set(-1, 0); return G; }

// ======================================================= EP9 =======================================================
function superSkin() { const [c, g] = cv(1024, 2048); g.fillStyle = '#23272e'; g.fillRect(0, 0, 1024, 2048);
  const r = rnd(41); for (let i = 0; i < 12000; i++) { const v = 30 + r() * 22 | 0; g.fillStyle = `rgba(${v},${v + 2},${v + 6},.6)`; g.fillRect(r() * 1024, r() * 2048, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; for (let y = 160; y < 2048; y += 220) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 2048); g.stroke(); }
  g.fillStyle = '#e8102e'; g.fillRect(0, 120, 1024, 60); g.fillRect(0, 1880, 1024, 90); g.fillStyle = '#f2f2f2'; g.fillRect(0, 200, 1024, 14); g.fillRect(0, 1860, 1024, 12);
  g.save(); g.translate(512, 1030); g.rotate(-Math.PI / 2); g.font = 'bold 190px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f4f4f4'; g.fillText('SUPER BOOSTER', 0, 0); g.restore();
  g.save(); g.translate(0, 1030); g.rotate(-Math.PI / 2); g.font = 'bold 120px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8102e'; g.fillText('▶ YT-SB1', 0, 0); g.restore();
  g.fillStyle = '#ffffff'; g.font = 'bold 40px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('IDEA BY @iks_kir', 512, 1990); const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function makePlumeLite(col = 0xff8a3a, len = 34, r0 = 2.6) { const P = new THREE.Group(); const st1 = streakTex([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r0 * 1.8, len, 32, 1, true).translate(0, -len / 2, 0), add({ map: st1, color: col, opacity: .75 }));
  const i = new THREE.Mesh(new THREE.CylinderGeometry(r0 * .75, r0 * .5, len * .55, 32, 1, true).translate(0, -len * .27, 0), add({ map: st1, color: 0xfff0c8, opacity: .95 }));
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: 0xffb070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gl.position.y = -1; P.add(o, i, gl);
  P.userData.set = (k, t) => { P.visible = k > .01; if (!P.visible) return; const f = 1 + .06 * Math.sin(t * 43); o.scale.set(f, k * (1 + .06 * Math.sin(t * 21)), f); i.scale.set(1, k, 1); st1.offset.y = -t * 2.6; gl.material.opacity = k; gl.scale.setScalar(r0 * 5 * k); }; P.userData.set(0, 0); return P; }
export function addSuperBooster(rocket, ang = Math.PI) { initK(); const R = 4.2, D = RR + R + 1.6; const g = new THREE.Group(); g.rotation.y = ang; rocket.add(g); const B = new THREE.Group(); B.position.set(0, 1.0, D); g.add(B);
  const sk = superSkin(); const skM = phys({ map: sk, roughness: .45, metalness: .35, clearcoat: .5 });
  B.add(M_(new THREE.LatheGeometry([[R * 1.25, 0], [R * 1.25, .6], [R * 1.05, 2.2], [R, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)), 96), K.gun));
  const body = M_(new THREE.CylinderGeometry(R, R, 40, 96, 1, true), skM); body.position.y = 23.6; B.add(body);
  const ogv = []; for (let i = 0; i <= 24; i++) { const k = i / 24; ogv.push(new THREE.Vector2(R * Math.pow(1 - k, .7), 43.6 + k * 9)); } B.add(M_(new THREE.LatheGeometry(ogv, 96), K.red));
  B.add(M_(merge([cylAt(0, 43.6, 0, R * 1.03, R * 1.03, .5, 96), cylAt(0, 3.8, 0, R * 1.03, R * 1.03, .5, 96), cylAt(0, 52.4, 0, .1, .35, 3, 12)]), K.chrome));
  // 4 grid fins near the top
  const gf = []; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; const x = Math.sin(a) * (R + 1.1), z = Math.cos(a) * (R + 1.1); const f = new THREE.Group();
    for (let i = -2; i <= 2; i++) { gf.push(boxAt(0, 40 + i * .45, 0, 2.2, .06, .5).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(x, 0, z)); gf.push(boxAt(i * .45, 40, 0, .06, 2.0, .5).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(x, 0, z)); }
    gf.push(boxAt(0, 40, 0, 2.3, 2.1, .12).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(Math.sin(a) * (R + .05), 0, Math.cos(a) * (R + .05)).scale(1, 1, 1)); }
  B.add(M_(merge(gf), K.steel));
  // 3 engine bells + plumes
  const plumes = []; const bellM = K.gun; const inM = std({ color: 0x220806, emissive: 0xff8a3a, emissiveIntensity: 0, side: THREE.BackSide });
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; const x = Math.sin(a) * 1.9, z = Math.cos(a) * 1.9; const bell = []; for (let i = 0; i <= 12; i++) { const u = i / 12; bell.push(new THREE.Vector2(.7 + 1.0 * Math.pow(u, 1.5), -u * 3.2)); }
    const bg = new THREE.LatheGeometry(bell, 48); bg.translate(x, 0, z); B.add(M_(bg, bellM)); const ig = new THREE.LatheGeometry(bell.map(v => new THREE.Vector2(v.x * .96, v.y)), 32); ig.translate(x, 0, z); B.add(new THREE.Mesh(ig, inM));
    const p = makePlumeLite(0xff8a3a, 34, 1.6); p.position.set(x, -3.2, z); B.add(p); plumes.push(p); }
  // struts
  const st = []; for (const y of [8, 24, 38]) { st.push(beam([0, y, RR - .1], [0, y, D - R + .1], .5), beam([-1.2, y - 1.5, RR - .1], [0, y, D - R + .1], .26), beam([1.2, y - 1.5, RR - .1], [0, y, D - R + .1], .26), boxAt(0, y, RR + .2, 2.6, 1.4, .6)); }
  const sm = M_(merge(st), K.gun); g.add(sm); B.traverse(o => { if (o.isMesh && !o.material.blending) o.castShadow = true; });
  const base = B.position.clone();
  return { g, B, set: (k) => { const e = eob(cl(k)); B.visible = k > 0; B.position.set(base.x, base.y - (1 - e) * 50, base.z + (1 - e) * 4); sm.visible = k > .6; sm.scale.setScalar(Math.max(1e-3, ss((k - .6) / .4))); },
    fire: (k, t) => { inM.emissiveIntensity = 3 * k; plumes.forEach((p, i) => p.userData.set(k, t + i * 1.3)); } }; }
function podTex() { const [c, g] = cv(1024, 512); g.fillStyle = '#eef1f5'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ff6a00'; g.fillRect(0, 330, 1024, 50); g.fillStyle = '#e8102e'; g.fillRect(0, 395, 1024, 16);
  g.fillStyle = '#16181d'; g.font = 'bold 84px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('ESCAPE POD XL', 256, 300); g.fillText('ESCAPE POD XL', 768, 300);
  g.font = 'bold 34px Anton, Impact, sans-serif'; g.fillText('CAPACITY 500 · @iks_kir', 256, 470); g.fillText('PULL ▸ EJECT', 768, 470); g.strokeStyle = 'rgba(60,66,76,.5)'; g.lineWidth = 3; for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function addEscapePodXL(rocket, ang = Math.PI, y0 = 62) { initK(); const g = new THREE.Group(); g.rotation.y = ang; rocket.add(g); const P = new THREE.Group(); const D = RR + 8.2; P.position.set(0, y0, D); P.scale.setScalar(1.5); g.add(P);
  // capsule (Apollo-like cone) axis vertical, heat shield down
  const prof = [[0, -.6], [3.6, -.3], [4.1, .1], [4.1, .6], [3.4, 2.4], [2.2, 5.0], [1.4, 6.4], [1.2, 6.8], [0, 6.9]].map(([x, y]) => new THREE.Vector2(x, y)); const pt = podTex();
  P.add(M_(new THREE.LatheGeometry(prof, 96), phys({ map: pt, roughness: .3, clearcoat: .8 })));
  P.add(M_(new THREE.CylinderGeometry(3.7, 3.2, .7, 96).translate(0, -.8, 0), std({ color: 0x5a3a24, roughness: .9 })));
  P.add(M_(merge([new THREE.TorusGeometry(4.1, .14, 10, 96).rotateX(Math.PI / 2).translate(0, .35, 0), cylAt(0, 7.0, 0, 1.25, 1.25, .3, 48)]), K.chrome));
  // windows ring
  const wins = []; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; wins.push(new THREE.CircleGeometry(.42, 24).translate(0, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationX(-.42)).applyMatrix4(new THREE.Matrix4().makeRotationY(a)).translate(Math.sin(a) * 3.55, 2.6, Math.cos(a) * 3.55)); }
  P.add(new THREE.Mesh(merge(wins), glow(0xffd9a0, 1.4)));
  // launch escape tower on top
  const tw = [cylAt(0, 9.2, 0, .9, 1.2, 3.6, 24), cylAt(0, 12.4, 0, .3, .9, 2.8, 24)]; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; tw.push(cylAt(Math.sin(a) * 1.0, 8.0, Math.cos(a) * 1.0, .25, .32, .9, 12)); }
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .78; tw.push(beam([Math.sin(a) * 1.2, 7.0, Math.cos(a) * 1.2], [Math.sin(a) * .7, 9.2, Math.cos(a) * .7], .09)); }
  P.add(M_(merge(tw), K.red)); const bl = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8).translate(0, 13.9, 0), K.redG); P.add(bl);
  // hatch facing camera side (+x local) and docking tunnel to the hull
  const h = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.0, .2), K.gun); h.position.set(0, 2.7, 3.85); h.rotation.x = -.42; P.add(h);
  g.add(M_(merge([cylAt(0, y0 + 2.2, RR + 1.0, 1.2, 1.2, 2.8, 32).rotateX(Math.PI / 2).translate(0, y0 + 2.2 - (y0 + 2.2) * 0, 0), boxAt(0, y0 + .2, RR + 2.2, 1.6, .4, 4.4)].map(gg => gg)), K.steel));
  const tunnel = g.children[g.children.length - 1]; tunnel.geometry = merge([new THREE.CylinderGeometry(1.5, 1.5, 4.2, 32).rotateX(Math.PI / 2).translate(0, y0 + 3.6, RR + 1.9), boxAt(0, y0 - .6, RR + 2.8, 1.2, .4, 5.6), new THREE.TorusGeometry(1.6, .18, 8, 32).translate(0, y0 + 3.6, RR + .3)]);
  P.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const base = P.position.clone();
  return { g, P, set: (k) => { const e = eob(cl(k)); P.visible = k > 0; tunnel.visible = k > .7; P.position.set(base.x, base.y + (1 - e) * 26, base.z + (1 - e) * 14); P.rotation.y = (1 - e) * 2.4; } }; }
export function addSharpNose(rocket, y0 = Z.Y_TOP, R0 = RR + .25) { initK(); const G = new THREE.Group(); G.position.y = y0; rocket.add(G); const H = 30;
  const prof = (y) => R0 * Math.pow(Math.max(0, 1 - y / H), 1.35);
  const pts = []; for (let i = 0; i <= 60; i++) { const y = H * i / 60; pts.push(new THREE.Vector2(Math.max(.02, prof(y)), y)); }
  const [c, g] = cv(1024, 1024); const gr = g.createLinearGradient(0, 1024, 0, 0); gr.addColorStop(0, '#f6f6f8'); gr.addColorStop(1, '#f6f6f8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const ig = g.createLinearGradient(0, 0, 1024, 0); ig.addColorStop(0, '#feda75'); ig.addColorStop(.3, '#fa7e1e'); ig.addColorStop(.6, '#d62976'); ig.addColorStop(1, '#962fbf');
  g.fillStyle = ig; g.fillRect(0, 900, 1024, 60); g.fillRect(0, 990, 1024, 20); g.save(); g.translate(512, 0); for (let k = -1; k <= 1; k += 2) { g.beginPath(); g.moveTo(k * 60, 880); g.lineTo(0, 420); g.lineTo(k * 20, 880); g.closePath(); g.fill(); } g.restore();
  g.fillStyle = '#16181d'; g.font = 'bold 54px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('AERO-1 · @veo_fdx.44', 512, 860);
  g.strokeStyle = 'rgba(80,86,96,.35)'; g.lineWidth = 3; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 1024); g.lineTo(512 + (x - 512) * .02, 0); g.stroke(); }
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace;
  const cone = M_(new THREE.LatheGeometry(pts, 128), phys({ map: t, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 })); G.add(cone);
  G.add(M_(merge([new THREE.TorusGeometry(R0 + .05, .4, 12, 128).rotateX(Math.PI / 2).translate(0, .25, 0)]), K.chrome));
  const tip = M_(new THREE.LatheGeometry([[0, 0], [.45, 0], [.25, 3], [.08, 7], [0, 7.6]].map(([x, y]) => new THREE.Vector2(x, y)), 32).translate(0, H - 1.2, 0), K.chrome); G.add(tip);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), K.redG); bl.position.y = H + 6.2; G.add(bl);
  // airflow streamlines (shown during reveal)
  const fl = []; const flM = add({ color: 0xbfe6ff, opacity: 0 }); for (let k = 0; k < 14; k++) { const a = k * TAU / 14; const cv3 = []; for (let i = 0; i <= 40; i++) { const y = H + 8 - i * (H + 16) / 40; const r = (y > H ? .2 : prof(Math.max(0, y)) ) + 1.2 + Math.max(0, -y) * .15; cv3.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)); }
    fl.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cv3), 60, .07, 4)); }
  const flow = new THREE.Mesh(merge(fl), flM); G.add(flow);
  G.traverse(o => { if (o.isMesh && o !== flow) o.castShadow = true; });
  return { G, set: (k) => { const e = eob(cl(k)); G.visible = k > 0; G.position.y = y0 + (1 - e) * 40; G.scale.setScalar(Math.max(1e-3, .6 + .4 * e)); }, flow: (a, t) => { flow.visible = a > 0; flM.opacity = .35 * a * (.8 + .2 * Math.sin(t * 9)); } }; }
