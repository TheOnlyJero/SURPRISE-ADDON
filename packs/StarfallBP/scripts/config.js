// Starfall — shared constants.
export const ID = {
  fallenStar: "starfall:fallen_star",
  starstone: "starfall:starstone",
  starbloom: "starfall:starbloom",
  starShard: "starfall:star_shard",
  stardust: "starfall:stardust",
  compass: "starfall:star_compass",
  journal: "starfall:star_journal",
  glimmer: "starfall:glimmer",
  moth: "starfall:void_moth",
  shootingStar: "starfall:shooting_star",
  cometCore: "starfall:comet_core",
  matriarch: "starfall:void_matriarch",
  astralCore: "starfall:astral_core",
  staff: "starfall:starcaller_staff",
  starmetalArmor: ["starfall:starmetal_helmet", "starfall:starmetal_chestplate", "starfall:starmetal_leggings", "starfall:starmetal_boots"],
};

export const PARTICLE = {
  trail: "starfall:star_trail",
  impact: "starfall:star_impact",
  beacon: "starfall:star_beacon",
  glimmerDust: "starfall:glimmer_dust",
  mothDust: "starfall:moth_dust",
  wish: "starfall:wish_burst",
};

export const SOUND = {
  fall: "starfall.star.fall",
  impact: "starfall.star.impact",
  collect: "starfall.star.collect",
  cool: "starfall.star.cool",
  devour: "starfall.moth.devour",
  wish: "starfall.altar.wish",
  shower: "starfall.shower.start",
  bloom: "starfall.bloom.grow",
  comet: "starfall.comet.fall",
  roar: "starfall.matriarch.roar",
  pulse: "starfall.matriarch.pulse",
  constellation: "starfall.constellation",
  staff: "starfall.staff.cast",
};

/** Ticks of day when stars may fall (vanilla night is 13000–23000). */
export const NIGHT_START = 13000;
export const NIGHT_END = 23000;

/** Chance per player per second that a star falls nearby. ~4 per night. */
export const STAR_CHANCE = 0.008;
/** Same, during a meteor shower. ~25 per night. */
export const SHOWER_CHANCE = 0.05;

export const STAR_MIN_DIST = 18;
export const STAR_MAX_DIST = 44;
/** Most stars tracked at once; the oldest cools early beyond this. */
export const MAX_STARS = 48;

export const MOTH_CHANCE = 0.45;
export const MOTH_SHOWER_CHANCE = 0.25;
/** Seconds a Void Moth must feed on a star to devour it. */
export const MOTH_EAT_SECONDS = 4;

/** Chance that a comet falls on a given night (normal / meteor shower). */
export const COMET_CHANCE = 0.15;
export const COMET_SHOWER_CHANCE = 0.6;
