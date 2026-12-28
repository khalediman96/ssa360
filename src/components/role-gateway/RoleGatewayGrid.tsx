"use client";

import {
  BriefcaseBusiness,
  Crown,
  Layers3,
  Network,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { MANAGEMENT_ROLES } from "@/lib/auth/rbac";
import type { ManagementRole } from "@/types/360.types";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { RoleCard } from "@/components/role-gateway/RoleCard";

const ROLE_ICONS: Record<ManagementRole, LucideIcon> = {
  EXECUTIVE_DIRECTOR: Crown,
  DIRECTOR: Network,
  SECTION_HEAD: Layers3,
  AUTHORIZED_MANAGEMENT: BriefcaseBusiness,
  AUTHORIZED_SUPPORT: ShieldCheck,
};

export function RoleGatewayGrid() {
  const t = useTranslations("roleGateway");
  const router = useRouter();
  const { selectRole } = useDemoSession();

  const onSelect = (role: ManagementRole) => {
    selectRole(role, { audit: true, persist: true });
    router.push(`/executive-360?role=${role}`);
  };

  return (
    <div className="role-gateway-grid" role="list" aria-label={t("gridAria")}>
      {MANAGEMENT_ROLES.map((role) => (
        <div key={role} role="listitem" className="min-h-0">
          <RoleCard role={role} icon={ROLE_ICONS[role]} onSelect={onSelect} />
        </div>
      ))}
    </div>
  );
}