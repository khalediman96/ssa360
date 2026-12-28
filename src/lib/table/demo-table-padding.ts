import type {
  Household360Record,
  Individual360Record,
} from "@/types/360.types";
import { resolveTimelineApplicationVersion } from "@/lib/360/timeline-application-version";
import { rfcocFromDdMmYyyy } from "@/lib/coc/rfcoc-number";

export const DEMO_TABLE_MIN_ROWS = 12;

export function ensureMinRows<T>(
  rows: T[] | undefined,
  min: number,
  build: (index: number, seed: T) => T,
): T[] {
  const base = rows ?? [];
  if (base.length >= min || base.length === 0) return base;
  const out = [...base];
  const seed = base[base.length - 1];
  for (let i = base.length; i < min; i++) {
    out.push(build(i, seed));
  }
  return out;
}

export function padHouseholdRecordForTables(
  record: Household360Record,
): Household360Record {
  const min = DEMO_TABLE_MIN_ROWS;
  return {
    ...record,
    /** Real household members only — no synthetic rows (rollup / members tab). */
    members: record.members,
    complianceCases: ensureMinRows(
      record.complianceCases,
      min,
      (i, c) => ({
        ...c,
        caseNumber: `${c.caseNumber}-D${i}`,
        creationDate: `0${(i % 9) + 1}/10/2026`,
        currentStatus: i % 2 === 0 ? "OpenActive" : "Closed",
      }),
    ),
    rejectCases: ensureMinRows(record.rejectCases, min, (i, c) => ({
      ...c,
      caseNumber: `RJ-2026-${110 + i}`,
      createdDate: `0${(i % 9) + 1}/09/2026`,
    })),
    deductions: ensureMinRows(record.deductions, min, (i, d) => ({
      ...d,
      deductionId: `${d.deductionId}-${i}`,
      monthlyDeduction: 100 + i * 50,
    })),
    eligibilityHistory: ensureMinRows(
      record.eligibilityHistory,
      min,
      (i, h) => ({
        ...h,
        id: `${h.id}-P${i}`,
        assessmentDate: `0${(i % 9) + 1}/06/2026`,
        assessmentVersion: `ELG-v3.${i % 5}`,
      }),
    ),
    memberWealth: ensureMinRows(record.memberWealth, min, (i, w) => ({
      ...w,
      memberName: {
        en: `Member wealth row ${i + 1}`,
        ar: `صف ثروة ${i + 1}`,
      },
      savings: w.savings + i * 500,
    })),
    householdCocHistory: ensureMinRows(
      record.householdCocHistory,
      min,
      (i, c) => {
        const day = String((i % 28) + 1).padStart(2, "0");
        const month = String((Math.floor(i / 28) % 12) + 1).padStart(2, "0");
        const submittedDate = `${day}/${month}/2026`;
        return {
          ...c,
          createdDate: submittedDate,
          submittedDate,
          cocNumber: rfcocFromDdMmYyyy(submittedDate),
          currentStatus:
            i % 3 === 0 ? "Open" : i % 3 === 1 ? "Approved" : "Rejected",
        };
      },
    ),
    statusAuditLog: ensureMinRows(record.statusAuditLog, min, (i, e) => {
      const date = `0${(i % 9) + 1}/08/2025`;
      const draft = { ...e, id: `AUD-PAD-${i}`, date };
      return {
        ...draft,
        applicationVersion: resolveTimelineApplicationVersion(
          draft,
          record.applicationVersion,
        ),
      };
    }),
    paymentHistory: ensureMinRows(record.paymentHistory, min, (i, p) => ({
      ...p,
      id: `PAY-PAD-${i}`,
      cycleLabel: `Pad ${i + 1}/2026`,
    })),
    paymentHolds: ensureMinRows(record.paymentHolds, min, (i, h) => ({
      ...h,
      holdNumber: `HLD-PAD-${1000 + i}`,
    })),
    fundRecovery: ensureMinRows(record.fundRecovery, min, (i, f) => ({
      ...f,
      caseNumber: `REC-PAD-${i}`,
      remainingAmount: Math.max(0, f.remainingAmount - i * 100),
    })),
    homeVisits: ensureMinRows(record.homeVisits, min, (i, v) => ({
      ...v,
      id: `HV-PAD-${i}`,
      visitId: v.visitId ? `${v.visitId}-P${i}` : `HV-PAD-${i}`,
      visitDate: `0${(i % 9) + 1}/05/2026`,
      status: i % 2 === 0 ? "Completed" : "Scheduled",
    })),
    fullTimeline: ensureMinRows(record.fullTimeline, min, (i, e) => {
      const date = `0${(i % 9) + 1}/04/2026`;
      const draft = { ...e, id: `TL-PAD-${i}`, date };
      return {
        ...draft,
        applicationVersion: resolveTimelineApplicationVersion(
          draft,
          record.applicationVersion,
        ),
      };
    }),
    alerts: ensureMinRows(record.alerts, min, (i, a) => ({
      ...a,
      id: `ALT-PAD-${i}`,
      date: `0${(i % 9) + 1}/12/2026`,
      severity: i % 3 === 0 ? "CRITICAL" : i % 3 === 1 ? "WARNING" : "INFO",
    })),
  };
}

export function padIndividualRecordForTables(
  record: Individual360Record,
): Individual360Record {
  const min = DEMO_TABLE_MIN_ROWS;
  const paddedProfile = record.profile.addressHistory?.length
    ? {
        ...record.profile,
        addressHistory: ensureMinRows(
          record.profile.addressHistory,
          min,
          (i, row) => ({
            ...row,
            id: `ADDR-PAD-${i}`,
            type: (i % 2 === 0 ? "Previous" : "Current") as
              | "Current"
              | "Previous",
            effectiveFrom: `0${(i % 9) + 1}/01/202${3 + (i % 3)}`,
          }),
        ),
      }
    : record.profile;

  return {
    ...record,
    profile: paddedProfile,
    applications: ensureMinRows(record.applications, min, (i, a) => ({
      ...a,
      applicationNumber: `SSP-202${(i % 9)}-${880000 + i}`,
      isCurrentActive: false,
      currentVersion: a.currentVersion || "v4",
    })),
    income: {
      ...record.income,
      sources: ensureMinRows(record.income.sources, min, (i, s) => ({
        ...s,
        id: `INC-PAD-${i}`,
        monthlyAmount: 500 + i * 150,
        incomeType: {
          en: `Income category ${i + 1}`,
          ar: `فئة دخل ${i + 1}`,
        },
        provenance: s.provenance,
      })),
    },
    wealthAssets: ensureMinRows(record.wealthAssets, min, (i, a) => ({
      ...a,
      assetId: `AST-PAD-${i}`,
      estimatedValue: a.estimatedValue + i * 1000,
    })),
    eligibilityHistory: ensureMinRows(
      record.eligibilityHistory,
      min,
      (i, h) => ({
        ...h,
        id: `${h.id}-P${i}`,
        assessmentDate: `0${(i % 9) + 1}/03/2026`,
        assessmentVersion: h.assessmentVersion || `ELG-v3.${i % 5}`,
      }),
    ),
    complianceCases: ensureMinRows(
      record.complianceCases,
      min,
      (i, c) => ({
        ...c,
        caseNumber: `${c.caseNumber}-D${i}`,
      }),
    ),
    rejectCases: ensureMinRows(record.rejectCases, min, (i, c) => ({
      ...c,
      caseNumber: `RJ-PAD-${i}`,
    })),
    deductions: ensureMinRows(record.deductions, min, (i, d) => ({
      ...d,
      deductionId: `DED-PAD-${i}`,
    })),
    cocHistory: ensureMinRows(record.cocHistory, min, (i, c) => {
      const day = String((i % 28) + 1).padStart(2, "0");
      const month = String((Math.floor(i / 28) % 12) + 1).padStart(2, "0");
      const submittedDate = `${day}/${month}/2026`;
      return {
        ...c,
        submittedDate,
        cocNumber: rfcocFromDdMmYyyy(submittedDate),
      };
    }),
    timeline: ensureMinRows(record.timeline, min, (i, e) => {
      const draft = { ...e, id: `TL-IND-${i}` };
      const activeVer =
        record.applications.find((a) => a.isCurrentActive)?.currentVersion ??
        "v4";
      return {
        ...draft,
        applicationVersion: resolveTimelineApplicationVersion(draft, activeVer),
      };
    }),
    empowerment: {
      ...record.empowerment,
      offersSummary: {
        ...record.empowerment.offersSummary,
        items: ensureMinRows(
          record.empowerment.offersSummary.items,
          min,
          (i, o) => ({
            ...o,
            offerId: `OFR-PAD-${i}`,
            assignedDate: `0${(i % 9) + 1}/11/2026`,
          }),
        ),
      },
    },
    paymentHolds: ensureMinRows(record.paymentHolds, min, (i, h) => ({
      ...h,
      holdNumber: `HLD-IND-${900 + i}`,
      startDate: `0${(i % 9) + 1}/10/2026`,
    })),
    paymentHistory: ensureMinRows(record.paymentHistory, min, (i, p) => ({
      ...p,
      id: `PAY-IND-${i}`,
    })),
    fundRecovery: ensureMinRows(record.fundRecovery, min, (i, f) => ({
      ...f,
      caseNumber: `REC-IND-${i}`,
    })),
    homeVisits: ensureMinRows(record.homeVisits, min, (i, v) => ({
      ...v,
      id: `HV-IND-${i}`,
      visitId: v.visitId ? `${v.visitId}-I${i}` : `HV-IND-${i}`,
    })),
    alerts: ensureMinRows(record.alerts, min, (i, a) => ({
      ...a,
      id: `ALT-IND-${i}`,
    })),
  };
}