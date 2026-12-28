"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ClientAuditEntry, ManagementRole } from "@/types/360.types";
import {
  clearDemoRoleCookie,
  persistDemoRoleCookie,
} from "@/lib/auth/rbac";

type DemoSessionContextValue = {
  role: ManagementRole | null;
  roleHydrated: boolean;
  selectRole: (
    role: ManagementRole,
    options?: { audit?: boolean; persist?: boolean },
  ) => void;
  clearRole: () => void;
  auditLog: ClientAuditEntry[];
  pushAudit: (entry: Omit<ClientAuditEntry, "id" | "timestamp">) => void;
  auditDrawerOpen: boolean;
  setAuditDrawerOpen: (open: boolean) => void;
};

const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);

export function DemoSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [role, setRole] = useState<ManagementRole | null>(null);
  const [roleHydrated, setRoleHydrated] = useState(false);
  const [auditLog, setAuditLog] = useState<ClientAuditEntry[]>([]);
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);

  const pushAudit = useCallback(
    (entry: Omit<ClientAuditEntry, "id" | "timestamp">) => {
      const full: ClientAuditEntry = {
        ...entry,
        id: `client-${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
      setAuditLog((prev) => [full, ...prev].slice(0, 100));
    },
    [],
  );

  const selectRole = useCallback(
    (
      next: ManagementRole,
      options?: { audit?: boolean; persist?: boolean },
    ) => {
      setRole(next);
      if (options?.persist !== false) {
        persistDemoRoleCookie(next);
      }
      if (options?.audit !== false) {
        pushAudit({
          action: "role_login",
          actorRole: next,
          detail: next,
        });
      }
    },
    [pushAudit],
  );

  const clearRole = useCallback(() => {
    setRole(null);
    clearDemoRoleCookie();
  }, []);

  useEffect(() => {
    /* RBAC role gateway disabled — always boot demo session as Executive Director. */
    const demoRole: ManagementRole = "EXECUTIVE_DIRECTOR";
    setRole(demoRole);
    persistDemoRoleCookie(demoRole);
    setRoleHydrated(true);

    // const fromQuery = searchParams.get("role");
    // if (fromQuery && isManagementRole(fromQuery)) {
    //   setRole(fromQuery);
    //   persistDemoRoleCookie(fromQuery);
    //   setRoleHydrated(true);
    //   return;
    // }
    // const fromCookie = readDemoRoleCookie();
    // if (fromCookie) {
    //   setRole(fromCookie);
    // } else {
    //   setRole(demoRole);
    //   persistDemoRoleCookie(demoRole);
    // }
    // setRoleHydrated(true);
  }, []);

  const value = useMemo(
    () => ({
      role,
      roleHydrated,
      selectRole,
      clearRole,
      auditLog,
      pushAudit,
      auditDrawerOpen,
      setAuditDrawerOpen,
    }),
    [
      role,
      roleHydrated,
      selectRole,
      clearRole,
      auditLog,
      pushAudit,
      auditDrawerOpen,
    ],
  );

  return (
    <DemoSessionContext.Provider value={value}>
      {children}
    </DemoSessionContext.Provider>
  );
}

export function useDemoSession() {
  const ctx = useContext(DemoSessionContext);
  if (!ctx) {
    throw new Error("useDemoSession must be used within DemoSessionProvider");
  }
  return ctx;
}