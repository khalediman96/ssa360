import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

/** Bust when rasterization changes (logo is forced to white for the PDF header band). */
let cachedLogoDataUrl: string | null = null;

export async function loadAdssaLogoDataUrl(): Promise<string> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  const svgPath = join(
    process.cwd(),
    "public",
    "brand",
    "adssa-logo-light.svg",
  );
  const svgRaw = readFileSync(svgPath, "utf8");
  /** White marks for primary-color PDF header band. */
  const svgWhite = svgRaw.replace(
    /fill="#[0-9A-Fa-f]{3,8}"/g,
    'fill="#FFFFFF"',
  );
  const png = await sharp(Buffer.from(svgWhite))
    .resize({ width: 280 })
    .png()
    .toBuffer();
  cachedLogoDataUrl = `data:image/png;base64,${png.toString("base64")}`;
  return cachedLogoDataUrl;
}