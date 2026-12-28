"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ManagementAlert } from "@/types/360.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { pickLocalized } from "@/lib/utils/localized";
import { DetailEmptyState } from "@/components/ui/EmptyState";

export function ManagementAlertsPanel({
  alerts,
}: {
  alerts: ManagementAlert[];
}) {
  const t = useTranslations("dashboard");
  const tEmpty = useTranslations("detail.empty");
  const locale = useLocale();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("managementAlerts")}</CardTitle>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <DetailEmptyState message={tEmpty("noAlerts")} icon="alerts" />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-[var(--text-muted)]">
                <th className="pb-2">Title</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Severity</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id}>
                  <td className="py-2">
                    {pickLocalized(a.title, locale)}
                  </td>
                  <td className="py-2">{pickLocalized(a.status, locale)}</td>
                  <td className="py-2">{a.severity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}