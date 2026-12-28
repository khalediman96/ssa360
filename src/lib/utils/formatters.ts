import { DIRHAM_UNICODE, formatDirham } from "dirham";

/** UAE Dirham sign (U+20C3) — render with `dirham` web font (`@import "dirham/css"`). */
export const DIRHAM_SIGN = DIRHAM_UNICODE;

export function formatAed(
  amount: number,
  options?: { decimals?: boolean; locale?: string },
): string {
  return formatDirham(amount, {
    locale: options?.locale ?? "en-AE",
    decimals: options?.decimals ? 2 : 0,
    useCode: false,
  });
}

/** Replace legacy “AED” copy in demo strings with the Dirham glyph. */
export function replaceAedLabel(text: string): string {
  return text
    .replace(/−\s*AED/gi, `−${DIRHAM_SIGN}`)
    .replace(/-\s*AED/gi, `-${DIRHAM_SIGN}`)
    .replace(/\bAED\b/gi, DIRHAM_SIGN);
}

export function formatDateDdMmYyyy(isoOrDate: string): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function maskEidDisplay(eid: string): string {
  const parts = eid.split("-");
  if (parts.length !== 4) return eid;
  const mask = "•".repeat(parts[2].length || 7);
  return `${parts[0]}-${parts[1]}-${mask}-${parts[3]}`;
}