import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { globalUniforms } from '../lib/materials.js';
import { textSprite } from '../lib/text.js';
import { KITS } from '../kits/registry.js';
import { PLOTS } from './layout.js';
import { GRASS_Y } from './shape.js';
import { heightAt } from './terrain.js';

const DEG = Math.PI / 180;

// ---------- GLB loading (lazy: loaders are only downloaded if a build uses a .glb) ----------
let loaderPromise;
function getLoader() {
  loaderPromise ||= (async () => {
    const [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
    ]);
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);
    return loader;
  })();
  return loaderPromise;
}

async function loadGLB(url) {
  const loader = await getLoader();
  const gltf = await loader.loadAsync(url.startsWith('/') ? url : '/' + url);
  const root = gltf.scene;
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  let mixer = null;
  if (gltf.animations?.length) {
    mixer = new THREE.AnimationMixer(root);
    gltf.animations.forEach((a) => mixer.clipAction(a).play());
  }
  return { object: root, update: mixer ? (t, n, dt) => mixer.update(dt) : null };
}

// ---------- plot decorations ----------
function numberAtlas(entries) {
  // entries: [{ cell, text }] -> one shared texture for all milestone plaques
  const cols = 8, rows = 4, cell = 64;
  const c = document.createElement('canvas');
  c.width = cols * cell;
  c.height = rows * cell;
  const g = c.getContext('2d');
  g.fillStyle = '#f6efe2';
  g.fillRect(0, 0, c.width, c.height);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#5a3a22';
  for (const e of entries) {
    const x = (e.cell % cols) * cell, y = Math.floor(e.cell / cols) * cell;
    g.font = `800 ${e.text.length > 3 ? 22 : 28}px ui-rounded, system-ui, sans-serif`;
    g.fillText(e.text, x + cell / 2, y + cell / 2 + 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, cols, rows };
}

function plotTransform(build) {
  if (build.plotIndex != null) {
    const p = PLOTS[build.plotIndex];
    return { x: p.x, z: p.z, y: GRASS_Y - 0.02, rotY: p.rotY + build.rotation * DEG };
  }
  const [x, y, z] = build.position;
  return { x, z, y: y ?? heightAt(x, z), rotY: build.rotation * DEG };
}

/**
 * Places every build, the plot pads, coming-soon pads and the "new this Reel" highlight.
 * Returns hit targets for tap-to-select.
 */
export function buildLandmarks(scene, data, { onShadowsDirty, hideNewBadge = false, sfx = null } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const hitTargets = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitGeo = new THREE.CylinderGeometry(1.9, 1.9, 4.5, 10);
  hitGeo.translate(0, 2.2, 0);

  // --- pads + milestones (all merged into one mesh) ---
  const padKit = new Kit();
  const plaqueGeos = [];
  const atlasEntries = [];

  data.builds.forEach((b, i) => {
    const tf = plotTransform(b);
    b.world = new THREE.Vector3(tf.x, tf.y, tf.z);
    if (b.plotIndex != null) {
      padKit.group({ pos: [tf.x, tf.y, tf.z], rotY: PLOTS[b.plotIndex].rotY }, () => {
        // milestone stone
        padKit.box('#9d968b', 0.46, 0.5, 0.2, { pos: [-1.45, 0.25, 1.15], rotY: -0.3 });
        padKit.box('#8b847a', 0.5, 0.08, 0.24, { pos: [-1.45, 0.52, 1.15], rotY: -0.3 });
      });
      // plaque quad with atlas UVs
      const cell = atlasEntries.length;
      atlasEntries.push({ cell, text: `#${b.reel.number}` });
      const pg = new THREE.PlaneGeometry(0.34, 0.34);
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(tf.x, tf.y, tf.z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), PLOTS[b.plotIndex].rotY),
        new THREE.Vector3(1, 1, 1)
      );
      const local = new THREE.Matrix4().compose(
        new THREE.Vector3(-1.45 + Math.sin(-0.3) * 0.105, 0.26, 1.15 + Math.cos(-0.3) * 0.105),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.3),
        new THREE.Vector3(1, 1, 1)
      );
      pg.applyMatrix4(m.multiply(local));
      pg.userData.cell = cell;
      plaqueGeos.push(pg);
    }

    // the build itself
    const holder = new THREE.Group();
    holder.position.set(tf.x, tf.y, tf.z);
    holder.rotation.y = tf.rotY;
    holder.scale.setScalar(b.scale || 1);
    group.add(holder);
    b.holder = holder;

    const model = String(b.model || 'kit:placeholder');
    if (model.startsWith('kit:')) {
      const builder = KITS[model.slice(4)] || KITS.placeholder;
      const built = builder(b.options || {}, { build: b, sfx });
      if (built.interact) b.interact = built.interact;
      if (built.view) b.view = built.view;
      holder.add(built.object);
      if (built.update) updaters.push(built.update);
    } else {
      loadGLB(model)
        .then((built) => {
          holder.add(built.object);
          if (built.update) updaters.push(built.update);
          onShadowsDirty && onShadowsDirty();
        })
        .catch((e) => {
          console.warn('Could not load', model, e);
          const built = KITS.placeholder({ sign: b.name }, { build: b });
          holder.add(built.object);
          onShadowsDirty && onShadowsDirty();
        });
    }

    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.copy(holder.position);
    hit.userData.pick = { type: 'build', build: b };
    group.add(hit);
    hitTargets.push(hit);
  });

  // coming-soon pads: wooden stakes + rope outline
  data.comingSoon.forEach((c) => {
    const p = PLOTS[c.plotIndex];
    padKit.group({ pos: [p.x, GRASS_Y - 0.02, p.z], rotY: p.rotY }, () => {
      padKit.cyl('#b8d98f', 1.5, 1.55, 0.04, 18);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        padKit.box('#a8743f', 0.09, 0.42, 0.09, { pos: [Math.sin(a) * 1.55, 0.21, Math.cos(a) * 1.55] });
        const a2 = a + Math.PI / 8;
        padKit.box('#e9d7a8', 0.03, 0.03, 1.2, {
          pos: [Math.sin(a2) * 1.43, 0.33, Math.cos(a2) * 1.43],
          rotY: a2 + Math.PI / 2,
        });
      }
    });
  });

  if (padKit.parts.length) {
    const pads = padKit.mesh();
    pads.castShadow = false;
    group.add(pads);
  }

  if (plaqueGeos.length) {
    const atlas = numberAtlas(atlasEntries);
    plaqueGeos.forEach((pg) => {
      const cell = pg.userData.cell;
      const u0 = (cell % atlas.cols) / atlas.cols, v1 = 1 - Math.floor(cell / atlas.cols) / atlas.rows;
      const uv = pg.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, u0 + uv.getX(i) / atlas.cols, v1 - (1 - uv.getY(i)) / atlas.rows);
      }
    });
    const merged = plaqueGeos.length === 1 ? plaqueGeos[0] : mergePlanes(plaqueGeos);
    group.add(new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ map: atlas.tex })));
  }

  // coming-soon holograms
  const holoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: globalUniforms.uTime, uNight: globalUniforms.uNight },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: `uniform float uTime; uniform float uNight; varying vec2 vUv;
      void main(){
        float fade = pow(1.0 - vUv.y, 1.6);
        float scan = 0.65 + 0.35 * sin(vUv.y * 40.0 - uTime * 4.0);
        vec3 c = mix(vec3(0.45,0.85,1.0), vec3(1.0,0.55,0.75), 0.5 + 0.5*sin(uTime*0.8));
        gl_FragColor = vec4(c * fade * scan * (0.35 + uNight * 0.35), 1.0);
      }`,
  });
  const columnGeo = new THREE.CylinderGeometry(1.35, 1.45, 3.2, 24, 1, true);
  columnGeo.translate(0, 1.6, 0);
  const csSprites = [];
  data.comingSoon.forEach((c, i) => {
    const p = PLOTS[c.plotIndex];
    const col = new THREE.Mesh(columnGeo, holoMat);
    col.position.set(p.x, GRASS_Y, p.z);
    col.renderOrder = 3;
    group.add(col);
    const s = textSprite(
      [
        { text: '?', size: 120, color: '#ffffff', outline: 10, outlineColor: 'rgba(224,67,106,0.85)' },
        { text: `REEL #${c.reelNumber}`, size: 34, color: '#ffffff', outline: 8, outlineColor: 'rgba(29,27,58,0.55)' },
      ],
      { w: 256, h: 200 },
      1.9
    );
    s.position.set(p.x, GRASS_Y + 2.1, p.z);
    s.userData.base = s.position.y;
    s.userData.phase = i * 1.3;
    group.add(s);
    csSprites.push(s);

    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(p.x, GRASS_Y, p.z);
    hit.userData.pick = { type: 'soon', ...c };
    group.add(hit);
    hitTargets.push(hit);
  });

  // "new this Reel" highlight
  const newFx = [];
  (hideNewBadge ? [] : data.newestBuilds).forEach((b) => {
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTexture(),
      color: '#ffe48a',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(b.world).add(new THREE.Vector3(0, 0.08, 0));
    ring.renderOrder = 3;
    group.add(ring);

    const box = new THREE.Box3().setFromObject(b.holder);
    const top = isFinite(box.max.y) ? box.max.y : b.world.y + 3;
    const badge = textSprite(
      [{ text: 'NEW', size: 64, color: '#ffffff' }, { text: `REEL #${b.reel.number}`, size: 26, color: '#fff3c4' }],
      { w: 220, h: 130, bg: '#ff4f7e', radius: 40, stroke: '#ffffff' },
      1.05
    );
    badge.position.set(b.world.x, top + 1.0, b.world.z);
    badge.userData.base = badge.position.y;
    group.add(badge);
    newFx.push({ ring, badge, ringMat });
  });

  function update(t, night, dt) {
    for (const u of updaters) u(t, night, dt);
    for (const s of csSprites) s.position.y = s.userData.base + Math.sin(t * 1.6 + s.userData.phase) * 0.15;
    for (const f of newFx) {
      f.ring.rotation.z = t * 0.6;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      f.ringMat.opacity = 0.22 + pulse * 0.2;
      f.ring.scale.setScalar(0.95 + pulse * 0.08);
      f.badge.position.y = f.badge.userData.base + Math.sin(t * 2.2) * 0.12;
    }
  }

  return { group, update, hitTargets };
}

function mergePlanes(geos) {
  // tiny merge (position/normal/uv) without pulling extra utils
  const pos = [], nor = [], uv = [], idx = [];
  let base = 0;
  geos.forEach((g) => {
    pos.push(...g.attributes.position.array);
    nor.push(...g.attributes.normal.array);
    uv.push(...g.attributes.uv.array);
    g.index.array.forEach((i) => idx.push(i + base));
    base += g.attributes.position.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}

let _ring;
function ringTexture() {
  if (_ring) return _ring;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.translate(128, 128);
  const grd = g.createRadialGradient(0, 0, 70, 0, 0, 124);
  grd.addColorStop(0, 'rgba(255,255,255,0)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.9)');
  grd.addColorStop(0.7, 'rgba(255,255,255,0.25)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.beginPath();
  g.arc(0, 0, 124, 0, Math.PI * 2);
  g.fill();
  // dashes
  g.fillStyle = 'rgba(255,255,255,1)';
  for (let i = 0; i < 16; i++) {
    g.rotate((Math.PI * 2) / 16);
    g.fillRect(-4, -118, 8, 14);
  }
  _ring = new THREE.CanvasTexture(c);
  _ring.colorSpace = THREE.SRGBColorSpace;
  return _ring;
}
