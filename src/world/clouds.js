import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { toonInstMat } from '../lib/materials.js';
import { rng } from '../lib/noise.js';

function cloudGeo(seed) {
  const r = rng(seed);
  const kit = new Kit();
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    const s = 1.1 + (1 - Math.abs(t) * 1.6) * 1.2 + r() * 0.4;
    kit.sphere('#ffffff', s, 1, { pos: [t * 6.5, (r() - 0.3) * 0.8, (r() - 0.5) * 1.6] });
  }
  kit.sphere('#eef4ff', 1.6, 1, { pos: [0, -0.7, 0], scale: [3.2, 0.5, 1.1] });
  return kit.geometry();
}

/**
 * Drifting sky clouds + a cloud sea far below the island.
 */
export function buildClouds(count = 14) {
  const group = new THREE.Group();
  const r = rng(42);
  const geo = cloudGeo(3);

  const sky = new THREE.InstancedMesh(geo, toonInstMat, count);
  const skyData = [];
  for (let i = 0; i < count; i++) {
    skyData.push({
      a: r() * Math.PI * 2,
      rad: 58 + r() * 50,
      y: 10 + r() * 22,
      s: 0.9 + r() * 1.1,
      speed: 0.006 + r() * 0.01,
      bob: r() * 10,
    });
  }
  sky.frustumCulled = false;
  group.add(sky);

  // cloud sea: large flattened puffs well below
  const SEA = 26;
  const sea = new THREE.InstancedMesh(geo, toonInstMat, SEA);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < SEA; i++) {
    const a = (i / SEA) * Math.PI * 2 + r() * 0.3;
    const rad = 22 + r() * 75;
    p.set(Math.cos(a) * rad, -50 - r() * 14, Math.sin(a) * rad);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI);
    const k = 1.8 + r() * 1.8;
    s.set(k, k * 0.55, k);
    m.compose(p, q, s);
    sea.setMatrixAt(i, m);
  }
  sea.instanceMatrix.needsUpdate = true;
  group.add(sea);

  const up = new THREE.Vector3(0, 1, 0);
  function update(t) {
    for (let i = 0; i < count; i++) {
      const d = skyData[i];
      const a = d.a + t * d.speed;
      p.set(Math.cos(a) * d.rad, d.y + Math.sin(t * 0.2 + d.bob) * 0.5, Math.sin(a) * d.rad);
      q.setFromAxisAngle(up, -a);
      s.setScalar(d.s);
      m.compose(p, q, s);
      sky.setMatrixAt(i, m);
    }
    sky.instanceMatrix.needsUpdate = true;
  }
  function setCount(n) {
    sky.count = Math.min(count, n);
  }
  update(0);
  return { group, update, setCount };
}
