"use client";

import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import {
  RBAC_MODULE_KEYS,
  roleModuleAccess,
  type RbacModuleKey,
} from "@/lib/auth/rbac";
import type { ManagementRole } from "@/types/360.types";

export function RoleCard({
  role,
  icon: Icon,
  onSelect,
}: {
  role: ManagementRole;
  icon: LucideIcon;
  onSelect: (role: ManagementRole) => void;
}) {
  const t = useTranslations("roleGateway");

  return (
    <button
      type="button"
      className={cn("role-gateway-card", "group text-start")}
      onClick={() => onSelect(role)}
    >
      <span className="role-gateway-card__icon-wrap" aria-hidden>
        <Icon className="role-gateway-card__icon" strokeWidth={1.75} />
      </span>
      <span className="role-gateway-card__body">
        <span className="role-gateway-card__title">
          {t(`roles.${role}.name`)}
        </span>
        <span className="role-gateway-card__summary">
          {t(`roles.${role}.summary`)}
        </span>
        <span className="role-gateway-card__pills" role="list">
          {RBAC_MODULE_KEYS.map((module) => (
            <ModulePill key={module} role={role} module={module} />
          ))}
        </span>
      </span>
      <span className="role-gateway-card__cta">{t("enterDashboard")}</span>
    </button>
  );
}

function ModulePill({
  role,
  module,
}: {
  role: ManagementRole;
  module: RbacModuleKey;
}) {
  const t = useTranslations("roleGateway");
  const unlocked = roleModuleAccess(role, module);

  return (
    <span
      role="listitem"
      className={cn(
        "role-gateway-pill",
        unlocked
          ? "role-gateway-pill--unlocked"
          : "role-gateway-pill--restricted",
      )}
    >
      <span className="sr-only">
        {unlocked ? t("pillUnlocked", { module: t(`modules.${module}`) }) : t("pillRestricted", { module: t(`modules.${module}`) })}
      </span>
      <span aria-hidden>{t(`modules.${module}`)}</span>
    </span>
  );
}