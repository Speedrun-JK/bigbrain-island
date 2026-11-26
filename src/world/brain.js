import * as THREE from 'three';
import { fbm } from '../lib/noise.js';

/** A bumpy little brain: icosphere displaced into two hemispheres with gyri. */
export function brainGeometry(r = 1, detail = 3) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const folds = Math.abs(Math.sin(fbm(v.x * 2.2 + 5, v.z * 2.2 + v.y * 1.7, 3) * 22));
    let k = 1 + folds * 0.07;
    k *= 1 - 0.16 * Math.exp(-(v.x * v.x) / 0.004) * (v.y > -0.2 ? 1 : 0); // central fissure
    v.multiplyScalar(r * k);
    v.set(v.x * 0.92, v.y * 0.78, v.z * 1.12);
    if (v.y < -0.3 * r) v.y = -0.3 * r + (v.y + 0.3 * r) * 0.4; // flatter underside
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
