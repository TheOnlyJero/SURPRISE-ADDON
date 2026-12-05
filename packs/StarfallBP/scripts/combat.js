import { world, EntityDamageCause } from "@minecraft/server";
import { ID, PARTICLE } from "./config.js";
import { particle, sound } from "./util.js";

/** Shooting Stars burst on impact and hit Void Moths extra hard. */
export function initCombat() {
  world.afterEvents.projectileHitEntity.subscribe((e) => {
    if (e.projectile?.typeId !== ID.shootingStar) return;
    particle(e.dimension, PARTICLE.impact, e.location);
    sound(e.dimension, "starfall.star.collect", e.location, 0.8, 1.4);
    const hit = e.getEntityHit()?.entity;
    if (hit?.isValid && hit.typeId === ID.moth) {
      try {
        hit.applyDamage(8, { cause: EntityDamageCause.magic, damagingEntity: e.source });
      } catch {
        /* ignore */
      }
    }
  });
  world.afterEvents.projectileHitBlock.subscribe((e) => {
    if (e.projectile?.typeId !== ID.shootingStar) return;
    particle(e.dimension, PARTICLE.impact, e.location);
    sound(e.dimension, "starfall.star.collect", e.location, 0.6, 1.5);
  });
}
