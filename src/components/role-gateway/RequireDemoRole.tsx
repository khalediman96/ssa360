"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useDemoSession } from "@/providers/DemoSessionProvider";

export function RequireDemoRole({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { role, roleHydrated } = useDemoSession();

  useEffect(() => {
    if (roleHydrated && !role) {
      router.replace("/executive-360");
    }
  }, [role, roleHydrated, router]);

  if (!roleHydrated) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="skeleton-bar h-10 w-64 rounded-lg" />
        <div className="skeleton-bar h-32 w-full rounded-xl" />
        <div className="skeleton-bar h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!role) {
    return null;
  }

  return <>{children}</>;
}