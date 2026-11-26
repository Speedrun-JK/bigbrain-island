import * as THREE from 'three';
import { makeBuildMaterial, blobTexture } from '../lib/materials.js';

const easeOutBack = (t) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** Additive particle bursts (dust when building starts, sparkles when it finishes). */
export class Burst {
  constructor(parent, { count = 60, color = '#ffffff', size = 0.35 } = {}) {
    this.n = count;
    this.pos = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.mat = new THREE.PointsMaterial({
      map: blobTexture(),
      color,
      size,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.visible = false;
    parent.add(this.points);
    this.t = 99;
  }
  fire(center, { spread = 1.6, up = 2.2, ring = false, color = null } = {}) {
    if (color) this.mat.color.set(color);
    for (let i = 0; i < this.n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = ring ? spread : Math.random() * spread;
      this.pos.set([center.x + Math.cos(a) * r * 0.4, center.y + 0.1, center.z + Math.sin(a) * r * 0.4], i * 3);
      this.vel.set([Math.cos(a) * (0.6 + Math.random()), up * (0.4 + Math.random()), Math.sin(a) * (0.6 + Math.random())], i * 3);
      this.life[i] = 0.6 + Math.random() * 0.8;
    }
    this.t = 0;
    this.points.visible = true;
  }
  update(dt) {
    if (this.t > 2) {
      this.points.visible = false;
      return;
    }
    this.t += dt;
    for (let i = 0; i < this.n; i++) {
      this.vel[i * 3 + 1] -= 3.2 * dt;
      this.vel[i * 3] *= 0.97;
      this.vel[i * 3 + 2] *= 0.97;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.mat.opacity = clamp01(1 - this.t / 1.6);
  }
}

/**
 * Prepares a build to be "constructed" on camera and returns a controller.
 * set(progress 0..1) can be scrubbed; play(seconds) animates it.
 */
export function makeAssembler(scene, build, { flora, onShadowsDirty } = {}) {
  const holder = build.holder;
  const pieces = []; // meshes made with Kit (have per-piece data)
  const extras = []; // everything else pops in near the end
  holder.updateMatrixWorld(true);
  holder.children.forEach((root) => {
    root.traverse((o) => {
      if (o.isMesh && o.geometry.attributes.part && o.geometry.userData.parts) {
        const mat = makeBuildMaterial();
        mat.userData.build.uParts.value = o.geometry.userData.parts;
        pieces.push({ mesh: o, original: o.material, mat, cast: o.castShadow });
      }
    });
    // direct children of the build root that aren't Kit meshes
    const kids = root.isMesh && root.geometry.attributes.part ? [] : root.children;
    kids.forEach((c) => {
      const isPiece = c.isMesh && c.geometry.attributes.part && c.geometry.userData.parts;
      if (!isPiece) extras.push({ obj: c, scale: c.scale.clone() });
    });
  });
  const glbOnly = pieces.length === 0; // e.g. a GLB: animate the whole holder instead
  const holderScale = holder.scale.clone();
  const baseY = holder.position.y;

  const dust = new Burst(scene, { count: 50, color: '#fff3d6', size: 0.5 });
  const sparks = new Burst(scene, { count: 70, color: '#ffd23f', size: 0.28 });
  const center = build.world.clone();
  let progress = 1, active = false, fired = { dust: false, sparks: false };
  let playing = null;

  function begin() {
    if (active) return;
    active = true;
    pieces.forEach((p) => {
      p.mesh.material = p.mat;
      p.mesh.castShadow = false;
    });
    fired = { dust: false, sparks: false };
  }

  function finish() {
    pieces.forEach((p) => {
      p.mesh.material = p.original;
      p.mesh.castShadow = p.cast;
    });
    extras.forEach((e) => e.obj.scale.copy(e.scale));
    holder.scale.copy(holderScale);
    holder.position.y = baseY;
    active = false;
    onShadowsDirty && onShadowsDirty();
  }

  /** progress: 0 = nothing (plot still has its grass/trees), 1 = finished */
  function set(p) {
    progress = clamp01(p);
    if (progress >= 1) {
      if (active) finish();
      if (flora && build.plotIndex != null) flora.setPlotClear(build.plotIndex, 1);
      return;
    }
    begin();
    // 0.00-0.15: vegetation shrinks away + dust puff
    if (flora && build.plotIndex != null) flora.setPlotClear(build.plotIndex, clamp01(progress / 0.15));
    if (progress > 0.08 && !fired.dust) {
      fired.dust = true;
      dust.fire(center, { spread: 2.2, up: 1.4, ring: true });
    }
    // 0.12-0.92: pieces assemble
    const bp = clamp01((progress - 0.12) / 0.8);
    pieces.forEach((pc) => (pc.mat.userData.build.uBuild.value = bp * 1.0 + (bp > 0 ? 0.001 : -0.01)));
    // extras pop in during the last part
    extras.forEach((e, i) => {
      const s = clamp01((progress - 0.72 - i * 0.03) / 0.18);
      const k = s <= 0 ? 0.0001 : easeOutBack(s);
      e.obj.scale.set(e.scale.x * k, e.scale.y * k, e.scale.z * k);
    });
    if (glbOnly) {
      const s = clamp01((progress - 0.12) / 0.8);
      const k = s <= 0 ? 0.0001 : easeOutBack(s);
      holder.scale.set(holderScale.x * k, holderScale.y * k, holderScale.z * k);
      holder.position.y = baseY + (1 - s) * 2;
    }
    if (progress > 0.9 && !fired.sparks) {
      fired.sparks = true;
      sparks.fire(center.clone().add(new THREE.Vector3(0, 0.6, 0)), { spread: 1.2, up: 3.2 });
    }
  }

  function play(seconds = 4.5, from = 0) {
    return new Promise((resolve) => {
      playing = { t: from * seconds, seconds, resolve };
      set(from);
    });
  }

  function update(dt) {
    dust.update(dt);
    sparks.update(dt);
    if (!playing) return;
    playing.t += dt;
    const p = playing.t / playing.seconds;
    set(p);
    if (p >= 1) {
      const r = playing.resolve;
      playing = null;
      r();
    }
  }

  function skip() {
    if (playing) {
      const r = playing.resolve;
      playing = null;
      set(1);
      r();
    }
  }

  return { set, play, update, skip, get progress() { return progress; }, get playing() { return !!playing; } };
}
