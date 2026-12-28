import { z } from 'zod';
import { SearchMode } from '@/types/360.types';

// UAE Emirates ID format: 784-YYYY-XXXXXXX-X
export const EID_REGEX = /^784-(19|20)\d{2}-\d{7}-\d{1}$/;
// SSP Application Number format: SSP-YYYY-XXXXXX or SSP-XXXXXX
export const SSP_APP_REGEX = /^SSP-(\d{4}-)?\d{6}$/i;

export function formatEmiratesIdInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 15);
  const parts: string[] = [];
  if (digits.length > 0) parts.push(digits.slice(0, 3));
  if (digits.length > 3) parts.push(digits.slice(3, 7));
  if (digits.length > 7) parts.push(digits.slice(7, 14));
  if (digits.length > 14) parts.push(digits.slice(14, 15));
  return parts.join('-');
}

export function formatSspAppInput(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 15);
}

export function eidDigitCount(value: string): number {
  return value.replace(/\D/g, '').length;
}

/** Partial EID attempt when full 15-digit format is required (BRD §4 / diagram G1). */
export function isUnauthorizedPartialEid(
  value: string,
  canPartialEidSearch: boolean,
): boolean {
  if (canPartialEidSearch) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (EID_REGEX.test(trimmed)) return false;
  const digits = eidDigitCount(trimmed);
  return digits > 0 && digits < 15;
}

export function validateSearchQuery(mode: SearchMode, value: string) {
  const trimmed = value.trim();

  if (mode === 'EID') {
    const schema = z
      .string()
      .min(1, 'EID_REQUIRED')
      .regex(EID_REGEX, 'EID_INVALID_FORMAT');
    return schema.safeParse(trimmed);
  }

  const schema = z
    .string()
    .min(1, 'APP_REQUIRED')
    .regex(SSP_APP_REGEX, 'APP_INVALID_FORMAT');
  return schema.safeParse(trimmed);
}

export type UrlSearchMode = "eid" | "app";

export function urlModeToSearchMode(mode: UrlSearchMode): SearchMode {
  return mode === "app" ? "APP_NUMBER" : "EID";
}

export function searchModeToUrlMode(mode: SearchMode): UrlSearchMode {
  return mode === "APP_NUMBER" ? "app" : "eid";
}

/** @deprecated use formatEmiratesIdInput */
export const maskEidInput = formatEmiratesIdInput;
/** @deprecated use formatSspAppInput */
export const maskSspInput = formatSspAppInput;