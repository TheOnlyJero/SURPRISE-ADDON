# Decision log

- **Target:** Bedrock 1.26.60 (latest stable on 2026-12-05, per Mojang/bedrock-samples
  `version.json`). `min_engine_version [1,26,60]`; entity/block/item format 1.26.x.
- **Script API:** `@minecraft/server` 2.11.0 and `@minecraft/server-ui` 2.3.0, the
  stable modules released with 1.26.60 (npm publish dates 2026-10-27). No beta APIs,
  so no experimental toggles are needed.
- **Star events are script-driven**, not entities: a falling star is particles + a
  block placement, which is cheap and needs no pathing.
- **Void Moth uses vex-style physics** (no gravity, no collision). It phases
  through blocks, which fits the "void" theme and avoids flying-pathfinding bugs.
- **Crops harvest via script** (`onPlayerBreak` reads the growth state), because loot
  tables cannot read block states.
- **Pixel art** is generated in code with the Codixel core (`pixel.js`): hue-shifted
  ramps, `rimLight` + `selout` outline on items/plants/particles. Tiling block
  textures use bevel shading instead of an outline, like vanilla blocks.
  Codixel normally previews every step with the user; the brief asks for full
  autonomy and secrecy, so I reviewed every sheet myself instead.
- **References:** official vanilla textures from Mojang/bedrock-samples
  (amethyst shard, glowstone dust, nether star, compass, sweet berry bush,
  stone bricks, lantern, end stone).
- **Sounds:** short custom OGGs synthesized with ffmpeg (chimes, chirps), plus
  vanilla sounds where they already fit.
- **Landing rules:** stars never land on water, leaves, glass, fences or walls; they crush
  small plants and snow layers instead of floating above them.
- **Gorged moths** remember eaten stars both in memory and in an entity dynamic property, so the
  shards drop even if the entity is already invalid when the death event runs.
- **Schema note:** the Blockception schema wants `hover_height` as an object; the official 1.26 Allay
  uses an array, so the Glimmer follows the official file.
- **Validation:** `tsc --checkJs` against the official typings, `tools/validate.py` (cross-references)
  and `tools/schema_check.py` (community JSON schemas). No in-game testing was possible.

## v1.1 expansion
- **Theme first:** every addition hangs off the night sky loop (stars → comets → the moths' mother),
  so the add-on grows deeper instead of wider.
- **Starmetal = iron + shard** keeps it reachable mid-game while still needing nights of star hunting.
  Diamond tier, but the bonuses only work at night, so it doesn't replace netherite.
- **Tool durability by script:** custom pickaxes don't lose durability on their own, so `gear.js`
  applies the vanilla Unbreaking formula. Weapons already wear on hit.
- **Comet crater only replaces natural blocks** (regex in `comets.js`) so it never destroys builds.
- **Matriarch at most once per shower night** (`matriarchDone`, reset at nightfall); she dissolves
  at dawn if not defeated and can come back on the next shower.
- **Boss bar without a name key:** `minecraft:boss` shows the entity name, avoiding a raw lang key.
- **Glimmer variants** use `minecraft:variant` + a render controller array, like vanilla cats.
- **Food in the Equipment tab** (`itemGroup.name.miscFood` / `potion`): the 1.26 schema has no
  "food" category.
- **Reused models:** the Matriarch reuses the moth geometry at 2.6x scale with its own texture,
  and armor uses vanilla humanoid armor geometry via attachables.
