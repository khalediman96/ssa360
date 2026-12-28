import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeCheck,
  Banknote,
  CircleDot,
  FileText,
  Pause,
  Send,
} from "lucide-react";
import type { MilestoneStep } from "@/types/360.types";
import { pickLocalized } from "@/lib/utils/localized";

const FALLBACK_ICONS: LucideIcon[] = [
  FileText,
  Send,
  BadgeCheck,
  Banknote,
  Activity,
];

function milestoneLabelHaystack(step: MilestoneStep, locale: string) {
  const hay = pickLocalized(step.label, locale).toLowerCase();
  const en = pickLocalized(step.label, "en").toLowerCase();
  const match = (s: string) => hay.includes(s) || en.includes(s);
  return { match };
}

/** Payment-hold milestones use a solid pause glyph in the timeline. */
export function isPaymentHoldMilestone(
  step: MilestoneStep,
  locale: string,
): boolean {
  const { match } = milestoneLabelHaystack(step, locale);
  return (
    step.id.includes("PAYMENT-HOLD") ||
    match("payment hold") ||
    match("إيقاف الدفع") ||
    match("إيقاف دفع")
  );
}

/** Lucide icon for a household application milestone (label-driven, not illustrations). */
export function milestoneStepIcon(
  step: MilestoneStep,
  index: number,
  locale: string,
): LucideIcon {
  const { match } = milestoneLabelHaystack(step, locale);

  if (isPaymentHoldMilestone(step, locale)) {
    return Pause;
  }

  if (match("creat") || match("إنشاء")) return FileText;
  if (match("submit") || match("مُقد") || match("تقديم")) return Send;
  if (match("approv") || match("معتمد")) return BadgeCheck;
  if (match("releas") || match("صرف")) return Banknote;
  if (match("active") || match("cycle") || match("دورة") || match("نشط"))
    return Activity;

  return FALLBACK_ICONS[index % FALLBACK_ICONS.length] ?? CircleDot;
}