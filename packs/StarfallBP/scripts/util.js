import { world, GameMode, EntityComponentTypes } from "@minecraft/server";
import { NIGHT_START, NIGHT_END } from "./config.js";

export function isNight() {
  const t = world.getTimeOfDay();
  return t >= NIGHT_START && t < NIGHT_END;
}

/** @param {import("@minecraft/server").Vector3} a @param {import("@minecraft/server").Vector3} b */
export function dist2(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
  return dx * dx + dy * dy + dz * dz;
}

export function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** @param {string} key @param {(string|number)[]} [withArgs] */
export function tr(key, withArgs) {
  return withArgs ? { translate: key, with: withArgs.map(String) } : { translate: key };
}

/**
 * Safe block lookup: undefined when the chunk is not loaded.
 * @param {import("@minecraft/server").Dimension} dim
 * @param {import("@minecraft/server").Vector3} loc
 */
export function blockAt(dim, loc) {
  try {
    return dim.getBlock(loc);
  } catch {
    return undefined;
  }
}

/** Spawn a particle, ignoring unloaded-chunk errors. */
export function particle(dim, id, loc, molang) {
  try {
    dim.spawnParticle(id, loc, molang);
  } catch {
    /* chunk not loaded */
  }
}

export function sound(dim, id, loc, volume = 1, pitch = 1) {
  try {
    dim.playSound(id, loc, { volume, pitch });
  } catch {
    /* ignore */
  }
}

/** @param {import("@minecraft/server").Player} player */
export function isCreative(player) {
  return player.getGameMode() === GameMode.Creative;
}

/**
 * Count items of a type in a player's inventory.
 * @param {import("@minecraft/server").Player} player @param {string} typeId
 */
export function countItem(player, typeId) {
  const inv = player.getComponent(EntityComponentTypes.Inventory)?.container;
  if (!inv) return 0;
  let n = 0;
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (it?.typeId === typeId) n += it.amount;
  }
  return n;
}

/**
 * Remove up to `amount` items of a type. Returns true if all were removed.
 * @param {import("@minecraft/server").Player} player @param {string} typeId @param {number} amount
 */
export function takeItem(player, typeId, amount) {
  const inv = player.getComponent(EntityComponentTypes.Inventory)?.container;
  if (!inv || countItem(player, typeId) < amount) return false;
  let left = amount;
  for (let i = 0; i < inv.size && left > 0; i++) {
    const it = inv.getItem(i);
    if (it?.typeId !== typeId) continue;
    if (it.amount > left) {
      it.amount -= left;
      inv.setItem(i, it);
      left = 0;
    } else {
      left -= it.amount;
      inv.setItem(i, undefined);
    }
  }
  return true;
}
