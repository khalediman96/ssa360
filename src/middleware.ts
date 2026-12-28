import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/" || pathname === "/login") {
    return NextResponse.redirect(
      new URL(`/${routing.defaultLocale}`, request.url),
    );
  }

  return intlMiddleware(request);
}

export const config = {
  // Run on all non-static paths so `/login` is not mistaken for `[locale]`.
  matcher: [
    "/",
  "/(ar|en)/:path*",
  "/((?!api|_next|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};