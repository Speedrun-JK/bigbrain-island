// BigBrain kit v34: Rocket EP4 — landing gear (4 legs, telescoping struts, levelling foot pads),
// console lounge for the arcade (wall TV with live open-world game, next-gen console, controllers, sofa),
// MISSION CONTROL balcony (scientist lab bench + engineer console, named crew chairs),
// turret gunner pod (named chair, joysticks, glass canopy), square launch pad with floodlights + propellant tanks.
import * as THREE from 'three';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
import * as Q from './models33.js';
const { boxAt, cylAt, merge, beam } = MD;
const { cv, tex, M_, rbox, balcony, initSM, SM } = X;
const TAU = Math.PI * 2, RR = Z.RR;
const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const K = {};
const std = (o) => new THREE.MeshStandardMaterial(o), phys = (o) => new THREE.MeshPhysicalMaterial(o);
const glow = (c, i = 1.5) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: .4 });
function initK() { if (K.ok) return; K.ok = 1; initSM();
  K.white = phys({ color: 0xf1f3f6, roughness: .3, clearcoat: 1, clearcoatRoughness: .15 });
  K.carbon = phys({ color: 0x1c2027, roughness: .38, metalness: .45, clearcoat: .6 });
  K.gun = phys({ color: 0x2b3038, metalness: .85, roughness: .3, clearcoat: .4 });
  K.chrome = std({ color: 0xe8ecf2, metalness: 1, roughness: .1 });
  K.steel = std({ color: 0xa9b0ba, metalness: .9, roughness: .3 });
  K.orange = std({ color: 0xff7a1a, roughness: .45 });
  K.black = phys({ color: 0x14161b, roughness: .4, clearcoat: .5 });
  K.rubber = std({ color: 0x18191c, roughness: .9 });
  K.velvet = std({ color: 0x3a1f6e, roughness: .95 }); K.velvet2 = std({ color: 0x2c1656, roughness: .95 });
  K.wood = std({ color: 0x2a1d16, roughness: .55 });
  K.labTop = phys({ color: 0xf6f7f9, roughness: .2, clearcoat: 1 });
  K.glass = phys({ color: 0xcfeaff, transparent: true, opacity: .22, roughness: .03, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  K.cyan = glow(0x2fe0ff, 1.8); K.blue = glow(0x3a7bff, 1.8); K.green = glow(0x40ff8a, 1.6); K.pink = glow(0xff3aa8, 1.6); K.amber = glow(0xffb23a, 1.6); K.red = glow(0xff3a3a, 2); K.purple = glow(0xb44dff, 1.6);
  K.yellow = std({ color: 0xffc21a, roughness: .55 });
}
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const scr = (t, w, h, ei = 1) => { const m = std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: ei, roughness: .25 }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); };
// role name plate (front + back usable)
export function rolePlate(role, user, col = '#7fd6ff') { const [c, g] = cv(512, 192); g.fillStyle = '#0f141c'; g.fillRect(0, 0, 512, 192); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(6, 6, 500, 180);
  g.textAlign = 'center'; g.font = '60px Anton, Impact, sans-serif'; g.fillStyle = col; g.fillText(role, 256, 78);
  let fs = 54; const nm = '@' + user; g.font = fs + 'px Anton, Impact, sans-serif'; while (g.measureText(nm).width > 470 && fs > 26) { fs -= 2; g.font = fs + 'px Anton, Impact, sans-serif'; }
  g.fillStyle = '#fff'; g.fillText(nm, 256, 152); return tex(c); }
const plateMesh = (t, w = .62, h = .23) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .6, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 })); return m; };
// modern crew swivel chair facing -z (desk side); back faces +z with name plate
export function crewChair(plateT, accent) { initK(); const G = new THREE.Group();
  const base = []; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; base.push(beam([0, .1, 0], [Math.sin(a) * .34, .05, Math.cos(a) * .34], .035)); }
  G.add(M_(merge(base), K.black)); const wh = []; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; wh.push(new THREE.SphereGeometry(.045, 10, 8).translate(Math.sin(a) * .34, .045, Math.cos(a) * .34)); } G.add(M_(merge(wh), K.rubber));
  G.add(M_(merge([cylAt(0, .27, 0, .035, .035, .34, 12), cylAt(0, .14, 0, .06, .06, .1, 12)]), K.chrome));
  const seat = rbox(.52, .1, .5, .045); seat.translate(0, .48, 0); G.add(M_(seat, K.carbon));
  const cush = rbox(.46, .05, .44, .04); cush.translate(0, .54, 0); G.add(M_(cush, K.black));
  const bk = new THREE.Group(); bk.position.set(0, .55, .22); bk.rotation.x = -.12; G.add(bk);
  const b1 = rbox(.5, .7, .08, .06); b1.translate(0, .38, 0); bk.add(M_(b1, K.carbon)); const b2 = rbox(.42, .6, .03, .04); b2.translate(0, .38, -.05); bk.add(M_(b2, K.black));
  const hr = rbox(.3, .14, .08, .05); hr.translate(0, .82, 0); bk.add(M_(hr, K.carbon));
  bk.add(new THREE.Mesh(boxAt(0, .38, .041, .06, .62, .005), accent));
  const pl = plateMesh(plateT, .42, .155); pl.position.set(0, .5, .046); bk.add(pl);
  for (const s of [-1, 1]) { G.add(M_(merge([boxAt(s * .28, .62, .02, .04, .16, .04), boxAt(s * .28, .71, -.02, .07, .03, .3)]), K.black)); }
  return G; }
// ======================= LANDING GEAR =======================
export function addLandingGear(rocket) { initK(); const legs = []; const L = 14, HY = 12, AY = 5.0, SP = 7.2;
  for (const a of [0.70, -0.70, 2.62, -2.62]) { const g = new THREE.Group(); g.rotation.y = a; rocket.add(g);
    // hull fairings: hinge block + strut anchor
    g.add(M_(merge([rbox(2.6, 1.8, .8, .18).translate(0, HY, RR + .2), rbox(1.5, 1.1, .7, .14).translate(0, AY, RR + .2)]), K.carbon));
    g.add(M_(merge([cylAt(0, 0, 0, .28, .28, 2.8, 16).rotateZ(Math.PI / 2).translate(0, HY, RR + .6), cylAt(0, 0, 0, .22, .22, 1.7, 16).rotateZ(Math.PI / 2).translate(0, AY, RR + .55)]), K.chrome));
    const piv = new THREE.Group(); piv.position.set(0, HY, RR + .6); g.add(piv);
    // leg: tapered beam, carbon body + white outer skin + orange tip band + dark channel + bolts
    const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(.55, L); sh.lineTo(-.55, L); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 3 }); lg.translate(0, 0, -.3); piv.add(M_(lg, K.carbon));
    const ch = new THREE.Shape(); ch.moveTo(-.62, 1.0); ch.lineTo(.62, 1.0); ch.lineTo(.3, L - 1.6); ch.lineTo(-.3, L - 1.6); ch.closePath();
    piv.add(M_(new THREE.ExtrudeGeometry(ch, { depth: .06, bevelEnabled: false }).translate(0, 0, .38), K.white));
    piv.add(new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-.72, L - 1.4); s.lineTo(.72, L - 1.4); s.lineTo(.68, L - .8); s.lineTo(-.68, L - .8); s.closePath(); return s; })(), { depth: .84, bevelEnabled: false }).translate(0, 0, -.42), K.orange));
    const bolts = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bolts.push(cylAt(0, 0, 0, .06, .06, .05, 8).rotateX(Math.PI / 2).translate(s * (.78 - i * .045), 1.2 + i * 1.9, .44)); piv.add(M_(merge(bolts), K.chrome));
    piv.add(M_(cylAt(0, 0, 0, .42, .42, 2.2, 20).rotateZ(Math.PI / 2), K.gun));
    // foot: ball joint + levelling pad
    const foot = new THREE.Group(); foot.position.set(0, L, 0); piv.add(foot); foot.add(M_(new THREE.SphereGeometry(.48, 20, 14), K.chrome));
    const pad = new THREE.Group(); foot.add(pad); pad.add(M_(merge([cylAt(0, -.7, 0, 1.7, 1.95, .4, 40), cylAt(0, -.4, 0, .7, 1.2, .36, 32)]), K.gun)); pad.add(M_(cylAt(0, -.92, 0, 1.96, 1.96, .06, 40), K.rubber));
    pad.add(new THREE.Mesh(cylAt(0, -.5, 0, 1.72, 1.72, .08, 40, true), K.orange));
    // telescoping strut: outer tube at hull anchor, chrome rod from leg
    const outer = new THREE.Group(), rod = new THREE.Group(); g.add(outer, rod);
    outer.add(M_(merge([cylAt(0, 3.5, 0, .34, .4, 7, 20), cylAt(0, 7.0, 0, .42, .42, .3, 20)]), K.gun)); outer.add(new THREE.Mesh(cylAt(0, 1.5, 0, .405, .405, .35, 20, true), K.orange));
    rod.add(M_(cylAt(0, 3.65, 0, .22, .22, 7.3, 16), K.chrome)); rod.add(M_(cylAt(0, .12, 0, .36, .36, .4, 16), K.gun));
    const A = new THREE.Vector3(0, AY, RR + .7); legs.push({ g, piv, foot, pad, outer, rod, A }); }
  const up = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), d = new THREE.Vector3();
  const set = (k) => { const th = 2.06 * k; for (const l of legs) { l.piv.rotation.x = th; l.pad.rotation.x = -th;
      P.set(0, SP, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), th).add(l.piv.position);
      d.copy(P).sub(l.A).normalize(); l.outer.position.copy(l.A); l.outer.quaternion.setFromUnitVectors(up, d); l.rod.position.copy(P); l.rod.quaternion.setFromUnitVectors(up, d.clone().negate()); } };
  set(1); return { legs, set }; }
// ======================= CONSOLE LOUNGE (arcade) =======================
function gameTex() { const [c, g] = cv(1024, 576); const draw = (t) => {
    const sky = g.createLinearGradient(0, 0, 0, 330); sky.addColorStop(0, '#2a1a5e'); sky.addColorStop(.55, '#ff6a5a'); sky.addColorStop(1, '#ffb070'); g.fillStyle = sky; g.fillRect(0, 0, 1024, 576);
    g.fillStyle = '#ffd890'; g.beginPath(); g.arc(760, 250, 70, 0, 6.3); g.fill();
    const R = rnd(7); for (let L = 0; L < 3; L++) { const sp = [8, 20, 45][L], col = ['#5a3a7a', '#3a2550', '#1e1430'][L]; g.fillStyle = col;
      for (let i = 0; i < 26; i++) { const w = 30 + R() * 60, h = 60 + R() * (120 + L * 60); const x = ((i * 60 - t * sp) % 1560 + 1560) % 1560 - 260; g.fillRect(x, 330 - h + L * 10, w, h + 20);
        if (L === 2) { g.fillStyle = 'rgba(255,214,120,.85)'; for (let y = 330 - h + 18; y < 330; y += 16) for (let xx = x + 6; xx < x + w - 6; xx += 12) if (R() > .45) g.fillRect(xx, y, 5, 7); g.fillStyle = col; } } }
    // palms
    g.strokeStyle = '#120a1c'; g.fillStyle = '#120a1c'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { const x = ((i * 210 - t * 140) % 1260 + 1260) % 1260 - 120; g.beginPath(); g.moveTo(x, 360); g.quadraticCurveTo(x + 12, 280, x + 4, 220); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 4 + Math.cos(k) * 30, 222 + Math.sin(k) * 10, 34, 8, k, 0, 6.3); g.fill(); } }
    // road + lane marks
    g.fillStyle = '#2a2a33'; g.beginPath(); g.moveTo(0, 576); g.lineTo(380, 340); g.lineTo(644, 340); g.lineTo(1024, 576); g.fill();
    g.fillStyle = '#f4f0e0'; for (let i = 0; i < 8; i++) { const k = ((i / 8 + t * .9) % 1); const y = 340 + k * k * 236, w = 4 + 18 * k, h = 6 + 30 * k * k; g.fillRect(512 - w / 2, y, w, h); }
    // sports car (rear view)
    const cx = 512 + Math.sin(t * 1.3) * 60, cy = 470; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, cy + 58, 120, 14, 0, 0, 6.3); g.fill();
    g.fillStyle = '#e8322c'; g.beginPath(); g.moveTo(cx - 120, cy + 50); g.lineTo(cx - 110, cy + 5); g.lineTo(cx - 70, cy - 30); g.lineTo(cx + 70, cy - 30); g.lineTo(cx + 110, cy + 5); g.lineTo(cx + 120, cy + 50); g.fill();
    g.fillStyle = '#1a1d24'; g.fillRect(cx - 58, cy - 24, 116, 26); g.fillStyle = '#ff3030'; g.fillRect(cx - 108, cy + 14, 52, 10); g.fillRect(cx + 56, cy + 14, 52, 10); g.fillStyle = '#111'; g.fillRect(cx - 118, cy + 40, 34, 20); g.fillRect(cx + 84, cy + 40, 34, 20);
    // HUD: minimap, money, stars (generic)
    g.fillStyle = 'rgba(10,12,18,.75)'; g.beginPath(); g.arc(90, 486, 70, 0, 6.3); g.fill(); g.strokeStyle = '#7fe0ff'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#8a8a98'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 470); g.lineTo(140, 500); g.moveTo(90, 420); g.lineTo(80, 550); g.stroke();
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(90, 476); g.lineTo(82, 496); g.lineTo(98, 496); g.fill();
    g.font = '44px Anton, Impact, sans-serif'; g.textAlign = 'right'; g.fillStyle = '#7dff9a'; g.fillText('$' + (1048576 + Math.floor(t * 731)).toLocaleString('en-US'), 1000, 60);
    g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = 990 - i * 38; g.globalAlpha = i < 3 ? 1 : .3; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(an) * r, 92 + Math.sin(an) * r); } g.fill(); } g.globalAlpha = 1;
    g.font = '30px Anton, Impact, sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(Math.round(160 + 30 * Math.sin(t)) + ' KM/H', 1000, 556); g.textAlign = 'left'; };
  draw(0); const t = tex(c); t.userData = { draw: (tt) => { draw(tt); t.needsUpdate = true; } }; return t; }
function controller(col) { const G = new THREE.Group(); const b = rbox(.17, .045, .085, .02); G.add(M_(b, col));
  for (const s of [-1, 1]) G.add(M_(new THREE.CapsuleGeometry(.03, .07, 4, 10).rotateX(Math.PI / 2 - .35).rotateY(s * .25).translate(s * .065, -.012, .05), col));
  G.add(M_(merge([cylAt(-.035, .03, .01, .014, .014, .025, 10), cylAt(.035, .03, -.012, .014, .014, .025, 10)]), K.black));
  G.add(new THREE.Mesh(boxAt(0, .024, -.03, .05, .004, .012), K.blue)); return G; }
export function makeConsoleLounge() { initK(); const G = new THREE.Group();
  // wall TV (hull mounted) with live game
  const gt = gameTex(); const tv = new THREE.Group(); tv.position.set(0, 2.45, .14); G.add(tv);
  tv.add(M_(rbox(2.36, 1.38, .09, .03).translate(0, 0, -.045), K.black)); const sc = scr(gt, 2.24, 1.26, 1.1); sc.position.z = .003; tv.add(sc);
  tv.add(new THREE.Mesh(boxAt(0, -.72, -.06, 2.3, .02, .02), K.purple));
  // media cabinet + console + LED strip
  const cab = new THREE.Group(); cab.position.set(0, 0, .42); G.add(cab); cab.add(M_(rbox(2.1, .44, .44, .04).translate(0, .22, 0), K.wood)); cab.add(M_(merge([boxAt(-.53, .24, .225, 1.0, .34, .01), boxAt(.53, .24, .225, 1.0, .34, .01)]), K.black));
  cab.add(new THREE.Mesh(boxAt(0, .02, .2, 2.0, .02, .02), K.cyan));
  const con = new THREE.Group(); con.position.set(-.55, .44, 0); cab.add(con); // original next-gen console: black core + white fins + blue light seam
  con.add(M_(rbox(.11, .4, .27, .02).translate(0, .2, 0), K.black)); for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(.3, 0); f.quadraticCurveTo(.33, .25, .24, .43); f.lineTo(.02, .45); f.closePath();
    con.add(M_(new THREE.ExtrudeGeometry(f, { depth: .015, bevelEnabled: false }).translate(-.15, 0, -.0075).rotateY(Math.PI / 2).translate(s * .065, 0, 0), K.white)); }
  con.add(new THREE.Mesh(boxAt(0, .2, .137, .012, .36, .004), K.blue));
  const c2 = controller(K.black); c2.position.set(.2, .47, .05); c2.rotation.y = .4; cab.add(c2);
  // sofa facing the TV, cushions, pillows
  const so = new THREE.Group(); so.position.set(0, 0, 3.05); so.rotation.y = Math.PI; G.add(so);
  so.add(M_(merge([rbox(2.3, .3, .95, .08).translate(0, .26, 0), rbox(2.3, .62, .22, .08).translate(0, .62, .38), rbox(.2, .5, .95, .07).translate(-1.15, .45, 0), rbox(.2, .5, .95, .07).translate(1.15, .45, 0)]), K.velvet));
  so.add(M_(merge([rbox(1.0, .14, .72, .06).translate(-.52, .47, -.06), rbox(1.0, .14, .72, .06).translate(.52, .47, -.06), rbox(.95, .42, .14, .06).translate(-.52, .76, .23), rbox(.95, .42, .14, .06).translate(.52, .76, .23)]), K.velvet2));
  so.add(M_(merge([cylAt(-1, .05, -.35, .04, .03, .1, 8), cylAt(1, .05, -.35, .04, .03, .1, 8), cylAt(-1, .05, .4, .04, .03, .1, 8), cylAt(1, .05, .4, .04, .03, .1, 8)]), K.black));
  so.add(M_(rbox(.34, .3, .1, .08).rotateZ(.3).translate(-.85, .7, .1), std({ color: 0xff7a1a, roughness: .9 }))); so.add(M_(rbox(.34, .3, .1, .08).rotateZ(-.3).translate(.85, .7, .1), std({ color: 0x2fe0ff, roughness: .9 })));
  const c1 = controller(K.white); c1.position.set(-.3, .55, -.05); c1.rotation.y = Math.PI + .3; so.add(c1);
  // round rug + coffee table with headset
  const rugT = (() => { const [c, g] = cv(512, 512); g.fillStyle = '#1b1030'; g.beginPath(); g.arc(256, 256, 256, 0, 6.3); g.fill(); g.strokeStyle = '#8a2aff'; g.lineWidth = 14; for (const r of [230, 170]) { g.beginPath(); g.arc(256, 256, r, 0, 6.3); g.stroke(); } g.strokeStyle = '#2fe0ff'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 200, 0, 6.3); g.stroke(); return tex(c); })();
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), std({ map: rugT, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .025, 1.95); G.add(rug);
  const tb = new THREE.Group(); tb.position.set(0, 0, 1.85); G.add(tb); tb.add(M_(merge([rbox(1.0, .06, .55, .03).translate(0, .38, 0)]), K.black)); tb.add(M_(merge([cylAt(-.4, .18, -.2, .03, .03, .36, 8), cylAt(.4, .18, -.2, .03, .03, .36, 8), cylAt(-.4, .18, .2, .03, .03, .36, 8), cylAt(.4, .18, .2, .03, .03, .36, 8)]), K.chrome));
  const hs = new THREE.Group(); hs.position.set(.25, .42, 0); tb.add(hs); hs.add(M_(new THREE.TorusGeometry(.1, .016, 8, 24, Math.PI).rotateX(-Math.PI / 2 + .9), K.black)); for (const s of [-1, 1]) hs.add(M_(cylAt(0, 0, 0, .045, .045, .03, 16).rotateZ(Math.PI / 2).translate(s * .1, .02, 0), K.black));
  const c3 = controller(K.white); c3.position.set(-.2, .42, .05); c3.rotation.y = -.5; tb.add(c3);
  G.userData = { tv: gt, tick: (t) => gt.userData.draw(t) };
  return G; }
export function upgradeArcade(ARC) { // make room in the arcade: cabinets left, gaming desk right, lounge in the middle
  ARC.cabs.forEach((c, i) => { c.position.x = -4.05 + i * .95; c.position.z = 1.05 - Math.abs(i - 1) * .2; });
  ARC.gaming.position.set(3.25, .47, 1.6); ARC.gaming.rotation.y = -.42;
  const L = makeConsoleLounge(); L.position.set(.05, .47, 0); ARC.deck.add(L); return L; }
// ======================= MISSION CONTROL (crew) =======================
function schematicTex() { const [c, g] = cv(640, 400); const draw = (t) => { g.fillStyle = '#06182a'; g.fillRect(0, 0, 640, 400); g.strokeStyle = 'rgba(90,170,255,.18)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 400); g.stroke(); } for (let y = 0; y < 400; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
    g.strokeStyle = '#7fd6ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(150, 40); g.lineTo(190, 100); g.lineTo(190, 330); g.lineTo(110, 330); g.lineTo(110, 100); g.closePath(); g.stroke();
    for (const x of [80, 220]) { g.strokeRect(x - 15, 190, 30, 150); } g.beginPath(); g.moveTo(110, 330); g.lineTo(70, 380); g.moveTo(190, 330); g.lineTo(230, 380); g.stroke();
    for (let i = 0; i < 6; i++) { const y = 120 + i * 32; g.fillStyle = i === Math.floor(t * 2) % 6 ? '#ffb23a' : 'rgba(127,214,255,.35)'; g.fillRect(120, y, 60, 22); }
    g.font = '26px Anton, Impact, sans-serif'; g.fillStyle = '#7fd6ff'; g.fillText('SYSTEMS', 300, 50); const rows = [['ENGINES', 'OK', '#40ff8a'], ['FUEL', '1,600 L', '#ffb23a'], ['LANDING GEAR', 'LOCKED', '#40ff8a'], ['LIFE SUPPORT', 'OK', '#40ff8a'], ['TURRET', 'ARMED', '#ff5a5a']];
    rows.forEach(([a, b, col], i) => { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '22px Anton, Impact, sans-serif'; g.fillText(a, 300, 100 + i * 52); g.fillStyle = col; g.textAlign = 'right'; g.fillText(b, 610, 100 + i * 52); g.textAlign = 'left'; g.fillStyle = 'rgba(127,214,255,.25)'; g.fillRect(300, 110 + i * 52, 310, 3); });
    g.strokeStyle = '#40ff8a'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 310; x += 4) g.lineTo(300 + x, 370 + 14 * Math.sin(x * .06 + t * 6)); g.stroke(); }; draw(0); const t = tex(c); t.userData = { draw: (tt) => { draw(tt); t.needsUpdate = true; } }; return t; }
function labTex() { const [c, g] = cv(640, 400); const draw = (t) => { g.fillStyle = '#061a14'; g.fillRect(0, 0, 640, 400); g.font = '26px Anton, Impact, sans-serif'; g.fillStyle = '#40ff8a'; g.fillText('MOON ROCK ANALYSIS', 24, 44);
    // double helix
    for (let i = 0; i < 40; i++) { const y = 70 + i * 8, ph = i * .35 + t * 3; const x1 = 120 + 70 * Math.sin(ph), x2 = 120 - 70 * Math.sin(ph); g.strokeStyle = 'rgba(120,255,190,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
      g.fillStyle = Math.cos(ph) > 0 ? '#2fe0ff' : '#1a8a6a'; g.beginPath(); g.arc(x1, y, 5, 0, 6.3); g.fill(); g.fillStyle = Math.cos(ph) > 0 ? '#1a8a6a' : '#ff3aa8'; g.beginPath(); g.arc(x2, y, 5, 0, 6.3); g.fill(); }
    // spectrum bars
    const R = rnd(3); for (let i = 0; i < 24; i++) { const h = 30 + 150 * Math.abs(Math.sin(i * .7 + t * 2 + R() * 3)); g.fillStyle = `hsl(${140 + i * 4},90%,55%)`; g.fillRect(280 + i * 14, 330 - h, 10, h); }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '20px Anton, Impact, sans-serif'; g.fillText('HE-3: 12.4 PPB', 290, 370); g.fillText('ICE: DETECTED', 470, 370); }; draw(0); const t = tex(c); t.userData = { draw: (tt) => { draw(tt); t.needsUpdate = true; } }; return t; }
function buttonsTex() { const [c, g] = cv(512, 192); g.fillStyle = '#1a1e26'; g.fillRect(0, 0, 512, 192); const cols = ['#ff3a3a', '#ffb23a', '#40ff8a', '#2fe0ff', '#ffffff'];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 10; x++) { g.fillStyle = cols[(x * 3 + y * 7) % 5]; g.beginPath(); g.arc(30 + x * 30, 40 + y * 46, 10, 0, 6.3); g.fill(); }
  for (let i = 0; i < 3; i++) { g.fillStyle = '#0a0c10'; g.beginPath(); g.arc(380 + i * 0, 56 + i * 0, 0, 0, 1); g.fill(); }
  for (let i = 0; i < 2; i++) { const cx = 380 + i * 90, cy = 96; g.fillStyle = '#0a0c10'; g.beginPath(); g.arc(cx, cy, 38, 0, 6.3); g.fill(); g.strokeStyle = '#7fd6ff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 32, Math.PI * .8, Math.PI * 2.2); g.stroke(); g.strokeStyle = '#ffb23a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 26 * Math.cos(-.6 - i), cy + 26 * Math.sin(-.6 - i)); g.stroke(); }
  return tex(c); }
function engineerStation(name) { const G = new THREE.Group();
  const sch = schematicTex(); const s1 = scr(sch, 1.5, .94, 1); s1.position.set(0, 2.25, .1); G.add(s1); G.add(M_(rbox(1.6, 1.04, .08, .03).translate(0, 2.25, .05), K.black));
  // desk with angled button panel + keyboard
  G.add(M_(merge([rbox(2.0, .08, .8, .03).translate(0, .8, .55), boxAt(-.9, .4, .55, .08, .8, .7), boxAt(.9, .4, .55, .08, .8, .7), boxAt(0, .45, .22, 1.7, .7, .06)]), K.gun));
  const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .5), std({ map: buttonsTex(), emissive: 0xffffff, emissiveMap: buttonsTex(), emissiveIntensity: .7 })); pn.position.set(0, 1.02, .32); pn.rotation.x = -.95; G.add(pn); G.add(M_(rbox(1.78, .56, .08, .02).rotateX(-.95).translate(0, 1.0, .29), K.carbon));
  G.add(M_(rbox(.5, .03, .16, .01).translate(.35, .86, .75), K.black)); G.add(new THREE.Mesh(boxAt(.35, .876, .75, .46, .004, .12), K.cyan));
  // wrench + tool board on the hull
  const tb = []; tb.push(boxAt(1.45, 1.9, .06, .7, 1.1, .04)); G.add(M_(merge(tb), K.carbon));
  const tools = []; for (let i = 0; i < 4; i++) { tools.push(boxAt(1.2 + i * .16, 1.95, .1, .04, .55 - i * .07, .02)); tools.push(new THREE.TorusGeometry(.05, .016, 6, 12).translate(1.2 + i * .16, 2.26 - i * .03, .1)); } G.add(M_(merge(tools), K.steel));
  G.add(new THREE.Mesh(boxAt(1.45, 1.38, .09, .66, .03, .03), K.amber));
  const ch = crewChair(rolePlate('CHIEF ENGINEER', name, '#ffb23a'), K.amber); ch.position.set(0, 0, 1.45); G.add(ch);
  G.userData.tick = (t) => sch.userData.draw(t); return G; }
function scientistStation(name) { const G = new THREE.Group(); const lt = labTex(); const s1 = scr(lt, 1.5, .94, 1); s1.position.set(0, 2.25, .1); G.add(s1); G.add(M_(rbox(1.6, 1.04, .08, .03).translate(0, 2.25, .05), K.black));
  // lab bench
  G.add(M_(rbox(2.1, .07, .8, .02).translate(0, .86, .55), K.labTop)); G.add(M_(merge([boxAt(-.95, .43, .55, .06, .86, .7), boxAt(.95, .43, .55, .06, .86, .7), boxAt(0, .2, .55, 1.9, .04, .7)]), K.steel));
  // microscope
  const ms = new THREE.Group(); ms.position.set(-.55, .9, .55); G.add(ms); ms.add(M_(merge([rbox(.28, .05, .32, .02).translate(0, .025, 0), boxAt(0, .2, -.1, .07, .35, .07), boxAt(0, .2, .02, .2, .02, .16)]), K.white));
  ms.add(M_(merge([cylAt(0, 0, 0, .04, .045, .3, 16).rotateX(.5).translate(0, .4, .0), cylAt(0, 0, 0, .025, .025, .12, 12).rotateX(-.5).translate(0, .56, -.08), cylAt(0, .27, .03, .03, .025, .1, 12)]), K.black));
  // test tube rack with glowing samples
  const rk = new THREE.Group(); rk.position.set(.05, .9, .5); G.add(rk); rk.add(M_(merge([boxAt(0, .04, 0, .5, .03, .12), boxAt(0, .14, 0, .5, .02, .12), boxAt(-.24, .08, 0, .02, .16, .12), boxAt(.24, .08, 0, .02, .16, .12)]), K.steel));
  const liq = [K.green, K.cyan, K.pink, K.amber, K.blue]; for (let i = 0; i < 5; i++) { const x = -.18 + i * .09; rk.add(new THREE.Mesh(cylAt(x, .13, 0, .022, .022, .18, 12), K.glass)); rk.add(new THREE.Mesh(cylAt(x, .09, 0, .019, .019, .09 + (i % 3) * .02, 10), liq[i])); }
  // sample chamber: glass dome with floating moon rock
  const chm = new THREE.Group(); chm.position.set(.62, .9, .55); G.add(chm); chm.add(M_(cylAt(0, .04, 0, .2, .22, .08, 32), K.gun)); chm.add(new THREE.Mesh(cylAt(0, .085, 0, .17, .17, .01, 32), K.cyan));
  chm.add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .32, 32, 1, true).translate(0, .25, 0), K.glass)); chm.add(new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 12, 0, TAU, 0, Math.PI / 2).translate(0, .41, 0), K.glass));
  const rock = Q.makeAsteroid(5, .08, 2); rock.castShadow = false; rock.position.y = .25; chm.add(rock);
  const ch = crewChair(rolePlate('SCIENTIST', name, '#40ff8a'), K.green); ch.position.set(0, 0, 1.45); G.add(ch);
  G.userData.tick = (t) => { lt.userData.draw(t); rock.rotation.set(t * .6, t * .9, 0); rock.position.y = .25 + .02 * Math.sin(t * 2); }; return G; }
export function addMissionControl(rocket, sci, eng) { initK(); const g = new THREE.Group(); g.rotation.y = Math.PI; const b = balcony('MISSION CONTROL', ['#12a8b8', '#0a4a66']); b.position.set(0, 70, RR + .2); g.add(b);
  b.add(M_(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 5.85, 0, Math.PI, false); return s; })(), { depth: .02, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2).translate(0, .47, -.25), SM.epoxy));
  const E = engineerStation(eng); E.position.set(-2.35, .47, 0); E.rotation.y = .1; b.add(E);
  const S = scientistStation(sci); S.position.set(2.35, .47, 0); S.rotation.y = -.1; b.add(S);
  // crew emblem between stations
  const em = (() => { const [c, g2] = cv(256, 256); g2.fillStyle = '#0a1420'; g2.beginPath(); g2.arc(128, 128, 124, 0, 6.3); g2.fill(); g2.strokeStyle = '#12c8d8'; g2.lineWidth = 10; g2.stroke(); g2.fillStyle = '#ffb23a'; g2.font = '54px Anton, Impact, sans-serif'; g2.textAlign = 'center'; g2.fillText('CREW', 128, 120); g2.fillStyle = '#fff'; g2.font = '30px Anton, Impact, sans-serif'; g2.fillText('MOONSHOT 5000', 128, 168); return tex(c); })();
  const emb = scr(em, .9, .9, .7); emb.position.set(0, 2.5, .13); b.add(emb);
  rocket.add(g); return { root: g, deck: b, sci: S, eng: E, tick: (t) => { S.userData.tick(t); E.userData.tick(t); } }; }
// ======================= TURRET GUNNER POD =======================
export function addGunnerPod(TUR, name) { initK(); const U = TUR.userData; const P = new THREE.Group(); P.position.set(0, .56, -1.05); U.yaw.add(P);
  P.add(M_(merge([rbox(1.5, .16, 1.3, .06).translate(0, .04, -.25), boxAt(0, -.22, .1, .5, .45, .5)]), K.white)); P.add(new THREE.Mesh(boxAt(0, .09, .41, 1.5, .03, .04), K.orange));
  P.add(M_(merge([beam([-.6, -.02, -.8], [-.3, -.4, .2], .08), beam([.6, -.02, -.8], [.3, -.4, .2], .08)]), K.gun));
  const ch = new THREE.Group(); ch.position.set(0, .12, -.25); P.add(ch); // chair faces +z (toward the guns)
  const seat = rbox(.5, .1, .48, .04); seat.translate(0, .32, 0); ch.add(M_(seat, K.carbon)); ch.add(M_(cylAt(0, .14, 0, .07, .1, .28, 12), K.gun));
  const bk = new THREE.Group(); bk.position.set(0, .36, -.22); bk.rotation.x = .15; ch.add(bk); bk.add(M_(rbox(.5, .72, .09, .06).translate(0, .38, 0), K.carbon)); bk.add(M_(rbox(.3, .14, .09, .05).translate(0, .82, 0), K.carbon)); bk.add(new THREE.Mesh(boxAt(0, .38, .048, .06, .6, .005), K.red));
  const pl = plateMesh(rolePlate('GUNNER', name, '#ff5a5a'), .44, .165); pl.position.set(0, .48, -.052); pl.rotation.y = Math.PI; bk.add(pl);
  for (const s of [-1, 1]) { ch.add(M_(merge([boxAt(s * .3, .42, .02, .06, .16, .06), boxAt(s * .3, .52, .05, .1, .04, .34)]), K.black)); ch.add(M_(merge([cylAt(s * .3, .62, .16, .02, .02, .16, 8), new THREE.SphereGeometry(.045, 12, 8).translate(s * .3, .72, .16)]), K.black)); ch.add(new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6).translate(s * .3 + .02, .755, .17), K.red)); }
  // HUD screen + canopy
  const hud = (() => { const [c, g] = cv(256, 160); g.fillStyle = '#050d10'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#ff5a5a'; g.lineWidth = 3; g.beginPath(); g.arc(128, 80, 50, 0, 6.3); g.moveTo(128, 20); g.lineTo(128, 140); g.moveTo(68, 80); g.lineTo(188, 80); g.stroke(); g.font = '20px Anton, Impact, sans-serif'; g.fillStyle = '#ff5a5a'; g.fillText('LOCK', 12, 26); return tex(c); })();
  const hs = scr(hud, .42, .26, 1.2); hs.position.set(0, .82, .25); hs.rotation.x = -.3; P.add(hs); P.add(M_(merge([boxAt(0, .66, .3, .06, .3, .04)]), K.gun));
  P.add(M_(merge([new THREE.TorusGeometry(.62, .035, 8, 32, Math.PI).translate(0, .12, -.6), new THREE.TorusGeometry(.62, .035, 8, 32, Math.PI).translate(0, .12, .1), cylAt(0, 0, 0, .03, .03, .7, 8).rotateX(Math.PI / 2).translate(0, .74, -.25)]), K.gun));
  { const ws = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .5, 24, 1, true, -.8, 1.6).translate(0, .62, -.25), K.glass); P.add(ws); }
  U.pod = P; return P; }
// ======================= SQUARE LAUNCH PAD =======================
export function addPad(S, concreteMap, towerMat, tankMat) { initK(); const PX = -8, PZ = -4, PH = 50; const ct = concreteMap.clone(); ct.needsUpdate = true; ct.repeat.set(10, 10);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(PH * 2, .8, PH * 2), std({ map: ct, color: 0x9a948a, roughness: .9 })); pad.position.set(PX, .15, PZ); pad.receiveShadow = true; S.add(pad);
  { const [sc, g2] = cv(256, 32); g2.fillStyle = '#ffc21a'; g2.fillRect(0, 0, 256, 32); g2.fillStyle = '#16181d'; for (let x = -32; x < 288; x += 32) { g2.beginPath(); g2.moveTo(x, 32); g2.lineTo(x + 16, 32); g2.lineTo(x + 32, 0); g2.lineTo(x + 16, 0); g2.fill(); }
    const st = tex(sc); st.wrapS = THREE.RepeatWrapping; st.repeat.set(40, 1); const sm = std({ map: st, roughness: .7 });
    for (const [x, z, rot] of [[PX, PZ - PH, 0], [PX, PZ + PH, 0], [PX - PH, PZ, 1], [PX + PH, PZ, 1]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(PH * 2 + .6, .9, .6), sm); e.position.set(x, .2, z); e.rotation.y = rot * Math.PI / 2; e.receiveShadow = true; S.add(e); } }
  { const r = new THREE.Mesh(new THREE.RingGeometry(23, 23.8, 96), std({ color: 0xffc21a, roughness: .6, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); r.rotation.x = -Math.PI / 2; r.position.y = .56; S.add(r); }
  { const pole = [], head = [], pnl = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = PX + sx * (PH - 5), z = PZ + sz * (PH - 5); pole.push(cylAt(x, 11, z, .32, .5, 22, 12), cylAt(x, .9, z, 1.4, 1.6, .8, 16));
      const a = Math.atan2(-x, -z); const hx = x + Math.sin(a) * .5, hz = z + Math.cos(a) * .5; head.push(boxAt(x, 21.6, z, 4.4, .25, .4, a), boxAt(hx, 22.8, hz, 4.2, 2.2, .7, a));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const ox = (i - 1) * 1.3, oy = 22.3 + j * 1.0; pnl.push(boxAt(hx + Math.cos(a) * ox + Math.sin(a) * .37, oy, hz - Math.sin(a) * ox + Math.cos(a) * .37, 1.1, .8, .05, a)); } }
    const pm = new THREE.Mesh(merge(pole), towerMat); pm.castShadow = true; S.add(pm); S.add(new THREE.Mesh(merge(head), std({ color: 0x2a2e36, metalness: .6, roughness: .4 }))); S.add(new THREE.Mesh(merge(pnl), std({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: .8 }))); }
  { const tk = [], bands = [], sad = [], pipe = [];
    for (const z of [22, 31]) { const c = new THREE.CapsuleGeometry(2.6, 13, 8, 32); c.rotateZ(Math.PI / 2); c.translate(-40, 3.5, z); tk.push(c);
      for (const x of [-46, -34]) { sad.push(boxAt(x, 1.4, z, 1.2, 2.2, 4.4)); bands.push(cylAt(0, 0, 0, 2.66, 2.66, .5, 32, true).rotateZ(Math.PI / 2).translate(x + (x < -40 ? -2 : 2), 3.5, z)); }
      pipe.push(cylAt(0, 0, 0, .35, .35, 4, 12).rotateZ(Math.PI / 2).translate(-29.5, 1.2, z)); }
    { const g = cylAt(0, 0, 0, .38, .38, 19, 12); g.rotateX(Math.PI / 2); g.translate(-27.5, 1.2, 17.5); pipe.push(g); }
    const tm = new THREE.Mesh(merge(tk), tankMat); tm.castShadow = true; S.add(tm); S.add(new THREE.Mesh(merge(bands), K.orange)); S.add(new THREE.Mesh(merge(sad), std({ color: 0x3a3f48, metalness: .5, roughness: .5 }))); S.add(new THREE.Mesh(merge(pipe), K.steel)); } }
