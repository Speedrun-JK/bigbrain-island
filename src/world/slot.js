import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { globalUniforms } from '../lib/materials.js';
import { textSprite } from '../lib/text.js';
import { PLOTS } from './layout.js';
import { heightAt } from './terrain.js';

/**
 * A glowing "this spot is free" marker on a plot: ring, light column, stakes + rope, floating "?".
 * set(p): 0 = hidden, 1 = fully shown (pops in with a little overshoot).
 */
export function makeSlotMarker(scene, plotIndex, reelNumber) {
  const plot = PLOTS[plotIndex];
  const y = heightAt(plot.x, plot.z);
  const group = new THREE.Group();
  group.position.set(plot.x, y, plot.z);
  group.rotation.y = plot.rotY;
  scene.add(group);

  // stakes + rope
  const k = new Kit();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    k.box('#a8743f', 0.09, 0.5, 0.09, { pos: [Math.sin(a) * 1.6, 0.25, Math.cos(a) * 1.6] });
    k.box('#ffd23f', 0.1, 0.06, 0.1, { pos: [Math.sin(a) * 1.6, 0.52, Math.cos(a) * 1.6], glow: 0.6 });
    const a2 = a + Math.PI / 8;
    k.box('#f3e3b8', 0.03, 0.03, 1.24, { pos: [Math.sin(a2) * 1.48, 0.4, Math.cos(a2) * 1.48], rotY: a2 + Math.PI / 2 });
  }
  const stakes = k.mesh();
  group.add(stakes);

  // glowing ground ring
  const ringMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: globalUniforms.uTime, uA: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: `uniform float uTime; uniform float uA; varying vec2 vUv;
      void main(){
        float r = length(vUv - 0.5) * 2.0;
        float ring = smoothstep(0.78, 0.9, r) * smoothstep(1.0, 0.9, r);
        float fill = smoothstep(0.9, 0.0, r) * 0.18;
        float wave = smoothstep(0.06, 0.0, abs(r - fract(uTime * 0.45))) * 0.5;
        vec3 c = vec3(1.0, 0.62, 0.78);
        gl_FragColor = vec4(c * (ring + fill + wave) * uA, 1.0);
      }`,
  });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  ring.renderOrder = 3;
  group.add(ring);

  // light column
  const colMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: globalUniforms.uTime, uA: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: `uniform float uTime; uniform float uA; varying vec2 vUv;
      void main(){
        float fade = pow(1.0 - vUv.y, 1.5);
        float scan = 0.6 + 0.4 * sin(vUv.y * 36.0 - uTime * 4.0);
        vec3 c = mix(vec3(1.0, 0.55, 0.75), vec3(0.55, 0.85, 1.0), vUv.y);
        gl_FragColor = vec4(c * fade * scan * 0.55 * uA, 1.0);
      }`,
  });
  const colGeo = new THREE.CylinderGeometry(1.45, 1.55, 7, 28, 1, true);
  colGeo.translate(0, 3.5, 0);
  const column = new THREE.Mesh(colGeo, colMat);
  column.renderOrder = 3;
  group.add(column);

  const label = textSprite(
    [
      { text: '?', size: 128, color: '#ffffff', outline: 12, outlineColor: 'rgba(224,67,106,0.9)' },
      { text: `REEL #${reelNumber}`, size: 38, color: '#ffffff', outline: 9, outlineColor: 'rgba(29,27,58,0.6)' },
    ],
    { w: 256, h: 210 },
    2.0
  );
  label.position.y = 2.6;
  group.add(label);

  let p = 0;
  const back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  function set(v) {
    p = Math.min(1, Math.max(0, v));
    group.visible = p > 0.001;
    const s = p <= 0 ? 0.0001 : back(p);
    stakes.scale.set(1, s, 1);
    ring.scale.setScalar(Math.max(0.0001, s));
    ringMat.uniforms.uA.value = p;
    colMat.uniforms.uA.value = p;
    label.material.opacity = p;
  }
  set(0);

  return {
    group,
    set,
    world: new THREE.Vector3(plot.x, y, plot.z),
    update(t) {
      label.position.y = 2.6 + Math.sin(t * 1.7) * 0.15;
    },
  };
}
