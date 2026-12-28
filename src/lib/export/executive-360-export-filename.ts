export function executive360AttachmentFilename(
  format: "pdf" | "csv" | "json",
  locale: string,
): string {
  const arSuffix = locale === "ar" ? "-Ar" : "";
  const ext =
    format === "pdf" ? "pdf" : format === "csv" ? "csv" : "json";
  return `executive-360${arSuffix}.${ext}`;
}