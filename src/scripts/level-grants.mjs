/**
 * Classes whose levels grant no feats or no skill ranks: familiars, the Living Shadow. DESIGN.md §18
 *
 * Both are negative default Changes, so every reader of PF1's numbers (the sheet, the level-up
 * dialog, Little Helper) sees them, and the sheet's tooltips list them as a line of their own.
 *
 * Feats: PF1 allows `featsFromLevels` (ceil(HD / 2)) plus `bonusFeats` Changes. A class flagged
 * `noLevelFeats` takes its hit dice out of that count. The feats the class grants by level need
 * nothing here: pf1-enhanced-links already adds one bonus feat per class-association feat.
 *
 * Skill ranks: PF1 allows max(1, skills per level + Int) per HD, plus `bonusSkillRanks` Changes. A
 * class flagged `noLevelSkills` gives its share back. Under astora-mod's rank rules (no 1-rank
 * minimum, item Intelligence left out) the class's share is what those rules leave it, so the same
 * rules take it off. Background ranks have no Change target: astora-mod's rank counters leave them
 * out for classes `api.noBackgroundRanks` names (§18.3).
 */

import { CLASS_FLAG, MODULE_ID, NO_LEVEL_FEATS_FLAG, NO_LEVEL_SKILLS_FLAG } from "./constants.mjs";
import { classKind } from "./grants.mjs";
import { registerSheetSection } from "../common/sheet/inject.mjs";
import { bindFields } from "../common/sheet/field-bind.mjs";

const LOG = `${MODULE_ID} | level-grants:`;
const MARKER = "pfc-level-grants";

/** Roll data key for the lazy rank value; see `onRollData`. */
export const ROLL_KEY = "pf1Companions";

const t = (key) => game.i18n.localize(key);

export const flagged = (cls, flag) => !!cls?.flags?.[MODULE_ID]?.[flag];
const flaggedClasses = (actor, flag) =>
  (actor.itemTypes?.class ?? []).filter((c) => c.system?.subType !== "mythic" && flagged(c, flag));

const isMindless = (actor) => !!actor.system?.mindless;

/* -------------------------------------------- */
/*  Feats                                       */
/* -------------------------------------------- */

/** Feats PF1 gives for this many HD. */
function pf1FeatsFromLevels(hd, tier) {
  return pf1.dice.RollPF.safeRollSync(pf1.config.featsFromLevels, { hd, tier }).total ?? 0;
}

/**
 * The change to PF1's feat count from flagged classes: feats for the unflagged HD less feats for
 * all HD. 0 or less.
 */
export function featDelta(actor, featsFromLevels = pf1FeatsFromLevels) {
  // PF1 gives mindless actors no feats from levels; nothing to take out.
  if (isMindless(actor)) return 0;
  const classes = flaggedClasses(actor, NO_LEVEL_FEATS_FLAG);
  if (!classes.length) return 0;
  const exempt = classes.reduce((n, c) => n + (c.system.hitDice ?? 0), 0);
  const total = actor.system?.attributes?.hd?.total ?? 0;
  const tier = actor.system?.details?.mythicTier ?? 0;
  return featsFromLevels(Math.max(0, total - exempt), tier) - featsFromLevels(total, tier);
}

/* -------------------------------------------- */
/*  Skill ranks                                 */
/* -------------------------------------------- */

/** PF1's ranks per Hit Die for a class: at least 1, whatever the class and Int. */
const pf1PerLevel = (perLevel, intMod) => Math.max(1, perLevel + intMod);

/** The rank rules in force: astora-mod's when it is on, else PF1's. */
function rankRules(actor) {
  const astora = game.astoraMod?.skillRanks;
  if (astora?.perLevel && astora?.budgetIntMod) {
    return { perLevel: astora.perLevel, intMod: astora.budgetIntMod(actor) };
  }
  return { perLevel: pf1PerLevel, intMod: actor.system?.abilities?.int?.mod ?? 0 };
}

/**
 * The change to the rank budget from flagged classes: each one's ranks per HD, taken off. 0 or less.
 * Reads the final Intelligence modifier, so it is evaluated after the other Changes.
 */
export function rankDelta(actor, rules = rankRules(actor)) {
  // Mindless actors get nothing from classes in PF1's count already.
  if (isMindless(actor)) return 0;
  let delta = 0;
  for (const cls of flaggedClasses(actor, NO_LEVEL_SKILLS_FLAG)) {
    const hd = cls.system.hitDice ?? 0;
    if (hd) delta -= rules.perLevel(cls.system.skillsPerLevel || 0, rules.intMod) * hd;
  }
  return delta;
}

/** A class whose levels give no background ranks: a companion class, or one flagged by hand. §18.3 */
export const noBackgroundRanks = (cls) => !!classKind(cls) || flagged(cls, NO_LEVEL_SKILLS_FLAG);

/* -------------------------------------------- */
/*  Changes                                     */
/* -------------------------------------------- */

function onDefaultChanges(actor, changes) {
  if (!(actor instanceof Actor) || !["character", "npc"].includes(actor.type)) return;
  try {
    const feats = featDelta(actor);
    if (feats) {
      changes.push(
        new pf1.models.components.MetaChange({
          formula: String(feats),
          value: feats,
          target: "bonusFeats",
          type: "untyped",
          flavor: t("PF1COMP.LevelGrants.NoFeats"),
        })
      );
    }
    if (flaggedClasses(actor, NO_LEVEL_SKILLS_FLAG).length) {
      changes.push(
        new pf1.models.components.MetaChange({
          formula: `@${ROLL_KEY}.levelRanks`,
          target: "bonusSkillRanks",
          type: "untyped",
          flavor: t("PF1COMP.LevelGrants.NoSkills"),
          // Last of all, so the Intelligence modifier is final when it evaluates.
          priority: -1000,
        })
      );
    }
  } catch (err) {
    console.error(LOG, `level grant changes failed for ${actor.name}`, err);
  }
}

/** Lazy: roll data is rebuilt once per applied Change, and only the final one counts. */
function onRollData(doc, rollData) {
  if (!(doc instanceof Actor) || !["character", "npc"].includes(doc.type)) return;
  const ns = (rollData[ROLL_KEY] ??= {});
  Object.defineProperty(ns, "levelRanks", { get: () => rankDelta(doc), enumerable: true, configurable: true });
}

/* -------------------------------------------- */
/*  Class sheet checkboxes                      */
/* -------------------------------------------- */

const ROWS = [
  { flag: NO_LEVEL_FEATS_FLAG, label: "PF1COMP.LevelGrants.NoFeats", hint: "PF1COMP.LevelGrants.NoFeatsHint" },
  { flag: NO_LEVEL_SKILLS_FLAG, label: "PF1COMP.LevelGrants.NoSkills", hint: "PF1COMP.LevelGrants.NoSkillsHint" },
];

/** Only companion classes, or one already flagged by hand. */
function showsRows(cls) {
  if (cls?.type !== "class" || cls.system?.subType === "mythic") return false;
  return !!cls.flags?.[MODULE_ID]?.[CLASS_FLAG] || ROWS.some((r) => flagged(cls, r.flag));
}

function renderRows() {
  const rows = ROWS.map(
    ({ flag, label, hint }) => `
  <div class="form-group" data-tooltip="${hint}">
    <label>${t(label)}</label>
    <div class="form-fields"><input type="checkbox" data-field="${flag}"></div>
  </div>`
  ).join("");
  return `<div class="${MARKER}">${rows}</div>`;
}

function activateRows(app, el) {
  const cls = app.item;
  const own = cls.flags?.[MODULE_ID] ?? {};
  bindFields(el, {
    doc: cls,
    base: `flags.${MODULE_ID}`,
    values: Object.fromEntries(ROWS.map((r) => [r.flag, !!own[r.flag]])),
    fields: Object.fromEntries(ROWS.map((r) => [r.flag, { type: "checkbox" }])),
  });
}

export function registerHooks() {
  Hooks.on("pf1.change.defaults", onDefaultChanges);
  Hooks.on("pf1.rollData", onRollData);

  registerSheetSection({
    id: `${MODULE_ID}.level-grants`,
    host: "item",
    part: "details",
    // After HD Progression, whichever progression is picked; mythic classes have none.
    anchor: '.form-group:has(> .form-fields > select[name="system.progression"])',
    required: true,
    when: (app) => showsRows(app.item),
    render: renderRows,
    activate: activateRows,
  });
}
