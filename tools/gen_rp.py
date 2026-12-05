"""Writes Starfall resource-pack JSON: texture atlases, client entities,
entity geometry, animations, render controllers, blocks.json."""
import json, os
RP = os.path.join(os.path.dirname(__file__), "../packs/StarfallRP")
def w(rel, data):
    p = os.path.join(RP, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(data, open(p, "w"), indent=2)

# --- Texture atlases -------------------------------------------------------
items = ["star_shard", "stardust", "starseed", "star_compass", "shooting_star", "star_journal",
         "starmetal_ingot", "starmetal_helmet", "starmetal_chestplate", "starmetal_leggings", "starmetal_boots",
         "starmetal_sword", "starmetal_pickaxe", "astral_core", "void_heart", "starcaller_staff", "comet_cookie", "starlight_tonic"]
w("textures/item_texture.json", {"resource_pack_name": "starfall", "texture_name": "atlas.items",
  "texture_data": {f"starfall_{i}": {"textures": f"textures/items/starfall/{i}"} for i in items}})
blocks = ["starstone", "starstone_bricks", "altar_top", "altar_side", "fallen_star", "star_lantern"] + [f"starbloom_{i}" for i in range(4)] + \
         ["polished_starstone", "chiseled_starstone", "starstone_pillar", "starstone_pillar_top", "starglass", "comet_core", "telescope"]
w("textures/terrain_texture.json", {"resource_pack_name": "starfall", "texture_name": "atlas.terrain", "padding": 8, "num_mip_levels": 4,
  "texture_data": {f"starfall_{b}": {"textures": f"textures/blocks/starfall/{b}"} for b in blocks}})
w("textures/flipbook_textures.json", [
  {"flipbook_texture": "textures/blocks/starfall/fallen_star", "atlas_tile": "starfall_fallen_star", "ticks_per_frame": 6, "blend_frames": True},
  {"flipbook_texture": "textures/blocks/starfall/comet_core", "atlas_tile": "starfall_comet_core", "ticks_per_frame": 4, "blend_frames": True}])
w("blocks.json", {"format_version": "1.21.40",
  "starfall:fallen_star": {"sound": "amethyst_block"},
  "starfall:starstone": {"sound": "stone"},
  "starfall:starstone_bricks": {"sound": "stone"},
  "starfall:starbloom": {"sound": "grass"},
  "starfall:star_lantern": {"sound": "lantern"},
  "starfall:wishing_altar": {"sound": "stone"},
  "starfall:polished_starstone": {"sound": "stone"},
  "starfall:chiseled_starstone": {"sound": "stone"},
  "starfall:starstone_pillar": {"sound": "stone"},
  "starfall:starglass": {"sound": "glass"},
  "starfall:comet_core": {"sound": "amethyst_block"},
  "starfall:telescope": {"sound": "wood"}})

# --- Telescope geometry (texture 32x32) ---
def cube(origin, size, uvmap, pivot=None, rot=None):
    c = {"origin": origin, "size": size, "uv": uvmap}
    if rot: c["pivot"] = pivot; c["rotation"] = rot
    return c
def uvf(side, side_size, end, end_size):
    return {"north": {"uv": end, "uv_size": end_size}, "south": {"uv": [16, 0], "uv_size": [4, 4]},
            "east": {"uv": side, "uv_size": side_size}, "west": {"uv": side, "uv_size": side_size},
            "up": {"uv": side, "uv_size": side_size}, "down": {"uv": side, "uv_size": side_size}}
leg = {d: {"uv": [0, 8], "uv_size": [1, 12]} for d in ["north", "south", "east", "west"]}
leg.update({"up": {"uv": [0, 8], "uv_size": [1, 1]}, "down": {"uv": [0, 8], "uv_size": [1, 1]}})
mount = {d: {"uv": [4, 8], "uv_size": [3, 3]} for d in ["north", "south", "east", "west", "up", "down"]}
tube_side = {"uv": [0, 0], "uv_size": [12, 4]}
tube = {"north": {"uv": [12, 0], "uv_size": [4, 4]}, "south": {"uv": [16, 0], "uv_size": [4, 4]},
        "east": tube_side, "west": tube_side, "up": tube_side, "down": tube_side}
w("models/blocks/telescope.geo.json", {"format_version": "1.12.0", "minecraft:geometry": [{
  "description": {"identifier": "geometry.starfall.telescope", "texture_width": 32, "texture_height": 32,
                  "visible_bounds_width": 2, "visible_bounds_height": 2.5, "visible_bounds_offset": [0, 0.75, 0]},
  "bones": [{"name": "root", "pivot": [0, 0, 0], "cubes": [
    cube([-0.5, 0, -4], [1, 11, 1], leg, [0, 10, 0], [-18, 0, 0]),
    cube([-4, 0, 2.5], [1, 11, 1], leg, [0, 10, 0], [16, 0, -16]),
    cube([3, 0, 2.5], [1, 11, 1], leg, [0, 10, 0], [16, 0, 16]),
    cube([-1.5, 10, -1.5], [3, 3, 3], mount),
    cube([-2, 12, -6], [4, 4, 12], {k: (v if k in ("north", "south") else {"uv": [0, 0], "uv_size": [12, 4]}) for k, v in tube.items()}, [0, 14, 0], [-25, 0, 0])]}]}]})

# --- Armor attachables ---
for piece, geo, var, tex in [("helmet", "helmet", "helmet_layer_visible", 1), ("chestplate", "chestplate", "chest_layer_visible", 1),
                             ("leggings", "leggings", "leg_layer_visible", 2), ("boots", "boots", "boot_layer_visible", 1)]:
    w(f"attachables/starmetal_{piece}.json", {"format_version": "1.8.0", "minecraft:attachable": {"description": {
      "identifier": f"starfall:starmetal_{piece}",
      "materials": {"default": "armor", "enchanted": "armor_enchanted"},
      "textures": {"default": f"textures/models/armor/starmetal_{tex}", "enchanted": "textures/misc/enchanted_actor_glint"},
      "geometry": {"default": f"geometry.humanoid.armor.{geo}"},
      "scripts": {"parent_setup": f"v.{var} = 0.0;"},
      "render_controllers": ["controller.render.armor"]}}})

# --- Geometry --------------------------------------------------------------
w("models/entity/glimmer.geo.json", {"format_version": "1.12.0", "minecraft:geometry": [{
  "description": {"identifier": "geometry.starfall.glimmer", "texture_width": 32, "texture_height": 32,
                  "visible_bounds_width": 1.5, "visible_bounds_height": 1.5, "visible_bounds_offset": [0, 0.5, 0]},
  "bones": [
    {"name": "root", "pivot": [0, 0, 0]},
    {"name": "body", "parent": "root", "pivot": [0, 6, 0], "locators": {"core": [0, 6, 0]},
     "cubes": [{"origin": [-2.5, 3.5, -2.5], "size": [5, 5, 5], "uv": [0, 0]}]},
    {"name": "points", "parent": "body", "pivot": [0, 6, 0], "cubes": [
      {"origin": [-1, 8.5, -1], "size": [2, 2, 2], "uv": [0, 10]},
      {"origin": [-1, 1.5, -1], "size": [2, 2, 2], "uv": [0, 10]},
      {"origin": [-4.5, 5, -1], "size": [2, 2, 2], "uv": [0, 10]},
      {"origin": [2.5, 5, -1], "size": [2, 2, 2], "uv": [0, 10]},
      {"origin": [-1, 5, 2.5], "size": [2, 2, 2], "uv": [0, 10]}]}]}]})
w("models/entity/void_moth.geo.json", {"format_version": "1.12.0", "minecraft:geometry": [{
  "description": {"identifier": "geometry.starfall.void_moth", "texture_width": 64, "texture_height": 32,
                  "visible_bounds_width": 3, "visible_bounds_height": 2, "visible_bounds_offset": [0, 0.5, 0]},
  "bones": [
    {"name": "root", "pivot": [0, 0, 0]},
    {"name": "body", "parent": "root", "pivot": [0, 8, 0], "locators": {"core": [0, 8, 0]}, "cubes": [
      {"origin": [-2, 6, -3], "size": [4, 4, 6], "uv": [0, 0]},
      {"origin": [-1.5, 6.5, 3], "size": [3, 3, 5], "uv": [0, 10]}]},
    {"name": "head", "parent": "body", "pivot": [0, 8, -3], "cubes": [
      {"origin": [-2, 6, -6], "size": [4, 4, 3], "uv": [20, 0]}]},
    {"name": "antennae", "parent": "head", "pivot": [0, 10, -5], "cubes": [
      {"origin": [-1.5, 10, -7], "size": [0, 3, 3], "uv": [34, 0]},
      {"origin": [1.5, 10, -7], "size": [0, 3, 3], "uv": [34, 0]}]},
    {"name": "left_wing", "parent": "body", "pivot": [-2, 9.5, -1], "cubes": [
      {"origin": [-14, 9.5, -4], "size": [12, 0, 10], "uv": [0, 18]}]},
    {"name": "right_wing", "parent": "body", "pivot": [2, 9.5, -1], "cubes": [
      {"origin": [2, 9.5, -4], "size": [12, 0, 10], "uv": [0, 18], "mirror": True}]}]}]})

# --- Animations ------------------------------------------------------------
w("animations/glimmer.animation.json", {"format_version": "1.8.0", "animations": {
  "animation.starfall.glimmer.idle": {"loop": True, "animation_length": 2.0,
    "bones": {
      "body": {"position": [0, "math.sin(q.life_time * 180) * 0.8", 0]},
      "points": {"rotation": [0, "q.life_time * 90", 0], "scale": "1 + math.sin(q.life_time * 360) * 0.1"}},
    "particle_effects": {"0.0": {"effect": "aura", "locator": "core"}}}}})
w("animations/void_moth.animation.json", {"format_version": "1.8.0", "animations": {
  "animation.starfall.void_moth.fly": {"loop": True, "animation_length": 2.0,
    "bones": {
      "left_wing": {"rotation": [0, 0, "math.sin(q.life_time * 900) * 38 - 8"]},
      "right_wing": {"rotation": [0, 0, "-math.sin(q.life_time * 900) * 38 + 8"]},
      "body": {"position": [0, "math.sin(q.life_time * 900 - 60) * 0.6", 0]},
      "antennae": {"rotation": ["math.sin(q.life_time * 200) * 8 - 10", 0, 0]}},
    "particle_effects": {"0.0": {"effect": "aura", "locator": "core"}}},
  "animation.starfall.void_moth.look": {"loop": True,
    "bones": {"head": {"rotation": ["q.target_x_rotation", "q.target_y_rotation", 0]}}}}})
w("animation_controllers/shooting_star.animation_controllers.json", {"format_version": "1.10.0", "animation_controllers": {
  "controller.animation.starfall.shooting_star": {"initial_state": "default",
    "states": {"default": {"particle_effects": [{"effect": "trail"}]}}}}})

# --- Render controller & client entities -------------------------------------
w("render_controllers/starfall.render_controllers.json", {"format_version": "1.8.0", "render_controllers": {
  "controller.render.starfall.default": {"geometry": "Geometry.default", "materials": [{"*": "Material.default"}],
                                          "textures": ["Texture.default"], "is_hurt_color": {"r": 0.6, "g": 0.2, "b": 0.6, "a": 0.5}},
  "controller.render.starfall.glimmer": {"arrays": {"textures": {"Array.skins": ["Texture.default", "Texture.ice", "Texture.rose"]}},
                                          "geometry": "Geometry.default", "materials": [{"*": "Material.default"}],
                                          "textures": ["Array.skins[q.variant]"]}}})
w("entity/void_matriarch.entity.json", {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
  "identifier": "starfall:void_matriarch",
  "materials": {"default": "entity_emissive_alpha"},
  "textures": {"default": "textures/entity/starfall/void_matriarch"},
  "geometry": {"default": "geometry.starfall.void_moth"},
  "animations": {"fly": "animation.starfall.void_moth.fly", "look": "animation.starfall.void_moth.look"},
  "particle_effects": {"aura": "starfall:moth_aura"},
  "scripts": {"animate": ["fly", "look"]},
  "render_controllers": ["controller.render.starfall.default"],
  "spawn_egg": {"base_color": "#12081f", "overlay_color": "#ff9a7a"}}}})
w("entity/glimmer.entity.json", {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
  "identifier": "starfall:glimmer",
  "materials": {"default": "entity_emissive_alpha"},
  "textures": {"default": "textures/entity/starfall/glimmer", "ice": "textures/entity/starfall/glimmer_ice",
               "rose": "textures/entity/starfall/glimmer_rose"},
  "geometry": {"default": "geometry.starfall.glimmer"},
  "animations": {"idle": "animation.starfall.glimmer.idle"},
  "particle_effects": {"aura": "starfall:glimmer_aura"},
  "scripts": {"animate": ["idle"]},
  "render_controllers": ["controller.render.starfall.glimmer"],
  "spawn_egg": {"base_color": "#f7d978", "overlay_color": "#7fd6ff"}}}})
w("entity/void_moth.entity.json", {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
  "identifier": "starfall:void_moth",
  "materials": {"default": "entity_emissive_alpha"},
  "textures": {"default": "textures/entity/starfall/void_moth"},
  "geometry": {"default": "geometry.starfall.void_moth"},
  "animations": {"fly": "animation.starfall.void_moth.fly", "look": "animation.starfall.void_moth.look"},
  "particle_effects": {"aura": "starfall:moth_aura"},
  "scripts": {"animate": ["fly", "look"]},
  "render_controllers": ["controller.render.starfall.default"],
  "spawn_egg": {"base_color": "#25183a", "overlay_color": "#c9a4ff"}}}})
w("entity/shooting_star.entity.json", {"format_version": "1.10.0", "minecraft:client_entity": {"description": {
  "identifier": "starfall:shooting_star",
  "materials": {"default": "snowball"},
  "textures": {"default": "textures/items/starfall/shooting_star"},
  "geometry": {"default": "geometry.item_sprite"},
  "render_controllers": ["controller.render.item_sprite"],
  "animations": {"flying": "animation.actor.billboard", "trail_ctrl": "controller.animation.starfall.shooting_star"},
  "particle_effects": {"trail": "starfall:shooting_star_trail"},
  "scripts": {"animate": ["flying", "trail_ctrl"]}}}})
print("rp json written")

# --- Sounds ----------------------------------------------------------------
def snd(cat, files, vol=1.0, pitch=1.0, min_d=None, max_d=None):
    d = {"category": cat, "sounds": [{"name": f"sounds/starfall/{f}", "volume": vol, "pitch": pitch} for f in files]}
    if min_d is not None: d["min_distance"] = min_d
    if max_d is not None: d["max_distance"] = max_d
    return d
w("sounds/sound_definitions.json", {"format_version": "1.20.20", "sound_definitions": {
  "starfall.star.fall": snd("weather", ["star/fall"], 1.0, 1.0, 8, 96),
  "starfall.star.impact": snd("block", ["star/impact"], 1.0, 1.0, 4, 64),
  "starfall.star.collect": snd("player", ["star/collect"], 0.9),
  "starfall.star.cool": snd("block", ["star/cool"], 0.8, 1.0, 2, 32),
  "starfall.glimmer.ambient": snd("neutral", ["glimmer/ambient1", "glimmer/ambient2"], 0.5),
  "starfall.glimmer.hurt": snd("neutral", ["glimmer/hurt"], 0.7),
  "starfall.glimmer.death": snd("neutral", ["glimmer/death"], 0.8),
  "starfall.moth.ambient": snd("hostile", ["moth/ambient"], 0.6),
  "starfall.moth.hurt": snd("hostile", ["moth/hurt"], 0.8),
  "starfall.moth.death": snd("hostile", ["moth/death"], 0.9),
  "starfall.moth.devour": snd("hostile", ["moth/devour"], 1.0, 1.0, 4, 48),
  "starfall.altar.wish": snd("block", ["altar/wish"], 1.0),
  "starfall.shower.start": snd("ui", ["shower/start"], 0.9),
  "starfall.bloom.grow": snd("block", ["bloom/grow"], 0.7),
  "starfall.comet.fall": snd("weather", ["comet/fall"], 1.0),
  "starfall.matriarch.roar": snd("hostile", ["matriarch/roar"], 1.0, 1.0, 8, 96),
  "starfall.matriarch.pulse": snd("hostile", ["matriarch/pulse"], 1.0, 1.0, 4, 48),
  "starfall.matriarch.hurt": snd("hostile", ["moth/hurt"], 1.0, 0.6),
  "starfall.matriarch.death": snd("hostile", ["matriarch/roar"], 1.0, 0.7),
  "starfall.constellation": snd("ui", ["ui/constellation"], 0.9),
  "starfall.staff.cast": snd("player", ["staff/cast"], 0.8)}})
w("sounds.json", {"entity_sounds": {"entities": {
  "starfall:glimmer": {"volume": 1.0, "pitch": [0.9, 1.15], "events": {
     "ambient": "starfall.glimmer.ambient", "hurt": "starfall.glimmer.hurt", "death": "starfall.glimmer.death"}},
  "starfall:void_moth": {"volume": 1.0, "pitch": [0.85, 1.1], "events": {
     "ambient": "starfall.moth.ambient", "hurt": "starfall.moth.hurt", "death": "starfall.moth.death"}},
  "starfall:void_matriarch": {"volume": 1.0, "pitch": [0.55, 0.7], "events": {
     "ambient": "starfall.moth.ambient", "hurt": "starfall.matriarch.hurt", "death": "starfall.matriarch.death"}}}}})
print("sounds json written")
