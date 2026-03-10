import { Seed } from '../objects/seed.js';

export function spawnSeedsFromShards(shards, fractureProperties) {
  const seeds = [];
  for (const shard of shards) {
    if (shard.readyForSeed) {
      shard.seedSpawned = true;
      seeds.push(new Seed(
        shard.centroid.x,
        shard.centroid.y,
        fractureProperties
      ));
    }
  }
  return seeds;
}
