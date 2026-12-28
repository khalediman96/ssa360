"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReportSectionId } from "@/lib/export/executive-report-sections";
import type { ReportCoverFields } from "@/lib/export/executive-360-pdf-types";
import { writeReportDraft } from "@/lib/report/create-report-draft";

const AUTO_DRAFT_DEBOUNCE_MS = 650;
const AUTO_DRAFT_ACK_MS = 4500;

export type ReportDraftFormSnapshot = ReportCoverFields & {
  selectedSectionIds: ReportSectionId[];
  comments: Partial<Record<ReportSectionId, string>>;
};

function snapshotKey(snapshot: ReportDraftFormSnapshot): string {
  return JSON.stringify(snapshot);
}

export function useReportAutoDraft({
  enabled,
  subjectKey,
  snapshot,
}: {
  enabled: boolean;
  subjectKey: string;
  snapshot: ReportDraftFormSnapshot;
}) {
  const [autoDraftAck, setAutoDraftAck] = useState(false);
  const ackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWrittenKeyRef = useRef<string | null>(null);
  const skipDebounceRef = useRef(true);

  const clearAckTimer = useCallback(() => {
    if (ackTimerRef.current) {
      clearTimeout(ackTimerRef.current);
      ackTimerRef.current = null;
    }
  }, []);

  const showAck = useCallback(() => {
    clearAckTimer();
    setAutoDraftAck(true);
    ackTimerRef.current = setTimeout(() => {
      setAutoDraftAck(false);
      ackTimerRef.current = null;
    }, AUTO_DRAFT_ACK_MS);
  }, [clearAckTimer]);

  const writeDraft = useCallback(
    (opts: { force?: boolean } = {}) => {
      if (!enabled || !subjectKey) return false;
      const key = snapshotKey(snapshot);
      if (!opts.force && key === lastWrittenKeyRef.current) return true;

      const ok = writeReportDraft(subjectKey, {
        reportTitle: snapshot.reportTitle,
        submittedTo: snapshot.submittedTo,
        attention: snapshot.attention,
        subject: snapshot.subject,
        executiveSummary: snapshot.executiveSummary,
        selectedSectionIds: snapshot.selectedSectionIds,
        comments: snapshot.comments,
      });

      if (ok) {
        lastWrittenKeyRef.current = key;
        showAck();
      }
      return ok;
    },
    [enabled, subjectKey, snapshot, showAck],
  );

  const flushAutoDraft = useCallback(() => {
    writeDraft({ force: true });
  }, [writeDraft]);

  useEffect(() => {
    if (!enabled) {
      skipDebounceRef.current = true;
      lastWrittenKeyRef.current = null;
      return;
    }
    const frame = requestAnimationFrame(() => {
      skipDebounceRef.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [enabled, subjectKey]);

  useEffect(() => {
    if (!enabled || !subjectKey || skipDebounceRef.current) return;

    const key = snapshotKey(snapshot);
    if (key === lastWrittenKeyRef.current) return;

    const handle = window.setTimeout(() => {
      writeDraft();
    }, AUTO_DRAFT_DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [enabled, subjectKey, snapshot, writeDraft]);

  useEffect(() => () => clearAckTimer(), [clearAckTimer]);

  return {
    autoDraftAck,
    dismissAutoDraftAck: () => {
      clearAckTimer();
      setAutoDraftAck(false);
    },
    flushAutoDraft,
    writeDraftManualBaseline: () => {
      lastWrittenKeyRef.current = snapshotKey(snapshot);
    },
  };
}