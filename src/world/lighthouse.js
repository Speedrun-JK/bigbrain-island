import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { globalUniforms, blobTexture } from '../lib/materials.js';
import { brainGeometry } from './brain.js';
import { Burst } from './assemble.js';
import { GRASS_Y } from './shape.js';
import { PATH } from './layout.js';

export function buildLighthouse() {
  const group = new THREE.Group();
  const base = GRASS_Y + 0.3;
  // door faces the start of the path
  const door = PATH[0];
  const face = Math.atan2(door.x, door.z);

  const k = new Kit();
  k.group({ pos: [0, base, 0], rotY: face }, () => {
    // octagonal stone plinth + steps
    k.cyl('#cdbfae', 2.3, 2.5, 0.45, 8);
    k.cyl('#bfb09e', 2.0, 2.1, 0.12, 8, { pos: [0, 0.45, 0] });
    k.box('#cdbfae', 1.2, 0.2, 0.6, { pos: [0, 0.1, 2.55] });
    // tower: stacked stripes
    const stripes = ['#ffffff', '#ff6b8b', '#ffffff', '#ff6b8b', '#ffffff'];
    let y = 0.57, r0 = 1.25;
    stripes.forEach((c, i) => {
      const h = 1.0;
      const r1 = r0 - 0.09;
      k.cyl(c, r1, r0, h, 14, { pos: [0, y, 0] });
      y += h;
      r0 = r1;
    });
    const topY = y;
    // door + windows (glow at night)
    k.box('#6b3f2a', 0.6, 1.0, 0.12, { pos: [0, 1.07, 1.2] });
    k.box('#ffd27a', 0.42, 0.14, 0.13, { pos: [0, 1.62, 1.21], glow: 0.8 });
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6, yy = 2.4 + i * 1.05, rr = 1.12 - i * 0.09;
      k.box('#ffd27a', 0.28, 0.42, 0.1, { pos: [Math.sin(a) * rr, yy, Math.cos(a) * rr], rotY: a, glow: 1 });
    }
    // balcony
    k.cyl('#3d4257', 1.35, 1.2, 0.18, 16, { pos: [0, topY, 0] });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      k.box('#3d4257', 0.05, 0.42, 0.05, { pos: [Math.sin(a) * 1.28, topY + 0.38, Math.cos(a) * 1.28] });
    }
    k.torus('#3d4257', 1.28, 0.035, 4, 24, { pos: [0, topY + 0.6, 0], rot: [Math.PI / 2, 0, 0] });
    // lantern room frame
    k.cyl('#3d4257', 0.95, 0.95, 0.12, 12, { pos: [0, topY + 0.18, 0] });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      k.box('#3d4257', 0.07, 1.55, 0.07, { pos: [Math.sin(a) * 0.9, topY + 1.05, Math.cos(a) * 0.9] });
    }
    // roof + finial (little brain-pink ball)
    k.cyl('#3d4257', 1.08, 1.08, 0.12, 12, { pos: [0, topY + 1.82, 0] });
    k.cone('#ff6b8b', 1.05, 1.0, 12, { pos: [0, topY + 1.94, 0] });
    k.ball('#ffd27a', 0.16, 8, 6, { pos: [0, topY + 3.05, 0], glow: 1 });
    // lamps on the plinth
    for (const a of [0.7, -0.7, Math.PI - 0.6, Math.PI + 0.6]) {
      k.group({ pos: [Math.sin(a) * 2.0, 0.57, Math.cos(a) * 2.0] }, () => {
        k.cyl('#3b3f4a', 0.05, 0.07, 1.1, 6);
        k.ball('#ffd27a', 0.16, 8, 6, { pos: [0, 1.22, 0], glow: 1 });
      });
    }
    // plaque
    k.box('#6b4a32', 0.9, 0.5, 0.08, { pos: [0.95, 0.9, 1.75], rotY: 0.35 });
    k.box('#6b4a32', 0.08, 0.7, 0.08, { pos: [0.95, 0.35, 1.72] });
  });
  const body = k.mesh();
  group.add(body);

  const topY = base + 0.57 + 5.0;

  // The glowing brain inside the lantern room
  const brainMat = new THREE.MeshLambertMaterial({ color: '#ff8fb0', emissive: '#ff4f86', emissiveIntensity: 0.35, flatShading: true });
  const brain = new THREE.Mesh(brainGeometry(0.62, 3), brainMat);
  brain.position.set(0, topY + 1.0, 0);
  group.add(brain);

  // faint glass
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 1.5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
  );
  glass.position.set(0, topY + 1.03, 0);
  group.add(glass);

  // Halo sprite + night beam
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: blobTexture(), color: '#ff7aa5', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
  );
  halo.scale.setScalar(4);
  halo.position.copy(brain.position);
  group.add(halo);

  const beamGeo = new THREE.ConeGeometry(2.4, 26, 16, 1, true);
  beamGeo.translate(0, -13, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uNight: globalUniforms.uNight },
    vertexShader: `varying float vT; void main(){ vT = clamp(position.x / 26.0, 0.0, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: `uniform float uNight; varying float vT; void main(){ gl_FragColor = vec4(vec3(1.0,0.78,0.86) * (1.0 - vT) * 0.32 * uNight, 1.0);} `,
  });
  const beam = new THREE.Group();
  const b1 = new THREE.Mesh(beamGeo, beamMat);
  const b2 = new THREE.Mesh(beamGeo, beamMat);
  b2.rotation.y = Math.PI;
  beam.add(b1, b2);
  beam.position.copy(brain.position);
  beam.visible = false;
  group.add(beam);

  // tap: the brain zaps (flash, spin, sparkles)
  const sparks = new Burst(group, { count: 50, color: '#ff8fb8', size: 0.4 });
  let zap = 9;
  function poke() {
    zap = 0;
    sparks.fire(brain.position.clone(), { spread: 0.8, up: 3.5 });
  }

  function update(t, night, dt = 0.016) {
    zap += dt;
    sparks.update(dt);
    const z = Math.max(0, 1 - zap / 1.4);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    brainMat.emissiveIntensity = 0.25 + pulse * 0.25 + night * 0.9 + z * 2.5;
    brain.rotation.y = t * 0.4 + (1 - z) * 0 + Math.pow(1 - z, 0.4) * Math.PI * 2 * (zap < 1.4 ? 1 : 0);
    brain.scale.setScalar(1 + Math.sin(Math.min(zap, 0.6) / 0.6 * Math.PI) * 0.35);
    brain.position.y = topY + 1.0 + Math.sin(t * 1.3) * 0.06;
    halo.material.opacity = 0.25 + pulse * 0.2 + night * 0.45;
    halo.scale.setScalar(3.6 + pulse * 0.6 + night * 2 + z * 5);
    halo.material.opacity = Math.min(1, halo.material.opacity + z * 0.6);
    beam.visible = night > 0.05;
    beam.rotation.y = t * 0.5;
  }

  return { group, update, poke, focus: new THREE.Vector3(0, topY - 1, 0) };
}
