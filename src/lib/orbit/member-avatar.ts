import type { IndividualProfile, LocalizedText } from "@/types/360.types";
import { isUaeNationalityLabel } from "@/lib/orbit/subject-strip";
import { pickLocalized } from "@/lib/utils/localized";

export const MEMBER_AVATAR_ELDERLY_AGE_MIN = 60;

export const MEMBER_AVATAR_ADULT_MALE_EMIRATI_SRC =
  "/assets/images/Adult-Male-Emirati.png";
export const MEMBER_AVATAR_ADULT_FEMALE_EMIRATI_SRC =
  "/assets/images/Adult-Female-Emirati.svg";
export const MEMBER_AVATAR_ELDERLY_MALE_SRC =
  "/assets/images/Elderly-Male.png";
export const MEMBER_AVATAR_ELDERLY_FEMALE_SRC =
  "/assets/images/Elderly-Female.png";
export const MEMBER_AVATAR_NON_NATIONAL_MALE_SRC =
  "/assets/images/Non-National-male.svg";
export const MEMBER_AVATAR_NON_NATIONAL_FEMALE_SRC =
  "/assets/images/Non-National-female.svg";
export const MEMBER_AVATAR_EXPAT_ELDERLY_MALE_SRC =
  "/assets/images/expat-Elderly-Male.svg";
export const MEMBER_AVATAR_EXPAT_ELDERLY_FEMALE_SRC =
  "/assets/images/expat-Elderly-Female.svg";

export const HOUSEHOLD_AVATAR_SRC = "/assets/images/household.svg";

export type MemberAvatarInput = Pick<
  IndividualProfile,
  "age" | "gender" | "nationality"
>;

export function isFemaleGender(gender: LocalizedText): boolean {
  const en = gender.en.trim().toLowerCase();
  const ar = gender.ar.trim();
  return en === "female" || ar === "أنثى";
}

function isUaeNational(nationality: LocalizedText): boolean {
  return (
    isUaeNationalityLabel(nationality.en) ||
    isUaeNationalityLabel(nationality.ar)
  );
}

export function memberAvatarSrc(input: MemberAvatarInput): string {
  const elderly = input.age >= MEMBER_AVATAR_ELDERLY_AGE_MIN;
  const female = isFemaleGender(input.gender);
  const uae = isUaeNational(input.nationality);

  if (uae) {
    if (elderly) {
      return female
        ? MEMBER_AVATAR_ELDERLY_FEMALE_SRC
        : MEMBER_AVATAR_ELDERLY_MALE_SRC;
    }
    return female
      ? MEMBER_AVATAR_ADULT_FEMALE_EMIRATI_SRC
      : MEMBER_AVATAR_ADULT_MALE_EMIRATI_SRC;
  }

  if (elderly) {
    return female
      ? MEMBER_AVATAR_EXPAT_ELDERLY_FEMALE_SRC
      : MEMBER_AVATAR_EXPAT_ELDERLY_MALE_SRC;
  }
  return female
    ? MEMBER_AVATAR_NON_NATIONAL_FEMALE_SRC
    : MEMBER_AVATAR_NON_NATIONAL_MALE_SRC;
}

export function memberAvatarSrcFromProfile(
  profile: MemberAvatarInput,
): string {
  return memberAvatarSrc(profile);
}

/** @deprecated Use `memberAvatarSrc` with full demographics. */
export function memberAvatarSrcFromGenderOnly(gender: LocalizedText): string {
  return memberAvatarSrc({
    age: 30,
    gender,
    nationality: {
      en: "United Arab Emirates",
      ar: "الإمارات العربية المتحدة",
    },
  });
}

export function memberNationalityDisplay(
  nationality: LocalizedText,
  locale: string,
  uaeShortLabel: string,
): string {
  const full = pickLocalized(nationality, locale);
  return isUaeNationalityLabel(full) ? uaeShortLabel : full;
}