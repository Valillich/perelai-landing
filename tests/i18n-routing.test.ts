import { NextRequest, NextResponse } from "next/server"
import { describe, expect, test, vi } from "vitest"

vi.mock("next-intl/middleware", () => ({
  default: () => () => NextResponse.next(),
}))
import catalog from "../data/niche-catalog.generated.json"
import { APP_LOCALES, PUBLISHED_LOCALES } from "../i18n/locales"
import { getLocalizedAlternates, localizePath } from "../i18n/paths"
import { negotiatePublishedLocale } from "../i18n/negotiation"
import { routing } from "../i18n/routing"
import { proxy } from "../proxy"

describe("the locale contract", () => {
  test("matches the generated app locale contract while publishing only complete locales", () => {
    expect(APP_LOCALES).toEqual(catalog.supportedLocales)
    expect(PUBLISHED_LOCALES).toEqual(["en", "uk", "pl", "ru", "es", "fr", "de", "pt", "tr"])
  })

  test("uses unprefixed English and prefixed published translations", () => {
    expect(localizePath("en", "/for-independent-colorists")).toBe(
      "/for-independent-colorists",
    )
    expect(localizePath("uk", "/for-independent-colorists")).toBe(
      "/uk/for-independent-colorists",
    )
  })
})

describe("locale negotiation", () => {
  test("uses a published cookie preference before the Accept-Language header", () => {
    expect(negotiatePublishedLocale({ cookieLocale: "uk", acceptLanguage: "pl-PL,pl;q=0.9" })).toBe(
      "uk",
    )
  })

  test("matches only the language subtag and never negotiates an unpublished locale", () => {
    expect(negotiatePublishedLocale({ acceptLanguage: "pl-PL,uk;q=0.8" })).toBe("pl")
    expect(negotiatePublishedLocale({ acceptLanguage: "zh-CN,zh;q=0.9" })).toBe("en")
  })
})

describe("proxy", () => {
  const root = (headers: Record<string, string>) => proxy(new NextRequest("https://perelai.com/", { headers }))

  test("sends the entry page to the browser language without saving it as a choice", () => {
    const response = root({ "accept-language": "pl-PL,pl;q=0.9", "sec-fetch-dest": "document" })

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("https://perelai.com/pl")
    // A one-minute mark for the head script, which removes it at once.
    expect(response.cookies.get("NEXT_LOCALE")?.value).toBe("auto-pl")
    expect(response.cookies.get("NEXT_LOCALE")?.maxAge).toBe(60)
  })

  test("leaves no mark for crawlers, prefetches, Ukrainian browsers and saved choices", () => {
    for (const headers of [
      { "accept-language": "ru" },
      { "accept-language": "ru", "sec-fetch-dest": "empty" },
      { "accept-language": "uk", "sec-fetch-dest": "document" },
      { "accept-language": "en", "sec-fetch-dest": "document", cookie: "NEXT_LOCALE=ru" },
    ]) {
      const response = root(headers as Record<string, string>)
      expect(response.status).toBe(307)
      expect(response.cookies.get("NEXT_LOCALE")).toBeUndefined()
    }
  })

  test("a mark left behind is not a saved choice", () => {
    expect(root({ "accept-language": "de", cookie: "NEXT_LOCALE=auto-ru" }).headers.get("location")).toBe("https://perelai.com/de")
  })

  test("keeps the language when the visitor comes to the home page from the site itself", () => {
    const inside = { "accept-language": "ru", "sec-fetch-site": "same-origin", "sec-fetch-dest": "document" }
    expect(root(inside).headers.get("location")).toBeNull()
    expect(root({ ...inside, cookie: "NEXT_LOCALE=uk" }).headers.get("location")).toBe("https://perelai.com/uk")
  })

  test("next-intl does not save a language just because a page was opened", () => {
    expect(routing.localeCookie).toBe(false)
  })

  test.each(["uk", "pl"])("does not redirect a path that already has the explicit %s locale prefix", (locale) => {
    const response = proxy(
      new NextRequest(`https://perelai.com/${locale}/for-independent-colorists`, {
        headers: { "accept-language": "pl-PL,pl;q=0.9" },
      }),
    )

    expect(response.status).toBe(200)
    expect(response.headers.get("location")).toBeNull()
    expect(response.headers.get("x-middleware-override-headers")).toContain("x-next-intl-locale")
  })

  test.each([
    ["/en", "https://perelai.com/"],
    ["/en/for-independent-colorists", "https://perelai.com/for-independent-colorists"],
    ["/en/pricing?utm_source=newsletter", "https://perelai.com/pricing?utm_source=newsletter"],
  ])("permanently redirects the duplicate English prefix %s", (pathname, expected) => {
    const response = proxy(new NextRequest(`https://perelai.com${pathname}`))

    expect(response.status).toBe(308)
    expect(response.headers.get("location")).toBe(expected)
  })

  test("passes an explicit unpublished locale through to the route, never to English", () => {
    const response = proxy(new NextRequest("https://perelai.com/de/for-independent-colorists"))

    expect(response.status).toBe(200)
    expect(response.headers.get("location")).toBeNull()
    expect(response.headers.get("x-middleware-rewrite")).toBeNull()
  })
})

test.each([
  ["/", { en: "https://perelai.com/", uk: "https://perelai.com/uk", pl: "https://perelai.com/pl", ru: "https://perelai.com/ru", es: "https://perelai.com/es", fr: "https://perelai.com/fr", de: "https://perelai.com/de", pt: "https://perelai.com/pt", tr: "https://perelai.com/tr", "x-default": "https://perelai.com/" }],
  ["/for-independent-colorists", { en: "https://perelai.com/for-independent-colorists", uk: "https://perelai.com/uk/for-independent-colorists", pl: "https://perelai.com/pl/for-independent-colorists", ru: "https://perelai.com/ru/for-independent-colorists", es: "https://perelai.com/es/for-independent-colorists", fr: "https://perelai.com/fr/for-independent-colorists", de: "https://perelai.com/de/for-independent-colorists", pt: "https://perelai.com/pt/for-independent-colorists", tr: "https://perelai.com/tr/for-independent-colorists", "x-default": "https://perelai.com/for-independent-colorists" }],
  ["/for-lash-artists", { en: "https://perelai.com/for-lash-artists", uk: "https://perelai.com/uk/for-lash-artists", pl: "https://perelai.com/pl/for-lash-artists", ru: "https://perelai.com/ru/for-lash-artists", es: "https://perelai.com/es/for-lash-artists", fr: "https://perelai.com/fr/for-lash-artists", de: "https://perelai.com/de/for-lash-artists", pt: "https://perelai.com/pt/for-lash-artists", tr: "https://perelai.com/tr/for-lash-artists", "x-default": "https://perelai.com/for-lash-artists" }],
])("every published variant of %s receives the same reciprocal hreflang set", (pathname, expected) => {
  for (const locale of PUBLISHED_LOCALES) {
    expect(getLocalizedAlternates(pathname, locale)).toEqual(expected)
  }
})
