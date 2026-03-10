import { rgba } from '../utils/color.js';
import { playMenuTap } from '../utils/audio.js';
import { rand, easeOutCubic } from '../utils/math.js';

const STEPS = [
  {
    title: 'Tap to Shatter',
    desc: 'Tap a crystal to break it into\nshimmering fragments.',
    icon: 'crystal',
  },
  {
    title: 'Fragments Become Seeds',
    desc: 'Each shard transforms into a\nglowing seed as it settles.',
    icon: 'seed',
  },
  {
    title: 'Seeds Grow Into Plants',
    desc: 'How you shatter determines\nwhat blooms. Symmetry, chaos,\nand precision each grow\ndifferent plant types.',
    icon: 'plant',
  },
  {
    title: 'Build Your Garden',
    desc: 'Every plant you grow is saved\nto your garden. Shatter more\ncrystals to fill it with life.',
    icon: 'garden',
  },
  {
    title: 'Earn Stars',
    desc: 'Score points for artful fractures.\nEarn up to 3 stars per level\nto unlock new crystals.',
    icon: 'star',
  },
];

export class InstructionsScene {
  constructor(game) {
    this.game = game;
    this.time = 0;
    this.cooldown = 0;
    this.currentStep = 0;
    this.stepTime = 0;
    this.particles = [];
  }

  enter() {
    this.time = 0;
    this.cooldown = 0.4;
    this.currentStep = 0;
    this.stepTime = 0;
    this.particles = [];
  }

  exit() {}

  update(dt) {
    this.time += dt;
    this.stepTime += dt;
    this.cooldown -= dt;

    const taps = this.game.input.consumeTaps();
    this.game.input.consumeSwipes();

    if (this.cooldown > 0) return;

    for (const tap of taps) {
      // Back button
      if (tap.x < 80 && tap.y < 60) {
        playMenuTap();
        this.game.switchScene('menu');
        return;
      }

      // Advance step
      this.currentStep++;
      this.stepTime = 0;
      playMenuTap();

      if (this.currentStep >= STEPS.length) {
        this.game.switchScene('menu');
        return;
      }
    }

    // Ambient particles
    if (Math.random() < dt * 3) {
      this.particles.push({
        x: rand(0, 1),
        y: 1.1,
        vy: -rand(0.02, 0.06),
        size: rand(1, 3),
        alpha: rand(0.2, 0.5),
        hue: rand(150, 250),
      });
    }
    for (const p of this.particles) {
      p.y += p.vy * dt * 10;
      p.alpha -= dt * 0.1;
    }
    this.particles = this.particles.filter(p => p.alpha > 0);
  }

  render(ctx, w, h) {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#06060f');
    bg.addColorStop(0.5, '#0a0a1a');
    bg.addColorStop(1, '#0c1018');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Floating particles
    for (const p of this.particles) {
      ctx.fillStyle = `hsla(${p.hue}, 60%, 60%, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    const step = STEPS[this.currentStep];
    const fadeIn = Math.min(1, this.stepTime / 0.4);
    const ease = easeOutCubic(fadeIn);

    // Back button
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba('#88aacc', 0.7);
    ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
    ctx.fillText('‹ Back', 15, 35);

    // Step counter
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba('#556677', 0.6);
    ctx.font = `${Math.min(w * 0.03, 12)}px sans-serif`;
    ctx.fillText(`${this.currentStep + 1} / ${STEPS.length}`, w / 2, 35);

    // Icon
    const iconY = h * 0.3;
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(0, (1 - ease) * 20);
    this._renderIcon(ctx, w / 2, iconY, step.icon, w);
    ctx.restore();

    // Title
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#88ccff';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#ddeeff';
    ctx.font = `bold ${Math.min(w * 0.07, 28)}px 'Georgia', serif`;
    ctx.fillText(step.title, w / 2, h * 0.5 + (1 - ease) * 15);
    ctx.restore();

    // Description
    ctx.save();
    ctx.globalAlpha = ease * 0.8;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8899aa';
    ctx.font = `${Math.min(w * 0.038, 15)}px sans-serif`;
    const lines = step.desc.split('\n');
    const lineH = Math.min(w * 0.055, 22);
    const descY = h * 0.58;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], w / 2, descY + i * lineH + (1 - ease) * 10);
    }
    ctx.restore();

    // Dots indicator
    const dotY = h * 0.82;
    const dotSpacing = 18;
    const dotsStartX = w / 2 - ((STEPS.length - 1) * dotSpacing) / 2;
    for (let i = 0; i < STEPS.length; i++) {
      const active = i === this.currentStep;
      ctx.fillStyle = active ? '#88ccff' : rgba('#445566', 0.5);
      ctx.beginPath();
      ctx.arc(dotsStartX + i * dotSpacing, dotY, active ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tap prompt
    const promptAlpha = 0.3 + Math.sin(this.time * 3) * 0.2;
    ctx.fillStyle = rgba('#667788', promptAlpha);
    ctx.font = `${Math.min(w * 0.033, 13)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(
      this.currentStep < STEPS.length - 1 ? 'tap to continue' : 'tap to start playing',
      w / 2,
      h * 0.9
    );
  }

  _renderIcon(ctx, x, y, icon, w) {
    const s = Math.min(w * 0.12, 50);
    const pulse = Math.sin(this.time * 2) * 3;

    ctx.save();
    ctx.translate(x, y);

    switch (icon) {
      case 'crystal': {
        // Hexagonal crystal
        ctx.shadowColor = '#88ccff';
        ctx.shadowBlur = 20;
        const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.2, 0, 0, 0, s);
        grad.addColorStop(0, '#ccefff');
        grad.addColorStop(0.6, '#88ccee');
        grad.addColorStop(1, '#3366aa');
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6 - Math.PI / 2;
          const px = Math.cos(a) * (s + pulse);
          const py = Math.sin(a) * (s + pulse);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        // Crack lines
        ctx.strokeStyle = rgba('#ffffff', 0.3);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-5, -5);
        ctx.lineTo(s * 0.6, -s * 0.3);
        ctx.moveTo(-5, -5);
        ctx.lineTo(-s * 0.4, s * 0.5);
        ctx.moveTo(-5, -5);
        ctx.lineTo(s * 0.2, s * 0.6);
        ctx.stroke();
        break;
      }
      case 'seed': {
        // Glowing seed
        ctx.shadowColor = '#44cc88';
        ctx.shadowBlur = 25 + pulse;
        ctx.fillStyle = '#44cc88';
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#88ffbb';
        ctx.beginPath();
        ctx.arc(-2, -2, s * 0.12, 0, Math.PI * 2);
        ctx.fill();
        // Sparkle trails
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI * 2) / 4 + this.time;
          const d = s * 0.6;
          ctx.fillStyle = rgba('#44cc88', 0.3);
          ctx.beginPath();
          ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'plant': {
        // Simple flower
        ctx.strokeStyle = '#2a6a3a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.5);
        ctx.quadraticCurveTo(5, 0, 0, -s * 0.3);
        ctx.stroke();
        // Petals
        const petalCount = 5;
        const ps = s * 0.3;
        for (let i = 0; i < petalCount; i++) {
          const a = (i * Math.PI * 2) / petalCount - Math.PI / 2;
          ctx.fillStyle = i % 2 === 0 ? '#cc66aa' : '#dd88bb';
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * ps * 0.6, -s * 0.3 + Math.sin(a) * ps * 0.6,
            ps * 0.35, ps * 0.2, a, 0, Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = '#ffcc44';
        ctx.beginPath();
        ctx.arc(0, -s * 0.3, ps * 0.15, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'garden': {
        // Mini garden scene
        ctx.fillStyle = '#1a2a1a';
        ctx.fillRect(-s, s * 0.1, s * 2, s * 0.8);
        // Mini plants
        const colors = ['#44aa66', '#66cc44', '#33bb55'];
        for (let i = 0; i < 5; i++) {
          const px = -s * 0.7 + i * s * 0.35;
          const ph = s * (0.3 + Math.sin(i * 1.7) * 0.15);
          ctx.strokeStyle = '#2a5a2a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px, s * 0.1);
          ctx.lineTo(px, s * 0.1 - ph);
          ctx.stroke();
          ctx.fillStyle = colors[i % 3];
          ctx.beginPath();
          ctx.arc(px, s * 0.1 - ph, 5 + pulse * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'star': {
        // Star
        ctx.shadowColor = '#ffcc44';
        ctx.shadowBlur = 20 + pulse;
        ctx.fillStyle = '#ffcc44';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI * 2) / 10 - Math.PI / 2;
          const r = i % 2 === 0 ? s * 0.6 : s * 0.25;
          const px = Math.cos(a) * (r + (i % 2 === 0 ? pulse : 0));
          const py = Math.sin(a) * (r + (i % 2 === 0 ? pulse : 0));
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }
}
