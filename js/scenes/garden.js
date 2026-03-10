import { Plant } from '../objects/plant.js';
import { getGarden } from '../utils/storage.js';
import { gardenGradient, rgba } from '../utils/color.js';
import { playMenuTap } from '../utils/audio.js';
import { clamp } from '../utils/math.js';

export class GardenScene {
  constructor(game) {
    this.game = game;
    this.plants = [];
    this.time = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.zoom = 1;
    this.isDragging = false;
  }

  enter() {
    this.time = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.zoom = 1;

    // Load plants from storage
    const gardenData = getGarden();
    this.plants = gardenData.map(data => Plant.fromJSON(data));
  }

  exit() {}

  update(dt) {
    this.time += dt;
    const taps = this.game.input.consumeTaps();
    const swipes = this.game.input.consumeSwipes();

    // Back button
    for (const tap of taps) {
      if (tap.x < 60 && tap.y < 60) {
        playMenuTap();
        this.game.switchScene('levelSelect');
        return;
      }
    }

    // Pan with swipes
    for (const swipe of swipes) {
      this.offsetX += swipe.dx * 0.5;
      this.offsetY += swipe.dy * 0.5;
    }

    // Clamp pan
    this.offsetX = clamp(this.offsetX, -300, 300);
    this.offsetY = clamp(this.offsetY, -300, 300);

    // Update plants for sway animation
    for (const plant of this.plants) plant.update(dt);
  }

  render(ctx, w, h) {
    // Background
    ctx.fillStyle = gardenGradient(ctx, w, h);
    ctx.fillRect(0, 0, w, h);

    // Garden area
    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);

    // Ground
    const groundY = h * 0.6;
    const groundGrad = ctx.createLinearGradient(0, groundY - 20, 0, h);
    groundGrad.addColorStop(0, '#1a2a1a');
    groundGrad.addColorStop(0.3, '#152015');
    groundGrad.addColorStop(1, '#0d150d');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(-300, groundY, w + 600, h - groundY + 300);

    // Grass tufts
    ctx.strokeStyle = rgba('#2a4a2a', 0.5);
    ctx.lineWidth = 1;
    for (let i = 0; i < 30; i++) {
      const gx = (i * 37 + 20) % (w + 400) - 200;
      const gy = groundY + Math.sin(i * 2.3) * 3;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 8);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 2, gy - 7);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 5, gy - 6);
      ctx.stroke();
    }

    // Render plants
    if (this.plants.length === 0) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = rgba('#668866', 0.4);
      ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
      ctx.fillText('Your garden is empty', w / 2 - this.offsetX, h * 0.5 - this.offsetY);
      ctx.fillStyle = rgba('#668866', 0.3);
      ctx.font = `${Math.min(w * 0.03, 12)}px sans-serif`;
      ctx.fillText('Shatter crystals to grow plants!', w / 2 - this.offsetX, h * 0.55 - this.offsetY);
    } else {
      // Sort by y position for depth ordering
      const sorted = [...this.plants].sort((a, b) => a.y - b.y);
      for (const plant of sorted) plant.render(ctx);
    }

    ctx.restore();

    // Header
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#88ccaa';
    ctx.font = `bold ${Math.min(w * 0.06, 24)}px 'Georgia', serif`;
    ctx.fillText('Your Garden', w / 2, 35);

    // Plant count
    ctx.fillStyle = rgba('#88ccaa', 0.6);
    ctx.font = `${Math.min(w * 0.03, 12)}px sans-serif`;
    ctx.fillText(`${this.plants.length} plants`, w / 2, 58);

    // Back button
    ctx.textAlign = 'left';
    ctx.fillStyle = '#88aacc';
    ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
    ctx.fillText('‹ Back', 15, 35);
  }
}
