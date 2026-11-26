/**
 * Adaptive quality: watches the frame rate and steps quality down (never thrashes up and down).
 * Tiers: 2 = high (dpr<=2, 2048 shadows), 1 = medium (dpr<=1.5, 1024 shadows), 0 = low (dpr 1, no shadows)
 * Below tier 0 we drop the pixel ratio further (0.85, 0.7).
 */
export class Quality {
  constructor(renderer, apply) {
    this.renderer = renderer;
    this.apply = apply;
    this.deviceDpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = matchMedia('(pointer: coarse)').matches;
    this.tier = isMobile ? 1 : 2;
    this.dprScale = 1;
    this.frames = 0;
    this.acc = 0;
    this.warmup = 1.5; // seconds ignored after start / after each change
    this.lowStreak = 0;
    this.fps = 60;
    this.set(this.tier);
  }

  dprFor(tier) {
    const cap = tier === 2 ? 2 : tier === 1 ? 1.5 : 1;
    return Math.min(this.deviceDpr, cap) * this.dprScale;
  }

  set(tier) {
    this.tier = tier;
    this.renderer.setPixelRatio(this.dprFor(tier));
    this.apply(tier);
    this.warmup = 1.5;
    this.frames = 0;
    this.acc = 0;
  }

  /** call every frame with the frame delta in seconds */
  tick(dt) {
    if (document.hidden) return;
    if (this.warmup > 0) {
      this.warmup -= dt;
      return;
    }
    this.frames++;
    this.acc += dt;
    if (this.acc < 1.0) return;
    this.fps = this.frames / this.acc;
    this.frames = 0;
    this.acc = 0;
    // iOS low-power mode caps at 30: treat a steady ~30 as "capped", not "struggling"
    if (this.fps < 50) this.lowStreak++;
    else this.lowStreak = 0;
    if (this.lowStreak >= 2) {
      this.lowStreak = 0;
      if (this.tier > 0) this.set(this.tier - 1);
      else if (this.dprScale > 0.7) {
        this.dprScale = this.dprScale > 0.85 ? 0.85 : 0.7;
        this.set(0);
      }
    }
  }
}
