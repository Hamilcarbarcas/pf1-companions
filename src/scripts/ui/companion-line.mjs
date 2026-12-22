/**
 * "Companion of <master>" line at the top of a companion's Summary tab. DESIGN.md §8.4
 *
 * Read from the mirror flag so it renders before the index exists; the level only once it does.
 */

import { KIND_LABELS, MIRROR_FLAG, MODULE_ID } from "../constants.mjs";
import { companionLevel, isBuilt } from "../links.mjs";
import { registerSheetSection } from "../../common/sheet/inject.mjs";

const MARKER = "pfcomp-companion-of";

const t = (key) => game.i18n.localize(key);
const esc = foundry.utils.escapeHTML;

function render(sheet) {
  const actor = sheet.actor;
  const mirror = actor?.getFlag(MODULE_ID, MIRROR_FLAG);
  if (!mirror?.actor) return null;

  const master = fromUuidSync(mirror.actor);
  const info = isBuilt() ? companionLevel(actor) : null;
  const parts = [
    master
      ? `<a class="${MARKER}-master" data-uuid="${esc(master.uuid)}">${esc(master.name)}</a>`
      : esc(t("PF1COMP.Grant.Missing")),
    esc(t(KIND_LABELS[mirror.kind] ?? "PF1COMP.Kind.none")),
  ];
  if (info) parts.push(game.i18n.format("PF1COMP.Line.Level", { level: info.level }));

  return `<div class="${MARKER}"><i class="fa-solid fa-paw"></i> ${t("PF1COMP.Line.CompanionOf")} ${parts.join(" · ")}</div>`;
}

function activate(_sheet, el, { signal }) {
  el.querySelector(`.${MARKER}-master`)?.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      fromUuidSync(event.currentTarget.dataset.uuid)?.sheet?.render({ force: true });
    },
    { signal }
  );
}

export function registerHooks() {
  registerSheetSection({
    id: `${MODULE_ID}.companion-line`,
    host: "actor",
    part: "summary",
    position: "afterbegin",
    // Opening the master is not an edit.
    play: "interactive",
    render,
    activate,
  });
}
