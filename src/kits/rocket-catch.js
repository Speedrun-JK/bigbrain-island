import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { FONT, roundRect, textSprite } from '../lib/text.js';
import { Burst } from '../world/assemble.js';

// Plot-local layout (+z faces the path). Tower on the left, launch mount on the right,
// the "chopsticks" reach from the tower over the mount and catch the booster.
const TOWER = { x: -0.6, z: -0.35, w: 0.44, h: 4.3 };
const MOUNT = { x: 0.45, z: -0.35, y: 0.95 };
const BOOSTER_H = 2.3;
const REST_Y = MOUNT.y + 0.06; // booster base when held / resting
const CATCH_Y = REST_Y + 1.88; // arm height (just under the grid fins)
const STEEL = '#3a3f4c';
const ARM_OPEN = 0.5;

/** Original "SpaceY" logo board. */
function logoBoard(text, w = 0.86, h = 0.24) {
  const W = 512, H = Math.round((512 * h) / w);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#1d2336';
  roundRect(g, 4, 4, W - 8, H - 8, 22);
  g.fill();
  g.strokeStyle = '#e0436a';
  g.lineWidth = 8;
  g.stroke();
  // chevron mark
  g.fillStyle = '#e0436a';
  g.beginPath();
  g.moveTo(40, H * 0.74);
  g.lineTo(70, H * 0.22);
  g.lineTo(100, H * 0.74);
  g.lineTo(70, H * 0.56);
  g.closePath();
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = `900 ${Math.round(H * 0.5)}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2 + 34, H / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex }));
  m.castShadow = true;
  return m;
}

function flameMaterial(color, opacity) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
}

export function rocketCatch(options = {}, ctx = {}) {
  const group = new THREE.Group();
  const k = new Kit();
  const sfx = ctx.sfx || (() => {});

  // ---- concrete pad with tile seams ----
  k.cyl('#cfcbc2', 1.6, 1.66, 0.1, 24);
  for (let i = -3; i <= 3; i++) {
    const L = 2 * Math.sqrt(Math.max(0, 1.55 * 1.55 - (i * 0.42) ** 2));
    k.box('#b3aea4', L, 0.012, 0.02, { pos: [0, 0.1, i * 0.42] });
    k.box('#b3aea4', 0.02, 0.012, L, { pos: [i * 0.42, 0.1, 0] });
  }

  // ---- catch tower: lattice, built bottom-up ----
  const hw = TOWER.w / 2;
  k.box('#9d9a93', TOWER.w + 0.3, 0.22, TOWER.w + 0.3, { pos: [TOWER.x, 0.21, TOWER.z] });
  const STEP = 0.36;
  for (let y = 0.32; y < TOWER.h; y += STEP) {
    const top = Math.min(y + STEP, TOWER.h);
    for (const [cx, cz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      k.box(STEEL, 0.05, top - y, 0.05, { pos: [TOWER.x + cx * hw, (y + top) / 2, TOWER.z + cz * hw] });
    }
    for (const s of [-1, 1]) {
      k.box(STEEL, TOWER.w, 0.03, 0.03, { pos: [TOWER.x, top, TOWER.z + s * hw] });
      k.box(STEEL, 0.03, 0.03, TOWER.w, { pos: [TOWER.x + s * hw, top, TOWER.z] });
      const flip = Math.round(y / STEP) % 2 ? 1 : -1;
      k.limb('#4a5060', [TOWER.x - hw * flip, y, TOWER.z + s * hw], [TOWER.x + hw * flip, top, TOWER.z + s * hw], 0.014, { seg: 4 });
      k.limb('#4a5060', [TOWER.x + s * hw, y, TOWER.z - hw * flip], [TOWER.x + s * hw, top, TOWER.z + hw * flip], 0.014, { seg: 4 });
    }
  }
  // tower top: deck, crane stub, aviation light
  k.box('#2c313c', TOWER.w + 0.14, 0.08, TOWER.w + 0.14, { pos: [TOWER.x, TOWER.h + 0.04, TOWER.z] });
  k.box('#ffb23f', 0.06, 0.06, 0.55, { pos: [TOWER.x, TOWER.h + 0.14, TOWER.z + 0.12] });
  k.limb(STEEL, [TOWER.x, TOWER.h + 0.08, TOWER.z - 0.1], [TOWER.x, TOWER.h + 0.5, TOWER.z - 0.1], 0.015);
  k.sphere('#ff3b3b', 0.04, 0, { pos: [TOWER.x, TOWER.h + 0.52, TOWER.z - 0.1], glow: 1 });
  // the carriage rails the chopsticks ride on
  k.box('#ffb23f', 0.03, TOWER.h - 0.6, 0.03, { pos: [TOWER.x + hw + 0.02, TOWER.h / 2 + 0.25, TOWER.z - 0.12] });
  k.box('#ffb23f', 0.03, TOWER.h - 0.6, 0.03, { pos: [TOWER.x + hw + 0.02, TOWER.h / 2 + 0.25, TOWER.z + 0.12] });

  // ---- launch mount: ring on six angled legs ----
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    k.limb('#2f3442', [MOUNT.x + Math.cos(a) * 0.3, MOUNT.y - 0.05, MOUNT.z + Math.sin(a) * 0.3], [MOUNT.x + Math.cos(a) * 0.46, 0.1, MOUNT.z + Math.sin(a) * 0.46], 0.045, { seg: 5 });
  }
  k.cyl('#2f3442', 0.36, 0.33, 0.12, 18, { pos: [MOUNT.x, MOUNT.y - 0.1, MOUNT.z], open: true });
  k.torus('#3d4352', 0.33, 0.045, 5, 20, { pos: [MOUNT.x, MOUNT.y + 0.02, MOUNT.z], rot: [Math.PI / 2, 0, 0] });
  k.cyl('#1d2129', 0.2, 0.2, 0.02, 14, { pos: [MOUNT.x, 0.1, MOUNT.z] }); // flame trench

  // ---- tank farm ----
  for (const [x, z, h] of [[0.92, -1.12, 0.82], [1.2, -0.84, 0.95], [1.38, -0.46, 0.72]]) {
    k.cyl('#e9ecf0', 0.13, 0.13, h, 12, { pos: [x, 0.1, z] });
    k.ball('#e9ecf0', 0.13, 12, 6, { pos: [x, 0.1 + h, z], scale: [1, 0.7, 1] });
    k.cyl('#c3c8cf', 0.135, 0.135, 0.04, 12, { pos: [x, 0.1 + h * 0.3, z] });
  }
  k.limb('#9aa1ab', [0.92, 0.2, -1.12], [MOUNT.x + 0.3, 0.2, MOUNT.z - 0.2], 0.02);

  // ---- control room ----
  const CR = { x: -0.95, z: 0.72 };
  k.box('#eef1f5', 0.6, 0.42, 0.46, { pos: [CR.x, 0.31, CR.z] });
  k.box('#2c313c', 0.66, 0.05, 0.52, { pos: [CR.x, 0.545, CR.z] });
  k.box('#8fd3ff', 0.46, 0.12, 0.01, { pos: [CR.x + 0.03, 0.4, CR.z + 0.235], glow: 0.9 });
  k.box('#3a5a8a', 0.12, 0.22, 0.01, { pos: [CR.x - 0.21, 0.21, CR.z + 0.235] });
  k.limb(STEEL, [CR.x + 0.2, 0.57, CR.z - 0.1], [CR.x + 0.2, 0.85, CR.z - 0.1], 0.01);
  k.ball('#d9dde3', 0.06, 8, 4, { pos: [CR.x + 0.2, 0.86, CR.z - 0.1], scale: [1, 0.35, 1], rot: [0.5, 0, 0] });
  for (const sx of [-1, 1]) k.box(STEEL, 0.03, 0.14, 0.03, { pos: [CR.x + sx * 0.25, 0.63, CR.z + 0.05] });

  const body = k.mesh();
  group.add(body);

  // logo on the control room roof
  const logo = logoBoard(options.sign || 'SpaceY', 0.62, 0.17);
  logo.position.set(CR.x, 0.72, CR.z + 0.07);
  group.add(logo);

  // ---- chopsticks (own meshes so they can open / close) ----
  const armsRig = new THREE.Group();
  armsRig.position.set(TOWER.x, CATCH_Y, TOWER.z);
  const carK = new Kit();
  carK.box('#2c313c', TOWER.w + 0.12, 0.26, TOWER.w + 0.12);
  carK.box('#ffb23f', TOWER.w + 0.13, 0.05, TOWER.w + 0.13, { pos: [0, 0.1, 0] });
  armsRig.add(carK.mesh());
  const pivots = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group();
    pv.position.set(hw + 0.06, 0, s * 0.24);
    const aK = new Kit();
    const L = 1.05;
    aK.box('#5a6070', L, 0.13, 0.08, { pos: [L / 2, 0, s * 0.02] });
    aK.box('#ffb23f', L * 0.8, 0.05, 0.03, { pos: [L * 0.55, 0.02, -s * 0.03] }); // padded inner rail
    for (let i = 0; i < 5; i++) aK.limb('#454b59', [0.1 + i * 0.2, -0.06, s * 0.05], [0.2 + i * 0.2, 0.06, s * 0.05], 0.01, { seg: 3 });
    aK.box('#2c313c', 0.1, 0.18, 0.12, { pos: [0, 0, 0] });
    pv.add(aK.mesh());
    armsRig.add(pv);
    pivots.push({ g: pv, s });
  }
  group.add(armsRig);
  const setArms = (open) => pivots.forEach((p) => (p.g.rotation.y = -p.s * open));

  // ---- booster ----
  const bK = new Kit();
  const R = 0.17;
  bK.cyl('#22252d', R + 0.02, R + 0.01, 0.14, 16); // engine skirt
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    bK.cone('#4a4f5c', 0.035, 0.06, 8, { pos: [Math.cos(a) * 0.1, -0.06, Math.sin(a) * 0.1] });
  }
  bK.cyl('#d9dee5', R, R, BOOSTER_H - 0.14, 18, { pos: [0, 0.14, 0] });
  for (let y = 0.4; y < BOOSTER_H - 0.2; y += 0.28) bK.cyl('#b9c0c9', R + 0.004, R + 0.004, 0.012, 18, { pos: [0, y, 0] });
  bK.cyl('#2a2d35', R, R, 0.1, 18, { pos: [0, BOOSTER_H, 0] }); // interstage
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    bK.box('#2a2d35', 0.14, 0.12, 0.02, { pos: [Math.cos(a) * (R + 0.07), BOOSTER_H - 0.12, Math.sin(a) * (R + 0.07)], rotY: -a }); // grid fins
  }
  for (const s of [-1, 1]) bK.box('#2a2d35', 0.06, 0.04, 0.08, { pos: [0, CATCH_Y - REST_Y + 0.1, s * (R + 0.03)] }); // catch pins
  const booster = bK.mesh();
  booster.position.set(MOUNT.x, REST_Y, MOUNT.z);
  group.add(booster);

  // flame (child of the booster)
  const flame = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 12, 1, true), flameMaterial('#ff8a3d', 0.75));
  outer.rotation.x = Math.PI;
  outer.position.y = -0.5;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 10, 1, true), flameMaterial('#fff1a8', 0.95));
  inner.rotation.x = Math.PI;
  inner.position.y = -0.33;
  flame.add(outer, inner);
  flame.visible = false;
  booster.add(flame);

  // ---- engineer NPC (hard hat): head and arms move on their own ----
  const eng = makeEngineer(group, { x: -0.15, z: 0.95, faceView: 0.45, rocket: [MOUNT.x, MOUNT.z] });

  // ---- effects ----
  const smoke = new Burst(group, { count: 60, color: '#f3efe6', size: 0.75 });
  const smokeAt = new THREE.Vector3(MOUNT.x, 0.15, MOUNT.z);

  // ---- launch -> come back -> catch sequence ----
  // 0-0.7 arms open + ignition, 0.7-2.3 lift-off, 2.3-3.0 gone, 3.0-5.8 landing burn,
  // 5.8-6.4 chopsticks close, 6.4-9 "CAUGHT IT!" + engineer celebrates.
  const SEQ = 9;
  let seq = null;
  let idle = -20; // first automatic launch ~46s after load (the new-build intro launches it itself)
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  function interact() {
    if (seq) return;
    seq = { t: 0, fired: {} };
  }

  return {
    object: group,
    interact,
    // its own camera: from the side (so the lighthouse isn't in the way), higher and further back
    // so the whole launch and catch fits in the shot. azOffset is added to the usual front angle.
    view: { azOffset: -1.08, intro: { y: 2.6, distance: 13.7, polar: 1.05 }, card: { y: 1.8, distance: 11.5, polar: 0.95 } },
    update(t, night, dt = 0.016) {
      smoke.update(dt);
      let arms = 0, by = REST_Y, fl = 0;
      if (!seq) {
        idle += dt;
        if (idle > 26) interact();
      }
      if (seq) {
        seq.t += dt;
        const a = seq.t;
        const once = (key, fn) => {
          if (!seq.fired[key]) {
            seq.fired[key] = true;
            fn();
          }
        };
        if (a < 0.7) {
          arms = ARM_OPEN * easeInOut(a / 0.7);
          if (a > 0.35) {
            fl = (a - 0.35) / 0.35;
            once('ignite', () => {
              sfx('whoosh');
              eng.say(LINES.launch, 1.8);
              smoke.fire(smokeAt, { spread: 2.4, up: 0.9, ring: true });
            });
          }
        } else if (a < 2.3) {
          arms = ARM_OPEN;
          const u = (a - 0.7) / 1.6;
          by = REST_Y + u * u * 14;
          fl = 1;
        } else if (a < 3.0) {
          arms = ARM_OPEN;
          by = 40;
        } else if (a < 5.8) {
          arms = ARM_OPEN;
          const u = (a - 3.0) / 2.8;
          by = REST_Y + (1 - easeOut(u)) * 14;
          fl = u < 0.97 ? 0.8 + Math.sin(a * 40) * 0.1 : 0;
          once('burn', () => {
            sfx('whoosh');
            eng.say(LINES.landing, 2.2);
          });
        } else if (a < 6.4) {
          arms = ARM_OPEN * (1 - easeInOut((a - 5.8) / 0.6));
          once('close', () => {
            sfx('pop');
            smoke.fire(smokeAt, { spread: 1.6, up: 0.6, ring: true });
          });
        } else if (a < SEQ) {
          once('caught', () => {
            sfx('win');
            eng.say(LINES.caught, 2.4);
          });
        } else {
          seq = null;
          idle = 0;
        }
      }
      setArms(arms);
      booster.position.y = by;
      booster.visible = by < 30;
      // a tiny sway while held, like it's settling in the arms
      booster.rotation.z = !seq ? Math.sin(t * 0.8) * 0.004 : 0;
      flame.visible = fl > 0.02;
      if (flame.visible) {
        const f = fl * (0.9 + Math.sin(t * 47) * 0.1);
        flame.scale.set(f, f * (1 + Math.sin(t * 31) * 0.12), f);
      }
      // engineer reacts to whatever the rocket is doing
      const st = seq ? seq.t : 0;
      const mode = !seq ? 'idle' : st < 0.7 ? 'launch' : st < 6.4 ? 'watch' : 'cheer';
      eng.update(t, dt, mode, seq ? st - 6.4 : 0, booster.visible ? by + BOOSTER_H * 0.7 : 14);
    },
  };
}

const LINES = {
  launch: ['Liftoff!', '3... 2... 1... GO!', 'Here we go again!', 'Hold my coffee.', 'Send it!'],
  landing: ['Here it comes!', 'Come on, come on...', 'Steady... steady...', 'Open the chopsticks!'],
  caught: ['CAUGHT IT!', 'Chopsticks 1, gravity 0', 'Nailed it!', 'Did you SEE that?!', 'Easy. Like sushi.', 'Again! AGAIN!'],
  idle: ['Why do we even do this?', 'Arms look good.', 'Tower check: OK', 'Is it windy up there?', 'Need more coffee...', 'Wait for it...', 'Looking good, baby.'],
};

/**
 * Stickman engineer with a separate head (looks around / up) and arms (point, wave, cheer).
 * update(t, dt, mode, cheerTime, rocketY): mode = idle | launch | watch | cheer
 */
function makeEngineer(parent, { x, z, faceView, rocket }) {
  const INK = '#26263a', SKIN = '#fbf7ef', SHIRT = '#26365e', HAT = '#ffd23f';
  const R = 0.022;
  const root = new THREE.Group();
  root.position.set(x, 0.1, z);
  root.rotation.order = 'YXZ';
  parent.add(root);

  // legs, spine, shirt
  const bK = new Kit();
  for (const sx of [-1, 1]) {
    bK.limb(INK, [sx * 0.03, 0.5, 0], [sx * 0.08, 0.02, 0.02], R);
    bK.box(INK, 0.06, 0.035, 0.11, { pos: [sx * 0.08, 0.02, 0.05] });
  }
  bK.limb(INK, [0, 0.5, 0], [0, 0.9, 0], R * 1.1);
  bK.cyl(SHIRT, 0.075, 0.09, 0.25, 8, { pos: [0, 0.63, 0] });
  const torso = bK.mesh();
  root.add(torso);

  // head on a neck pivot
  const neck = new THREE.Group();
  neck.position.set(0, 0.9, 0);
  neck.rotation.order = 'YXZ';
  const hK = new Kit();
  const HY = 0.15;
  hK.ball(SKIN, 0.11, 14, 10, { pos: [0, HY, 0] });
  for (const sx of [-1, 1]) hK.sphere(INK, 0.013, 0, { pos: [sx * 0.04, HY + 0.015, 0.1] });
  hK.add(new THREE.TorusGeometry(0.035, 0.007, 3, 10, Math.PI), INK, { pos: [0, HY - 0.01, 0.1], rot: [0, 0, Math.PI], scale: [1, 0.8, 1] });
  hK.ball(HAT, 0.11, 10, 6, { pos: [0, HY + 0.06, 0], scale: [1, 0.6, 1] });
  hK.box(HAT, 0.13, 0.015, 0.1, { pos: [0, HY + 0.06, 0.12] });
  neck.add(hK.mesh());
  root.add(neck);

  // arms on shoulder pivots
  const arms = [-1, 1].map((sx) => {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.04, 0.86, 0);
    const aK = new Kit();
    aK.limb(INK, [0, 0, 0], [0, -0.33, 0], R);
    aK.sphere(INK, 0.03, 0, { pos: [0, -0.33, 0] });
    pv.add(aK.mesh());
    root.add(pv);
    return { pv, x: 0, z: sx * 0.3 };
  });

  // speech bubbles (one sprite per line, made on first use)
  const bubbles = {};
  const bubbleFor = (text) => {
    if (!bubbles[text]) {
      const w = Math.max(300, 70 + text.length * 25);
      const sp = textSprite([{ text, size: 44, color: '#1d1b3a' }], { w, h: 110, bg: '#ffffff', radius: 50, stroke: '#1d1b3a' }, 0.36);
      sp.material.depthTest = false;
      sp.renderOrder = 10;
      sp.visible = false;
      parent.add(sp);
      bubbles[text] = sp;
    }
    return bubbles[text];
  };
  let shown = null, shownUntil = 0, now = 0;
  const last = new Map();
  function say(list, seconds = 2) {
    let i;
    do i = Math.floor(Math.random() * list.length);
    while (list.length > 1 && i === last.get(list));
    last.set(list, i);
    if (shown) shown.visible = false;
    shown = bubbleFor(list[i]);
    shown.visible = true;
    shownUntil = now + seconds;
  }

  const faceRocket = Math.atan2(rocket[0] - x, rocket[1] - z);
  const dist = Math.hypot(rocket[0] - x, rocket[1] - z);
  const S = { yaw: faceView, lean: 0, hy: 0, hp: 0 };
  const ease = (cur, goal, rate, dt) => cur + (goal - cur) * (1 - Math.exp(-dt * rate));
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  let wasGlancing = false;

  function update(t, dt, mode, cheerT, rocketY) {
    now = t;
    // idle: looks around; every ~9s turns to check on the rocket (and sometimes says something)
    const phase = t % 9;
    const glance = mode === 'idle' && phase > 5.2 && phase < 8.0;
    if (glance && !wasGlancing && Math.random() < 0.5) say(LINES.idle, 2.2);
    wasGlancing = glance;

    const lookUp = Math.atan2(Math.max(0, rocketY - 1.05), dist); // angle up to the rocket
    let yaw = faceView;
    let hy = Math.sin(t * 0.45) * 0.35 + Math.sin(t * 1.3) * 0.08;
    let hp = Math.sin(t * 0.7) * 0.05;
    let lean = 0, hop = 0;
    // arm targets: [x = swing forward (negative), z = raise sideways]
    let L = [Math.sin(t * 1.1) * 0.05, -0.3];
    let Rt = [-Math.sin(t * 1.1) * 0.05, 0.3];

    if (glance) {
      yaw = faceRocket - 0.25;
      hy = 0.2;
      hp = -Math.min(1.0, lookUp);
      Rt = [-2.3, 0.35]; // points up at the booster
    } else if (mode === 'launch') {
      yaw = faceRocket;
      hy = 0;
      hp = -Math.min(1.0, lookUp);
      L = [-0.6, -1.2];
      Rt = [-0.6, 1.2]; // "whoa" hands up
    } else if (mode === 'watch') {
      yaw = faceRocket;
      hy = Math.sin(t * 3) * 0.05;
      hp = -Math.min(1.05, lookUp);
      lean = -Math.min(0.12, Math.max(0, lookUp - 0.9) * 0.3); // leans back a touch when it's way up
      Rt = [-2.6, 0.2]; // shades his eyes
      L = [0, -0.25];
    } else if (mode === 'cheer') {
      const turn = cheerT > 1.2;
      yaw = turn ? faceView : faceRocket;
      hy = 0;
      hp = turn ? -0.1 : -Math.min(1.0, lookUp);
      const w = Math.sin(t * 13) * 0.3;
      L = [0, -2.6 - w];
      Rt = [0, 2.6 + w];
      hop = Math.abs(Math.sin(cheerT * 7)) * 0.1 * Math.max(0, 1 - cheerT / 2.4);
    }

    S.yaw += wrap(yaw - S.yaw) * (1 - Math.exp(-dt * 4));
    S.hy = ease(S.hy, hy, 5, dt);
    S.hp = ease(S.hp, hp, 6, dt);
    S.lean = ease(S.lean, lean, 4, dt);
    root.rotation.y = S.yaw;
    root.rotation.x = S.lean;
    root.position.y = 0.1 + hop;
    neck.rotation.y = S.hy;
    neck.rotation.x = S.hp;
    torso.scale.y = 1 + Math.sin(t * 2.1) * 0.01; // breathing
    arms.forEach((a, i) => {
      const g = i === 0 ? L : Rt;
      a.x = ease(a.x, g[0], 7, dt);
      a.z = ease(a.z, g[1], 7, dt);
      a.pv.rotation.set(a.x, 0, a.z);
    });

    if (shown) {
      shown.position.set(root.position.x, 1.62 + hop, root.position.z);
      if (t > shownUntil) {
        shown.visible = false;
        shown = null;
      }
    }
  }

  return { say, update };
}
