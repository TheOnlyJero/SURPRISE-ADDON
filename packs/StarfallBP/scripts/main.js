// Starfall — entry point.
import { world, system, ItemStack } from "@minecraft/server";
import { ID } from "./config.js";
import { tr } from "./util.js";
import { initStars } from "./stars.js";
import { initGlimmers } from "./glimmers.js";
import { initMoths } from "./moths.js";
import { initCompass } from "./compass.js";
import { initCombat } from "./combat.js";
import { openJournal } from "./journal.js";
import { registerBlockComponents } from "./blocks.js";
import { initComets } from "./comets.js";
import { initMatriarch } from "./matriarch.js";
import { initGear, nightBlade, starPick } from "./gear.js";
import { starcallerStaff } from "./staff.js";
import { cometCookie, starlightTonic } from "./wonders.js";
import { unlock, unlockAll } from "./constellations.js";
import { hooks } from "./stars.js";

system.beforeEvents.startup.subscribe(({ blockComponentRegistry, itemComponentRegistry }) => {
  registerBlockComponents(blockComponentRegistry);
  itemComponentRegistry.registerCustomComponent("starfall:star_journal", {
    onUse({ source }) {
      system.run(() => openJournal(source));
    },
  });
  itemComponentRegistry.registerCustomComponent("starfall:night_blade", nightBlade);
  itemComponentRegistry.registerCustomComponent("starfall:star_pick", starPick);
  itemComponentRegistry.registerCustomComponent("starfall:starcaller_staff", starcallerStaff);
  itemComponentRegistry.registerCustomComponent("starfall:comet_cookie", cometCookie);
  itemComponentRegistry.registerCustomComponent("starfall:starlight_tonic", starlightTonic);
});

world.afterEvents.worldLoad.subscribe(() => {
  initStars();
  initGlimmers();
  initMoths();
  initCompass();
  initCombat();
  initComets();
  initMatriarch();
  initGear();
  hooks.shower.push(() => unlockAll("shower_witness"));

  // Harvesting a ripe Starbloom.
  world.afterEvents.playerBreakBlock.subscribe(({ player, brokenBlockPermutation }) => {
    if (brokenBlockPermutation.type.id !== ID.starbloom) return;
    if (/** @type {any} */ (brokenBlockPermutation).getState("starfall:growth") === 3) unlock(player, "gardener");
  });

  // Taming a Glimmer: credit the closest player.
  world.afterEvents.dataDrivenEntityTrigger.subscribe(
    ({ entity, eventId }) => {
      if (eventId !== "starfall:on_tame") return;
      const near = entity.dimension.getPlayers({ location: entity.location, maxDistance: 8, closest: 1 })[0];
      if (near) unlock(near, "tamer");
    },
    { entityTypes: [ID.glimmer] }
  );
});

// First join: hand over the Star Journal.
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn || player.getDynamicProperty("starfall:welcomed")) return;
  player.setDynamicProperty("starfall:welcomed", true);
  system.runTimeout(() => {
    if (!player.isValid) return;
    player.dimension.spawnItem(new ItemStack(ID.journal, 1), player.location);
    player.sendMessage(tr("starfall.msg.welcome"));
  }, 60);
});
