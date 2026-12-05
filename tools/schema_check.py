"""Validates pack JSON against the community Bedrock schemas
(github.com/Blockception/Minecraft-bedrock-json-schemas).
Usage: python3 tools/schema_check.py /path/to/Minecraft-bedrock-json-schemas"""
import json, glob, os, sys
from pathlib import Path
import referencing
from referencing import Registry, Resource
from jsonschema import Draft7Validator
base = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/bjs")
ROOT = Path(__file__).resolve().parent.parent
registry = Registry(retrieve=lambda uri: Resource.from_contents(json.load(open(uri.replace("file://", ""))), default_specification=referencing.jsonschema.DRAFT7))
pairs = {
 "behavior/blocks/blocks.json": "packs/StarfallBP/blocks/*.json",
 "behavior/items/items.json": "packs/StarfallBP/items/*.json",
 "behavior/entities/entities.json": "packs/StarfallBP/entities/*.json",
 "behavior/loot_tables/loot_tables.json": "packs/StarfallBP/loot_tables/**/*.json",
 "behavior/recipes/recipes.json": "packs/StarfallBP/recipes/*.json",
 "resource/entity/entity.json": "packs/StarfallRP/entity/*.json",
 "resource/particles/particles.json": "packs/StarfallRP/particles/*.json",
 "resource/models/entity/model_entity.json": "packs/StarfallRP/models/**/*.json",
 "resource/animations/actor_animation.json": "packs/StarfallRP/animations/*.json",
 "resource/animation_controllers/animation_controller.json": "packs/StarfallRP/animation_controllers/*.json",
 "resource/sounds/sound_definitions.json": "packs/StarfallRP/sounds/sound_definitions.json",
 "resource/sounds.json": "packs/StarfallRP/sounds.json",
 "resource/textures/terrain_texture.json": "packs/StarfallRP/textures/terrain_texture.json",
 "resource/textures/item_texture.json": "packs/StarfallRP/textures/item_texture.json",
 "resource/textures/flipbook_textures.json": "packs/StarfallRP/textures/flipbook_textures.json",
 "resource/render_controllers/render_controllers.json": "packs/StarfallRP/render_controllers/*.json",
}
fails = 0
for sch, pat in pairs.items():
    sp = base / sch
    schema = json.load(open(sp)); schema["$id"] = "file://" + str(sp)
    v = Draft7Validator(schema, registry=registry)
    for f in sorted(glob.glob(str(ROOT / pat), recursive=True)):
        errs = list(v.iter_errors(json.load(open(f))))
        if errs:
            fails += 1
            print("FAIL", os.path.relpath(f, ROOT))
            for e in errs[:6]: print("   -", "/".join(map(str, e.absolute_path)), ":", e.message[:200])
print("schema failures:", fails)
