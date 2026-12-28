import type {
  Household360Record,
  SspApplicationMembership,
} from "@/types/360.types";

type SspApplicationStatus = SspApplicationMembership["applicationStatus"];
type HouseholdCurrentStatus = Household360Record["currentStatus"];

const SSP_APPLICATION_STATUS_EN: Record<SspApplicationStatus, string> = {
  Approved: "Approved",
  "Under Review": "Under Review",
  Suspended: "Suspended",
  Closed: "Closed",
  Rejected: "Rejected",
};

const SSP_APPLICATION_STATUS_AR: Record<SspApplicationStatus, string> = {
  Approved: "معتمد",
  "Under Review": "قيد المراجعة",
  Suspended: "موقوف",
  Closed: "مغلق",
  Rejected: "مرفوض",
};

export function sspApplicationStatusLabel(
  status: SspApplicationStatus,
  locale: string,
): string {
  const map = locale === "ar" ? SSP_APPLICATION_STATUS_AR : SSP_APPLICATION_STATUS_EN;
  return map[status] ?? status;
}

export function householdApplicationStatusLabel(
  status: HouseholdCurrentStatus,
  locale: string,
): string {
  return sspApplicationStatusLabel(status, locale);
}