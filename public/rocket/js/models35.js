// BigBrain kit v35: platform livery for the twin rockets (INSTAGRAM rocket / YOUTUBE rocket)
// bands, big vertical hull lettering, a pad billboard and a floating name label. No official logos — text + platform colours only.
import * as THREE from 'three';
const RR = 10;
export const PLAT = {
  ig: { name: 'INSTAGRAM', grad: ['#feda75', '#fa7e1e', '#d62976', '#962fbf', '#4f5bd5'], main: '#d62976', dark: '#3b0f4a', verb: 'FOLLOW' },
  yt: { name: 'YOUTUBE', grad: ['#ff4e45', '#ff0033', '#c4001f'], main: '#ff0033', dark: '#3a0008', verb: 'SUBSCRIBE' },
};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const gradient = (g, x0, y0, x1, y1, cols) => { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; };
// small platform glyphs drawn from simple shapes (generic play button / camera outline), not the official logos
function glyph(g, kind, x, y, s, col) { g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = col;
  if (kind === 'yt') { g.beginPath(); const w = s * 1.4, h = s, r = s * .28; g.moveTo(-w / 2 + r, -h / 2); g.arcTo(w / 2, -h / 2, w / 2, h / 2, r); g.arcTo(w / 2, h / 2, -w / 2, h / 2, r); g.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); g.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-s * .16, -s * .22); g.lineTo(s * .26, 0); g.lineTo(-s * .16, s * .22); g.closePath(); g.fill(); }
  else { g.lineWidth = s * .12; const w = s, r = s * .28; g.beginPath(); g.moveTo(-w / 2 + r, -w / 2); g.arcTo(w / 2, -w / 2, w / 2, w / 2, r); g.arcTo(w / 2, w / 2, -w / 2, w / 2, r); g.arcTo(-w / 2, w / 2, -w / 2, -w / 2, r); g.arcTo(-w / 2, -w / 2, w / 2, -w / 2, r); g.closePath(); g.stroke();
    g.beginPath(); g.arc(0, 0, s * .22, 0, 6.3); g.stroke(); g.beginPath(); g.arc(s * .27, -s * .27, s * .07, 0, 6.3); g.fill(); }
  g.restore(); }
export function nameTex(p, sub = 'ROCKET', w = 2048, h = 400) { const P = PLAT[p]; const [c, g] = cv(w, h);
  g.fillStyle = gradient(g, 0, 0, w, 0, P.grad); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .82, w, h * .18);
  glyph(g, p, h * .55, h / 2, h * .5, '#fff');
  g.font = `${Math.round(h * .5)}px Anton, Impact, sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(P.name + ' ' + sub, h * 1.05, h * .52);
  return tex(c); }
// livery on a rocket: colour band rings + vertical hull lettering on both sides
export function addLivery(rocket, p, opts = {}) { const P = PLAT[p]; const G = new THREE.Group(); rocket.add(G);
  const [bc, bg] = cv(2048, 64); bg.fillStyle = gradient(bg, 0, 0, 2048, 0, P.grad.concat(P.grad.slice().reverse())); bg.fillRect(0, 0, 2048, 64);
  const bandM = new THREE.MeshStandardMaterial({ map: tex(bc), roughness: .45, emissive: 0xffffff, emissiveMap: tex(bc), emissiveIntensity: .15 });
  for (const [y, h] of [[42.6, 1.4], [6.2, .9]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(RR + .07, RR + .07, h, 96, 1, true), bandM); b.position.y = y; G.add(b); }
  // vertical lettering panels (CylinderGeometry theta 0 = +z)
  const [c, g] = cv(512, 3072); g.clearRect(0, 0, 512, 3072); g.save(); g.translate(256, 1536); g.rotate(-Math.PI / 2);
  g.fillStyle = gradient(g, -1500, 0, 1500, 0, P.grad); g.font = '330px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.name, 0, -40);
  g.fillStyle = '#1d2230'; g.font = '110px Anton, Impact, sans-serif'; g.fillText('ROCKET', 0, 175); g.restore();
  const lt = tex(c); const lm = new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 });
  if (opts.letters !== false) for (const th of (opts.thetas || [1.62, -1.62])) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(RR + .05, RR + .05, 30, 24, 1, true, th - .27, .54), lm); seg.position.y = 24; G.add(seg); }
  return G; }
// floating label sprite
export function labelSprite(p, line2 = '', scale = 1) { const P = PLAT[p]; const [c, g] = cv(1024, 300); g.fillStyle = 'rgba(10,12,20,.82)';
  const r = 60; g.beginPath(); g.moveTo(r, 0); g.arcTo(1024, 0, 1024, 300, r); g.arcTo(1024, 300, 0, 300, r); g.arcTo(0, 300, 0, 0, r); g.arcTo(0, 0, 1024, 0, r); g.fill();
  g.fillStyle = gradient(g, 0, 0, 1024, 0, P.grad); g.fillRect(0, 0, 1024, 18); glyph(g, p, 120, 120, 120, P.main);
  g.font = '110px Anton, Impact, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(P.name + ' ROCKET', 210, 125);
  if (line2) { g.font = '64px Anton, Impact, sans-serif'; g.fillStyle = '#ffb23a'; g.fillText(line2, 210, 232); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: true, transparent: true })); s.scale.set(34 * scale, 10 * scale, 1); return s; }
// billboard on two posts at the front edge of a pad
export function padBillboard(p) { const G = new THREE.Group(); const t = nameTex(p, 'ROCKET', 2048, 400);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(34, 6.6), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25, roughness: .5 })); face.position.y = 7.2; G.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(34.6, 7.2, .4), new THREE.MeshStandardMaterial({ color: 0x23262d, metalness: .5, roughness: .5 })); back.position.set(0, 7.2, -.25); G.add(back);
  const pm = new THREE.MeshStandardMaterial({ color: 0x3a3f48, metalness: .7, roughness: .4 }); for (const x of [-12, 12]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 4, 12), pm); po.position.set(x, 2, -.25); G.add(po); }
  return G; }
