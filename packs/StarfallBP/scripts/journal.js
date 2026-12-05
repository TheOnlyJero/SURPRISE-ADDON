import { ActionFormData } from "@minecraft/server-ui";
import { tr } from "./util.js";

/** Chapters and how many paragraphs each has in the lang files. */
const CHAPTERS = [
  { id: "falling", icon: "fallen_star", lines: 3 },
  { id: "glimmers", icon: "stardust", lines: 3 },
  { id: "moths", icon: "shooting_star", lines: 3 },
  { id: "starblooms", icon: "starseed", lines: 3 },
  { id: "altar", icon: "star_shard", lines: 3 },
  { id: "crafting", icon: "star_lantern", lines: 3 },
];
const ICON = "textures/items/starfall/";

/** @param {import("@minecraft/server").Player} player */
export async function openJournal(player) {
  const menu = new ActionFormData().title(tr("starfall.journal.title")).body(tr("starfall.journal.intro"));
  for (const c of CHAPTERS) menu.button(tr(`starfall.journal.${c.id}.title`), ICON + c.icon);
  let res;
  try {
    res = await menu.show(player);
  } catch {
    return;
  }
  if (res.canceled || res.selection === undefined) return;
  const ch = CHAPTERS[res.selection];
  if (!ch) return;
  /** @type {import("@minecraft/server").RawMessage[]} */
  const body = [];
  for (let i = 1; i <= ch.lines; i++) {
    if (i > 1) body.push({ text: "\n\n" });
    body.push(tr(`starfall.journal.${ch.id}.${i}`));
  }
  const page = new ActionFormData()
    .title(tr(`starfall.journal.${ch.id}.title`))
    .body({ rawtext: body })
    .button(tr("starfall.journal.back"));
  try {
    const r = await page.show(player);
    if (!r.canceled) await openJournal(player);
  } catch {
    /* ignore */
  }
}
