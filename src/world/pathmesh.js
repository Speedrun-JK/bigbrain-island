import * as THREE from 'three';
import { toonMat } from '../lib/materials.js';
import { Kit } from '../lib/kit.js';
import { smoothstep, vnoise } from '../lib/noise.js';
import { riverDist, GRASS_Y, RIVER_HALF } from './shape.js';
import { PATH } from './layout.js';

/** Height of the path surface (arches into a bridge over the river). */
export function pathY(x, z) {
  const arch = 1 - smoothstep(RIVER_HALF - 0.2, RIVER_HALF + 1.9, riverDist(x, z));
  return { y: GRASS_Y + 0.05 + arch * 0.55, arch };
}

/**
 * Cobbled ribbon along the timeline path, with wooden bridges where it crosses the river.
 */
export function buildPathMesh() {
  const W = 0.62; // half width
  const ACROSS = 4; // verts across the ribbon
  const pos = [], col = [], idx = [];
  const cobble = new THREE.Color('#e2cfa6');
  const cobbleDark = new THREE.Color('#c2a77c');
  const wood = new THREE.Color('#b07a45');
  const woodDark = new THREE.Color('#8a5a30');
  const tmp = new THREE.Color();
  const bridgeSpots = [];

  for (let i = 0; i < PATH.length; i++) {
    const a = PATH[Math.max(0, i - 1)], b = PATH[Math.min(PATH.length - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z;
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl;
    tz /= tl;
    const nx = -tz, nz = tx;
    const p = PATH[i];
    const { y, arch } = pathY(p.x, p.z);
    // taper at the very start
    const w = W * Math.min(1, 0.55 + i * 0.05);
    for (let k = 0; k < ACROSS; k++) {
      const u = k / (ACROSS - 1) - 0.5;
      const x = p.x + nx * u * 2 * w, z = p.z + nz * u * 2 * w;
      const edge = Math.abs(u) > 0.45 ? 1 : 0;
      pos.push(x, y + (edge ? -0.02 : 0.01), z);
      const n = vnoise(x * 3.1, z * 3.1);
      if (arch > 0.25) tmp.copy(i % 2 ? wood : woodDark).lerp(wood, n * 0.4);
      else tmp.copy(cobble).lerp(cobbleDark, n * 0.7 + edge * 0.3);
      col.push(tmp.r, tmp.g, tmp.b);
    }
    if (i < PATH.length - 1) {
      const r0 = i * ACROSS, r1 = (i + 1) * ACROSS;
      for (let k = 0; k < ACROSS - 1; k++) idx.push(r0 + k, r0 + k + 1, r1 + k, r0 + k + 1, r1 + k + 1, r1 + k);
    }
    if (arch > 0.25) bridgeSpots.push({ x: p.x, z: p.z, y, nx, nz, i });
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const ribbon = new THREE.Mesh(g, toonMat);
  ribbon.receiveShadow = true;

  // Bridge railings: group consecutive bridge samples into runs, then posts + continuous handrails
  const kit = new Kit();
  const runs = [];
  bridgeSpots.forEach((b) => {
    const run = runs[runs.length - 1];
    if (run && b.i - run[run.length - 1].i <= 1) run.push(b);
    else runs.push([b]);
  });
  const POST_H = 0.5;
  for (const run of runs) {
    if (run.length < 3) continue;
    const step = Math.max(2, Math.round(run.length / Math.max(2, Math.round(run.length / 3))));
    const idxs = [];
    for (let j = 0; j < run.length - 1; j += step) idxs.push(j);
    idxs.push(run.length - 1);
    for (const side of [-1, 1]) {
      const posts = idxs.map((j) => {
        const b = run[j];
        const off = W + 0.04;
        return [b.x + b.nx * side * off, b.y, b.z + b.nz * side * off];
      });
      posts.forEach((pp, k) => {
        const end = k === 0 || k === posts.length - 1;
        kit.box('#7a4a26', 0.1, POST_H + (end ? 0.12 : 0), 0.1, { pos: [pp[0], pp[1] + (POST_H + (end ? 0.12 : 0)) / 2 - 0.04, pp[2]] });
        if (end) kit.box('#5e3a1e', 0.14, 0.05, 0.14, { pos: [pp[0], pp[1] + POST_H + 0.1, pp[2]] });
      });
      for (let k = 0; k < posts.length - 1; k++) {
        const a = posts[k], b = posts[k + 1];
        kit.limb('#b07a45', [a[0], a[1] + POST_H - 0.06, a[2]], [b[0], b[1] + POST_H - 0.06, b[2]], 0.035);
        kit.limb('#9a6636', [a[0], a[1] + 0.22, a[2]], [b[0], b[1] + 0.22, b[2]], 0.022);
      }
    }
  }
  const rails = kit.mesh();

  const group = new THREE.Group();
  group.add(ribbon);
  if (rails.geometry) group.add(rails);
  return group;
}
