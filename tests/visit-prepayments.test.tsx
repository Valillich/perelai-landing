import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it } from "vitest"
import uiStrings from "@/data/app-ui-strings.generated.json"
import { VisitPrepayments } from "@/components/homepage/visit-prepayments"
import { FinanceOverview } from "@/components/homepage/finance-overview"
import { HOME_FAQ_ITEMS } from "@/config/home-faq"
import { PRICING_CAPABILITY_KEYS } from "@/content/pricing"
import { messagesByLocale } from "@/i18n/messages"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { buildLlmsTxt, buildPricingMarkdown } from "@/lib/machine-readable"
import { VISIT_PREPAYMENT_UI_KEYS, visitPrepaymentLabel } from "@/lib/visit-prepayment-demo"

const decode = (html: string) =>
  html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")

function render(
  locale: (typeof PUBLISHED_LOCALES)[number],
  component: typeof VisitPrepayments | typeof FinanceOverview = VisitPrepayments,
) {
  return decode(renderToStaticMarkup(createElement(NextIntlClientProvider, {
    locale, messages: messagesByLocale[locale], timeZone: "UTC",
    children: createElement(component, { locale }),
  })))
}

/** Every public string the chapter adds: section copy, mock labels and the FAQ answer. */
function chapterCopy(locale: (typeof PUBLISHED_LOCALES)[number]) {
  const home = messagesByLocale[locale].home
  const pricing = messagesByLocale[locale].pricing
  return [
    ...Object.values(home.prepayments).flatMap(value => typeof value === "string" ? [value] : Object.values(value)),
    home.faq.q9, home.faq.a9, pricing.faq.q9, pricing.faq.a9, pricing.capabilities.prepayments,
  ]
}

describe("#prepayments chapter (DC3, FC11)", () => {
  it("declares only app keys that exist in every published locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const bag = uiStrings.locales[locale] as Record<string, string>
      for (const key of VISIT_PREPAYMENT_UI_KEYS) expect(bag[key], `${locale}.${key}`).toBeTruthy()
    }
  })

  it.each(PUBLISHED_LOCALES)("%s: renders both tabs with app labels and the $250 / $50 / $200 visit", locale => {
    const html = render(locale)
    const copy = messagesByLocale[locale].home.prepayments
    expect(html).toContain('id="prepayments"')
    expect(html).toContain(copy.title)
    expect(html).toContain(copy.mock.tabBefore)
    expect(html).toContain(copy.mock.tabAt)
    expect(html).toContain(copy.summary)
    expect(html).toContain(visitPrepaymentLabel(locale, "deposit_rules.online_title"))
    expect(html).toContain(visitPrepaymentLabel(locale, "deposit_rules.example", { total: "$250", amount: "$50" }))
    expect(html).toContain(visitPrepaymentLabel(locale, "deposit_rules.waive_confirm_btn"))
    expect(html).toContain(visitPrepaymentLabel(locale, "deposit.checkout_balance_due"))
    expect(html).toContain(visitPrepaymentLabel(locale, "visit_detail.mark_as_paid"))
    expect(html).toContain("−$50")
    expect(html).toContain("$200")
    expect(html).not.toMatch(/\{\{?\w+\}?\}/)
    // Accessible, calm tabs: the first panel is shown, nothing autoplays.
    expect(html).toContain('role="tablist"')
    expect(html.match(/role="tab"/g)).toHaveLength(2)
    expect(html).toContain('aria-selected="true"')
    expect(html.match(/role="tabpanel"/g)).toHaveLength(2)
    // The visible panel is a tab stop so keyboard users reach the example.
    expect(html.match(/role="tabpanel"[^>]*tabindex="0"/g)).toHaveLength(1)
    // Online-booking rules are qualified by market inside the example.
    expect(html).toContain(copy.mock.marketNote)
    // The waiver sits outside the card that says the prepayment was received.
    const status = html.indexOf(copy.mock.status.replace("{amount}", "$50"))
    const waiver = html.indexOf(visitPrepaymentLabel(locale, "deposit_rules.waive_confirm_btn"))
    expect(status).toBeGreaterThan(-1)
    expect(html.slice(status, waiver)).toMatch(/<\/div><div[^>]*border-dashed/)
  })

  it.each(PUBLISHED_LOCALES)("%s: shows one example currency (USD) across the Financial summary", locale => {
    const html = render(locale, FinanceOverview)
    expect(html).toContain("$")
    expect(html).not.toMatch(/[£€₴₺]|zł|PLN|UAH|EUR|GBP|TRY|R\$/)
  })

  it("keeps /pricing to the universal part: recording the prepayment and the balance", () => {
    for (const locale of PUBLISHED_LOCALES) {
      expect(messagesByLocale[locale].pricing.capabilities.prepayments).not.toMatch(/online|онлайн|en línea|en ligne|on-line|çevrimiçi/i)
    }
  })

  it("uses the app's Turkish term (ön ödeme) across the Turkish homepage and pricing", () => {
    expect(JSON.stringify(messagesByLocale.tr.home)).not.toMatch(/kapora/i)
    expect(JSON.stringify(messagesByLocale.tr.pricing)).not.toMatch(/kapora/i)
  })

  it.each(PUBLISHED_LOCALES)("%s: stays inside FC11 and FC10", locale => {
    for (const text of chapterCopy(locale)) {
      // No refunds, retention or forfeits (FC10), no cancellation windows on the main card.
      expect(text).not.toMatch(/refund|retain|forfeit|возвр|поверн|zwrot|reembols|rembours|erstatt|reembolso|iade|24|48/i)
      // No guarantees about no-shows.
      expect(text).not.toMatch(/no-show|неявк|guarantee|гарант/i)
    }
    if (locale === "en") {
      for (const text of chapterCopy(locale)) {
        expect(text).not.toMatch(/\b(we|perelai) (take|accept|collect)s? (deposits|prepayments)\b/i)
        expect(text).not.toMatch(/\bearned\b|\bincome\b|\bexactly\b/i)
      }
    }
    // The money goes to the business; Perelai does not process the card payment.
    expect(messagesByLocale[locale].home.prepayments.point3).toMatch(/Perelai/)
  })

  it("shows the prepayment FAQ on the homepage (and its JSON-LD) and on /pricing", () => {
    expect(HOME_FAQ_ITEMS.some(item => item.id === "prepayments" && item.qKey === "faq.q9")).toBe(true)
    expect(readFileSync("components/pricing/pricing-page.tsx", "utf8")).toContain('"q9"')
    expect(PRICING_CAPABILITY_KEYS).toContain("prepayments")
    for (const locale of PUBLISHED_LOCALES) {
      expect(messagesByLocale[locale].pricing.capabilities.prepayments).toBeTruthy()
    }
  })

  it("lists prepayments in /pricing.md and /llms.txt", () => {
    const en = messagesByLocale.en
    const pricing = buildPricingMarkdown()
    expect(pricing).toContain(en.pricing.capabilities.prepayments)
    expect(pricing).toContain(en.pricing.faq.q9)
    const llms = buildLlmsTxt()
    expect(llms).toContain(en.pricing.capabilities.prepayments)
    expect(llms).toContain(en.home.prepayments.point3)
  })
})
