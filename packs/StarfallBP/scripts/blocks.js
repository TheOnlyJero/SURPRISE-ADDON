import { system, EquipmentSlot, EntityComponentTypes } from "@minecraft/server";
import { ID, PARTICLE, SOUND } from "./config.js";
import { isNight, randRange, particle, sound, isCreative } from "./util.js";
import { removeStar } from "./store.js";
import { starCollected } from "./stars.js";
import { growBloom } from "./glimmers.js";
import { openAltar } from "./altar.js";
import { unlock } from "./constellations.js";
import { telescope } from "./wonders.js";

/** Starblooms only grow at night, under open sky. Stardust feeds them by hand. */
const starbloomComponent = {
  /** @param {import("@minecraft/server").BlockComponentRandomTickEvent} e */
  onRandomTick({ block, dimension }) {
    if (!isNight()) return;
    if (dimension.getSkyLightLevel(block.above() ?? block) < 13) return;
    if (Math.random() < 0.5 && growBloom(block)) {
      particle(dimension, PARTICLE.glimmerDust, block.center());
    }
  },
  /** @param {import("@minecraft/server").BlockComponentPlayerInteractEvent} e */
  onPlayerInteract({ block, dimension, player }) {
    if (!player) return;
    const slot = player.getComponent(EntityComponentTypes.Equippable)?.getEquipmentSlot(EquipmentSlot.Mainhand);
    if (!slot || slot.typeId !== ID.stardust) return;
    if (!growBloom(block)) return;
    if (!isCreative(player)) {
      if (slot.amount > 1) slot.amount--;
      else slot.setItem(undefined);
    }
    const c = block.center();
    particle(dimension, PARTICLE.glimmerDust, c);
    sound(dimension, SOUND.bloom, c, 0.8, randRange(0.9, 1.2));
  },
};

const fallenStarComponent = {
  /** @param {import("@minecraft/server").BlockComponentPlayerBreakEvent} e */
  onPlayerBreak({ block, dimension, player }) {
    removeStar(block.location);
    starCollected(dimension, block.center());
    if (player) unlock(player, "first_star");
  },
};

const cometCoreComponent = {
  /** @param {import("@minecraft/server").BlockComponentPlayerBreakEvent} e */
  onPlayerBreak({ block, dimension, player }) {
    removeStar(block.location);
    const c = block.center();
    starCollected(dimension, c);
    particle(dimension, PARTICLE.impact, c);
    if (player) unlock(player, "comet_chaser");
  },
};

const altarComponent = {
  /** @param {import("@minecraft/server").BlockComponentPlayerInteractEvent} e */
  onPlayerInteract({ block, player }) {
    if (!player) return;
    const loc = block.center();
    const dim = block.dimension;
    // Open the form on the next tick, outside the interaction callback.
    system.run(() => openAltar(player, dim, loc));
  },
};

export function registerBlockComponents(registry) {
  registry.registerCustomComponent("starfall:starbloom", starbloomComponent);
  registry.registerCustomComponent("starfall:fallen_star", fallenStarComponent);
  registry.registerCustomComponent("starfall:wishing_altar", altarComponent);
  registry.registerCustomComponent("starfall:comet_core", cometCoreComponent);
  registry.registerCustomComponent("starfall:telescope", telescope);
}
