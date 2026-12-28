/** Mask mobile for executive briefs (keeps last 2 digits visible). */
export function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 2) return mobile;
  const last2 = digits.slice(-2);
  const local =
    digits.startsWith("971") && digits.length >= 11
      ? `0${digits.slice(3, 5)}`
      : digits.length >= 9
        ? `0${digits.slice(-9, -7)}`
        : "05";
  return `${local} ••• ••${last2}`;
}

/** Mask email local-part domain hint for executive briefs. */
export function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at <= 0) return email;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const tldDot = domain.lastIndexOf(".");
  if (tldDot <= 0) {
    return `${local}@•••••`;
  }
  const tld = domain.slice(tldDot);
  return `${local}@•••••${tld}`;
}