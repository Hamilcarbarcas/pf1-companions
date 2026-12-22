# PF1 Companions

Familiars and animal companions for Pathfinder 1e, linked to their master and advanced from the master's level.

**Manifest URL:** `https://github.com/Hamilcarbarcas/pf1-companions/releases/latest/download/module.json`

## Requirements
- Foundry VTT v14
- PF1e system v12.1
- astora-mod, PF1 Enhanced Links

## Contents

- [Granting a companion](#granting-a-companion)
- [Choosing the companion](#choosing-the-companion)
- [Companion classes](#companion-classes)
- [Commanding a companion](#commanding-a-companion)
- [Familiars](#familiars)
- [Other companions](#other-companions)
- [Sheet warnings](#sheet-warnings)
- [The Companions list](#the-companions-list)
- [Formulas](#formulas)
- [Compendiums](#compendiums)
- [Updating from Foundry v13](#updating-from-foundry-v13)

## Granting a companion

Any feature can grant a companion. Open the feature, go to its **Advanced** tab, and fill in the
**Companion Grant** section (hidden until used: tick it under **Optional Sections** on the same tab):

- **Grants**: Animal Companion, Familiar, or Other Companion (see [Other companions](#other-companions)).
- **Effective Level**: a formula in the master's roll data, such as `@classes.druid.level` or
  `@classes.ranger.level - 3`. When several features grant the same companion, their levels add up.

## Choosing the companion

Once the feature is on a character, the section shows a **Companion** row. Click **Choose** and
pick an actor you own, or drag an actor from the sidebar onto the row. **Clear** releases it.

The picker searches by name and filters by actor type and folder. **Hide unavailable** hides actors
that already belong to another master.

Choosing links the actor's token, matches the master's disposition, and, when a GM chooses, gives
the master's players the same ownership of the companion.

A companion can't have companions of its own, and an actor can only be one master's companion.

## Companion classes

Choosing a companion also gives it the grant's **companion class**, if it doesn't have one: the
**Animal Companion** class from the Companion Features compendium, unless you drop a different
class onto the grant's **Companion Class** row. If the actor has racial Hit Dice or another
companion class, you're asked whether to remove them, since the companion class provides its Hit
Dice.

The class's level always equals the master's effective level. Hit Dice (PF1's **Animal** HD
progression), base attack bonus, saves, skill ranks, and feats follow the animal companion table,
and its hit points are set to the average for its Hit Dice. Its features (Link, Share Spells, Evasion, and so on) are added and
removed as the level changes. They appear in their own **Companion Features** section of the
Features tab, which only shows on actors that have one.

A paladin's mount uses the **Bonded Mount** class instead: the same progression, plus an
Intelligence of at least 6, the celestial template at 11th level, and spell resistance equal to the
paladin's level + 11 at 15th.

## Commanding a companion

A master gets a **Command Companion** item (named *Command Wolf* for a wolf) for each feature that
grants an animal companion or bonded mount, in the combat tab's Combat Options section. Using it
opens astora-mod's Handle Animal roll dialog with that companion: pick the command, and the card
records it for the GM. Link applies: a free action to handle (DC 10 for a trick it knows), a move
action to push (DC 25), +4 on the check, and no ranks needed. The same holds when you command your
companion from the plain **Handle Animal** option.

A linked animal companion shows a **Tricks** section on its Features tab even before it knows any,
with its bonus trick allowance in the count. See astora-mod's Handle Animal README.

## Familiars

A familiar gets the **Familiar** class, whose level is the master's level. The familiar counts as
having that many Hit Dice, and takes from its master:

- half the master's maximum hit points;
- the master's base attack bonus, with Strength or Dexterity (whichever is higher) for natural
  attacks;
- for each save, the better of its own base save (Fortitude +2, Reflex +2, Will +0) or the master's;
- for each skill, the better of its own ranks or the master's.

Its Intelligence, natural armor, and abilities follow the familiar table, and it counts as a magical
beast. A paladin's bonded mount becomes a magical beast at 11th level the same way. Its levels
grant no feats (the Familiar class has **No Feats from Levels** ticked): a familiar's feats are its
species', so any you add show as excess on the Features tab.

The master gets two features while the familiar is linked:

- **Familiar Bonus**, the bonus the familiar's species grants (such as +3 Stealth for a cat). Use it
  to mark the familiar **away** (more than a mile off), which switches the bonus off; use it again to
  bring it back. The eye button in the Companions list does the same.
- **Alertness (Familiar)**, on while the familiar's token is next to the master's.

Both are managed for you: they can't be deleted while the familiar is linked.

## Other companions

**Other Companion** is for a companion that is neither an animal companion nor a familiar, such as a
shadowdancer's living shadow. Its grant has to name its companion class (drop one on the
**Companion Class** row): the class decides which numbers come from the master, the same way the
Familiar class does for familiars.

**Living Shadow** is the first. The shadowdancer's Living Shadow feature grants it, with the
shadowdancer's class level as its level. Build the shadow from a new NPC with the **Shadow (Living
Shadow)** species from Companion Features, then choose it on the feature. It takes from its master:

- half the master's maximum hit points;
- the master's base attack bonus;
- base saves: Fortitude as the master's, Reflex the master's +2, Will the master's +1.

Linking blanks its Strength and Constitution, which a shadow doesn't have. It gets Alertness and
Dodge, and at 8th level becomes a **Greater Shadow** (better scores, Reflex +3, a 1d8 touch, Spring
Attack). Its levels grant no other feats: its class has **No Feats from Levels** ticked
(after HD Progression on the class sheet), so the feat count is just the feats the class gives it. The penalty for losing it (a level drain) is in its description, not automated.

## Sheet warnings

A companion's feat count follows its class: a class with **No Feats from Levels** ticked (Familiar,
Living Shadow) adds no feats for its levels; the feats the class itself grants stay free. The feat
count's tooltip shows what was taken off as a **No Feats from Levels** line. A companion built
before a class had the box gets it when the world loads, unless you set the box yourself.

With Little Helper, linking a companion also marks it ready for Little Helper's new-actor guide,
which would otherwise flag its ability scores (a species keeps them at 10) and its empty
inventory. Untick it in Little Helper's per-actor overrides to get the guide back.

Skill ranks work the same way: a class with **No Skill Ranks from Levels** ticked (Familiar, Living
Shadow) adds no skill ranks for its levels, whatever the companion's Intelligence, shown as a **No
Skill Ranks from Levels** line in the rank count's tooltip. No companion class grants background
skill ranks; an animal companion keeps its normal ranks.

## The Companions list

Characters with a granting feature get a **Companions** list at the top of their **Features** tab:
the companion, the feature that grants it, its effective level, and its hit points. Click the
companion to open its sheet, the crosshairs to find its token, the eye to mark a familiar away or
present, or the broken link to release it.

A companion's **Summary** tab names its master.

## Formulas

| Formula | On | Value |
| --- | --- | --- |
| `@master.<path>` | a companion | anything from the master's roll data, e.g. `@master.attributes.hp.max` |
| `@companion.level` | a companion | its effective level |
| `@companions.animalCompanion.level` | a master | effective level of its animal companion grants |
| `@companions.familiar.level` | a master | effective level of its familiar grants |

A companion's values update whenever its master changes.

## Compendiums

- **Companions & Familiars**: species races for animal companions and familiars, with their attacks
  and advancement. To make a companion, create an NPC, drop a companion class and a species race on
  it, then choose it on the master's feature. The attacks are astora-mod's natural attacks; a species
  whose attack hits harder or softer, or comes in a different number, also gets astora-mod's matching
  modifier (Strong Attack (Bite), Extra Attack (Slam), and so on).
- **Companion Features**: the companion classes and their abilities.

## Updating from Foundry v13

After PF1 has updated the world, a GM runs this once in the console. It switches the Animal
Companion and Bonded Mount classes on actors to PF1's own Animal HD progression (the same Hit Dice
at every level), and moves the familiar's Magical Beast type onto PF1's own creature type field.
Until it runs, a familiar has no creature type: it loses Animal but does not gain Magical Beast.

```js
await game.modules.get("pf1-companions").api.migrateV14({ dryRun: false });
```

Without `dryRun: false` it only reports what it would change. Add `packs: true` to update every
unlocked compendium as well.
