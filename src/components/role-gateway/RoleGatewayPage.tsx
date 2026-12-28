"use client";

import { useTranslations } from "next-intl";
import { RoleGatewayGrid } from "@/components/role-gateway/RoleGatewayGrid";
import { RoleGatewayLocaleBar } from "@/components/role-gateway/RoleGatewayLocaleBar";
import "@/styles/role-gateway.css";

export function RoleGatewayPage() {
  const t = useTranslations("roleGateway");

  return (
    <>
      <RoleGatewayLocaleBar />
      <main className="ssa-shell flex-1 py-8">
        <div className="ssa-inner">
          <div className="role-gateway-page">
            <header className="role-gateway-page__hero">
              <p className="role-gateway-page__eyebrow">{t("eyebrow")}</p>
              <h1 className="role-gateway-page__title">{t("title")}</h1>
              <p className="role-gateway-page__lead">{t("subtitle")}</p>
            </header>
            <RoleGatewayGrid />
          </div>
        </div>
      </main>
    </>
  );
}