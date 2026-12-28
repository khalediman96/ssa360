import type { ExecutiveSummaryGridItem } from "@/components/dashboard-360/detail/ExecutiveSummaryIconGrid";
import {
  executiveSummaryIllustrationClassName,
  executiveSummaryIllustrationSrc,
  executiveSummaryUsesAvatar,
} from "@/lib/360/executive-summary-illustrations";
import {
  executiveSummaryIcon,
  type ExecutiveSummaryIconKey,
} from "@/lib/360/executive-summary-icons";

export type ExecutiveSummaryGridVisuals = {
  /** Applicant / individual name card */
  applicantAvatarSrc?: string;
  /** Household head-of-household name card */
  hohAvatarSrc?: string;
};

export function mapExecutiveFieldsToGrid(
  items: {
    key: ExecutiveSummaryIconKey;
    value: string;
    valueTone?: ExecutiveSummaryGridItem["valueTone"];
  }[],
  labelForKey: (key: ExecutiveSummaryIconKey) => string,
  visuals?: ExecutiveSummaryGridVisuals,
): ExecutiveSummaryGridItem[] {
  return items.map((item) => {
    const avatarSrc =
      item.key === "name" ? visuals?.applicantAvatarSrc : undefined;

    const useAvatar =
      executiveSummaryUsesAvatar(item.key) && Boolean(avatarSrc);

    return {
      id: item.key,
      label: labelForKey(item.key),
      value: item.value,
      valueTone: item.valueTone,
      avatarSrc: useAvatar ? avatarSrc : undefined,
      illustrationSrc: useAvatar
        ? undefined
        : executiveSummaryIllustrationSrc(item.key),
      illustrationClassName: executiveSummaryIllustrationClassName(item.key),
      icon: executiveSummaryIcon(item.key),
    };
  });
}