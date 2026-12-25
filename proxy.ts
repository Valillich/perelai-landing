import createMiddleware from "next-intl/middleware"
import { NextResponse, type NextRequest } from "next/server"
import { isAppLocale, isPublishedLocale, type PublishedLocale } from "@/i18n/locales"
import { negotiatePublishedLocale } from "@/i18n/negotiation"
import { routing } from "@/i18n/routing"
import { AUTO_LOCALE_PREFIX, AUTO_LOCALE_SECONDS, LOCALE_COOKIE } from "@/i18n/saved-locale"

const handleI18nRouting = createMiddleware(routing)
function explicitLocale(pathname: string): string | undefined {
  const segment = pathname.split("/")[1]?.toLowerCase()
  return isAppLocale(segment) ? segment : undefined
}

function continueWithLocale(request: NextRequest, locale: PublishedLocale) {
  const headers = new Headers(request.headers)
  // next-intl reads this request header in getRequestConfig. Keeping it here
  // avoids asking the middleware to normalize /en/* away from an explicit URL.
  headers.set("X-NEXT-INTL-LOCALE", locale)
  return NextResponse.next({ request: { headers } })
}

/**
 * The landing negotiates only at the entry point. A path that already names a
 * locale is authoritative, which keeps every indexed URL stable for crawlers.
 */
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  const pathLocale = explicitLocale(pathname)

  if (pathLocale) {
    if (!isPublishedLocale(pathLocale)) {
      // Let the static route reject an unpublished locale with a real 404.
      return NextResponse.next()
    }

    // `as-needed` prefixing puts English on the unprefixed path, so /en/* is a
    // duplicate of a URL that already exists. Serving both would give every
    // English page a second address whose canonical points somewhere else.
    if (pathLocale === routing.defaultLocale) {
      const url = request.nextUrl.clone()
      url.pathname = pathname.slice(pathLocale.length + 1) || "/"
      return NextResponse.redirect(url, 308)
    }

    return continueWithLocale(request, pathLocale)
  }

  if (pathname === "/") {
    const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value
    // A click inside the site is not an entry: the reader keeps the language of the page.
    const isInside = request.headers.get("sec-fetch-site") === "same-origin"
    const locale = negotiatePublishedLocale({
      cookieLocale,
      acceptLanguage: isInside ? null : request.headers.get("accept-language"),
    })

    if (locale !== "en") {
      const url = request.nextUrl.clone()
      url.pathname = `/${locale}`
      const response = NextResponse.redirect(url, 307)
      // Lets the head script tell this visit from someone who opened /ru directly.
      // Only a real page load runs that script; a prefetch must leave no mark.
      if (
        cookieLocale !== locale &&
        locale !== "uk" &&
        request.headers.get("sec-fetch-dest") === "document"
      ) {
        response.cookies.set(LOCALE_COOKIE, `${AUTO_LOCALE_PREFIX}${locale}`, {
          path: "/",
          maxAge: AUTO_LOCALE_SECONDS,
          sameSite: "lax",
        })
      }
      return response
    }
  }

  return handleI18nRouting(request)
}

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
    // A version has a dot in it, like a file name.
    "/legal/:document/:version",
    "/:locale/legal/:document/:version",
  ],
}
