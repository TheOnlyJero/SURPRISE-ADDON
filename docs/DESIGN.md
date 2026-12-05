# Starfall — Design

**One line:** On clear nights, stars fall to the Overworld. Race to them before
dawn, before the Void Moths eat them, and turn their light into a garden,
companions and wishes.

## Core loop
1. **Night falls** → stars streak across the sky and crash near players
   (script-driven event with a trail, a sky beam and an impact).
2. **Reach the star** → mine the *Fallen Star* for *Star Shards*. Glimmers
   (friendly star spirits) gather around it; Void Moths come to devour it.
3. **Dawn** → any star left unclaimed cools into *Starstone* (building block,
   used for the Wishing Altar). Wild Glimmers return to the sky.
4. **Grow** → Star Shards → *Stardust* → *Starseeds*. *Starblooms* only grow at
   night under open sky; tamed Glimmers make them grow faster.
5. **Wish** → the *Wishing Altar* spends shards on powerful boons, including
   calling a meteor shower.

## Content
| Kind | Id | Role |
|---|---|---|
| Block | `starfall:fallen_star` | Glowing, short-lived resource node |
| Block | `starfall:starstone`, `starfall:starstone_bricks` | Cooled star, building blocks |
| Block | `starfall:starbloom` | 4-stage night crop |
| Block | `starfall:star_lantern` | Light source |
| Block | `starfall:wishing_altar` | Wish menu (server-ui) |
| Item | `star_shard`, `stardust`, `starseed` | Resources |
| Item | `star_compass` | Points to the nearest fallen star |
| Item | `shooting_star` | Throwable, extra damage to Void Moths |
| Item | `star_journal` | In-game guide (given on first join) |
| Entity | `starfall:glimmer` | Tameable star spirit, boosts Starblooms |
| Entity | `starfall:void_moth` | Night hunter that eats stars and attacks |
| Entity | `starfall:shooting_star` | Projectile |
| Item | `starmetal_ingot`, `starmetal_*` armor, sword, pickaxe | v1.1 mid/late-game gear tier |
| Item | `astral_core`, `void_heart` | Rare drops (comet core, Matriarch) |
| Item | `starcaller_staff` | Homing star bolt, costs stardust |
| Item | `comet_cookie`, `starlight_tonic` | Food with effects |
| Block | `polished_starstone`, `chiseled_starstone`, `starstone_pillar`, `starglass` | Decor |
| Block | `comet_core` | Comet impact node |
| Block | `telescope` | Moon phase, shower forecast, one star per night |
| Entity | `starfall:void_matriarch` | Boss on shower nights |

## Events
- **Starfall:** ~3–5 stars per player per night.
- **Meteor shower:** on new-moon nights, or when wished for: many more stars.
- **Comets (v1.1):** 15% of nights (60% during showers) one landing is a comet with a crater.
- **Matriarch (v1.1):** at midnight on shower nights, at most once per shower night.
- **Constellations (v1.1):** 10 per-player achievements stored as a player dynamic property.
