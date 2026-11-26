import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { toonInstMat } from '../lib/materials.js';
import { rng } from '../lib/noise.js';

/** Little floating rock islets bobbing around the main island. */
export function buildFloaters() {
  const k = new Kit();
  k.cyl('#7ccf52', 1.0, 1.05, 0.25, 7);
  k.cone('#9a6b48', 1.05, 1.9, 7, { pos: [0, 0.02, 0], rot: [Math.PI, 0, 0], base: false });
  k.cone('#7f8076', 0.5, 0.9, 6, { pos: [0.1, -1.0, 0.05], rot: [Math.PI, 0, 0], base: false });
  k.cone('#3a9a5e', 0.32, 0.8, 6, { pos: [0.3, 0.25, 0.1] });
  k.cone('#47b06d', 0.24, 0.6, 6, { pos: [-0.35, 0.25, -0.2] });
  const geo = k.geometry();
  const r = rng(99);
  const N = 7;
  const im = new THREE.InstancedMesh(geo, toonInstMat, N);
  im.frustumCulled = false;
  const data = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + r() * 0.5;
    data.push({ a, rad: 25 + r() * 9, y: -3 + r() * 7, s: 0.5 + r() * 0.9, ph: r() * 6, rot: r() * 6 });
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  function update(t) {
    for (let i = 0; i < N; i++) {
      const d = data[i];
      const a = d.a + t * 0.012;
      p.set(Math.cos(a) * d.rad, d.y + Math.sin(t * 0.6 + d.ph) * 0.45, Math.sin(a) * d.rad);
      q.setFromAxisAngle(up, d.rot + t * 0.05);
      s.setScalar(d.s);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { mesh: im, update };
}
