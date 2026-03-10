import { CRYSTAL_TYPES } from '../objects/crystal.js';

export const LEVELS = CRYSTAL_TYPES.map((type, i) => ({
  index: i,
  name: type.name,
  palette: type.palette,
  unlockStars: i * 2, // stars needed to unlock
}));

export function calculateScore(fractureProps, shardCount) {
  const { symmetry, chaos } = fractureProps;

  // Base score from shard count
  let score = shardCount * 100;

  // Symmetry bonus
  if (symmetry > 0.7) score += Math.round(symmetry * 500);

  // Chaos bonus (different from symmetry — rewards variety)
  if (chaos > 0.3 && chaos < 0.7) score += 300; // "controlled chaos" bonus

  // Artistry bonus for interesting fractures
  if (shardCount >= 8 && symmetry > 0.5) score += 200;

  return score;
}

export function scoreToStars(score) {
  if (score >= 2000) return 3;
  if (score >= 1200) return 2;
  if (score >= 500) return 1;
  return 0;
}

export function getTotalStars(levelStars) {
  return Object.values(levelStars).reduce((a, b) => a + b, 0);
}

export function isLevelUnlocked(levelIndex, progress) {
  if (levelIndex === 0) return true;
  return levelIndex <= progress.highestUnlocked;
}
