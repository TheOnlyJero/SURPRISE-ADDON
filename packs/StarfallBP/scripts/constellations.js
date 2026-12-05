import { world, ItemStack } from "@minecraft/server";
import { ID, SOUND } from "./config.js";
import { tr } from "./util.js";

/**
 * Constellations: Starfall's achievements. Each one lights a star in the
 * player's Star Journal and gives a small reward; all ten give an Astral Core.
 */
export const CONSTELLATIONS = [
  "first_star", "tamer", "gardener", "moth_slayer", "wisher",
  "astronomer", "shower_witness", "comet_chaser", "starsmith", "matriarch_bane",
];
const KEY = "starfall:constellations";

/** @param {import("@minecraft/server").Player} player @returns {string[]} */
export function unlocked(player) {
  try {
    const raw = player.getDynamicProperty(KEY);
    return typeof raw === "string" ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** @param {import("@minecraft/server").Player} player @param {string} id */
export function unlock(player, id) {
  if (!player?.isValid || !CONSTELLATIONS.includes(id)) return;
  const have = unlocked(player);
  if (have.includes(id)) return;
  have.push(id);
  player.setDynamicProperty(KEY, JSON.stringify(have));
  player.onScreenDisplay.setTitle(tr("starfall.const.toast"), {
    subtitle: tr(`starfall.const.${id}`),
    fadeInDuration: 10,
    stayDuration: 50,
    fadeOutDuration: 15,
  });
  player.playSound(SOUND.constellation, { volume: 1 });
  player.sendMessage({ rawtext: [tr("starfall.const.unlocked"), { text: " " }, tr(`starfall.const.${id}`), { text: " §7(" + have.length + "/" + CONSTELLATIONS.length + ")" }] });
  try {
    player.dimension.spawnItem(new ItemStack(ID.stardust, 3), player.location);
    if (have.length === CONSTELLATIONS.length) {
      player.dimension.spawnItem(new ItemStack(ID.astralCore, 1), player.location);
      player.sendMessage(tr("starfall.const.all"));
    }
  } catch {
    /* ignore */
  }
}

/** Unlock for every player within `radius` of a location. */
export function unlockNear(dim, loc, radius, id) {
  for (const p of dim.getPlayers({ location: loc, maxDistance: radius })) unlock(p, id);
}

export function unlockAll(id) {
  for (const p of world.getAllPlayers()) unlock(p, id);
}
