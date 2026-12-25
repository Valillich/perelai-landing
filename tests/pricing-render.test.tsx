import {createElement} from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {NextIntlClientProvider} from "next-intl"
import {afterEach, describe, expect, it, vi} from "vitest"
import {PricingPage} from "@/components/pricing/pricing-page"
import prices from "@/data/regional-prices.v1.json"
import {messagesByLocale} from "@/i18n/messages"
import {PUBLISHED_LOCALES} from "@/i18n/locales"

// Next router is the external host boundary for this static render.
vi.mock("next/navigation", () => ({
  useRouter: () => ({replace: vi.fn(), push: vi.fn(), prefetch: vi.fn()}),
  usePathname: () => "/en/pricing",
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({children, ...props}: {children: React.ReactNode; href: string}) => createElement("a", props, children),
  useRouter: () => ({replace: vi.fn(), push: vi.fn()}),
  usePathname: () => "/pricing",
}))
afterEach(() => vi.unstubAllEnvs())

function renderPricing(locale: (typeof PUBLISHED_LOCALES)[number]) {
  return renderToStaticMarkup(createElement(NextIntlClientProvider,
    {locale, messages: messagesByLocale[locale], timeZone: "UTC",
      children: createElement(PricingPage, {locale})}))
}

describe("Pricing publication composition", () => {
  it.each(PUBLISHED_LOCALES)("shows both support terms below the plans before opening the contact in %s", locale => {
    vi.stubEnv("NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL", "desk@example.test")
    const html = renderPricing(locale)
    const {pricing, devices} = messagesByLocale[locale]
    const afterPlans = html.slice(html.lastIndexOf("</article>"), html.indexOf(pricing.plans.currency))
    const [visible, details] = afterPlans.split("<details")
    expect(visible).toContain(pricing.support.plans)
    expect(visible).toContain(pricing.support.trial)
    expect(html.split(pricing.support.plans)).toHaveLength(2)
    expect(details).not.toMatch(/^[^>]*\bopen\b/)
    expect(details).toContain(pricing.support.contact)
    expect(details).toContain(pricing.support.prompt)
    expect(details).toContain(`href="mailto:desk@example.test?subject=${encodeURIComponent(pricing.support.subject)}"`)
    expect(details).toContain(">desk@example.test</span>")
    expect(details).toContain(`>${pricing.support.subject}</span>`)
    expect(details).not.toContain(encodeURIComponent(devices.help.mailSubject))
    const prefix = locale === "en" ? "" : `/${locale}`
    expect(details).toContain(`href="${prefix}/legal/terms"`)
    expect(details).toContain(`href="${prefix}/legal/privacy"`)
  })

  it.each(PUBLISHED_LOCALES)("renders catalog prices, generic signup and legal links in %s", locale => {
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "false")
    vi.stubEnv("NEXT_PUBLIC_TEAM_RELEASED", "false")
    const html = renderPricing(locale)
    expect(html).toContain('data-price-revision="regional-20261224.1"')
    // The page language never selects a price: the server renders the US one for everybody.
    expect(html).toContain("$19")
    expect(html).toContain("$29")
    expect(html).not.toMatch(/₴|CA\$|A\$/)
    expect(html).not.toMatch(/href="[^"]*\/register\?[^"]*(?:market|currency|country|amount|price)=/)
    expect(html).toContain(messagesByLocale[locale].pricing.plans.availability)
    expect(html.match(/href="[^"]*\/register\?[^" ]*"/g)).toHaveLength(2)
    expect(html).toContain(messagesByLocale[locale].pricing.cta.micro)
    expect(html).not.toContain("offer=")
    expect(html).toContain("/legal/terms")
    expect(html).toContain("/legal/privacy")
    expect(html).toContain("/legal/billing")
    expect(html).toContain("mailto:")
    // The phone answer sits beside the CTA, not only in the FAQ.
    expect(html).toContain('href="/install#iphone"')
    expect(html).toContain(messagesByLocale[locale].pricing.faq.q8)
    expect(html).not.toMatch(/(?:pri|pro|ctm)_[a-z0-9]+|paddle\.js|\{limit\}/)
  })

  it.each(PUBLISHED_LOCALES)("has no country picker and keeps the US price hidden only until detection in %s", locale => {
    const html = renderPricing(locale)
    const {market} = messagesByLocale[locale].pricing
    const plans = html.slice(html.indexOf('id="plans"'), html.lastIndexOf("</article>"))
    expect(plans).toContain("$19")
    expect(plans).not.toMatch(/<(?:select|option|button|input)\b/)
    // Two amounts and the US note wait for detection. Without JavaScript they are visible.
    const pending = html.match(/<(\w+)[^>]*data-price-pending[^>]*>.*?<\/\1>/g) ?? []
    expect(pending).toHaveLength(3)
    for (const element of pending) expect(element).toMatch(/class="[^"]*\binvisible\b/)
    expect(pending[0]).toContain(market.US)
    expect(pending[0]).toContain(market.billingCountry)
    expect(pending[1]).toContain("$19")
    expect(pending[2]).toContain("$29")
    expect(html).toContain("<noscript><style>[data-price-pending]{visibility:visible}</style></noscript>")
  })

  it.each(PUBLISHED_LOCALES)("names the country and the tax mode of the price table without a rate in %s", locale => {
    const html = renderPricing(locale)
    const {market} = messagesByLocale[locale].pricing
    expect(new Set(Object.values(market)).size).toBe(7)
    expect(Object.values(market).join(" ")).not.toMatch(/\d|%/)
    for (const [code, {taxMode}] of Object.entries(prices.markets)) {
      expect(html).toContain(`${market[code as "US"]} ${market[taxMode as "ADDED"]} ${market.billingCountry}`)
    }
  })

  it.each(PUBLISHED_LOCALES)("keeps saying that only Ukraine is closed once checkout is live in %s", locale => {
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "true")
    const {market, plans} = messagesByLocale[locale].pricing
    const html = renderPricing(locale)
    expect(html.split(plans.availability)).toHaveLength(2)
    expect(html).toContain(`${market.UA} ${market.INCLUDED} ${market.billingCountry} ${plans.availability}`)
  })

  it.each(["false", "true"])("shows only generic signup when checkout is live and TEAM release is %s", team => {
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "true")
    vi.stubEnv("NEXT_PUBLIC_TEAM_RELEASED", team)
    const html = renderPricing("en")
    expect(html.match(/href="[^"]*\/register\?[^" ]*"/g)).toHaveLength(2)
    expect(html).not.toContain("offer=")
  })
})
