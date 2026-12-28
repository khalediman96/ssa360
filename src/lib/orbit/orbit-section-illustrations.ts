const ORBIT_ILLUSTRATION_BASE = "/assets/images/orbit";
const KIT_ICON_BASE = "/assets/icons";
const SSA_ICONS_BASE = "/assets/ssaIcons";

/** `ssa-skills/components/ssaIcons/Total-members.svg` — household total / family members KPIs. */
export const TOTAL_MEMBERS_ILLUSTRATION_SRC = `${SSA_ICONS_BASE}/${encodeURIComponent("Total-members.svg")}`;

/**
 * Maps orbit section id → ssa-skills illustration filename (`assets/images/*.svg`).
 * IDs follow BRD module order in `build-orbit-sections.ts`.
 */
const ORBIT_SECTION_KIT_ICON: Partial<Record<number, string>> = {};

const ORBIT_SECTION_ILLUSTRATION_FILE: Record<number, string> = {
  0: "application and membeship.svg",
  1: "Benefit amount.svg",
  2: "Eligibility and income.svg",
  3: "compliance.svg",
  4: "OpenCOC.svg",
  5: "empowerment.svg",
  /** Home visits — field visit illustration from kit (`Group 7517.svg`). */
  6: "Group 7517.svg",
  7: "fund recovery.svg",
  8: "History.svg",
  9: "wealth and assets.svg",
  10: "payment on hold.svg",
  11: "Household income.svg",
  12: "compliance.svg",
  13: "deductions.svg",
};

export function orbitSectionIllustrationSrc(
  sectionId: number,
  illustrationSrc?: string,
): string {
  if (illustrationSrc) {
    return illustrationSrc;
  }
  const kitIcon = ORBIT_SECTION_KIT_ICON[sectionId];
  if (kitIcon) {
    return `${KIT_ICON_BASE}/${encodeURIComponent(kitIcon)}`;
  }
  const file =
    ORBIT_SECTION_ILLUSTRATION_FILE[sectionId] ?? "unknown.svg";
  return `${ORBIT_ILLUSTRATION_BASE}/${encodeURIComponent(file)}`;
}