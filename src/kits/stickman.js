import * as THREE from 'three';
// The channel's stickman, built from Kit primitives. Local space: faces +z, feet/seat at y = 0.
const INK = '#26263a';
const SKIN = '#fbf7ef';

/**
 * pose: 'sit' | 'stand'
 * opts: shirt (colour or null), belly (bool), hat ('bucket'|'cap'|null), hatColor, seatY, holding (arms forward)
 */
export function stickman(k, opts = {}) {
  const { pose = 'stand', shirt = null, belly = false, hat = null, hatColor = '#6d8f4e', seatY = 0.3, holding = false } = opts;
  const R = 0.022; // limb thickness

  let hip, neck, head;
  if (pose === 'sit') {
    hip = [0, seatY + 0.03, -0.02];
    neck = [0, seatY + 0.36, -0.05];
    head = [0, seatY + 0.5, -0.04];
    // legs: thighs forward, shins down
    for (const sx of [-1, 1]) {
      const knee = [sx * 0.08, seatY + 0.05, 0.2];
      const foot = [sx * 0.09, 0.03, 0.25];
      k.limb(INK, [sx * 0.04, hip[1], hip[2]], knee, R);
      k.limb(INK, knee, foot, R);
      k.box(INK, 0.06, 0.035, 0.11, { pos: [foot[0], 0.02, foot[2] + 0.03] });
    }
  } else {
    hip = [0, 0.5, 0];
    neck = [0, 0.9, 0];
    head = [0, 1.05, 0];
    for (const sx of [-1, 1]) {
      k.limb(INK, [sx * 0.03, 0.5, 0], [sx * 0.08, 0.02, 0.02], R);
      k.box(INK, 0.06, 0.035, 0.11, { pos: [sx * 0.08, 0.02, 0.05] });
    }
  }

  // spine
  k.limb(INK, hip, neck, R * 1.1);
  if (belly) {
    k.sphere(shirt || INK, 0.1, 1, { pos: [0, (hip[1] + neck[1]) / 2 - 0.03, hip[2] + 0.06], scale: [1, 1.05, 0.95] });
  }
  if (shirt) {
    // simple t-shirt: a short tapered tube around the upper spine
    k.cyl(shirt, 0.075, 0.09, (neck[1] - hip[1]) * 0.62, 8, { pos: [0, hip[1] + (neck[1] - hip[1]) * 0.32, (hip[2] + neck[2]) / 2] });
  }

  // arms
  const sh = [0, neck[1] - 0.04, neck[2]];
  for (const sx of [-1, 1]) {
    if (holding) {
      const elbow = [sx * 0.13, sh[1] - 0.14, sh[2] + 0.1];
      const hand = [sx * 0.03, sh[1] - 0.17, sh[2] + 0.3];
      k.limb(INK, [sx * 0.04, sh[1], sh[2]], elbow, R);
      k.limb(INK, elbow, hand, R);
      k.sphere(INK, 0.03, 0, { pos: hand });
    } else {
      const hand = [sx * 0.16, sh[1] - 0.32, sh[2]];
      k.limb(INK, [sx * 0.04, sh[1], sh[2]], hand, R);
      k.sphere(INK, 0.03, 0, { pos: hand });
    }
  }

  // head: pale ball with a thin ink ring + dot eyes and a smile
  k.ball(SKIN, 0.11, 14, 10, { pos: head });
  for (const sx of [-1, 1]) k.sphere(INK, 0.013, 0, { pos: [head[0] + sx * 0.04, head[1] + 0.015, head[2] + 0.1] });
  k.add(new THREE.TorusGeometry(0.035, 0.007, 3, 10, Math.PI), INK, { pos: [head[0], head[1] - 0.01, head[2] + 0.1], rot: [0, 0, Math.PI], scale: [1, 0.8, 1] });

  if (hat === 'bucket') {
    k.cyl(hatColor, 0.085, 0.1, 0.08, 12, { pos: [head[0], head[1] + 0.06, head[2]] });
    k.cyl(hatColor, 0.16, 0.16, 0.015, 14, { pos: [head[0], head[1] + 0.06, head[2]] });
    k.cyl('#4f6e37', 0.1, 0.1, 0.02, 12, { pos: [head[0], head[1] + 0.075, head[2]] });
  } else if (hat === 'cap') {
    k.ball(hatColor, 0.1, 10, 6, { pos: [head[0], head[1] + 0.06, head[2]], scale: [1, 0.6, 1] });
    k.box(hatColor, 0.12, 0.015, 0.1, { pos: [head[0], head[1] + 0.06, head[2] + 0.12] });
  }
}
