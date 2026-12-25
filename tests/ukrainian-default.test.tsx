import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, test } from "vitest"
import { UkrainianVersionLink } from "../components/ukrainian-version-link"
import { UKRAINIAN_TIMEZONES, ukrainianVisitorInlineScript } from "../i18n/ukrainian-visitor"

/** Runs the real head script against a fake page and reports what it did. */
function open(url: string, { timezone = "Europe/Kyiv", cookie = "", referrer = "", redirects = 0 } = {}) {
  const { pathname, search, hash, origin } = new URL(url, "https://perelai.com")
  const attributes = new Set<string>()
  const cookies: string[] = []
  let target: string | undefined
  const style = { visibility: "" }
  const timers: (() => void)[] = []
  const fakeDocument = {
    referrer,
    documentElement: { style, setAttribute: (name: string) => attributes.add(name) },
    get cookie() { return cookie },
    set cookie(value: string) { cookies.push(value) },
  }
  new Function("document", "location", "performance", "Intl", "setTimeout", ukrainianVisitorInlineScript)(
    fakeDocument,
    { pathname, search, hash, origin, replace: (to: string) => { target = to } },
    { getEntriesByType: () => [{ redirectCount: redirects }] },
    { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: timezone }) }) },
    (run: () => void) => timers.push(run),
  )
  return { target, cookies, style, timers, offered: attributes.has("data-ukrainian-visitor") }
}

describe("Ukrainian by default for a visitor in Ukraine", () => {
  test("takes the timezones from the price detection", () => {
    expect([...UKRAINIAN_TIMEZONES].sort()).toEqual([
      "Europe/Kiev", "Europe/Kyiv", "Europe/Simferopol", "Europe/Uzhgorod", "Europe/Zaporozhye",
    ])
  })

  test.each(["Europe/Kyiv", "Europe/Kiev"])("opens /uk from the entry page in %s, keeping the address tail", (timezone) => {
    expect(open("/?utm_source=x&market=UA#faq", { timezone }).target).toBe("/uk?utm_source=x&market=UA#faq")
  })

  test("hides the English page while the browser leaves it, and shows it again if it cannot", () => {
    const page = open("/")
    expect(page.style.visibility).toBe("hidden")
    page.timers.forEach((run) => run())
    expect(page.style.visibility).toBe("")
  })

  test("moves on from the language the server took from the browser, and drops the mark", () => {
    const page = open("/ru?a=1", { cookie: "x=1; NEXT_LOCALE=auto-ru", redirects: 1 })
    expect(page.target).toBe("/uk?a=1")
    expect(page.cookies).toEqual(["NEXT_LOCALE=; Path=/; Max-Age=0; SameSite=Lax"])
  })

  test.each(["en", "ru", "uk"])("a saved choice of %s always wins", (locale) => {
    for (const path of ["/", "/ru", "/pricing"]) {
      const page = open(path, { cookie: `NEXT_LOCALE=${locale}` })
      expect(page).toMatchObject({ target: undefined, offered: false, cookies: [] })
    }
  })

  test("never moves an address that names its language, or any inner page", () => {
    for (const path of ["/uk", "/ru", "/ru/pricing", "/pricing", "/legal/terms", "/for-lash-artists"]) {
      expect(open(path).target).toBeUndefined()
    }
    // /en answers with a redirect to /
    expect(open("/", { redirects: 1 }).target).toBeUndefined()
    expect(open("/ru", { cookie: "NEXT_LOCALE=auto-ru", redirects: 2 }).target).toBeUndefined()
    // The mark belongs to another page
    expect(open("/pl", { cookie: "NEXT_LOCALE=auto-ru" }).target).toBeUndefined()
  })

  test("does not move a visitor who came to / from the site itself", () => {
    expect(open("/", { referrer: "https://perelai.com/uk" }).target).toBeUndefined()
    expect(open("/", { referrer: "https://perelai.community/" }).target).toBe("/uk")
  })

  test("does nothing outside Ukraine, except dropping the mark", () => {
    for (const timezone of ["Europe/Warsaw", "America/New_York", "UTC"]) {
      expect(open("/", { timezone })).toMatchObject({ target: undefined, offered: false })
      expect(open("/ru", { timezone, cookie: "NEXT_LOCALE=auto-ru" })).toMatchObject({ target: undefined, cookies: [expect.stringContaining("Max-Age=0")] })
    }
  })
})

describe("the link to the Ukrainian version", () => {
  test("is in the page, hidden until the head script marks the visitor", () => {
    const html = renderToStaticMarkup(createElement(UkrainianVersionLink, { pathname: "/legal/terms" }))
    expect(html).toContain('href="/uk/legal/terms"')
    expect(html).toContain('lang="uk"')
    expect(html).toMatch(/class="hidden [^"]*data-ukrainian-visitor/)
    expect(open("/legal/terms").offered).toBe(true)
  })

  test("stands on the English legal and pricing pages only", () => {
    for (const file of ["components/legal/legal-document-page.tsx", "components/pricing/pricing-page.tsx"]) {
      expect(readFileSync(file, "utf8")).toMatch(/locale === "en" && <UkrainianVersionLink/)
    }
  })
})
