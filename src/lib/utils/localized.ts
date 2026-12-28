import type { Locale, LocalizedText } from "@/types/360.types";

export function pickLocalized(
  text: LocalizedText | undefined,
  locale: Locale | string,
): string {
  if (!text) return "—";
  return locale === "ar" ? text.ar : text.en;
}