import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as MD from './models24.js';
import * as Z from './models31.js';
import * as X from './models32.js';
import * as Q from './models33.js';
import * as K4 from './models34.js';
import * as L5 from './models35.js';
import * as K6 from './models36.js';
import * as K7 from './models37.js';
import * as K8 from './models38.js';
import * as K9 from './models39.js';
import * as K10 from './models40.js';

const IG = 'https://www.instagram.com/project_rocket_/';
const YTURL = 'https://www.youtube.com/@Gemerasy';
const PLATQ = new URLSearchParams(location.search).get('p'); let P = PLATQ === 'yt' ? 'yt' : 'ig', YT = P === 'yt', OTHER = YT ? 'ig' : 'yt';
const DATA = { ig: './data/seats.json', yt: './data/seats_yt.json' }; let PQ = YT ? '?p=yt&' : '?';
document.documentElement.dataset.plat = P;
const $ = (id) => document.getElementById(id);
const STEPS = ['Welding the hull…', 'Installing 5,000 seats…', 'Bolting on the boosters…', 'Firing up the pizza oven…', 'Seating the passengers…', 'Fueling up…', 'Ready for launch!'];
let ldT = 0, ldV = 0, ldDone = false;
const setLoad = (k) => { ldT = Math.max(ldT, k); };
(function ldTick() { if (ldDone) return; const cap = ldT >= 1 ? 1 : Math.min(.97, ldT + .12); ldV += ((ldT >= 1 ? 1 : cap) - ldV) * (ldV < ldT ? .3 : .012); const k = Math.min(1, ldV);
  const el = $('ldfill'); if (el) { el.style.width = (k * 100).toFixed(1) + '%'; $('ldpct').textContent = Math.round(k * 100) + '%'; $('ldrk').style.left = (k * 100).toFixed(1) + '%'; const st = STEPS[Math.min(STEPS.length - 1, Math.floor(k * (STEPS.length - 1)))]; if ($('ldstep').textContent !== st) $('ldstep').textContent = st; }
  requestAnimationFrame(ldTick); })();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const NF0 = document.querySelector('#notfound .nf-s').innerHTML, IGB0 = document.querySelector('.ig span').textContent;
function applyLinks() { document.documentElement.dataset.plat = P; const nf = document.querySelector('#notfound .nf-s');
  if (YT) { $('igLink').href = YTURL; nf.innerHTML = 'Subscribe and <b>comment under the latest YouTube episode</b> to get your name on a seat!'; document.querySelector('.ig span').textContent = 'SUBSCRIBE = YOUR SEAT'; }
  else { nf.innerHTML = NF0; $('igLink').href = $('igLink2').href = IG; document.querySelector('.ig span').textContent = IGB0; }
  document.querySelectorAll('#plat a').forEach(a => a.classList.toggle('on', a.dataset.p === P)); }
applyLinks();
document.querySelectorAll('#plat a').forEach(a => { a.onclick = (e) => { e.preventDefault(); if (a.dataset.p === P) return; if (window.__setPlat) window.__setPlat(a.dataset.p); else location.href = new URL(a.dataset.p === 'yt' ? '?p=yt' : './', location.href).href; }; });

// ---------- renderer ----------
const canvas = $('c');
const MOBILE = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
let CRASHED = false; try { CRASHED = sessionStorage.getItem('rk_loading') === '1'; sessionStorage.setItem('rk_loading', '1'); } catch (e) {}
const ULTRA = CRASHED; // last load never finished (tab ran out of memory) -> lightest mode
let HIGH = false; try { HIGH = localStorage.getItem('rk_gfx') === 'high' && !CRASHED; } catch (e) {} // graphics: LOW (default) / HIGH
const MAXT = ULTRA ? 512 : HIGH ? 4096 : (MOBILE ? 512 : 1024);
const R = new THREE.WebGLRenderer({ canvas, antialias: !ULTRA, powerPreference: 'high-performance' });
let DPR = Math.min(window.devicePixelRatio || 1, ULTRA ? 1 : HIGH ? 2 : (MOBILE ? 1.1 : 1.25)); R.setPixelRatio(DPR);
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .85; R.outputColorSpace = THREE.SRGBColorSpace;
R.shadowMap.enabled = !ULTRA; R.shadowMap.type = THREE.PCFSoftShadowMap;
const cam = new THREE.PerspectiveCamera(45, 1, .5, 40000);
function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .8 ? 55 : 42; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const controls = new OrbitControls(cam, canvas); controls.enableDamping = true; controls.dampingFactor = .08; controls.maxPolarAngle = Math.PI * .47; controls.minDistance = 1.5; controls.maxDistance = 260; controls.enablePan = false;

(async () => {
  const [, dIG, dYT] = await Promise.all([Promise.race([document.fonts.load('64px Anton'), sleep(1200)]), fetch(DATA.ig, { cache: 'no-store' }).then(r => r.json()), fetch(DATA.yt, { cache: 'no-store' }).then(r => r.json())]); setLoad(.25);
  const DAT = { ig: dIG, yt: dYT }; let data = DAT[P];
  { const f = data.seats.filter(x => x[1]).length; const e = $('ldstats'); if (e) e.innerHTML = (YT ? 'YouTube rocket · ' : 'Instagram rocket · ') + '<b>' + data.seats.filter(x => x[1] || x[3]).length.toLocaleString() + '</b> / 5,000 seats · <b>' + data.fuel.toLocaleString() + ' L</b> fuel'; }
  await sleep(30);
  Z.initMat(); X.initMat2(); setLoad(.4); await sleep(30);

  // ---------- scene ----------
  const S = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R);
  const sunDir = new THREE.Vector3(-.5, .22, .84).normalize();
  const skyMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false, uniforms: { sun: { value: sunDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 sun; varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = d.y;
      vec3 top = vec3(.20,.32,.62), mid = vec3(.60,.56,.72), hor = vec3(1.0,.72,.48), low = vec3(.78,.55,.42);
      vec3 c = h > 0. ? mix(hor, mid, smoothstep(0.,.18,h)) : mix(hor, low, smoothstep(0.,-.1,h)); c = mix(c, top, smoothstep(.14,.7,h));
      float s = max(dot(d, sun), 0.); float az = max(dot(normalize(vec3(d.x,0.,d.z)), normalize(vec3(sun.x,0.,sun.z))), 0.);
      c += vec3(1.,.55,.25) * pow(az, 6.) * exp(-abs(h)*6.) * .45; c += vec3(1.,.78,.5) * pow(s, 20.) * .45 + vec3(1.,.95,.85) * smoothstep(.9994,.9997,s) * .9;
      gl_FragColor = vec4(c, 1.); }` });
  S.add(new THREE.Mesh(new THREE.SphereGeometry(30000, 48, 24), skyMat()));
  { const tmp = new THREE.Scene(); tmp.add(new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), skyMat())); const gl = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), new THREE.MeshBasicMaterial({ color: 0x6b5a48 })); gl.rotation.x = -Math.PI / 2; gl.position.y = -5; tmp.add(gl); S.environment = pm.fromScene(tmp, .04).texture; }
  S.fog = new THREE.Fog(0xd9c7a8, 700, 7000);
  const sun = new THREE.DirectionalLight(0xffd2a8, 4.2); sun.position.copy(sunDir).multiplyScalar(400); sun.castShadow = true; sun.shadow.mapSize.set(HIGH ? 4096 : MOBILE ? 1024 : 2048, HIGH ? 4096 : MOBILE ? 1024 : 2048);
  { const c = sun.shadow.camera; c.left = -70; c.right = 70; c.top = 130; c.bottom = -20; c.near = 10; c.far = 1200; } sun.shadow.bias = -.0006; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; sun.shadow.normalBias = .06; S.add(sun, sun.target);
  S.add(new THREE.HemisphereLight(0x9fb4e0, 0x6e6a48, 1.05));
  { K6.addGround(S, [[-8, -4], [105, 0]], MOBILE ? { tex: 512, blades: 7000, seg: 90, trees: 140 } : { seg: 150, trees: 260 });
    // square launch platform (everything around the rocket sits on it)
    const PX = -8, PZ = -4, PH = 50; const ct = MD.M.concrete.map.clone(); ct.needsUpdate = true; ct.repeat.set(10, 10);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(PH * 2, .8, PH * 2), new THREE.MeshStandardMaterial({ map: ct, color: 0x9a948a, roughness: .9 })); pad.position.set(PX, .15, PZ); pad.receiveShadow = true; S.add(pad);
    { const sc = document.createElement('canvas'); sc.width = 256; sc.height = 32; const g2 = sc.getContext('2d'); g2.fillStyle = '#ffc21a'; g2.fillRect(0, 0, 256, 32); g2.fillStyle = '#16181d'; for (let x = -32; x < 288; x += 32) { g2.beginPath(); g2.moveTo(x, 32); g2.lineTo(x + 16, 32); g2.lineTo(x + 32, 0); g2.lineTo(x + 16, 0); g2.fill(); }
      const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = THREE.RepeatWrapping; st.repeat.set(40, 1); const sm = new THREE.MeshStandardMaterial({ map: st, roughness: .7 });
      for (const [x, z, w, d] of [[PX, PZ - PH, PH * 2 + .6, .6], [PX, PZ + PH, PH * 2 + .6, .6], [PX - PH, PZ, .6, PH * 2 + .6], [PX + PH, PZ, .6, PH * 2 + .6]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(w, .9, d), sm); e.position.set(x, .2, z); if (d > w) { e.rotation.y = Math.PI / 2; e.geometry = new THREE.BoxGeometry(d, .9, w); } S.add(e); } }
    { const lm = new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: .6, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); const r = new THREE.Mesh(new THREE.RingGeometry(23, 23.8, 96), lm); r.rotation.x = -Math.PI / 2; r.position.y = .56; S.add(r);
    }
    // floodlight masts on the 4 corners, aimed at the rocket
    { const pole = [], head = [], pnl = []; const glowM = new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: 1.6 });
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = PX + sx * (PH - 5), z = PZ + sz * (PH - 5);
        pole.push(MD.cylAt(x, 11, z, .32, .5, 22, 12), MD.cylAt(x, .9, z, 1.4, 1.6, .8, 16));
        const a = Math.atan2(-x, -z); const hx = x + Math.sin(a) * .5, hz = z + Math.cos(a) * .5;
        head.push(MD.boxAt(x, 21.6, z, 4.4, .25, .4, a), MD.boxAt(hx, 22.8, hz, 4.2, 2.2, .7, a));
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const ox = (i - 1) * 1.3, oy = 22.3 + j * 1.0; pnl.push(MD.boxAt(hx + Math.cos(a) * ox + Math.sin(a) * .37, oy, hz - Math.sin(a) * ox + Math.cos(a) * .37, 1.1, .8, .05, a)); } }
      const pm = new THREE.Mesh(MD.merge(pole), MD.M.tower); pm.castShadow = true; S.add(pm); S.add(new THREE.Mesh(MD.merge(head), new THREE.MeshStandardMaterial({ color: 0x2a2e36, metalness: .6, roughness: .4 }))); S.add(new THREE.Mesh(MD.merge(pnl), glowM)); }
    // two propellant tanks on saddles next to the tower, piped to the tower
    { const tk = [], bands = [], sad = [], pipe = [];
      for (const z of [22, 31]) { const c = new THREE.CapsuleGeometry(2.6, 13, 8, 32); c.rotateZ(Math.PI / 2); c.translate(-40, 3.5, z); tk.push(c);
        for (const x of [-46, -34]) { sad.push(MD.boxAt(x, 1.4, z, 1.2, 2.2, 4.4)); bands.push(MD.cylAt(0, 0, 0, 2.66, 2.66, .5, 32, true).rotateZ(Math.PI / 2).translate(x + (x < -40 ? -2 : 2), 3.5, z)); }
        pipe.push(MD.cylAt(0, 0, 0, .35, .35, 4, 12).rotateZ(Math.PI / 2).translate(-29.5, 1.2, z)); }
      pipe.push(MD.cylAt(-27.5, 1.2, 13, .38, .38, 19, 12).rotateX(0)); { const g = MD.cylAt(0, 0, 0, .38, .38, 19, 12); g.rotateX(Math.PI / 2); g.translate(-27.5, 1.2, 17.5); pipe[pipe.length - 1] = g; }
      const tm = new THREE.Mesh(MD.merge(tk), MD.M.tank); tm.castShadow = true; S.add(tm); S.add(new THREE.Mesh(MD.merge(bands), new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: .45 })));
      S.add(new THREE.Mesh(MD.merge(sad), new THREE.MeshStandardMaterial({ color: 0x3a3f48, metalness: .5, roughness: .5 }))); S.add(new THREE.Mesh(MD.merge(pipe), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: .9, roughness: .25 }))); }
  }
  setLoad(.5); await sleep(30);
  const IG_ALT = 820; let ROCK = Z.makeRocket(); ROCK.position.y = 16.4 + IG_ALT; S.add(ROCK); let RU = ROCK.userData; const ROCK_IG = ROCK; RU.heroes.forEach(h => h.visible = false);
  const MOUNT = Z.makeMount(); S.add(MOUNT);
  const TOWER = MD.makeTower({ H: 104 }); TOWER.position.set(-30, 0, -8); TOWER.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); S.add(TOWER);
  { const arm = new THREE.Mesh(MD.merge([MD.boxAt(-11, 96, -8, 22, 2.6, 3), MD.boxAt(-11, 97.6, -8, 22, .3, 3.2)]), MD.M.tower); arm.castShadow = true; S.add(arm); }
  setLoad(.65); await sleep(30);
  // upgrades (Instagram rocket: all built; YouTube rocket starts clean)
  let IGF, SEC, BOOST, FLAPS, SHIELD, HUB, FOOD, GAR, ARC, CIN, DON, SOLAR, TUR, GEAR, LOUNGE, MC, POD, MED, NAV, YB, YF, DEF = () => {};
  // YouTube rocket right next to the Instagram one
  const YTX = 105, YT_ALT = 1150; const ROCK_YT = Z.makeRocket(); ROCK_YT.position.set(YTX, 16.4 + YT_ALT, 0); ROCK_YT.userData.heroes.forEach(h => h.visible = false); S.add(ROCK_YT);
  { const M2 = Z.makeMount(); M2.position.set(YTX, 0, 0); S.add(M2); const ct = MD.M.concrete.map.clone(); ct.needsUpdate = true; ct.repeat.set(8, 8);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(84, .8, 84), new THREE.MeshStandardMaterial({ map: ct, color: 0x9a948a, roughness: .9 })); p2.position.set(YTX, .15, 0); p2.receiveShadow = true; S.add(p2);
    const T2 = MD.makeTower({ H: 104 }); T2.position.set(YTX + 8, 0, -30); T2.rotation.y = -Math.PI / 2; T2.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); S.add(T2);
    const arm2 = new THREE.Mesh(MD.merge([MD.boxAt(YTX + 8, 96, -19, 3, 2.6, 22), MD.boxAt(YTX + 8, 97.6, -19, 3.2, .3, 22)]), MD.M.tower); arm2.castShadow = true; S.add(arm2); }
  YB = X.addBoosters(ROCK_YT); YB.forEach(g => g.userData.b.userData.plume.userData.set(0, 0)); YF = K6.addFins(ROCK_YT); YF.set(1);
  const NOSE = K7.addNoseCone(ROCK_YT, 0xff0033); NOSE.set(1); const PODS = K7.addEscapePods(ROCK_YT, 0xff0033); PODS.set(1, 0);
  const YHUB = X.makeCaptainHub({ plate: X.captainPlate('@Miner-g6s'), copilot: true, coplate: K4.rolePlate('COPILOT', 'tin_loftagel', '#7fd6ff') }); YHUB.position.y = Z.Y_TOP + 2; ROCK_YT.add(YHUB);
  const DECK = K8.addCrewDeck(ROCK_YT, { names: DAT.yt.seats.filter(s => s[1]).map(s => s[1]), radio: 'PM1124Studios', theta: -1.7 }); DECK.root.traverse(o => { if (o.isPointLight) o.parent.remove(o); });
  // EP8: YouTube sonic boosters + supply bay, Instagram teleporter
  const SONIC = K9.addSonicBoosters(ROCK_YT); SONIC.set(1); const SUP = K9.addSupplyBay(ROCK_YT, { angle: -1.75, y: 58, credit: 'SamanthaFedelis-x5y' }); SUP.set(1); SUP.B.traverse(o => { if (o.isPointLight) o.parent.remove(o); });
  // EP9: YouTube super booster + XL escape pod, Instagram razor-sharp nose cone
  const SUPB = K10.addSuperBoosterV2(ROCK_YT, Math.PI); SUPB.set(1); const PODXL = K10.addEscapePodXLV2(ROCK_YT, Math.PI, 62); PODXL.set(1); const NOSE9 = K10.addSharpNoseV2(ROCK_IG); NOSE9.set(1);
  const TELE = K9.makeTeleporter(); TELE.position.set(-26, .55, 32); TELE.rotation.y = .5; S.add(TELE); TELE.userData.set(1); TELE.traverse(o => { if (o.isPointLight) o.intensity = 0; });
  const OMNI = K8.addOmniEngine(ROCK_IG); OMNI.cores.forEach(c => c.lt.parent.remove(c.lt)); OMNI.set(1, 1, 0); if (MOBILE) { OMNI.aura.parent.remove(OMNI.aura); }
  {
  BOOST = X.addBoosters(ROCK), FLAPS = X.addFlaps(ROCK), SHIELD = X.addHeatShield(ROCK);
  HUB = X.makeCaptainHub({ copilot: true }); HUB.position.y = Z.Y_TOP + 2; ROCK.add(HUB);
  FOOD = X.addFoodBalcony(ROCK), GAR = X.addGarage(ROCK); RU.plume.userData.set(0, 0); BOOST.forEach(g => g.userData.b.userData.plume.userData.set(0, 0)); MD.M.bellIn.emissiveIntensity = 0; GAR.door.scale.y = .1;
  ARC = Q.addArcadeBalcony(ROCK), CIN = Q.addCinemaBalcony(ROCK);
  DON = Q.makeDonutStand(); DON.position.set(0, .45, 3.0); DON.scale.setScalar(.95); FOOD.deck.add(DON);
  SOLAR = Q.addSolarWings(ROCK); SOLAR.set(1); SOLAR.wings.forEach(w => w.root.visible = true);
  TUR = Q.makeTurret(); { const a = 2.45; TUR.position.set(9.0 * Math.sin(a), Z.Y_TOP + .9, 9.0 * Math.cos(a)); TUR.rotation.y = a; ROCK.add(TUR); TUR.add(new THREE.Mesh(MD.merge([MD.cylAt(0, -.5, 0, 1.2, 1.4, 1.0, 24)]), new THREE.MeshStandardMaterial({ color: 0x2b3038, metalness: .8, roughness: .35 }))); }
  GEAR = K4.addLandingGear(ROCK); LOUNGE = K4.upgradeArcade(ARC); MC = K4.addMissionControl(ROCK, '__jose__277__', 'nanakojonhyiraagyeman'); POD = K4.addGunnerPod(TUR, 'mxjhail.1'); MED = K6.addMedBay(ROCK, ['eason82305', 'lukikm_']); NAV = K6.addNavigator(MC.deck, 'vasudev.k.nair'); K7.megaBoosters(BOOST)(1, 0); IGF = K6.addFins(ROCK, 0xd62976, [0, Math.PI, 1.62, -1.62]); IGF.set(1);
  SEC = K7.makeSecurityPost('mohsinazlaan'); SEC.root.position.set(24, .45, 40); SEC.root.rotation.y = -.35; S.add(SEC.root);
  // ---------- asteroid defense: turret tracks, shoots and blows up incoming low-poly asteroids ----------
  DEF = (() => { const U = TUR.userData, tw = new THREE.Vector3(), out = new THREE.Vector3(Math.sin(2.45), 0, Math.cos(2.45));
    const rockM = new THREE.MeshStandardMaterial({ color: 0x7a6e62, roughness: .95, flatShading: true });
    const AST = [0, 1].map(i => { const m = Q.makeAsteroid(11 + i * 7, 2.2, 1); m.material = rockM; m.castShadow = false; m.visible = false; S.add(m); return { m, v: new THREE.Vector3(), spin: new THREE.Vector3(), alive: false, next: 1.5 + i * 3.2, hitAt: 0 }; });
    const laserM = new THREE.MeshBasicMaterial({ color: 0x28d0ff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const lg = new THREE.CylinderGeometry(.07, .07, 1, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5); const LAS = U.barrels.map(() => { const l = new THREE.Mesh(lg, laserM); l.visible = false; l.frustumCulled = false; S.add(l); return l; });
    const fc = document.createElement('canvas'); fc.width = fc.height = 128; { const g = fc.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.25, 'rgba(255,190,80,.9)'); gr.addColorStop(.6, 'rgba(255,90,20,.35)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const FL = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(fc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); S.add(FL); let flT = -9; const flP = new THREE.Vector3();
    const DEB = Q.makeDebris(10, 9); DEB.forEach(d => { d.material = rockM; d.castShadow = false; d.visible = false; S.add(d); });
    let yawC = 0, pitC = 0, fireT = -9, tgt = null, last = 0; const tmp = new THREE.Vector3(), tip = new THREE.Vector3();
    const spawn = (a, t) => { TUR.getWorldPosition(tw); const az = (Math.random() - .5) * 1.8, el = .35 + Math.random() * .55; const d = out.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), az);
      d.multiplyScalar(Math.cos(el)).setY(Math.sin(el)); a.m.position.copy(tw).addScaledVector(d, 150); const aim = tw.clone().add(new THREE.Vector3((Math.random() - .5) * 20, (Math.random() - .5) * 10, (Math.random() - .5) * 20));
      a.v.copy(aim).sub(a.m.position).normalize().multiplyScalar(22 + Math.random() * 8); a.spin.set(Math.random(), Math.random(), Math.random()).multiplyScalar(1.5); a.m.scale.setScalar(.7 + Math.random() * .6); a.alive = true; a.m.visible = true; };
    return (t) => { const dt = Math.min(.05, t - last); last = t; TUR.getWorldPosition(tw);
      for (const a of AST) { if (!a.alive) { if (t > a.next) spawn(a, t); continue; } a.m.position.addScaledVector(a.v, dt); a.m.rotation.x += a.spin.x * dt; a.m.rotation.y += a.spin.y * dt;
        if (a.m.position.distanceTo(tw) < 12) { a.alive = false; a.m.visible = false; a.next = t + 2; } }
      if (!tgt || !tgt.alive) { tgt = null; let bd = 120; for (const a of AST) if (a.alive) { const d = a.m.position.distanceTo(tw); if (d < bd) { bd = d; tgt = a; } } }
      let yT = .6 * Math.sin(t * .4), pT = -.15;
      if (tgt) { const loc = TUR.worldToLocal(tmp.copy(tgt.m.position)); yT = Math.atan2(loc.x, loc.z); pT = -Math.atan2(loc.y - 1.6, Math.hypot(loc.x, loc.z)); }
      let dy = yT - yawC; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yawC += dy * Math.min(1, dt * 5); pitC += (Math.max(-1.2, Math.min(.2, pT)) - pitC) * Math.min(1, dt * 5);
      U.yaw.rotation.y = yawC; U.pitch.rotation.x = pitC; U.dish.rotation.y = t * 2.2;
      if (tgt && t - fireT > .6 && Math.abs(dy) < .06 && tgt.m.position.distanceTo(tw) < 70) { fireT = t; tgt.hitAt = t + .12; }
      const firing = t - fireT < .22; laserM.opacity = firing ? .9 * (1 - (t - fireT) / .22) + .1 : 0;
      LAS.forEach((l, i) => { l.visible = firing && !!tgt; if (!l.visible) return; U.barrels[i].localToWorld(tip.set(0, 0, U.barrels[i].userData.tipZ || 2.5)); l.position.copy(tip); l.lookAt(tgt.m.position); l.scale.set(1, 1, tip.distanceTo(tgt.m.position)); });
      if (tgt && tgt.hitAt && t > tgt.hitAt) { tgt.hitAt = 0; tgt.alive = false; tgt.m.visible = false; tgt.next = t + 1.2 + Math.random() * 2.5; flT = t; flP.copy(tgt.m.position); DEB.forEach(d => { d.position.copy(flP); d.visible = true; }); tgt = null; }
      const ex = t - flT; FL.position.copy(flP); FL.material.opacity = ex < .7 ? 1 - ex / .7 : 0; FL.scale.setScalar(4 + 16 * Math.min(1, ex / .5)); FL.visible = ex < .7;
      DEB.forEach(d => { if (!d.visible) return; if (ex > 2.2) { d.visible = false; return; } d.position.copy(flP).addScaledVector(d.userData.v, ex); d.position.y -= 3 * ex * ex; d.rotation.set(d.userData.w.x * ex, d.userData.w.y * ex, d.userData.w.z * ex); }); }; })();
  }
  L5.addLivery(ROCK_IG, 'ig', { letters: false }); { const bb = L5.padBillboard('ig'); bb.position.set(-8, .55, 47); S.add(bb); }
  L5.addLivery(ROCK_YT, 'yt', { letters: true }); { const bb = L5.padBillboard('yt'); bb.position.set(YTX, .55, 45); S.add(bb); }
  ROCK_YT.userData.plume.userData.set(0, 0);
  const LAB = {}; for (const [k, x] of [['ig', 0], ['yt', YTX]]) { const d = DAT[k], f = d.seats.filter(e => e[1] || e[3]).length; LAB[k] = L5.labelSprite(k, 'FULL · ON THE WAY TO THE MOON 🚀', 1.4); LAB[k].position.set(x, 128 + (k === 'yt' ? YT_ALT : IG_ALT), 0); S.add(LAB[k]); LAB[k].visible = k !== P; }
  S.add(new THREE.AmbientLight(0xfff0e0, .35));
  const moonT = Z.moonTex(); const MOON = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 24), new THREE.MeshStandardMaterial({ map: moonT, emissive: 0xffffff, emissiveMap: moonT, emissiveIntensity: .45, roughness: 1, fog: false }));
  MOON.position.set(2600, 5200, -7400); S.add(MOON);
  setLoad(.8); await sleep(16);
  // ---------- phones: shrink big canvas textures so the tab doesn't run out of memory ----------
  if (MAXT < 8192) { const seen = new Set(); const shrink = (t) => { if (!t || seen.has(t)) return; seen.add(t); const im = t.image; if (!im || !im.width || !(im instanceof HTMLCanvasElement || im instanceof HTMLImageElement)) return;
      const sc = MAXT / Math.max(im.width, im.height); if (sc >= 1) return; const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * sc)); c.height = Math.max(1, Math.round(im.height * sc)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const upd = t.userData && t.userData.draw; t.image = c; t.needsUpdate = true; if (upd) { t.userData.draw = () => {}; t.userData.dead = 1; } };
    const drop = (t) => { if (!t || t.userData.__drop || (t.userData.draw && !t.userData.dead) || t.isVideoTexture) return; t.userData.__drop = 1; const w = t.image && t.image.width, h = t.image && t.image.height; if (!w) return; (window.__dropped = window.__dropped || []).push(t); t.onUpdate = () => { t.image = { width: w, height: h }; t.onUpdate = null; }; };
    S.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'alphaMap', 'clearcoatNormalMap'].forEach(k => shrink(m[k]))); }); }
  await sleep(16);

  // ---------- seats ----------
  function mkPlat(p, R0, d) { const L = { p, ROCK: R0, RU: R0.userData, data: d, NAME: {}, GOLD: new Set(), BYUSER: new Map(), ANON: new Set(), filled: 0, PLATES: [] };
    for (const [n, u, g, a] of d.seats) { if (g) L.GOLD.add(n); if (u) { L.NAME[n] = u; L.BYUSER.set(u.toLowerCase(), n); L.filled++; } else if (a) { L.ANON.add(n); L.filled++; } } L.users = [...L.BYUSER.keys()]; return L; }
  const PL = { ig: mkPlat('ig', ROCK_IG, DAT.ig), yt: mkPlat('yt', ROCK_YT, DAT.yt) };
  let NAME, GOLD, BYUSER, ANON, PLATES, users, filled;
  function bind(L) { P = L.p; YT = P === 'yt'; OTHER = YT ? 'ig' : 'yt'; PQ = YT ? '?p=yt&' : '?'; ROCK = L.ROCK; RU = L.RU; data = L.data; NAME = L.NAME; GOLD = L.GOLD; BYUSER = L.BYUSER; ANON = L.ANON; PLATES = L.PLATES; users = L.users; filled = L.filled; }
  bind(PL[P]);
  const EMPTY = new THREE.Color(0x56637d), FULL = new THREE.Color(0xff8a2a), FULLY = new THREE.Color(0xff2a3a), GC = new THREE.Color(0xfff27a), m4 = new THREE.Matrix4(), s1 = new THREE.Vector3(), cc = new THREE.Color();
  function paintSeats(L = PL[P]) { const { RU, GOLD, NAME, ANON } = L, YT = L.p === 'yt'; for (let i = 0; i < Z.NSEAT; i++) { const n = i + 1; const hid = RU.heroIdx && RU.heroIdx.has(i); const [pp, qq] = RU.base[i]; s1.setScalar(hid ? 1e-4 : 1); m4.compose(pp, qq, s1);
      RU.frames.setMatrixAt(i, m4); RU.cush.setMatrixAt(i, m4); RU.cush.setColorAt(i, GOLD.has(n) ? GC : (NAME[n] || ANON.has(n) ? (YT ? FULLY : FULL) : EMPTY)); }
    RU.frames.instanceMatrix.needsUpdate = RU.cush.instanceMatrix.needsUpdate = true; RU.cush.instanceColor.needsUpdate = true; }
  paintSeats(PL.ig); paintSeats(PL.yt);
  // ---------- name plates on every filled seat (texture atlases, one merged mesh each) ----------
  try { await document.fonts.load('48px Anton'); } catch (e) {}
  // ---------- name plates: only near the camera (or the searched seat), rebuilt on the fly ----------
  const PL_R = 15, PL_MAX = MOBILE ? 64 : 128;
  function atlasMesh(L, chunk) { const { RU, NAME, GOLD } = L; const CW = MOBILE ? 128 : 256, CH = CW / 2, AW = MOBILE ? 1024 : 2048, NX = Math.floor(AW / CW), AH = Math.max(CH, Math.ceil(chunk.length / NX) * CH), K = CH / 64;
    const plateQ = [[0, 1.2, -.152, .4, .2, 0], [0, .92, -.283, .46, .23, Math.PI]]; const v = new THREE.Vector3(), ry = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d'); g.textAlign = 'center'; const pos = [], uv = [], idx = [];
    chunk.forEach((n, k) => { const cx = (k % NX) * CW, cy = Math.floor(k / NX) * CH; const gold = GOLD.has(n);
      g.fillStyle = gold ? '#e2a21a' : '#141a26'; g.fillRect(cx, cy, CW, CH); g.strokeStyle = gold ? '#7a4a00' : '#ff8a2a'; g.lineWidth = 3 * K; g.strokeRect(cx + 2 * K, cy + 2 * K, CW - 4 * K, CH - 4 * K);
      g.font = Math.round(13 * K) + 'px Anton, Impact, sans-serif'; g.fillStyle = gold ? '#3a2000' : '#ffa040'; g.fillText((gold ? '★ ' : '') + 'SEAT #' + String(n).padStart(4, '0'), cx + CW / 2, cy + 18 * K);
      let fs = Math.round(24 * K); const nm = '@' + NAME[n]; g.font = fs + 'px Anton, Impact, sans-serif'; while (g.measureText(nm).width > CW - 14 * K && fs > 8 * K) { fs--; g.font = fs + 'px Anton, Impact, sans-serif'; }
      g.fillStyle = gold ? '#2a1600' : '#ffffff'; g.fillText(nm, cx + CW / 2, cy + 36 * K + fs * .42);
      const u0 = cx / AW, u1 = (cx + CW) / AW, v0 = 1 - (cy + CH) / AH, v1 = 1 - cy / AH; const [pp, qq] = RU.base[n - 1];
      for (const [px, py, pz, w, h, rot] of plateQ) { const base = pos.length / 3; ry.setFromAxisAngle(up, rot);
        for (const [dx, dy, uu, vv] of [[-w / 2, -h / 2, u0, v0], [w / 2, -h / 2, u1, v0], [w / 2, h / 2, u1, v1], [-w / 2, h / 2, u0, v1]]) { v.set(dx, dy, 0).applyQuaternion(ry); v.x += px; v.y += py; v.z += pz; v.applyQuaternion(qq).add(pp); pos.push(v.x, v.y, v.z); uv.push(uu, vv); }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); mesh.userData.seats = chunk; return mesh; }
  const plv = new THREE.Vector3();
  function updatePlates(L, force) { const now = performance.now(); if (!force && now - (L.plT || 0) < 350) return; L.plT = now;
    if (!L.named) L.named = Object.keys(L.NAME).map(Number);
    L.ROCK.updateMatrixWorld(); plv.copy(cam.position); L.ROCK.worldToLocal(plv);
    let list = [];
    if (HIGH) list = L.named.slice(); else if (Math.hypot(plv.x, plv.z) < 34) { const r2 = PL_R * PL_R; const c = []; for (const n of L.named) { const p = L.RU.base[n - 1][0]; const dx = p.x - plv.x, dy = p.y - plv.y, dz = p.z - plv.z; const d = dx * dx + dy * dy + dz * dz; if (d < r2) c.push([d, n]); }
      c.sort((a, b) => a[0] - b[0]); list = c.slice(0, PL_MAX).map(x => x[1]); }
    if (L === PL[P] && sel && L.NAME[sel] && !list.includes(sel)) list.push(sel);
    list.sort((a, b) => a - b); const key = list.join(',');
    if (key === L.plKey) return; L.plKey = key;
    for (const m of L.PLATES) { L.ROCK.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } L.PLATES.length = 0;
    for (let i = 0; i < list.length; i += 256) { const m = atlasMesh(L, list.slice(i, i + 256)); L.PLATES.push(m); L.ROCK.add(m); } }
  async function buildPlates(L) { updatePlates(L, true); }
  // ---------- performance: drop extra lights, small shadow casters ----------
  for (const L of [PL.ig, PL.yt]) { L.RU.frames.castShadow = L.RU.cush.castShadow = false; L.RU.frames.receiveShadow = L.RU.cush.receiveShadow = false; }
  { const kill = []; S.traverse(o => { if (o.isPointLight || o.isSpotLight) kill.push(o); }); kill.forEach(o => o.parent && o.parent.remove(o)); }
  for (const L of [PL.ig, PL.yt]) L.ROCK.traverse(o => { if (o.isMesh && o !== L.RU.frames && o !== L.RU.cush) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 2.5) o.castShadow = false; } });
  // ---------- performance: physical (clearcoat) materials -> standard, no full-height warp aura ----------
  if (!HIGH) { const cache = new Map(); const KEYS = ['color', 'map', 'roughness', 'metalness', 'emissive', 'emissiveMap', 'emissiveIntensity', 'transparent', 'opacity', 'side', 'depthWrite', 'alphaTest', 'normalMap', 'bumpMap', 'bumpScale', 'vertexColors', 'envMapIntensity'];
    const sw = (m) => { if (!m || !m.isMeshPhysicalMaterial) return m; if (cache.has(m)) return cache.get(m); const n = new THREE.MeshStandardMaterial(); for (const k of KEYS) if (m[k] !== undefined && m[k] !== null) n[k] = (m[k].isColor) ? m[k].clone() : m[k];
      if (m.transmission > 0) { n.transparent = true; n.opacity = Math.min(n.opacity, .35); } cache.set(m, n); return n; };
    S.traverse(o => { if (o.isMesh && !o.isInstancedMesh || (o.isInstancedMesh)) o.material = Array.isArray(o.material) ? o.material.map(sw) : sw(o.material); }); }
  OMNI.aura.visible = false;
  if (HIGH) { S.add(new THREE.HemisphereLight(0xd6e4ff, 0x5a4634, .4)); R.toneMappingExposure = .9; }
  { const b = $('gfx'); if (b) { b.querySelector('span').textContent = 'GRAPHICS: ' + (HIGH ? 'HIGH' : 'LOW'); b.classList.toggle('on', HIGH);
    b.onclick = () => { try { localStorage.setItem('rk_gfx', HIGH ? 'low' : 'high'); } catch (e) {} toast(HIGH ? 'Switching to LOW graphics…' : 'Switching to HIGH graphics (needs a strong phone/PC)…'); setTimeout(() => location.reload(), 600); }; } }
  // ---------- YouTube rocket is flying to the Moon: engine plumes + contrail ----------
  const YVP = []; { const U = ROCK_YT.userData; const add = (old, r, len) => { const p = K10.makeVPlume(r, len); p.position.copy(old.position); old.parent.add(p); YVP.push(p); };
    add(U.plume, Z.RR * .78, 85); YB.forEach(g => add(g.userData.b.userData.plume, 1.7, 32)); SONIC.list.forEach(g => add(g.userData.b.userData.PL, 2.3, 38)); }
  { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.06, 'rgba(255,250,240,.75)'); gr.addColorStop(.5, 'rgba(240,236,228,.45)'); gr.addColorStop(1, 'rgba(230,226,218,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
    const t = new THREE.CanvasTexture(c); const H = YT_ALT - 60; const trail = new THREE.Mesh(new THREE.CylinderGeometry(7, 34, H, 32, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    trail.position.set(YTX, H / 2 + 2, 0); S.add(trail);
    const H2 = IG_ALT - 60; const trail2 = new THREE.Mesh(new THREE.CylinderGeometry(7, 34, H2, 32, 1, true), trail.material); trail2.position.set(0, H2 / 2 + 2, 0); S.add(trail2); }
  const IVP = []; { const U = ROCK_IG.userData; const add = (old, r, len) => { const p = K10.makeVPlume(r, len); p.position.copy(old.position); old.parent.add(p); IVP.push(p); };
    add(U.plume, Z.RR * .78, 85); BOOST.forEach(g => add(g.userData.b.userData.plume, 1.7, 32)); }
  // highlight marker
  // highlight marker
  const MK = new THREE.Group(); ROCK.add(MK); MK.visible = false;
  const ringM = new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: .9, depthWrite: false }); const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .55, 40), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; MK.add(ring);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(.16, .34, 16), new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: 0xff6a10, emissiveIntensity: .8 })); arrow.rotation.x = Math.PI; MK.add(arrow);

  // ---------- stats ----------
  function applyStats() { $('stEp').textContent = 'EP. ' + data.episode; $('stSeats').textContent = filled.toLocaleString() + ' / 5,000'; $('barSeats').style.width = (filled / 50) + '%';
  $('stFuel').textContent = data.fuel.toLocaleString() + ' L'; $('barFuel').style.width = Math.min(100, Math.max(1, data.fuel / 3840)) + '%';
  } applyStats();
  for (const L of [PL.ig, PL.yt]) L.RU.setFuel(Math.min(1, Math.max(.0006, L.data.fuel / 384000)));

  // ---------- camera tour + fly ----------
  let mode = 'tour', fly = null, sel = null; let T0 = performance.now();
  const tourPose = (t) => { const a = .35 + t * .06; const oth = PL[OTHER].ROCK.position, ox = ROCK.position.x * .72 + oth.x * .28, oz = ROCK.position.z * .72 + oth.z * .28; const hy = ROCK.position.y - 16.4; return { p: new THREE.Vector3(ox + 175 * Math.sin(a), hy + 50 + 10 * Math.sin(t * .2), oz + 175 * Math.cos(a)), g: new THREE.Vector3(ox, hy + 56, oz) }; };
  { const p = tourPose(0); cam.position.copy(p.p); controls.target.copy(p.g); }
  controls.addEventListener('start', () => { if (mode === 'tour') mode = 'free'; });
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function flyTo(p, g, dur = 1.8) { fly = { p0: cam.position.clone(), g0: controls.target.clone(), p1: p, g1: g, t0: performance.now(), d: dur * 1000 }; mode = 'fly'; controls.enabled = false; }
  function seatView(n) { const i = n - 1, s = RU.layout[i]; const [pp] = RU.base[i]; const W = new THREE.Vector3(pp.x + ROCK.position.x, pp.y + ROCK.position.y, pp.z + ROCK.position.z); const o = new THREE.Vector3(Math.sin(s.a), 0, Math.cos(s.a));
    const aa = Math.atan2(Math.sin(s.a), Math.cos(s.a)); const inCut = Math.abs(aa) < Z.CUT / 2 - .06 && s.r > 8.5;
    let P, G; if (inCut) { P = W.clone().addScaledVector(o, 4.4).add(new THREE.Vector3(0, 2.6, 0)); G = W.clone().add(new THREE.Vector3(0, 1.1, 0)); }
    else if (s.r > 8.5) { P = W.clone().addScaledVector(o, -1.8).add(new THREE.Vector3(0, 2.5, 0)); G = W.clone().add(new THREE.Vector3(0, .95, 0)); }
    else { const d = Math.min(2.0, 9.25 - s.r); P = W.clone().addScaledVector(o, d).add(new THREE.Vector3(0, 2.6, 0)); G = W.clone().add(new THREE.Vector3(0, 1.15, 0)); }
    if (innerWidth / innerHeight < .8) G.y += .55;
    return { P, G, W }; }
  function select(n) { $('ucard').classList.add('hidden'); if (sel) paintSeats(); sel = n; const i = n - 1; const ring0 = RU.layout[i];
    const [pp, qq] = RU.base[i]; MK.position.copy(pp); MK.quaternion.copy(qq); MK.visible = true; const g = GOLD.has(n); ringM.color.set(g ? 0xffd23a : 0xff8a2a); arrow.material.color.set(g ? 0xffd23a : 0xff8a2a);
    const v = seatView(n); flyTo(v.P, v.G, 2.2);
    // card
    $('notfound').classList.add('hidden'); const c = $('card'); c.classList.remove('hidden'); c.classList.toggle('isgold', g); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    const who = NAME[n] ? '@' + NAME[n] : ANON.has(n) ? (YT ? 'A YOUTUBE SUBSCRIBER' : 'AN INSTAGRAM FOLLOWER') : (g ? '★ RESERVED ★' : 'EMPTY SEAT'); $('cGold').classList.toggle('hidden', !g); $('cUser').textContent = who; $('share').classList.toggle('hidden', !NAME[n]); $('cSeat').textContent = '#' + String(n).padStart(4, '0');
    $('cDeck').textContent = 10 - ring0.deck; const radii = [...new Set(RU.layout.filter(L => L.deck === ring0.deck).map(L => L.r))].sort((a, b) => b - a); $('cRing').textContent = radii.indexOf(ring0.r) + 1;
    $('tag').className = g ? 'g' : ''; $('tag').textContent = NAME[n] ? '@' + NAME[n] : 'SEAT #' + n;
    history.replaceState(null, '', new URL(PQ + (NAME[n] ? 'u=' + encodeURIComponent(NAME[n]) : 'seat=' + n), location.href).href); if (g && NAME[n]) confetti();
    if (ANON.has(n)) toast('Is this you? Comment under the latest ' + (YT ? 'YouTube' : 'Instagram') + ' episode to put your name on it!'); else if (!NAME[n]) toast(g ? 'A secret seat… ' + (YT ? 'comment' : 'follow') + ' to claim one 👀' : 'This seat is free — ' + (YT ? 'subscribe + comment' : 'follow') + ' to claim it!');
  }
  function confetti() { for (let i = 0; i < 70; i++) { const d = document.createElement('div'); d.className = 'confetti'; d.style.left = Math.random() * 100 + 'vw'; d.style.background = ['#ffd23a', '#ff8a2a', '#fff0b0', '#e2a21a'][i % 4];
    d.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; d.style.animationDelay = Math.random() * .5 + 's'; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); } }
  function backToRocket() { paintSeats(); sel = null; MK.visible = false; $('card').classList.add('hidden'); $('tag').classList.add('hidden');
    const t = (performance.now() - T0) / 1000; const p = tourPose(t); flyTo(p.p, p.g, 1.8); fly.after = 'tour'; history.replaceState(null, '', YT ? location.pathname + '?p=yt' : location.pathname); }
  $('cardX').onclick = () => $('card').classList.add('hidden'); $('tour').onclick = backToRocket; $('home').onclick = () => { $('ucard').classList.add('hidden'); backToRocket(); };
  async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) {} try { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; } }
  $('share').onclick = async () => { if (!sel) return; const url = new URL(PQ + (NAME[sel] ? 'u=' + encodeURIComponent(NAME[sel]) : 'seat=' + sel), location.href).href; const txt = `I'm on the ${YT ? 'YouTube' : 'Instagram'} rocket to the Moon 🚀 Seat #${sel} — find yours:`;
    if (MOBILE && navigator.share) { try { await navigator.share({ title: 'My seat 🚀', text: txt, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    toast((await copyText(txt + ' ' + url)) ? '✅ Link copied! Paste it in your story or DMs' : url); };
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.add('hidden'), 1800); }

  // ---------- search ----------
  const q = $('q'), sugg = $('sugg'); let cur = [], on = 0;
  const norm = (s) => s.trim().toLowerCase().replace(/^@/, '');
  const seatNum = (v) => { const m = v.trim().replace(/^seat\s*/i, '').match(/^#?(\d{1,4})$/); const n = m ? parseInt(m[1], 10) : 0; return n >= 1 && n <= 5000 ? n : 0; };
  if (MOBILE) q.placeholder = 'Your @username or seat #';
  function render() { const s = norm(q.value); sugg.innerHTML = ''; cur = []; if (!s) return;
    const sn = seatNum(q.value); if (sn) { const d = document.createElement('div'); d.className = 'sg on' + (GOLD.has(sn) ? ' gold' : ''); d.innerHTML = `<span>🎟️ Seat #${String(sn).padStart(4, '0')}</span><em>${NAME[sn] ? '@' + NAME[sn] : 'EMPTY'}</em>`;
      d.onpointerdown = (e) => { e.preventDefault(); sugg.innerHTML = ''; q.blur(); select(sn); }; sugg.appendChild(d); return; }
    cur = users.filter(u => u.includes(s)).sort((a, b) => (a.startsWith(s) ? 0 : 1) - (b.startsWith(s) ? 0 : 1) || a.length - b.length).slice(0, 6); on = 0;
    cur.forEach((u, k) => { const n = BYUSER.get(u); const d = document.createElement('div'); d.className = 'sg' + (k === on ? ' on' : '') + (GOLD.has(n) ? ' gold' : ''); d.innerHTML = `<span>@${NAME[n]}</span><em>SEAT #${String(n).padStart(4, '0')}</em>`;
      d.onpointerdown = (e) => { e.preventDefault(); choose(u); }; sugg.appendChild(d); }); }
  function choose(u) { sugg.innerHTML = ''; q.blur(); const n = BYUSER.get(u); q.value = '@' + NAME[n]; select(n); }
  function submit() { const s = norm(q.value); if (!s) return; { const sn = seatNum(q.value); if (sn) { sugg.innerHTML = ''; q.blur(); return select(sn); } } if (BYUSER.has(s)) return choose(s); if (cur.length) return choose(cur[on]);
    sugg.innerHTML = ''; $('card').classList.add('hidden');
    if (PL[OTHER].BYUSER.has(s)) { toast('Found you on the ' + (OTHER === 'yt' ? 'YouTube' : 'Instagram') + ' rocket 🚀'); setPlat(OTHER, false); return choose(s); }
    $('notfound').classList.remove('hidden'); setTimeout(() => $('notfound').classList.add('hidden'), 5000); }
  let OTH = null; async function otherHas(s) { try { if (!OTH) OTH = await (await fetch(DATA[OTHER], { cache: 'no-store' })).json(); const r = OTH.seats.find(x => x[1] && x[1].toLowerCase() === s); return r ? r[1] : null; } catch (e) { return null; } }
  q.addEventListener('input', render); $('go').onclick = submit;
  const qn = $('qn'); const seatGo = () => { const n = parseInt(qn.value, 10); if (!(n >= 1 && n <= 5000)) { toast('Seats go from 1 to 5,000'); return; } qn.blur(); select(n); };
  $('gon').onclick = seatGo; qn.addEventListener('keydown', (e) => { if (e.key === 'Enter') seatGo(); });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (!cur.length) return; on = (on + (e.key === 'ArrowUp' ? 1 : -1) + cur.length) % cur.length; [...sugg.children].forEach((c, k) => c.classList.toggle('on', k === on)); } });
  q.addEventListener('blur', () => setTimeout(() => sugg.innerHTML = '', 150));

  // ---------- upgrades: pins + click to see who asked for it ----------
  const UPG_YT = [
    { name: 'GLASS NOSE CONE', icon: '🔺', by: ["sivavizag5522", "Luminosity-m4b", "ntekecoangae1505", "ParkHoodie", "macherry-cy7lg", "gtechfirst9375", "aimeelicerio1821", "kanaan.sari", "shaurya.rarebreed"], objs: [NOSE.root], pin: () => NOSE.root, yt: 1 },
    { name: 'ESCAPE PODS', icon: '🛟', by: ["JacobSoetiono", "Elliotplays-1", "aldinsalihovic4443", "IssAKhan_14", "Uiia-f5c", "rhemzverdejo3413", "Jesseking7-yt", "EresaldeGatmaitan"], objs: PODS.pods.map(p => p.pod), pin: () => PODS.pods[0].pod, yt: 1 },
    { name: 'CAPTAIN', icon: '🧑‍✈️', by: ['Miner-g6s'], objs: [YHUB], pin: () => YHUB, yt: 1 },
    { name: 'BOOSTERS', icon: '🚀', by: ["AndrewCamacho-q2b", "AllS-dz5xe", "xueqiren1492", "Miner-g6s", "NOTNOOBs", "rheaumel3116", "space_astroid-sd", "amandakeevill2174", "hayden610", "patrickmilligan-i6z", "Cutie-Four", "roblox_obby2003", "PratimaSoreng-g4u8f", "chelle.0818", "+ 21 more"], objs: YB, pin: () => YB[0], yt: 1 },
    { name: 'FINS', icon: '🪽', by: ["space_astroid-sd", "JyotirmayeePanda-w6l", "aimeelicerio1821", "JulianWaters-z7z", "ntekecoangae1505", "SAMPADas-q8x"], objs: YF.fins, pin: () => YF.fins[0], yt: 1 },
    { name: 'CREW DECK', icon: '🛋️', by: ['PM1124Studios'], objs: [DECK.root], pin: () => DECK.computer, yt: 1 },
    { name: 'RADIO WORKER', icon: '📻', by: ['PM1124Studios'], objs: [DECK.radio], pin: () => DECK.radio, yt: 1 },
    { name: 'COPILOT', icon: '🧑‍✈️', by: ['tin_loftagel'], objs: [YHUB.userData.copilot], pin: () => YHUB.userData.copilot, yt: 1 },
    { name: 'SUPER BOOSTER', icon: '🚀', by: ['iks_kir'], objs: [SUPB.B], pin: () => SUPB.B, yt: 1 },
    { name: 'ESCAPE POD XL', icon: '🛟', by: ['iks_kir'], objs: [PODXL.P], pin: () => PODXL.P, yt: 1 },
    { name: 'SONIC BOOSTERS', icon: '💥', by: ['SamanthaFedelis-x5y'], objs: SONIC.list, pin: () => SONIC.list[0].userData.b, yt: 1 },
    { name: 'SUPPLY BAY (FOOD · AIR · WATER)', icon: '🥫', by: ['SamanthaFedelis-x5y'], objs: [SUP.B], pin: () => SUP.B, yt: 1 },
  ]; const UPG_IG = [
    { name: 'RAZOR-SHARP NOSE CONE', icon: '🔺', by: ['veo_fdx.44'], objs: [NOSE9.G], pin: () => NOSE9.G },
    { name: 'TELEPORTER', icon: '🌀', by: ['saravana_sai23_king'], objs: [TELE], pin: () => TELE },
    { name: 'OMNI ENGINE', icon: '♾️', by: ['dingustheidio1'], objs: OMNI.rings, pin: () => OMNI.rings[2] },
    { name: 'MEGA BOOSTERS', icon: '🔥', by: ["terminal_yt_ig", "aron101221", "saksham_das_123", "julian_ch12321", "daivikk._.n", "vihuchamps", "manucimuca", "keerat_ramgarhia_23", "1tz_ay7an", "santhoshjaladharan", "jakubbolcek", "jhaylogoalamud", "mr.kolar_paya_da", "realkreetboy", "+ 11 more"], objs: BOOST, pin: () => BOOST[1] },
    { name: 'FINS', icon: '🪽', by: ["its.miles_02", "hamad.alhersh", "kanaan.sari", "agrawaishaanl908", "vasudev.k.nair", "jihed.b.h_", "ian.conte"], objs: IGF.fins, pin: () => IGF.fins[0] },
    { name: 'SECURITY GUARD', icon: '🛡️', by: ['mohsinazlaan'], objs: [SEC.root], pin: () => SEC.root },
    { name: 'MED BAY', icon: '🩺', by: ['eason82305', 'lukikm_'], objs: [MED.deck], pin: () => MED.deck },
    { name: 'NAVIGATOR', icon: '🧭', by: ['vasudev.k.nair'], objs: [NAV.root], pin: () => NAV.root },
    { name: '4 HYPER BOOSTERS', icon: '🚀', by: ['itsyo.urace', 'leolang13', 'zyjahn', 'vikas_raj_4067', 'its_me_udeep', 'cskhero7'], objs: BOOST, pin: () => BOOST[0] },
    { name: 'PIZZA OVEN', icon: '🍕', by: ['mark_sebastian___'], objs: [FOOD.pizza], pin: () => FOOD.pizza, dy: 3.2 },
    { name: 'HOTDOG STAND', icon: '🌭', by: ['benjamin1235373'], objs: [FOOD.hotdog], pin: () => FOOD.hotdog },
    { name: 'CAR GARAGE', icon: '🚗', by: ['sere.ne_x.o', 'shaswanth._m'], objs: [GAR.deck], pin: () => GAR.deck },
    { name: 'PILOT SEAT + LIFE SUPPORT', icon: '🧑‍✈️', by: ['_patrick._24', 'morkor_124', 'imroo566'], objs: [HUB], pin: () => HUB },
    { name: 'HEAT SHIELD', icon: '🛡️', by: ['imroo566'], objs: [SHIELD], pin: () => SHIELD, back: true },
    { name: 'CO-PILOT SEAT', icon: '🧑‍✈️', by: ['chinmaygehlot', 'nayuns_jasper'], objs: [HUB.userData.copilot], pin: () => HUB.userData.copilot },
    { name: 'ARCADE + GAMING LOUNGE', icon: '🕹️', by: ['reighn_dominique', 'pr1tvm_ambasta'], objs: [ARC.deck], pin: () => ARC.deck },
    { name: 'MOVIE THEATER', icon: '🎬', by: ['jimmy.maritz1'], objs: [CIN.deck], pin: () => CIN.deck },
    { name: 'DONUT STAND', icon: '🍩', by: ['unbothered_aru2513'], objs: [DON], pin: () => DON },
    { name: 'SOLAR PANELS', icon: '☀️', by: ['its_gi.an'], objs: SOLAR.wings.map(w => w.root), pin: () => SOLAR.wings[0].root },
    { name: 'LANDING GEAR', icon: '🦿', by: ['urvakshpatel864'], objs: GEAR.legs.map(l => l.g), pin: () => GEAR.legs[0].g },
    { name: 'CONSOLE LOUNGE', icon: '🎮', by: ['milenkovic__ognjen'], objs: [LOUNGE], pin: () => LOUNGE },
    { name: 'SCIENTIST', icon: '🔬', by: ['__jose__277__'], objs: [MC.sci], pin: () => MC.sci },
    { name: 'CHIEF ENGINEER', icon: '🛠️', by: ['nanakojonhyiraagyeman'], objs: [MC.eng], pin: () => MC.eng },
    { name: 'MISSION CONTROL (CREW)', icon: '🛰️', by: ['__jose__277__', 'nanakojonhyiraagyeman', 'mxjhail.1'], objs: [MC.deck], pin: () => MC.deck },
    { name: 'GUNNER SEAT', icon: '🎯', by: ['mxjhail.1'], objs: [POD], pin: () => POD },
    { name: 'ASTEROID DEFENSE TURRET', icon: '☄️', by: ['mxjhail.1', 'satturn_0211'], objs: [TUR], pin: () => TUR },
    { name: 'FLAPS', icon: '🪽', by: ['sariya._.lux'], objs: FLAPS, pin: () => FLAPS[0] },
  ]; const UPG = [...UPG_IG, ...UPG_YT];
  const box = new THREE.Box3(), ctr = new THREE.Vector3(), sz = new THREE.Vector3();
  UPG.forEach(u => { u.center = () => { box.makeEmpty(); u.objs.forEach(o => box.expandByObject(o)); return box.getCenter(ctr).clone(); };
    u.pinPos = () => { box.setFromObject(u.pin()); box.getCenter(ctr); box.getSize(sz); return u.back ? new THREE.Vector3(-12, 70, -6) : ctr.clone().add(new THREE.Vector3(0, sz.y / 2 + 1 + (u.dy || 0), 0)); };
 });
  function inspect(u) { const up = u.yt ? 'yt' : 'ig'; if (up !== P) setPlat(up, false); if (sel) { paintSeats(); sel = null; MK.visible = false; $('card').classList.add('hidden'); }
    const c = u.center(), o = u.back ? new THREE.Vector3(-.6, 0, -.8) : new THREE.Vector3(c.x - ROCK.position.x, 0, c.z - ROCK.position.z).normalize(); box.makeEmpty(); u.objs.forEach(ob => box.expandByObject(ob)); box.getSize(sz);
    const d = Math.min(120, Math.max(10, sz.length() * 1.3)); flyTo(c.clone().addScaledVector(o.lengthSq() > .01 ? o : new THREE.Vector3(0, 0, 1), d).add(new THREE.Vector3(0, d * .35, 0)), c, 1.8);
    const k = $('ucard'); k.classList.remove('hidden'); k.style.animation = 'none'; void k.offsetWidth; k.style.animation = '';
    $('uName').textContent = u.icon + ' ' + u.name; $('uBy').innerHTML = ''; u.by.forEach(n => { const a = document.createElement(n.startsWith('+') ? 'span' : 'a'); if (!n.startsWith('+')) { a.href = u.yt ? 'https://www.youtube.com/@' + n : 'https://www.instagram.com/' + n + '/'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '@' + n; } else a.textContent = n; $('uBy').appendChild(a); }); }
  $('ucardX').onclick = () => $('ucard').classList.add('hidden');
  // click on the 3D model itself
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
    const hits = ray.intersectObjects([PL.ig.ROCK, PL.yt.ROCK], true); let seatHit = null, upHit = null;
    for (const h of hits) { if (!seatHit) for (const L of [PL.ig, PL.yt]) { if ((h.object === L.RU.cush || h.object === L.RU.frames) && h.instanceId != null) seatHit = { n: h.instanceId + 1, d: h.distance, L };
        else if (L.PLATES.includes(h.object) && h.faceIndex != null) seatHit = { n: h.object.userData.seats[Math.floor(h.faceIndex / 4)], d: h.distance, L }; }
      if (!upHit) { let o = h.object; while (o) { const u = UPG.find(x => x.objs.includes(o)); if (u) { upHit = { u, d: h.distance }; break; } o = o.parent; } }
      if (seatHit && upHit) break; }
    if (seatHit && (!upHit || upHit.u.name === 'HEAT SHIELD' || seatHit.d < upHit.d + 1.5)) { if (seatHit.L.p !== P) setPlat(seatHit.L.p, false); return select(seatHit.n); } if (upHit) return inspect(upHit.u); });
  // ---------- WASD flying (keyboard / desktop only) ----------
  const KEYS = new Set(); const typing = () => document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
  addEventListener('keydown', (e) => { if (typing() || MOBILE) return; const k = e.key.toLowerCase(); if ('wasdqe'.includes(k) && k.length === 1 || k === ' ' || k === 'shift') { KEYS.add(k); if (k === ' ') e.preventDefault(); } });
  addEventListener('keyup', (e) => KEYS.delete(e.key.toLowerCase())); addEventListener('blur', () => KEYS.clear());
  const fw = new THREE.Vector3(), rt = new THREE.Vector3(), mv = new THREE.Vector3(); let lastT = performance.now();
  function wasd() { const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000); lastT = now; if (!KEYS.size || mode === 'fly') return;
    cam.getWorldDirection(fw); fw.y = 0; fw.normalize(); rt.crossVectors(fw, cam.up).normalize(); mv.set(0, 0, 0);
    if (KEYS.has('w')) mv.add(fw); if (KEYS.has('s')) mv.sub(fw); if (KEYS.has('d')) mv.add(rt); if (KEYS.has('a')) mv.sub(rt);
    if (KEYS.has('e') || KEYS.has(' ')) mv.y += 1; if (KEYS.has('q') || KEYS.has('shift')) mv.y -= 1; if (!mv.lengthSq()) return;
    const sp = THREE.MathUtils.clamp(cam.position.distanceTo(controls.target) * 1.2, 6, 120) * (KEYS.has('shift') && mv.y >= 0 ? 2 : 1); mv.normalize().multiplyScalar(sp * dt);
    if (cam.position.y + mv.y < 1.5) mv.y = 1.5 - cam.position.y; cam.position.add(mv); controls.target.add(mv); if (mode === 'tour') mode = 'free'; }
  if (!MOBILE) setTimeout(() => toast('PC: move with W A S D · Q/E for down/up'), 6000);
  // ---------- platform switch: camera flies to that rocket ----------
  function placeSun() { sun.target.position.set(ROCK.position.x, 0, ROCK.position.z); sun.position.copy(sun.target.position).addScaledVector(sunDir, 400); sun.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true; }
  placeSun();
  function setPlat(p, flyCam = true) { if (p === P) return; if (sel) { paintSeats(); sel = null; } MK.visible = false; ['card', 'ucard', 'tag', 'notfound'].forEach(id => $(id).classList.add('hidden'));
    bind(PL[p]); ROCK.add(MK); applyLinks(); applyStats(); placeSun(); LAB.ig.visible = P !== 'ig'; LAB.yt.visible = P !== 'yt'; q.value = ''; sugg.innerHTML = '';
    buildPlates(PL[p]);
    history.replaceState(null, '', YT ? location.pathname + '?p=yt' : location.pathname);
    if (flyCam) { T0 = performance.now(); const pz = tourPose(0); flyTo(pz.p, pz.g, 1.7); fly.after = 'tour'; } }
  window.__setPlat = setPlat;
  // ---------- LOD: low-poly seats from far away, hide small interior rooms when far ----------
  const SLOD = [PL.ig, PL.yt].map(L => { const mk = (m) => { const hi = m.geometry; hi.computeBoundingBox(); const b = hi.boundingBox, sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); return { m, hi, lo: new THREE.BoxGeometry(sz.x, sz.y, sz.z).translate(c.x, c.y, c.z) }; };
    return { L, parts: [mk(L.RU.frames), mk(L.RU.cush)], near: true }; });
  S.updateMatrixWorld(true); const GL = []; for (const L of [PL.ig, PL.yt]) L.ROCK.children.forEach(g => { let n = 0; g.traverse(o => { if (o.isMesh) n++; }); if (n < 12) return; const b = new THREE.Box3().setFromObject(g); const sp = b.getBoundingSphere(new THREE.Sphere()); GL.push({ g, sp }); });
  const lv = new THREE.Vector3();
  function lod(t) { if ((lod.n = (lod.n || 0) + 1) % 4) return;
    for (const s of SLOD) { lv.set(s.L.ROCK.position.x, s.L.ROCK.position.y + 44, s.L.ROCK.position.z); const near = HIGH || cam.position.distanceTo(lv) < 130; if (near !== s.near) { s.near = near; s.parts.forEach(p => { p.m.geometry = near ? p.hi : p.lo; }); s.parts[0].m.visible = near; } }
    for (const o of GL) { const d = cam.position.distanceTo(o.sp.center); o.g.visible = HIGH || d < o.sp.radius * 2.2 || o.sp.radius / d > .03; } }
  // ---------- loop ----------
  const tagEl = $('tag'), tmpV = new THREE.Vector3(); const clock = new THREE.Clock();
  let fN = 0, fT = performance.now(), degraded = 0;
  function loop() { const t = clock.getElapsedTime();
    if (!HIGH && degraded < 2 && ++fN === 90) { const ms = (performance.now() - fT) / 90; if (ms > 26) { degraded++; DPR = Math.max(.75, DPR * .75); R.setPixelRatio(DPR); resize(); if (degraded === 2 || ms > 45) { sun.castShadow = false; degraded = 2; } } fN = 0; fT = performance.now(); }
    { const _q = ((t * 15) | 0) !== loop.q; loop.q = (t * 15) | 0; if (_q) { SONIC.tick(t); TELE.userData.fx(.35, 0, 0, t); } if (((t * 3) | 0) !== loop.g2) { loop.g2 = (t * 3) | 0; TELE.userData.tick(t, 1); } OMNI.set(1, 1, t); const _near = Math.min(cam.position.distanceTo(PL.ig.ROCK.position), cam.position.distanceTo(PL.yt.ROCK.position)) < (HIGH ? 600 : 140); const _hz = HIGH ? 10 : 4; if (_near && ((t * _hz) | 0) !== loop.g) { loop.g = (t * _hz) | 0; DECK.tick(t); } FOOD.pizza.userData.tick(t); FOOD.hotdog.userData.tick(t); DON.userData.tick(t); ARC.gaming.userData.tick && ARC.gaming.userData.tick(t); DEF(t); if (_near && ((t * _hz) | 0) !== loop.f) { loop.f = (t * _hz) | 0; CIN.screenTex.userData.draw(t); LOUNGE.userData.tick(t); MC.tick(t); SEC.tick(t); MED.tick(t); NAV.tick(t); } HUB.userData.tick && HUB.userData.tick(t); } PL.ig.RU.rimLights.emissiveIntensity = PL.yt.RU.rimLights.emissiveIntensity = .6 + .8 * (Math.sin(t * 4) > 0 ? 1 : 0); lod(t); X.M2.greenGlow.emissiveIntensity = 1.2 + .6 * Math.sin(t * 3);
    if (MK.visible) { const k = .5 + .5 * Math.sin(t * 4); if (sel) { RU.cush.setColorAt(sel - 1, GOLD.has(sel) ? cc.setRGB(1, .78 + .17 * k, .2 + .3 * k) : cc.setRGB(1, .5 + .3 * k, .14 + .3 * k)); RU.cush.instanceColor.needsUpdate = true; } ring.scale.setScalar(1 + .25 * k); ringM.opacity = .9 - .5 * k; arrow.position.y = 1.75 + .12 * Math.sin(t * 3); arrow.rotation.y = t * 2; }
    if (mode === 'tour') { const p = tourPose((performance.now() - T0) / 1000); cam.position.lerp(p.p, .02); controls.target.lerp(p.g, .02); }
    if (mode === 'fly' && fly) { const k = Math.min(1, (performance.now() - fly.t0) / fly.d); const e = ease(k);
      const mid = fly.p0.clone().lerp(fly.p1, e); const lift = Math.sin(Math.PI * e) * Math.min(25, fly.p0.distanceTo(fly.p1) * .15); mid.y += lift;
      cam.position.copy(mid); controls.target.copy(fly.g0.clone().lerp(fly.g1, e));
      if (k >= 1) { mode = fly.after || 'free'; fly = null; controls.enabled = true; } }
    { YVP.forEach((p, i) => p.userData.set(1, t + i * .7, .4)); IVP.forEach((p, i) => p.userData.set(1, t + i * .9, .4)); SUPB.fire(1, t, .4); } wasd(); controls.update(); updatePlates(PL[P]); R.render(S, cam);
    if (sel && mode !== 'tour') { const [pp] = RU.base[sel - 1]; tmpV.set(pp.x + ROCK.position.x, pp.y + ROCK.position.y + 2.3, pp.z + ROCK.position.z).project(cam); const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
      tagEl.classList.toggle('hidden', !vis); tagEl.style.left = ((tmpV.x + 1) / 2 * innerWidth) + 'px'; tagEl.style.top = ((1 - tmpV.y) / 2 * innerHeight) + 'px'; } else tagEl.classList.add('hidden');
    $('home').classList.toggle('hidden', mode === 'tour' || (fly && fly.after === 'tour'));
    requestAnimationFrame(loop); }
  window.__dbg = { S, R }; setLoad(.95); await sleep(16); try { if (R.compileAsync) await Promise.race([R.compileAsync(S, cam), sleep(4000)]); else R.compile(S, cam); } catch (e) {} setLoad(1); R.shadowMap.needsUpdate = true; loop(); setTimeout(async () => { await buildPlates(PL[P]); setTimeout(() => { const o = P === 'ig' ? 'yt' : 'ig'; buildPlates(PL[o]); }, 1500); }, 300);
  setTimeout(() => { try { sessionStorage.removeItem('rk_loading'); } catch (e) {} }, 4000);
  setTimeout(() => { ldV = 1; $('ldfill').style.width = '100%'; $('ldpct').textContent = '100%'; $('ldrk').style.left = '100%'; $('ldstep').textContent = STEPS[STEPS.length - 1]; $('loader').classList.add('launch'); setTimeout(() => { $('loader').classList.add('done'); ldDone = true; }, 650); }, 380); setTimeout(() => toast('Tip: tap any upgrade to see who suggested it'), 2500);
  const sp = new URLSearchParams(location.search), pu = sp.get('u'), ps = parseInt(sp.get('seat'), 10); if (pu && BYUSER.has(norm(pu))) setTimeout(() => choose(norm(pu)), 1200); else if (pu && PL[OTHER].BYUSER.has(norm(pu))) setTimeout(() => { setPlat(OTHER, false); choose(norm(pu)); }, 1200); else if (ps >= 1 && ps <= 5000) setTimeout(() => select(ps), 1200);
  { const cq = (sp.get('cam') || '').split(',').map(Number); if (cq.length === 6 && cq.every(Number.isFinite)) { mode = 'free'; cam.position.set(cq[0], cq[1], cq[2]); controls.target.set(cq[3], cq[4], cq[5]); } }
  window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.ld-title').textContent = 'Could not load the rocket 😢 — please refresh'; });
