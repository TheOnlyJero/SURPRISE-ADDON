"""Static consistency checks for the Starfall packs. Run: python3 tools/validate.py"""
import json, os, re, glob, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BP, RP = f"{ROOT}/packs/StarfallBP", f"{ROOT}/packs/StarfallRP"
errors, checks = [], 0
def err(m): errors.append(m)
def ok(cond, m):
    global checks; checks += 1
    if not cond: err(m)
def load(p):
    try: return json.load(open(p, encoding="utf-8"))
    except Exception as e: err(f"JSON error {p}: {e}"); return {}

all_json = {p: load(p) for p in glob.glob(f"{ROOT}/packs/**/*.json", recursive=True)}
ok(all(isinstance(v, (dict, list)) for v in all_json.values()), "all JSON parses")

bpm, rpm = load(f"{BP}/manifest.json"), load(f"{RP}/manifest.json")
uuids = [bpm["header"]["uuid"], rpm["header"]["uuid"]] + [m["uuid"] for m in bpm["modules"] + rpm["modules"]]
ok(len(set(uuids)) == len(uuids), "manifest UUIDs unique")
ok(any(d.get("uuid") == rpm["header"]["uuid"] for d in bpm["dependencies"]), "BP depends on RP")
ok(any(d.get("uuid") == bpm["header"]["uuid"] for d in rpm["dependencies"]), "RP depends on BP")
ok(bpm["header"]["min_engine_version"] == [1, 26, 60] == rpm["header"]["min_engine_version"], "engine version 1.26.60")
ok(os.path.exists(f"{BP}/{[m for m in bpm['modules'] if m['type']=='script'][0]['entry']}"), "script entry exists")

terrain = load(f"{RP}/textures/terrain_texture.json")["texture_data"]
itemtex = load(f"{RP}/textures/item_texture.json")["texture_data"]
for k, v in {**terrain, **itemtex}.items():
    ok(os.path.exists(f"{RP}/{v['textures']}.png"), f"texture file for {k}")
geos = {}
for p in glob.glob(f"{RP}/models/**/*.geo.json", recursive=True):
    for g in load(p)["minecraft:geometry"]: geos[g["description"]["identifier"]] = g
lang = {}
for line in open(f"{RP}/texts/en_US.lang", encoding="utf-8"):
    if "=" in line: k, v = line.rstrip("\n").split("=", 1); lang[k] = v
es = {l.split("=",1)[0] for l in open(f"{RP}/texts/es_ES.lang", encoding="utf-8") if "=" in l}
ok(set(lang) == es, "en_US and es_ES have the same keys")

ids = set()
custom_components = set()
def scan_mi(mi, where):
    for inst in mi.values():
        ok(inst["texture"] in terrain, f"{where}: texture {inst['texture']} in terrain_texture")
for p in glob.glob(f"{BP}/blocks/*.json"):
    b = all_json[p]["minecraft:block"]; bid = b["description"]["identifier"]; ids.add(bid)
    comps = [b["components"]] + [x["components"] for x in b.get("permutations", [])]
    for c in comps:
        if "minecraft:material_instances" in c: scan_mi(c["minecraft:material_instances"], bid)
        g = c.get("minecraft:geometry")
        if isinstance(g, str) and not g.startswith("minecraft:"): ok(g in geos, f"{bid}: geometry {g}")
        if "minecraft:loot" in c: ok(os.path.exists(f"{BP}/{c['minecraft:loot']}"), f"{bid}: loot {c['minecraft:loot']}")
        if "minecraft:display_name" in c: ok(c["minecraft:display_name"] in lang, f"{bid}: lang {c['minecraft:display_name']}")
        custom_components |= {k for k in c if k.startswith("starfall:")}
    for c in comps:
        for inst_name in c.get("minecraft:material_instances", {}):
            pass
for p in glob.glob(f"{BP}/items/*.json"):
    it = all_json[p]["minecraft:item"]; iid = it["description"]["identifier"]; ids.add(iid); c = it["components"]
    ok(c["minecraft:icon"] in itemtex, f"{iid}: icon {c['minecraft:icon']}")
    ok(c["minecraft:display_name"]["value"] in lang, f"{iid}: lang name")
    custom_components |= {k for k in c if k.startswith("starfall:")}
    if "minecraft:block_placer" in c: ok(c["minecraft:block_placer"]["block"] in ids or os.path.exists(f"{BP}/blocks/{c['minecraft:block_placer']['block'].split(':')[1]}.json"), f"{iid}: placer block")
    if "minecraft:projectile" in c: ok(os.path.exists(f"{BP}/entities/{c['minecraft:projectile']['projectile_entity'].split(':')[1]}.json"), f"{iid}: projectile entity")
ents = {}
for p in glob.glob(f"{BP}/entities/*.json"):
    e = all_json[p]["minecraft:entity"]; eid = e["description"]["identifier"]; ents[eid] = e; ids.add(eid)
    ok(f"entity.{eid}.name" in lang, f"{eid}: lang name")
    for grp in [e["components"]] + list(e.get("component_groups", {}).values()):
        if "minecraft:loot" in grp: ok(os.path.exists(f"{BP}/{grp['minecraft:loot']['table']}"), f"{eid}: loot")
    for ev in e.get("events", {}).values():
        for g in ev.get("add", {}).get("component_groups", []) + ev.get("remove", {}).get("component_groups", []):
            ok(g in e.get("component_groups", {}), f"{eid}: event group {g}")
    if e["description"].get("is_spawnable"): ok(f"item.spawn_egg.entity.{eid}.name" in lang, f"{eid}: spawn egg name")
# Client entities
rcs = set()
for p in glob.glob(f"{RP}/render_controllers/*.json"): rcs |= set(load(p)["render_controllers"])
anims = set()
for p in glob.glob(f"{RP}/animations/*.json") + glob.glob(f"{RP}/animation_controllers/*.json"):
    d = load(p); anims |= set(d.get("animations", {})) | set(d.get("animation_controllers", {}))
parts = {load(p)["particle_effect"]["description"]["identifier"]: p for p in glob.glob(f"{RP}/particles/*.json")}
for p in glob.glob(f"{RP}/entity/*.json"):
    d = load(p)["minecraft:client_entity"]["description"]; eid = d["identifier"]
    ok(eid in ents, f"client entity {eid} has behavior")
    for g in d["geometry"].values(): ok(g in geos or g == "geometry.item_sprite", f"{eid}: geometry {g}")
    for t in d["textures"].values(): ok(os.path.exists(f"{RP}/{t}.png"), f"{eid}: texture {t}")
    for r in d["render_controllers"]: ok(r in rcs or r.startswith("controller.render.item_sprite"), f"{eid}: render controller {r}")
    for a in d.get("animations", {}).values(): ok(a in anims or a == "animation.actor.billboard", f"{eid}: animation {a}")
    for a in d.get("scripts", {}).get("animate", []): ok(a in d.get("animations", {}), f"{eid}: animate {a} declared")
    for pe in d.get("particle_effects", {}).values(): ok(pe in parts, f"{eid}: particle {pe}")
for eid in ents: ok(os.path.exists(f"{RP}/entity/{eid.split(':')[1]}.entity.json"), f"{eid}: client entity file")
# Animations reference locators/particle keys that exist
for p in glob.glob(f"{RP}/animations/*.json"):
    for an, a in load(p)["animations"].items():
        for fr in a.get("particle_effects", {}).values():
            ok(fr["effect"] in ("aura", "trail"), f"{an}: particle key {fr['effect']}")
# Particle textures
for pid, p in parts.items():
    t = load(p)["particle_effect"]["description"]["basic_render_parameters"]["texture"]
    ok(os.path.exists(f"{RP}/{t}.png"), f"{pid}: texture")
# Loot & recipes reference defined items
def item_ok(name):
    return not name.startswith("starfall:") or name in ids
for p in glob.glob(f"{BP}/loot_tables/**/*.json", recursive=True):
    for pool in all_json[p]["pools"]:
        for en in pool["entries"]: ok(item_ok(en["name"]), f"{p}: item {en['name']}")
for p in glob.glob(f"{BP}/recipes/*.json"):
    r = all_json[p]; body = r.get("minecraft:recipe_shaped") or r.get("minecraft:recipe_shapeless")
    names = [body["result"]["item"]] + [v["item"] for v in body.get("key", {}).values()] + [v["item"] for v in body.get("ingredients", [])]
    for n in names: ok(item_ok(n), f"{p}: item {n}")
    if "pattern" in body:
        used = set("".join(body["pattern"])) - {" "}
        ok(used == set(body["key"]), f"{p}: pattern keys match")
# Scripts
src = "\n".join(open(f).read() for f in glob.glob(f"{BP}/scripts/*.js"))
registered = set(re.findall(r'registerCustomComponent\(\s*"([^"]+)"', src))
ok(custom_components <= registered, f"custom components registered: missing {custom_components - registered}")
ok(registered <= custom_components, f"registered components used in JSON: unused {registered - custom_components}")
cfg = open(f"{BP}/scripts/config.js").read()
sounds = load(f"{RP}/sounds/sound_definitions.json")["sound_definitions"]
sound_block = re.search(r'SOUND = \{([^}]*)\}', cfg).group(1)
used_sounds = set(re.findall(r'"(starfall\.[a-z_.]+)"', sound_block)) | set(re.findall(r'sound\([^,]+,\s*"(starfall\.[a-z_.]+)"', src))
for s in used_sounds: ok(s in sounds, f"script sound {s} defined")
for sid, sd in sounds.items():
    for snd in sd["sounds"]: ok(os.path.exists(f"{RP}/{snd['name']}.ogg"), f"{sid}: file {snd['name']}")
part_block = re.search(r'PARTICLE = \{([^}]*)\}', cfg).group(1)
for pid in set(re.findall(r'"(starfall:[a-z_]+)"', part_block)): ok(pid in parts, f"particle {pid} defined")
keys = set(re.findall(r'tr\(\s*"([^"]+)"', src))
for k in keys: ok(k in lang, f"lang key {k}")
for wid in re.findall(r'id: "([a-z_]+)",\s*\n\s*cost', src):
    for suf in ["", ".granted", ".fail"]: ok(f"starfall.wish.{wid}{suf}" in lang, f"wish lang {wid}{suf}")
for cid, n in re.findall(r'\{ id: "([a-z]+)", icon: "[a-z_]+", lines: (\d) \}', src):
    for i in range(1, int(n) + 1): ok(f"starfall.journal.{cid}.{i}" in lang, f"journal {cid}.{i}")
    ok(f"starfall.journal.{cid}.title" in lang, f"journal {cid}.title")
for icon in set(re.findall(r'icon: "([a-z_]+)"', src)):
    ok(os.path.exists(f"{RP}/textures/items/starfall/{icon}.png"), f"UI icon {icon}")
# Textures are PNG with expected sizes
from struct import unpack
def png_size(p):
    with open(p, "rb") as f: h = f.read(24)
    return unpack(">II", h[16:24])
for p in glob.glob(f"{RP}/textures/items/starfall/*.png"): ok(png_size(p) == (16, 16), f"{p} is 16x16")
ok(png_size(f"{RP}/textures/blocks/starfall/fallen_star.png") == (16, 64), "fallen_star flipbook 16x64")

print(f"{checks} checks, {len(errors)} errors")
for e in errors: print("  ✗", e)
sys.exit(1 if errors else 0)
