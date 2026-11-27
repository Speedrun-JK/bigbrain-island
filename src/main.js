import * as THREE from 'three';
import './style.css';
import { globalUniforms } from './lib/materials.js';
import { Quality } from './core/quality.js';
import { createCameraRig } from './core/camera.js';
import { resolveWorld } from './data/resolve.js';
import { PLOTS, setOccupiedPlots } from './world/layout.js';
import { buildTerrain } from './world/terrain.js';
import { buildWater } from './world/water.js';
import { buildSky } from './world/sky.js';
import { buildClouds } from './world/clouds.js';
import { buildFlora } from './world/flora.js';
import { buildPathMesh } from './world/pathmesh.js';
import { buildLighthouse } from './world/lighthouse.js';
import { buildFloaters } from './world/ambient.js';
import { buildLandmarks } from './world/builds.js';
import { makeAssembler } from './world/assemble.js';
import { setupPicking } from './ui/select.js';
import { createCard } from './ui/card.js';
import { playIntro } from './director.js';
import { setupRecordMode } from './record.js';
import { audio } from './audio/audio.js';
import { createSplasher } from './world/splash.js';
import { makeSlotMarker } from './world/slot.js';
import worldJson from '../world.json';

const params = new URLSearchParams(location.search);
const RECORD = params.has('record');
const CAPTURE = RECORD && params.has('capture');
if (RECORD) document.body.classList.add('record'); // before the first resize: the canvas is a 9:16 frame

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}

function showFallback() {
  document.body.classList.add('no-webgl');
  document.getElementById('loader')?.remove();
}

function toast(html) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = html;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 600);
  }, 5200);
}

async function start() {
  if (!webglAvailable()) return showFallback();

  const container = document.getElementById('app');
  let renderer;
  try {
    const highDpr = (window.devicePixelRatio || 1) >= 2;
    renderer = new THREE.WebGLRenderer({ antialias: !highDpr || RECORD, powerPreference: 'high-performance', stencil: false });
  } catch (e) {
    console.warn(e);
    return showFallback();
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // static shadows: rendered once, then reused
  container.appendChild(renderer.domElement);
  const shadowsDirty = () => (renderer.shadowMap.needsUpdate = true);

  const scene = new THREE.Scene();
  const rig = createCameraRig(renderer);
  const { camera } = rig;

  // --- data first: which plots are taken decides terrain + vegetation ---
  const data = resolveWorld(worldJson, PLOTS.length);
  data.warnings.forEach((w) => console.warn('[world.json]', w));
  setOccupiedPlots(data.builds.filter((b) => b.plotIndex != null).map((b) => b.plotIndex));

  // --- world ---
  const sky = buildSky(scene);
  const terrain = buildTerrain();
  scene.add(terrain);
  const water = buildWater();
  scene.add(water);
  scene.add(buildPathMesh());
  const lighthouse = buildLighthouse();
  scene.add(lighthouse.group);
  const flora = buildFlora(scene);
  const clouds = buildClouds(14);
  scene.add(clouds.group);
  const floaters = buildFloaters();
  scene.add(floaters.mesh);
  const sfx = (name) => audio.sfx(name);
  const landmarks = buildLandmarks(scene, data, { onShadowsDirty: shadowsDirty, hideNewBadge: RECORD, sfx });
  const splasher = createSplasher(scene);

  // build-assembly animation controllers (created on demand)
  const assemblers = new Map();
  const getAssembler = (b) => {
    if (!assemblers.has(b.id)) assemblers.set(b.id, makeAssembler(scene, b, { flora, onShadowsDirty: shadowsDirty }));
    return assemblers.get(b.id);
  };

  // --- day / night ---
  let night = 0, nightTarget = 0;
  const setNight = (on) => (nightTarget = on ? 1 : 0);

  // --- selection + card ---
  const card = createCard(data);
  const hubHit = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 9, 10), new THREE.MeshBasicMaterial({ visible: false }));
  hubHit.position.y = 5.5;
  hubHit.userData.pick = { type: 'hub' };
  scene.add(hubHit);
  const frontAzimuth = (b) => {
    const ry = b.holder.rotation.y;
    return Math.atan2(Math.cos(ry), Math.sin(ry)) + 0.45;
  };
  const shiftForCard = () => rig.setScreenShift(innerWidth < 700 ? Math.min(card.el.offsetHeight * 0.45, innerHeight * 0.22) : 0);
  card.onClose = () => rig.setScreenShift(0);

  function select(pick) {
    if (!pick) return card.close();
    if (pick.type === 'flora') {
      // little interactions don't open a card
      if (flora.poke(pick.object, pick.instanceId)) sfx(pick.kind === 'tree' ? 'rustle' : 'pop');
      if (Math.random() < 0.5) setTimeout(() => sfx('pop'), 180);
      return;
    }
    if (pick.type === 'water') {
      splasher.splash(pick.point, sfx);
      return;
    }
    if (pick.type === 'build') {
      card.showBuild(pick.build);
      if (pick.build.interact) pick.build.interact();
      const v = pick.build.view; // a build can ask for its own camera (e.g. the tall rocket tower)
      if (v) rig.flyTo(pick.build.world.clone().add(new THREE.Vector3(0, v.card.y, 0)), { distance: v.card.distance, polar: v.card.polar, azimuth: frontAzimuth(pick.build) + v.azOffset });
      else rig.flyTo(pick.build.world.clone().add(new THREE.Vector3(0, 1.0, 0)), { distance: 9.5, polar: 1.0, azimuth: frontAzimuth(pick.build) });
    } else if (pick.type === 'soon') {
      const p = PLOTS[pick.plotIndex];
      card.showSoon(pick);
      rig.flyTo(new THREE.Vector3(p.x, 2.2, p.z), { distance: 12 });
    } else if (pick.type === 'hub') {
      card.showHub();
      lighthouse.poke();
      sfx('zap');
      rig.flyTo(lighthouse.focus, { distance: 20 });
    }
    shiftForCard();
  }

  if (!RECORD) {
    setupPicking(renderer.domElement, camera, [...landmarks.hitTargets, hubHit, ...flora.pickables, water.userData.river], {
      onPick: select,
      ground: terrain,
      onDoubleTap(point, target) {
        if (target && (target.type === 'flora' || target.type === 'water')) return select(target);
        if (target) return select(target);
        card.close();
        if (point) rig.flyTo(point.clone().setY(Math.max(point.y, 1.2)), { distance: 14, polar: 0.95 });
        else rig.goHome();
      },
    });
    // home button
    const home = document.createElement('button');
    home.className = 'fab fab-home';
    home.setAttribute('aria-label', 'Show the whole island');
    home.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" fill="currentColor"/></svg>';
    home.addEventListener('click', () => {
      card.close();
      rig.goHome();
    });
    document.body.appendChild(home);
  }

  // --- sound: starts on the first touch/click (browser rule), toggle button remembers the choice ---
  const unlock = () => audio.unlock();
  addEventListener('pointerdown', unlock, { passive: true });
  addEventListener('keydown', unlock);
  if (!RECORD) {
    const btn = document.createElement('button');
    btn.className = 'fab fab-sound';
    const paint = (on) => {
      btn.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
      btn.classList.toggle('off', !on);
      btn.innerHTML = on
        ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
        : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    };
    paint(audio.enabled);
    audio.onChange(paint);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.toggle();
    });
    document.body.appendChild(btn);
  }

  // --- quality ---
  const quality = new Quality(renderer, (tier) => {
    const size = tier === 2 ? 2048 : 1024;
    const wantShadows = tier > 0 || RECORD;
    if (sky.sun.castShadow !== wantShadows || sky.sun.shadow.mapSize.x !== size) {
      sky.sun.castShadow = wantShadows;
      sky.sun.shadow.mapSize.set(size, size);
      sky.sun.shadow.map?.dispose();
      sky.sun.shadow.map = null;
      shadowsDirty();
    }
    clouds.setCount(tier === 0 ? 7 : 14);
  });
  if (RECORD) quality.set(2); // recordings always use full quality

  // --- resize ---
  function onResize() {
    const w = container.clientWidth || innerWidth, h = container.clientHeight || innerHeight;
    if (!(w > 0 && h > 0)) return;
    renderer.setSize(w, h);
    rig.resize(w, h);
  }
  addEventListener('resize', onResize);
  onResize();

  // --- director: record mode or live-site intro ---
  const newest = data.newestBuilds[0] || null;
  const recorder = RECORD
    ? setupRecordMode({ rig, data, getAssembler, setNight, flora, sfx, audio, makeSlot: (plot, reel) => makeSlotMarker(scene, plot, reel) })
    : null;

  // --- loop ---
  const timer = new THREE.Timer();
  timer.connect(document);
  let firstFrame = true;
  shadowsDirty();

  // debug hook (used for testing frame rate etc.)
  window.__island = { renderer, scene, camera, quality, rig, data, select, getAssembler, setNight, recorder, flora, audio, landmarks, lighthouse, splasher };

  function frame(dt, t) {
    globalUniforms.uTime.value = t;

    if (night !== nightTarget) {
      night += Math.sign(nightTarget - night) * dt * 0.7;
      night = Math.min(1, Math.max(0, night));
      sky.setNight(night);
      globalUniforms.uNight.value = night;
    }

    clouds.update(t);
    floaters.update(t);
    lighthouse.update(t, night, dt);
    flora.update(dt);
    splasher.update(dt);
    landmarks.update(t, night, dt);
    assemblers.forEach((a) => a.update(dt));
    if (recorder) recorder.update(dt, t);
    rig.update(dt);
    if (!RECORD) quality.tick(dt);
    renderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      document.body.classList.add('ready');
      setTimeout(() => document.getElementById('loader')?.remove(), 900);
      if (!RECORD && newest) playIntro({ rig, newest, assembler: getAssembler(newest), toast, sfx, audio });
    }
  }

  if (CAPTURE && recorder) {
    // Offline HD capture (scripts/render-reel.mjs): time only moves when step() is called, so every
    // frame is exact no matter how slow the machine renders. CSS transitions are stepped with it.
    const FPS = Number(params.get('fps')) || 60;
    let simT = 0;
    document.getElementById('loader')?.remove();
    const cssClock = new WeakMap();
    const stepCss = () => {
      for (const a of document.getAnimations()) {
        const v = (cssClock.get(a) ?? 0) + 1000 / FPS;
        cssClock.set(a, v);
        a.pause();
        a.currentTime = v;
      }
    };
    window.__capture = {
      fps: FPS,
      duration: recorder.duration,
      start() {
        recorder.start();
        frame(0, simT);
        stepCss();
      },
      step(n = 1) {
        for (let i = 0; i < n; i++) {
          simT += 1 / FPS;
          frame(1 / FPS, simT);
          stepCss();
        }
      },
    };
  } else {
    renderer.setAnimationLoop(() => {
      timer.update();
      frame(Math.min(timer.getDelta(), 0.1), timer.getElapsed());
    });
  }
}

start().catch((e) => {
  console.error(e);
  showFallback();
});
