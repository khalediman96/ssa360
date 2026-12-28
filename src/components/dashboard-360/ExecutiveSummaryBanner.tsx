"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { ROLE_PERMISSION_MATRIX } from "@/lib/auth/rbac";
export function ExecutiveSummaryBanner({
  headline,
  subline,
}: {
  headline: string;
  subline: string;
}) {
  const t = useTranslations("dashboard");
  const { role, pushAudit } = useDemoSession();
  if (!role) return null;
  const canExport = ROLE_PERMISSION_MATRIX[role].canExportData;

  const onExport = async () => {
    pushAudit({
      action: "export",
      actorRole: role,
      detail: "Summary export requested",
    });
    window.open(
      `/api/360/export?format=json&subject=${encodeURIComponent(headline)}&role=${role}`,
      "_blank",
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle>{t("summaryBanner")}</CardTitle>
        <div className="flex gap-2">
          {canExport ? (
            <Button variant="secondary" onClick={onExport}>
              {t("export")}
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => window.print()}>
            {t("print")}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold text-[var(--ssa-earth)]">{headline}</p>
        <p className="mt-1 text-sm text-[var(--text-muted)] tabular-nums">
          {subline}
        </p>
      </CardContent>
    </Card>
  );
}