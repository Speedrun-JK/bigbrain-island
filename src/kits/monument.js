import * as THREE from 'three';
import { Kit } from '../lib/kit.js';
import { brainGeometry } from '../world/brain.js';
import { signBoard } from '../lib/text.js';

/** Generic landmark: stone plinth, glowing brain statue, optional sign. */
export function monument(options = {}) {
  const group = new THREE.Group();
  const k = new Kit();
  k.cyl('#cfc4b4', 1.25, 1.35, 0.25, 8);
  k.cyl('#b9ad9b', 0.95, 1.05, 0.35, 8, { pos: [0, 0.25, 0] });
  k.box('#ddd3c4', 0.9, 1.1, 0.9, { pos: [0, 1.15, 0] });
  k.box('#c7bba9', 1.05, 0.14, 1.05, { pos: [0, 1.75, 0] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    k.cyl('#3b3f4a', 0.04, 0.05, 0.8, 6, { pos: [x * 1.1, 0.25, z * 1.1] });
    k.ball('#ffd27a', 0.11, 8, 6, { pos: [x * 1.1, 1.12, z * 1.1], glow: 1 });
  }
  group.add(k.mesh());

  const brain = new THREE.Mesh(
    brainGeometry(0.55, 2),
    new THREE.MeshLambertMaterial({ color: options.color || '#ff8fb0', emissive: '#ff4f86', emissiveIntensity: 0.15, flatShading: true })
  );
  brain.position.y = 2.3;
  brain.castShadow = true;
  group.add(brain);

  if (options.sign) {
    const s = signBoard(options.sign, { width: 1.3, height: 0.42, postH: 0.55 });
    s.position.set(0, 0, 1.15);
    group.add(s);
  }

  return {
    object: group,
    update(t) {
      brain.rotation.y = t * 0.6;
      brain.position.y = 2.3 + Math.sin(t * 1.4) * 0.08;
    },
  };
}
