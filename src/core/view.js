// Pick a camera azimuth for looking at a build that doesn't put the lighthouse
// (centre of the island, ~2.5 units wide) between the camera and the build.
const LH_CLEAR = 4.0; // keep the sight line at least this far from the island centre

function segDist(ax, az, bx, bz) {
  // distance from the origin (lighthouse) to the segment a -> b, in the ground plane
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, -(ax * dx + az * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(ax + dx * t, az + dz * t);
}

export function clearAzimuth(target, az, distance, polar = 1) {
  const r = Math.sin(polar) * distance;
  const tr = Math.hypot(target.x, target.z);
  // how clear the view is; a camera closer to the centre than the build is (looking out past the
  // lighthouse) counts as blocked too, because the tower then fills the frame.
  const clearance = (a) => {
    const cx = target.x + Math.cos(a) * r, cz = target.z + Math.sin(a) * r;
    const c = segDist(target.x, target.z, cx, cz);
    // the camera must also sit well away from the tower itself, or its top fills the edge of the shot
    return Math.hypot(cx, cz) < Math.max(tr, 10.5) ? Math.min(c, LH_CLEAR - 0.01) : c;
  };
  let best = az, bestC = -1;
  for (let i = 0; i <= 17; i++) {
    for (const s of i ? [1, -1] : [1]) {
      const a = az + s * i * 0.18;
      const c = clearance(a);
      if (c >= LH_CLEAR) return a;
      if (c > bestC) (best = a), (bestC = c);
    }
  }
  return best;
}
