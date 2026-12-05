import { world, system, MoonPhase, WeatherType } from "@minecraft/server";
import {
  ID, PARTICLE, SOUND, STAR_CHANCE, SHOWER_CHANCE, STAR_MIN_DIST, STAR_MAX_DIST,
  MAX_STARS, MOTH_CHANCE, MOTH_SHOWER_CHANCE,
} from "./config.js";
import { getStars, saveStars, getState, saveState } from "./store.js";
import { isNight, randRange, randInt, tr, blockAt, particle, sound } from "./util.js";
import { spawnWildGlimmers, releaseWildGlimmers } from "./glimmers.js";
import { spawnMothNear } from "./moths.js";

const overworld = () => world.getDimension("overworld");

/** Other modules hook into the night cycle here (avoids circular imports). */
export const hooks = {
  /** @type {(() => void)[]} */ nightStart: [],
  /** @type {(() => void)[]} */ dawn: [],
  /** @type {(() => void)[]} */ second: [],
  /** @type {(() => void)[]} */ shower: [],
};

/** Block id a tracked record should hold. */
export function blockIdFor(s) {
  return s.kind === "comet" ? ID.cometCore : ID.fallenStar;
}

/** Blocks a star should never land on. */
function badLanding(typeId) {
  return (
    typeId.includes("leaves") ||
    typeId.includes("glass") ||
    typeId.includes("fence") ||
    typeId.includes("wall") ||
    typeId === ID.fallenStar ||
    typeId === ID.cometCore ||
    typeId === "minecraft:bedrock"
  );
}

/** Small plants and snow layers that a star simply crushes. */
const PLANT = /(short_grass|tall_grass|fern|flower|poppy|dandelion|tulip|orchid|allium|bluet|daisy|cornflower|lily_of_the_valley|dead_bush|sapling|mushroom|snow_layer|sweet_berry|torchflower|pink_petals|leaf_litter|wildflowers|bush|large_fern)/;

/**
 * Pick a landing spot near a player: the air block above the topmost solid block.
 * @param {import("@minecraft/server").Player} player
 */
function pickLanding(player) {
  const dim = player.dimension;
  for (let tries = 0; tries < 6; tries++) {
    const a = Math.random() * Math.PI * 2;
    const d = randRange(STAR_MIN_DIST, STAR_MAX_DIST);
    const x = Math.floor(player.location.x + Math.cos(a) * d);
    const z = Math.floor(player.location.z + Math.sin(a) * d);
    let top;
    try {
      top = dim.getTopmostBlock({ x, z });
    } catch {
      continue;
    }
    if (!top || top.isLiquid || top.isAir) continue;
    if (PLANT.test(top.typeId) && !top.typeId.includes("pot")) {
      // Land in the plant's place, on the ground below it.
      const ground = top.below();
      if (!ground || ground.isAir || ground.isLiquid || badLanding(ground.typeId) || PLANT.test(ground.typeId)) continue;
      return { x, y: top.y, z };
    }
    if (badLanding(top.typeId)) continue;
    const above = blockAt(dim, { x, y: top.y + 1, z });
    if (!above || !above.isAir) continue;
    return { x, y: top.y + 1, z };
  }
  return undefined;
}

/**
 * Make a star streak down from the sky and crash at `land`.
 * @param {import("@minecraft/server").Vector3} land
 * @param {boolean} [quiet]
 */
export function dropStar(land, quiet = false) {
  const dim = overworld();
  const a = Math.random() * Math.PI * 2;
  const start = {
    x: land.x + 0.5 + Math.cos(a) * 34,
    y: Math.min(land.y + 70, 310),
    z: land.z + 0.5 + Math.sin(a) * 34,
  };
  const end = { x: land.x + 0.5, y: land.y + 0.5, z: land.z + 0.5 };
  const steps = 30; // 30 × 2 ticks = 3 seconds of fall
  let i = 0;
  if (!quiet) {
    for (const p of world.getAllPlayers()) {
      if (p.dimension.id !== dim.id) continue;
      const dx = p.location.x - end.x, dz = p.location.z - end.z;
      if (dx * dx + dz * dz < 96 * 96) p.playSound(SOUND.fall, { volume: 0.8, pitch: randRange(0.9, 1.1) });
    }
  }
  const run = system.runInterval(() => {
    i++;
    // Ease-in: stars accelerate as they fall.
    const t = Math.pow(i / steps, 1.6);
    for (let k = 0; k < 3; k++) {
      const tt = Math.max(0, t - k * 0.012);
      particle(dim, PARTICLE.trail, {
        x: start.x + (end.x - start.x) * tt,
        y: start.y + (end.y - start.y) * tt,
        z: start.z + (end.z - start.z) * tt,
      });
    }
    if (i >= steps) {
      system.clearRun(run);
      impact(land);
    }
  }, 2);
}

/** @param {import("@minecraft/server").Vector3} land */
function impact(land) {
  const dim = overworld();
  const block = blockAt(dim, land);
  if (!block) return;
  if (!block.isAir && PLANT.test(block.typeId)) {
    block.setType(ID.fallenStar);
  } else if (!block.isAir) {
    // Something moved into the way; land on top of it instead if possible.
    const up = blockAt(dim, { x: land.x, y: land.y + 1, z: land.z });
    if (!up || !up.isAir) return;
    land = { x: land.x, y: land.y + 1, z: land.z };
    up.setType(ID.fallenStar);
  } else {
    block.setType(ID.fallenStar);
  }
  const c = { x: land.x + 0.5, y: land.y + 0.5, z: land.z + 0.5 };
  particle(dim, PARTICLE.impact, c);
  sound(dim, SOUND.impact, c, 2.5, randRange(0.85, 1.1));

  const stars = getStars();
  stars.push({ x: land.x, y: land.y, z: land.z, born: system.currentTick });
  while (stars.filter((s) => !s.cool).length > MAX_STARS) {
    const oldest = stars.find((s) => !s.cool);
    if (oldest) oldest.cool = true;
  }
  saveStars();

  for (const p of dim.getPlayers({ location: c, maxDistance: 64 })) {
    p.onScreenDisplay.setActionBar(tr("starfall.msg.star_fell"));
  }

  if (Math.random() < 0.7) spawnWildGlimmers(dim, c, randInt(1, 2));
  const st = getState();
  if (Math.random() < (st.shower ? MOTH_SHOWER_CHANCE : MOTH_CHANCE)) {
    system.runTimeout(() => {
      if (isNight()) spawnMothNear(dim, c);
    }, randInt(15, 35) * 20);
  }
}

/** Turn a star into Starstone (dawn) with a soft puff. */
function coolStar(dim, s) {
  const b = blockAt(dim, s);
  if (!b) return false; // not loaded yet, try later
  if (b.typeId === ID.fallenStar || b.typeId === ID.cometCore) {
    b.setType(ID.starstone);
    const c = { x: s.x + 0.5, y: s.y + 0.5, z: s.z + 0.5 };
    particle(dim, "minecraft:large_explosion", c);
    sound(dim, SOUND.cool, c, 1, 1);
  }
  return true;
}

function onNightStart() {
  const st = getState();
  st.shower = st.wishShower || world.getMoonPhase() === MoonPhase.NewMoon;
  st.wishShower = false;
  saveState();
  if (st.shower) announceShower();
  for (const h of hooks.nightStart) h();
}

export function announceShower() {
  for (const p of world.getAllPlayers()) {
    p.onScreenDisplay.setTitle(tr("starfall.msg.shower_title"), {
      subtitle: tr("starfall.msg.shower_sub"),
      fadeInDuration: 20,
      stayDuration: 60,
      fadeOutDuration: 20,
    });
    p.playSound(SOUND.shower, { volume: 1 });
  }
  for (const h of hooks.shower) h();
}

/** Start a meteor shower right now (used by the Wishing Altar at night). */
export function startShowerNow() {
  const st = getState();
  st.shower = true;
  saveState();
  announceShower();
}

function onDawn() {
  const st = getState();
  st.shower = false;
  saveState();
  for (const s of getStars()) s.cool = true;
  saveStars();
  releaseWildGlimmers();
  for (const h of hooks.dawn) h();
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id === "minecraft:overworld") p.onScreenDisplay.setActionBar(tr("starfall.msg.dawn"));
  }
}

let beaconPhase = 0;

function tickSecond() {
  const dim = overworld();
  const st = getState();
  const night = isNight();

  if (night && !st.wasNight) {
    st.wasNight = true;
    saveState();
    onNightStart();
  } else if (!night && st.wasNight) {
    st.wasNight = false;
    saveState();
    onDawn();
  }

  // Maintain tracked stars.
  const stars = getStars();
  let changed = false;
  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i];
    if (s.cool) {
      if (coolStar(dim, s)) {
        stars.splice(i, 1);
        changed = true;
      }
      continue;
    }
    const b = blockAt(dim, s);
    if (!b) continue;
    if (b.typeId !== blockIdFor(s)) {
      stars.splice(i, 1);
      changed = true;
    } else if (beaconPhase % 2 === 0 || s.kind === "comet") {
      particle(dim, PARTICLE.beacon, { x: s.x + 0.5, y: s.y + 0.9, z: s.z + 0.5 });
    }
  }
  beaconPhase++;
  if (changed) saveStars();
  for (const h of hooks.second) h();

  // New stars.
  if (!night || st.weather !== WeatherType.Clear) return;
  const chance = st.shower ? SHOWER_CHANCE : STAR_CHANCE;
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== "minecraft:overworld") continue;
    if (Math.random() >= chance) continue;
    const land = pickLanding(p);
    if (land) dropStar(land);
  }
}

/** @param {import("@minecraft/server").Vector3} c */
export function starCollected(dim, c) {
  particle(dim, PARTICLE.wish, c);
  sound(dim, SOUND.collect, c, 1, randRange(0.95, 1.15));
}

export function initStars() {
  world.afterEvents.weatherChange.subscribe((e) => {
    if (e.dimension !== "minecraft:overworld" && e.dimension !== "overworld") return;
    const st = getState();
    st.weather = e.newWeather;
    saveState();
  });
  system.runInterval(tickSecond, 20);
}

export { pickLanding };
