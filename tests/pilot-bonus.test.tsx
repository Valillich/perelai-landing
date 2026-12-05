import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createTranslator, NextIntlClientProvider } from "next-intl"
import { afterEach, describe, expect, it, vi } from "vitest"
import { InstallPilotBonus } from "@/components/devices/install-pilot-bonus"
import {
  discountedMinor,
  formatUsd,
  getPilotBonusValues,
  isPilotBonusLive,
  PILOT_BONUS,
} from "@/content/pilot-bonus"
import { PRICING_PLANS } from "@/content/pricing"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { buildLlmsTxt, buildPricingMarkdown } from "@/lib/machine-readable"
import { getSoftwareApplicationJsonLd } from "@/lib/structured-data"

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; href: string }) =>
    createElement("a", props, children),
}))

afterEach(() => vi.unstubAllEnvs())

const ROOT = process.cwd()
const POLICY = readFileSync(join(ROOT, "docs/commercial-policy.md"), "utf8")
const COMPONENT = readFileSync(join(ROOT, "components/devices/install-pilot-bonus.tsx"), "utf8")

function goLive() {
  vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "true")
  vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "true")
}

function renderBonus(locale: PublishedLocale) {
  return renderToStaticMarkup(
    createElement(NextIntlClientProvider, {
      locale,
      messages: messagesByLocale[locale],
      timeZone: "UTC",
      children: createElement(InstallPilotBonus, { locale }),
    }),
  )
}

/** The one paragraph that must carry every disclosure (legal spec §4). */
function offerParagraph(locale: PublishedLocale) {
  const t = createTranslator({
    locale,
    messages: messagesByLocale[locale],
    namespace: "devices.pilotBonus",
  })
  return t("offer", getPilotBonusValues(locale))
}

describe("CF-15 numbers come from one source", () => {
  it("keeps the owner parameters in one constant", () => {
    expect(PILOT_BONUS.discountPercent).toBe(25)
    // The copy says “first paid month”; changing this needs new copy.
    expect(PILOT_BONUS.discountedMonths).toBe(1)
    expect(PILOT_BONUS.trialDays).toBe(21)
    expect(PILOT_BONUS.redemptionLimit).toBe(20)
    expect(PILOT_BONUS.code).toMatch(/^[A-Z0-9]+$/)
  })

  it("derives the first-month price from the unchanged catalog", () => {
    expect(PRICING_PLANS.map((plan) => [plan.name, plan.monthlyUsd])).toEqual([
      ["SOLO", 19],
      ["STUDIO", 29],
    ])
    expect(discountedMinor(1900)).toBe(1425)
    expect(discountedMinor(2900)).toBe(2175)
    expect(formatUsd(1425)).toBe("$14.25")
    expect(formatUsd(2175)).toBe("$21.75")
    expect(formatUsd(1900)).toBe("$19")
    const values = getPilotBonusValues("en")
    expect(values).toMatchObject({
      discount: "25%",
      soloFirstMonth: "$14.25",
      studioFirstMonth: "$21.75",
      soloPrice: "$19",
      studioPrice: "$29",
      trialDays: 21,
      redemptionLimit: 20,
    })
  })

  it("writes no number or price into any locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      for (const [key, value] of Object.entries(messagesByLocale[locale].devices.pilotBonus)) {
        expect(value, `${locale}.${key}`).not.toMatch(/\d|\$|%/)
      }
      expect(messagesByLocale[locale].devices.pilotBonus.offer).toContain("{redemptionLimit}")
    }
  })
})

describe("CF-15 disclosures in every published locale", () => {
  it.each(PUBLISHED_LOCALES)("keeps discount, term, both prices, renewal and cap in one paragraph (%s)", (locale) => {
    const offer = offerParagraph(locale)
    const values = getPilotBonusValues(locale)
    const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(0.25)
    expect(values.discount).toBe(percent)
    for (const fact of [percent, "21", "$14.25", "$21.75", "$19", "$29", "USD", "Paddle", "20"]) {
      expect(offer, `${locale} → ${fact}`).toContain(fact)
    }
    expect(offer).toContain("SOLO")
    expect(offer).toContain("STUDIO")
    // Each first-month price sits before the standard renewal price it leads to.
    expect(offer.indexOf("$14.25")).toBeLessThan(offer.indexOf("$19"))
    expect(offer.indexOf("$21.75")).toBeLessThan(offer.indexOf("$29"))
  })

  it.each(PUBLISHED_LOCALES)("renders the code, how to use it and the policy link (%s)", (locale) => {
    goLive()
    const html = renderBonus(locale)
    expect(html).toContain('id="pilot-bonus"')
    expect(html).toContain(`<code`)
    expect(html).toContain(`>${PILOT_BONUS.code}</code>`)
    expect(html).toContain("Paddle Checkout")
    expect(html).toContain('href="/legal/billing"')
    expect(html).not.toMatch(/\{[a-zA-Z]+\}|<\/?(mark|link)>/)
  })

  it.each(PUBLISHED_LOCALES)("has no crossed-out price, deadline or places counter (%s)", (locale) => {
    goLive()
    const html = renderBonus(locale)
    expect(html).not.toMatch(/line-through|<s>|<del>|<strike>/)
    const text = Object.values(messagesByLocale[locale].devices.pilotBonus).join(" ")
    expect(text).not.toMatch(
      /\{(remaining|left|seats|places|deadline|date)\}|left|осталось|залишилось|zostało|quedan|restant|übrig|restam|kaldı/i,
    )
  })

  it("never styles a strikethrough in the component", () => {
    expect(COMPONENT).not.toMatch(/line-through|<s>|<del>/)
    expect(COMPONENT).not.toMatch(/"use client"|Date\.now\(|localStorage|userAgent/)
  })
})

describe("CF-15 publication gate", () => {
  it("is off by default and renders nothing", () => {
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "")
    expect(isPilotBonusLive()).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("stays off while paid checkout is off", () => {
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "true")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "false")
    expect(isPilotBonusLive()).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("turns on only with both flags", () => {
    goLive()
    expect(isPilotBonusLive()).toBe(true)
  })
})

describe("standard prices stay standard", () => {
  it.each(["false", "true"])("machine-readable files show $19 / $29 and no promo (bonus flag %s)", (flag) => {
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", flag)
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", flag)
    for (const file of [buildLlmsTxt(), buildPricingMarkdown()]) {
      expect(file).toContain("SOLO: $19/month")
      expect(file).toContain("STUDIO: $29/month")
      expect(file).not.toMatch(/14\.25|21\.75|~~|PILOT|promo|discount/i)
    }
  })

  it("JSON-LD carries no offer or price", () => {
    const node = JSON.stringify(
      getSoftwareApplicationJsonLd({ locale: "en", url: "https://perelai.com/install", description: "x" }),
    )
    expect(node).not.toMatch(/"offers"|"price"|14\.25|21\.75/)
  })
})

describe("commercial policy records CF-15", () => {
  const row = POLICY.split("\n").find((line) => line.startsWith("| CF-15 |")) ?? ""

  it("matches the constant", () => {
    expect(row).toContain(`${PILOT_BONUS.discountPercent}% off **one** billing period`)
    expect(row).toContain(`${PILOT_BONUS.trialDays}-day trial`)
    expect(row).toContain("USD 14.25")
    expect(row).toContain("USD 21.75")
    expect(row).toContain(`first ${PILOT_BONUS.redemptionLimit} redemptions`)
    expect(row).toContain("paddle-promo-codes-legal-spec-2026-12-05.md")
    expect(row).toContain("parameters provisional")
    expect(row).not.toContain("| APPROVED POLICY |")
  })

  it("keeps the other price bans", () => {
    const omit = POLICY.slice(POLICY.indexOf("## Still not approved"))
    for (const ban of ["crossed-out prices", "annual plans", "Founding", "lifetime price lock"]) {
      expect(omit).toContain(ban)
    }
    expect(omit).toContain("Introductory discounts")
  })
})
