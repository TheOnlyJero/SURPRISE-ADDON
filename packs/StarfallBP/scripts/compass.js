import { system, world, EquipmentSlot, EntityComponentTypes } from "@minecraft/server";
import { ID } from "./config.js";
import { getStars } from "./store.js";
import { tr } from "./util.js";

/** Arrow text for a relative yaw in degrees (negative = turn left). */
function arrow(rel) {
  const a = Math.abs(rel);
  if (a > 150) return "§c  v  ";
  if (a <= 12) return "§e> ^ <";
  const n = a <= 45 ? 1 : a <= 100 ? 2 : 3;
  return rel < 0 ? "§b" + "<".repeat(n) + "   " : "   §b" + ">".repeat(n);
}

function tick() {
  for (const p of world.getAllPlayers()) {
    const held = p.getComponent(EntityComponentTypes.Equippable)?.getEquipment(EquipmentSlot.Mainhand);
    if (held?.typeId !== ID.compass) continue;
    if (p.dimension.id !== "minecraft:overworld") {
      p.onScreenDisplay.setActionBar(tr("starfall.compass.wrong_dimension"));
      continue;
    }
    const loc = p.location;
    let best, bestD = Infinity;
    for (const s of getStars()) {
      if (s.cool) continue;
      const dx = s.x + 0.5 - loc.x, dz = s.z + 0.5 - loc.z;
      const d = dx * dx + dz * dz;
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    if (!best) {
      p.onScreenDisplay.setActionBar(tr("starfall.compass.none"));
      continue;
    }
    const dx = best.x + 0.5 - loc.x, dz = best.z + 0.5 - loc.z;
    // Bedrock yaw: 0 faces +Z, 90 faces -X.
    const target = (Math.atan2(-dx, dz) * 180) / Math.PI;
    let rel = target - p.getRotation().y;
    rel = ((((rel + 180) % 360) + 360) % 360) - 180;
    const dist = Math.round(Math.sqrt(bestD));
    const label = best.kind === "comet" ? "starfall.compass.comet" : "starfall.compass.distance";
    p.onScreenDisplay.setActionBar({ rawtext: [{ text: arrow(rel) + "§r  " }, tr(label, [dist])] });
  }
}

export function initCompass() {
  system.runInterval(tick, 5);
}
