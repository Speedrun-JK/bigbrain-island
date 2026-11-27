import * as THREE from 'three';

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
 * First visit after a new Reel: a "watch the new build" button (the tap also switches on music + sound,
 * which browsers only allow after a tap), then fly to the newest build, watch it assemble with sound,
 * let it do its thing (e.g. the rocket launches), and go back to the island.
 * Any drag on the island skips straight to the finished build.
 */
export async function playIntro({ rig, newest, assembler, toast, sfx = () => {}, audio = null }) {
  const key = 'bbi-seen-reel';
  const force = new URLSearchParams(location.search).has('intro');
  if (!newest || !assembler) return;
  let seen = null;
  try {
    seen = localStorage.getItem(key);
  } catch {}
  if (!force && seen === String(newest.reel.number)) return;

  // frame the whole build (tall builds get a wider shot with room above them)
  // same shot as always, unless the build asks for its own camera (the rocket tower wants a higher, wider one)
  const v = newest.view;
  const shot = v
    ? { y: v.intro.y, distance: v.intro.distance, polar: v.intro.polar, azimuth: frontAzimuth(newest) + v.azOffset }
    : { y: 1.1, distance: 10.5, polar: 1.0, azimuth: frontAzimuth(newest) };

  assembler.set(0);
  let skipped = false;
  let gate = null;
  const skip = () => {
    skipped = true;
    gate?.remove();
    assembler.skip();
    assembler.set(1);
  };
  rig.onUserMove(skip);

  await wait(900);
  if (skipped) return markSeen();
  // tap-to-watch button: unlocks audio so the build plays with music + effects
  await new Promise((resolve) => {
    gate = document.createElement('button');
    gate.className = 'intro-gate';
    gate.innerHTML = `<span class="intro-gate-tag">New this Reel</span><b>${esc(newest.name)}</b><span class="intro-gate-go">\u25B6 Watch it get built \u{1F50A}</span>`;
    gate.addEventListener('click', () => {
      audio?.unlock();
      gate.remove();
      resolve();
    });
    document.body.appendChild(gate);
    requestAnimationFrame(() => gate.classList.add('in'));
    const poll = setInterval(() => skipped && (clearInterval(poll), resolve()), 200);
  });
  if (skipped) return markSeen();

  sfx('whoosh');
  rig.flyTo(newest.world.clone().add(new THREE.Vector3(0, shot.y, 0)), { distance: shot.distance, polar: shot.polar, azimuth: shot.azimuth, duration: 2.2 });
  await wait(2300);
  if (skipped) return markSeen();
  // construction sounds while it assembles
  const BUILD_S = 3.8;
  sfx('rustle');
  const sounds = [];
  for (let ms = 500; ms < BUILD_S * 1000 - 300; ms += 260) sounds.push(setTimeout(() => !skipped && sfx(ms % 520 ? 'pop' : 'plip'), ms));
  sounds.push(setTimeout(() => !skipped && sfx('zap'), BUILD_S * 1000 - 250));
  await assembler.play(BUILD_S);
  if (skipped) return sounds.forEach(clearTimeout), markSeen();
  sfx('win');
  toast(`<b>New this Reel</b> \u00B7 ${esc(newest.name)}<br><span>Suggested by @${esc(newest.owner)} \u00B7 tap it for details</span>`);
  // show it in action (the rocket launches and gets caught) before heading home
  if (newest.interact) {
    await wait(800);
    if (skipped) return markSeen();
    newest.interact();
    await wait(7600);
  } else await wait(1600);
  if (!skipped) rig.goHome({ duration: 2.4 });
  markSeen();

  function markSeen() {
    try {
      localStorage.setItem(key, String(newest.reel.number));
    } catch {}
  }
}
