import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const IDLE_MS = 9000; // auto-orbit resumes after this much inactivity
const HOME_TARGET = new THREE.Vector3(0, 1.5, 0);
const MAX_TARGET_R = 15; // the orbit centre never leaves the island

/**
 * Comfortable orbit camera for touch and mouse:
 * - drag to orbit (gentler on touch), long glide after release
 * - pinch / wheel zoom towards the finger or cursor; the wheel is smoothed over several frames
 * - zooming out drifts the orbit centre back to the island centre, so nobody gets lost
 * - double-tap/double-click flies to that spot; double-tap the sky to go home
 * - auto-orbit fades in and out instead of snapping
 */
export function createCameraRig(renderer) {
  const dom = renderer.domElement;
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.5, 1200);
  const controls = new OrbitControls(camera, dom);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.zoomToCursor = true;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.9;
  controls.minDistance = 8;
  controls.maxDistance = 110;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = 1.62;
  controls.autoRotateSpeed = -0.3;
  controls.target.copy(HOME_TARGET);

  let idleTimer = 0;
  let fly = null;
  let autoWanted = true;
  let autoAmount = 1; // 0..1 ramp for smooth start/stop
  let locked = false; // record mode drives the camera itself
  const listeners = new Set();

  const goIdleLater = (ms = IDLE_MS) => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => (autoWanted = true), ms);
  };
  const interrupt = () => {
    autoWanted = false;
    fly = null;
    clearTimeout(idleTimer);
    listeners.forEach((fn) => fn());
  };

  // touch gets a gentler rotate than the mouse
  dom.addEventListener('pointerdown', (e) => {
    controls.rotateSpeed = e.pointerType === 'touch' ? 0.48 : 0.7;
  });
  controls.addEventListener('start', interrupt);
  controls.addEventListener('end', () => goIdleLater());

  // ---- smoothed wheel zoom (desktop) ----
  let wheelAcc = 0, wheelX = 0, wheelY = 0;
  dom.parentElement.addEventListener(
    'wheel',
    (e) => {
      if (locked) return;
      e.preventDefault();
      e.stopPropagation();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      wheelAcc += THREE.MathUtils.clamp(e.deltaY * k, -240, 240);
      wheelX = e.clientX;
      wheelY = e.clientY;
      interrupt();
      goIdleLater();
    },
    { capture: true, passive: false }
  );
  function stepWheel(dt) {
    if (Math.abs(wheelAcc) < 0.5) return (wheelAcc = 0);
    const step = wheelAcc * Math.min(1, dt * 11);
    wheelAcc -= step;
    if (typeof controls._handleMouseWheel === 'function') {
      controls._handleMouseWheel({ deltaY: step, clientX: wheelX, clientY: wheelY });
    }
  }

  /** distance that frames the whole island for the current aspect */
  function homeDistance() {
    const aspect = camera.aspect;
    const vf = THREE.MathUtils.degToRad(camera.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const portrait = aspect < 1;
    const fitW = portrait ? 33 : 38, fitH = 30;
    const dW = fitW / 2 / Math.tan(hf / 2);
    const dH = fitH / 2 / Math.tan(vf / 2);
    return THREE.MathUtils.clamp(Math.max(dW, dH), 46, 105);
  }
  const homePolar = () => (camera.aspect < 1 ? 0.82 : 1.0);
  const HOME_AZ = Math.PI / 2 + 0.35;

  function sph(center, d, polar, az) {
    return new THREE.Vector3(
      center.x + Math.sin(polar) * Math.cos(az) * d,
      center.y + Math.cos(polar) * d,
      center.z + Math.sin(polar) * Math.sin(az) * d
    );
  }
  function currentAzimuth() {
    const dir = camera.position.clone().sub(controls.target);
    return Math.atan2(dir.z, dir.x);
  }

  function setHome() {
    controls.target.copy(HOME_TARGET);
    camera.position.copy(sph(HOME_TARGET, homeDistance(), homePolar(), HOME_AZ));
    controls.update();
  }

  /** Smoothly move the camera to look at `target` from `distance`. */
  function flyTo(target, { distance = 16, polar = 0.95, azimuth = null, duration = null, lift = true } = {}) {
    const fromTarget = controls.target.clone();
    const fromPos = camera.position.clone();
    const fromD = fromPos.distanceTo(fromTarget);
    const cur = currentAzimuth();
    let az = azimuth ?? cur;
    while (az - cur > Math.PI) az -= Math.PI * 2; // take the short way round
    while (az - cur < -Math.PI) az += Math.PI * 2;
    const toPos = sph(target, distance, polar, az);
    const travel = fromPos.distanceTo(toPos);
    autoWanted = false;
    clearTimeout(idleTimer);
    fly = {
      t: 0,
      duration: duration ?? THREE.MathUtils.clamp(0.9 + travel / 45, 1.1, 2.2),
      fromTarget,
      to: target.clone(),
      from: { d: fromD, az: cur, pol: Math.acos(THREE.MathUtils.clamp((fromPos.y - fromTarget.y) / fromD, -1, 1)) },
      dest: { d: distance, az, pol: polar },
      lift: lift ? Math.min(6, travel * 0.12) : 0,
    };
  }

  function goHome(opts = {}) {
    flyTo(HOME_TARGET, { distance: homeDistance(), polar: homePolar(), azimuth: HOME_AZ, ...opts });
  }

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Screen-space vertical shift so a selected landmark isn't hidden behind the bottom card.
  let shift = 0, shiftTarget = 0;
  function setScreenShift(px) {
    shiftTarget = px;
  }
  function applyShift(dt) {
    if (Math.abs(shift - shiftTarget) < 0.5) shift = shiftTarget;
    else shift += (shiftTarget - shift) * Math.min(1, dt * 5);
    if (shift === 0) {
      if (camera.view && camera.view.enabled) camera.clearViewOffset();
    } else camera.setViewOffset(innerWidth, innerHeight, 0, shift, innerWidth, innerHeight);
  }

  /** Spherical-coordinate interpolation around a moving target: never cuts through the island. */
  function stepFly(dt) {
    fly.t = Math.min(1, fly.t + dt / fly.duration);
    const e = ease(fly.t);
    controls.target.lerpVectors(fly.fromTarget, fly.to, e);
    const d = THREE.MathUtils.lerp(fly.from.d, fly.dest.d, e) + Math.sin(fly.t * Math.PI) * fly.lift;
    const az = THREE.MathUtils.lerp(fly.from.az, fly.dest.az, e);
    const pol = THREE.MathUtils.lerp(fly.from.pol, fly.dest.pol, e);
    camera.position.copy(sph(controls.target, d, pol, az));
    if (fly.t >= 1) {
      fly = null;
      goIdleLater(IDLE_MS * 1.3);
    }
  }

  function update(dt) {
    if (locked) {
      if (fly) stepFly(dt);
      camera.lookAt(controls.target);
      if (shift !== shiftTarget || shift !== 0) applyShift(dt);
      return;
    }
    if (fly) stepFly(dt);
    else {
      stepWheel(dt);
      // keep the orbit centre on the island, and drift home as the user zooms out
      const t = controls.target;
      const flat = Math.hypot(t.x, t.z);
      if (flat > MAX_TARGET_R) {
        t.x *= MAX_TARGET_R / flat;
        t.z *= MAX_TARGET_R / flat;
      }
      t.y = THREE.MathUtils.clamp(t.y, 0.5, 7);
      const dist = camera.position.distanceTo(t);
      const pull = THREE.MathUtils.smoothstep(dist, 35, 75) * Math.min(1, dt * 1.5);
      if (pull > 0.0001) {
        const before = t.clone();
        t.lerp(HOME_TARGET, pull);
        camera.position.add(t.clone().sub(before));
      }
    }
    // auto-orbit eases in/out
    autoAmount += ((autoWanted && !fly ? 1 : 0) - autoAmount) * Math.min(1, dt * 0.8);
    controls.autoRotate = autoAmount > 0.01;
    controls.autoRotateSpeed = -0.3 * autoAmount;
    controls.update(dt);
    if (shift !== shiftTarget || shift !== 0) applyShift(dt);
  }

  let homed = false;
  function resize(w, h) {
    if (!(w > 0 && h > 0)) return; // hidden / zero-size viewport (e.g. in-app browser warming up)
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!homed) {
      homed = true;
      setHome();
    }
  }

  return {
    camera,
    controls,
    setHome,
    goHome,
    homeDistance,
    flyTo,
    setScreenShift,
    update,
    resize,
    sph,
    isFlying: () => !!fly,
    pauseAuto() {
      autoWanted = false;
      clearTimeout(idleTimer);
    },
    resumeAutoLater: goIdleLater,
    lock(on) {
      locked = on;
      controls.enabled = !on;
    },
    onUserMove(fn) {
      listeners.add(fn);
    },
  };
}
