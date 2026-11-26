import * as THREE from 'three';

/**
 * Shared uniforms driven by the main loop.
 * uNight: 0 = day, 1 = night. uTime: seconds.
 */
export const globalUniforms = {
  uNight: { value: 0 },
  uTime: { value: 0 },
};

/**
 * The house style: flat-shaded Lambert with vertex colours.
 * Optional per-vertex `glow` attribute (0..1) makes windows / lamps emit at night,
 * so a whole landmark can be ONE merged mesh = one draw call.
 * `sway` adds wind motion for instanced foliage (amount scales with height).
 */
function makeToon({ sway = 0, instanced = false, build = null } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = globalUniforms.uNight;
    shader.uniforms.uTime = globalUniforms.uTime;
    if (build) {
      shader.uniforms.uBuild = build.uBuild;
      shader.uniforms.uParts = build.uParts;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           attribute float part;
           attribute vec3 pcenter;
           uniform float uBuild;
           uniform float uParts;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           {
             float delay = part / max(uParts, 1.0) * 0.78;
             float tt = clamp((uBuild - delay) / 0.22, 0.0, 1.0);
             float e = 1.0 - pow(1.0 - tt, 3.0);
             float s = tt <= 0.0 ? 0.0 : e + sin(tt * 3.14159) * 0.18;
             transformed = pcenter + (transformed - pcenter) * s;
             transformed.y += (1.0 - e) * 1.6;
           }`
        );
    }
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         attribute float glow;
         varying float vGlow;
         uniform float uTime;`
      )
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
         vGlow = glow;`
      );
    if (sway > 0) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float ph = ${instanced ? 'instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23' : '0.0'};
         float k = max(position.y, 0.0) * ${sway.toFixed(3)};
         transformed.x += sin(uTime * 1.3 + ph) * k;
         transformed.z += cos(uTime * 1.1 + ph * 1.7) * k * 0.6;`
      );
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying float vGlow;
         uniform float uNight;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         totalEmissiveRadiance += vColor.rgb * vGlow * (0.18 + uNight * 1.25);`
      );
  };
  m.customProgramCacheKey = () => `toon-${sway}-${instanced}-${build ? 'b' : ''}`;
  return m;
}

export const toonMat = makeToon();
export const toonSwayMat = makeToon({ sway: 0.035, instanced: true });
export const toonInstMat = makeToon({ instanced: true });

/** A per-build copy of the house material that can play the assembly animation (uBuild 0 -> 1). */
export function makeBuildMaterial() {
  const build = { uBuild: { value: 0 }, uParts: { value: 1 } };
  const m = makeToon({ build });
  m.userData.build = build;
  return m;
}

/** Soft round blob texture used for glows / fake shadows. */
let _blob;
export function blobTexture() {
  if (_blob) return _blob;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  _blob = new THREE.CanvasTexture(c);
  _blob.colorSpace = THREE.SRGBColorSpace;
  return _blob;
}
