"use client";

import { useTranslations } from "next-intl";
import { LiquidToggleGroup } from "@/components/ui/LiquidToggleGroup";
import type { Executive360LayoutMode } from "@/lib/360/executive-360-view-persist";

const ICON_LIST = "/assets/icons/standard/list.svg";
const ICON_360_VIEW = "/assets/icons/standard/360-view.svg";

function LayoutToggleIcon({
  src,
  variant,
}: {
  src: string;
  variant?: "list" | "orbit";
}) {
  const iconClass =
    variant === "orbit"
      ? "executive-360-layout-toggle__icon executive-360-layout-toggle__icon--orbit"
      : variant === "list"
        ? "executive-360-layout-toggle__icon executive-360-layout-toggle__icon--list"
        : "executive-360-layout-toggle__icon";

  return (
    <img
      src={src}
      alt=""
      width={24}
      height={24}
      className={iconClass}
      aria-hidden
      draggable={false}
    />
  );
}

export function Executive360LayoutToggle({
  layout,
  onChange,
}: {
  layout: Executive360LayoutMode;
  onChange: (layout: Executive360LayoutMode) => void;
}) {
  const t = useTranslations("dashboard");

  return (
    <LiquidToggleGroup
      className="executive-360-layout-toggle"
      buttonClassName="executive-360-layout-toggle__btn"
      value={layout}
      onChange={onChange}
      orientation="vertical"
      ariaLabel={t("layoutToggleAria")}
      options={[
        {
          id: "standard",
          label: <LayoutToggleIcon src={ICON_LIST} variant="list" />,
          ariaLabel: t("layoutStandard"),
        },
        {
          id: "consolidated",
          label: <LayoutToggleIcon src={ICON_360_VIEW} variant="orbit" />,
          ariaLabel: t("layoutConsolidated"),
        },
      ]}
    />
  );
}