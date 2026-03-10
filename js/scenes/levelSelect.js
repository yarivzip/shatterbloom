import { LEVELS, isLevelUnlocked, getTotalStars } from '../systems/progression.js';
import { loadProgress } from '../utils/storage.js';
import { getPalette, rgba } from '../utils/color.js';
import { playMenuTap } from '../utils/audio.js';

export class LevelSelectScene {
  constructor(game) {
    this.game = game;
    this.progress = null;
    this.scrollY = 0;
    this.time = 0;
  }

  enter() {
    this.progress = loadProgress();
    this.scrollY = 0;
    this.time = 0;
    this.cooldown = 0.4;
  }

  exit() {}

  update(dt) {
    this.time += dt;
    this.cooldown -= dt;
    const taps = this.game.input.consumeTaps();
    const swipes = this.game.input.consumeSwipes();

    if (this.cooldown > 0) return;

    // Scroll
    for (const s of swipes) {
      this.scrollY -= s.dy * 0.5;
    }
    this.scrollY = Math.max(0, this.scrollY);

    const w = this.game.canvas.width;
    const h = this.game.canvas.height;

    for (const tap of taps) {
      // Check garden button
      const gardenBtnY = h - 60;
      if (tap.y > gardenBtnY - 20 && tap.y < gardenBtnY + 20) {
        playMenuTap();
        this.game.switchScene('garden');
        return;
      }

      // Back button
      if (tap.x < 60 && tap.y < 60) {
        playMenuTap();
        this.game.switchScene('menu');
        return;
      }

      // Level buttons
      const cols = 2;
      const cellW = (w - 60) / cols;
      const cellH = 100;
      const startY = 100 - this.scrollY;

      for (let i = 0; i < LEVELS.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = 30 + col * cellW + cellW / 2;
        const cy = startY + row * cellH + cellH / 2;

        if (Math.abs(tap.x - cx) < cellW / 2 - 5 && Math.abs(tap.y - cy) < cellH / 2 - 5) {
          if (isLevelUnlocked(i, this.progress)) {
            playMenuTap();
            this.game.switchScene('shatter', { levelIndex: i });
            return;
          }
        }
      }
    }
  }

  render(ctx, w, h) {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#08081a');
    bg.addColorStop(1, '#0c0c20');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ddeeff';
    ctx.font = `bold ${Math.min(w * 0.06, 24)}px 'Georgia', serif`;
    ctx.fillText('Select Level', w / 2, 40);

    // Total stars
    const totalStars = getTotalStars(this.progress.levelStars);
    ctx.fillStyle = '#ffcc44';
    ctx.font = `${Math.min(w * 0.035, 14)}px sans-serif`;
    ctx.fillText(`★ ${totalStars}`, w / 2, 65);

    // Back button
    ctx.textAlign = 'left';
    ctx.fillStyle = '#88aacc';
    ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
    ctx.fillText('‹ Back', 15, 40);

    // Level grid
    const cols = 2;
    const cellW = (w - 60) / cols;
    const cellH = 100;
    const startY = 100 - this.scrollY;

    for (let i = 0; i < LEVELS.length; i++) {
      const level = LEVELS[i];
      const unlocked = isLevelUnlocked(i, this.progress);
      const stars = this.progress.levelStars[i] || 0;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = 30 + col * cellW + cellW / 2;
      const cy = startY + row * cellH + cellH / 2;

      if (cy < -50 || cy > h + 50) continue;

      const palette = getPalette(level.palette);

      // Card background
      ctx.fillStyle = unlocked
        ? rgba(palette.dark, 0.4)
        : rgba('#222233', 0.4);
      ctx.strokeStyle = unlocked
        ? rgba(palette.base, 0.5)
        : rgba('#333344', 0.3);
      ctx.lineWidth = 1.5;
      const r = 8;
      const bx = cx - cellW / 2 + 5;
      const by = cy - cellH / 2 + 5;
      const bw = cellW - 10;
      const bh = cellH - 10;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, r);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      if (unlocked) {
        // Level number
        ctx.fillStyle = palette.light;
        ctx.font = `bold ${Math.min(w * 0.05, 20)}px sans-serif`;
        ctx.fillText(`${i + 1}`, cx, cy - 12);

        // Level name
        ctx.fillStyle = rgba(palette.light, 0.7);
        ctx.font = `${Math.min(w * 0.03, 12)}px sans-serif`;
        ctx.fillText(level.name, cx, cy + 8);

        // Stars
        ctx.font = `${Math.min(w * 0.035, 14)}px sans-serif`;
        let starStr = '';
        for (let s = 0; s < 3; s++) {
          starStr += s < stars ? '★' : '☆';
        }
        ctx.fillStyle = stars > 0 ? '#ffcc44' : '#555566';
        ctx.fillText(starStr, cx, cy + 28);
      } else {
        ctx.fillStyle = '#444455';
        ctx.font = `${Math.min(w * 0.06, 24)}px sans-serif`;
        ctx.fillText('🔒', cx, cy);
      }
    }

    // Garden button at bottom
    const gardenBtnY = h - 60;
    ctx.fillStyle = rgba('#22aa66', 0.3);
    ctx.strokeStyle = rgba('#44cc88', 0.5);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(w * 0.2, gardenBtnY - 20, w * 0.6, 40, 20);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#88eebb';
    ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
    ctx.fillText('View Garden', w / 2, gardenBtnY);
  }
}
