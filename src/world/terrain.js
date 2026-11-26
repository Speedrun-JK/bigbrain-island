import * as THREE from 'three';
import { fbm, smoothstep, lerp } from '../lib/noise.js';
import { toonMat } from '../lib/materials.js';
import { boundaryR, normRadius, riverDist, GRASS_Y, BED_Y, ISLET_R, RIVER_HALF } from './shape.js';
import { PLOTS, PLOT_RADIUS, OCCUPIED, pathDist } from './layout.js';

const info = { h: 0, edge: 0, carve: 0, flat: 0, islet: 0, hill: 0 };

/** Terrain height + masks used for colouring. */
export function terrainInfo(x, z) {
  const s = normRadius(x, z);
  const hillN = fbm(x * 0.085 + 3.1, z * 0.085 - 7.3);
  let hill = (hillN - 0.42) * 2.0 * smoothstep(0.2, 0.5, s);
  // gentle brain-fold ridges in the outer band
  hill += 0.25 * Math.abs(Math.sin(fbm(x * 0.05, z * 0.05) * 18)) * smoothstep(0.55, 0.8, s);
  let h = GRASS_Y + Math.max(hill, -0.25);

  // flatten around path and plots
  let flat = 1 - smoothstep(0.9, 2.4, pathDist(x, z).d);
  for (const idx of OCCUPIED) {
    const p = PLOTS[idx];
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < PLOT_RADIUS + 1.6) flat = Math.max(flat, 1 - smoothstep(PLOT_RADIUS + 0.1, PLOT_RADIUS + 1.6, d));
  }
  h = lerp(h, GRASS_Y - 0.02, flat);

  // lighthouse islet (raised plinth)
  const rc = Math.hypot(x, z);
  const islet = 1 - smoothstep(ISLET_R - 0.4, ISLET_R + 0.3, rc);
  h = lerp(h, GRASS_Y + 0.3, islet);

  // beach towards the coast
  const edge = smoothstep(0.88, 1.0, s);
  h = lerp(h, GRASS_Y - 0.5, edge);

  // river carve (not through the islet)
  let carve = 1 - smoothstep(RIVER_HALF - 0.15, RIVER_HALF + 0.85, riverDist(x, z));
  carve *= smoothstep(ISLET_R - 0.2, ISLET_R + 0.8, rc);
  h = lerp(h, BED_Y, carve);

  info.h = h;
  info.edge = edge;
  info.carve = carve;
  info.flat = flat;
  info.islet = islet;
  info.hill = hill;
  return info;
}

export const heightAt = (x, z) => terrainInfo(x, z).h;

const C = {
  grassA: new THREE.Color('#8fd45a'),
  grassB: new THREE.Color('#62b443'),
  grassHill: new THREE.Color('#4f9e3d'),
  meadow: new THREE.Color('#a4dc6a'),
  sand: new THREE.Color('#f3d79e'),
  bed: new THREE.Color('#7fc4c7'),
  stone: new THREE.Color('#d8cfc0'),
  dirt: new THREE.Color('#8d5a3a'),
  strataA: new THREE.Color('#a8714a'),
  strataB: new THREE.Color('#7f5136'),
  rock: new THREE.Color('#8e8478'),
  rockDark: new THREE.Color('#5f564d'),
};

export function buildTerrain() {
  const RINGS = 60, SEG = 220;
  const pos = [], col = [], idx = [];
  const tmp = new THREE.Color();

  // --- top surface: polar grid ---
  pos.push(0, GRASS_Y + 0.3, 0);
  col.push(C.stone.r, C.stone.g, C.stone.b);
  for (let k = 1; k <= RINGS; k++) {
    // denser rings near the coast
    const f = 1 - Math.pow(1 - k / RINGS, 1.25);
    for (let j = 0; j < SEG; j++) {
      const th = (j / SEG) * Math.PI * 2;
      const r = boundaryR(th) * f;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const t = terrainInfo(x, z);
      pos.push(x, t.h, z);
      const n = fbm(x * 0.3, z * 0.3, 2);
      tmp.copy(C.grassA).lerp(C.grassB, n);
      tmp.lerp(C.grassHill, smoothstep(0.1, 0.7, t.hill) * (1 - t.flat));
      tmp.lerp(C.meadow, t.flat * 0.15);
      tmp.lerp(C.stone, t.islet);
      tmp.lerp(C.sand, smoothstep(0.15, 0.6, t.edge));
      tmp.lerp(C.sand, smoothstep(0.25, 0.55, t.carve));
      tmp.lerp(C.bed, smoothstep(0.6, 0.95, t.carve));
      col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  const ringStart = (k) => 1 + (k - 1) * SEG;
  for (let j = 0; j < SEG; j++) idx.push(0, ringStart(1) + ((j + 1) % SEG), ringStart(1) + j);
  for (let k = 1; k < RINGS; k++) {
    const a0 = ringStart(k), b0 = ringStart(k + 1);
    for (let j = 0; j < SEG; j++) {
      const j1 = (j + 1) % SEG;
      idx.push(a0 + j, a0 + j1, b0 + j);
      idx.push(a0 + j1, b0 + j1, b0 + j);
    }
  }

  // --- underside: rocky inverted cone with strata ---
  const layers = [
    { dy: -0.55, k: 0.995, c: C.dirt },
    { dy: -1.5, k: 0.965, c: C.strataA },
    { dy: -2.7, k: 0.9, c: C.strataB },
    { dy: -4.4, k: 0.8, c: C.strataA },
    { dy: -6.6, k: 0.66, c: C.rock },
    { dy: -9.2, k: 0.48, c: C.rock },
    { dy: -12.0, k: 0.28, c: C.rockDark },
    { dy: -14.6, k: 0.1, c: C.rockDark },
  ];
  let prev = ringStart(RINGS);
  const edgeY = GRASS_Y - 0.5;
  layers.forEach((L, li) => {
    const start = pos.length / 3;
    for (let j = 0; j < SEG; j++) {
      const th = (j / SEG) * Math.PI * 2;
      const n = fbm(th * 3.1 + li * 1.7, li * 0.9, 3);
      const kk = L.k * (0.9 + n * 0.2);
      const r = boundaryR(th) * kk;
      const y = edgeY + L.dy * (0.85 + fbm(th * 5 + 9, li, 2) * 0.35);
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r);
      tmp.copy(L.c).multiplyScalar(0.88 + n * 0.24);
      col.push(tmp.r, tmp.g, tmp.b);
    }
    for (let j = 0; j < SEG; j++) {
      const j1 = (j + 1) % SEG;
      idx.push(prev + j, prev + j1, start + j);
      idx.push(prev + j1, start + j1, start + j);
    }
    prev = start;
  });
  const tip = pos.length / 3;
  pos.push(0.4, edgeY - 17.5, -0.3);
  col.push(C.rockDark.r, C.rockDark.g, C.rockDark.b);
  for (let j = 0; j < SEG; j++) idx.push(prev + j, prev + ((j + 1) % SEG), tip);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, toonMat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}
