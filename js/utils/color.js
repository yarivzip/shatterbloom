// Crystal color palettes for different level types
export const PALETTES = {
  glass:    { base: '#88ccee', light: '#ccefff', dark: '#3388aa', glow: '#aaddff' },
  amethyst: { base: '#9966cc', light: '#ccaaff', dark: '#553388', glow: '#bb88ff' },
  ruby:     { base: '#cc3355', light: '#ff6688', dark: '#882233', glow: '#ff4466' },
  emerald:  { base: '#33cc77', light: '#66ffaa', dark: '#228855', glow: '#44ff88' },
  gold:     { base: '#ccaa33', light: '#ffdd66', dark: '#886611', glow: '#ffcc44' },
  ice:      { base: '#aaddff', light: '#ddeeff', dark: '#5588cc', glow: '#bbddff' },
  obsidian: { base: '#334455', light: '#556677', dark: '#112233', glow: '#4466aa' },
  prism:    { base: '#ff66aa', light: '#ffaacc', dark: '#cc3377', glow: '#ff88bb' },
  opal:     { base: '#eeddcc', light: '#fff5ee', dark: '#aa9988', glow: '#ffeedd' },
  diamond:  { base: '#ddeeff', light: '#ffffff', dark: '#99bbdd', glow: '#eef5ff' },
};

export const PALETTE_NAMES = Object.keys(PALETTES);

export function getPalette(name) {
  return PALETTES[name] || PALETTES.glass;
}

export function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(c => Math.round(c).toString(16).padStart(2, '0')).join('');
}

export function lerpColor(hex1, hex2, t) {
  const a = hexToRgb(hex1), b = hexToRgb(hex2);
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

export function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Generate plant colors from seed properties
export function plantColors(hueShift) {
  const h = (120 + hueShift * 60) % 360;
  return {
    stem: `hsl(${h}, 50%, 30%)`,
    leaf: `hsl(${h}, 60%, 40%)`,
    flower: `hsl(${(h + 180) % 360}, 70%, 60%)`,
    petal: `hsl(${(h + 200) % 360}, 80%, 70%)`,
    center: `hsl(${(h + 40) % 360}, 90%, 50%)`,
  };
}

// Garden background gradient
export function gardenGradient(ctx, width, height) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#0a0a1a');
  grad.addColorStop(0.4, '#0f1528');
  grad.addColorStop(0.7, '#1a2a1a');
  grad.addColorStop(1, '#0d1a0d');
  return grad;
}
