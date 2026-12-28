/** Keep query string when switching pathname or locale (next-intl pathname has no search). */
export function pathWithSearchParams(
  pathname: string,
  searchParams: { toString(): string },
): string {
  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}