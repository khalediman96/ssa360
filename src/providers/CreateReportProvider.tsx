"use client";

import "@/styles/export-history.css";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ExportedReportsSidesheet } from "@/components/layout/ExportedReportsSidesheet";
import { Executive360ReportBridgeProvider } from "@/providers/Executive360ReportBridge";

/** When set, portal sticky footer shows create-report actions instead of 360° buttons. */
export type CreateReportPageFooter = {
  backHref: string;
  onSaveDraft: () => void;
  onExport: () => void;
  exporting: boolean;
};

type CreateReportContextValue = {
  exportHistoryOpen: boolean;
  openExportHistory: () => void;
  closeExportHistory: () => void;
  pageFooter: CreateReportPageFooter | null;
  registerPageFooter: (footer: CreateReportPageFooter | null) => void;
};

const CreateReportContext = createContext<CreateReportContextValue | null>(null);

export function useCreateReport() {
  const ctx = useContext(CreateReportContext);
  if (!ctx) {
    throw new Error("useCreateReport must be used within CreateReportProvider");
  }
  return ctx;
}

export function CreateReportProvider({ children }: { children: ReactNode }) {
  const [exportHistoryOpen, setExportHistoryOpen] = useState(false);
  const [pageFooter, setPageFooter] = useState<CreateReportPageFooter | null>(
    null,
  );

  const openExportHistory = useCallback(() => {
    setExportHistoryOpen(true);
  }, []);

  const closeExportHistory = useCallback(() => {
    setExportHistoryOpen(false);
  }, []);

  const registerPageFooter = useCallback(
    (footer: CreateReportPageFooter | null) => {
      setPageFooter(footer);
    },
    [],
  );

  const value = useMemo(
    () => ({
      exportHistoryOpen,
      openExportHistory,
      closeExportHistory,
      pageFooter,
      registerPageFooter,
    }),
    [
      exportHistoryOpen,
      openExportHistory,
      closeExportHistory,
      pageFooter,
      registerPageFooter,
    ],
  );

  return (
    <Executive360ReportBridgeProvider>
      <CreateReportContext.Provider value={value}>
        {children}
        <ExportedReportsSidesheet
          open={exportHistoryOpen}
          onClose={closeExportHistory}
        />
      </CreateReportContext.Provider>
    </Executive360ReportBridgeProvider>
  );
}