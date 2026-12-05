"""Behavior-pack JSON for the Starfall expansion (v1.1): starmetal gear,
comets, the Void Matriarch, the Starcaller Staff, telescope, food, decor."""
import json, os
BP = os.path.join(os.path.dirname(__file__), "../packs/StarfallBP")
def w(rel, d):
    p = os.path.join(BP, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(d, open(p, "w"), indent=2)

# ---------------- Items ----------------
def item(id_, cat, comps, group=None):
    desc = {"identifier": "starfall:" + id_, "menu_category": {"category": cat}}
    if group: desc["menu_category"]["group"] = group
    c = {"minecraft:icon": "starfall_" + id_, "minecraft:display_name": {"value": f"item.starfall:{id_}.name"}}
    c.update(comps)
    w(f"items/{id_}.json", {"format_version": "1.26.60", "minecraft:item": {"description": desc, "components": c}})

REPAIR = {"minecraft:repairable": {"repair_items": [{"items": ["starfall:starmetal_ingot"],
          "repair_amount": "q.max_durability * 0.25"}]}}
item("starmetal_ingot", "items", {"minecraft:max_stack_size": 64})
item("astral_core", "items", {"minecraft:max_stack_size": 16, "minecraft:rarity": "rare", "minecraft:glint": True})
item("void_heart", "items", {"minecraft:max_stack_size": 16, "minecraft:rarity": "epic"})
ARMOR = [("helmet", "slot.armor.head", "armor_head", 3, 300, "helmet"),
         ("chestplate", "slot.armor.chest", "armor_torso", 7, 440, "chestplate"),
         ("leggings", "slot.armor.legs", "armor_legs", 6, 410, "leggings"),
         ("boots", "slot.armor.feet", "armor_feet", 3, 360, "boots")]
for name, slot, ench, prot, dur, grp in ARMOR:
    item(f"starmetal_{name}", "equipment", {
        "minecraft:max_stack_size": 1,
        "minecraft:enchantable": {"slot": ench, "value": 14},
        "minecraft:wearable": {"slot": slot, "protection": prot},
        "minecraft:durability": {"damage_chance": {"min": 60, "max": 100}, "max_durability": dur},
        **REPAIR,
        "minecraft:tags": {"tags": ["minecraft:is_armor", "minecraft:trimmable_armors", "starfall:starmetal_armor"]},
    }, group=f"minecraft:itemGroup.name.{grp}")
item("starmetal_sword", "equipment", {
    "minecraft:max_stack_size": 1, "minecraft:hand_equipped": True,
    "minecraft:durability": {"max_durability": 900}, "minecraft:damage": 7,
    "minecraft:enchantable": {"slot": "sword", "value": 14}, **REPAIR,
    "minecraft:tags": {"tags": ["minecraft:is_sword", "minecraft:is_tool"]},
    "starfall:night_blade": {}}, group="minecraft:itemGroup.name.sword")
item("starmetal_pickaxe", "equipment", {
    "minecraft:max_stack_size": 1, "minecraft:hand_equipped": True,
    "minecraft:durability": {"max_durability": 900}, "minecraft:damage": 4,
    "minecraft:enchantable": {"slot": "pickaxe", "value": 14}, **REPAIR,
    "minecraft:digger": {"use_efficiency": True, "destroy_speeds": [
        {"block": {"tags": "q.any_tag('minecraft:is_pickaxe_item_destructible')"}, "speed": 8}]},
    "minecraft:tags": {"tags": ["minecraft:is_pickaxe", "minecraft:is_tool", "minecraft:diamond_tier"]},
    "starfall:star_pick": {}}, group="minecraft:itemGroup.name.pickaxe")
item("starcaller_staff", "equipment", {
    "minecraft:max_stack_size": 1, "minecraft:hand_equipped": True, "minecraft:rarity": "epic",
    "minecraft:durability": {"max_durability": 320},
    "minecraft:cooldown": {"category": "starfall:staff", "duration": 0.6},
    "minecraft:use_modifiers": {"use_duration": 0.05, "movement_modifier": 1.0},
    "minecraft:enchantable": {"slot": "bow", "value": 10}, **REPAIR,
    "starfall:starcaller_staff": {}})
item("comet_cookie", "equipment", {"minecraft:max_stack_size": 64,
    "minecraft:food": {"nutrition": 3, "saturation_modifier": 0.4, "can_always_eat": True},
    "minecraft:use_animation": "eat", "minecraft:use_modifiers": {"use_duration": 1.2, "movement_modifier": 0.35},
    "starfall:comet_cookie": {}}, group="minecraft:itemGroup.name.miscFood")
item("starlight_tonic", "equipment", {"minecraft:max_stack_size": 16,
    "minecraft:food": {"nutrition": 0, "saturation_modifier": 0, "can_always_eat": True, "using_converts_to": "minecraft:glass_bottle"},
    "minecraft:use_animation": "drink", "minecraft:use_modifiers": {"use_duration": 1.6, "movement_modifier": 0.35},
    "minecraft:rarity": "uncommon", "starfall:starlight_tonic": {}}, group="minecraft:itemGroup.name.potion")

# ---------------- Blocks ----------------
def block(id_, cat, comps, extra_desc=None, perms=None):
    desc = {"identifier": "starfall:" + id_, "menu_category": {"category": cat}}
    if extra_desc: desc.update(extra_desc)
    c = {"minecraft:display_name": f"tile.starfall:{id_}.name"}; c.update(comps)
    d = {"format_version": "1.26.60", "minecraft:block": {"description": desc, "components": c}}
    if perms: d["minecraft:block"]["permutations"] = perms
    w(f"blocks/{id_}.json", d)
STONE = {"minecraft:destructible_by_mining": {"seconds_to_destroy": 1.5},
         "minecraft:destructible_by_explosion": {"explosion_resistance": 6},
         "minecraft:map_color": "#4b4a78", "minecraft:tags": ["stone", "minecraft:is_pickaxe_item_destructible"]}
for b in ["polished_starstone", "chiseled_starstone"]:
    block(b, "construction", {"minecraft:geometry": "minecraft:geometry.full_block",
          "minecraft:material_instances": {"*": {"texture": f"starfall_{b}"}},
          "minecraft:light_emission": 3 if b == "chiseled_starstone" else 1, **STONE})
block("starstone_pillar", "construction", {
    "minecraft:geometry": "minecraft:geometry.full_block",
    "minecraft:material_instances": {"*": {"texture": "starfall_starstone_pillar"},
                                     "up": {"texture": "starfall_starstone_pillar_top"},
                                     "down": {"texture": "starfall_starstone_pillar_top"}},
    "minecraft:light_emission": 1, **STONE},
    extra_desc={"traits": {"minecraft:placement_position": {"enabled_states": ["minecraft:block_face"]}}},
    perms=[
        {"condition": "q.block_state('minecraft:block_face') == 'east' || q.block_state('minecraft:block_face') == 'west'",
         "components": {"minecraft:transformation": {"rotation": [0, 0, 90]}}},
        {"condition": "q.block_state('minecraft:block_face') == 'north' || q.block_state('minecraft:block_face') == 'south'",
         "components": {"minecraft:transformation": {"rotation": [90, 0, 0]}}}])
block("starglass", "construction", {
    "minecraft:geometry": "minecraft:geometry.full_block",
    "minecraft:material_instances": {"*": {"texture": "starfall_starglass", "render_method": "blend"}},
    "minecraft:light_emission": 5, "minecraft:light_dampening": 0,
    "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.3},
    "minecraft:destructible_by_explosion": {"explosion_resistance": 0.3},
    "minecraft:map_color": "#9fb8ff", "minecraft:loot": "loot_tables/empty.json"})
block("comet_core", "nature", {
    "minecraft:geometry": "minecraft:geometry.full_block",
    "minecraft:material_instances": {"*": {"texture": "starfall_comet_core", "ambient_occlusion": 0.0, "face_dimming": False}},
    "minecraft:light_emission": 15, "minecraft:light_dampening": 0,
    "minecraft:destructible_by_mining": {"seconds_to_destroy": 4.0},
    "minecraft:destructible_by_explosion": {"explosion_resistance": 1200},
    "minecraft:map_color": "#b9e6ff", "minecraft:loot": "loot_tables/blocks/comet_core.json",
    "minecraft:destruction_particles": {"texture": "starfall_comet_core", "particle_count": 80},
    "minecraft:tags": ["starfall:star", "minecraft:is_pickaxe_item_destructible"],
    "starfall:comet_core": {}})
block("telescope", "items", {
    "minecraft:geometry": "geometry.starfall.telescope",
    "minecraft:material_instances": {"*": {"texture": "starfall_telescope", "render_method": "alpha_test", "ambient_occlusion": 0.0}},
    "minecraft:collision_box": [{"origin": [-5, 0, -5], "size": [10, 14, 10]}],
    "minecraft:selection_box": {"origin": [-5, 0, -5], "size": [10, 16, 10]},
    "minecraft:light_dampening": 0,
    "minecraft:destructible_by_mining": {"seconds_to_destroy": 1.0},
    "minecraft:map_color": "#7a5a3a",
    "minecraft:placement_filter": {"conditions": [{"allowed_faces": ["up"]}]},
    "minecraft:tags": ["minecraft:is_axe_item_destructible"],
    "starfall:telescope": {}},
    extra_desc={"traits": {"minecraft:placement_direction": {"enabled_states": ["minecraft:cardinal_direction"]}}},
    perms=[{"condition": f"q.block_state('minecraft:cardinal_direction') == '{d}'",
            "components": {"minecraft:transformation": {"rotation": [0, r, 0]}}}
           for d, r in [("north", 0), ("west", 90), ("south", 180), ("east", 270)]])

# ---------------- Boss ----------------
w("entities/void_matriarch.json", {"format_version": "1.26.0", "minecraft:entity": {
  "description": {"identifier": "starfall:void_matriarch", "is_spawnable": True, "is_summonable": True, "spawn_category": "monster"},
  "component_groups": {"starfall:dissolve": {"minecraft:instant_despawn": {}}},
  "components": {
    "minecraft:type_family": {"family": ["void_matriarch", "void_moth", "monster", "mob", "boss"]},
    "minecraft:health": {"value": 160, "max": 160},
    "minecraft:attack": {"damage": 8},
    "minecraft:scale": {"value": 2.6},
    "minecraft:collision_box": {"width": 1.6, "height": 1.4},
    "minecraft:physics": {"has_gravity": False, "has_collision": False},
    "minecraft:movement": {"value": 1.2}, "minecraft:movement.basic": {},
    "minecraft:navigation.walk": {"can_path_over_water": True}, "minecraft:jump.static": {}, "minecraft:can_climb": {},
    "minecraft:follow_range": {"value": 48},
    "minecraft:knockback_resistance": {"value": 0.9},
    "minecraft:boss": {"should_darken_sky": True, "hud_range": 64},
    "minecraft:nameable": {}, "minecraft:persistent": {},
    "minecraft:experience_reward": {"on_death": "60"},
    "minecraft:loot": {"table": "loot_tables/entities/void_matriarch.json"},
    "minecraft:behavior.float": {"priority": 0},
    "minecraft:behavior.hurt_by_target": {"priority": 1},
    "minecraft:behavior.nearest_attackable_target": {"priority": 2, "must_see": False, "reselect_targets": True, "within_radius": 40,
        "entity_types": [{"filters": {"test": "is_family", "subject": "other", "value": "player"}, "max_dist": 40}]},
    "minecraft:behavior.charge_attack": {"priority": 3, "speed_multiplier": 1.3},
    "minecraft:behavior.look_at_player": {"priority": 9, "look_distance": 16},
    "minecraft:damage_sensor": {"triggers": [{"cause": "fall", "deals_damage": "no"}, {"cause": "suffocation", "deals_damage": "no"}]},
    "minecraft:environment_sensor": {"triggers": [{"filters": {"test": "is_daytime", "value": True}, "event": "starfall:dissolve"}]},
    "minecraft:ambient_sound_interval": {"event_name": "ambient", "range": 4.0, "value": 4.0},
    "minecraft:conditional_bandwidth_optimization": {}},
  "events": {"starfall:dissolve": {"add": {"component_groups": ["starfall:dissolve"]}}}}})

# Glimmer colour variants: gold (0), ice (1), rose (2), picked at spawn.
p = os.path.join(BP, "entities/glimmer.json"); g = json.load(open(p))
ent = g["minecraft:entity"]
for i in range(3): ent["component_groups"][f"starfall:variant_{i}"] = {"minecraft:variant": {"value": i}}
ent["events"]["minecraft:entity_spawned"] = {"sequence": [
    {"add": {"component_groups": ["starfall:wild"]}},
    {"randomize": [{"weight": 5, "add": {"component_groups": ["starfall:variant_0"]}},
                   {"weight": 3, "add": {"component_groups": ["starfall:variant_1"]}},
                   {"weight": 2, "add": {"component_groups": ["starfall:variant_2"]}}]}]}
json.dump(g, open(p, "w"), indent=2)

# ---------------- Loot ----------------
def e(item, mn, mx): return {"type": "item", "name": item, "weight": 1, "functions": [{"function": "set_count", "count": {"min": mn, "max": mx}}]}
w("loot_tables/empty.json", {"pools": []})
w("loot_tables/blocks/comet_core.json", {"pools": [{"rolls": 1, "entries": [e("starfall:astral_core", 1, 1)]},
                                                  {"rolls": 1, "entries": [e("starfall:star_shard", 6, 10)]}]})
w("loot_tables/entities/void_matriarch.json", {"pools": [{"rolls": 1, "entries": [e("starfall:void_heart", 1, 1)]},
    {"rolls": 1, "entries": [e("starfall:star_shard", 8, 14)]}, {"rolls": 1, "entries": [e("starfall:stardust", 10, 18)]}]})

# ---------------- Recipes ----------------
def shaped(name, pattern, key, result, count=1, tags=("crafting_table",)):
    w(f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": "starfall:" + name},
      "tags": list(tags), "pattern": pattern, "key": {k: {"item": v} for k, v in key.items()},
      "unlock": [{"item": list(key.values())[0]}], "result": {"item": result, "count": count}}})
def shapeless(name, ings, result, count=1, tags=("crafting_table",)):
    w(f"recipes/{name}.json", {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": "starfall:" + name},
      "tags": list(tags), "ingredients": [{"item": i} for i in ings], "unlock": [{"item": ings[0]}], "result": {"item": result, "count": count}}})
I, S = "starfall:starmetal_ingot", "minecraft:stick"
shapeless("starmetal_ingot", ["minecraft:iron_ingot", "starfall:star_shard"], I)
shaped("starmetal_helmet", ["III", "I I"], {"I": I}, "starfall:starmetal_helmet")
shaped("starmetal_chestplate", ["I I", "III", "III"], {"I": I}, "starfall:starmetal_chestplate")
shaped("starmetal_leggings", ["III", "I I", "I I"], {"I": I}, "starfall:starmetal_leggings")
shaped("starmetal_boots", ["I I", "I I"], {"I": I}, "starfall:starmetal_boots")
shaped("starmetal_sword", ["I", "I", "S"], {"I": I, "S": S}, "starfall:starmetal_sword")
shaped("starmetal_pickaxe", ["III", " S ", " S "], {"I": I, "S": S}, "starfall:starmetal_pickaxe")
shaped("starcaller_staff", [" HA", " IH", "I  "], {"A": "starfall:astral_core", "H": "starfall:void_heart", "I": I}, "starfall:starcaller_staff")
shaped("telescope", [" GI", " L ", "L L"], {"G": "minecraft:glass", "I": I, "L": "minecraft:stick"}, "starfall:telescope")
shapeless("comet_cookie", ["minecraft:wheat", "minecraft:wheat", "starfall:stardust"], "starfall:comet_cookie", 8)
shapeless("starlight_tonic", ["minecraft:glass_bottle", "starfall:stardust", "starfall:stardust", "minecraft:sugar"], "starfall:starlight_tonic")
shaped("starglass", ["GGG", "GDG", "GGG"], {"G": "minecraft:glass", "D": "starfall:stardust"}, "starfall:starglass", 8)
shaped("polished_starstone", ["##", "##"], {"#": "starfall:starstone_bricks"}, "starfall:polished_starstone", 4)
shaped("starstone_pillar", ["#", "#"], {"#": "starfall:polished_starstone"}, "starfall:starstone_pillar", 2)
shaped("chiseled_starstone", ["D", "#"], {"D": "starfall:stardust", "#": "starfall:polished_starstone"}, "starfall:chiseled_starstone")
for out in ["polished_starstone", "chiseled_starstone", "starstone_pillar"]:
    shapeless(f"{out}_stonecutting", ["starfall:starstone"], f"starfall:{out}", 1, tags=("stonecutter",))
print("expansion BP written")
