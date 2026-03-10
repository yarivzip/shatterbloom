import { plantColors } from '../utils/color.js';
import { rand, easeOutElastic } from '../utils/math.js';

export class Plant {
  constructor(x, y, properties) {
    this.x = x;
    this.y = y;
    this.properties = properties;
    this.colors = plantColors(properties.hueShift);
    this.age = 0;
    this.growthDuration = 2 + rand(0, 1.5);
    this.grown = false;
    this.structure = this._generateStructure();
    this.swayPhase = rand(0, Math.PI * 2);
  }

  _generateStructure() {
    const { symmetry, chaos, shardCount } = this.properties;
    const type = symmetry > 0.6 ? 'flower' : chaos > 0.5 ? 'vine' : 'fern';

    if (type === 'flower') {
      const petals = Math.max(3, Math.round(shardCount * 0.8));
      const petalSize = 10 + symmetry * 15;
      const stemHeight = 40 + rand(0, 30);
      return { type, petals, petalSize, stemHeight, leaves: randInt(1, 3) };
    } else if (type === 'vine') {
      const segments = 4 + Math.round(chaos * 6);
      const curliness = chaos * 2;
      return { type, segments, curliness, maxHeight: 60 + rand(0, 40) };
    } else {
      const branches = 3 + Math.round(shardCount * 0.5);
      const leafSize = 8 + rand(0, 8);
      const height = 35 + rand(0, 25);
      return { type, branches, leafSize, height };
    }
  }

  get growth() {
    return Math.min(1, this.age / this.growthDuration);
  }

  update(dt) {
    this.age += dt;
    this.swayPhase += dt * 1.5;
    if (this.growth >= 1) this.grown = true;
  }

  render(ctx) {
    const g = easeOutElastic(this.growth);
    if (g <= 0) return;

    ctx.save();
    const sway = Math.sin(this.swayPhase) * 2 * g;
    ctx.translate(this.x + sway, this.y);

    const { type } = this.structure;
    if (type === 'flower') this._renderFlower(ctx, g);
    else if (type === 'vine') this._renderVine(ctx, g);
    else this._renderFern(ctx, g);

    ctx.restore();
  }

  _renderFlower(ctx, g) {
    const { petals, petalSize, stemHeight, leaves } = this.structure;
    const { stem, leaf, flower, petal, center } = this.colors;
    const h = stemHeight * g;

    // Stem
    ctx.strokeStyle = stem;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -h * 0.5, 0, -h);
    ctx.stroke();

    // Leaves on stem
    for (let i = 0; i < leaves; i++) {
      const ly = -h * (0.3 + i * 0.25);
      const dir = i % 2 === 0 ? 1 : -1;
      const lsize = 8 * g;
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.quadraticCurveTo(dir * lsize, ly - lsize * 0.5, dir * lsize * 0.3, ly - lsize);
      ctx.quadraticCurveTo(0, ly - lsize * 0.3, 0, ly);
      ctx.fill();
    }

    // Petals
    const ps = petalSize * g;
    for (let i = 0; i < petals; i++) {
      const angle = (i * Math.PI * 2) / petals;
      ctx.fillStyle = i % 2 === 0 ? flower : petal;
      ctx.beginPath();
      const px = Math.cos(angle) * ps;
      const py = -h + Math.sin(angle) * ps;
      ctx.moveTo(0, -h);
      ctx.quadraticCurveTo(
        px * 0.7, py - ps * 0.3,
        px, py
      );
      ctx.quadraticCurveTo(
        px * 0.7, py + ps * 0.3,
        0, -h
      );
      ctx.fill();
    }

    // Center
    ctx.fillStyle = center;
    ctx.beginPath();
    ctx.arc(0, -h, ps * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderVine(ctx, g) {
    const { segments, curliness, maxHeight } = this.structure;
    const { stem, leaf } = this.colors;
    const segs = Math.ceil(segments * g);

    ctx.strokeStyle = stem;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);

    let cx = 0, cy = 0;
    for (let i = 0; i < segs; i++) {
      const segH = (maxHeight / segments) * g;
      const curl = Math.sin(i * curliness) * 15;
      cx += curl;
      cy -= segH;
      ctx.quadraticCurveTo(cx + curl * 0.5, cy + segH * 0.5, cx, cy);

      // Leaf at each segment
      if (i % 2 === 0) {
        const dir = curl > 0 ? 1 : -1;
        ctx.fillStyle = leaf;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * 8, -5, dir * 12, 0);
        ctx.quadraticCurveTo(dir * 8, 5, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.stroke();
  }

  _renderFern(ctx, g) {
    const { branches, leafSize, height } = this.structure;
    const { stem, leaf, flower } = this.colors;
    const h = height * g;

    // Main stem
    ctx.strokeStyle = stem;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -h);
    ctx.stroke();

    // Fronds
    const branchCount = Math.ceil(branches * g);
    for (let i = 0; i < branchCount; i++) {
      const t = (i + 1) / branches;
      const by = -h * t;
      const dir = i % 2 === 0 ? 1 : -1;
      const blen = leafSize * (1 - t * 0.5) * g;

      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.quadraticCurveTo(dir * blen, by - blen * 0.4, dir * blen * 1.2, by - blen * 0.1);
      ctx.quadraticCurveTo(dir * blen * 0.8, by + blen * 0.2, 0, by);
      ctx.fill();
    }

    // Tip decoration
    if (g > 0.8) {
      ctx.fillStyle = flower;
      ctx.beginPath();
      ctx.arc(0, -h, 3 * g, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Serialize for localStorage
  toJSON() {
    return {
      x: this.x,
      y: this.y,
      properties: this.properties,
    };
  }

  static fromJSON(data) {
    const p = new Plant(data.x, data.y, data.properties);
    p.age = p.growthDuration + 1; // already grown
    p.grown = true;
    return p;
  }
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
