"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { LiquidToggleGroup } from "@/components/ui/LiquidToggleGroup";
import type { Search360Result } from "@/types/360.types";
import {
  executive360FileScopeFromResult,
  executive360FileScopeHref,
  householdFileSearchFromIndividual,
  individualFileSearchFromHousehold,
  type Executive360FileScope,
} from "@/lib/360/executive-360-file-scope";
import { writePersistedExecutive360Search } from "@/lib/360/executive-360-search-persist";

const ICON_HOME = "/assets/icons/standard/home-simple.svg";
const ICON_USER = "/assets/icons/standard/profile.svg";

function FileScopeIcon({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      width={24}
      height={24}
      className="executive-360-file-scope-toggle__icon"
      aria-hidden
      draggable={false}
    />
  );
}

export function Executive360FileScopeToggle({
  result,
}: {
  result: Search360Result;
}) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const scope = executive360FileScopeFromResult(result);
  /** Household → individual always opens HOH; tooltip should say so on household view. */
  const individualScopeLabel =
    result.view === "household"
      ? t("fileScopeHeadOfHousehold")
      : t("fileScopeIndividual");

  const onChange = (next: Executive360FileScope) => {
    if (next === scope) return;
    const target =
      next === "household" && result.view === "individual"
        ? householdFileSearchFromIndividual(result.payload)
        : next === "individual" && result.view === "household"
          ? individualFileSearchFromHousehold(result.payload)
          : null;
    if (!target) return;
    writePersistedExecutive360Search(target);
    router.replace(executive360FileScopeHref(target));
  };

  return (
    <LiquidToggleGroup
      className="executive-360-file-scope-toggle"
      buttonClassName="executive-360-file-scope-toggle__btn"
      value={scope}
      onChange={onChange}
      orientation="vertical"
      ariaLabel={t("fileScopeToggleAria")}
      options={[
        {
          id: "household",
          label: <FileScopeIcon src={ICON_HOME} />,
          ariaLabel: t("fileScopeHousehold"),
        },
        {
          id: "individual",
          label: <FileScopeIcon src={ICON_USER} />,
          ariaLabel: individualScopeLabel,
        },
      ]}
    />
  );
}