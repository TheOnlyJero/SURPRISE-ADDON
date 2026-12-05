import { world, system, ItemStack, EquipmentSlot, EntityComponentTypes, EntityDamageCause, Player } from "@minecraft/server";
import { ID, PARTICLE } from "./config.js";
import { isNight, particle, isCreative } from "./util.js";
import { unlock } from "./constellations.js";

/** Damage the main-hand item by one point, honouring Unbreaking (from the Bedrock Wiki pattern). */
export function wearMainhand(player) {
  if (!(player instanceof Player) || isCreative(player)) return;
  const slot = player.getComponent(EntityComponentTypes.Equippable)?.getEquipmentSlot(EquipmentSlot.Mainhand);
  if (!slot?.hasItem()) return;
  const item = slot.getItem();
  const dur = item?.getComponent("minecraft:durability");
  if (!item || !dur) return;
  const unbreaking = item.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level;
  if (Math.random() > dur.getDamageChance(unbreaking) / 100) return;
  if (dur.damage >= dur.maxDurability) {
    slot.setItem(undefined);
    player.playSound("random.break");
  } else {
    dur.damage++;
    slot.setItem(item);
  }
}

/** Starmetal Sword: +3 damage at night. */
export const nightBlade = {
  /** @param {import("@minecraft/server").ItemComponentHitEntityEvent} e */
  onHitEntity({ attackingEntity, hitEntity, hadEffect }) {
    if (!hadEffect || !isNight() || !hitEntity?.isValid) return;
    try {
      hitEntity.applyDamage(3, { cause: EntityDamageCause.magic, damagingEntity: attackingEntity });
      particle(hitEntity.dimension, PARTICLE.glimmerDust, { x: hitEntity.location.x, y: hitEntity.location.y + 1, z: hitEntity.location.z });
    } catch {
      /* ignore */
    }
  },
};

const STONY = /(stone|deepslate|tuff|andesite|diorite|granite|calcite|netherrack|basalt|blackstone)/;

/** Starmetal Pickaxe: wears on use; stone sometimes holds a pinch of Stardust. */
export const starPick = {
  /** @param {import("@minecraft/server").ItemComponentMineBlockEvent} e */
  onMineBlock({ source, block, minedBlockPermutation }) {
    wearMainhand(source);
    if (STONY.test(minedBlockPermutation.type.id) && Math.random() < (isNight() ? 0.06 : 0.03)) {
      try {
        block.dimension.spawnItem(new ItemStack(ID.stardust, 1), block.center());
        particle(block.dimension, PARTICLE.glimmerDust, block.center());
      } catch {
        /* ignore */
      }
    }
  },
};

const SLOTS = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet];

/** Full Starmetal set: Night Vision and Speed while the stars are out. */
function setBonus() {
  const night = isNight();
  for (const p of world.getAllPlayers()) {
    const eq = p.getComponent(EntityComponentTypes.Equippable);
    if (!eq) continue;
    const full = SLOTS.every((s, i) => eq.getEquipment(s)?.typeId === ID.starmetalArmor[i]);
    if (!full) continue;
    unlock(p, "starsmith");
    if (!night) continue;
    p.addEffect("night_vision", 260, { showParticles: false });
    p.addEffect("speed", 60, { amplifier: 0, showParticles: false });
  }
}

export function initGear() {
  system.runInterval(setBonus, 40);
}
