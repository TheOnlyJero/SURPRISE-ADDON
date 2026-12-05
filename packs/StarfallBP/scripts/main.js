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

system.beforeEvents.startup.subscribe(({ blockComponentRegistry, itemComponentRegistry }) => {
  registerBlockComponents(blockComponentRegistry);
  itemComponentRegistry.registerCustomComponent("starfall:star_journal", {
    onUse({ source }) {
      system.run(() => openJournal(source));
    },
  });
});

world.afterEvents.worldLoad.subscribe(() => {
  initStars();
  initGlimmers();
  initMoths();
  initCompass();
  initCombat();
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
