import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { Burst } from './assemble.js';
import { WATER_Y } from './shape.js';

/** Tap the river: splash, ripples, and sometimes a fish leaps out. */
export function createSplasher(scene) {
  const drops = new Burst(scene, { count: 36, color: '#bfefff', size: 0.3 });
  const rippleMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
  const ripples = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 28), rippleMat.clone());
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.renderOrder = 4;
    scene.add(m);
    return { m, t: 9 };
  });
  const fk = new Kit();
  fk.sphere('#7fb8ff', 0.16, 1, { scale: [1.7, 0.9, 0.7] });
  fk.cone('#4f8fd8', 0.13, 0.2, 4, { pos: [-0.3, 0, 0], rot: [0, 0, Math.PI / 2], base: false });
  fk.sphere('#1d1b3a', 0.025, 0, { pos: [0.18, 0.04, 0.09] });
  const fish = fk.mesh();
  fish.visible = false;
  scene.add(fish);
  let jump = null;

  function splash(point, sfx) {
    const p = new THREE.Vector3(point.x, WATER_Y + 0.02, point.z);
    drops.fire(p, { spread: 0.6, up: 2.4 });
    ripples.forEach((r, i) => {
      r.t = -i * 0.18;
      r.m.position.copy(p);
    });
    sfx && sfx('splash');
    if (!jump && Math.random() < 0.6) {
      const a = Math.random() * Math.PI * 2;
      jump = { t: -0.25, from: p.clone(), dir: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), sfx };
    }
  }

  function update(dt) {
    drops.update(dt);
    for (const r of ripples) {
      r.t += dt;
      const u = r.t / 1.1;
      r.m.visible = u > 0 && u < 1;
      if (r.m.visible) {
        r.m.scale.setScalar(1 + u * 4);
        r.m.material.opacity = 0.7 * (1 - u);
      }
    }
    if (jump) {
      jump.t += dt;
      const u = jump.t / 0.9;
      fish.visible = u > 0 && u < 1;
      if (fish.visible) {
        fish.position.copy(jump.from).addScaledVector(jump.dir, u * 1.4);
        fish.position.y = WATER_Y + Math.sin(u * Math.PI) * 1.3;
        fish.rotation.set(0, -Math.atan2(jump.dir.z, jump.dir.x), (0.5 - u) * 2.4);
      }
      if (u >= 1) {
        const end = jump.from.clone().addScaledVector(jump.dir, 1.4);
        drops.fire(end, { spread: 0.4, up: 1.6 });
        jump.sfx && jump.sfx('plip');
        jump = null;
      }
    }
  }
  return { splash, update };
}
