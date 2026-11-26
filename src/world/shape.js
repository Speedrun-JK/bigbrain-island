// The island footprint: a brain seen from above.
// Two elliptical "hemispheres" side by side (x axis), a river along the fissure (z axis).

export const LOBE = { cx: 6.4, rx: 10.6, rz: 19 };
export const GRASS_Y = 1.2; // ground level where things are built
export const BED_Y = 0.3; // river bed
export const WATER_Y = 0.82; // river surface
export const ISLET_R = 3.3; // lighthouse islet radius
export const RIVER_HALF = 1.15; // half width of the water

function lobeVal(x, z, cx) {
  const dx = (x - cx) / LOBE.rx, dz = z / LOBE.rz;
  return dx * dx + dz * dz;
}
function rawInside(x, z) {
  return Math.min(lobeVal(x, z, LOBE.cx), lobeVal(x, z, -LOBE.cx)) <= 1;
}

// Pre-compute boundary radius per angle (the union is star-shaped from the origin).
const N = 720;
const radii = new Float32Array(N + 1);
for (let i = 0; i < N; i++) {
  const th = (i / N) * Math.PI * 2;
  const cx = Math.cos(th), sz = Math.sin(th);
  let lo = 0, hi = 40;
  for (let k = 0; k < 26; k++) {
    const mid = (lo + hi) / 2;
    if (rawInside(cx * mid, sz * mid)) lo = mid;
    else hi = mid;
  }
  // gyri wobble on the outline
  radii[i] = lo * (1 + 0.022 * Math.sin(th * 11) + 0.012 * Math.sin(th * 23 + 1.7));
}
radii[N] = radii[0];

const TAU = Math.PI * 2;
export function boundaryR(th) {
  th = ((th % TAU) + TAU) % TAU;
  const f = (th / TAU) * N;
  const i = Math.floor(f), t = f - i;
  return radii[i] * (1 - t) + radii[i + 1] * t;
}

/** 0 at centre, 1 on the coastline */
export function normRadius(x, z) {
  return Math.hypot(x, z) / boundaryR(Math.atan2(z, x));
}

/** River centre line (x as a function of z) */
export function riverX(z) {
  return 0.7 * Math.sin(z * 0.28) + 0.3 * Math.sin(z * 0.71 + 1.3);
}

export function riverDist(x, z) {
  return Math.abs(x - riverX(z));
}

// Where the river meets the coast (front +z, back -z)
function riverEnd(dir) {
  let z = 0;
  while (normRadius(riverX(z), z) < 1) z += 0.02 * dir;
  return z;
}
export const RIVER_Z_FRONT = riverEnd(1);
export const RIVER_Z_BACK = riverEnd(-1);
