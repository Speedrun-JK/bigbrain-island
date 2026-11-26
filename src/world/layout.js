// Timeline path (a spiral out from the lighthouse) and the build plots along it.
import { boundaryR, normRadius, riverDist, ISLET_R, RIVER_HALF } from './shape.js';

const SPIRAL = { s0: 0.25, s1: 0.83, turns: 1.95, th0: Math.PI / 2 + 0.85 };
const PLOT_STEP = 4.7; // arc length between plots
const PLOT_OFFSET = 1.95; // plot centre distance from the path (outward)
export const PLOT_RADIUS = 1.75;

function spiralPoint(t) {
  const th = SPIRAL.th0 + t * SPIRAL.turns * Math.PI * 2;
  const s = SPIRAL.s0 + (SPIRAL.s1 - SPIRAL.s0) * t;
  const r = boundaryR(th) * s;
  return [Math.cos(th) * r, Math.sin(th) * r];
}

// ---- path polyline (evenly re-sampled) ----
function buildPath() {
  const raw = [];
  // start at the lighthouse door
  const [sx, sz] = spiralPoint(0);
  const dl = Math.hypot(sx, sz);
  const door = [(sx / dl) * (ISLET_R - 1.2), (sz / dl) * (ISLET_R - 1.2)];
  raw.push(door);
  for (let i = 0; i <= 2000; i++) raw.push(spiralPoint(i / 2000));
  // resample every 0.3 units
  const pts = [raw[0]];
  let acc = 0;
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1], b = raw[i];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    acc += d;
    if (acc >= 0.3) {
      pts.push(b);
      acc = 0;
    }
  }
  return pts.map((p) => ({ x: p[0], z: p[1] }));
}

export const PATH = buildPath();
// cumulative length
let L = 0;
PATH.forEach((p, i) => {
  if (i) L += Math.hypot(p.x - PATH[i - 1].x, p.z - PATH[i - 1].z);
  p.len = L;
});
export const PATH_LENGTH = L;

// ---- spatial grid for distance-to-path queries ----
const CELL = 2;
const grid = new Map();
const key = (ix, iz) => ix * 10007 + iz;
PATH.forEach((p, i) => {
  const k = key(Math.floor(p.x / CELL), Math.floor(p.z / CELL));
  if (!grid.has(k)) grid.set(k, []);
  grid.get(k).push(i);
});

/** Distance from (x,z) to the nearest path sample (+ its index). Max search ~4 units. */
export function pathDist(x, z, ignoreFrom = -1, ignoreTo = -1) {
  const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL);
  let best = 99, bi = -1;
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++) {
      const arr = grid.get(key(ix + a, iz + b));
      if (!arr) continue;
      for (const i of arr) {
        if (i >= ignoreFrom && i <= ignoreTo) continue;
        const p = PATH[i];
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < best) {
          best = d;
          bi = i;
        }
      }
    }
  return { d: best, i: bi };
}

function pathAt(len) {
  let i = PATH.findIndex((p) => p.len >= len);
  if (i < 1) i = 1;
  const a = PATH[i - 1], b = PATH[i];
  const tx = b.x - a.x, tz = b.z - a.z, tl = Math.hypot(tx, tz) || 1;
  return { x: b.x, z: b.z, tx: tx / tl, tz: tz / tl, i };
}

// ---- plots ----
function buildPlots() {
  const plots = [];
  let len = 3.2;
  while (len < PATH_LENGTH - 1) {
    const p = pathAt(len);
    // outward normal (perpendicular, pointing away from centre)
    let nx = -p.tz, nz = p.tx;
    if (nx * p.x + nz * p.z < 0) {
      nx = -nx;
      nz = -nz;
    }
    const x = p.x + nx * PLOT_OFFSET, z = p.z + nz * PLOT_OFFSET;
    const ok =
      riverDist(x, z) > RIVER_HALF + PLOT_RADIUS + 1.0 &&
      normRadius(x, z) < 0.9 &&
      Math.hypot(x, z) > ISLET_R + PLOT_RADIUS + 0.8 &&
      pathDist(x, z, p.i - 22, p.i + 22).d > PLOT_RADIUS + 0.9 &&
      plots.every((q) => Math.hypot(q.x - x, q.z - z) > PLOT_RADIUS * 2 + 0.6);
    if (ok) {
      plots.push({
        index: plots.length,
        x,
        z,
        // face the path: local +z points towards the path
        rotY: Math.atan2(-nx, -nz),
        pathIndex: p.i,
      });
      len += PLOT_STEP;
    } else {
      len += 0.5;
    }
  }
  return plots;
}

export const PLOTS = buildPlots();

// Plots that hold a build. Only these get flattened / cleared of vegetation,
// so free plots blend into the meadow until something is built there.
export const OCCUPIED = new Set();
export function setOccupiedPlots(indices) {
  OCCUPIED.clear();
  indices.forEach((i) => OCCUPIED.add(i));
}
