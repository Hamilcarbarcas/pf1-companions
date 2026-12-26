# Changelog

All notable changes to this module are documented here. Release notes are taken from the section
matching each release tag.

## [Unreleased]

### Fixed
- The companion row's hit points tooltip shows its text instead of a raw key.

**Needs Foundry v14 and PF1 v12.1.** libWrapper is no longer needed. After PF1 has updated the
world, a GM runs the update call in the README once.

### Changed for Foundry v14 and PF1 v12
- **Animal Companion and Bonded Mount use PF1's own Animal HD progression,** after the update call.
  Hit Dice are the same at every level.
- **Magical Beast uses PF1's own creature type field,** after the update call. Until then a familiar
  has no creature type.
- **No Feats from Levels and No Skill Ranks from Levels show as their own line** in the feat count's
  and the skill rank count's tooltips, instead of a lower count.
- **Alertness (Familiar) needs the familiar on the same Scene Level** as its master.

### Added
- **No Feats from Levels** option on companion classes: the class's levels grant no feats (feats the
  class itself grants stay free). The Familiar and Living Shadow classes have it on, so their sheets no
  longer report missing feats; companions built earlier pick it up when the world loads.
- **No Skill Ranks from Levels** option on companion classes, on for Familiar and Living Shadow: their levels
  grant no skill ranks (familiars use their master's ranks instead).
- Companion classes no longer grant background skill ranks; an animal companion keeps its normal ranks.
- Linking a companion marks it ready for Little Helper's new-actor guide, so its sheet doesn't flag its
  ability scores and empty inventory. Companions already linked are marked when the world loads.
- **Other Companion** grant kind: the companion class sets which numbers come from the master
  (hit points, base attack bonus, base saves, skills), the way the Familiar class does.
- **Living Shadow** companion class, **Shadow (Living Shadow)** species, **Incorporeal Touch**, and
  **Greater Shadow** (8th level), for the shadowdancer's living shadow.
- Linking a companion whose species has no Strength or Constitution blanks those scores.
- **Companions & Familiars** (species races) and **Companion Features** (classes and abilities)
  compendiums, in a "PF1 Companions" compendium folder.
- **Companion Grant** section on a feature's Advanced tab: what the feature grants and its
  effective-level formula.
- Choosing a companion on a granting feature, from a picker (search by name, filter by type and
  folder, hide unavailable actors) or by dropping an actor. Choosing links
  the companion's token, matches the master's disposition, and (for a GM) copies the master's
  ownership.
- **Companions** list on a master's Features tab, and a "Companion of" line on a companion's
  Summary tab.
- `@master`, `@companion.level`, and `@companions.<kind>.level` formula data. Companions update when
  their master changes.
- **Animal Companion** class and its features (Link, Share Spells, Natural Armor Bonus, Str/Dex
  Bonus, Bonus Tricks, Evasion, Devotion, Multiattack, Improved Evasion) in Companion Features.
- Choosing a companion adds its companion class (default or the grant's own), offering to remove
  racial Hit Dice and other companion classes. The class's level follows the master's effective
  level, with average hit points.
- **Companion Features** section on the Features tab, shown only on actors that have one.
- **Familiar** class and features: Hit Dice equal to the master's level; half the master's hit
  points, the master's base attack bonus, and the better of its own or the master's saves and skill
  ranks; Intelligence and natural armor by level; Improved Evasion, Share Spells, Empathic Link,
  Deliver Touch Spells, Speak with Master, Speak with Animals of Its Kind, Spell Resistance, Scry on
  Familiar.
- **Magical Beast** feature: familiars (and bonded mounts from 11th level) count as magical beasts.
- **Familiar Bonus** and **Alertness (Familiar)** on the master while a familiar is linked; mark the
  familiar away or present from Familiar Bonus or the Companions list.
- **Companions & Familiars** filled: 187 animal companion and 99 familiar species, each a race with its
  size, speeds, ability scores, natural armor, senses, and natural attacks; animal companions advance at
  their listed level, and familiars carry the bonus their master gains.
- Species attacks are astora-mod's natural attacks. A species whose attack deals more or less damage than
  standard, or has more or fewer of it, carries one of astora-mod's natural attack modifiers (Strong Attack,
  Weak Attack, Extra Attack, and the like).
- **Bonded Mount** class for a paladin's mount: the animal companion progression plus Intelligence
  of at least 6, the celestial template at 11th level, and spell resistance (paladin level + 11) at
  15th.

- **Command Companion** on the master, one per feature granting an animal companion: opens astora-mod's
  Handle Animal dialog with that companion, with Link's free action to handle, move action to push, and +4. A
  linked animal companion shows astora-mod's Tricks section and its bonus trick allowance.

### Fixed
- A grant's effective-level formula using `@class.level` resolved to 0 for the companion, though the
  formula preview showed the class level. It now resolves against the feature's own class, as the preview does.
- A companion class added to an actor by hand now counts as its companion class: no warning when choosing it,
  and no second class added on linking.
- A companion's token showed its own hit points instead of the ones from its master until its sheet
  was opened. Its token bars, and an unlinked token's actor, now refresh whenever the master's data
  changes.

### Changed
- The **Companion Grant** section is hidden on features that don't grant a companion. Tick it under **Optional Sections** on the Advanced tab to show it (shared sheet kit 1.8.0).
