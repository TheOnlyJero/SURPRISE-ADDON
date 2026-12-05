import { world } from "@minecraft/server";

/**
 * Persistent world state, saved as JSON in world dynamic properties.
 * @typedef {{x:number,y:number,z:number,born:number,cool?:boolean}} StarRecord
 */

const STARS_KEY = "starfall:stars";
const STATE_KEY = "starfall:state";

/** @type {StarRecord[] | undefined} */
let stars;
/** @type {{shower:boolean, wishShower:boolean, weather:string, wasNight:boolean} | undefined} */
let state;

/** @returns {StarRecord[]} */
export function getStars() {
  if (!stars) {
    try {
      const raw = world.getDynamicProperty(STARS_KEY);
      stars = typeof raw === "string" ? JSON.parse(raw) : [];
    } catch {
      stars = [];
    }
  }
  return /** @type {StarRecord[]} */ (stars);
}

export function saveStars() {
  world.setDynamicProperty(STARS_KEY, JSON.stringify(getStars()));
}

/** @param {import("@minecraft/server").Vector3} loc */
export function findStarIndex(loc) {
  const x = Math.floor(loc.x), y = Math.floor(loc.y), z = Math.floor(loc.z);
  return getStars().findIndex((s) => s.x === x && s.y === y && s.z === z);
}

/** @param {import("@minecraft/server").Vector3} loc */
export function removeStar(loc) {
  const i = findStarIndex(loc);
  if (i >= 0) {
    getStars().splice(i, 1);
    saveStars();
  }
}

export function getState() {
  if (!state) {
    const defaults = { shower: false, wishShower: false, weather: "Clear", wasNight: false };
    try {
      const raw = world.getDynamicProperty(STATE_KEY);
      state = typeof raw === "string" ? { ...defaults, ...JSON.parse(raw) } : defaults;
    } catch {
      state = defaults;
    }
  }
  return /** @type {{shower:boolean, wishShower:boolean, weather:string, wasNight:boolean}} */ (state);
}

export function saveState() {
  world.setDynamicProperty(STATE_KEY, JSON.stringify(getState()));
}
