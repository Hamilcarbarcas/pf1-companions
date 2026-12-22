/**
 * v14 cutover: companion data PF1's own migration doesn't touch (v14-migration plan § 5).
 *
 * Run once at cutover, after PF1 v12 has migrated the world (and, for packs, after
 * pf1.migrations.migrateModules()). Safe to run twice: each step leaves nothing for a second run.
 *
 *   await game.modules.get("pf1-companions").api.migrateV14()                                // dry run, world
 *   await game.modules.get("pf1-companions").api.migrateV14({ dryRun: false })               // write, world
 *   await game.modules.get("pf1-companions").api.migrateV14({ dryRun: false, packs: true })  // also every unlocked Item/Actor pack
 *
 * Steps:
 *  1. HD progression (CMP-1): a class whose custom HD formula is our animal companion formula
 *     takes PF1's own "animal" progression (the same HD at every level 1 to 20) and drops the
 *     formula. PF1's migration made it "custom"; any other formula stays custom.
 *  2. Creature type (CMP-5): an item's `creatureType.add` flag becomes PF1's own
 *     `system.creatureTypes`, which PF1 adds to the actor while the item is active. `remove`
 *     stays in the flag: PF1 has no native way to take a type away.
 */

import { CREATURE_TYPE_FLAG, MODULE_ID } from "./constants.mjs";

/** Our v13 animal companion HD formula; PF1's "animal" progression gives the same numbers. */
const ANIMAL_HD = "ceil((@item.level+1)*0.75)";
const squash = (formula) => String(formula ?? "").replace(/\s+/g, "");

/** One item's update from its source data, or null. */
export function itemUpdate(source) {
  const update = {};
  if (source.type === "class" && squash(source.system?.customHD) === ANIMAL_HD) {
    update["system.progression"] = "animal";
    update["system.customHD"] = "";
  }
  const add = source.flags?.[MODULE_ID]?.[CREATURE_TYPE_FLAG]?.add;
  if (add) {
    const types = new Set(source.system?.creatureTypes ?? []);
    types.add(add);
    update["system.creatureTypes"] = [...types];
    update[`flags.${MODULE_ID}.${CREATURE_TYPE_FLAG}.add`] = new foundry.data.operators.ForcedDeletion();
  }
  return Object.keys(update).length ? update : null;
}

/** Updates for a set of items; `only` limits them to these ids (an unlinked token's own items). */
function itemUpdates(items, only = null) {
  const updates = [];
  for (const item of items) {
    if (only && !only.has(item.id)) continue;
    const update = itemUpdate(item._source);
    if (update) updates.push({ _id: item.id, ...update });
  }
  return updates;
}

/**
 * Move pf1-companions' v13 data into its v14 places. GM only.
 * @param {object} [options]
 * @param {boolean} [options.dryRun=true]  Report only.
 * @param {boolean|string[]} [options.packs=false]  Also packs: true for every unlocked Item and
 *   Actor pack, or a list of pack ids. A locked pack is reported and skipped.
 * @returns {Promise<{document: string, items: number}[]>}
 */
export async function migrateV14({ dryRun = true, packs = false } = {}) {
  if (!game.user.isGM) {
    ui.notifications.warn(`${MODULE_ID} v14 migration is GM only.`);
    return [];
  }
  const rows = [];
  const failed = [];

  const run = async (label, items, commit, only = null) => {
    try {
      const updates = itemUpdates(items, only);
      if (!updates.length) return;
      rows.push({ document: label, items: updates.length });
      if (!dryRun) await commit(updates);
    } catch (err) {
      failed.push(label);
      console.error(`${MODULE_ID} | v14 migration: "${label}" failed:`, err);
    }
  };

  for (const actor of game.actors) {
    await run(`Actor: ${actor.name}`, actor.items, (u) => actor.updateEmbeddedDocuments("Item", u));
  }
  for (const scene of game.scenes) {
    for (const token of scene.tokens) {
      if (token.actorLink || !token.actor) continue;
      // Only what the delta overrides: the rest is the world actor's, migrated above.
      const own = new Set((token.delta?._source.items ?? []).map((i) => i._id));
      if (!own.size) continue;
      const actor = token.actor;
      await run(`Token: ${token.name} (${scene.name})`, actor.items, (u) => actor.updateEmbeddedDocuments("Item", u), own);
    }
  }
  await run("World items", game.items, (u) => Item.implementation.updateDocuments(u));

  if (packs) {
    const wanted = Array.isArray(packs) ? new Set(packs) : null;
    for (const pack of game.packs) {
      if (wanted ? !wanted.has(pack.collection) : !["Item", "Actor"].includes(pack.documentName)) continue;
      if (pack.locked) {
        rows.push({ document: `Pack (locked, skipped): ${pack.collection}`, items: 0 });
        continue;
      }
      const docs = await pack.getDocuments();
      if (pack.documentName === "Item") {
        await run(`Pack: ${pack.collection}`, docs, (u) => Item.implementation.updateDocuments(u, { pack: pack.collection }));
      } else if (pack.documentName === "Actor") {
        for (const actor of docs) {
          await run(`Pack: ${pack.collection} / ${actor.name}`, actor.items, (u) => actor.updateEmbeddedDocuments("Item", u));
        }
      }
    }
  }

  console.table(rows);
  if (failed.length) ui.notifications.warn(`${MODULE_ID} v14 migration: ${failed.length} failed. See the console.`);
  const total = rows.reduce((n, r) => n + r.items, 0);
  ui.notifications.info(
    dryRun
      ? `${MODULE_ID} v14 migration dry run: ${total} items would change. See the console.`
      : `${MODULE_ID} v14 migration: ${total} items migrated.`
  );
  return rows;
}
