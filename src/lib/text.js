import * as THREE from 'three';

export const FONT = `ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

/**
 * Draw text into a canvas texture. Lines: [{ text, size, weight, color }]
 */
export function textTexture(lines, { w = 256, h = 128, bg = null, radius = 24, stroke = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (bg) {
    g.fillStyle = bg;
    roundRect(g, 4, 4, w - 8, h - 8, radius);
    g.fill();
    if (stroke) {
      g.lineWidth = 6;
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  const total = lines.reduce((s, l) => s + l.size * 1.12, 0);
  let y = (h - total) / 2;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const l of lines) {
    g.font = `${l.weight || 800} ${l.size}px ${FONT}`;
    let size = l.size;
    while (g.measureText(l.text).width > w - 20 && size > 8) {
      size -= 2;
      g.font = `${l.weight || 800} ${size}px ${FONT}`;
    }
    if (l.outline) {
      g.lineWidth = l.outline;
      g.strokeStyle = l.outlineColor || 'rgba(0,0,0,0.35)';
      g.lineJoin = 'round';
      g.strokeText(l.text, w / 2, y + (l.size - size) / 2);
    }
    g.fillStyle = l.color || '#fff';
    g.fillText(l.text, w / 2, y + (l.size - size) / 2);
    y += l.size * 1.12;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** A camera-facing label sprite. `height` in world units. */
export function textSprite(lines, opts = {}, height = 1) {
  const tex = textTexture(lines, opts);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
  const s = new THREE.Sprite(mat);
  const w = opts.w || 256, h = opts.h || 128;
  s.scale.set((height * w) / h, height, 1);
  return s;
}

/** A flat sign board with painted text (wood frame), front faces +z. Returns a Group. */
export function signBoard(text, { width = 1.6, height = 0.55, board = '#f6e7c8', ink = '#5a3a22', frame = '#8a5a30', posts = true, postH = 0.9 } = {}) {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshLambertMaterial({ color: frame, flatShading: true });
  const back = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, height + 0.12, 0.08), frameMat);
  back.position.y = postH + height / 2;
  back.castShadow = true;
  group.add(back);
  const px = 512, py = Math.round((512 * height) / width);
  const tex = textTexture([{ text, size: Math.min(py * 0.62, 150), color: ink }], { w: px, h: py, bg: board, radius: 10 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshLambertMaterial({ map: tex }));
  face.position.set(0, postH + height / 2, 0.045);
  group.add(face);
  if (posts) {
    for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, postH + height, 0.09), frameMat);
      p.position.set((sx * width) / 2.3, (postH + height) / 2, -0.06);
      p.castShadow = true;
      group.add(p);
    }
  }
  return group;
}
