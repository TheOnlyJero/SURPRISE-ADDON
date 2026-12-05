import { world, BlockStates, WeatherType } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { ID, PARTICLE, SOUND } from "./config.js";
import { getState, saveState } from "./store.js";
import { startShowerNow } from "./stars.js";
import { unlock } from "./constellations.js";
import { isNight, tr, blockAt, particle, sound, isCreative, countItem, takeItem } from "./util.js";

const ICON = "textures/items/starfall/";

/**
 * @typedef {{id:string, cost:number, icon:string,
 *   grant:(p:import("@minecraft/server").Player, dim:import("@minecraft/server").Dimension, at:import("@minecraft/server").Vector3)=>boolean}} Wish
 */

/** @type {Wish[]} */
const WISHES = [
  {
    id: "night_owl",
    cost: 2,
    icon: "star_shard",
    grant(p) {
      p.addEffect("night_vision", 20 * 60 * 12, { showParticles: false });
      return true;
    },
  },
  {
    id: "swift",
    cost: 3,
    icon: "stardust",
    grant(p) {
      p.addEffect("speed", 20 * 60 * 6, { amplifier: 1, showParticles: false });
      p.addEffect("jump_boost", 20 * 60 * 6, { amplifier: 1, showParticles: false });
      return true;
    },
  },
  {
    id: "homecoming",
    cost: 2,
    icon: "star_compass",
    grant(p) {
      const sp = p.getSpawnPoint();
      if (sp) {
        p.teleport({ x: sp.x + 0.5, y: sp.y, z: sp.z + 0.5 }, { dimension: sp.dimension });
        return true;
      }
      const ow = world.getDimension("overworld");
      const def = world.getDefaultSpawnLocation();
      let y = def.y;
      if (y > 320) {
        try {
          const top = ow.getTopmostBlock({ x: def.x, z: def.z });
          y = top ? top.y + 1 : 100;
        } catch {
          y = 100;
        }
      }
      p.teleport({ x: def.x + 0.5, y, z: def.z + 0.5 }, { dimension: ow });
      return true;
    },
  },
  {
    id: "bounty",
    cost: 4,
    icon: "starseed",
    grant(_p, dim, at) {
      let grown = 0;
      const growth = BlockStates.get("growth")?.validValues ?? [];
      const maxVanilla = /** @type {number} */ (growth[growth.length - 1] ?? 7);
      for (let x = -8; x <= 8; x++)
        for (let z = -8; z <= 8; z++)
          for (let y = -3; y <= 3; y++) {
            const b = blockAt(dim, { x: Math.floor(at.x) + x, y: Math.floor(at.y) + y, z: Math.floor(at.z) + z });
            if (!b || b.isAir) continue;
            const perm = /** @type {any} */ (b.permutation); // custom states are not in the typings
            try {
              if (b.typeId === ID.starbloom) {
                if (perm.getState("starfall:growth") !== 3) {
                  b.setPermutation(perm.withState("starfall:growth", 3));
                  grown++;
                }
                continue;
              }
              const g = perm.getState("growth");
              if (typeof g !== "number") continue;
              // Some crops use a smaller range; try the vanilla max, then step down.
              for (let m = maxVanilla; m > g; m--) {
                try {
                  b.setPermutation(perm.withState("growth", m));
                  grown++;
                  break;
                } catch {
                  /* value not valid for this block */
                }
              }
              if (grown % 6 === 0) particle(dim, PARTICLE.glimmerDust, b.center());
            } catch {
              /* ignore */
            }
          }
      return grown > 0;
    },
  },
  {
    id: "clear_skies",
    cost: 3,
    icon: "star_lantern",
    grant(p) {
      world.getDimension("overworld").setWeather(WeatherType.Clear, 24000);
      const st = getState();
      st.weather = WeatherType.Clear;
      saveState();
      return true;
    },
  },
  {
    id: "star_ward",
    cost: 4,
    icon: "shooting_star",
    grant(p, dim, at) {
      for (const m of dim.getEntities({ type: ID.moth, location: at, maxDistance: 32 })) {
        particle(dim, PARTICLE.mothDust, m.location);
        try {
          m.remove();
        } catch {
          /* ignore */
        }
      }
      p.addEffect("resistance", 20 * 180, { amplifier: 1, showParticles: false });
      return true;
    },
  },
  {
    id: "starcaller",
    cost: 6,
    icon: "fallen_star",
    grant() {
      if (isNight()) {
        startShowerNow();
      } else {
        const st = getState();
        st.wishShower = true;
        saveState();
      }
      return true;
    },
  },
];

/**
 * @param {import("@minecraft/server").Player} player
 * @param {import("@minecraft/server").Dimension} dim
 * @param {import("@minecraft/server").Vector3} at
 */
export async function openAltar(player, dim, at) {
  const shards = countItem(player, ID.starShard);
  const free = isCreative(player);
  const form = new ActionFormData()
    .title(tr("starfall.altar.title"))
    .body({ rawtext: [tr("starfall.altar.body"), { text: "\n\n" }, tr("starfall.altar.shards", [shards])] });
  for (const w of WISHES) {
    form.button(
      { rawtext: [tr(`starfall.wish.${w.id}`), { text: "\n" }, tr("starfall.altar.cost", [w.cost])] },
      ICON + w.icon
    );
  }
  let res;
  try {
    res = await form.show(player);
  } catch {
    return;
  }
  if (res.canceled || res.selection === undefined) return;
  const wish = WISHES[res.selection];
  if (!wish) return;
  if (!free && countItem(player, ID.starShard) < wish.cost) {
    player.sendMessage(tr("starfall.altar.not_enough", [wish.cost]));
    player.playSound("note.bass", { pitch: 0.7 });
    return;
  }
  let ok = false;
  try {
    ok = wish.grant(player, dim, at);
  } catch {
    ok = false;
  }
  if (!ok) {
    player.sendMessage(tr(`starfall.wish.${wish.id}.fail`));
    return;
  }
  if (!free) takeItem(player, ID.starShard, wish.cost);
  particle(dim, PARTICLE.wish, { x: at.x, y: at.y + 0.6, z: at.z });
  sound(dim, SOUND.wish, at, 1.2, 1);
  player.sendMessage(tr(`starfall.wish.${wish.id}.granted`));
  unlock(player, "wisher");
}
