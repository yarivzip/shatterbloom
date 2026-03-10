import { shatterPolygon } from '../utils/math.js';
import { Shard } from '../objects/shard.js';

export function shatterCrystal(crystal, tapX, tapY, force) {
  const cells = shatterPolygon(crystal.boundary, tapX, tapY, crystal.type.shards);
  const shards = cells.map(cell =>
    new Shard(cell.points, crystal.palette, tapX, tapY, force)
  );
  crystal.alive = false;
  return shards;
}

// Analyze the fracture pattern to determine seed properties
export function analyzeFracture(shards, tapX, tapY) {
  if (shards.length === 0) return { symmetry: 0.5, chaos: 0.5, shardCount: 0, hueShift: 0 };

  // Measure symmetry: how evenly distributed are shards around tap point
  const angles = shards.map(s => Math.atan2(s.centroid.y - tapY, s.centroid.x - tapX));
  angles.sort((a, b) => a - b);

  let angleDiffs = [];
  for (let i = 1; i < angles.length; i++) {
    angleDiffs.push(angles[i] - angles[i - 1]);
  }
  if (angles.length > 1) {
    angleDiffs.push((Math.PI * 2) - (angles[angles.length - 1] - angles[0]));
  }

  const idealDiff = (Math.PI * 2) / Math.max(1, shards.length);
  const variance = angleDiffs.reduce((sum, d) => sum + Math.pow(d - idealDiff, 2), 0) / Math.max(1, angleDiffs.length);
  const symmetry = Math.max(0, Math.min(1, 1 - variance * 2));

  // Chaos: variation in shard sizes
  const areas = shards.map(s => {
    let a = 0;
    const pts = s.points;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      a += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
    }
    return Math.abs(a) / 2;
  });
  const avgArea = areas.reduce((a, b) => a + b, 0) / areas.length;
  const areaVariance = areas.reduce((sum, a) => sum + Math.pow(a - avgArea, 2), 0) / areas.length;
  const chaos = Math.min(1, Math.sqrt(areaVariance) / Math.max(1, avgArea));

  // Hue shift based on tap position relative to center
  const hueShift = (tapX * 0.01 + tapY * 0.01 + shards.length * 0.3) % 3;

  return {
    symmetry,
    chaos,
    shardCount: shards.length,
    hueShift,
  };
}
