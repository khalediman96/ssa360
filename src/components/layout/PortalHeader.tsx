"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { User } from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { brandLogoSrc } from "@/lib/theme/brand-logo";
import { useDemoSession } from "@/providers/DemoSessionProvider";
import { Link, usePathname } from "@/i18n/navigation";
import "@/styles/ssa-portal-header.css";

export function PortalHeader() {
  const t = useTranslations("portal");
  const tRoles = useTranslations("roleGateway");
  const pathname = usePathname();
  const { resolved, themeReady } = useTheme();
  const { role } = useDemoSession();

  const isGateway = pathname === "/" || pathname === "";
  const is360 = pathname.includes("/executive-360");
  const roleLabel = role ? tRoles(`roles.${role}.name`) : t("roleNotSelected");

  const mainNavSentinelRef = useRef<HTMLDivElement>(null);
  const [mainNavStuck, setMainNavStuck] = useState(false);

  useEffect(() => {
    const sentinel = mainNavSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setMainNavStuck(!entry.isIntersecting),
      { root: null, threshold: 0, rootMargin: "0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const logoSrc = brandLogoSrc(resolved, themeReady);

  const logoHref = isGateway ? "/" : "/executive-360";

  const moduleLinks = [
    { key: "modSocialSupport", href: "#", active: false },
    { key: "modFamilyGrowth", href: "#", active: false },
    { key: "modBeneficiary", href: "#", active: false },
    { key: "modFundRecovery", href: "#", active: false },
    { key: "modFollowUp", href: "#", active: false },
    { key: "mod360", href: "/executive-360", active: is360 },
  ] as const;

  const mainNavLinks = [
    { key: "navHome", href: "/executive-360", home: true, active: is360 },
    { key: "navApplications", href: "#", home: false, active: false },
    { key: "navAppControls", href: "#", home: false, active: false },
    {
      key: "nav360",
      href: "/executive-360",
      home: false,
      active: is360,
    },
  ] as const;

  return (
    <>
      <nav className="ssp-modules" aria-label={t("modulesAria")}>
        <div className="ssa-shell">
          <div className="ssa-inner ssp-modules__inner">
            {moduleLinks.map((item) =>
              item.href === "#" ? (
                <a
                  key={item.key}
                  href="#"
                  className={`ssp-modules__link${item.active ? " is-active" : ""}`}
                  aria-current={item.active ? "page" : undefined}
                  onClick={(e) => e.preventDefault()}
                >
                  {t(item.key)}
                </a>
              ) : (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`ssp-modules__link${item.active ? " is-active" : ""}`}
                  aria-current={item.active ? "page" : undefined}
                >
                  {t(item.key)}
                </Link>
              ),
            )}
          </div>
        </div>
      </nav>

      <header className="ssp-header">
        <div className="ssa-shell">
          <div className="ssa-inner ssp-header__brand">
            <div className="ssp-header__top">
              <Link href={logoHref} aria-label={t("authority")}>
                <Image
                suppressHydrationWarning={true}
                  src={logoSrc}
                  alt={t("authority")}
                  width={200}
                  height={64}
                  className="ssp-header__logo"
                  priority
                />
              </Link>

              <div className="ssp-header__user">
                {!isGateway && role ? (
                  <span className="ssp-header__role-pill">{roleLabel}</span>
                ) : null}
                <div className="ssp-header__profile">
                  <span className="ssp-header__avatar" aria-hidden>
                    <User size={16} strokeWidth={2} />
                  </span>
                  <span className="ssp-header__user-name">{t("demoUserName")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div ref={mainNavSentinelRef} className="ssp-mainnav-bar__sentinel" aria-hidden />
      <div
        className={`ssp-mainnav-bar${mainNavStuck ? " is-stuck" : ""}`}
      >
        <div className="ssa-shell">
          <div className="ssa-inner ssp-mainnav-bar__inner">
            <nav className="ssp-mainnav" aria-label={t("mainNavAria")}>
              {mainNavLinks.map((item) =>
                item.href === "#" ? (
                  <a
                    key={item.key}
                    href="#"
                    className={`ssp-mainnav__link${item.home ? " ssp-mainnav__link--home" : ""}${item.active ? " is-active" : ""}`}
                    aria-current={item.active ? "page" : undefined}
                    onClick={(e) => e.preventDefault()}
                  >
                    {t(item.key)}
                  </a>
                ) : (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`ssp-mainnav__link${item.home ? " ssp-mainnav__link--home" : ""}${item.active ? " is-active" : ""}`}
                    aria-current={item.active ? "page" : undefined}
                  >
                    {t(item.key)}
                  </Link>
                ),
              )}
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}