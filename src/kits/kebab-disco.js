import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { FONT, textSprite } from '../lib/text.js';
import { blobTexture } from '../lib/materials.js';
import { Burst } from '../world/assemble.js';

// Plot-local layout (+z faces the path). A little open-front disco kitchen:
// back wall with a neon sign, grill counter on the left where the orange chef mascot
// turns kebabs, light-up dance floor on the right where the guy dances, disco ball above.
const FLOOR_Y = 0.12;
const WALL_Z = -1.3;
const COUNTER = { x: -0.45, z: -0.62, w: 1.45, d: 0.42, h: 0.46 };
const GRILL = { x: -0.5, z: COUNTER.z, w: 0.74, d: 0.32 };
const TOP_Y = FLOOR_Y + COUNTER.h; // counter top
const BPM = 118;

const unlit = (color, opacity = 1, additive = false) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1 || additive,
    opacity,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: !additive,
    toneMapped: false,
    fog: false,
  });

/** Neon tube text on a transparent board (front faces +z). */
function neonSign(text, w = 2.3, h = 0.56) {
  const W = 1024, H = Math.round((1024 * h) / w);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = Math.round(H * 0.62);
  g.font = `900 ${size}px ${FONT}`;
  while (g.measureText(text).width > W - 60 && size > 20) g.font = `900 ${(size -= 4)}px ${FONT}`;
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, '#ffb347');
  grad.addColorStop(1, '#ff6a3d');
  for (const [blur, col, lw] of [[40, '#ff6a3d', 10], [18, '#ffb347', 6]]) {
    g.shadowBlur = blur;
    g.shadowColor = col;
    g.lineWidth = lw;
    g.strokeStyle = col;
    g.strokeText(text, W / 2, H / 2 + 4);
  }
  g.shadowBlur = 24;
  g.shadowColor = '#ff8a3d';
  g.fillStyle = grad;
  g.fillText(text, W / 2, H / 2 + 4);
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(255,255,235,0.85)'; // hot core of the tube
  g.font = `900 ${Math.round(size * 0.97)}px ${FONT}`;
  g.globalCompositeOperation = 'source-atop';
  g.fillText(text, W / 2, H / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  return m;
}

/** One kebab skewer lying along x, centred on its own origin (spins around x). */
function skewer(seed) {
  const k = new Kit();
  k.limb('#c9ced6', [-0.42, 0, 0], [0.42, 0, 0], 0.008, { seg: 4 });
  k.ball('#3a2a1a', 0.018, 6, 4, { pos: [-0.43, 0, 0] });
  const chunks = ['#8a4a26', '#e0453a', '#7a3e1f', '#f3ead2', '#8a4a26', '#3fa34d', '#6f3a1c'];
  for (let i = 0; i < 7; i++) {
    const col = chunks[(i + seed) % chunks.length];
    const x = -0.27 + i * 0.085;
    if (col === '#f3ead2' || col === '#3fa34d' || col === '#e0453a') k.box(col, 0.05, 0.075, 0.07, { pos: [x, 0, 0], rot: [i * 0.7, 0, 0] });
    else k.ball(col, 0.044, 7, 5, { pos: [x, 0, 0], scale: [0.95, 0.9, 1], rot: [i, 0, 0] });
  }
  return k.mesh();
}

export function kebabDisco(options = {}, ctx = {}) {
  const group = new THREE.Group();
  const sfx = ctx.sfx || (() => {});
  const k = new Kit();

  // ---- stage floor + walls ----
  k.box('#241a3d', 2.95, FLOOR_Y, 2.75, { pos: [0, FLOOR_Y / 2, -0.05] });
  k.box('#ff3ea5', 2.97, 0.025, 0.03, { pos: [0, FLOOR_Y - 0.01, 1.32], glow: 1 }); // front edge strip
  for (let x = -1.2; x <= 1.21; x += 0.4) k.box('#1c1430', 0.015, 0.004, 2.6, { pos: [x, FLOOR_Y + 0.001, -0.05] }); // floor boards
  k.box('#2b1f52', 2.95, 1.85, 0.12, { pos: [0, FLOOR_Y + 0.925, WALL_Z] }); // back wall
  for (let x = -1.2; x <= 1.21; x += 0.6) k.box('#352765', 0.22, 1.7, 0.02, { pos: [x, FLOOR_Y + 0.9, WALL_Z + 0.07] }); // wall panels
  k.box('#2b1f52', 0.12, 1.85, 1.45, { pos: [-1.42, FLOOR_Y + 0.925, WALL_Z + 0.66] }); // left wall
  // roof frame (open, so the camera can see in)
  const POST_H = 2.05;
  for (const x of [-1.42, 1.42]) {
    k.box('#1c1430', 0.08, POST_H, 0.08, { pos: [x, POST_H / 2, 1.2] });
    k.box('#1c1430', 0.08, 0.08, 2.5, { pos: [x, POST_H, -0.05] });
  }
  k.box('#1c1430', 2.92, 0.08, 0.08, { pos: [0, POST_H, 1.2] });
  k.box('#1c1430', 2.92, 0.08, 0.08, { pos: [0, POST_H, 0] }); // disco ball beam
  k.box('#1c1430', 2.92, 0.08, 0.08, { pos: [0, POST_H, WALL_Z] });
  for (const x of [-0.9, 0.2, 1.1]) k.box('#2a2a33', 0.1, 0.1, 0.12, { pos: [x, POST_H - 0.09, 1.2] }); // spot lamps

  // ---- kitchen counter + grill ----
  k.box('#3b3252', COUNTER.w, COUNTER.h, COUNTER.d, { pos: [COUNTER.x, FLOOR_Y + COUNTER.h / 2, COUNTER.z] });
  k.box('#d8d4e3', COUNTER.w + 0.06, 0.04, COUNTER.d + 0.06, { pos: [COUNTER.x, TOP_Y + 0.02, COUNTER.z] });
  for (const dx of [-0.48, 0, 0.48]) k.box('#2c2442', 0.4, 0.3, 0.01, { pos: [COUNTER.x + dx, FLOOR_Y + 0.22, COUNTER.z + COUNTER.d / 2 + 0.005] }); // cabinet doors
  k.box('#1d1d22', GRILL.w, 0.1, GRILL.d, { pos: [GRILL.x, TOP_Y + 0.09, GRILL.z] });
  for (let i = 0; i < 9; i++) k.box('#444452', 0.012, 0.012, GRILL.d - 0.02, { pos: [GRILL.x - GRILL.w / 2 + 0.05 + i * 0.08, TOP_Y + 0.145, GRILL.z] });
  for (const sx of [-1, 1]) k.box('#1d1d22', 0.04, 0.05, 0.05, { pos: [GRILL.x + sx * (GRILL.w / 2 + 0.03), TOP_Y + 0.12, GRILL.z] }); // handles
  // pita plate, sauces, onion bowl
  const PX = COUNTER.x + 0.5;
  k.cyl('#f4f1ea', 0.13, 0.11, 0.02, 14, { pos: [PX, TOP_Y + 0.04, COUNTER.z + 0.04] });
  for (let i = 0; i < 3; i++) k.cyl('#e6c58a', 0.1, 0.1, 0.014, 12, { pos: [PX, TOP_Y + 0.06 + i * 0.016, COUNTER.z + 0.04] });
  k.cyl('#e0453a', 0.03, 0.035, 0.14, 8, { pos: [PX + 0.2, TOP_Y + 0.04, COUNTER.z - 0.08] });
  k.cone('#e0453a', 0.02, 0.05, 6, { pos: [PX + 0.2, TOP_Y + 0.18, COUNTER.z - 0.08] });
  k.cyl('#f6f2e4', 0.03, 0.035, 0.13, 8, { pos: [PX + 0.28, TOP_Y + 0.04, COUNTER.z - 0.02] });
  k.cone('#f6f2e4', 0.02, 0.05, 6, { pos: [PX + 0.28, TOP_Y + 0.17, COUNTER.z - 0.02] });
  // fridge
  k.box('#c9ccd6', 0.42, 1.1, 0.4, { pos: [-1.12, FLOOR_Y + 0.55, -0.2] });
  k.box('#a9adb9', 0.43, 0.012, 0.41, { pos: [-1.12, FLOOR_Y + 0.72, -0.2] });
  k.box('#8a8f9c', 0.025, 0.22, 0.025, { pos: [-0.94, FLOOR_Y + 0.88, -0.0] });
  k.box('#ff3ea5', 0.12, 0.12, 0.01, { pos: [-1.18, FLOOR_Y + 0.95, 0.006], rot: [0, 0, 0.2] }); // sticker
  // speaker stack (right back)
  const SPK = { x: 1.12, z: -1.0 };
  k.box('#141218', 0.5, 0.62, 0.4, { pos: [SPK.x, FLOOR_Y + 0.31, SPK.z] });
  k.box('#141218', 0.42, 0.4, 0.36, { pos: [SPK.x, FLOOR_Y + 0.82, SPK.z] });
  // DJ table
  k.box('#2c2442', 0.62, 0.42, 0.34, { pos: [0.5, FLOOR_Y + 0.21, -1.0] });
  k.box('#1a1a22', 0.6, 0.04, 0.32, { pos: [0.5, FLOOR_Y + 0.44, -1.0] });
  for (const sx of [-1, 1]) k.cyl('#3a3a44', 0.09, 0.09, 0.02, 14, { pos: [0.5 + sx * 0.15, FLOOR_Y + 0.46, -1.0] });
  k.box('#29e0ff', 0.6, 0.03, 0.01, { pos: [0.5, FLOOR_Y + 0.34, -0.825], glow: 1 });

  group.add(k.mesh());

  // ---- glowing bits (unlit so they pop by day too) ----
  const glow = new THREE.Group();
  group.add(glow);
  const sign = neonSign(options.sign || 'KEBAB TIME 😎');
  sign.position.set(0, FLOOR_Y + 1.42, WALL_Z + 0.08);
  glow.add(sign);
  const embers = new THREE.Mesh(new THREE.PlaneGeometry(GRILL.w - 0.06, GRILL.d - 0.06), unlit('#ff6a1f'));
  embers.rotation.x = -Math.PI / 2;
  embers.position.set(GRILL.x, TOP_Y + 0.141, GRILL.z);
  glow.add(embers);
  const counterStrip = new THREE.Mesh(new THREE.BoxGeometry(COUNTER.w + 0.06, 0.025, 0.02), unlit('#ff3ea5'));
  counterStrip.position.set(COUNTER.x, TOP_Y - 0.01, COUNTER.z + COUNTER.d / 2 + 0.03);
  glow.add(counterStrip);
  const woofers = [0.31, 0.82].map((y, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(i ? 0.11 : 0.16, i ? 0.11 : 0.16, 0.03, 16), unlit('#7a5cff'));
    m.rotation.x = Math.PI / 2;
    m.position.set(SPK.x, FLOOR_Y + y, SPK.z + (i ? 0.18 : 0.2));
    glow.add(m);
    return m;
  });

  // dance floor tiles
  const TILE = 0.3, COLS = 4, ROWS = 4;
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(TILE - 0.025, 0.02, TILE - 0.025), unlit('#ffffff'), COLS * ROWS);
  const tm = new THREE.Matrix4();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      tm.makeTranslation(0.02 + c * TILE, FLOOR_Y + 0.01, -0.22 + r * TILE);
      tiles.setMatrixAt(r * COLS + c, tm);
      tiles.setColorAt(r * COLS + c, new THREE.Color('#2a1f4a'));
    }
  glow.add(tiles);
  const PALETTE = ['#ff3ea5', '#29e0ff', '#8a5cff', '#ffd23f'].map((c) => new THREE.Color(c));
  const DIM = new THREE.Color('#2a1f4a');
  const _c = new THREE.Color();

  // disco ball + spotlight beams
  const ball = new THREE.Group();
  ball.position.set(0.35, POST_H - 0.42, 0);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), new THREE.MeshLambertMaterial({ color: '#888' }));
  chain.position.y = 0.21;
  ball.add(chain);
  const mirror = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 2), new THREE.MeshPhongMaterial({ color: '#d9dcf0', specular: '#ffffff', shininess: 120, flatShading: true, emissive: '#3a3560' }));
  ball.add(mirror);
  // glints that orbit with the ball
  const SPECK = 46;
  const sp = new Float32Array(SPECK * 3);
  for (let i = 0; i < SPECK; i++) {
    const a = Math.random() * Math.PI * 2, y = -0.2 - Math.random() * 0.9, r = 0.7 + Math.random() * 0.7;
    sp.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const glints = new THREE.Points(sg, new THREE.PointsMaterial({ map: blobTexture(), color: '#ffffff', size: 0.07, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  ball.add(glints);
  glow.add(ball);

  const beams = [
    ['#ff3ea5', -0.9, 0.3],
    ['#29e0ff', 0.2, 1.7],
    ['#8a5cff', 1.1, 3.1],
  ].map(([col, x, ph]) => {
    const pv = new THREE.Group();
    pv.position.set(x, POST_H - 0.14, 1.2);
    const geo = new THREE.ConeGeometry(0.42, 1.95, 18, 1, true);
    geo.translate(0, -0.975, 0);
    const cone = new THREE.Mesh(geo, unlit(col, 0.13, true));
    pv.add(cone);
    glow.add(pv);
    return { pv, ph, cone };
  });

  // ---- kebabs on the grill (each one turns) ----
  const skewers = [0, 1, 2, 3].map((i) => {
    const s = skewer(i * 2);
    s.position.set(GRILL.x, TOP_Y + 0.19, GRILL.z - 0.105 + i * 0.07);
    group.add(s);
    return s;
  });

  // ---- characters ----
  const chef = makeChef(group, { x: GRILL.x + 0.05, z: COUNTER.z - 0.36 });
  const guy = makeGuy(group, { x: 0.47, z: 0.25 });
  const bubbles = makeBubbles(group);

  // ---- grill smoke (soft sprites, rise + spread + fade) ----
  const smokeG = new THREE.Group();
  group.add(smokeG);
  const blob = blobTexture();
  const puffs = Array.from({ length: 26 }, () => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: blob, color: '#d9d3cb', transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false;
    smokeG.add(m);
    return { m, age: 9, life: 1, vx: 0, vz: 0, s: 1 };
  });
  let emitAcc = 0;
  function puff(boost = 1) {
    const p = puffs.find((q) => q.age >= q.life);
    if (!p) return;
    p.age = 0;
    p.life = 2.2 + Math.random() * 1.4;
    p.vx = (Math.random() - 0.5) * 0.12 - 0.09; // drifts left with the breeze, off the chef's face
    p.vz = (Math.random() - 0.5) * 0.08 + 0.03;
    p.s = (0.6 + Math.random() * 0.5) * boost;
    p.m.position.set(GRILL.x + (Math.random() - 0.5) * GRILL.w * 0.8, TOP_Y + 0.2, GRILL.z + (Math.random() - 0.5) * 0.15);
    p.m.visible = true;
  }
  const fire = new Burst(group, { count: 40, color: '#ff8a3d', size: 0.22 });
  const fireAt = new THREE.Vector3(GRILL.x, TOP_Y + 0.15, GRILL.z);

  // ---- tap pop-up ----
  const popWrap = new THREE.Group();
  group.add(popWrap);
  const pop = textSprite(
    [{ text: options.popup || 'KEBAB TIME 😎', size: 92, weight: 900, color: '#ffffff', outline: 14, outlineColor: '#ff3ea5' }],
    { w: 760, h: 190, bg: '#2a1450', radius: 95, stroke: '#ff8a3d' },
    0.62
  );
  pop.material.depthTest = false;
  pop.renderOrder = 12;
  pop.visible = false;
  const popBase = pop.scale.clone();
  popWrap.add(pop);

  let party = null; // tap sequence time
  let talkT = 4;
  let talker = 0;
  const easeOutBack = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

  function interact() {
    if (party != null && party < 1.2) return;
    party = 0;
    sfx('zap');
    setTimeout(() => sfx('win'), 260);
    fire.fire(fireAt, { spread: 0.5, up: 2.6 });
    for (let i = 0; i < 5; i++) puff(1.3);
    bubbles.say('chef', LINES.chefTap, 2.4);
    setTimeout(() => bubbles.say('guy', LINES.guyTap, 2.4), 700);
  }

  return {
    object: group,
    interact,
    // trees crowd this plot: come in closer, straight-ish from the front
    view: { azOffset: -0.65, intro: { y: 1.0, distance: 7.6, polar: 1.12 }, card: { y: 0.85, distance: 6.6, polar: 1.15 } },
    update(t, night, dt = 0.016) {
      const beat = (t * BPM) / 60;
      const bp = beat % 1;
      const kick = Math.exp(-bp * 7);
      const bi = Math.floor(beat);
      if (party != null) party += dt;
      const hype = party != null && party < 3.2 ? 1 : 0;

      // dance floor: a new pattern every beat
      const mode = Math.floor(beat / 8) % 3;
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          let on;
          if (mode === 0) on = (r + c + bi) % 2 === 0;
          else if (mode === 1) on = (c + bi) % COLS === r || hype;
          else on = ((r * 7 + c * 13 + bi * 5) % 5) < 2;
          const col = PALETTE[(r + c + (bi >> 1)) % PALETTE.length];
          _c.copy(on ? col : DIM);
          if (on) _c.multiplyScalar(0.75 + kick * 0.45);
          tiles.setColorAt(r * COLS + c, _c);
        }
      tiles.instanceColor.needsUpdate = true;

      // disco ball, beams, speakers, neon flicker, embers
      ball.rotation.y = t * 0.9;
      beams.forEach((b, i) => {
        b.pv.rotation.x = 0.38 + Math.sin(t * 0.7 + b.ph) * 0.25;
        b.pv.rotation.z = Math.sin(t * 0.55 + b.ph * 1.3) * 0.45;
        b.cone.material.opacity = 0.1 + kick * 0.08 + hype * 0.06;
      });
      woofers.forEach((w) => w.scale.set(1 + kick * 0.18, 1, 1 + kick * 0.18));
      const flick = Math.sin(t * 37) > 0.995 || (t % 11 > 10.85) ? 0.35 : 1;
      sign.material.opacity = flick;
      embers.material.color.setRGB(1, 0.32 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04, 0.08);

      // kebabs turn on their own clock; chef flips them on the "flip" beat
      skewers.forEach((s, i) => (s.rotation.x = t * (0.9 + i * 0.17) + i));

      // smoke
      emitAcc += dt * (hype ? 13 : 7);
      while (emitAcc > 1) {
        emitAcc -= 1;
        puff();
      }
      for (const p of puffs) {
        if (p.age >= p.life) {
          p.m.visible = false;
          continue;
        }
        p.age += dt;
        const u = p.age / p.life;
        p.m.position.x += (p.vx + Math.sin(t * 1.3 + p.life * 5) * 0.05) * dt;
        p.m.position.z += p.vz * dt;
        p.m.position.y += (0.38 - u * 0.14) * dt;
        const s = p.s * (0.2 + u * 0.7);
        p.m.scale.set(s, s, s);
        p.m.material.opacity = 0.5 * Math.min(1, p.age * 3) * (1 - u) * (1 - u * 0.3);
      }
      fire.update(dt);

      // characters
      chef.update(t, dt, beat, hype ? party : -1);
      guy.update(t, dt, beat, hype ? party : -1);

      // tap pop-up: pops in, floats up, fades
      if (party != null && party < 2.8) {
        pop.visible = true;
        const a = Math.min(1, party / 0.35);
        const k2 = Math.max(0.001, easeOutBack(a));
        pop.scale.set(popBase.x * k2, popBase.y * k2, 1);
        pop.position.set(0, 2.45 + party * 0.18, 0.5);
        pop.material.opacity = party > 2.2 ? 1 - (party - 2.2) / 0.6 : 1;
      } else pop.visible = false;

      // small talk every few seconds, taking turns
      talkT -= dt;
      if (talkT <= 0 && party == null) {
        talkT = 6 + Math.random() * 4;
        talker ^= 1;
        if (Math.random() < 0.75) bubbles.say(talker ? 'guy' : 'chef', talker ? LINES.guy : LINES.chef, 2.4);
      }
      if (party != null && party > 3.5) {
        party = null;
        talkT = 6;
      }
      bubbles.update(t, { chef: chef.head, guy: guy.head });
    },
  };
}

const LINES = {
  chef: ['Kebab o\'clock!', 'Sizzle sizzle 🔥', 'Extra garlic sauce?', 'Chef\'s kiss.', 'Who ordered spicy?', 'Low heat, big vibes.', 'Turn... and turn...'],
  guy: ['This beat slaps!', 'Smells AMAZING', 'One more skewer!', 'Vibes: immaculate', 'Not dancing. Hungry.', 'DJ, turn it up!', 'Is it ready yet?'],
  chefTap: ['KEBAB TIME 😎', 'Order up!', 'Fresh off the grill!'],
  guyTap: ['LET\'S GOOO', 'Kebab for everyone!', 'Best. Night. Ever.'],
};

/** Speech bubbles for named speakers. anchors are Object3Ds (heads) in the build group. */
function makeBubbles(parent) {
  const cache = {};
  const _v = new THREE.Vector3();
  const active = {};
  const last = new Map();
  let now = 0;
  const bubbleFor = (text) => {
    if (!cache[text]) {
      const w = Math.max(300, 70 + text.length * 25);
      const s = textSprite([{ text, size: 44, color: '#1d1b3a' }], { w, h: 110, bg: '#ffffff', radius: 50, stroke: '#1d1b3a' }, 0.3);
      s.material.depthTest = false;
      s.renderOrder = 10;
      s.visible = false;
      parent.add(s);
      cache[text] = s;
    }
    return cache[text];
  };
  return {
    say(who, list, seconds = 2) {
      let i;
      do i = Math.floor(Math.random() * list.length);
      while (list.length > 1 && i === last.get(list));
      last.set(list, i);
      if (active[who]) active[who].sp.visible = false;
      const sp = bubbleFor(list[i]);
      // the same line can't be shown by both at once
      for (const k of Object.keys(active)) if (active[k] && active[k].sp === sp) delete active[k];
      sp.visible = true;
      active[who] = { sp, until: now + seconds };
    },
    update(t, anchors) {
      now = t;
      for (const who of Object.keys(active)) {
        const a = active[who];
        if (!a) continue;
        if (t > a.until) {
          a.sp.visible = false;
          delete active[who];
          continue;
        }
        anchors[who].getWorldPosition(_v);
        parent.worldToLocal(_v);
        a.sp.position.set(_v.x, _v.y + 0.48, _v.z + 0.05);
      }
    },
  };
}

const ease = (cur, goal, rate, dt) => cur + (goal - cur) * (1 - Math.exp(-dt * rate));

/** Orange round chef buddy with a visor and chef hat, turning kebabs behind the counter. */
function makeChef(parent, { x, z }) {
  const ORANGE = '#d97757', LIGHT = '#f0a07e', INK = '#17151f', WHITE = '#fbf8f2';
  const root = new THREE.Group();
  root.position.set(x, FLOOR_Y, z);
  parent.add(root);
  const body = new THREE.Group();
  root.add(body);

  const bK = new Kit();
  bK.cyl(INK, 0.06, 0.06, 0.28, 8, { pos: [-0.08, 0, 0] });
  bK.cyl(INK, 0.06, 0.06, 0.28, 8, { pos: [0.08, 0, 0] });
  bK.ball(ORANGE, 0.22, 14, 10, { pos: [0, 0.5, 0], scale: [1, 1.05, 0.9] });
  bK.ball(WHITE, 0.2, 12, 8, { pos: [0, 0.46, 0.06], scale: [0.95, 0.95, 0.7] }); // apron
  bK.box(WHITE, 0.3, 0.03, 0.2, { pos: [0, 0.6, 0.02] });
  body.add(bK.mesh());

  const head = new THREE.Group();
  head.position.set(0, 0.74, 0);
  head.rotation.order = 'YXZ';
  const hK = new Kit();
  hK.ball(ORANGE, 0.25, 16, 12, { pos: [0, 0.2, 0], scale: [1.05, 0.95, 1] });
  hK.ball(INK, 0.2, 16, 10, { pos: [0, 0.22, 0.12], scale: [1.08, 0.5, 0.75] }); // visor shades
  hK.box(WHITE, 0.07, 0.025, 0.01, { pos: [-0.09, 0.27, 0.27], rot: [0, 0, 0.3], glow: 0.6 }); // glare
  hK.box(WHITE, 0.03, 0.02, 0.01, { pos: [0.12, 0.26, 0.26], rot: [0, 0, 0.3] });
  hK.add(new THREE.TorusGeometry(0.05, 0.012, 4, 10, Math.PI), INK, { pos: [0, 0.08, 0.235], rot: [0, 0, Math.PI] }); // grin
  for (const sx of [-1, 1]) hK.ball(LIGHT, 0.06, 8, 6, { pos: [sx * 0.26, 0.2, 0] }); // ear knobs
  hK.cyl(WHITE, 0.15, 0.13, 0.16, 14, { pos: [0, 0.38, 0] }); // chef hat
  for (const [px, pz] of [[-0.07, 0], [0.07, 0], [0, 0.06], [0, -0.06]]) hK.ball(WHITE, 0.11, 10, 8, { pos: [px, 0.58, pz] });
  head.add(hK.mesh());
  body.add(head);

  const arms = [-1, 1].map((sx) => {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.2, 0.58, 0.02);
    const aK = new Kit();
    aK.limb(ORANGE, [0, 0, 0], [0, -0.22, 0], 0.045);
    aK.ball(WHITE, 0.055, 8, 6, { pos: [0, -0.25, 0] });
    if (sx > 0) {
      aK.limb('#4a4a55', [0, -0.25, 0], [0, -0.25, 0.2], 0.012); // spatula
      aK.box('#c9ced6', 0.09, 0.008, 0.11, { pos: [0, -0.25, 0.27] });
    }
    pv.add(aK.mesh());
    body.add(pv);
    return { pv, sx, x: 0, z: sx * 0.3 };
  });

  return {
    head,
    update(t, dt, beat, party) {
      const bp = beat % 1;
      const bounce = Math.abs(Math.sin(beat * Math.PI)) * 0.025;
      body.position.y = bounce;
      body.rotation.z = Math.sin(beat * Math.PI * 0.5) * 0.06;
      head.rotation.x = -Math.abs(Math.sin(beat * Math.PI)) * 0.08 + 0.18; // nods to the beat, eyes on the grill
      head.rotation.y = Math.sin(t * 0.4) * 0.25;
      // right hand flips a kebab every 4 beats, left hand sprinkles
      const flip = (beat % 4) < 0.6 ? Math.sin(((beat % 4) / 0.6) * Math.PI) : 0;
      let R = [-0.9 - flip * 0.9, 0.35 + flip * 0.2];
      let L = [-0.7 + Math.sin(t * 12) * 0.08 * (bp < 0.5 ? 1 : 0), -0.4];
      if (party >= 0) {
        // hands up, look at the crowd
        const w = Math.sin(t * 12) * 0.25;
        R = [0, 2.5 + w];
        L = [0, -2.5 - w];
        head.rotation.x = -0.1;
        head.rotation.y = 0;
        body.position.y = Math.abs(Math.sin(party * 7)) * 0.08 * Math.max(0, 1 - party / 2.5);
      }
      arms.forEach((a) => {
        const g = a.sx > 0 ? R : L;
        a.x = ease(a.x, g[0], 10, dt);
        a.z = ease(a.z, g[1], 10, dt);
        a.pv.rotation.set(a.x, 0, a.z);
      });
    },
  };
}

/**
 * The guy: big round head, black spiky hair, black round glasses, purple hoodie.
 * Rig: root > hips > (legs: hip > knee > foot) + spine > chest > (neck > head) + (shoulder > elbow > hand).
 */
function makeGuy(parent, { x, z }) {
  const SKIN = '#fbf1e6', HOOD = '#7b4fd6', HOOD_D = '#5f3db0', PANTS = '#22202f', HAIR = '#121216', FRAME = '#0e0e12', INK = '#1d1b3a';
  const FACE = 0.3;
  const THIGH = 0.22, SHIN = 0.21, UPPER = 0.17, FORE = 0.16;
  const HIP_Y = THIGH + SHIN + 0.04;
  const capsule = (r, len, cs = 6, rs = 14) => new THREE.CapsuleGeometry(r, len, cs, rs);

  const root = new THREE.Group();
  root.position.set(x, FLOOR_Y + 0.01, z);
  root.rotation.order = 'YXZ';
  parent.add(root);
  const hips = new THREE.Group();
  hips.position.y = HIP_Y;
  root.add(hips);

  // ---- legs: hip > knee > foot ----
  const legs = [-1, 1].map((sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.075, 0, 0);
    const tK = new Kit();
    tK.add(capsule(0.052, THIGH - 0.06), PANTS, { pos: [0, -THIGH / 2, 0] });
    hip.add(tK.mesh());
    const knee = new THREE.Group();
    knee.position.y = -THIGH;
    const sK = new Kit();
    sK.add(capsule(0.046, SHIN - 0.05), PANTS, { pos: [0, -SHIN / 2, 0] });
    sK.add(capsule(0.05, 0.1, 4, 12), '#f4f4f6', { pos: [0, -SHIN - 0.01, 0.04], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.75] }); // sneaker
    sK.box('#ff3ea5', 0.105, 0.018, 0.2, { pos: [0, -SHIN - 0.045, 0.04] }); // sole stripe
    knee.add(sK.mesh());
    hip.add(knee);
    hips.add(hip);
    return { hip, knee, sx };
  });

  // ---- torso ----
  const chest = new THREE.Group();
  hips.add(chest);
  const cK = new Kit();
  cK.add(capsule(0.15, 0.2, 8, 18), HOOD, { pos: [0, 0.2, 0], scale: [1, 1, 0.82] });
  cK.add(new THREE.TorusGeometry(0.1, 0.035, 8, 18), HOOD_D, { pos: [0, 0.4, -0.01], rot: [Math.PI / 2, 0, 0], scale: [1, 0.85, 1] }); // hood collar
  cK.add(new THREE.CapsuleGeometry(0.11, 0.06, 4, 12), HOOD_D, { pos: [0, 0.38, -0.12], rot: [0.4, 0, 0], scale: [1, 1, 0.55] }); // hood down the back
  cK.box(HOOD_D, 0.17, 0.08, 0.02, { pos: [0, 0.1, 0.125] }); // kangaroo pocket
  cK.add(new THREE.CylinderGeometry(0.152, 0.152, 0.04, 18), HOOD_D, { pos: [0, 0.03, 0], scale: [1, 1, 0.82] }); // waistband
  for (const sx of [-1, 1]) cK.limb('#f4f4f6', [sx * 0.035, 0.38, 0.12], [sx * 0.04, 0.26, 0.135], 0.007); // strings
  chest.add(cK.mesh());

  // ---- neck + head ----
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0);
  head.rotation.order = 'YXZ';
  const hK = new Kit();
  const HY = 0.2;
  hK.cyl(SKIN, 0.04, 0.045, 0.07, 10, { pos: [0, -0.02, 0] }); // neck
  hK.ball(SKIN, 0.2, 28, 20, { pos: [0, HY, 0], scale: [1, 0.98, 0.96] });
  for (const sx of [-1, 1]) {
    hK.ball(SKIN, 0.042, 12, 8, { pos: [sx * 0.195, HY - 0.01, -0.01], scale: [0.6, 1, 0.8] }); // ears
    // round black glasses
    hK.torus(FRAME, 0.058, 0.012, 8, 24, { pos: [sx * 0.074, HY + 0.02, 0.185] });
    hK.ball('#eef2f8', 0.052, 16, 8, { pos: [sx * 0.074, HY + 0.02, 0.18], scale: [1, 1, 0.25] });
    hK.ball(INK, 0.02, 10, 8, { pos: [sx * 0.07, HY + 0.018, 0.192], scale: [1, 1, 0.5] });
    hK.ball('#ffffff', 0.006, 6, 4, { pos: [sx * 0.064, HY + 0.026, 0.198] });
    hK.limb(FRAME, [sx * 0.132, HY + 0.025, 0.18], [sx * 0.19, HY + 0.03, 0.05], 0.007); // arms of the glasses
    hK.box(HAIR, 0.06, 0.012, 0.012, { pos: [sx * 0.075, HY + 0.1, 0.18], rot: [0, 0, sx * -0.15] }); // brows
  }
  hK.add(new THREE.TorusGeometry(0.018, 0.007, 6, 10, Math.PI), FRAME, { pos: [0, HY + 0.02, 0.19] }); // bridge
  hK.ball('#f0c4b0', 0.022, 10, 8, { pos: [0, HY - 0.035, 0.198] }); // nose
  hK.add(new THREE.TorusGeometry(0.045, 0.009, 6, 14, Math.PI), INK, { pos: [0, HY - 0.075, 0.172], rot: [0.15, 0, Math.PI] }); // smile
  for (const sx of [-1, 1]) hK.ball('#ffb6c8', 0.025, 8, 6, { pos: [sx * 0.12, HY - 0.05, 0.155], scale: [1, 0.6, 0.4] }); // cheeks
  // black spiky hair: a cap plus spikes swept up and back
  hK.ball(HAIR, 0.205, 24, 12, { pos: [0, HY + 0.035, -0.015], scale: [1.02, 0.78, 1.02] });
  hK.box(HAIR, 0.3, 0.05, 0.06, { pos: [0, HY + 0.13, 0.14], rot: [-0.5, 0, 0] }); // fringe line
  const spikes = [[0, 0.18, 0.1, -0.5], [0.08, 0.17, 0.07, -0.4], [-0.08, 0.17, 0.07, -0.4], [0.15, 0.13, 0.02, -0.2], [-0.15, 0.13, 0.02, -0.2], [0.04, 0.2, -0.02, 0.1], [-0.05, 0.2, -0.03, 0.1], [0.11, 0.17, -0.08, 0.5], [-0.11, 0.17, -0.08, 0.5], [0, 0.16, -0.14, 0.9], [0.16, 0.1, -0.1, 0.6], [-0.16, 0.1, -0.1, 0.6]];
  for (const [sx, sy, sz, tilt] of spikes) {
    hK.cone(HAIR, 0.05, 0.14, 10, { pos: [sx, HY + sy, sz], rot: [tilt, 0, -sx * 3] });
  }
  head.add(hK.mesh());
  chest.add(head);

  // ---- arms: shoulder > elbow > hand ----
  const arms = [-1, 1].map((sx) => {
    const sh = new THREE.Group();
    sh.position.set(sx * 0.175, 0.35, 0);
    sh.rotation.order = 'ZXY';
    const uK = new Kit();
    uK.ball(HOOD, 0.058, 14, 10, {}); // shoulder ball
    uK.add(capsule(0.048, UPPER - 0.04), HOOD, { pos: [0, -UPPER / 2, 0] });
    sh.add(uK.mesh());
    const el = new THREE.Group();
    el.position.y = -UPPER;
    const fK = new Kit();
    fK.add(capsule(0.044, FORE - 0.05), HOOD, { pos: [0, -FORE / 2, 0] });
    fK.add(new THREE.CylinderGeometry(0.047, 0.047, 0.03, 14), HOOD_D, { pos: [0, -FORE + 0.02, 0] }); // cuff
    fK.ball(SKIN, 0.05, 14, 10, { pos: [0, -FORE - 0.035, 0.005], scale: [0.9, 1, 0.75] }); // hand
    fK.add(capsule(0.016, 0.03, 3, 8), SKIN, { pos: [-sx * 0.035, -FORE - 0.02, 0.03], rot: [0, 0, sx * 0.6] }); // thumb
    el.add(fK.mesh());
    sh.add(el);
    chest.add(sh);
    return { sh, el, sx, x: 0, z: sx * 0.15, e: -0.2 };
  });

  let yaw = FACE;
  return {
    head,
    update(t, dt, beat, party) {
      const bi = Math.floor(beat);
      const move = Math.floor(beat / 8) % 3;
      const half = Math.sin(beat * Math.PI);
      const bob = Math.abs(half); // 1 on every beat

      // knees bend on the beat (hip back, knee forward, feet stay planted)
      const bend = 0.12 + bob * 0.22;
      legs.forEach((l, i) => {
        const shift = (i ? 1 : -1) * half * 0.06; // weight moves side to side
        l.hip.rotation.x = -bend - shift;
        l.knee.rotation.x = bend * 2 + shift;
        l.hip.rotation.z = l.sx * 0.04;
      });
      const drop = THIGH * (1 - Math.cos(bend)) + SHIN * (1 - Math.cos(bend));
      hips.position.y = HIP_Y - drop;
      hips.rotation.z = half * 0.07; // hip sway
      chest.rotation.z = -half * 0.12;
      chest.rotation.x = bend * 0.5 + 0.04;
      chest.rotation.y = Math.sin(beat * Math.PI * 0.5) * 0.15;
      head.rotation.x = -bend * 0.5 + bob * 0.1 - 0.05;
      head.rotation.z = half * 0.08;

      // arm targets: [shoulder x (swing fwd = negative), shoulder z (raise sideways), elbow bend (negative)]
      let L, R, face = FACE + Math.sin(t * 0.3) * 0.15;
      if (move === 0) {
        // raise the roof: hands push up on the beat
        L = [-0.1, -2.3 - bob * 0.3, -1.3 + bob * 0.9];
        R = [-0.1, 2.3 + bob * 0.3, -1.3 + bob * 0.9];
      } else if (move === 1) {
        // disco point: up-right, then across the hip; other hand on hip
        const up = bi % 2 === 0;
        R = up ? [-0.25, 2.5, -0.1] : [-0.7, -0.35, -0.5];
        L = [0.25, -0.55, -1.6];
      } else {
        // groove: bent arms swing like a jog, turns to vibe with the chef
        L = [half * 0.7 - 0.2, -0.25, -1.4];
        R = [-half * 0.7 - 0.2, 0.25, -1.4];
        face = FACE - 0.9;
      }
      let hop = 0;
      if (party >= 0) {
        face = FACE;
        const w = Math.sin(t * 14) * 0.2;
        L = [0, -2.75 - w, -0.25 + w];
        R = [0, 2.75 + w, -0.25 - w];
        hop = Math.abs(Math.sin(party * 6)) * 0.16 * Math.max(0, 1 - party / 2.8);
      }
      root.position.y = FLOOR_Y + 0.01 + hop;
      yaw += Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw)) * (1 - Math.exp(-dt * 3));
      root.rotation.y = yaw;
      arms.forEach((a) => {
        const g = a.sx > 0 ? R : L;
        a.x = ease(a.x, g[0], 12, dt);
        a.z = ease(a.z, g[1], 12, dt);
        a.e = ease(a.e, g[2], 12, dt);
        a.sh.rotation.set(a.x, 0, a.z);
        a.el.rotation.x = a.e;
      });
    },
  };
}
