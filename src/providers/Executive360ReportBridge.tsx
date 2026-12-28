"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import type { TabId } from "@/components/dashboard-360/DashboardTabsNav";

export type Executive360ReportSnapshot = {
  view: "individual" | "household";
  subjectId: string;
  subjectKey: string;
  displayName: string;
  activeTab: TabId;
};

type ReportBridgeHandlers = {
  getSnapshot: () => Executive360ReportSnapshot | null;
  navigateToTab: (tab: TabId) => void;
};

type Executive360ReportBridgeContextValue = {
  register: (handlers: ReportBridgeHandlers | null) => void;
  getSnapshot: () => Executive360ReportSnapshot | null;
  navigateToTab: (tab: TabId) => void;
};

const Executive360ReportBridgeContext =
  createContext<Executive360ReportBridgeContextValue | null>(null);

export function Executive360ReportBridgeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const handlersRef = useRef<ReportBridgeHandlers | null>(null);

  const register = useCallback((handlers: ReportBridgeHandlers | null) => {
    handlersRef.current = handlers;
  }, []);

  const getSnapshot = useCallback(() => {
    return handlersRef.current?.getSnapshot() ?? null;
  }, []);

  const navigateToTab = useCallback((tab: TabId) => {
    handlersRef.current?.navigateToTab(tab);
  }, []);

  const value = useMemo(
    () => ({ register, getSnapshot, navigateToTab }),
    [register, getSnapshot, navigateToTab],
  );

  return (
    <Executive360ReportBridgeContext.Provider value={value}>
      {children}
    </Executive360ReportBridgeContext.Provider>
  );
}

export function useExecutive360ReportBridge() {
  const ctx = useContext(Executive360ReportBridgeContext);
  if (!ctx) {
    throw new Error(
      "useExecutive360ReportBridge must be used within Executive360ReportBridgeProvider",
    );
  }
  return ctx;
}

/** Register active 360° view from {@link Executive360ResultView}. */
export function useRegisterExecutive360ReportBridge(
  snapshot: Executive360ReportSnapshot | null,
  navigateToTab: (tab: TabId) => void,
) {
  const { register } = useExecutive360ReportBridge();

  const getSnapshot = useCallback(() => snapshot, [snapshot]);

  const navigate = useCallback(
    (tab: TabId) => {
      navigateToTab(tab);
    },
    [navigateToTab],
  );

  useEffect(() => {
    if (!snapshot) {
      register(null);
      return;
    }
    register({
      getSnapshot,
      navigateToTab: navigate,
    });
    return () => register(null);
  }, [snapshot, getSnapshot, navigate, register]);
}