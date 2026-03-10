import { resumeAudio, playMenuTap } from '../utils/audio.js';
import { rgba } from '../utils/color.js';
import { easeInOutQuad, rand } from '../utils/math.js';

export class MenuScene {
  constructor(game) {
    this.game = game;
    this.time = 0;
    this.stars = [];
  }

  enter() {
    this.time = 0;
    this.cooldown = 0.4;
    this.stars = [];
    for (let i = 0; i < 40; i++) {
      this.stars.push({
        x: rand(0, 1),
        y: rand(0, 1),
        size: rand(0.5, 2),
        speed: rand(0.2, 0.8),
        phase: rand(0, Math.PI * 2),
      });
    }
  }

  exit() {}

  update(dt) {
    this.time += dt;
    this.cooldown -= dt;
    const taps = this.game.input.consumeTaps();
    this.game.input.consumeSwipes();
    if (this.cooldown > 0) return;

    const w = this.game.canvas.width;
    const h = this.game.canvas.height;

    for (const tap of taps) {
      resumeAudio();
      // "How to Play" button region
      const btnY = h * 0.9;
      if (tap.y > btnY - 18 && tap.y < btnY + 18 &&
          tap.x > w * 0.3 && tap.x < w * 0.7) {
        playMenuTap();
        this.game.switchScene('instructions');
        return;
      }
      // Anywhere else → start game
      playMenuTap();
      this.game.switchScene('levelSelect');
      return;
    }
  }

  render(ctx, w, h) {
    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#06060f');
    bg.addColorStop(0.5, '#0a0a1a');
    bg.addColorStop(1, '#0f1020');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Stars
    for (const s of this.stars) {
      const alpha = 0.3 + Math.sin(this.time * s.speed + s.phase) * 0.3;
      ctx.fillStyle = rgba('#ffffff', alpha);
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Title
    const titleY = h * 0.32;
    const bounce = Math.sin(this.time * 1.5) * 5;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Title glow
    ctx.shadowColor = '#88ccff';
    ctx.shadowBlur = 20 + Math.sin(this.time * 2) * 10;
    ctx.fillStyle = '#ddeeff';
    // Auto-scale title to fit width with padding
    let titleSize = Math.min(w * 0.1, 48);
    ctx.font = `bold ${titleSize}px 'Georgia', serif`;
    while (ctx.measureText('SHATTERBLOOM').width > w * 0.9 && titleSize > 16) {
      titleSize -= 1;
      ctx.font = `bold ${titleSize}px 'Georgia', serif`;
    }
    ctx.fillText('SHATTERBLOOM', w / 2, titleY + bounce);

    // Subtitle
    ctx.shadowColor = '#66aa88';
    ctx.shadowBlur = 10;
    ctx.font = `${Math.min(w * 0.04, 16)}px 'Georgia', serif`;
    ctx.fillStyle = '#88bbaa';
    ctx.fillText('break to create', w / 2, titleY + bounce + 40);

    // Decorative crystal shape
    const crystalY = h * 0.55;
    const pulse = 1 + Math.sin(this.time * 2) * 0.03;
    ctx.save();
    ctx.translate(w / 2, crystalY);
    ctx.scale(pulse, pulse);
    ctx.rotate(this.time * 0.15);

    const sides = 6;
    const radius = Math.min(w * 0.15, 60);
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = (i * Math.PI * 2) / sides - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 0, 0, 0, radius);
    grad.addColorStop(0, '#ccefff');
    grad.addColorStop(0.5, '#88ccee');
    grad.addColorStop(1, '#3366aa');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#aaddff';
    ctx.shadowBlur = 30;
    ctx.fill();
    ctx.strokeStyle = rgba('#ccefff', 0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Facet lines
    ctx.strokeStyle = rgba('#ccefff', 0.2);
    ctx.lineWidth = 0.5;
    for (let i = 0; i < sides; i++) {
      const angle = (i * Math.PI * 2) / sides - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.stroke();
    }
    ctx.restore();

    // "coys-mamad" credit
    ctx.shadowColor = '#88aacc';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#99bbdd';
    ctx.font = `italic ${Math.min(w * 0.042, 17)}px 'Georgia', serif`;
    ctx.fillText('a coys-mamad game', w / 2, titleY + bounce + 65);

    // Tap prompt
    const promptAlpha = 0.4 + Math.sin(this.time * 3) * 0.3;
    ctx.fillStyle = rgba('#aabbcc', promptAlpha);
    ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
    ctx.fillText('tap anywhere to begin', w / 2, h * 0.78);

    // How to Play button
    const btnY = h * 0.9;
    const btnAlpha = 0.3 + Math.sin(this.time * 2 + 1) * 0.15;
    ctx.fillStyle = rgba('#445566', btnAlpha);
    ctx.strokeStyle = rgba('#667788', btnAlpha + 0.1);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(w * 0.3, btnY - 18, w * 0.4, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rgba('#99aabb', 0.7);
    ctx.font = `${Math.min(w * 0.035, 14)}px sans-serif`;
    ctx.fillText('How to Play', w / 2, btnY);

    ctx.restore();
  }
}
