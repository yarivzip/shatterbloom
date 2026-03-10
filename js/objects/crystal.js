import { getPalette, rgba } from '../utils/color.js';
import { rand, randAngle } from '../utils/math.js';

// Level crystal definitions
export const CRYSTAL_TYPES = [
  { name: 'Glass Orb',       palette: 'glass',    sides: 24, size: 80,  shards: 8,  shape: 'circle' },
  { name: 'Frozen Star',     palette: 'ice',      sides: 5,  size: 90,  shards: 10, shape: 'star' },
  { name: 'Amethyst Prism',  palette: 'amethyst', sides: 6,  size: 85,  shards: 9,  shape: 'polygon' },
  { name: 'Ruby Heart',      palette: 'ruby',     sides: 20, size: 75,  shards: 7,  shape: 'circle' },
  { name: 'Emerald Shard',   palette: 'emerald',  sides: 4,  size: 95,  shards: 11, shape: 'polygon' },
  { name: 'Gold Nugget',     palette: 'gold',     sides: 7,  size: 70,  shards: 8,  shape: 'polygon' },
  { name: 'Obsidian Cube',   palette: 'obsidian', sides: 4,  size: 90,  shards: 12, shape: 'polygon' },
  { name: 'Prismatic Gem',   palette: 'prism',    sides: 8,  size: 80,  shards: 10, shape: 'polygon' },
  { name: 'Opal Sphere',     palette: 'opal',     sides: 24, size: 85,  shards: 9,  shape: 'circle' },
  { name: 'Diamond Lattice', palette: 'diamond',  sides: 12, size: 100, shards: 14, shape: 'polygon' },
];

export class Crystal {
  constructor(x, y, typeIndex) {
    const type = CRYSTAL_TYPES[typeIndex] || CRYSTAL_TYPES[0];
    this.x = x;
    this.y = y;
    this.type = type;
    this.palette = getPalette(type.palette);
    this.size = type.size;
    this.rotation = 0;
    this.rotationSpeed = rand(-0.3, 0.3);
    this.pulsePhase = rand(0, Math.PI * 2);
    this.alive = true;
    this.boundary = this._generateBoundary();
  }

  _generateBoundary() {
    const { sides, size, shape } = this.type;
    const points = [];

    if (shape === 'star') {
      for (let i = 0; i < sides * 2; i++) {
        const angle = (i * Math.PI) / sides - Math.PI / 2;
        const r = i % 2 === 0 ? size : size * 0.45;
        points.push({
          x: this.x + Math.cos(angle) * r,
          y: this.y + Math.sin(angle) * r,
        });
      }
    } else if (shape === 'circle') {
      for (let i = 0; i < sides; i++) {
        const angle = (i * Math.PI * 2) / sides;
        points.push({
          x: this.x + Math.cos(angle) * size,
          y: this.y + Math.sin(angle) * size,
        });
      }
    } else {
      for (let i = 0; i < sides; i++) {
        const angle = (i * Math.PI * 2) / sides - Math.PI / 2;
        const r = size + rand(-5, 5);
        points.push({
          x: this.x + Math.cos(angle) * r,
          y: this.y + Math.sin(angle) * r,
        });
      }
    }
    return points;
  }

  containsPoint(px, py) {
    // Ray casting point-in-polygon
    const pts = this.boundary;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x, yi = pts[i].y;
      const xj = pts[j].x, yj = pts[j].y;
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  update(dt) {
    this.rotation += this.rotationSpeed * dt;
    this.pulsePhase += dt * 2;
  }

  render(ctx) {
    if (!this.alive) return;
    const pulse = 1 + Math.sin(this.pulsePhase) * 0.02;
    const { base, light, dark, glow } = this.palette;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.scale(pulse, pulse);
    ctx.translate(-this.x, -this.y);

    // Glow
    ctx.shadowColor = glow;
    ctx.shadowBlur = 20 + Math.sin(this.pulsePhase) * 8;

    // Fill
    const grad = ctx.createRadialGradient(
      this.x - this.size * 0.3, this.y - this.size * 0.3, 0,
      this.x, this.y, this.size
    );
    grad.addColorStop(0, light);
    grad.addColorStop(0.6, base);
    grad.addColorStop(1, dark);

    ctx.beginPath();
    const pts = this.boundary;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Edge highlight
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(light, 0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner facet lines
    ctx.strokeStyle = rgba(light, 0.15);
    ctx.lineWidth = 0.5;
    for (let i = 0; i < pts.length; i += 2) {
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }

    ctx.restore();
  }
}
