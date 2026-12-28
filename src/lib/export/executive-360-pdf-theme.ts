export type PdfExportTheme = "light" | "dark";

export type PdfPalette = {
  background: string;
  text: string;
  textMuted: string;
  outline: string;
  accent: string;
  /** ADSSA gold — matches `--ssa-primary` on the portal shell. */
  primary: string;
  onPrimary: string;
  onPrimaryMuted: string;
};

/** ADSSA-aligned export colors — dark theme uses lighter text & outlines for readability. */
export function pdfPalette(theme: PdfExportTheme): PdfPalette {
  if (theme === "dark") {
    return {
      background: "#3b2f20",
      text: "#f7f3eb",
      textMuted: "#ddd6cb",
      outline: "#e8e2d8",
      accent: "#d4a84b",
      primary: "#bf8521",
      onPrimary: "#ffffff",
      onPrimaryMuted: "#f7f3eb",
    };
  }
  return {
    background: "#ffffff",
    text: "#442b00",
    textMuted: "#675036",
    outline: "#8a7a68",
    accent: "#9e6b17",
    primary: "#bf8521",
    onPrimary: "#ffffff",
    onPrimaryMuted: "#fff9f0",
  };
}