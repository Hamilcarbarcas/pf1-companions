// Classes whose levels grant no feats or skill ranks (DESIGN.md §18): the default Change values.
//
// Run from the module root:  node tools/tests/level-grants.test.mjs

import assert from "node:assert/strict";

globalThis.Hooks = { on: () => {}, once: () => {} };

const { featDelta, rankDelta, noBackgroundRanks } = await import(new URL("../../src/scripts/level-grants.mjs", import.meta.url));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`ok  ${name}`);
}

const cls = ({ hd, feats = false, skills = false, kind = null, perLevel = 0, subType = "base" }) => ({
  system: { subType, skillsPerLevel: perLevel, hitDice: hd },
  flags: { "pf1-companions": { ...(kind ? { kind } : {}), ...(feats ? { noLevelFeats: true } : {}), ...(skills ? { noLevelSkills: true } : {}) } },
  _stats: {},
});

const actor = (classes, { mindless = false } = {}) => ({
  itemTypes: { class: classes },
  system: { mindless, attributes: { hd: { total: classes.filter((c) => c.system.subType !== "mythic").reduce((n, c) => n + c.system.hitDice, 0) } } },
});

// ---- feats: PF1's featsFromLevels is ceil(HD / 2)

const ceilHalf = (hd) => Math.ceil(hd / 2);
const feats = (classes, opts) => featDelta(actor(classes, opts), ceilHalf);

test("no flagged class: no change", () => {
  assert.equal(feats([cls({ hd: 4 })]), 0);
});

test("living shadow 5: all three level feats go", () => {
  assert.equal(feats([cls({ hd: 5, feats: true })]), -3);
});

test("flagged class beside an ordinary one: only the ordinary HD count", () => {
  // ceil(3 / 2) - ceil(6 / 2) = 2 - 3
  assert.equal(feats([cls({ hd: 3, feats: true }), cls({ hd: 3 })]), -1);
});

test("mythic classes are not flagged classes", () => {
  assert.equal(feats([cls({ hd: 3, feats: true, subType: "mythic" }), cls({ hd: 4 })]), 0);
});

test("feats: mindless left alone", () => {
  assert.equal(feats([cls({ hd: 4, feats: true })], { mindless: true }), 0);
});

// ---- skill ranks

const PF1 = (intMod) => ({ perLevel: (p, i) => Math.max(1, p + i), intMod });
/** astora-mod's house rule: no 1-rank minimum for a class under 1 rank per level. */
const ASTORA = (intMod) => ({ perLevel: (p, i) => (p >= 1 ? Math.max(1, p + i) : Math.max(0, p + i)), intMod });

test("familiar 5 (Int 6) under PF1's rules: its 5 minimum ranks go", () => {
  assert.equal(rankDelta(actor([cls({ hd: 5, skills: true, kind: "familiar" })]), PF1(-2)), -5);
});

test("same familiar under astora's rule: it has 0, so 0 goes", () => {
  assert.equal(rankDelta(actor([cls({ hd: 5, skills: true, kind: "familiar" })]), ASTORA(-2)), 0);
});

test("familiar at Int 14 under astora's rule: the +2 per HD goes too", () => {
  assert.equal(rankDelta(actor([cls({ hd: 5, skills: true, kind: "familiar" })]), ASTORA(2)), -10);
});

test("animal companion (not flagged) keeps its adventure ranks", () => {
  assert.equal(rankDelta(actor([cls({ hd: 4, perLevel: 1, kind: "animalCompanion" })]), PF1(-4)), 0);
});

test("flagged class beside a PC class: only the flagged class's share", () => {
  assert.equal(rankDelta(actor([cls({ hd: 3, skills: true, kind: "familiar" }), cls({ hd: 2, perLevel: 4 })]), PF1(0)), -3);
});

test("feats flag alone leaves skill ranks", () => {
  assert.equal(rankDelta(actor([cls({ hd: 5, feats: true })]), PF1(0)), 0);
});

test("skills: mindless left alone", () => {
  assert.equal(rankDelta(actor([cls({ hd: 5, skills: true })], { mindless: true }), PF1(0)), 0);
});

// ---- background ranks: which classes astora's counters leave out

test("background ranks: companion classes and hand-flagged classes give none", () => {
  assert.equal(noBackgroundRanks(cls({ hd: 4, kind: "animalCompanion" })), true);
  assert.equal(noBackgroundRanks(cls({ hd: 4, skills: true })), true);
  assert.equal(noBackgroundRanks(cls({ hd: 4 })), false);
  assert.equal(noBackgroundRanks(cls({ hd: 4, feats: true })), false);
});

console.log(`\n${passed} passed`);
