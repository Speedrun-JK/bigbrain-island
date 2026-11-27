import * as THREE from 'three';
import { clearAzimuth } from './core/view.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = new Intl.NumberFormat('en-US');
const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function frontAzimuth(b, extra = 0.45) {
  const ry = b.holder.rotation.y;
  return Math.atan2(Math.cos(ry), Math.sin(ry)) + extra;
}

/**
 * LIVE SITE INTRO
 * First visit after a new Reel: fly to the newest build, watch it assemble, then go back to the island.
 * Any touch/drag skips straight to the finished build.
 */
export async function playIntro({ rig, newest, assembler, toast }) {
  const key = 'bbi-seen-reel';
  const force = new URLSearchParams(location.search).has('intro');
  if (!newest || !assembler) return;
  let seen = null;
  try {
    seen = localStorage.getItem(key);
  } catch {}
  if (!force && seen === String(newest.reel.number)) return;

  assembler.set(0);
  let skipped = false;
  const skip = () => {
    skipped = true;
    assembler.skip();
    assembler.set(1);
  };
  rig.onUserMove(skip);

  await wait(1100);
  if (skipped) return markSeen();
  rig.flyTo(newest.world.clone().add(new THREE.Vector3(0, 1.1, 0)), { distance: 10.5, polar: 1.0, azimuth: clearAzimuth(newest.world, frontAzimuth(newest), 10.5, 1.0), duration: 2.2 });
  await wait(2300);
  if (skipped) return markSeen();
  await assembler.play(3.8);
  if (skipped) return markSeen();
  toast(`<b>New this Reel</b> · ${esc(newest.name)}<br><span>Suggested by @${esc(newest.owner)} · tap it for details</span>`);
  await wait(1600);
  if (!skipped) rig.goHome({ duration: 2.4 });
  markSeen();

  function markSeen() {
    try {
      localStorage.setItem(key, String(newest.reel.number));
    } catch {}
  }
}
