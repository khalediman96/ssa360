"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useSwitchLocale } from "@/i18n/use-switch-locale";
import { useTheme } from "@/providers/ThemeProvider";
import { brandLogoSrc } from "@/lib/theme/brand-logo";
import { useThemeToggleSegment } from "@/hooks/useThemeToggleSegment";
import { cn } from "@/lib/utils/cn";

/** Lightweight gateway chrome (no SSP portal header/footer). */
export function RoleGatewayLocaleBar() {
  const t = useTranslations("portal");
  const locale = useLocale();
  const switchLocale = useSwitchLocale();
  const { resolved, themeReady, setTheme } = useTheme();
  const themeSegment = useThemeToggleSegment();

  const logoSrc = brandLogoSrc(resolved, themeReady);

  return (
    <div className="role-gateway-topbar">
      <div className="ssa-shell">
        <div className="ssa-inner role-gateway-topbar__inner">
          <Image
            src={logoSrc}
            alt={t("authority")}
            width={160}
            height={48}
            className="role-gateway-topbar__logo"
            priority
          />
          <div className="role-gateway-topbar__controls">
            <div
              className="ssa-footer__segmented"
              role="group"
              aria-label={t("themeGroup")}
            >
              {(["light", "dark"] as const).map((mode) => (
                <button
                  suppressHydrationWarning
                  key={mode}
                  type="button"
                  className={cn(
                    "ssa-footer__segment",
                    themeSegment === mode && "is-active",
                  )}
                  aria-pressed={themeSegment === mode}
                  onClick={() => setTheme(mode)}
                >
                  {mode === "light" ? t("themeLight") : t("themeDark")}
                </button>
              ))}
            </div>
            <div
              className="ssa-footer__segmented"
              role="group"
              aria-label={t("language")}
            >
              {(["en", "ar"] as const).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className={cn(
                    "ssa-footer__segment",
                    locale === loc && "is-active",
                  )}
                  onClick={() => switchLocale(loc)}
                >
                  {loc === "en" ? "English" : "العربية"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}