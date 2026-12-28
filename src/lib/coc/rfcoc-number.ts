/** Build RFCOC-MM-DD-YY from a DD/MM/YYYY date (typically submitted date). */
export function rfcocFromDdMmYyyy(dateStr: string): string {
  const m = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return "RFCOC-00-00-00";
  const day = m[1].padStart(2, "0");
  const month = m[2].padStart(2, "0");
  const year = m[3].slice(-2);
  return `RFCOC-${month}-${day}-${year}`;
}