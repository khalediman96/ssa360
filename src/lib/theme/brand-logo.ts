/** Logo paths for SSR-safe render (use `themeReady` before branching on dark). */
export function brandLogoSrc(
  resolved: "light" | "dark",
  themeReady: boolean,
): string {
  if (!themeReady) {
    return "/brand/adssa-logo-light.svg";
  }
  return resolved === "dark"
    ? "/brand/adssa-logo-dark.svg"
    : "/brand/adssa-logo-light.svg";
}