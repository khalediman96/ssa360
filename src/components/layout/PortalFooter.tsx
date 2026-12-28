"use client";

import { Suspense, useRef } from "react";
import Image from "next/image";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { useSwitchLocale } from "@/i18n/use-switch-locale";
import { useTheme } from "@/providers/ThemeProvider";
import { brandLogoSrc } from "@/lib/theme/brand-logo";
import { useThemeToggleSegment } from "@/hooks/useThemeToggleSegment";
import { cn } from "@/lib/utils/cn";
import { useFooterActionSticky } from "@/hooks/useFooterActionSticky";
import { PortalFooterActions } from "@/components/layout/PortalFooterActions";

/** ssa-skills `components/footer` — composite sticky action bar + portal chrome */
export function PortalFooter() {
  const t = useTranslations("portal");
  const locale = useLocale();
  const messages = useMessages();
  const switchLocale = useSwitchLocale();
  const { resolved, themeReady, setTheme } = useTheme();
  const themeSegment = useThemeToggleSegment();
  const actionRef = useRef<HTMLDivElement>(null);
  useFooterActionSticky(actionRef);

  const logoSrc = brandLogoSrc(resolved, themeReady);
  const footerRegionAria =
    messages.portal.footerRegionAria ??
    (locale === "ar" ? "تذييل الصفحة" : "Page footer");
  const footerActionAria =
    messages.portal.footerActionAria ??
    (locale === "ar" ? "إجراءات الصفحة" : "Page actions");

  return (
    <footer className="ssa-footer-composite" aria-label={footerRegionAria}>
      <div
        ref={actionRef}
        className="ssa-footer-action"
        role="region"
        aria-label={footerActionAria}
      >
        <div className="ssa-shell">
          <div className="ssa-inner ssa-footer-action__inner">
            <Suspense fallback={null}>
              <PortalFooterActions />
            </Suspense>
          </div>
        </div>
      </div>
      <div className="ssa-footer">
        <div className="ssa-shell">
          <div className="ssa-inner ssa-footer__inner">
            <div className="ssa-footer__brand">
              <Image
                suppressHydrationWarning
                src={logoSrc}
                alt={t("authority")}
                width={72}
                height={72}
                className="ssa-footer__logo"
              />
              <div>
                <p className="ssa-footer__copy">{t("footerCopyright")}</p>
              </div>
            </div>
            <div className="ssa-footer__controls">
              <div
                className="ssa-footer-segment"
                role="group"
                aria-label={t("language")}
                data-ssa-footer-locale
              >
                {(["en", "ar"] as const).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    lang={loc === "ar" ? "ar" : undefined}
                    data-locale={loc}
                    className={cn(
                      "ssa-footer-segment__btn",
                      locale === loc && "is-active",
                    )}
                    onClick={() => switchLocale(loc)}
                  >
                    {loc === "en" ? "English" : "العربية"}
                  </button>
                ))}
              </div>
              <div
                className="ssa-footer-segment"
                role="group"
                aria-label={t("themeGroup")}
                data-ssa-footer-theme
              >
                {(["light", "dark"] as const).map((mode) => (
                  <button
                    suppressHydrationWarning
                    key={mode}
                    type="button"
                    lang={locale === "ar" ? "ar" : undefined}
                    data-theme-mode={mode}
                    className={cn(
                      "ssa-footer-segment__btn",
                      themeSegment === mode && "is-active",
                    )}
                    aria-pressed={themeSegment === mode}
                    onClick={() => setTheme(mode)}
                  >
                    {mode === "light" ? t("themeLight") : t("themeDark")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}