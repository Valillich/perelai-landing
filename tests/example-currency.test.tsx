import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it, vi } from "vitest"
import { DevicePage } from "@/components/devices/device-page"
import { Homepage } from "@/components/homepage/homepage"
import { RegionCurrency } from "@/components/mock/region-currency"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"

// Every unpinned mock would render in the visitor's market. Make that market
// GB for every locale, so any surface that still follows it shows `£`.
vi.mock("@/lib/market", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/market")>()
  return { ...actual, localePrimaryMarket: () => "GB" }
})

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) =>
    createElement("a", props, children),
}))

/**
 * Currency symbols that must not appear next to the one example currency
 * (USD). `zł` only beside a number (`\s` covers NBSP): Polish words such as
 * "przyszła" contain it.
 */
const OTHER_CURRENCIES = /[£€₴]|\d\s?zł|zł\s?\d/

function render(locale: PublishedLocale, page: ReactNode) {
  return renderToStaticMarkup(
    createElement(NextIntlClientProvider, {
      locale,
      messages: messagesByLocale[locale],
      timeZone: "UTC",
      children: page,
    }),
  )
}

describe("One example currency on the homepage and /install", () => {
  it("an unpinned mock follows the detected market (the GB mock is in effect)", () => {
    const html = renderToStaticMarkup(createElement(RegionCurrency, { amount: 155, locale: "ru" }))
    expect(html).toContain("£155")
  })

  it.each(PUBLISHED_LOCALES)("homepage (%s) shows USD only", (locale) => {
    const html = render(locale, createElement(Homepage, { locale }))
    expect(html).toMatch(/\$\d/)
    expect(html).not.toMatch(OTHER_CURRENCIES)
  })

  it.each(PUBLISHED_LOCALES)("/install (%s) shows USD only", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    expect(html).toMatch(/\$\d/)
    expect(html).not.toMatch(OTHER_CURRENCIES)
  })
})
