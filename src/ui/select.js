import * as THREE from 'three';

/**
 * Tap / click picking. A tap = pointer moved < 10px and released within 450ms,
 * so orbit drags never trigger a selection. Two taps close together = double-tap.
 */
export function setupPicking(dom, camera, targets, { onPick, onDoubleTap, ground }) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  let pointers = 0;
  let lastTap = null;

  function aim(x, y) {
    const r = dom.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    ray.camera = camera; // needed if a sprite is ever in the target list
  }
  function pick(x, y) {
    aim(x, y);
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit) return null;
    return { ...hit.object.userData.pick, object: hit.object, instanceId: hit.instanceId, point: hit.point };
  }
  function groundPoint(x, y) {
    aim(x, y);
    const hit = ray.intersectObject(ground, false)[0];
    return hit ? hit.point : null;
  }

  dom.addEventListener('pointerdown', (e) => {
    pointers++;
    down = pointers === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  });
  const release = (e) => {
    pointers = Math.max(0, pointers - 1);
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 450;
    down = null;
    if (e.type !== 'pointerup' || moved >= 10 || !quick) return;
    const now = performance.now();
    if (lastTap && now - lastTap.t < 330 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
      lastTap = null;
      const target = pick(e.clientX, e.clientY);
      onDoubleTap(target ? null : groundPoint(e.clientX, e.clientY), target);
      return;
    }
    lastTap = { t: now, x: e.clientX, y: e.clientY };
    onPick(pick(e.clientX, e.clientY));
  };
  dom.addEventListener('pointerup', release);
  dom.addEventListener('pointercancel', release);
  dom.addEventListener('dblclick', (e) => e.preventDefault());

  // desktop hover cursor (throttled)
  if (matchMedia('(hover: hover)').matches) {
    let last = 0;
    dom.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - last < 80 || e.buttons) return;
      last = now;
      dom.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : '';
    });
  }
}
