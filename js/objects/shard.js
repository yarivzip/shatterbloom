import { polygonCentroid } from '../utils/math.js';
import { rgba } from '../utils/color.js';

export class Shard {
  constructor(points, palette, tapX, tapY, force) {
    this.points = points;
    this.palette = palette;
    this.centroid = polygonCentroid(points);

    // Physics
    const dx = this.centroid.x - tapX;
    const dy = this.centroid.y - tapY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const speed = (150 + Math.random() * 200) * force;
    this.vx = (dx / dist) * speed + (Math.random() - 0.5) * 80;
    this.vy = (dy / dist) * speed + (Math.random() - 0.5) * 80;
    this.rotation = 0;
    this.rotationSpeed = (Math.random() - 0.5) * 8;
    this.gravity = 400;
    this.alpha = 1;
    this.scale = 1;

    // State
    this.age = 0;
    this.settled = false;
    this.seedSpawned = false;
    this.settleTime = 0.8 + Math.random() * 0.5;
  }

  update(dt, groundY) {
    this.age += dt;

    if (!this.settled) {
      this.vx *= 0.98;
      this.vy += this.gravity * dt;
      this.vy *= 0.99;

      // Move points
      const ddx = this.vx * dt;
      const ddy = this.vy * dt;
      for (const p of this.points) {
        p.x += ddx;
        p.y += ddy;
      }
      this.centroid.x += ddx;
      this.centroid.y += ddy;

      this.rotation += this.rotationSpeed * dt;
      this.rotationSpeed *= 0.97;

      // Check if settled
      if (this.centroid.y > groundY || this.age > this.settleTime) {
        this.settled = true;
      }
    } else {
      // Fade out after settling
      this.alpha -= dt * 1.5;
      this.scale -= dt * 0.5;
      if (this.alpha <= 0) {
        this.alpha = 0;
      }
    }
  }

  get dead() {
    return this.settled && this.alpha <= 0;
  }

  get readyForSeed() {
    return this.settled && !this.seedSpawned;
  }

  render(ctx) {
    if (this.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.centroid.x, this.centroid.y);
    ctx.rotate(this.rotation);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.centroid.x, -this.centroid.y);

    const { base, light, dark } = this.palette;

    // Shard fill
    const grad = ctx.createLinearGradient(
      this.points[0].x, this.points[0].y,
      this.centroid.x, this.centroid.y
    );
    grad.addColorStop(0, light);
    grad.addColorStop(1, dark);

    ctx.beginPath();
    ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      ctx.lineTo(this.points[i].x, this.points[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = rgba(light, 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }
}
