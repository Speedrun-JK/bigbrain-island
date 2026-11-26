import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { globalUniforms } from '../lib/materials.js';
import { rng } from '../lib/noise.js';
import { FONT, roundRect, textSprite } from '../lib/text.js';
import { stickman } from './stickman.js';

const POND = { x: -0.42, z: -0.18, rx: 1.12, rz: 0.92 };
const WATER_Y = 0.15;
const DECK_Y = 0.32;

function pondWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: globalUniforms.uTime, uNight: globalUniforms.uNight },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: `uniform float uTime; uniform float uNight; varying vec2 vP;
      void main(){
        vec2 q = (vP - vec2(${POND.x.toFixed(2)}, ${POND.z.toFixed(2)})) / vec2(${POND.rx.toFixed(2)}, ${POND.rz.toFixed(2)});
        float r = length(q);
        vec3 deep = mix(vec3(0.13,0.55,0.78), vec3(0.05,0.13,0.32), uNight);
        vec3 shallow = mix(vec3(0.42,0.85,0.88), vec3(0.14,0.3,0.5), uNight);
        vec3 c = mix(deep, shallow, smoothstep(0.35, 1.0, r));
        float w = sin(vP.x * 9.0 + uTime * 1.3) * sin(vP.y * 11.0 - uTime * 1.1);
        c += smoothstep(0.82, 0.98, w) * 0.25 * (1.0 - uNight * 0.6);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Wooden sign with "LEVEL 1 DAD" and a little XP bar. */
function dadSign(title) {
  const W = 512, H = 300;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  // wood board with grain
  g.fillStyle = '#c8935a';
  roundRect(g, 6, 6, W - 12, H - 12, 26);
  g.fill();
  g.strokeStyle = '#7a4a26';
  g.lineWidth = 12;
  g.stroke();
  g.globalAlpha = 0.18;
  g.strokeStyle = '#6b3f1d';
  g.lineWidth = 3;
  for (let y = 40; y < H - 20; y += 26) {
    g.beginPath();
    g.moveTo(24, y);
    g.bezierCurveTo(W * 0.3, y + 8, W * 0.6, y - 8, W - 24, y + 3);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.textAlign = 'center';
  g.fillStyle = '#3d2412';
  let size = 92;
  g.font = `900 ${size}px ${FONT}`;
  while (g.measureText(title).width > W - 60 && size > 30) g.font = `900 ${(size -= 4)}px ${FONT}`;
  g.fillText(title, W / 2, 130);
  // XP bar
  g.fillStyle = '#3d2412';
  g.font = `800 34px ${FONT}`;
  g.textAlign = 'left';
  g.fillText('XP', 60, 222);
  g.fillStyle = '#5a3418';
  roundRect(g, 120, 190, 330, 42, 21);
  g.fill();
  g.fillStyle = '#7bd35a';
  roundRect(g, 126, 196, 120, 30, 15);
  g.fill();
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.35;
  roundRect(g, 132, 199, 100, 9, 4);
  g.fill();
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const group = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.54), new THREE.MeshLambertMaterial({ map: tex }));
  face.position.set(0, 0.76, 0.03);
  face.castShadow = true;
  group.add(face);
  return group;
}

export function fishingDock(options = {}, ctx = {}) {
  const r = rng(77);
  const group = new THREE.Group();
  const k = new Kit();

  // ---- ground: sandy bank + grass tufts ----
  k.add(new THREE.CylinderGeometry(1, 1.04, 0.1, 22), '#e9cf98', {
    pos: [POND.x, 0.05, POND.z],
    scale: [POND.rx + 0.28, 1, POND.rz + 0.28],
  });
  // pond basin (dark rim under the water)
  k.add(new THREE.CylinderGeometry(1, 1, 0.06, 22), '#2f6f8a', { pos: [POND.x, 0.11, POND.z], scale: [POND.rx, 1, POND.rz] });

  // ---- stone rim ----
  const STONES = 22;
  for (let i = 0; i < STONES; i++) {
    const a = (i / STONES) * Math.PI * 2 + r() * 0.1;
    // leave a gap where the dock meets the shore
    if (Math.abs(Math.atan2(Math.sin(a - 0.15), Math.cos(a - 0.15))) < 0.28) continue;
    const s = 0.09 + r() * 0.07;
    k.add(new THREE.DodecahedronGeometry(s, 0), r() < 0.5 ? '#a9a296' : '#bdb6aa', {
      pos: [POND.x + Math.cos(a) * (POND.rx + 0.06), 0.12 + s * 0.3, POND.z + Math.sin(a) * (POND.rz + 0.06)],
      rot: [r() * 3, r() * 3, r() * 3],
      scale: [1.2, 0.75, 1],
    });
  }

  // ---- reeds & cattails along the back ----
  for (let i = 0; i < 16; i++) {
    const a = Math.PI + 0.25 + (i / 15) * 2.1 + (r() - 0.5) * 0.15;
    const rr = 0.92 + r() * 0.12;
    const x = POND.x + Math.cos(a) * POND.rx * rr, z = POND.z + Math.sin(a) * POND.rz * rr;
    const h = 0.35 + r() * 0.35;
    const lean = (r() - 0.5) * 0.25;
    k.limb(r() < 0.5 ? '#4f9a3c' : '#6bb24a', [x, 0.12, z], [x + lean * 0.4, 0.12 + h, z + lean * 0.3], 0.012, { seg: 4 });
    if (i % 3 === 0) k.add(new THREE.CapsuleGeometry(0.025, 0.08, 2, 6), '#7a4a26', { pos: [x + lean * 0.4, 0.12 + h + 0.02, z + lean * 0.3] });
  }

  // ---- lily pads + a pink flower ----
  for (const [lx, lz, ls] of [[-1.05, 0.05, 1], [-0.75, -0.65, 0.8], [-1.25, -0.4, 0.7]]) {
    k.add(new THREE.CylinderGeometry(0.13 * ls, 0.13 * ls, 0.015, 12, 1, false, 0.5, Math.PI * 1.75), '#3f9a3a', { pos: [lx, WATER_Y + 0.01, lz], rotY: r() * 6 });
  }
  k.sphere('#ff8fb8', 0.05, 0, { pos: [-1.03, WATER_Y + 0.05, 0.06] });
  k.sphere('#ffd23f', 0.025, 0, { pos: [-1.03, WATER_Y + 0.085, 0.06] });

  // ---- the dock (assembled shore -> water) ----
  const DOCK_Z = 0.08, DOCK_W = 0.6;
  // posts
  for (const x of [1.05, 0.45, -0.15]) {
    for (const sz of [-1, 1]) k.cyl('#6e4426', 0.045, 0.05, DECK_Y + 0.02, 7, { pos: [x, 0, DOCK_Z + sz * (DOCK_W / 2 - 0.02)] });
  }
  // stringers
  for (const sz of [-1, 1]) k.box('#7a4a26', 1.4, 0.06, 0.07, { pos: [0.45, DECK_Y - 0.06, DOCK_Z + sz * (DOCK_W / 2 - 0.06)] });
  // planks
  const plankCols = ['#c4905c', '#b98552', '#cf9c66', '#b07a45'];
  for (let i = 0; i < 11; i++) {
    const x = 1.15 - i * 0.135;
    k.box(plankCols[i % 4], 0.12, 0.04, DOCK_W + (r() - 0.5) * 0.04, { pos: [x, DECK_Y, DOCK_Z + (r() - 0.5) * 0.02], rotY: (r() - 0.5) * 0.05 });
  }
  // shore step
  k.box('#a9a296', 0.3, 0.14, 0.62, { pos: [1.32, 0.07, DOCK_Z] });

  // ---- props on the dock ----
  // cooler
  k.box('#2f7fd8', 0.26, 0.16, 0.18, { pos: [0.55, DECK_Y + 0.1, DOCK_Z - 0.15] });
  k.box('#ffffff', 0.28, 0.04, 0.2, { pos: [0.55, DECK_Y + 0.2, DOCK_Z - 0.15] });
  k.box('#dfe6ee', 0.1, 0.02, 0.03, { pos: [0.55, DECK_Y + 0.23, DOCK_Z - 0.15] });
  // bucket with a fish tail sticking out
  k.cyl('#9aa3ad', 0.085, 0.07, 0.16, 10, { pos: [0.72, DECK_Y + 0.02, DOCK_Z + 0.17] });
  k.torus('#7c858f', 0.085, 0.01, 4, 12, { pos: [0.72, DECK_Y + 0.18, DOCK_Z + 0.17], rot: [Math.PI / 2, 0, 0] });
  k.cone('#ff8a3d', 0.06, 0.12, 4, { pos: [0.72, DECK_Y + 0.2, DOCK_Z + 0.17], rot: [0.3, 0, 0.2] });
  // "#1 DAD" mug
  k.cyl('#ffffff', 0.035, 0.035, 0.08, 10, { pos: [0.3, DECK_Y + 0.02, DOCK_Z + 0.2] });
  k.torus('#ffffff', 0.025, 0.008, 4, 8, { pos: [0.34, DECK_Y + 0.065, DOCK_Z + 0.2], rot: [0, 0, 0] });
  k.box('#ff4f7e', 0.04, 0.03, 0.005, { pos: [0.3, DECK_Y + 0.065, DOCK_Z + 0.236] });

  // folding chair at the end of the dock (dad faces the water: -x)
  const CH = { x: -0.02, z: DOCK_Z };
  k.group({ pos: [CH.x, DECK_Y + 0.02, CH.z], rotY: -Math.PI / 2 }, () => {
    for (const sx of [-1, 1]) {
      k.limb('#c9ced6', [sx * 0.14, 0, -0.12], [sx * 0.14, 0.26, 0.1], 0.012);
      k.limb('#c9ced6', [sx * 0.14, 0, 0.1], [sx * 0.14, 0.26, -0.12], 0.012);
      k.limb('#c9ced6', [sx * 0.14, 0.26, -0.13], [sx * 0.15, 0.58, -0.2], 0.012);
    }
    k.box('#2f6fd8', 0.3, 0.025, 0.24, { pos: [0, 0.27, -0.01] });
    k.box('#2f6fd8', 0.3, 0.3, 0.02, { pos: [0, 0.43, -0.17], rot: [-0.2, 0, 0] });
    k.box('#ffd23f', 0.3, 0.04, 0.021, { pos: [0, 0.5, -0.155], rot: [-0.2, 0, 0] });
  });

  // ---- Dad (sitting stickman, bucket hat, dad belly) holding the rod ----
  const dadMat = new THREE.Matrix4().compose(
    new THREE.Vector3(CH.x, DECK_Y + 0.02, CH.z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2),
    new THREE.Vector3(1, 1, 1)
  );
  k.group({ pos: [CH.x, DECK_Y + 0.02, CH.z], rotY: -Math.PI / 2 }, () => {
    stickman(k, { pose: 'sit', shirt: '#d8453f', hat: 'bucket', hatColor: '#6d8f4e', belly: true, seatY: 0.29, holding: true });
  });
  // rod is its own mesh on a pivot at the hands, so dad can yank it
  const ROD_PIVOT = new THREE.Vector3(0, 0.47, 0.27);
  const TIP = new THREE.Vector3(0, 0.61, 0.78); // relative to the pivot
  const rodK = new Kit();
  rodK.cyl('#2b2b2b', 0.03, 0.03, 0.05, 8, { rot: [Math.PI / 2, 0, 0], base: false });
  rodK.limb('#4a2e1a', [0, -0.03, -0.09], [0, 0.03, 0.09], 0.018);
  rodK.limb('#3a3a3a', [0, 0.03, 0.09], TIP.toArray(), 0.008);
  const rod = rodK.mesh();
  const dadFrame = new THREE.Group();
  dadFrame.position.set(CH.x, DECK_Y + 0.02, CH.z);
  dadFrame.rotation.y = -Math.PI / 2;
  const rodPivot = new THREE.Group();
  rodPivot.position.copy(ROD_PIVOT);
  rodPivot.add(rod);
  dadFrame.add(rodPivot);
  group.add(dadFrame);
  const X_AXIS = new THREE.Vector3(1, 0, 0);
  const _tv = new THREE.Vector3();
  const tipAt = (rot) => _tv.copy(TIP).applyAxisAngle(X_AXIS, rot).add(ROD_PIVOT).applyMatrix4(dadMat);
  const tip = tipAt(0).clone();
  const headPos = new THREE.Vector3(0, 0.29 + 0.5 + 0.42, -0.04).applyMatrix4(dadMat);

  // lantern post at the dock corner
  k.box('#5e3a1e', 0.05, 0.6, 0.05, { pos: [-0.17, DECK_Y + 0.3, DOCK_Z + DOCK_W / 2 - 0.03] });
  k.box('#5e3a1e', 0.2, 0.04, 0.04, { pos: [-0.1, DECK_Y + 0.6, DOCK_Z + DOCK_W / 2 - 0.03] });
  k.box('#3b3f4a', 0.1, 0.03, 0.1, { pos: [-0.03, DECK_Y + 0.55, DOCK_Z + DOCK_W / 2 - 0.03] });
  k.box('#ffd27a', 0.08, 0.1, 0.08, { pos: [-0.03, DECK_Y + 0.48, DOCK_Z + DOCK_W / 2 - 0.03], glow: 1 });
  k.box('#3b3f4a', 0.1, 0.03, 0.1, { pos: [-0.03, DECK_Y + 0.42, DOCK_Z + DOCK_W / 2 - 0.03] });

  // tackle box on the shore
  k.box('#3f9a5e', 0.24, 0.12, 0.16, { pos: [1.15, 0.16, -0.45], rotY: 0.4 });
  k.box('#2f7a48', 0.25, 0.03, 0.17, { pos: [1.15, 0.23, -0.45], rotY: 0.4 });
  k.box('#e8e8e8', 0.08, 0.02, 0.03, { pos: [1.15, 0.26, -0.45], rotY: 0.4 });

  // a little shade tree behind
  k.cyl('#7a4e30', 0.07, 0.1, 0.8, 7, { pos: [1.05, 0.1, -1.05] });
  k.sphere('#5fbf4a', 0.5, 1, { pos: [1.05, 1.05, -1.05] });
  k.sphere('#4ea83f', 0.36, 1, { pos: [1.35, 0.9, -0.85] });
  k.sphere('#6fd055', 0.32, 1, { pos: [0.8, 1.3, -1.2] });

  // sign posts (the board is a textured mesh added below)
  const SIGN = { x: 0.95, z: 1.05, rot: -0.25 };
  k.group({ pos: [SIGN.x, 0.1, SIGN.z], rotY: SIGN.rot }, () => {
    k.box('#7a4a26', 0.07, 0.95, 0.07, { pos: [-0.36, 0.47, -0.02] });
    k.box('#7a4a26', 0.07, 0.95, 0.07, { pos: [0.36, 0.47, -0.02] });
    k.box('#7a4a26', 1.0, 0.62, 0.05, { pos: [0, 0.76, 0] });
  });

  const body = k.mesh();
  group.add(body);

  // ---- water (own shader) ----
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 28), pondWaterMaterial());
  water.geometry.rotateX(-Math.PI / 2);
  water.geometry.scale(POND.rx, 1, POND.rz);
  water.geometry.translate(POND.x, WATER_Y, POND.z);
  water.receiveShadow = false;
  group.add(water);

  // sign face
  const sign = dadSign(options.sign || 'LEVEL 1 DAD');
  sign.position.set(SIGN.x, 0.1, SIGN.z);
  sign.rotation.y = SIGN.rot;
  group.add(sign);

  // ---- animated bits: bobber + line + ripple + jumping fish ----
  const bobberK = new Kit();
  bobberK.ball('#ff3b3b', 0.04, 10, 8, { pos: [0, 0.02, 0] });
  bobberK.ball('#ffffff', 0.041, 10, 4, { pos: [0, -0.005, 0], scale: [1, 0.5, 1] });
  bobberK.cyl('#222222', 0.006, 0.006, 0.04, 4, { pos: [0, 0.05, 0] });
  const bobber = bobberK.mesh();
  const bobberBase = new THREE.Vector3(tip.x - 0.12, WATER_Y, tip.z + 0.02);
  bobber.position.copy(bobberBase);
  group.add(bobber);

  const lineGeo = new THREE.BufferGeometry().setFromPoints([tip, bobberBase]);
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.8 }));
  group.add(line);

  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.06, 0.08, 20),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(bobberBase.x, WATER_Y + 0.005, bobberBase.z);
  group.add(ripple);

  const fishK = new Kit();
  fishK.sphere('#ff8a3d', 0.07, 1, { scale: [1.6, 0.9, 0.7] });
  fishK.cone('#ff6a1d', 0.06, 0.09, 4, { pos: [-0.13, 0, 0], rot: [0, 0, Math.PI / 2], base: false });
  fishK.sphere('#1d1b3a', 0.012, 0, { pos: [0.08, 0.02, 0.04] });
  const fish = fishK.mesh();
  fish.visible = false;
  group.add(fish);
  const fishSplash = ripple.clone();
  fishSplash.material = ripple.material.clone();
  group.add(fishSplash);

  // ---- tap interaction: dad reels something in ----
  const catches = buildCatches();
  Object.values(catches).forEach((c) => {
    c.mesh.visible = false;
    group.add(c.mesh);
  });
  const OUTCOMES = [
    { id: 'fish', text: 'Nice catch!', sfx: 'win' },
    { id: 'big', text: 'NEW PERSONAL RECORD', sfx: 'win' },
    { id: 'tiny', text: "He'll grow.", sfx: 'win' },
    { id: 'boot', text: '...a boot. Again.', sfx: 'fail' },
    { id: 'duck', text: "That's not a fish", sfx: 'fail' },
    { id: 'can', text: 'Cleaning the pond!', sfx: 'fail' },
  ];
  const bubbles = {};
  const bubbleFor = (text) => {
    if (!bubbles[text]) {
      const sp = textSprite([{ text, size: 44, color: '#1d1b3a' }], { w: 420, h: 110, bg: '#ffffff', radius: 50, stroke: '#1d1b3a' }, 0.42);
      sp.material.depthTest = false;
      sp.renderOrder = 10;
      sp.visible = false;
      group.add(sp);
      bubbles[text] = sp;
    }
    return bubbles[text];
  };
  const bang = textSprite([{ text: '!', size: 90, color: '#e0436a' }], { w: 128, h: 128, bg: '#ffffff', radius: 64, stroke: '#1d1b3a' }, 0.36);
  bang.material.depthTest = false;
  bang.renderOrder = 10;
  bang.visible = false;
  group.add(bang);
  let anim = null;
  let lastOutcome = -1;
  const sfx = ctx.sfx || (() => {});

  function interact() {
    if (anim) return;
    let o;
    do o = Math.floor(Math.random() * OUTCOMES.length);
    while (o === lastOutcome);
    lastOutcome = o;
    anim = { t: 0, out: OUTCOMES[o], catch: catches[OUTCOMES[o].id], fired: {} };
    sfx('bite');
  }

  const pts = lineGeo.attributes.position;
  const hang = new THREE.Vector3(), from = new THREE.Vector3(), lineEnd = new THREE.Vector3();
  const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  return {
    object: group,
    interact,
    update(t, night, dt = 0.016) {
      let rodRot = Math.sin(t * 1.1) * 0.02;
      let lineFree = true;
      // bobber bob + occasional nibble
      const nibble = Math.max(0, Math.sin(t * 0.9) - 0.92) * 6;
      let by = WATER_Y + Math.sin(t * 2.4) * 0.012 - nibble * 0.03;
      bobber.visible = true;

      if (anim) {
        anim.t += dt;
        const a = anim.t, c = anim.catch;
        const once = (key, fn) => {
          if (!anim.fired[key]) {
            anim.fired[key] = true;
            fn();
          }
        };
        if (a < 0.55) {
          // bite: the bobber gets yanked under
          by = WATER_Y - Math.abs(Math.sin(a * 18)) * 0.05;
          bang.visible = true;
          bang.position.copy(headPos).add(new THREE.Vector3(0, 0.12 + a * 0.2, 0));
        } else if (a < 1.4) {
          bang.visible = false;
          once('yank', () => {
            sfx('splash');
            sfx('reel');
            c.mesh.visible = true;
          });
          const u = easeInOut((a - 0.55) / 0.85);
          rodRot = -0.8 * u;
          hang.copy(tipAt(rodRot)).add(new THREE.Vector3(0, -0.3, 0));
          from.set(bobberBase.x, WATER_Y, bobberBase.z);
          c.mesh.position.lerpVectors(from, hang, u);
          c.mesh.position.y += Math.sin(u * Math.PI) * 0.15;
          lineFree = false;
          bobber.visible = false;
        } else if (a < 3.7) {
          once('show', () => {
            sfx(anim.out.sfx);
            anim.bubble = bubbleFor(anim.out.text);
            anim.bubble.visible = true;
          });
          rodRot = -0.8 + Math.sin(a * 5) * 0.03;
          c.mesh.position.copy(tipAt(rodRot)).add(new THREE.Vector3(Math.sin(a * 3) * 0.06, -0.3, 0));
          c.mesh.rotation.y = Math.sin(a * 2) * 0.6;
          if (c.wiggle) c.mesh.rotation.x = Math.sin(a * 22) * 0.35;
          anim.bubble.position.copy(headPos).add(new THREE.Vector3(0, 0.22, 0));
          lineFree = false;
          bobber.visible = false;
        } else if (a < 4.5) {
          if (anim.bubble) anim.bubble.visible = false;
          const u = (a - 3.7) / 0.8;
          rodRot = -0.8 * (1 - easeInOut(u));
          hang.copy(tipAt(rodRot)).add(new THREE.Vector3(0, -0.3, 0));
          from.set(bobberBase.x - 0.1, WATER_Y - 0.05, bobberBase.z);
          c.mesh.position.lerpVectors(hang, from, u);
          c.mesh.position.y += Math.sin(u * Math.PI) * 0.25;
          lineFree = false;
          bobber.visible = u > 0.9;
          if (u > 0.85) once('drop', () => sfx('splash'));
        } else {
          c.mesh.visible = false;
          c.mesh.rotation.set(0, 0, 0);
          anim = null;
        }
      }

      rodPivot.rotation.x = rodRot;
      const tp = tipAt(rodRot);
      pts.setXYZ(0, tp.x, tp.y, tp.z);
      bobber.position.set(bobberBase.x + Math.sin(t * 0.7) * 0.01, by, bobberBase.z);
      if (lineFree || !anim) lineEnd.set(bobber.position.x, by + 0.06, bobber.position.z);
      else lineEnd.copy(anim.catch.mesh.position).add(new THREE.Vector3(0, anim.catch.top, 0));
      pts.setXYZ(1, lineEnd.x, lineEnd.y, lineEnd.z);
      pts.needsUpdate = true;
      const rp = (t * 0.6) % 1;
      ripple.scale.setScalar(1 + rp * 2.5);
      ripple.material.opacity = 0.5 * (1 - rp);
      // a fish jumps every ~7s
      const cycle = (t % 7) / 1.0;
      if (cycle < 1) {
        fish.visible = true;
        const fx = POND.x - 0.55 + cycle * 0.6;
        fish.position.set(fx, WATER_Y + Math.sin(cycle * Math.PI) * 0.45, POND.z - 0.35);
        fish.rotation.z = (0.5 - cycle) * 2.2;
        fishSplash.position.set(cycle < 0.5 ? POND.x - 0.55 : POND.x + 0.05, WATER_Y + 0.005, POND.z - 0.35);
        fishSplash.scale.setScalar(1 + (cycle % 0.5) * 6);
        fishSplash.material.opacity = 0.6 * (1 - (cycle % 0.5) * 2);
      } else {
        fish.visible = false;
        fishSplash.material.opacity = 0;
      }
    },
  };
}

/** Things dad can pull out of the pond. Each hangs below its origin; `top` = where the line attaches. */
function buildCatches() {
  const fishOf = (body, fin, s) => {
    const k = new Kit();
    k.sphere(body, 0.07, 1, { scale: [0.7, 1.6, 0.9] });
    k.cone(fin, 0.06, 0.09, 4, { pos: [0, 0.13, 0], base: false });
    k.sphere('#1d1b3a', 0.012, 0, { pos: [0.03, -0.07, 0.04] });
    const mesh = k.mesh();
    mesh.scale.setScalar(s);
    return { mesh, top: 0.17 * s, wiggle: true };
  };
  const boot = new Kit();
  boot.box('#6b4226', 0.09, 0.16, 0.09, { pos: [0, 0.02, 0] });
  boot.box('#6b4226', 0.09, 0.07, 0.17, { pos: [0, -0.08, 0.04] });
  boot.box('#2b1a10', 0.1, 0.02, 0.18, { pos: [0, -0.12, 0.04] });
  boot.box('#3fae5a', 0.02, 0.06, 0.02, { pos: [0.03, 0.12, 0] });
  const duck = new Kit();
  duck.sphere('#ffd23f', 0.08, 1, { pos: [0, -0.06, 0], scale: [1, 0.8, 1.2] });
  duck.sphere('#ffd23f', 0.05, 1, { pos: [0, 0.03, 0.05] });
  duck.cone('#ff8a3d', 0.02, 0.05, 6, { pos: [0, 0.025, 0.11], rot: [Math.PI / 2, 0, 0], base: false });
  duck.sphere('#1d1b3a', 0.01, 0, { pos: [0.025, 0.045, 0.085] });
  const can = new Kit();
  can.cyl('#c9ced6', 0.045, 0.045, 0.14, 10, { pos: [0, -0.07, 0], base: false });
  can.cyl('#e0436a', 0.047, 0.047, 0.07, 10, { pos: [0, -0.07, 0], base: false });
  return {
    fish: fishOf('#ff8a3d', '#ff6a1d', 1),
    big: fishOf('#4f8fd8', '#2f6fb8', 1.9),
    tiny: fishOf('#ffb84d', '#ff9f1d', 0.55),
    boot: { mesh: boot.mesh(), top: 0.11 },
    duck: { mesh: duck.mesh(), top: 0.08 },
    can: { mesh: can.mesh(), top: 0.0 },
  };
}
