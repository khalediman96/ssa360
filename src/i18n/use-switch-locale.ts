"use client";

import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { pathWithSearchParams } from "@/lib/i18n/path-with-search-params";
import type { Locale } from "@/i18n/routing";

export function useSwitchLocale() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (locale: Locale) => {
    router.replace(pathWithSearchParams(pathname, searchParams), { locale });
  };
}