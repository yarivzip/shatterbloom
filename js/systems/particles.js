import { rand, randAngle } from '../utils/math.js';
import { rgba } from '../utils/color.js';

class Particle {
  constructor(x, y, vx, vy, color, size, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.gravity = 50;
  }

  update(dt) {
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += this.gravity * dt;
    this.vx *= 0.98;
  }

  get alpha() {
    return Math.max(0, this.life / this.maxLife);
  }

  get dead() {
    return this.life <= 0;
  }

  render(ctx) {
    if (this.dead) return;
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * this.alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  // Sparkles on crystal impact
  emitImpact(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) {
      const angle = randAngle();
      const speed = rand(50, 200);
      this.particles.push(new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        color,
        rand(1.5, 4),
        rand(0.3, 0.8)
      ));
    }
  }

  // Dust when shards settle
  emitDust(x, y, count = 5) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(
        x + rand(-10, 10), y,
        rand(-20, 20),
        rand(-40, -10),
        '#ccbbaa',
        rand(1, 2.5),
        rand(0.5, 1)
      ));
    }
  }

  // Pollen from blooming plants
  emitBloom(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = randAngle();
      const speed = rand(10, 50);
      const p = new Particle(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 30,
        color,
        rand(1, 3),
        rand(0.8, 1.5)
      );
      p.gravity = -15; // float upward
      this.particles.push(p);
    }
  }

  update(dt) {
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter(p => !p.dead);
  }

  render(ctx) {
    for (const p of this.particles) p.render(ctx);
  }

  get count() {
    return this.particles.length;
  }
}
