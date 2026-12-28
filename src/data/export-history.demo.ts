import type { ExportHistoryRecord } from "@/lib/report/export-history";

const demoCover = (
  reportTitle: string,
  submittedTo: string,
  subject: string,
) => ({
  reportTitle,
  submittedTo,
  attention: "—",
  subject,
  executiveSummary: "",
});

/** Demo rows aligned with export history reference (re-download uses live demo data). */
export const DEMO_EXPORT_HISTORY_SEED: ExportHistoryRecord[] = [
  {
    id: "R360-202612-00003",
    issuedAt: "2026-12-14T11:39:00.000Z",
    reportTitle: "تقرير تنفيذي — أسرة آل منصوري",
    submittedTo: "مكتب سمو ولي العهد",
    reference: "SSP-2026-884120",
    mode: "app",
    locale: "ar",
    userDisplayName: "إسلام إبراهيم",
    exportPayload: {
      subject: "SSP-2026-884120",
      role: "EXECUTIVE_DIRECTOR",
      cover: demoCover(
        "تقرير تنفيذي — أسرة آل منصوري",
        "مكتب سمو ولي العهد",
        "متابعة ملف الأسرة SSP-2026-884120",
      ),
      sectionIds: ["overview", "financials", "timeline"],
    },
  },
  {
    id: "R360-202612-00002",
    issuedAt: "2026-12-12T09:15:00.000Z",
    reportTitle: "Executive report — Ahmed Al Mansoori",
    submittedTo: "ADSSA Executive Office",
    reference: "784-1978-4512903-1",
    mode: "eid",
    locale: "en",
    userDisplayName: "Islam Ibrahim",
    exportPayload: {
      subject: "784-1978-4512903-1",
      role: "EXECUTIVE_DIRECTOR",
      cover: demoCover(
        "Executive report — Ahmed Al Mansoori",
        "ADSSA Executive Office",
        "Individual 360° executive brief",
      ),
      sectionIds: ["overview", "empowerment", "casesCompliance"],
    },
  },
  {
    id: "R360-202611-00001",
    issuedAt: "2026-11-28T14:02:00.000Z",
    reportTitle: "تقرير — مخصصات الدفع والتمكين",
    submittedTo: "الجهة المختصة",
    reference: "SSP-2026-884120",
    mode: "app",
    locale: "ar",
    userDisplayName: "إسلام إبراهيم",
    exportPayload: {
      subject: "SSP-2026-884120",
      role: "EXECUTIVE_DIRECTOR",
      cover: demoCover(
        "تقرير — مخصصات الدفع والتمكين",
        "الجهة المختصة",
        "تقرير دوري للمخصصات والتمكين",
      ),
      sectionIds: ["executiveKpis", "payments", "empowerment"],
    },
  },
];