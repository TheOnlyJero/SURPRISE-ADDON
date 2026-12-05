import { system, EntityComponentTypes } from "@minecraft/server";
import { ID, SOUND, PARTICLE } from "./config.js";
import { tr, particle, isCreative, countItem, takeItem } from "./util.js";
import { wearMainhand } from "./gear.js";

/** Ids of bolts fired by the Starcaller Staff (kept in memory: projectiles vanish on hit). */
export const staffBolts = new Set();

/** Starcaller Staff: fires a homing star bolt for one Stardust. */
export const starcallerStaff = {
  /** @param {import("@minecraft/server").ItemComponentUseEvent} e */
  onUse({ source }) {
    const player = source;
    if (!isCreative(player)) {
      if (countItem(player, ID.stardust) < 1) {
        player.onScreenDisplay.setActionBar(tr("starfall.msg.staff_empty"));
        return;
      }
      takeItem(player, ID.stardust, 1);
    }
    system.run(() => fire(player));
  },
};

function fire(player) {
  if (!player.isValid) return;
  const dir = player.getViewDirection();
  const head = player.getHeadLocation();
  const loc = { x: head.x + dir.x * 1.2, y: head.y + dir.y * 1.2 - 0.1, z: head.z + dir.z * 1.2 };
  let bolt;
  try {
    bolt = player.dimension.spawnEntity(ID.shootingStar, loc);
    const proj = bolt.getComponent(EntityComponentTypes.Projectile);
    if (proj) {
      proj.owner = player;
      proj.shoot({ x: dir.x * 2.0, y: dir.y * 2.0, z: dir.z * 2.0 });
    } else {
      bolt.applyImpulse({ x: dir.x * 2.0, y: dir.y * 2.0, z: dir.z * 2.0 });
    }
  } catch {
    return;
  }
  staffBolts.add(bolt.id);
  player.dimension.playSound(SOUND.staff, loc, { volume: 1, pitch: 0.9 + Math.random() * 0.2 });
  wearMainhand(player);
  home(bolt, player);
}

/** Steer the bolt toward the nearest hostile mob for up to two seconds. */
function home(bolt, owner) {
  let ticks = 0;
  const run = system.runInterval(() => {
    ticks++;
    if (!bolt.isValid || ticks > 40) {
      system.clearRun(run);
      if (!bolt.isValid) system.runTimeout(() => staffBolts.delete(bolt.id), 5);
      return;
    }
    const loc = bolt.location;
    particle(bolt.dimension, PARTICLE.glimmerDust, loc);
    const targets = bolt.dimension.getEntities({ location: loc, maxDistance: 12, families: ["monster"] });
    const t = targets.find((e) => e.id !== owner.id);
    if (!t) return;
    const v = bolt.getVelocity();
    const speed = Math.max(0.8, Math.hypot(v.x, v.y, v.z));
    const to = { x: t.location.x - loc.x, y: t.location.y + 0.8 - loc.y, z: t.location.z - loc.z };
    const d = Math.hypot(to.x, to.y, to.z) || 1;
    const k = 0.35; // turn rate
    const nv = { x: v.x * (1 - k) + (to.x / d) * speed * k, y: v.y * (1 - k) + (to.y / d) * speed * k, z: v.z * (1 - k) + (to.z / d) * speed * k };
    try {
      bolt.clearVelocity();
      bolt.applyImpulse(nv);
    } catch {
      /* ignore */
    }
  }, 1);
}
