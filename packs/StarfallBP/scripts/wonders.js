import { world, system } from "@minecraft/server";
import { PARTICLE, SOUND } from "./config.js";
import { getState } from "./store.js";
import { dropStar, pickLanding } from "./stars.js";
import { unlock } from "./constellations.js";
import { isNight, tr, particle, sound } from "./util.js";

const SCOPE_KEY = "starfall:scope_day";

/** Telescope: read the moon, and once per night spot a star about to fall. */
export const telescope = {
  /** @param {import("@minecraft/server").BlockComponentPlayerInteractEvent} e */
  onPlayerInteract({ block, player }) {
    if (!player) return;
    const loc = block.center();
    system.run(() => {
      if (!player.isValid) return;
      unlock(player, "astronomer");
      const phase = world.getMoonPhase();
      const st = getState();
      player.sendMessage({ rawtext: [tr("starfall.scope.moon"), { text: " " }, tr(`starfall.moon.${phase}`)] });
      if (!isNight()) {
        player.sendMessage(tr(phase === 4 ? "starfall.scope.day_shower" : "starfall.scope.day"));
        return;
      }
      if (st.shower) player.sendMessage(tr("starfall.scope.shower"));
      if (player.dimension.id !== "minecraft:overworld") return;
      const day = world.getDay();
      if (player.getDynamicProperty(SCOPE_KEY) === day) {
        player.sendMessage(tr("starfall.scope.used"));
        return;
      }
      const land = pickLanding(player);
      if (!land) {
        player.sendMessage(tr("starfall.scope.cloudy"));
        return;
      }
      player.setDynamicProperty(SCOPE_KEY, day);
      player.sendMessage(tr("starfall.scope.spotted"));
      sound(block.dimension, SOUND.collect, loc, 0.8, 0.8);
      particle(block.dimension, PARTICLE.glimmerDust, { x: loc.x, y: loc.y + 0.6, z: loc.z });
      system.runTimeout(() => dropStar(land), 60);
    });
  },
};

/** Comet Cookie: a quick burst of speed. */
export const cometCookie = {
  /** @param {import("@minecraft/server").ItemComponentConsumeEvent} e */
  onConsume({ source }) {
    source.addEffect("speed", 20 * 20, { amplifier: 0 });
  },
};

/** Starlight Tonic: see in the dark, heal a little, shake off darkness. */
export const starlightTonic = {
  /** @param {import("@minecraft/server").ItemComponentConsumeEvent} e */
  onConsume({ source }) {
    source.removeEffect("darkness");
    source.removeEffect("blindness");
    source.addEffect("night_vision", 20 * 180, { amplifier: 0 });
    source.addEffect("regeneration", 20 * 8, { amplifier: 0 });
    particle(source.dimension, PARTICLE.glimmerDust, { x: source.location.x, y: source.location.y + 1, z: source.location.z });
  },
};
