import { world, system, ItemStack } from "@minecraft/server";
import { ID, PARTICLE, SOUND, MOTH_EAT_SECONDS } from "./config.js";
import { getStars, saveStars } from "./store.js";
import { dist2, randRange, blockAt, particle, sound } from "./util.js";
import { unlock } from "./constellations.js";

const EAT_KEY = "starfall:eat";
const GORGED_KEY = "starfall:gorged";
const RUN_TICKS = 10;
/** Moths that ate stars: id -> {count, loc}. Kept in memory so death handling never reads an invalid entity. */
const gorgedMoths = new Map();

/**
 * Spawn a Void Moth some distance from a star, up in the air.
 * @param {import("@minecraft/server").Dimension} dim
 * @param {import("@minecraft/server").Vector3} c
 */
export function spawnMothNear(dim, c) {
  const a = Math.random() * Math.PI * 2;
  const loc = { x: c.x + Math.cos(a) * 14, y: c.y + randRange(6, 10), z: c.z + Math.sin(a) * 14 };
  try {
    dim.spawnEntity(ID.moth, loc);
    particle(dim, PARTICLE.mothDust, loc);
  } catch {
    /* not loaded */
  }
}

function nearestStar(loc, maxDist) {
  let best, bestD = maxDist * maxDist;
  for (const s of getStars()) {
    if (s.cool || s.kind === "comet") continue;
    const d = dist2(loc, { x: s.x + 0.5, y: s.y + 0.5, z: s.z + 0.5 });
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

function mothTick() {
  const dim = world.getDimension("overworld");
  const moths = dim.getEntities({ type: ID.moth });
  if (moths.length === 0) return;
  for (const m of moths) {
    const loc = m.location;
    const g = gorgedMoths.get(m.id);
    if (g) g.loc = loc;
    const star = nearestStar(loc, 28);
    if (!star) continue;
    // A player close by distracts the moth: it fights instead of feeding.
    if (dim.getPlayers({ location: loc, maxDistance: 6 }).length > 0) {
      m.setDynamicProperty(EAT_KEY, 0);
      continue;
    }
    const c = { x: star.x + 0.5, y: star.y + 0.8, z: star.z + 0.5 };
    const dx = c.x - loc.x, dy = c.y - loc.y, dz = c.z - loc.z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > 1.6) {
      const speed = Math.min(0.32, d * 0.08);
      try {
        m.clearVelocity();
        m.applyImpulse({ x: (dx / d) * speed, y: (dy / d) * speed, z: (dz / d) * speed });
      } catch {
        /* ignore */
      }
      continue;
    }
    // Feeding.
    try {
      m.clearVelocity();
    } catch {
      /* ignore */
    }
    const eaten = (/** @type {number} */ (m.getDynamicProperty(EAT_KEY) ?? 0)) + RUN_TICKS / 20;
    particle(dim, PARTICLE.mothDust, c);
    if (eaten < MOTH_EAT_SECONDS) {
      m.setDynamicProperty(EAT_KEY, eaten);
      continue;
    }
    m.setDynamicProperty(EAT_KEY, 0);
    const b = blockAt(dim, star);
    if (b?.typeId === ID.fallenStar) {
      b.setType("minecraft:air");
      sound(dim, SOUND.devour, c, 1.5, randRange(0.8, 1.0));
      particle(dim, PARTICLE.mothDust, c);
      const count = (/** @type {number} */ (m.getDynamicProperty(GORGED_KEY) ?? 0)) + 1;
      m.setDynamicProperty(GORGED_KEY, count);
      gorgedMoths.set(m.id, { count, loc });
    }
    const stars = getStars();
    const i = stars.indexOf(star);
    if (i >= 0) {
      stars.splice(i, 1);
      saveStars();
    }
  }
}

export function initMoths() {
  system.runInterval(mothTick, RUN_TICKS);

  // A moth that ate stars gives them back, shard by shard.
  world.afterEvents.entityDie.subscribe(
    (e) => {
      const m = e.deadEntity;
      const killer = e.damageSource?.damagingEntity;
      if (killer?.typeId === "minecraft:player") unlock(/** @type {any} */ (killer), "moth_slayer");
      const mem = gorgedMoths.get(m.id);
      gorgedMoths.delete(m.id);
      let gorged = mem?.count ?? 0;
      let loc = mem?.loc;
      try {
        // Also read the saved count, in case the world was reloaded since it ate.
        gorged = Math.max(gorged, /** @type {number} */ (m.getDynamicProperty(GORGED_KEY) ?? 0));
        loc = m.location;
      } catch {
        /* entity already gone: use the remembered values */
      }
      if (gorged <= 0 || !loc) return;
      const dim = world.getDimension("overworld");
      try {
        dim.spawnItem(new ItemStack(ID.starShard, Math.min(8, gorged * 2)), loc);
        particle(dim, PARTICLE.wish, loc);
      } catch {
        /* ignore */
      }
    },
    { entityTypes: [ID.moth] }
  );
}
