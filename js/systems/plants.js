import { Plant } from '../objects/plant.js';

export function spawnPlantFromSeed(seed) {
  return new Plant(seed.x, seed.y, seed.properties);
}
