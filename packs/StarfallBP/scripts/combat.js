import { world, EntityDamageCause } from "@minecraft/server";
import { ID, PARTICLE } from "./config.js";
import { particle, sound } from "./util.js";
import { staffBolts } from "./staff.js";

/** Shooting Stars burst on impact and hit Void Moths extra hard. */
export function initCombat() {
  world.afterEvents.projectileHitEntity.subscribe((e) => {
    if (e.projectile?.typeId !== ID.shootingStar) return;
    particle(e.dimension, PARTICLE.impact, e.location);
    sound(e.dimension, "starfall.star.collect", e.location, 0.8, 1.4);
    const hit = e.getEntityHit()?.entity;
    if (!hit?.isValid) return;
    // Void creatures take extra damage; staff bolts hit harder against everything.
    let bonus = hit.typeId === ID.moth || hit.typeId === ID.matriarch ? 8 : 0;
    if (staffBolts.has(e.projectile.id)) bonus += 5;
    if (bonus > 0) {
      try {
        hit.applyDamage(bonus, { cause: EntityDamageCause.magic, damagingEntity: e.source });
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
