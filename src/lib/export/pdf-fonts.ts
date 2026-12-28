import { join } from "node:path";
import { Font } from "@react-pdf/renderer";

let registered = false;

function fontPath(...parts: string[]): string {
  return join(process.cwd(), ...parts);
}

export function registerPdfFonts(): void {
  if (registered) return;

  Font.registerHyphenationCallback((word) => [word]);

  Font.register({
    family: "NotoSans",
    fonts: [
      {
        src: fontPath(
          "node_modules",
          "@fontsource",
          "noto-sans",
          "files",
          "noto-sans-latin-400-normal.woff",
        ),
        fontWeight: 400,
      },
      {
        src: fontPath(
          "node_modules",
          "@fontsource",
          "noto-sans",
          "files",
          "noto-sans-latin-700-normal.woff",
        ),
        fontWeight: 700,
      },
    ],
  });

  const notoKufiVariable = fontPath(
    "assets",
    "fonts",
    "pdf",
    "NotoKufiArabic-wght.ttf",
  );

  Font.register({
    family: "NotoKufi",
    fonts: [
      {
        src: notoKufiVariable,
        fontWeight: 400,
      },
      {
        src: notoKufiVariable,
        fontWeight: 700,
      },
    ],
  });

  Font.register({
    family: "Dirham",
    src: fontPath("node_modules", "dirham", "dist", "fonts", "dirham.ttf"),
  });

  registered = true;
}

export function pdfBodyFontFamily(locale: string): string {
  return locale === "ar" ? "NotoKufi" : "NotoSans";
}