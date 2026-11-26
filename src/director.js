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
  rig.flyTo(newest.world.clone().add(new THREE.Vector3(0, 1.1, 0)), { distance: 10.5, polar: 1.0, azimuth: frontAzimuth(newest), duration: 2.2 });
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

/**
 * RECORD MODE  (open the site with ?record)
 * A scripted ~20s sequence for screen-recording the Reel ending:
 * establishing shot -> fly to the plot -> the build assembles -> credit caption ->
 * pull back to the whole island -> "comment what we build next" call to action.
 * Space / tap = start, R = replay. Add &reel=3 to film an older build, &night for night.
 */
export function setupRecordMode({ rig, data, getAssembler, setNight }) {
  const params = new URLSearchParams(location.search);
  document.body.classList.add('record');
  rig.lock(true);
  if (params.has('night')) setNight(true);

  const reelNum = Number(params.get('reel')) || data.newestReel?.number;
  const build = data.builds.find((b) => b.reel.number === reelNum) || data.builds[data.builds.length - 1];
  const asm = build && getAssembler(build);

  // overlay elements
  const ui = document.createElement('div');
  ui.id = 'rec';
  ui.innerHTML = `
    <div class="rec-top"><div class="rec-brand">🧠 BigBrain Island</div><div class="rec-reel"></div></div>
    <div class="rec-credit">
      <div class="rec-credit-title"></div>
      <div class="rec-credit-by"></div>
    </div>
    <div class="rec-cta">
      <div class="rec-cta-q">What should we build next?</div>
      <div class="rec-cta-a">Comment your idea 👇</div>
      <div class="rec-cta-b">🏆 The most-liked comment gets built</div>
      <div class="rec-cta-url">${esc(location.host)}</div>
    </div>
    <button class="rec-start">▶ Start recording sequence<br><small>Start your screen recorder first · Space / tap · R to replay</small></button>`;
  document.body.appendChild(ui);
  const $ = (s) => ui.querySelector(s);
  if (build) {
    $('.rec-reel').textContent = `Reel #${build.reel.number}`;
    $('.rec-credit-title').textContent = build.name;
    $('.rec-credit-by').innerHTML = `Suggested by <b>@${esc(build.owner)}</b>${build.likes ? ` · ♥ ${fmt.format(build.likes)}` : ''}`;
  }

  const HOME = new THREE.Vector3(0, 1.5, 0);
  const plotTarget = build ? build.world.clone().add(new THREE.Vector3(0, 1.0, 0)) : HOME.clone();
  const wide = () => rig.homeDistance() * 1.02;
  const az0 = build ? frontAzimuth(build, 0) + 0.9 : 0;
  const azPlot = build ? frontAzimuth(build, 0.55) : 0;

  // keyframes: [time, target, distance, polar, azimuth]
  const K = () => [
    [0, HOME, wide(), 0.95, az0 - 0.35],
    [3.0, HOME, wide() * 0.97, 0.92, az0],
    [5.6, plotTarget, 6.8, 0.9, azPlot - 0.2],
    [11.6, plotTarget, 7.6, 0.86, azPlot + 0.45],
    [15.0, HOME, wide() * 1.06, 0.78, azPlot + 1.1],
    [22.0, HOME, wide() * 1.06, 0.78, azPlot + 1.75],
  ];
  // unwrap azimuths so the camera always takes the short way
  function keys() {
    const k = K();
    for (let i = 1; i < k.length; i++) {
      while (k[i][4] - k[i - 1][4] > Math.PI) k[i][4] -= Math.PI * 2;
      while (k[i][4] - k[i - 1][4] < -Math.PI) k[i][4] += Math.PI * 2;
    }
    return k;
  }

  let t = -1, KEYS = keys();
  const target = new THREE.Vector3();
  function poseAt(time) {
    let i = 0;
    while (i < KEYS.length - 2 && time > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const u = smooth(clamp01((time - a[0]) / (b[0] - a[0])));
    target.lerpVectors(a[1], b[1], u);
    const d = THREE.MathUtils.lerp(a[2], b[2], u);
    const pol = THREE.MathUtils.lerp(a[3], b[3], u);
    const az = THREE.MathUtils.lerp(a[4], b[4], u);
    rig.camera.position.copy(rig.sph(target, d, pol, az));
    rig.controls.target.copy(target);
  }

  function reset() {
    KEYS = keys();
    t = -1;
    asm && asm.set(0);
    ui.className = '';
    poseAt(0);
  }
  function start() {
    reset();
    t = 0;
    ui.classList.add('running');
  }
  reset();
  $('.rec-start').addEventListener('click', start);
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') start();
    if (e.key === 'r' || e.key === 'R') start();
  });

  return {
    update(dt) {
      if (t < 0) {
        poseAt(0);
        return;
      }
      t += dt;
      poseAt(t);
      // assembly 6.0s -> 10.8s
      if (asm) asm.set((t - 6.0) / 4.8);
      ui.classList.toggle('show-credit', t > 9.6 && t < 14.2);
      ui.classList.toggle('show-cta', t > 15.2);
    },
  };
}
