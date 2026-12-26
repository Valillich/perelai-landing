import fs from "fs"
import { describe, expect, test, vi } from "vitest"
import sitemap from "@/app/sitemap"
import robots from "@/app/robots"
import { GET as getPricingMarkdown } from "@/app/pricing.md/route"
import { LEGAL_DRAFTS } from "@/content/legal"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { localizePath } from "@/i18n/paths"
import { getLegalPublication, LEGAL_DOCUMENT_SLUGS } from "@/lib/legal"
import { buildPricingMarkdown, buildLlmsTxt } from "@/lib/machine-readable"
import { getPricingContactEmail } from "@/lib/pricing-contact"
import { buildLocalizedPageMetadata, SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, toAbsoluteLandingUrl } from "@/lib/seo"
import { getFaqPageJsonLd, getSoftwareApplicationJsonLd } from "@/lib/structured-data"

import homeDe from "@/messages/de/home.json"
import homeEn from "@/messages/en/home.json"
import homeEs from "@/messages/es/home.json"
import homeFr from "@/messages/fr/home.json"
import homePl from "@/messages/pl/home.json"
import homePt from "@/messages/pt/home.json"
import homeRu from "@/messages/ru/home.json"
import homeTr from "@/messages/tr/home.json"
import homeUk from "@/messages/uk/home.json"

import pricingDe from "@/messages/de/pricing.json"
import pricingEn from "@/messages/en/pricing.json"
import pricingEs from "@/messages/es/pricing.json"
import pricingFr from "@/messages/fr/pricing.json"
import pricingPl from "@/messages/pl/pricing.json"
import pricingPt from "@/messages/pt/pricing.json"
import pricingRu from "@/messages/ru/pricing.json"
import pricingTr from "@/messages/tr/pricing.json"
import pricingUk from "@/messages/uk/pricing.json"

import devicesDe from "@/messages/de/devices.json"
import devicesEn from "@/messages/en/devices.json"
import devicesEs from "@/messages/es/devices.json"
import devicesFr from "@/messages/fr/devices.json"
import devicesPl from "@/messages/pl/devices.json"
import devicesPt from "@/messages/pt/devices.json"
import devicesRu from "@/messages/ru/devices.json"
import devicesTr from "@/messages/tr/devices.json"
import devicesUk from "@/messages/uk/devices.json"

import { content as nicheEn } from "@/content/niches/premium-colorist/en"
import { content as nichePl } from "@/content/niches/premium-colorist/pl"
import { content as nicheUk } from "@/content/niches/premium-colorist/uk"
import { content as lashEn } from "@/content/niches/lash-artist/en"
import { content as lashPl } from "@/content/niches/lash-artist/pl"
import { content as lashUk } from "@/content/niches/lash-artist/uk"

const HOME_META: Record<PublishedLocale, { title: string; description: string }> = {
  de: homeDe.meta,
  en: homeEn.meta,
  es: homeEs.meta,
  fr: homeFr.meta,
  pl: homePl.meta,
  pt: homePt.meta,
  ru: homeRu.meta,
  tr: homeTr.meta,
  uk: homeUk.meta,
}

const PRICING_META: Record<PublishedLocale, { title: string; description: string }> = {
  de: pricingDe.meta,
  en: pricingEn.meta,
  es: pricingEs.meta,
  fr: pricingFr.meta,
  pl: pricingPl.meta,
  pt: pricingPt.meta,
  ru: pricingRu.meta,
  tr: pricingTr.meta,
  uk: pricingUk.meta,
}

const DEVICES_META: Record<PublishedLocale, { title: string; description: string }> = {
  de: devicesDe.meta,
  en: devicesEn.meta,
  es: devicesEs.meta,
  fr: devicesFr.meta,
  pl: devicesPl.meta,
  pt: devicesPt.meta,
  ru: devicesRu.meta,
  tr: devicesTr.meta,
  uk: devicesUk.meta,
}

const NICHE_META = [
  nicheEn.meta,
  nichePl.meta,
  nicheUk.meta,
  lashEn.meta,
  lashPl.meta,
  lashUk.meta,
]

describe("sitemap", () => {
  test("contains every localized live page including /install with reciprocal alternates across all published locales", () => {
    const entries = sitemap()

    for (const locale of PUBLISHED_LOCALES) {
      const paths = [
        "/",
        "/install",
        "/pricing",
        "/for-independent-colorists",
        "/for-lash-artists",
      ]

      for (const path of paths) {
        const url = toAbsoluteLandingUrl(localizePath(locale, path))
        const entry = entries.find((item) => item.url === url)
        expect(entry, `Missing sitemap entry for ${url}`).toBeDefined()

        const languages = entry?.alternates?.languages ?? {}
        for (const loc of PUBLISHED_LOCALES) {
          expect(languages[loc], `Missing alternate for ${loc} on ${url}`).toBeDefined()
        }
        expect(languages["x-default"]).toBe("https://perelai.com" + (path === "/" ? "/" : path))
      }
    }
  })

  test("lists a legal document only in the languages it is written in", () => {
    const entries = sitemap()
    for (const slug of LEGAL_DOCUMENT_SLUGS) {
      const legal = entries.filter((item) => item.url.endsWith(`/legal/${slug}`))
      expect(legal.map((item) => item.url)).toEqual([
        `https://perelai.com/legal/${slug}`,
        `https://perelai.com/uk/legal/${slug}`,
      ])
      for (const entry of legal) {
        expect(entry.alternates?.languages).toEqual({
          en: `https://perelai.com/legal/${slug}`,
          uk: `https://perelai.com/uk/legal/${slug}`,
          "x-default": `https://perelai.com/legal/${slug}`,
        })
      }
    }
  })

  test("contains unique web pages only", () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls.filter((url) => /\.(txt|md)$/.test(url))).toEqual([])
    // Three main pages and nine niches in nine languages, seven documents in two.
    expect(urls).toHaveLength(3 * 9 + 9 * 9 + 7 * 2)
  })

  test("pages with an English text in another language belong to the English original", () => {
    for (const slug of LEGAL_DOCUMENT_SLUGS) {
      for (const locale of PUBLISHED_LOCALES) {
        const publication = getLegalPublication(slug, locale)
        expect(publication.locales).toEqual(["en", "uk"])
        expect(publication.language).toBe(locale === "uk" ? "uk" : "en")
        expect(publication.isOriginal).toBe(locale === "en" || locale === "uk")
      }
    }
  })

  test("pricing.md stays readable but out of search results", () => {
    const response = getPricingMarkdown()
    expect(response.status).toBe(200)
    expect(response.headers.get("x-robots-tag")).toBe("noindex")
  })
})

describe("robots", () => {
  test("allows search crawlers, leaves training crawlers to Cloudflare and references the sitemap", () => {
    const result = robots()
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]

    for (const bot of [
      "PerplexityBot",
      "ChatGPT-User",
      "Bingbot",
    ]) {
      expect(rules).toContainEqual(expect.objectContaining({ userAgent: bot, allow: "/" }))
    }

    for (const bot of ["GPTBot", "ClaudeBot", "Google-Extended"]) {
      expect(rules.flatMap((rule) => rule.userAgent ?? [])).not.toContain(bot)
    }

    expect(result.sitemap).toBe("https://perelai.com/sitemap.xml")
  })
})

describe("metadata limits across all published locales", () => {
  test("keeps all page titles <= 60 and descriptions <= 155 across all published locales", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const pageList = [
        HOME_META[locale],
        PRICING_META[locale],
        DEVICES_META[locale],
        LEGAL_DRAFTS.terms,
        LEGAL_DRAFTS.privacy,
      ]

      for (const page of pageList) {
        expect(page.title.length, `Title too long in ${locale}: ${page.title}`).toBeLessThanOrEqual(SEO_TITLE_MAX)
        expect(page.description.length, `Description too long in ${locale}: ${page.description}`).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX)
      }
    }

    for (const niche of NICHE_META) {
      expect(niche.title.length).toBeLessThanOrEqual(SEO_TITLE_MAX)
      expect(niche.description.length).toBeLessThanOrEqual(SEO_DESCRIPTION_MAX)
    }
  })

  test("keeps page titles unique within each published locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const titles = [
        HOME_META[locale].title,
        PRICING_META[locale].title,
        DEVICES_META[locale].title,
        LEGAL_DRAFTS.terms.title,
        LEGAL_DRAFTS.privacy.title,
      ]
      expect(new Set(titles).size, `Duplicate titles found in locale ${locale}`).toBe(titles.length)
    }
  })
})

describe("machine-readable files & answer-engine contract", () => {
  test.each([["pricing.md", buildPricingMarkdown], ["llms.txt", buildLlmsTxt]] as const)("%s describes trial help and email support for both plans", (_, build) => {
    const text = build()
    expect(text).toContain(pricingEn.support.plans)
    expect(text).toContain(pricingEn.support.trial)
    const beforeTeams = text.slice(0, text.indexOf(pricingEn.largerTeams.title))
    expect(beforeTeams).toContain(getPricingContactEmail())
    expect(beforeTeams).toContain(devicesEn.help.privacy)
  })

  test("llms.txt carries the platform answer verbatim", () => {
    const llms = buildLlmsTxt()

    expect(llms).toContain(homeEn.meta.description)
    expect(llms).toContain(devicesEn.faq.a1)
    expect(llms).toContain("https://perelai.com/install")
    expect(llms).toContain("[For independent colorists](https://perelai.com/for-independent-colorists): ")
    expect(llms).toContain("https://perelai.com/legal/terms")
    expect(llms).not.toMatch(/GTM|APPOINTMENT mode|perelai\.com\/(terms|privacy)/)
  })

  test("pricing.md is derived from live page copy", () => {
    const pricing = buildPricingMarkdown()

    expect(pricing).toContain(pricingEn.trial.body)
    expect(pricing).toContain(pricingEn.billing.body)
    expect(pricing).toContain(pricingEn.plans.currency)
    expect(pricing).toContain(pricingEn.capabilities.finance)
    for (const text of [pricing, buildLlmsTxt()]) {
      for (const line of [
        "United States (USD): SOLO: $19/month, STUDIO: $29/month",
        "Ukraine (UAH): SOLO: 299 ₴/month, STUDIO: 499 ₴/month",
        "Canada (CAD): SOLO: CA$22/month, STUDIO: CA$34/month",
        "Australia (AUD): SOLO: A$26/month, STUDIO: A$39/month",
      ]) expect(text).toContain(`${line}; ${pricingEn.plans.perBusiness}`)
      expect(text).toContain(pricingEn.market.billingCountry)
    }
    expect(pricing).toContain(pricingEn.plans.studio.admin)
    expect(pricing).toContain(pricingEn.plans.studio.adminNote)
    expect(buildLlmsTxt()).toContain(pricingEn.plans.studio.admin)
    expect(buildLlmsTxt()).toContain(pricingEn.plans.studio.adminNote)
    expect(pricing).toContain(pricingEn.faq.q7)
    expect(pricing).toContain(pricingEn.faq.a7)
    expect(pricing).not.toContain("STUDIO+")
    expect(buildLlmsTxt()).not.toContain("STUDIO+")
    expect(pricing).toContain(pricingEn.largerTeams.title)
    expect(pricing).toContain(pricingEn.largerTeams.body)
    expect(pricing).toContain(pricingEn.largerTeams.note)
    expect(buildLlmsTxt()).toContain(pricingEn.largerTeams.note)
    expect(pricing).toContain(getPricingContactEmail())
    expect(pricing).not.toContain("$49")
  })

  test("pending checkout notice follows the verified release flag on machine-readable pages", () => {
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "false")
    try {
      expect(buildPricingMarkdown()).toContain(pricingEn.plans.availability)
      expect(buildLlmsTxt()).toContain(pricingEn.plans.availability)

      vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "true")
      // Only Ukraine is still closed for purchase, and only its line says so.
      for (const text of [buildPricingMarkdown(), buildLlmsTxt()]) {
        const closed = text.split("\n").filter(line => line.includes(pricingEn.plans.availability))
        expect(closed).toHaveLength(1)
        expect(closed[0]).toContain("Ukraine (UAH)")
      }
    } finally {
      vi.unstubAllEnvs()
    }
  })

  test("answer-engine contract: store-availability answer is self-contained and answers negative directly", () => {
    const answer = devicesEn.faq.a1
    const words = answer.split(/\s+/)

    // Self-contained 40-60 word paragraph
    expect(words.length).toBeGreaterThanOrEqual(40)
    expect(words.length).toBeLessThanOrEqual(60)

    // Starts by naming product, no orphan pronoun
    expect(answer.startsWith("Perelai is")).toBe(true)

    // Answers negative directly
    expect(answer).toContain("not listed on the App Store or on Google Play")

    // State web alternative
    expect(answer).toContain("runs in a web browser at perelai.app")

    // Heading uses visitor question phrasing, not marketing label
    expect(devicesEn.faq.q1).toBe("Does Perelai have an iPhone or Android app?")
  })

  test("entity consistency across page copy, llms.txt, JSON-LD, and OG description", () => {
    const pageCopy = devicesEn.faq.a1
    const llmsTxt = buildLlmsTxt()
    const jsonLdNode = getSoftwareApplicationJsonLd({
      locale: "en",
      url: "https://perelai.com/install",
      description: devicesEn.meta.description,
      featureList: [devicesEn.limitations.noStore, devicesEn.limitations.online],
    })
    const ogDescription = devicesEn.meta.description

    // 1. All surfaces state web browser operating model
    expect(pageCopy).toContain("runs in a web browser")
    expect(llmsTxt).toContain("runs in a web browser")
    expect(jsonLdNode.operatingSystem).toBe("Web")
    expect(ogDescription).toContain("runs in a web browser")

    // 2. All surfaces affirm no store listing or optional installation
    expect(pageCopy).toContain("not listed on the App Store or on Google Play")
    expect(llmsTxt).toContain("not listed on the App Store or on Google Play")
    expect(jsonLdNode.featureList).toContain(devicesEn.limitations.noStore)
    expect(ogDescription).toContain("no App Store or Google Play listing")

    // 3. No surface claims native app, offline support, or store download
    for (const surface of [pageCopy, llmsTxt, JSON.stringify(jsonLdNode), ogDescription]) {
      expect(surface).not.toMatch(/native app|offline mode|download on app store|download on google play/i)
    }
  })
})

describe("finance-first machine-readable order and FM6 contract", () => {
  test("llms.txt puts Finance detail before Inbox and Booking details", () => {
    const llms = buildLlmsTxt()
    const moneyIndex = llms.indexOf(homeEn.money.detail)
    const inboxIndex = llms.indexOf(homeEn.inbox.detail)
    const bookingIndex = llms.indexOf(homeEn.booking.detail)

    expect(moneyIndex).toBeGreaterThan(-1)
    expect(inboxIndex).toBeGreaterThan(-1)
    expect(bookingIndex).toBeGreaterThan(-1)

    expect(moneyIndex).toBeLessThan(inboxIndex)
    expect(moneyIndex).toBeLessThan(bookingIndex)
  })

  test("llms.txt contains standalone, quotable factual answer to 'What is Perelai?'", () => {
    const llms = buildLlmsTxt()
    expect(llms).toContain(`Perelai: ${homeEn.meta.description}`)
    expect(llms).toContain(homeEn.finance.body)
    expect(llms).not.toContain("Perelai is financial tracking and analytics software")
  })

  test("llms.txt describes admitted selection, not the historical catalog", () => {
    const text = buildLlmsTxt()
    expect(text).toContain("20 selectable business types across 4 groups")
    expect(text).not.toContain("34 selectable")
    expect(text).not.toContain("Rentals & Spaces")
    expect(text).not.toContain("Personal Finance")
  })

  test("getFaqPageJsonLd formats visible FAQs into valid FAQPage schema", () => {
    const faqs = [
      { question: homeEn.faq.q1, answer: homeEn.faq.a1 },
      { question: homeEn.faq.q2, answer: homeEn.faq.a2 },
    ]
    const schema = getFaqPageJsonLd(faqs)
    expect(schema["@type"]).toBe("FAQPage")
    expect(Array.isArray(schema.mainEntity)).toBe(true)
    expect((schema.mainEntity as any[])[0]).toEqual({
      "@type": "Question",
      name: homeEn.faq.q1,
      acceptedAnswer: {
        "@type": "Answer",
        text: homeEn.faq.a1,
      },
    })
  })

  test("homepage page.tsx and opengraph-image.tsx enforce product feature order", () => {
    const pageTsx = fs.readFileSync("app/[locale]/page.tsx", "utf-8")
    const ogTsx = fs.readFileSync("app/[locale]/opengraph-image.tsx", "utf-8")

    // DC3: JSON-LD follows the chapter order, prepayments included.
    expect(pageTsx).toContain('featureList: [t("operations.body"), t("prepayments.body"), t("records.body"), t("finance.body")]')
    expect(ogTsx).toContain('featureLines: [home.operations.body, home.records.body, home.finance.body]')
  })

  test("experiment backlog states no A/B test is running and registers control and dormant candidates", () => {
    const backlog = fs.readFileSync("docs/experiment-backlog.md", "utf-8")
    expect(backlog).toContain("NO A/B TEST IS RUNNING, AND NONE IS READY")
    expect(backlog).toContain("REGISTERED FINANCE-FIRST CONTROL & DORMANT CANDIDATES (FM6)")
    expect(backlog).toContain("Dormant Candidate A")
  })
})


describe("fully translated MVP niche sitemap", () => {
  test.each(["/for-barbers", "/for-nail-artists", "/for-makeup-artists", "/for-photographers", "/for-career-coaches"])("lists %s in every published locale", path => {
    const entries = sitemap()
    for (const locale of PUBLISHED_LOCALES) {
      const entry = entries.find(item => item.url === toAbsoluteLandingUrl(localizePath(locale, path)))
      expect(entry).toBeDefined()
      expect(Object.keys(entry!.alternates!.languages!).sort()).toEqual([...PUBLISHED_LOCALES, "x-default"].sort())
    }
  })
})


describe("partial page Open Graph locales", () => {
  test.each(["en", "ru", "uk"] as const)("advertises only published alternatives for %s", (locale) => {
    const metadata = buildLocalizedPageMetadata({
      locale, pathname: "/for-barbers", title: "Barbers", description: "Appointment scheduling",
      availableLocales: ["en", "ru", "uk"],
    })
    const expected = { en: ["ru_RU", "uk_UA"], ru: ["en_US", "uk_UA"], uk: ["en_US", "ru_RU"] }
    expect(metadata.openGraph).toMatchObject({ alternateLocale: expected[locale] })
  })
  test("retains the full language cluster for fully localized pages", () => {
    const metadata = buildLocalizedPageMetadata({
      locale: "en", pathname: "/pricing", title: "Pricing", description: "Plans",
    })
    expect(metadata.openGraph).toMatchObject({ alternateLocale: ["uk_UA", "pl_PL", "ru_RU", "es_ES", "fr_FR", "de_DE", "pt_PT", "tr_TR"] })
  })
})
