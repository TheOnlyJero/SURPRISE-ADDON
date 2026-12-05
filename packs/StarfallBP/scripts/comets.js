import { world, system } from "@minecraft/server";
import { ID, PARTICLE, SOUND, COMET_CHANCE, COMET_SHOWER_CHANCE } from "./config.js";
import { getStars, saveStars, getState, saveState } from "./store.js";
import { hooks, pickLanding } from "./stars.js";
import { spawnWildGlimmers } from "./glimmers.js";
import { spawnMothNear } from "./moths.js";
import { randInt, randRange, tr, blockAt, particle, sound } from "./util.js";

/** Natural terrain a comet may blast away. Player-placed blocks are never touched. */
const NATURAL = /^minecraft:(dirt|grass_block|coarse_dirt|podzol|mycelium|rooted_dirt|mud|clay|sand|red_sand|gravel|stone|cobblestone|andesite|diorite|granite|tuff|deepslate|calcite|snow|snow_layer|moss_block|short_grass|tall_grass|fern|large_fern|dandelion|poppy|.*_tulip|azure_bluet|oxeye_daisy|cornflower|dead_bush|sandstone|terracotta|dirt_with_roots|pink_petals|leaf_litter|bush|wildflowers)$/;

const overworld = () => world.getDimension("overworld");

function planComet() {
  const st = getState();
  st.cometAt = Math.random() < (st.shower ? COMET_SHOWER_CHANCE : COMET_CHANCE) ? randInt(15000, 21000) : -1;
  st.matriarchDone = false;
  saveState();
}

/** Clear a bowl of natural blocks and line it with Starstone. Returns the core position. */
function carveCrater(dim, land) {
  const R = 3;
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > R + 0.3) continue;
      const depth = Math.round(Math.sqrt(Math.max(0, R * R - d * d)) * 0.6);
      for (let y = 3; y >= -depth; y--) {
        const b = blockAt(dim, { x: land.x + dx, y: land.y + y, z: land.z + dz });
        if (!b || b.isAir || !NATURAL.test(b.typeId)) continue;
        b.setType(y === -depth ? ID.starstone : "minecraft:air");
      }
      const floor = blockAt(dim, { x: land.x + dx, y: land.y - depth - 1, z: land.z + dz });
      if (floor && NATURAL.test(floor.typeId) && Math.random() < 0.5) floor.setType(ID.starstone);
    }
  const depth0 = Math.round(R * 0.6);
  return { x: land.x, y: land.y - depth0 + 1, z: land.z };
}

/** A comet: a long, loud fall, a crater and a Comet Core guarded by moths. */
export function dropComet(land) {
  const dim = overworld();
  for (const p of world.getAllPlayers()) {
    p.onScreenDisplay.setTitle(tr("starfall.msg.comet_title"), {
      subtitle: tr("starfall.msg.comet_sub"), fadeInDuration: 10, stayDuration: 60, fadeOutDuration: 20,
    });
    if (p.dimension.id === dim.id) p.playSound(SOUND.comet, { volume: 1 });
  }
  const a = Math.random() * Math.PI * 2;
  const start = { x: land.x + 0.5 + Math.cos(a) * 60, y: Math.min(land.y + 90, 310), z: land.z + 0.5 + Math.sin(a) * 60 };
  const end = { x: land.x + 0.5, y: land.y + 0.5, z: land.z + 0.5 };
  const steps = 50;
  let i = 0;
  const run = system.runInterval(() => {
    i++;
    const t = Math.pow(i / steps, 1.5);
    for (let k = 0; k < 6; k++) {
      const tt = Math.max(0, t - k * 0.01);
      const pos = { x: start.x + (end.x - start.x) * tt, y: start.y + (end.y - start.y) * tt, z: start.z + (end.z - start.z) * tt };
      particle(dim, PARTICLE.trail, { x: pos.x + randRange(-0.6, 0.6), y: pos.y + randRange(-0.6, 0.6), z: pos.z + randRange(-0.6, 0.6) });
    }
    if (i >= steps) {
      system.clearRun(run);
      cometImpact(land);
    }
  }, 2);
}

function cometImpact(land) {
  const dim = overworld();
  if (!blockAt(dim, land)) return;
  const core = carveCrater(dim, land);
  const cb = blockAt(dim, core);
  if (!cb || !(cb.isAir || NATURAL.test(cb.typeId))) return;
  cb.setType(ID.cometCore);
  const c = { x: core.x + 0.5, y: core.y + 0.5, z: core.z + 0.5 };
  for (let k = 0; k < 3; k++) particle(dim, PARTICLE.impact, { x: c.x, y: c.y + k, z: c.z });
  particle(dim, "minecraft:huge_explosion_emitter", c);
  sound(dim, SOUND.impact, c, 4, 0.6);
  sound(dim, "random.explode", c, 3, 0.8);
  for (const p of dim.getPlayers({ location: c, maxDistance: 48 })) {
    try {
      p.runCommand("camerashake add @s 0.6 1.5 positional");
    } catch {
      /* ignore */
    }
  }
  const stars = getStars();
  stars.push({ x: core.x, y: core.y, z: core.z, born: system.currentTick, kind: "comet" });
  saveStars();
  spawnWildGlimmers(dim, { x: c.x, y: c.y + 2, z: c.z }, 2);
  for (let k = 0; k < 3; k++) system.runTimeout(() => spawnMothNear(dim, c), 40 + k * 60);
}

function second() {
  const st = getState();
  if (st.cometAt < 0) return;
  const t = world.getTimeOfDay();
  if (t < st.cometAt || t >= 23000) return;
  const players = world.getAllPlayers().filter((p) => p.dimension.id === "minecraft:overworld");
  if (players.length === 0) return;
  st.cometAt = -1;
  saveState();
  const p = players[Math.floor(Math.random() * players.length)];
  for (let tries = 0; tries < 4; tries++) {
    const land = pickLanding(p);
    if (land) {
      dropComet(land);
      return;
    }
  }
}

export function initComets() {
  hooks.nightStart.push(planComet);
  hooks.second.push(second);
  hooks.shower.push(() => {
    // A shower started late (by wish) still gets its chance at a comet.
    const st = getState();
    if (st.cometAt < 0 && Math.random() < COMET_SHOWER_CHANCE) {
      st.cometAt = Math.min(22000, world.getTimeOfDay() + randInt(1500, 4000));
      saveState();
    }
  });
}
