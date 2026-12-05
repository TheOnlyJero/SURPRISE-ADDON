import { world, system, ItemStack } from "@minecraft/server";
import { ID, PARTICLE, SOUND } from "./config.js";
import { getStars, saveStars, getState, saveState } from "./store.js";
import { hooks } from "./stars.js";
import { spawnMothNear } from "./moths.js";
import { unlockNear } from "./constellations.js";
import { dist2, randRange, tr, blockAt, particle, sound } from "./util.js";

/**
 * The Void Matriarch: a giant moth that arrives at midnight on meteor-shower
 * nights. She summons moths, casts an eclipse pulse and steals stars to heal.
 */
const overworld = () => world.getDimension("overworld");
const CD_KEY = "starfall:cd";

function announce(key, subKey) {
  for (const p of world.getAllPlayers()) {
    p.onScreenDisplay.setTitle(tr(key), { subtitle: tr(subKey), fadeInDuration: 10, stayDuration: 70, fadeOutDuration: 20 });
    p.playSound(SOUND.roar, { volume: 1 });
  }
}

/** @param {import("@minecraft/server").Player} near */
export function summonMatriarch(near) {
  const dim = overworld();
  const a = Math.random() * Math.PI * 2;
  const loc = { x: near.location.x + Math.cos(a) * 22, y: near.location.y + 12, z: near.location.z + Math.sin(a) * 22 };
  try {
    dim.spawnEntity(ID.matriarch, loc);
  } catch {
    return false;
  }
  for (let k = 0; k < 4; k++) particle(dim, PARTICLE.mothDust, { x: loc.x, y: loc.y + k * 0.5, z: loc.z });
  announce("starfall.msg.matriarch_title", "starfall.msg.matriarch_sub");
  return true;
}

function maybeArrive() {
  const st = getState();
  if (!st.shower || st.matriarchDone) return;
  const t = world.getTimeOfDay();
  if (t < 18000 || t >= 22500) return;
  const players = world.getAllPlayers().filter((p) => p.dimension.id === "minecraft:overworld");
  if (players.length === 0) return;
  if (overworld().getEntities({ type: ID.matriarch }).length > 0) return;
  st.matriarchDone = true;
  saveState();
  summonMatriarch(players[Math.floor(Math.random() * players.length)]);
}

/** @param {import("@minecraft/server").Entity} m */
function act(m) {
  const dim = m.dimension;
  const loc = m.location;
  const hp = m.getComponent("minecraft:health");
  const frac = hp ? hp.currentValue / hp.effectiveMax : 1;
  const enraged = frac < 0.5;
  const players = dim.getPlayers({ location: loc, maxDistance: 32 });
  // Ambient trail of void dust.
  particle(dim, PARTICLE.mothDust, { x: loc.x, y: loc.y + 1.5, z: loc.z });
  if (players.length === 0) return;
  const cd = /** @type {number} */ (m.getDynamicProperty(CD_KEY) ?? 4);
  if (cd > 0) {
    m.setDynamicProperty(CD_KEY, cd - 1);
    return;
  }
  m.setDynamicProperty(CD_KEY, enraged ? 4 : 6);
  const roll = Math.random();
  const moths = dim.getEntities({ type: ID.moth, location: loc, maxDistance: 24 }).length;
  if (roll < 0.35 && moths < 5) {
    // Brood: call two moths.
    sound(dim, SOUND.roar, loc, 2, 1.2);
    spawnMothNear(dim, loc);
    spawnMothNear(dim, loc);
  } else if (roll < 0.7) {
    // Eclipse pulse: darkness and slowness around her.
    sound(dim, SOUND.pulse, loc, 2.5, enraged ? 0.8 : 1);
    for (let k = 0; k < 6; k++) particle(dim, PARTICLE.mothDust, { x: loc.x + randRange(-3, 3), y: loc.y + randRange(0, 3), z: loc.z + randRange(-3, 3) });
    for (const p of dim.getPlayers({ location: loc, maxDistance: 10 })) {
      p.addEffect("darkness", 100, { showParticles: false });
      p.addEffect("slowness", 60, { amplifier: 1, showParticles: false });
      if (enraged) p.addEffect("levitation", 25, { amplifier: 1, showParticles: false });
    }
  } else {
    // Star theft: devour the nearest fallen star and heal.
    let best, bestD = 40 * 40;
    for (const s of getStars()) {
      if (s.cool || s.kind === "comet") continue;
      const d = dist2(loc, s);
      if (d < bestD) { bestD = d; best = s; }
    }
    if (!best) {
      m.setDynamicProperty(CD_KEY, 1);
      return;
    }
    const b = blockAt(dim, best);
    if (b?.typeId === ID.fallenStar) {
      b.setType("minecraft:air");
      const c = { x: best.x + 0.5, y: best.y + 0.5, z: best.z + 0.5 };
      particle(dim, PARTICLE.mothDust, c);
      sound(dim, SOUND.devour, c, 2, 0.6);
      if (hp) hp.setCurrentValue(Math.min(hp.effectiveMax, hp.currentValue + 20));
      for (const p of players) p.onScreenDisplay.setActionBar(tr("starfall.msg.matriarch_feeds"));
    }
    const stars = getStars();
    const i = stars.indexOf(best);
    if (i >= 0) { stars.splice(i, 1); saveStars(); }
  }
}

function tick() {
  for (const m of overworld().getEntities({ type: ID.matriarch })) {
    try {
      act(m);
    } catch {
      /* entity changed mid-tick */
    }
  }
}

export function initMatriarch() {
  hooks.second.push(maybeArrive);
  system.runInterval(tick, 20);
  world.afterEvents.entityDie.subscribe(
    (e) => {
      const m = e.deadEntity;
      let loc;
      try {
        loc = m.location;
      } catch {
        return;
      }
      const dim = overworld();
      unlockNear(dim, loc, 64, "matriarch_bane");
      for (const p of dim.getPlayers({ location: loc, maxDistance: 96 })) {
        p.onScreenDisplay.setTitle(tr("starfall.msg.matriarch_down"), { subtitle: tr("starfall.msg.matriarch_down_sub"), fadeInDuration: 10, stayDuration: 60, fadeOutDuration: 20 });
      }
      particle(dim, PARTICLE.wish, loc);
      particle(dim, PARTICLE.impact, loc);
      try {
        dim.spawnItem(new ItemStack(ID.stardust, 4), loc);
      } catch {
        /* ignore */
      }
    },
    { entityTypes: [ID.matriarch] }
  );
}
