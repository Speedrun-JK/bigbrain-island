import * as THREE from 'three';
import { clearAzimuth } from './core/view.js';

/**
 * RECORD MODE: scripted sequences for screen-recording Reels (9:16 frame, no site UI).
 *
 *   ?record=slot   (use this before a new Reel)
 *       wide island -> last Reel's winning build ("🏆 Last Reel's winner", dad reels something in)
 *       -> glide to the next EMPTY plot -> trees clear, glowing "?" spot -> "What should we build here?"
 *   ?record        the newest build assembling on its plot -> credit -> "What should we build next?"
 *
 * Extras: &reel=3 (film an older build), &night, &nomusic, &url=mysite.com (link shown at the end).
 * Keys: Space / tap = start, R = replay, M = music on/off.
 */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = new Intl.NumberFormat('en-US');
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const HOME = new THREE.Vector3(0, 1.5, 0);

function frontAz(rotY, extra = 0) {
  return Math.atan2(Math.cos(rotY), Math.sin(rotY)) + extra;
}

/** The address printed on screen: ?url=, else world.json channel.site, else the current host. */
function siteLink(data, params) {
  if (params.get('url')) return params.get('url');
  const local = /^(localhost|127\.|192\.168\.|10\.|\[::1\])/.test(location.hostname);
  if (local && data.channel.site) return data.channel.site;
  return location.host;
}

/**
 * Smooth camera path: every parameter (target xyz, distance, polar, azimuth) follows a
 * Catmull-Rom spline through the keys, so the camera never stops dead between moves.
 * key = { t, target: Vector3, d, pol, az }
 */
function makePath(keys) {
  for (let i = 1; i < keys.length; i++) {
    while (keys[i].az - keys[i - 1].az > Math.PI) keys[i].az -= Math.PI * 2;
    while (keys[i].az - keys[i - 1].az < -Math.PI) keys[i].az += Math.PI * 2;
  }
  const chan = (k) => [k.target.x, k.target.y, k.target.z, k.d, k.pol, k.az];
  const vals = keys.map(chan);
  const T = keys.map((k) => k.t);
  const n = keys.length;
  // monotone tangents (harmonic mean of neighbouring slopes): smooth, but never overshoots a key
  const tan = vals.map((v, i) =>
    v.map((_, c) => {
      if (i === 0 || i === n - 1) return 0;
      const a = (vals[i][c] - vals[i - 1][c]) / (T[i] - T[i - 1]);
      const b = (vals[i + 1][c] - vals[i][c]) / (T[i + 1] - T[i]);
      return a * b > 0 ? 2 / (1 / a + 1 / b) : 0;
    })
  );
  const out = new Array(6);
  return function at(time) {
    if (time <= T[0]) return vals[0];
    if (time >= T[n - 1]) return vals[n - 1];
    let i = 0;
    while (time > T[i + 1]) i++;
    const h = T[i + 1] - T[i];
    const s = (time - T[i]) / h;
    const s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    for (let c = 0; c < 6; c++) out[c] = h00 * vals[i][c] + h10 * h * tan[i][c] + h01 * vals[i + 1][c] + h11 * h * tan[i + 1][c];
    return out;
  };
}

export function setupRecordMode({ rig, data, getAssembler, setNight, flora, makeSlot, sfx, audio }) {
  const params = new URLSearchParams(location.search);
  const SLOT = params.get('record') === 'slot' || params.has('slot');
  document.body.classList.add('record');
  rig.lock(true);
  // nothing in a Reel shot is closer than ~5m, so clip props that brush past the lens
  rig.camera.near = 1.6;
  rig.camera.updateProjectionMatrix();
  if (params.has('night')) setNight(true);
  if (params.has('nomusic') && audio) audio.setEnabled(false);

  const lastReel = data.newestReel?.number || 0;
  const link = siteLink(data, params);
  const wide = rig.homeDistance() * 1.02;
  const keys = [];
  const captions = []; // { from, to, kicker, title, by }
  const events = []; // { t, fn }
  let END = 22;
  let asm = null, slot = null, slotPlot = null, winner = null;
  let clearAt = 0, ctaAt = 15.2;

  // ---------------------------------------------------------------- build the script
  if (SLOT) {
    winner = data.newestBuilds[0] || null;
    slotPlot = data.nextPlot;
    if (slotPlot != null) slot = makeSlot(slotPlot, lastReel + 1);
    // look at the spot from the island's edge, so the lighthouse is behind it and never between us and it
    const slotAz = slot ? Math.atan2(slot.world.z, slot.world.x) : 0;
    const slotTarget = slot ? slot.world.clone().add(new THREE.Vector3(0, 1.3, 0)) : HOME;
    let t = 0;
    keys.push({ t: 0, target: HOME, d: wide, pol: 0.97, az: (winner ? frontAz(winner.holder.rotation.y) : slotAz) - 0.9 });
    keys.push({ t: 2.6, target: HOME, d: wide * 0.95, pol: 0.92, az: keys[0].az + 0.35 });
    t = 2.6;
    if (winner) {
      const wAz = clearAzimuth(winner.world, frontAz(winner.holder.rotation.y, 0.35), 7.5, 0.8);
      const wT = winner.world.clone().add(new THREE.Vector3(0, 0.9, 0));
      keys.push({ t: 5.4, target: wT, d: 6.2, pol: 0.95, az: wAz - 0.25 });
      keys.push({ t: 9.6, target: wT, d: 5.6, pol: 0.98, az: wAz + 0.3 });
      captions.push({
        from: 4.6,
        to: 9.8,
        kicker: `🏆 Reel #${winner.reel.number}'s most-liked comment`,
        title: winner.name,
        by: `Built for <b>@${esc(winner.owner)}</b>${winner.likes ? ` · ♥ ${fmt.format(winner.likes)}` : ''}`,
      });
      if (winner.interact) events.push({ t: 5.6, fn: () => winner.interact() });
      t = 9.6;
    }
    // travel: rise up a little between the two plots so the move reads as a glide
    const mid = (winner ? winner.world.clone() : HOME.clone()).lerp(slotTarget, 0.5);
    mid.y = 2.2;
    if (winner) {
      // lift up and away from the dock first, so the camera clears lamp posts and trees
      const lastAz = keys[keys.length - 1].az;
      keys.push({ t: t + 1.1, target: winner.world.clone().lerp(slotTarget, 0.15).setY(1.6), d: 8.8, pol: 0.7, az: lastAz + 0.15 });
    }
    keys.push({ t: t + 2.3, target: mid, d: 11.5, pol: 0.74, az: (keys[keys.length - 1].az + slotAz) / 2 });
    keys.push({ t: t + 3.8, target: slotTarget, d: 9.2, pol: 0.9, az: slotAz - 0.3 });
    const tClear = t + 3.9;
    keys.push({ t: t + 8.6, target: slotTarget, d: 8.6, pol: 0.88, az: slotAz + 0.35 });
    captions.push({
      from: tClear + 0.9,
      to: t + 8.8,
      kicker: `✨ Reel #${lastReel + 1}`,
      title: 'This spot is still empty…',
      by: 'What should we build here?',
    });
    keys.push({ t: t + 12, target: HOME, d: wide * 1.08, pol: 0.76, az: slotAz + 1.0 });
    keys.push({ t: t + 19, target: HOME, d: wide * 1.08, pol: 0.76, az: slotAz + 1.6 });
    if (slot) {
      events.push({ t: tClear, fn: () => sfx('rustle') });
      events.push({ t: tClear + 0.8, fn: () => sfx('zap') });
    }
    clearAt = tClear;
    ctaAt = t + 11.4;
    END = t + 19;
  } else {
    const reelNum = Number(params.get('reel')) || lastReel;
    const build = data.builds.find((b) => b.reel.number === reelNum) || data.builds[data.builds.length - 1];
    asm = build && getAssembler(build);
    const bAz = build ? clearAzimuth(build.world, frontAz(build.holder.rotation.y, 0.5), 7.8, 0.78) : 0;
    const bT = build ? build.world.clone().add(new THREE.Vector3(0, 1.0, 0)) : HOME;
    keys.push({ t: 0, target: HOME, d: wide, pol: 0.97, az: bAz - 0.9 });
    keys.push({ t: 2.8, target: HOME, d: wide * 0.95, pol: 0.92, az: bAz - 0.55 });
    // fairly high angle so the camera looks over the trees around the plot instead of through them
    keys.push({ t: 5.6, target: bT, d: 7.6, pol: 0.74, az: bAz - 0.2 });
    keys.push({ t: 11.6, target: bT, d: 7.8, pol: 0.78, az: bAz + 0.45 });
    keys.push({ t: 15, target: HOME, d: wide * 1.08, pol: 0.76, az: bAz + 1.1 });
    keys.push({ t: 22, target: HOME, d: wide * 1.08, pol: 0.76, az: bAz + 1.7 });
    if (build) {
      captions.push({
        from: 9.6,
        to: 14.2,
        kicker: `🏆 Reel #${build.reel.number}'s most-liked comment`,
        title: build.name,
        by: `Suggested by <b>@${esc(build.owner)}</b>${build.likes ? ` · ♥ ${fmt.format(build.likes)}` : ''}`,
      });
      events.push({ t: 6.0, fn: () => sfx('whoosh') });
      events.push({ t: 10.4, fn: () => sfx('win') });
    }
    ctaAt = 15.2;
    END = 22;
  }
  const path = makePath(keys);

  // ---------------------------------------------------------------- overlay
  const ui = document.createElement('div');
  ui.id = 'rec';
  ui.innerHTML = `
    <div class="rec-top"><div class="rec-brand">🧠 BigBrain Island</div></div>
    <div class="rec-credit">
      <div class="rec-kicker"></div>
      <div class="rec-credit-title"></div>
      <div class="rec-credit-by"></div>
    </div>
    <div class="rec-cta">
      <div class="rec-cta-q">${SLOT ? 'What should we build here?' : 'What should we build next?'}</div>
      <div class="rec-cta-a">Comment your idea 👇</div>
      <div class="rec-cta-b">🏆 ${SLOT ? 'Most-liked comment gets this spot, with your @name on it' : 'The most-liked comment gets built'}</div>
      <div class="rec-cta-url">🌍 Visit the island: <b>${esc(link)}</b></div>
    </div>
    <button class="rec-start">▶ Start recording sequence<br><small>Start your screen recorder first · Space / tap · R replay · M music</small></button>`;
  document.body.appendChild(ui);
  const $ = (s) => ui.querySelector(s);
  let shownCaption = null;
  function showCaption(c) {
    if (c === shownCaption) return;
    shownCaption = c;
    if (c) {
      $('.rec-kicker').textContent = c.kicker || '';
      $('.rec-credit-title').textContent = c.title;
      $('.rec-credit-by').innerHTML = c.by || '';
    }
    ui.classList.toggle('show-credit', !!c);
  }

  // ---------------------------------------------------------------- playback
  let t = -1;
  let fired = new Set();
  const target = new THREE.Vector3();
  function pose(time) {
    const v = path(time);
    target.set(v[0], v[1], v[2]);
    rig.camera.position.copy(rig.sph(target, v[3], v[4], v[5]));
    rig.controls.target.copy(target);
  }
  function reset() {
    t = -1;
    fired = new Set();
    asm && asm.set(0);
    if (slot) {
      slot.set(0);
      flora.setPlotClear(slotPlot, 0);
    }
    showCaption(null);
    ui.className = '';
    pose(0);
  }
  function start() {
    audio && audio.unlock();
    reset();
    if (params.has('capture')) $('.rec-start').remove();
    t = 0;
    ui.classList.add('running');
  }
  reset();
  $('.rec-start').addEventListener('click', start);
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'r' || e.key === 'R') start();
    if ((e.key === 'm' || e.key === 'M') && audio) audio.toggle();
  });

  return {
    duration: END,
    start,
    update(dt, time) {
      if (slot) slot.update(time);
      if (t < 0) return pose(0);
      t += dt;
      pose(Math.min(t, END));
      events.forEach((e, i) => {
        if (t >= e.t && !fired.has(i)) {
          fired.add(i);
          e.fn();
        }
      });
      if (asm) asm.set((t - 6.0) / 4.8);
      if (slot) {
        flora.setPlotClear(slotPlot, clamp01((t - clearAt) / 0.9));
        slot.set(clamp01((t - clearAt - 0.8) / 0.8));
      }
      showCaption(captions.find((c) => t >= c.from && t < c.to) || null);
      ui.classList.toggle('show-cta', t > ctaAt);
    },
  };
}
