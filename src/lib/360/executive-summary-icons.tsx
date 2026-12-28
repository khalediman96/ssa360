import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Banknote,
  Briefcase,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  ClipboardCheck,
  CircleCheck,
  CircleX,
  FileEdit,
  FileText,
  GraduationCap,
  Hash,
  Home,
  Link2,
  MinusCircle,
  PauseCircle,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  TrendingUp,
  User,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";
import type { IndividualExecutiveFieldKey } from "@/lib/360/individual-executive-summary";

export type HouseholdExecutiveFieldKey =
  | "creationSubmission"
  | "approvalRelease"
  | "benefitStartDate"
  | "familyMembers"
  | "currentBenefitAmount"
  | "householdIncome"
  | "supportLine"
  | "eligibilityStatus"
  | "process"
  | "paymentHold"
  | "fundRecovery"
  | "combinedWealth"
  | "wealthThreshold"
  | "thresholdExceeded"
  | "totalPaid"
  | "paidCycles"
  | "lastPaid"
  | "totalVisits"
  | "completedVisits"
  | "scheduledVisits"
  | "overdueVisits"
  | "cancelledVisits"
  | "slaAtRiskVisits";

/** Legacy field ids kept for illustrations and activation panels. */
export type ExecutiveSummaryIllustrationKey =
  | "name"
  | "role"
  | "relationshipToHoh"
  | "nafisRegistration"
  | "mawahebRegistration";

export type ExecutiveSummaryIconKey =
  | IndividualExecutiveFieldKey
  | HouseholdExecutiveFieldKey
  | ExecutiveSummaryIllustrationKey;

const ICONS: Record<ExecutiveSummaryIconKey, LucideIcon> = {
  name: User,
  sspStatus: BadgeCheck,
  role: Users,
  relationshipToHoh: Link2,
  roleRelationship: Link2,
  eligibility: ShieldCheck,
  monthlyBenefit: Wallet,
  individualIncome: Banknote,
  empowermentStatus: Sparkles,
  nafisRegistration: Briefcase,
  mawahebRegistration: GraduationCap,
  nafisMawaheb: Briefcase,
  activeComplianceCases: Scale,
  deductions: MinusCircle,
  openCoc: FileEdit,
  creationSubmission: Calendar,
  approvalRelease: CalendarCheck,
  benefitStartDate: CalendarCheck,
  familyMembers: Users,
  currentBenefitAmount: Wallet,
  householdIncome: Banknote,
  supportLine: TrendingUp,
  eligibilityStatus: ShieldCheck,
  process: Workflow,
  paymentHold: PauseCircle,
  fundRecovery: RotateCcw,
  combinedWealth: Wallet,
  wealthThreshold: Scale,
  thresholdExceeded: Scale,
  totalPaid: Banknote,
  paidCycles: Hash,
  lastPaid: CalendarCheck,
  totalVisits: Home,
  completedVisits: CircleCheck,
  scheduledVisits: CalendarClock,
  overdueVisits: CalendarX,
  cancelledVisits: CircleX,
  slaAtRiskVisits: TriangleAlert,
};

export function executiveSummaryIcon(
  key: ExecutiveSummaryIconKey,
): LucideIcon {
  return ICONS[key] ?? FileText;
}