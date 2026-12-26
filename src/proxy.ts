import { NextResponse, type NextRequest } from "next/server";
import { fromAcceptLanguage, isLocale } from "@/i18n/config";

/** Addresses without a language go to the language of the browser, or to English. Nothing is stored for this. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();
  const locale = fromAcceptLanguage(request.headers.get("accept-language"));
  const target = request.nextUrl.clone();
  target.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  // Next.js sends the address without a host, so it is also right behind a proxy.
  return NextResponse.redirect(target, { status: 307, headers: { Vary: "Accept-Language" } });
}

// Everything with a dot is a file.
export const config = { matcher: ["/((?!api/|_next/|.*\\.).*)"] };
