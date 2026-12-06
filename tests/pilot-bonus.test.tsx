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
import { clientMessages, messagesByLocale } from "@/i18n/messages"
import { buildLlmsTxt, buildPricingMarkdown } from "@/lib/machine-readable"
import { getSoftwareApplicationJsonLd } from "@/lib/structured-data"

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; href: string }) =>
    createElement("a", props, children),
}))

afterEach(() => vi.unstubAllEnvs())

const ROOT = process.cwd()
const source = (path: string) => readFileSync(join(ROOT, path), "utf8")
const POLICY = source("docs/commercial-policy.md")
const PLAN = source(".cursor/plans/dopamine-control-2026-12/04-pwa-home-screen-and-discount-experiment.md")
const COMPONENT = source("components/devices/install-pilot-bonus.tsx")
const DEVICE_PAGE = source("components/devices/device-page.tsx")
const LAYOUT = source("app/[locale]/layout.tsx")
const EMAIL = "support@example.test"

/** Locales where the public block is allowed to render. */
const RENDERED_LOCALES = PUBLISHED_LOCALES.filter((locale) => locale !== "uk")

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
      children: createElement(InstallPilotBonus, { locale, email: EMAIL }),
    }),
  )
}

function translator(locale: PublishedLocale) {
  return createTranslator({
    locale,
    messages: messagesByLocale[locale],
    namespace: "devices.pilotBonus",
  })
}

/** The one paragraph above the request link that carries every term (legal spec §4). */
function offerParagraph(locale: PublishedLocale) {
  return translator(locale)("offer", getPilotBonusValues(locale))
}

/** Locale wording for each term the paragraph and notes must carry. */
const TERMS: Record<
  PublishedLocale,
  {
    who: string
    beforeFirstPayment: string
    notUkraine: string
    onlyFirstMonth: string
    renews: string
    tax: string
    cap: string
    notMarketing: string
  }
> = {
  en: {
    who: "new business in Perelai",
    beforeFirstPayment: "before its first subscription payment",
    notUkraine: "except Ukraine",
    onlyFirstMonth: "only the first paid month",
    renews: "renews automatically every month",
    tax: "plus applicable tax shown in Paddle Checkout",
    cap: "up to 20 individual codes",
    notMarketing: "not consent to marketing emails",
  },
  ru: {
    who: "новый бизнес в Perelai",
    beforeFirstPayment: "до первой оплаты подписки",
    notUkraine: "кроме Украины",
    onlyFirstMonth: "только на первый платный месяц",
    renews: "автоматически продлевается каждый месяц",
    tax: "применимый налог, который покажет Paddle Checkout",
    cap: "до 20 индивидуальных кодов",
    notMarketing: "не является согласием на рекламную рассылку",
  },
  uk: {
    who: "новий бізнес у Perelai",
    beforeFirstPayment: "до першої оплати підписки",
    notUkraine: "крім України",
    onlyFirstMonth: "лише на перший платний місяць",
    renews: "автоматично поновлюється щомісяця",
    tax: "застосовний податок, який покаже Paddle Checkout",
    cap: "до 20 індивідуальних кодів",
    notMarketing: "не є згодою на рекламну розсилку",
  },
  pl: {
    who: "nowa firma w Perelai",
    beforeFirstPayment: "przed pierwszą płatnością za subskrypcję",
    notUkraine: "z wyjątkiem Ukrainy",
    onlyFirstMonth: "tylko na pierwszy płatny miesiąc",
    renews: "odnawia się automatycznie co miesiąc",
    tax: "należny podatek, który pokaże Paddle Checkout",
    cap: "do 20 indywidualnych kodów",
    notMarketing: "nie jest to zgoda na wysyłkę marketingową",
  },
  es: {
    who: "negocio nuevo en Perelai",
    beforeFirstPayment: "antes del primer pago de la suscripción",
    notUkraine: "excepto Ucrania",
    onlyFirstMonth: "solo en el primer mes de pago",
    renews: "se renueva automáticamente cada mes",
    tax: "impuestos aplicables que muestra Paddle Checkout",
    cap: "hasta 20 códigos individuales",
    notMarketing: "no es un consentimiento para recibir correos de marketing",
  },
  fr: {
    who: "nouvelle entreprise dans Perelai",
    beforeFirstPayment: "avant le premier paiement de l’abonnement",
    notUkraine: "sauf l’Ukraine",
    onlyFirstMonth: "uniquement sur le premier mois payant",
    renews: "se renouvelle automatiquement chaque mois",
    tax: "taxes applicables affichées par Paddle Checkout",
    cap: "jusqu’à 20 codes individuels",
    notMarketing: "pas un consentement à recevoir des e-mails marketing",
  },
  de: {
    who: "neues Unternehmen in Perelai",
    beforeFirstPayment: "vor der ersten Zahlung für das Abonnement",
    notUkraine: "ausgenommen die Ukraine",
    onlyFirstMonth: "nur auf den ersten bezahlten Monat",
    renews: "verlängert sich das Abonnement automatisch jeden Monat",
    tax: "anfallenden Steuer, die Paddle Checkout anzeigt",
    cap: "bis zu 20 individuelle Codes",
    notMarketing: "keine Einwilligung in Marketing-E-Mails",
  },
  pt: {
    who: "negócio novo no Perelai",
    beforeFirstPayment: "antes do primeiro pagamento da assinatura",
    notUkraine: "exceto a Ucrânia",
    onlyFirstMonth: "apenas no primeiro mês pago",
    renews: "renovada automaticamente todo mês",
    tax: "impostos aplicáveis mostrados no Paddle Checkout",
    cap: "até 20 códigos individuais",
    notMarketing: "não é consentimento para receber e-mails de marketing",
  },
  tr: {
    who: "Perelai’de yeni bir işletme",
    beforeFirstPayment: "ilk ödemeyi yapmadan önce",
    notUkraine: "Ukrayna hariç",
    onlyFirstMonth: "yalnızca",
    renews: "otomatik olarak yenilenir",
    tax: "Paddle Checkout’ta gösterilen geçerli vergi",
    cap: "en fazla 20 bireysel kod",
    notMarketing: "pazarlama e-postalarına onay anlamına gelmez",
  },
}

describe("CF-15 numbers come from one source", () => {
  it("keeps the owner parameters in one constant, with no public code", () => {
    expect(PILOT_BONUS.discountPercent).toBe(25)
    // The copy says “only the first paid month”; changing this needs new copy.
    expect(PILOT_BONUS.discountedMonths).toBe(1)
    expect(PILOT_BONUS.trialDays).toBe(21)
    expect(PILOT_BONUS.issuedCodeLimit).toBe(20)
    expect(PILOT_BONUS.usageLimitPerCode).toBe(1)
    expect(PILOT_BONUS.excludedLocales).toEqual(["uk"])
    expect(PILOT_BONUS).not.toHaveProperty("code")
    expect(PILOT_BONUS).not.toHaveProperty("redemptionLimit")
    expect(source("content/pilot-bonus.ts")).not.toMatch(/PILOT25|\bcode:\s*"[A-Z0-9]+"/)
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
    expect(getPilotBonusValues("en")).toEqual({
      discount: "25%",
      soloFirstMonth: "$14.25",
      studioFirstMonth: "$21.75",
      soloPrice: "$19",
      studioPrice: "$29",
      trialDays: 21,
      issuedCodeLimit: 20,
    })
  })

  it("writes no number, price or code into any locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const copy = messagesByLocale[locale].devices.pilotBonus
      for (const [key, value] of Object.entries(copy)) {
        expect(value, `${locale}.${key}`).not.toMatch(/\d|\$|%|\{code\}|<mark>/)
      }
      expect(copy.offer, locale).toContain("{issuedCodeLimit}")
      expect(copy.offer, locale).not.toContain("{redemptionLimit}")
    }
  })
})

describe("CF-15 disclosures in every published locale", () => {
  it.each(PUBLISHED_LOCALES)("keeps who, discount, one month, both prices, renewal, tax and cap in one paragraph (%s)", (locale) => {
    const offer = offerParagraph(locale)
    const terms = TERMS[locale]
    const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(0.25)
    expect(getPilotBonusValues(locale).discount).toBe(percent)
    for (const fact of [percent, "21", "$14.25", "$21.75", "$19", "$29", "USD", "SOLO", "STUDIO", "Paddle Checkout"]) {
      expect(offer, `${locale} → ${fact}`).toContain(fact)
    }
    for (const [name, phrase] of Object.entries(terms)) {
      if (name === "notMarketing") continue
      expect(offer, `${locale} → ${name}`).toContain(phrase)
    }
    // Who may ask comes first, before any price.
    expect(offer.indexOf(terms.who)).toBeLessThan(offer.indexOf("$14.25"))
    // Each first-month price sits before the standard renewal price it leads to.
    expect(offer.indexOf("$14.25")).toBeLessThan(offer.indexOf("$19"))
    expect(offer.indexOf("$21.75")).toBeLessThan(offer.indexOf("$29"))
    expect(offer).not.toMatch(/\n/)
  })

  it.each(PUBLISHED_LOCALES)("says the address is for a one-off reply, not marketing (%s)", (locale) => {
    expect(translator(locale)("privacy")).toContain(TERMS[locale].notMarketing)
  })

  it.each(RENDERED_LOCALES)("renders a request link under the terms instead of a code (%s)", (locale) => {
    goLive()
    const html = renderBonus(locale)
    const t = translator(locale)
    expect(html).toContain('id="pilot-bonus"')
    expect(html).not.toMatch(/<code|<mark|select-all|PILOT25/)

    const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(t("mailSubject"))}&body=${encodeURIComponent(t("mailBody"))}`
    const link = html.indexOf(`href="${mailto.replaceAll("&", "&amp;")}"`)
    expect(link, "mailto with subject and body").toBeGreaterThan(-1)
    expect(html.slice(link)).toContain(t("button"))

    // Terms paragraph → request link → notes, in this order.
    const terms = html.indexOf('id="install-pilot-bonus-terms"')
    expect(terms).toBeGreaterThan(-1)
    expect(terms).toBeLessThan(link)
    const privacy = html.indexOf('id="install-pilot-bonus-privacy"')
    expect(privacy).toBeGreaterThan(link)
    expect(html.indexOf('href="#help"')).toBeGreaterThan(link)
    expect(html.indexOf('href="/legal/billing"')).toBeGreaterThan(link)
    expect(html).toContain('aria-describedby="install-pilot-bonus-terms install-pilot-bonus-privacy"')
    expect(html).not.toMatch(/\{[a-zA-Z]+\}|<\/?(help|link)>/)
  })

  it.each(PUBLISHED_LOCALES)("keeps the mail template short and the fallback pointing to the help card (%s)", (locale) => {
    const t = translator(locale)
    const body = t("mailBody")
    expect(body.length).toBeLessThan(240)
    expect(body).toContain("Perelai")
    expect(messagesByLocale[locale].devices.pilotBonus.fallback).toMatch(/<help>.+<\/help>.*\{subject\}/)
  })

  it.each(PUBLISHED_LOCALES)("has no crossed-out price, deadline or places counter (%s)", (locale) => {
    const text = Object.values(messagesByLocale[locale].devices.pilotBonus).join(" ")
    expect(text).not.toMatch(
      /\{(remaining|left|seats|places|deadline|date)\}|\bleft\b|осталось|залишилось|zostało|quedan|restant|übrig|restam|kaldı/i,
    )
    if (locale === "uk") return
    goLive()
    expect(renderBonus(locale)).not.toMatch(/line-through|<s>|<del>|<strike>/)
  })

  it("stays a script-free server component with no analytics", () => {
    expect(COMPONENT).not.toMatch(/line-through|<s>|<del>/)
    expect(COMPONENT).not.toMatch(/"use client"|onClick|@\/lib\/analytics|analytics\.track|Date\.now\(|localStorage|userAgent/)
    expect(DEVICE_PAGE).toContain("<InstallPilotBonus locale={locale} email={supportEmail}")
    // Under the help card, so the "#help" fallback points up.
    expect(DEVICE_PAGE.indexOf("<InstallHelpCard")).toBeLessThan(DEVICE_PAGE.indexOf("<InstallPilotBonus"))
  })
})

describe("CF-15 publication gate", () => {
  it("is off by default and renders nothing", () => {
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "")
    expect(isPilotBonusLive("en")).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("stays off while paid checkout is off", () => {
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "true")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "false")
    expect(isPilotBonusLive("en")).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("turns on only with both flags", () => {
    goLive()
    for (const locale of RENDERED_LOCALES) expect(isPilotBonusLive(locale), locale).toBe(true)
  })

  it("never renders on uk, even with both flags on", () => {
    goLive()
    expect(isPilotBonusLive("uk")).toBe(false)
    expect(renderBonus("uk")).toBe("")
  })

  it("keeps the uk keys filled for schema parity", () => {
    const en = Object.keys(messagesByLocale.en.devices.pilotBonus).sort()
    const uk = messagesByLocale.uk.devices.pilotBonus as Record<string, string>
    expect(Object.keys(uk).sort()).toEqual(en)
    for (const key of en) expect(uk[key].trim().length, key).toBeGreaterThan(0)
  })
})

describe("the offer copy never reaches the browser payload", () => {
  it.each(PUBLISHED_LOCALES)("client messages drop devices.pilotBonus and keep the rest (%s)", (locale) => {
    const all = messagesByLocale[locale]
    const client = clientMessages(all as unknown as Record<string, unknown>)
    const devices = client.devices as Record<string, unknown>
    expect(devices).not.toHaveProperty("pilotBonus")
    expect(devices).toHaveProperty("help")
    expect(client).toHaveProperty("pricing")
    const payload = JSON.stringify(client)
    for (const value of Object.values(all.devices.pilotBonus)) {
      expect(payload).not.toContain(JSON.stringify(value).slice(1, -1))
    }
    // The source tree is untouched.
    expect(all.devices).toHaveProperty("pilotBonus")
  })

  it("the locale layout passes only client messages to the provider", () => {
    expect(LAYOUT).toContain("messages={clientMessages(await getMessages())}")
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

  it.each(PUBLISHED_LOCALES)("/pricing copy mentions no discount, pilot code or lowest price (%s)", (locale) => {
    const pricing = JSON.stringify(messagesByLocale[locale].pricing)
    expect(pricing).not.toMatch(
      /14\.25|21\.75|\{(soloFirstMonth|studioFirstMonth|discount)\}|promo|discount|pilot|пилот|пілот|скидк|знижк|lowest|самая низкая/i,
    )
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

  it("matches the constant and the manual-issue rules", () => {
    expect(row).toContain(`${PILOT_BONUS.discountPercent}% off **one** billing period`)
    expect(row).toContain(`${PILOT_BONUS.trialDays}-day trial`)
    expect(row).toContain("USD 14.25")
    expect(row).toContain("USD 21.75")
    expect(row).toContain(`**up to ${PILOT_BONUS.issuedCodeLimit} individual codes**`)
    expect(row).toContain(`\`usage_limit = ${PILOT_BONUS.usageLimitPerCode}\``)
    expect(row).toContain("requests a code before its first subscription payment")
    expect(row).toContain("not consent to marketing emails")
    expect(row).toContain("never renders on `uk`")
    expect(row).toContain("No public code")
    expect(row).toContain("effectiveDate")
    expect(row).toContain("paddle-promo-codes-legal-spec-2026-12-05.md")
    expect(row).toContain("parameters provisional")
    expect(row).not.toMatch(/redemptions|PILOT25/)
    expect(row).not.toContain("| APPROVED POLICY |")
  })

  it("keeps a 1:1 reply template with every disclosure in the code paragraph", () => {
    for (const doc of [POLICY, PLAN]) {
      const ru = doc.split("\n").find((line) => line.includes("Ваш индивидуальный код пилота: **{CODE}**")) ?? ""
      const en = doc.split("\n").find((line) => line.includes("Your individual pilot code is **{CODE}**")) ?? ""
      for (const [name, paragraph] of [["ru", ru], ["en", en]] as const) {
        for (const fact of ["25%", "21", "$14.25", "$21.75", "$19", "$29", "USD", "Paddle Checkout", "20", "SOLO", "STUDIO"]) {
          expect(paragraph, `${name} → ${fact}`).toContain(fact)
        }
        expect(paragraph.indexOf("$14.25")).toBeLessThan(paragraph.indexOf("$19"))
      }
      expect(ru).toContain("кроме Украины")
      expect(ru).toContain("до 20 индивидуальных кодов")
      expect(en).toContain("except Ukraine")
      expect(en).toContain("up to 20 individual codes")
      expect(doc).toContain("не согласие на рекламную рассылку")
      expect(doc).toContain("not consent to marketing emails")
    }
  })

  it("keeps the other price bans", () => {
    const omit = POLICY.slice(POLICY.indexOf("## Still not approved"))
    for (const ban of ["crossed-out prices", "annual plans", "Founding", "lifetime price lock", "public code"]) {
      expect(omit).toContain(ban)
    }
    expect(omit).toContain("Introductory discounts")
  })
})
