"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  executive360SearchHref,
  persistedSearchFromParams,
  readPersistedExecutive360Search,
  writePersistedExecutive360Search,
} from "@/lib/360/executive-360-search-persist";
import { pathWithSearchParams } from "@/lib/i18n/path-with-search-params";

/** Restores last search after refresh; keeps sessionStorage in sync with the URL. */
export function Executive360SearchRestore() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const restoringRef = useRef(false);

  useEffect(() => {
    if (!pathname.includes("/executive-360")) {
      return;
    }

    const fromUrl = persistedSearchFromParams(searchParams);
    if (fromUrl) {
      writePersistedExecutive360Search(fromUrl);
      return;
    }

    if (restoringRef.current) return;

    const saved = readPersistedExecutive360Search();
    if (!saved) return;

    restoringRef.current = true;
    const href = executive360SearchHref(saved);
    const current = pathWithSearchParams(pathname, searchParams);
    if (current !== href) {
      router.replace(href);
    }
  }, [pathname, router, searchParams]);

  return null;
}