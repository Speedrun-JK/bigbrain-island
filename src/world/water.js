import * as THREE from 'three';
import { globalUniforms } from '../lib/materials.js';
import { riverX, WATER_Y, RIVER_HALF, RIVER_Z_FRONT, RIVER_Z_BACK } from './shape.js';

const riverVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main(){
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position,1.0);
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const riverFrag = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform float uFall;
  varying vec2 vUv;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){
    vec3 deep = mix(vec3(0.16,0.62,0.86), vec3(0.06,0.16,0.38), uNight);
    vec3 shallow = mix(vec3(0.45,0.88,0.95), vec3(0.16,0.32,0.55), uNight);
    float speed = mix(0.35, 2.2, uFall);
    vec2 p = vec2(vUv.x * 3.0, vUv.y * mix(14.0, 4.0, uFall) - uTime * speed);
    float streak = n(p * vec2(2.0, 1.0)) * n(p * 2.3 + 4.0);
    float edge = smoothstep(0.32, 0.0, min(vUv.x, 1.0 - vUv.x));
    vec3 col = mix(deep, shallow, edge * 0.7 + streak * 0.4);
    float foam = smoothstep(0.55, 0.8, streak + edge * 0.6);
    col = mix(col, vec3(1.0), foam * mix(0.55, 0.85, uFall) * (1.0 - uNight * 0.5));
    float a = 0.92;
    if (uFall > 0.5) a *= smoothstep(1.0, 0.55, vUv.y) * (0.75 + streak * 0.25);
    gl_FragColor = vec4(col, a);
    #include <fog_fragment>
  }
`;

function riverMaterial(fall) {
  return new THREE.ShaderMaterial({
    vertexShader: riverVert,
    fragmentShader: riverFrag,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      { uFall: { value: fall ? 1 : 0 } },
    ]),
    transparent: true,
    depthWrite: !fall,
    side: fall ? THREE.DoubleSide : THREE.FrontSide,
    fog: true,
  });
}

function bindGlobals(mat) {
  mat.uniforms.uTime = globalUniforms.uTime;
  mat.uniforms.uNight = globalUniforms.uNight;
  return mat;
}

export function buildWater() {
  const group = new THREE.Group();

  // River strip following the fissure
  const SEGS = 160;
  const pos = [], uv = [], idx = [];
  const z0 = RIVER_Z_BACK - 0.3, z1 = RIVER_Z_FRONT + 0.3;
  for (let i = 0; i <= SEGS; i++) {
    const z = z0 + ((z1 - z0) * i) / SEGS;
    const cx = riverX(z);
    const w = RIVER_HALF + 0.35;
    pos.push(cx - w, WATER_Y, z, cx + w, WATER_Y, z);
    const v = (z - z0) / 3;
    uv.push(0, v, 1, v);
    if (i < SEGS) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const river = new THREE.Mesh(g, bindGlobals(riverMaterial(false)));
  river.renderOrder = 1;
  river.userData.pick = { type: 'water' };
  group.add(river);
  group.userData.river = river;

  // Waterfalls off both ends of the fissure
  const fallMat = bindGlobals(riverMaterial(true));
  for (const dir of [1, -1]) {
    const zEdge = dir > 0 ? z1 : z0;
    const cx = riverX(zEdge);
    const fpos = [], fuv = [], fidx = [];
    const STEPS = 18, W = RIVER_HALF + 0.3;
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const y = WATER_Y - t * t * 13 - t * 1.5;
      const out = Math.sqrt(t) * 2.4 + t * 1.2;
      const z = zEdge + dir * out;
      const w = W * (1 + t * 0.5);
      fpos.push(cx - w, y, z, cx + w, y, z);
      fuv.push(0, t, 1, t);
      if (i < STEPS) {
        const a = i * 2;
        fidx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fpos, 3));
    fg.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2));
    fg.setIndex(fidx);
    const fall = new THREE.Mesh(fg, fallMat);
    fall.renderOrder = 2;
    group.add(fall);
  }
  return group;
}
