import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat } from './materials.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/**
 * Kit: accumulates coloured primitives and merges them into a single mesh.
 * Supports a transform stack so builders can work in local coordinates:
 *
 *   kit.group({ pos:[0,1,0], rotY: 0.5 }, () => { kit.box(...); });
 */
export class Kit {
  constructor() {
    this.parts = [];
    this.stack = [new THREE.Matrix4()];
    this.partIndex = 0; // order of assembly for the build animation
  }

  get top() {
    return this.stack[this.stack.length - 1];
  }

  group(t, fn) {
    const m = matFrom(t);
    this.stack.push(this.top.clone().multiply(m));
    fn();
    this.stack.pop();
    return this;
  }

  /** Add any geometry. opts: pos, rot [x,y,z], rotY, scale (num|[x,y,z]), glow (0..1) */
  add(geo, color, opts = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(this.top.clone().multiply(matFrom(opts)));
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const glow = new Float32Array(n);
    _c.set(color);
    for (let i = 0; i < n; i++) {
      col[i * 3] = _c.r;
      col[i * 3 + 1] = _c.g;
      col[i * 3 + 2] = _c.b;
      glow[i] = opts.glow || 0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
    // assembly-animation data: piece order + piece centre
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3());
    const part = new Float32Array(n).fill(opts.part ?? this.partIndex++);
    const pc = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pc[i * 3] = c.x;
      pc[i * 3 + 1] = c.y;
      pc[i * 3 + 2] = c.z;
    }
    g.setAttribute('part', new THREE.BufferAttribute(part, 1));
    g.setAttribute('pcenter', new THREE.BufferAttribute(pc, 3));
    this.parts.push(g);
    return this;
  }

  /** A cylinder "stick" from point a to point b (used for stickmen, rods, chair legs). */
  limb(color, a, b, r = 0.03, opts = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const dir = B.clone().sub(A);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(r, r, len, opts.seg || 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const mid = A.add(B).multiplyScalar(0.5);
    return this.add(g, color, { ...opts, pos: mid.toArray(), quat: q });
  }

  box(color, w, h, d, opts = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, opts);
  }
  /** cylinder sitting on its base when opts.base = true */
  cyl(color, rTop, rBot, h, seg = 10, opts = {}) {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, !!opts.open);
    if (opts.base !== false) g.translate(0, h / 2, 0);
    return this.add(g, color, opts);
  }
  cone(color, r, h, seg = 10, opts = {}) {
    const g = new THREE.ConeGeometry(r, h, seg);
    if (opts.base !== false) g.translate(0, h / 2, 0);
    return this.add(g, color, opts);
  }
  sphere(color, r, detail = 1, opts = {}) {
    return this.add(new THREE.IcosahedronGeometry(r, detail), color, opts);
  }
  ball(color, r, ws = 10, hs = 8, opts = {}) {
    return this.add(new THREE.SphereGeometry(r, ws, hs), color, opts);
  }
  torus(color, r, tube, rs = 6, ts = 16, opts = {}) {
    return this.add(new THREE.TorusGeometry(r, tube, rs, ts), color, opts);
  }

  /** Returns a merged geometry (or null). */
  geometry() {
    if (!this.parts.length) return null;
    const g = mergeGeometries(this.parts, false);
    g.userData.parts = this.partIndex;
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    g.computeBoundingSphere();
    return g;
  }

  mesh(material = toonMat) {
    const g = this.geometry();
    const m = new THREE.Mesh(g, material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
}

function matFrom(t = {}) {
  _v.set(...(t.pos || [0, 0, 0]));
  if (t.quat) _q.copy(t.quat);
  else {
    if (t.rot) _e.set(t.rot[0], t.rot[1], t.rot[2]);
    else _e.set(0, t.rotY || 0, 0);
    _q.setFromEuler(_e);
  }
  const s = t.scale ?? 1;
  if (typeof s === 'number') _s.set(s, s, s);
  else _s.set(s[0], s[1], s[2]);
  return _m.clone().compose(_v, _q, _s);
}
