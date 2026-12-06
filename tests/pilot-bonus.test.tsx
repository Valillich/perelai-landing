import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createTranslator, NextIntlClientProvider } from "next-intl"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { InstallPilotBonus } from "@/components/devices/install-pilot-bonus"
import {
  getPilotBonusValues,
  isPilotBonusLive,
  isRequestWindowOpen,
  pilotRequestFrom,
  utcDay,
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

/** An example launch day; the real one is set in the launch build. */
const LAUNCH_DAY = "2027-01-15"

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM", LAUNCH_DAY))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

const ROOT = process.cwd()
const source = (path: string) => readFileSync(join(ROOT, path), "utf8")
const POLICY = source("docs/commercial-policy.md")
const PLAN = source(".cursor/plans/dopamine-control-2026-12/04-pwa-home-screen-and-discount-experiment.md")
const COMPONENT = source("components/devices/install-pilot-bonus.tsx")
const DEVICE_PAGE = source("components/devices/device-page.tsx")
const LAYOUT = source("app/[locale]/layout.tsx")
const EMAIL = "support@example.test"

/** A moment inside the request window (1 Feb 2027, UTC). */
const IN_WINDOW = new Date("2027-02-01T10:00:00Z")

function at(moment: Date | string) {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date(moment))
}

function goLive() {
  vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "true")
  vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "true")
  vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED", "")
  at(IN_WINDOW)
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
    regularFirstMonth: string
    renews: string
    checkoutShows: string
    online: string
    untilRunOut: string
    limited: string
    utc: string
    notMarketing: string
  }
> = {
  en: {
    who: "A new business",
    beforeFirstPayment: "before its first subscription payment",
    regularFirstMonth: "of the regular price of the first paid month",
    renews: "renews automatically at the regular price",
    checkoutShows: "applicable taxes in Paddle Checkout before you pay",
    online: "online on this page",
    untilRunOut: "until the codes run out",
    limited: "The number of codes is limited.",
    utc: "All dates are in UTC.",
    notMarketing: "not consent to marketing emails",
  },
  ru: {
    who: "Новый бизнес",
    beforeFirstPayment: "до первой оплаты подписки",
    regularFirstMonth: "от обычной цены первого платного месяца",
    renews: "автоматически продлевается по обычной цене",
    checkoutShows: "применимые налоги вы увидите в Paddle Checkout до оплаты",
    online: "онлайн на этой странице",
    untilRunOut: "до исчерпания кодов",
    limited: "Количество кодов ограничено.",
    utc: "Все сроки указаны в UTC.",
    notMarketing: "не является согласием на рекламную рассылку",
  },
  uk: {
    who: "Новий бізнес",
    beforeFirstPayment: "до першої оплати підписки",
    regularFirstMonth: "від звичайної ціни першого платного місяця",
    renews: "автоматично поновлюється за звичайною ціною",
    checkoutShows: "застосовні податки ви побачите в Paddle Checkout до оплати",
    online: "онлайн на цій сторінці",
    untilRunOut: "до вичерпання кодів",
    limited: "Кількість кодів обмежена.",
    utc: "Усі строки зазначено в UTC.",
    notMarketing: "не є згодою на рекламну розсилку",
  },
  pl: {
    who: "Nowa firma",
    beforeFirstPayment: "przed pierwszą płatnością za subskrypcję",
    regularFirstMonth: "zwykłej ceny pierwszego płatnego miesiąca",
    renews: "odnawia się automatycznie po zwykłej cenie",
    checkoutShows: "należne podatki zobaczysz w Paddle Checkout przed zapłatą",
    online: "online na tej stronie",
    untilRunOut: "do wyczerpania kodów",
    limited: "Liczba kodów jest ograniczona.",
    utc: "Wszystkie terminy podano w UTC.",
    notMarketing: "nie jest to zgoda na wysyłkę marketingową",
  },
  es: {
    who: "Un negocio nuevo",
    beforeFirstPayment: "antes del primer pago de la suscripción",
    regularFirstMonth: "sobre el precio habitual del primer mes de pago",
    renews: "se renueva automáticamente al precio habitual",
    checkoutShows: "los impuestos aplicables en Paddle Checkout antes de pagar",
    online: "en línea en esta página",
    untilRunOut: "hasta que se agoten los códigos",
    limited: "La cantidad de códigos es limitada.",
    utc: "Todos los plazos se indican en UTC.",
    notMarketing: "no es un consentimiento para recibir correos de marketing",
  },
  fr: {
    who: "Une nouvelle entreprise",
    beforeFirstPayment: "avant le premier paiement de l’abonnement",
    regularFirstMonth: "sur le prix habituel du premier mois payant",
    renews: "se renouvelle automatiquement au prix habituel",
    checkoutShows: "les taxes applicables dans Paddle Checkout avant de payer",
    online: "en ligne sur cette page",
    untilRunOut: "jusqu’à épuisement des codes",
    limited: "Le nombre de codes est limité.",
    utc: "Tous les délais sont indiqués en UTC.",
    notMarketing: "pas un consentement à recevoir des e-mails marketing",
  },
  de: {
    who: "Ein neues Unternehmen",
    beforeFirstPayment: "vor der ersten Zahlung für das Abonnement",
    regularFirstMonth: "des regulären Preises für den ersten bezahlten Monat",
    renews: "verlängert sich das Abonnement automatisch zum regulären Preis",
    checkoutShows: "anfallende Steuern sehen Sie vor der Zahlung in Paddle Checkout",
    online: "online auf dieser Seite",
    untilRunOut: "bis die Codes vergeben sind",
    limited: "Die Anzahl der Codes ist begrenzt.",
    utc: "Alle Fristen gelten in UTC.",
    notMarketing: "keine Einwilligung in Marketing-E-Mails",
  },
  pt: {
    who: "Um negócio novo",
    beforeFirstPayment: "antes do primeiro pagamento da assinatura",
    regularFirstMonth: "sobre o preço normal do primeiro mês pago",
    renews: "renovada automaticamente pelo preço normal",
    checkoutShows: "os impostos aplicáveis no Paddle Checkout antes de pagar",
    online: "on-line nesta página",
    untilRunOut: "até os códigos acabarem",
    limited: "A quantidade de códigos é limitada.",
    utc: "Todos os prazos estão em UTC.",
    notMarketing: "não é consentimento para receber e-mails de marketing",
  },
  tr: {
    who: "Yeni bir işletme",
    beforeFirstPayment: "ilk ödemeyi yapmadan önce",
    regularFirstMonth: "ilk ücretli SOLO veya STUDIO ayının normal fiyatı",
    renews: "normal fiyatıyla otomatik olarak yenilenir",
    checkoutShows: "geçerli vergileri ödemeden önce Paddle Checkout’ta görürsünüz",
    online: "bu sayfadan çevrimiçi",
    untilRunOut: "kodlar daha önce biterse",
    limited: "Kod sayısı sınırlıdır.",
    utc: "Tüm süreler UTC’ye göredir.",
    notMarketing: "pazarlama e-postalarına onay anlamına gelmez",
  },
}

/** Money amounts or currencies the block must never show in any locale. */
const NO_MONEY = /\$|USD|EUR|€|14[.,]25|21[.,]75|\b19\b|\b29\b|грн|₴/

describe("CF-15 numbers come from one source", () => {
  it("keeps the owner parameters in one constant, with no public code", () => {
    expect(PILOT_BONUS.discountPercent).toBe(25)
    // The copy says “only the first paid month”; changing this needs new copy.
    expect(PILOT_BONUS.discountedMonths).toBe(1)
    expect(PILOT_BONUS.trialDays).toBe(21)
    expect(PILOT_BONUS.issuedCodeLimit).toBe(20)
    expect(PILOT_BONUS.usageLimitPerCode).toBe(1)
    // The first request day is the launch day, never a constant.
    expect(PILOT_BONUS.window).toEqual({
      requestUntil: "2027-03-31",
      applyUntil: "2027-04-30",
    })
    expect(PILOT_BONUS).not.toHaveProperty("ukraineWindow")
    expect(PILOT_BONUS).not.toHaveProperty("excludedLocales")
    expect(PILOT_BONUS).not.toHaveProperty("code")
    expect(PILOT_BONUS).not.toHaveProperty("redemptionLimit")
    expect(source("content/pilot-bonus.ts")).not.toMatch(/PILOT25|\bcode:\s*"[A-Z0-9]+"/)
  })

  it("sets Paddle expires_at to 00:00 UTC on the day after applyUntil", () => {
    const expires = new Date(PILOT_BONUS.paddleExpiresAt)
    expect(PILOT_BONUS.paddleExpiresAt).toBe("2027-05-01T00:00:00Z")
    expect(utcDay(expires)).toBe("2027-05-01")
    expect(expires.getUTCHours() + expires.getUTCMinutes() + expires.getUTCSeconds()).toBe(0)
    // The whole of 30 April UTC is still inside the code's life.
    expect(utcDay(new Date(expires.getTime() - 1))).toBe(PILOT_BONUS.window.applyUntil)
    expect(source("content/pilot-bonus.ts")).not.toMatch(/Europe\/Kyiv|T21:00/)
  })

  it("gives the copy a percent and dates only, never money", () => {
    // The catalog is unchanged: the standard prices stay on /pricing.
    expect(PRICING_PLANS.map((plan) => [plan.name, plan.monthlyUsd])).toEqual([
      ["SOLO", 19],
      ["STUDIO", 29],
    ])
    expect(getPilotBonusValues("en")).toEqual({
      discount: "25%",
      trialDays: 21,
      requestFrom: "January 15, 2027",
      requestUntil: "March 31, 2027",
      applyUntil: "April 30, 2027",
    })
    expect(getPilotBonusValues("uk")).toMatchObject({
      requestFrom: "15 січня 2027 р.",
      requestUntil: "31 березня 2027 р.",
      applyUntil: "30 квітня 2027 р.",
    })
  })

  it("writes no number, price or code into any locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const copy = messagesByLocale[locale].devices.pilotBonus
      for (const [key, value] of Object.entries(copy)) {
        expect(value, `${locale}.${key}`).not.toMatch(/\d|\$|%|\{code\}|<mark>/)
      }
      // The page says only that codes are limited; the exact cap stays internal.
      expect(copy.offer, locale).not.toMatch(/\{(issuedCodeLimit|redemptionLimit)\}/)
    }
  })
})

describe("CF-15 disclosures in every published locale", () => {
  it.each(PUBLISHED_LOCALES)("carries the same percent-only terms with the common window in one paragraph (%s)", (locale) => {
    const offer = offerParagraph(locale)
    const values = getPilotBonusValues(locale)
    const terms = TERMS[locale]
    const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(0.25)
    expect(values.discount).toBe(percent)
    for (const fact of [percent, "21", "SOLO", "STUDIO", "Paddle Checkout", values.requestFrom, values.requestUntil, values.applyUntil]) {
      expect(offer, `${locale} → ${fact}`).toContain(fact)
    }
    for (const [name, phrase] of Object.entries(terms)) {
      if (name === "notMarketing") continue
      expect(offer, `${locale} → ${name}`).toContain(phrase)
    }
    // Who may ask comes first; the request window comes before the use deadline.
    expect(offer.indexOf(terms.who)).toBe(0)
    expect(offer.indexOf(values.requestFrom)).toBeLessThan(offer.indexOf(values.requestUntil))
    expect(offer.indexOf(values.requestUntil)).toBeLessThan(offer.indexOf(values.applyUntil))
    // No money amounts or currency in any language: Paddle Checkout shows them before payment.
    expect(offer).not.toMatch(NO_MONEY)
    // Ukraine is in the pilot without being singled out; no exact cap.
    expect(offer).not.toMatch(/Ukrain|Украин|Україн|Ucrani|Ucrân|Ukrayn|\b20\b/)
    expect(offer).not.toMatch(/\n/)
  })

  it.each(PUBLISHED_LOCALES)("titles the block with the percent and no money (%s)", (locale) => {
    const title = translator(locale)("title", getPilotBonusValues(locale))
    expect(title).toContain(getPilotBonusValues(locale).discount)
    expect(title).toContain("Perelai")
    expect(title).not.toMatch(NO_MONEY)
  })

  it("keeps the approved uk title", () => {
    expect(translator("uk")("title", getPilotBonusValues("uk"))).toBe("25% знижки на перший платний місяць Perelai")
    expect(offerParagraph("uk")).toContain("з 15 січня 2027 р. до 31 березня 2027 р. включно")
    expect(offerParagraph("uk")).toContain("до 30 квітня 2027 р. включно")
  })

  it.each(PUBLISHED_LOCALES)("says the address is for a one-off reply, not marketing (%s)", (locale) => {
    expect(translator(locale)("privacy")).toContain(TERMS[locale].notMarketing)
  })

  it.each(PUBLISHED_LOCALES)("renders a request link under the terms instead of a code (%s)", (locale) => {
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

  it.each(PUBLISHED_LOCALES)("has no crossed-out price or places counter, and the same dates as every locale (%s)", (locale) => {
    const text = Object.values(messagesByLocale[locale].devices.pilotBonus).join(" ")
    expect(text).not.toMatch(
      /\{(remaining|left|seats|places|deadline|date)\}|\bleft\b|осталось|залишилось|zostało|quedan|restant|übrig|restam|kaldı/i,
    )
    for (const key of ["{requestFrom}", "{requestUntil}", "{applyUntil}"]) expect(text, `${locale} → ${key}`).toContain(key)
    expect(text).not.toMatch(/\{(soloFirstMonth|studioFirstMonth|soloPrice|studioPrice)\}/)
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
    at(IN_WINDOW)
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "")
    expect(isPilotBonusLive()).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("stays off while paid checkout is off", () => {
    at(IN_WINDOW)
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_LIVE", "true")
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", "false")
    expect(isPilotBonusLive()).toBe(false)
    expect(renderBonus("en")).toBe("")
  })

  it("turns on only with both flags inside the window, in every locale", () => {
    goLive()
    expect(isPilotBonusLive()).toBe(true)
    for (const locale of PUBLISHED_LOCALES) expect(renderBonus(locale), locale).toContain('id="pilot-bonus"')
  })

  it.each([
    ["2027-01-14T23:59:59Z", false], // the day before launch
    ["2027-01-15T00:00:00Z", true], // requests open on the launch day
    ["2027-03-31T23:59:59Z", true],
    ["2027-04-01T00:00:00Z", false], // requests close
    ["2027-04-30T23:59:59Z", false], // codes still work, requests are closed
  ])("opens the request link by UTC calendar day only (%s → %s)", (moment, open) => {
    goLive()
    at(moment)
    expect(isRequestWindowOpen()).toBe(open)
    expect(isPilotBonusLive()).toBe(open)
    expect(renderBonus("uk") === "").toBe(!open)
  })

  it.each([
    ["", "missing"],
    ["15.01.2027", "not ISO"],
    ["2027-02-30", "not a real day"],
    ["2027-04-01", "after the request window"],
  ])("stays off without a valid launch day (%s: %s)", (value) => {
    goLive()
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM", value)
    expect(pilotRequestFrom()).toBeNull()
    expect(isPilotBonusLive()).toBe(false)
    expect(renderBonus("en")).toBe("")
    expect(() => getPilotBonusValues("en")).toThrow(/NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM/)
  })

  it("shows the launch day as the first request day in every locale", () => {
    goLive()
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM", "2027-02-01")
    for (const locale of PUBLISHED_LOCALES) {
      const first = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date("2027-02-01T00:00:00Z"),
      )
      expect(renderBonus(locale), locale).toContain(first)
    }
  })

  it("hides the request link once the codes run out, inside the window", () => {
    goLive()
    vi.stubEnv("NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED", "true")
    expect(isRequestWindowOpen()).toBe(true)
    expect(isPilotBonusLive()).toBe(false)
    for (const locale of PUBLISHED_LOCALES) expect(renderBonus(locale), locale).toBe("")
  })

  it("closing requests leaves issued codes their own Paddle expiry", () => {
    // The gate reads no expiry and the code lifetime outlasts the request window.
    expect(PILOT_BONUS.window.applyUntil > PILOT_BONUS.window.requestUntil).toBe(true)
    expect(Date.parse(PILOT_BONUS.paddleExpiresAt)).toBeGreaterThan(Date.parse("2027-04-01T00:00:00Z"))
    expect(source("content/pilot-bonus.ts")).toMatch(/does not touch codes already issued/)
  })

  it("keeps the same keys in every locale", () => {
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
    expect(row).toContain(`**at most ${PILOT_BONUS.issuedCodeLimit} individual codes**`)
    expect(row).toContain("**the number of codes is limited**")
    expect(row).toContain("“Количество кодов ограничено”")
    expect(row).toContain(`\`usage_limit = ${PILOT_BONUS.usageLimitPerCode}\``)
    expect(row).toContain("requests a code before its first subscription payment")
    expect(row).toContain("not consent to marketing emails")
    expect(row).toContain("Ukraine included")
    expect(row).toContain("**business's country**")
    expect(row).toContain("**One form in every locale (owner decision 2026-12-06):**")
    expect(row).toContain("**no money amounts**")
    expect(row).toContain("**from the launch day to 31 March 2027 inclusive**")
    expect(row).toContain("NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM")
    expect(row).not.toMatch(/5 December 2026|5 Dec 2026/)
    expect(row).toContain("**until 30 April 2027 inclusive**")
    expect(row).toContain(`\`expires_at\` = **\`${PILOT_BONUS.paddleExpiresAt}\`**`)
    expect(row).toContain("**Closing requests never deactivates issued codes:**")
    expect(row).toContain("NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED")
    expect(row).toContain("scheduled rebuild at `2027-04-01T00:00:00Z`")
    expect(row).toContain("Requests close at `2027-04-01T00:00:00Z`")
    expect(row).not.toMatch(/dates are Kyiv time|00:00 Kyiv|T21:00|Kyiv calendar/)
    expect(row).not.toMatch(/USD 14\.25|USD 21\.75|only in the `uk` block|ukraineWindow|Dates are provisional/)
    expect(row).not.toContain("never renders on `uk`")
    expect(row).not.toContain("(not Ukraine)")
    expect(row).toContain("No public code")
    expect(row).toContain("effective date `2026-12-05`")
    expect(row).toContain("need no new legal version")
    expect(row).not.toContain("move `effectiveDate`")
    expect(row).toContain("paddle-promo-codes-legal-spec-2026-12-05.md")
    expect(row).toContain("parameters provisional")
    expect(row).not.toMatch(/redemptions|PILOT25/)
    expect(row).not.toContain("| APPROVED POLICY |")
  })

  it("keeps 1:1 reply templates in the same percent-only form, every disclosure in the code paragraph", () => {
    const paragraph = (doc: string, marker: string) => doc.split("\n").find((line) => line.includes(marker)) ?? ""
    const forms = [
      ["ru", "Ваш индивидуальный код пилота: **{CODE}**", ["до 30 апреля 2027 года включительно (UTC)", "Количество кодов ограничено."]],
      ["en", "Your individual pilot code is **{CODE}**", ["until 30 April 2027 inclusive (UTC)", "The number of codes is limited."]],
      ["uk", "Ваш індивідуальний код пілоту: **{CODE}**", ["до 30 квітня 2027 року включно (UTC)", "Кількість кодів обмежена."]],
    ] as const
    for (const doc of [POLICY, PLAN]) {
      for (const [name, marker, extra] of forms) {
        const text = paragraph(doc, marker)
        if (doc === PLAN && name === "uk") continue // the plan quotes RU and EN; UK lives in CF-15
        for (const fact of ["25%", "21", "SOLO", "STUDIO", "Paddle Checkout", ...extra]) {
          expect(text, `${name} → ${fact}`).toContain(fact)
        }
        expect(text, name).not.toMatch(NO_MONEY)
        expect(text, name).not.toMatch(/Украин|Ukraine|\b20\b/)
      }
      expect(doc).toContain("не согласие на рекламную рассылку")
      expect(doc).toContain("not consent to marketing emails")
    }
    expect(POLICY).toContain("не згода на рекламну розсилку")
    expect(POLICY).toContain("after 31 March 2027 or after the codes have run out, reply without a code")
  })

  it("keeps the other price bans", () => {
    const omit = POLICY.slice(POLICY.indexOf("## Still not approved"))
    for (const ban of ["crossed-out prices", "annual plans", "Founding", "lifetime price lock", "public code"]) {
      expect(omit).toContain(ban)
    }
    expect(omit).toContain("Introductory discounts")
  })
})
