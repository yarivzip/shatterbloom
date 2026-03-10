export function dist(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function rand(min = 0, max = 1) {
  return Math.random() * (max - min) + min;
}

export function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

export function randAngle() {
  return Math.random() * Math.PI * 2;
}

export function normalize(x, y) {
  const len = Math.sqrt(x * x + y * y) || 1;
  return { x: x / len, y: y / len };
}

export function polygonArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area) / 2;
}

export function polygonCentroid(points) {
  let cx = 0, cy = 0;
  for (const p of points) { cx += p.x; cy += p.y; }
  return { x: cx / points.length, y: cy / points.length };
}

// Generate Voronoi-like fracture points around a tap location
export function generateFracturePoints(tapX, tapY, radius, count) {
  const points = [{ x: tapX, y: tapY }];
  for (let i = 0; i < count; i++) {
    const angle = randAngle();
    const r = rand(radius * 0.2, radius);
    points.push({
      x: tapX + Math.cos(angle) * r,
      y: tapY + Math.sin(angle) * r,
    });
  }
  return points;
}

// Simple polygon clipping: clip subject polygon to a half-plane defined by line (a→b), keeping left side
export function clipPolygonByLine(polygon, a, b) {
  if (polygon.length < 3) return polygon;
  const output = [];
  const nx = b.y - a.y, ny = a.x - b.x;

  for (let i = 0; i < polygon.length; i++) {
    const current = polygon[i];
    const next = polygon[(i + 1) % polygon.length];
    const dc = (current.x - a.x) * nx + (current.y - a.y) * ny;
    const dn = (next.x - a.x) * nx + (next.y - a.y) * ny;

    if (dc >= 0) output.push(current);
    if ((dc >= 0) !== (dn >= 0)) {
      const t = dc / (dc - dn);
      output.push({
        x: current.x + t * (next.x - current.x),
        y: current.y + t * (next.y - current.y),
      });
    }
  }
  return output;
}

// Compute Voronoi cell for siteIndex within polygon boundary
export function voronoiCell(sites, siteIndex, boundary) {
  let cell = [...boundary];
  const site = sites[siteIndex];

  for (let i = 0; i < sites.length; i++) {
    if (i === siteIndex) continue;
    const other = sites[i];
    // Bisector midpoint and perpendicular
    const mx = (site.x + other.x) / 2;
    const my = (site.y + other.y) / 2;
    const dx = other.x - site.x;
    const dy = other.y - site.y;
    // Points on the bisector line
    const la = { x: mx - dy, y: my + dx };
    const lb = { x: mx + dy, y: my - dx };
    cell = clipPolygonByLine(cell, la, lb);
    if (cell.length < 3) return [];
  }
  return cell;
}

// Generate shatter polygons from a shape boundary using Voronoi
export function shatterPolygon(boundary, tapX, tapY, shardCount = 8) {
  const sites = generateFracturePoints(tapX, tapY, 80, shardCount - 1);
  const cells = [];

  for (let i = 0; i < sites.length; i++) {
    const cell = voronoiCell(sites, i, boundary);
    if (cell.length >= 3 && polygonArea(cell) > 20) {
      cells.push({ points: cell, site: sites[i] });
    }
  }
  return cells;
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOutElastic(t) {
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
}
