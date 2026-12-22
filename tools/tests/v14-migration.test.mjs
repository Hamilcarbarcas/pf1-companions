// v14 cutover migration (v14-migration plan § 5).
//
// Run from the module root:  node tools/tests/v14-migration.test.mjs

import assert from "node:assert/strict";

class ForcedDeletion {}
globalThis.foundry = { data: { operators: { ForcedDeletion } } };

const { itemUpdate } = await import(new URL("../../src/scripts/v14-migration.mjs", import.meta.url));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`ok  ${name}`);
}

test("our animal companion formula becomes PF1's animal progression", () => {
  const u = itemUpdate({ type: "class", system: { progression: "custom", customHD: "ceil((@item.level + 1) * 0.75)" } });
  assert.equal(u["system.progression"], "animal");
  assert.equal(u["system.customHD"], "");
});

test("any other custom formula stays custom", () => {
  assert.equal(itemUpdate({ type: "class", system: { progression: "custom", customHD: "@item.level * 2" } }), null);
});

test("already migrated: nothing to do", () => {
  assert.equal(itemUpdate({ type: "class", system: { progression: "animal", customHD: "" } }), null);
});

test("creature type add moves to system.creatureTypes, remove stays", () => {
  const u = itemUpdate({
    type: "feat",
    system: { creatureTypes: ["dragon"] },
    flags: { "pf1-companions": { creatureType: { add: "magicalBeast", remove: ["animal"] } } },
  });
  assert.deepEqual(u["system.creatureTypes"], ["dragon", "magicalBeast"]);
  assert.ok(u["flags.pf1-companions.creatureType.add"] instanceof ForcedDeletion);
  assert.equal(Object.keys(u).length, 2);
});

test("remove alone: no change", () => {
  assert.equal(itemUpdate({ type: "feat", system: {}, flags: { "pf1-companions": { creatureType: { remove: ["animal"] } } } }), null);
});

console.log(`\n${passed} passed`);
