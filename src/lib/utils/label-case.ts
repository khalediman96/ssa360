/** English UI copy: first character uppercased, remainder unchanged. */
export function labelCaseEn(text: string): string {
  const s = text.trim();
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function fieldLabel(en: string, ar: string, locale: string): string {
  return locale === "ar" ? ar : labelCaseEn(en);
}