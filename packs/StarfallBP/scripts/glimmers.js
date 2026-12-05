import { world, system, ItemStack } from "@minecraft/server";
import { ID, PARTICLE, SOUND } from "./config.js";
import { randRange, blockAt, particle, sound } from "./util.js";

/**
 * Spawn wild Glimmers around a freshly fallen star.
 * @param {import("@minecraft/server").Dimension} dim
 * @param {import("@minecraft/server").Vector3} c
 * @param {number} count
 */
export function spawnWildGlimmers(dim, c, count) {
  for (let i = 0; i < count; i++) {
    const loc = { x: c.x + randRange(-2, 2), y: c.y + randRange(1, 2.5), z: c.z + randRange(-2, 2) };
    try {
      dim.spawnEntity(ID.glimmer, loc);
      particle(dim, PARTICLE.glimmerDust, loc);
    } catch {
      /* chunk not loaded */
    }
  }
}

/** At dawn, wild Glimmers drift back to the sky. */
export function releaseWildGlimmers() {
  const dim = world.getDimension("overworld");
  for (const g of dim.getEntities({ type: ID.glimmer, families: ["glimmer_wild"] })) {
    const loc = g.location;
    particle(dim, PARTICLE.wish, loc);
    try {
      g.remove();
    } catch {
      /* already gone */
    }
  }
}

/** Grow one stage of a Starbloom at `b`. Returns true if it grew. */
export function growBloom(b) {
  if (b?.typeId !== ID.starbloom) return false;
  const g = /** @type {number} */ (b.permutation.getState("starfall:growth") ?? 3);
  if (g >= 3) return false;
  b.setPermutation(b.permutation.withState("starfall:growth", g + 1));
  return true;
}

/** Tamed Glimmers tend Starblooms and now and then shed a pinch of Stardust. */
function tendGardens() {
  const dim = world.getDimension("overworld");
  for (const g of dim.getEntities({ type: ID.glimmer, families: ["glimmer_tame"] })) {
    const o = g.location;
    // Check a few random spots within 4 blocks instead of scanning the whole cube.
    for (let k = 0; k < 8; k++) {
      const b = blockAt(dim, {
        x: Math.floor(o.x + randRange(-4, 5)),
        y: Math.floor(o.y + randRange(-3, 2)),
        z: Math.floor(o.z + randRange(-4, 5)),
      });
      if (b?.typeId === ID.starbloom && Math.random() < 0.35 && growBloom(b)) {
        const c = b.center();
        particle(dim, PARTICLE.glimmerDust, c);
        sound(dim, SOUND.bloom, c, 0.6, randRange(1.1, 1.4));
        break;
      }
    }
    if (Math.random() < 1 / 120) {
      try {
        dim.spawnItem(new ItemStack(ID.stardust, 1), o);
        particle(dim, PARTICLE.glimmerDust, o);
      } catch {
        /* ignore */
      }
    }
  }
}

export function initGlimmers() {
  system.runInterval(tendGardens, 40);
}
