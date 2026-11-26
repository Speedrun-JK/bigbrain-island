import * as THREE from 'three';
import { globalUniforms } from '../lib/materials.js';
import { rng } from '../lib/noise.js';

// Palettes (display colours). Dusk is blended in mid-transition.
const DAY = { top: '#4fa8ff', horizon: '#c9ecff', bottom: '#e9f7ff', fog: '#cdeeff' };
const DUSK = { top: '#5865c9', horizon: '#ffb48a', bottom: '#f6c9b2', fog: '#f2b9a0' };
const NIGHT = { top: '#070b2a', horizon: '#26306e', bottom: '#151a45', fog: '#1c2457' };

const col = (s) => new THREE.Color(s);
const pal = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, col(v)]));
const P = { day: pal(DAY), dusk: pal(DUSK), night: pal(NIGHT) };

export function buildSky(scene) {
  const uniforms = {
    uTop: { value: P.day.top.clone() },
    uHorizon: { value: P.day.horizon.clone() },
    uBottom: { value: P.day.bottom.clone() },
    uSun: { value: new THREE.Vector3(0.55, 0.42, 0.35).normalize() },
    uNight: globalUniforms.uNight,
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(480, 32, 16),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main(){
          vDir = normalize(position);
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          gl_Position = p.xyww;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop, uHorizon, uBottom, uSun;
        uniform float uNight;
        varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 c = h > 0.0 ? mix(uHorizon, uTop, smoothstep(0.0, 0.55, h))
                           : mix(uHorizon, uBottom, smoothstep(0.0, -0.35, h));
          float s = max(dot(d, uSun), 0.0);
          vec3 sunCol = mix(vec3(1.0,0.95,0.8), vec3(0.85,0.9,1.0), uNight);
          float disc = smoothstep(0.9985, 0.9993, s);
          c += sunCol * (pow(s, 24.0) * mix(0.35, 0.12, uNight) + disc * 0.9);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // Stars
  const r = rng(7);
  const n = 700;
  const sp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = r() * Math.PI * 2, y = 0.05 + r() * 0.95;
    const q = Math.sqrt(1 - y * y);
    sp[i * 3] = Math.cos(th) * q * 400;
    sp[i * 3 + 1] = y * 400;
    sp[i * 3 + 2] = Math.sin(th) * q * 400;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(sg, starMat);
  stars.frustumCulled = false;
  stars.visible = false;
  scene.add(stars);

  // Lights
  const hemi = new THREE.HemisphereLight('#d6ecff', '#7c9a5c', 1.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d4', 2.4);
  sun.position.set(30, 42, 22);
  sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 110;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;

  scene.fog = new THREE.Fog(P.day.fog.clone(), 130, 380);
  scene.background = null;

  const tmp = new THREE.Color();
  const blend3 = (key, t) => {
    // day -> dusk -> night
    if (t < 0.5) return tmp.copy(P.day[key]).lerp(P.dusk[key], t * 2);
    return tmp.copy(P.dusk[key]).lerp(P.night[key], (t - 0.5) * 2);
  };
  const hemiDay = { sky: col('#d6ecff'), ground: col('#7c9a5c') };
  const hemiNight = { sky: col('#5b6bb8'), ground: col('#1d2a3f') };
  const sunDay = col('#fff0d4'), sunNight = col('#a9bcff');

  /** t: 0 day .. 1 night */
  function setNight(t) {
    uniforms.uTop.value.copy(blend3('top', t));
    uniforms.uHorizon.value.copy(blend3('horizon', t));
    uniforms.uBottom.value.copy(blend3('bottom', t));
    scene.fog.color.copy(blend3('fog', t));
    hemi.color.copy(hemiDay.sky).lerp(hemiNight.sky, t);
    hemi.groundColor.copy(hemiDay.ground).lerp(hemiNight.ground, t);
    hemi.intensity = THREE.MathUtils.lerp(1.7, 0.75, t);
    sun.color.copy(sunDay).lerp(sunNight, t);
    sun.intensity = THREE.MathUtils.lerp(2.4, 0.55, t);
    starMat.opacity = THREE.MathUtils.smoothstep(t, 0.45, 1);
    stars.visible = starMat.opacity > 0.01;
  }

  return { sky, sun, hemi, stars, setNight };
}
