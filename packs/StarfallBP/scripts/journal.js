import { ActionFormData } from "@minecraft/server-ui";
import { tr } from "./util.js";
import { CONSTELLATIONS, unlocked } from "./constellations.js";

/** Chapters and how many paragraphs each has in the lang files. */
const CHAPTERS = [
  { id: "falling", icon: "fallen_star", lines: 3 },
  { id: "glimmers", icon: "stardust", lines: 3 },
  { id: "moths", icon: "shooting_star", lines: 3 },
  { id: "starblooms", icon: "starseed", lines: 3 },
  { id: "altar", icon: "star_shard", lines: 3 },
  { id: "comets", icon: "astral_core", lines: 3 },
  { id: "matriarch", icon: "void_heart", lines: 3 },
  { id: "starmetal", icon: "starmetal_chestplate", lines: 3 },
  { id: "wonders", icon: "starcaller_staff", lines: 3 },
  { id: "crafting", icon: "star_lantern", lines: 3 },
  { id: "crafting2", icon: "starmetal_ingot", lines: 3 },
];
const ICON = "textures/items/starfall/";

/** @param {import("@minecraft/server").Player} player */
function constellationPage(player) {
  const have = unlocked(player);
  /** @type {import("@minecraft/server").RawMessage[]} */
  const body = [tr("starfall.journal.constellations.intro"), { text: `\n§7${have.length}/${CONSTELLATIONS.length}\n` }];
  for (const id of CONSTELLATIONS) {
    const got = have.includes(id);
    body.push({ text: got ? "\n§e* §f" : "\n§8- §7" }, tr(`starfall.const.${id}`), { text: got ? "§r\n  §7" : "§r\n  §8" }, tr(`starfall.const.${id}.desc`));
  }
  return body;
}

/** @param {import("@minecraft/server").Player} player */
export async function openJournal(player) {
  const menu = new ActionFormData().title(tr("starfall.journal.title")).body(tr("starfall.journal.intro"));
  menu.button(tr("starfall.journal.constellations.title"), ICON + "star_compass");
  for (const c of CHAPTERS) menu.button(tr(`starfall.journal.${c.id}.title`), ICON + c.icon);
  let res;
  try {
    res = await menu.show(player);
  } catch {
    return;
  }
  if (res.canceled || res.selection === undefined) return;
  /** @type {import("@minecraft/server").RawMessage[]} */
  let body = [];
  let titleKey;
  if (res.selection === 0) {
    titleKey = "starfall.journal.constellations.title";
    body = constellationPage(player);
  } else {
    const ch = CHAPTERS[res.selection - 1];
    if (!ch) return;
    titleKey = `starfall.journal.${ch.id}.title`;
    for (let i = 1; i <= ch.lines; i++) {
      if (i > 1) body.push({ text: "\n\n" });
      body.push(tr(`starfall.journal.${ch.id}.${i}`));
    }
  }
  const page = new ActionFormData().title(tr(titleKey)).body({ rawtext: body }).button(tr("starfall.journal.back"));
  try {
    const r = await page.show(player);
    if (!r.canceled) await openJournal(player);
  } catch {
    /* ignore */
  }
}
