import { Crystal, CRYSTAL_TYPES } from '../objects/crystal.js';
import { shatterCrystal, analyzeFracture } from '../systems/shatter.js';
import { spawnSeedsFromShards } from '../systems/seeds.js';
import { spawnPlantFromSeed } from '../systems/plants.js';
import { ParticleSystem } from '../systems/particles.js';
import { calculateScore, scoreToStars } from '../systems/progression.js';
import { saveLevelStars, addGardenPlants } from '../utils/storage.js';
import { playCrack, playChime, playBloom, vibrate, playMenuTap } from '../utils/audio.js';
import { rgba } from '../utils/color.js';
import { easeOutCubic } from '../utils/math.js';

const STATE_READY = 'ready';
const STATE_SHATTERED = 'shattered';
const STATE_GROWING = 'growing';
const STATE_RESULTS = 'results';

export class ShatterScene {
  constructor(game) {
    this.game = game;
    this.levelIndex = 0;
    this.crystal = null;
    this.shards = [];
    this.seeds = [];
    this.plants = [];
    this.particles = new ParticleSystem();
    this.state = STATE_READY;
    this.score = 0;
    this.stars = 0;
    this.fractureProps = null;
    this.time = 0;
    this.stateTime = 0;
    this.screenShake = 0;
    this.resultAlpha = 0;
  }

  enter(data = {}) {
    this.levelIndex = data.levelIndex || 0;
    this.state = STATE_READY;
    this.time = 0;
    this.stateTime = 0;
    this.cooldown = 0.5;
    this.score = 0;
    this.stars = 0;
    this.shards = [];
    this.seeds = [];
    this.plants = [];
    this.particles = new ParticleSystem();
    this.fractureProps = null;
    this.screenShake = 0;
    this.resultAlpha = 0;

    const w = this.game.canvas.width;
    const h = this.game.canvas.height;
    this.crystal = new Crystal(w / 2, h * 0.35, this.levelIndex);
    this.groundY = h * 0.7;
  }

  exit() {}

  update(dt) {
    this.time += dt;
    this.stateTime += dt;
    this.cooldown -= dt;
    this.screenShake *= 0.9;

    const taps = this.cooldown <= 0 ? this.game.input.consumeTaps() : (this.game.input.consumeTaps(), []);
    this.game.input.consumeSwipes();
    const w = this.game.canvas.width;
    const h = this.game.canvas.height;

    switch (this.state) {
      case STATE_READY:
        this.crystal.update(dt);
        for (const tap of taps) {
          if (this.crystal.containsPoint(tap.x, tap.y)) {
            this.shards = shatterCrystal(this.crystal, tap.x, tap.y, tap.force);
            this.fractureProps = analyzeFracture(this.shards, tap.x, tap.y);
            this.particles.emitImpact(tap.x, tap.y, this.crystal.palette.glow, 25);
            this.screenShake = 8 * tap.force;
            playCrack(tap.force);
            vibrate(Math.round(40 * tap.force));
            this.state = STATE_SHATTERED;
            this.stateTime = 0;
          }
        }
        break;

      case STATE_SHATTERED:
        // Update shards
        for (const shard of this.shards) shard.update(dt, this.groundY);

        // Spawn seeds from settled shards
        const newSeeds = spawnSeedsFromShards(this.shards, this.fractureProps);
        for (const seed of newSeeds) {
          this.seeds.push(seed);
          this.particles.emitDust(seed.x, seed.y);
          playChime(this.seeds.length);
        }

        // Remove dead shards
        this.shards = this.shards.filter(s => !s.dead);

        // Update seeds
        for (const seed of this.seeds) seed.update(dt);

        // Transition when all shards are done and seeds have landed
        if (this.shards.length === 0 && this.seeds.length > 0 && this.seeds.every(s => s.landed)) {
          this.state = STATE_GROWING;
          this.stateTime = 0;
          // Spawn plants
          for (const seed of this.seeds) {
            const plant = spawnPlantFromSeed(seed);
            // Position plant at ground level
            plant.y = this.groundY;
            plant.x = seed.x;
            this.plants.push(plant);
            this.particles.emitBloom(seed.x, this.groundY, this.crystal.palette.glow);
          }
          playBloom();
        }
        break;

      case STATE_GROWING:
        for (const plant of this.plants) plant.update(dt);

        // Show results when all plants are grown
        if (this.plants.every(p => p.grown) && this.stateTime > 2.5) {
          this.score = calculateScore(this.fractureProps, this.seeds.length);
          this.stars = scoreToStars(this.score);
          saveLevelStars(this.levelIndex, this.stars);
          addGardenPlants(this.plants.map(p => p.toJSON()));
          this.state = STATE_RESULTS;
          this.stateTime = 0;
        }
        break;

      case STATE_RESULTS:
        this.resultAlpha = Math.min(1, this.stateTime * 2);
        for (const plant of this.plants) plant.update(dt);

        for (const tap of taps) {
          if (this.stateTime < 0.5) break;
          // Next level button
          if (tap.y > h * 0.7 && tap.y < h * 0.78) {
            playMenuTap();
            const nextLevel = Math.min(this.levelIndex + 1, CRYSTAL_TYPES.length - 1);
            this.game.switchScene('shatter', { levelIndex: nextLevel });
            return;
          }
          // Back to levels
          if (tap.y > h * 0.8 && tap.y < h * 0.88) {
            playMenuTap();
            this.game.switchScene('levelSelect');
            return;
          }
          // Retry
          if (tap.y > h * 0.6 && tap.y < h * 0.68) {
            playMenuTap();
            this.game.switchScene('shatter', { levelIndex: this.levelIndex });
            return;
          }
        }
        break;
    }

    this.particles.update(dt);
  }

  render(ctx, w, h) {
    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#06060f');
    bg.addColorStop(0.6, '#0a0a18');
    bg.addColorStop(1, '#0d140d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Screen shake
    ctx.save();
    if (this.screenShake > 0.5) {
      ctx.translate(
        (Math.random() - 0.5) * this.screenShake,
        (Math.random() - 0.5) * this.screenShake
      );
    }

    // Ground line
    ctx.strokeStyle = rgba('#446644', 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    ctx.lineTo(w, this.groundY);
    ctx.stroke();

    // Ground gradient
    const groundGrad = ctx.createLinearGradient(0, this.groundY, 0, h);
    groundGrad.addColorStop(0, rgba('#112211', 0.3));
    groundGrad.addColorStop(1, rgba('#0a1a0a', 0.5));
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, this.groundY, w, h - this.groundY);

    // Render entities
    if (this.crystal && this.crystal.alive) this.crystal.render(ctx);
    for (const shard of this.shards) shard.render(ctx);
    for (const seed of this.seeds) seed.render(ctx);
    for (const plant of this.plants) plant.render(ctx);
    this.particles.render(ctx);

    ctx.restore();

    // HUD
    this._renderHUD(ctx, w, h);

    // Results overlay
    if (this.state === STATE_RESULTS) {
      this._renderResults(ctx, w, h);
    }
  }

  _renderHUD(ctx, w, h) {
    // Level name
    const type = CRYSTAL_TYPES[this.levelIndex];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba('#aabbcc', 0.6);
    ctx.font = `${Math.min(w * 0.035, 14)}px sans-serif`;
    ctx.fillText(`Level ${this.levelIndex + 1}: ${type.name}`, w / 2, 25);

    // Instruction
    if (this.state === STATE_READY) {
      const alpha = 0.4 + Math.sin(this.time * 3) * 0.2;
      ctx.fillStyle = rgba('#88aacc', alpha);
      ctx.font = `${Math.min(w * 0.04, 16)}px sans-serif`;
      ctx.fillText('Tap the crystal to shatter', w / 2, h * 0.88);
    }
  }

  _renderResults(ctx, w, h) {
    // Overlay
    ctx.fillStyle = rgba('#000000', this.resultAlpha * 0.6);
    ctx.fillRect(0, 0, w, h);

    const a = this.resultAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Score
    ctx.fillStyle = rgba('#ddeeff', a);
    ctx.font = `bold ${Math.min(w * 0.08, 32)}px 'Georgia', serif`;
    ctx.fillText(`Score: ${this.score}`, w / 2, h * 0.35);

    // Stars
    ctx.font = `${Math.min(w * 0.1, 40)}px sans-serif`;
    let starStr = '';
    for (let i = 0; i < 3; i++) starStr += i < this.stars ? '★' : '☆';
    ctx.fillStyle = rgba('#ffcc44', a);
    ctx.fillText(starStr, w / 2, h * 0.45);

    // Seeds info
    ctx.fillStyle = rgba('#88bbaa', a);
    ctx.font = `${Math.min(w * 0.035, 14)}px sans-serif`;
    ctx.fillText(`${this.seeds.length} seeds planted`, w / 2, h * 0.53);

    // Buttons
    const btnFont = `${Math.min(w * 0.04, 16)}px sans-serif`;
    const btnW = w * 0.5;
    const btnH = 36;

    // Retry
    this._drawButton(ctx, w / 2, h * 0.64, btnW, btnH, 'Retry', '#4488aa', a);
    // Next
    this._drawButton(ctx, w / 2, h * 0.74, btnW, btnH, 'Next Level', '#44aa66', a);
    // Back
    this._drawButton(ctx, w / 2, h * 0.84, btnW, btnH, 'Level Select', '#666688', a);
  }

  _drawButton(ctx, x, y, w, h, text, color, alpha) {
    ctx.fillStyle = rgba(color, alpha * 0.3);
    ctx.strokeStyle = rgba(color, alpha * 0.6);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rgba('#ddeeff', alpha);
    ctx.font = `${Math.min(w * 0.09, 16)}px sans-serif`;
    ctx.fillText(text, x, y);
  }
}
