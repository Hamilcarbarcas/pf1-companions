/**
 * Public API: game.modules.get("pf1-companions").api. DESIGN.md §9
 */

import { classKind, grantItems, sumLevels } from "./grants.mjs";
import { companionLevel, getCompanions, getLinks, getMaster, link, rebuild, reconcileMirrors, unlink } from "./links.mjs";
import { noBackgroundRanks } from "./level-grants.mjs";
import { scheduleAll } from "./master-items.mjs";
import { scheduleReset } from "./refresh.mjs";
import { pickCompanion } from "./ui/picker.mjs";
import { migrateV14 } from "./v14-migration.mjs";

export const api = {
  /** A class item is one of this mod's companion classes (by kind flag or compendium source). */
  isCompanionClass: (cls) => !!classKind(cls),
  /** A class whose levels give no background ranks (no Change target exists): astora-mod's rank counters read it. */
  noBackgroundRanks,
  /** The master of a companion, or null. */
  getMaster,
  /** Companions of a master, optionally of one kind. */
  getCompanions,
  /** Link entries of a companion: [{ master, item }]. */
  getLinks,
  /** `{ master, kind, level }` for a companion, or null. */
  companionLevel,
  /** A master's effective level for a kind, over all its granting features. */
  getLevel: (master, kind) => sumLevels(grantItems(master, kind), master.getRollData()),
  link,
  unlink,
  pick: pickCompanion,
  /** One-off at cutover: v13 data into its v14 places. Dry run by default. */
  migrateV14,
  /** Rebuild the index, repair mirrors (GM), reset every companion, reconcile master items. */
  async refresh() {
    rebuild();
    await reconcileMirrors();
    scheduleReset(game.actors.filter((a) => getLinks(a).length).map((a) => a.id));
    scheduleAll();
  },
};
