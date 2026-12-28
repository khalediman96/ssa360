/** Parse DD/MM/YYYY demo dates; returns null if not matched. */
function parseDdMmYyyy(dateStr: string): Date | null {
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]) - 1;
  const year = Number(m[3]);
  const d = new Date(year, month, day);
  if (
    Number.isNaN(d.getTime()) ||
    d.getDate() !== day ||
    d.getMonth() !== month
  ) {
    return null;
  }
  return d;
}

/** Consistent list/detail date (e.g. 03 Dec 2026) — avoids RFCOC MM-DD-YY vs DD/MM/YYYY clash. */
export function formatCocDisplayDate(dateStr: string, locale: string): string {
  const d = parseDdMmYyyy(dateStr);
  if (!d) return dateStr;
  const intlLocale = locale === "ar" ? "ar-AE" : "en-GB";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function isCocPendingEffectiveLabel(value: string): boolean {
  const v = value.trim().toLowerCase();
  return (
    v === "pending decision" ||
    value.trim() === "بانتظار القرار" ||
    v.includes("pending decision")
  );
}