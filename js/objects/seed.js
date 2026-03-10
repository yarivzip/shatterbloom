import { rand, easeOutCubic } from '../utils/math.js';

export class Seed {
  constructor(x, y, properties) {
    this.x = x;
    this.y = y;
    this.targetY = y + rand(20, 60);
    this.properties = properties; // { symmetry, chaos, shardCount, hueShift }
    this.size = 4;
    this.alpha = 0;
    this.age = 0;
    this.fadeInDuration = 0.4;
    this.fallDuration = 0.6;
    this.landed = false;
    this.glowPhase = rand(0, Math.PI * 2);
    this.startY = y;
  }

  update(dt) {
    this.age += dt;
    this.glowPhase += dt * 3;

    if (this.age < this.fadeInDuration) {
      this.alpha = this.age / this.fadeInDuration;
    } else {
      this.alpha = 1;
    }

    // Fall to ground
    const fallProgress = Math.min(1, (this.age - this.fadeInDuration) / this.fallDuration);
    if (fallProgress > 0 && fallProgress <= 1) {
      this.y = this.startY + (this.targetY - this.startY) * easeOutCubic(fallProgress);
    }

    if (fallProgress >= 1 && !this.landed) {
      this.landed = true;
    }
  }

  render(ctx) {
    if (this.alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;

    const glow = 0.5 + Math.sin(this.glowPhase) * 0.3;
    const { hueShift } = this.properties;
    const hue = (120 + hueShift * 60) % 360;

    // Glow
    ctx.shadowColor = `hsl(${hue}, 80%, 60%)`;
    ctx.shadowBlur = 8 + glow * 6;

    // Seed dot
    ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();

    // Inner highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = `hsl(${hue}, 90%, 80%)`;
    ctx.beginPath();
    ctx.arc(this.x - 1, this.y - 1, this.size * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
