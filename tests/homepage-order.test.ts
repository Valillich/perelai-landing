import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it } from "vitest"
import { Setup } from "@/components/homepage/setup"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"

const ROOT = process.cwd()
const HOMEPAGE_PATH = resolve(ROOT, "components/homepage/homepage.tsx")
const FINANCE_OVERVIEW_PATH = resolve(ROOT, "components/homepage/finance-overview.tsx")
const OPERATIONS_PATH = resolve(ROOT, "components/homepage/operations.tsx")

const EXPECTED_ORDER = [
  "<Hero",
  // DC1: #how sits directly under the hero so the secondary CTA lands one screen down.
  "<Setup",
  // DC3: six feature chapters.
  "<Operations",
  "<VisitPrepayments",
  "<ConnectedRecords",
  "<FinanceOverview",
  "<Collaboration",
  "<Devices",
  "<Not",
  "<NicheRouter",
  "<Faq",
  "<FinalCta",
] as const

describe("Homepage section order (DC3)", () => {
  it.each(PUBLISHED_LOCALES)("offers an optional setup email after the three steps, with signup still visible (%s)", locale => {
    const messages = messagesByLocale[locale]
    const html = renderToStaticMarkup(createElement(NextIntlClientProvider, {
      locale, messages, timeZone: "UTC", children: createElement(Setup, { locale }),
    }))
    const section = html.slice(html.indexOf('id="how"'))
    const help = section.slice(section.indexOf("</ul>"))
    const details = help.match(/<details\b[^>]*>[\s\S]*?<\/details>/g)
    expect(details).toHaveLength(1)
    const contact = details![0]
    const visible = help.replace(contact, "")
    expect(visible).toContain(messages.home.setup.helpTitle)
    expect(visible).toContain(messages.home.setup.helpBody)
    expect(visible).toContain(`href="https://app.perelai.com/register?lng=${locale}"`)
    expect(visible).toContain(messages.home.hero.signup)
    expect(contact).not.toMatch(/^<details[^>]*\bopen\b/)
    expect(contact).toContain(messages.home.setup.helpLink)
    expect(contact).toContain(messages.home.setup.helpPrompt)
    expect(contact).not.toContain(messages.home.setup.helpBody)
    const prefix = locale === "en" ? "" : `/${locale}`
    expect(contact).toContain(`href="${prefix}/legal/terms"`)
    expect(contact).toContain(`href="${prefix}/legal/privacy"`)
    const draft = new URL(contact.match(/href="(mailto:[^"]+)"/)![1].replaceAll("&amp;", "&"))
    expect(draft.pathname).toBe("support@perelai.app")
    expect([...draft.searchParams]).toEqual([
      ["subject", messages.devices.help.mailSubject],
      ["body", messages.devices.help.mailBody],
    ])
  })

  it("renders sections in the binding order", () => {
    const source = readFileSync(HOMEPAGE_PATH, "utf8")
    let cursor = -1
    for (const token of EXPECTED_ORDER) {
      const index = source.indexOf(token)
      expect(index, token).toBeGreaterThan(cursor)
      cursor = index
    }
  })

  it("does not render retired standalone sections", () => {
    const source = readFileSync(HOMEPAGE_PATH, "utf8")
    expect(source).not.toContain("<Problem")
    expect(source).not.toContain("<Inbox")
    expect(source).not.toContain("<Booking")
    expect(source).not.toContain("<Money")
    // Folded into the Financial summary chapter rather than rendered as pages sections.
    expect(source).not.toContain("<CashReconciliation")
    expect(source).not.toContain("<Drivers")
    expect(source).not.toContain("<FinancialStates")
  })

  it("keeps the folded sections inside the dark Financial summary chapter", () => {
    const finance = readFileSync(FINANCE_OVERVIEW_PATH, "utf8")
    expect(finance).toContain('id="finance-overview"')
    expect(finance).toMatch(/className="dark finance-stage/)
    for (const token of ["<FinancialStates", "<Drivers", "<CashReconciliation"]) {
      expect(finance).toContain(token)
    }
  })

  it("keeps every retired anchor as a nested id", () => {
    const nested = {
      "google-calendar": "components/homepage/google-data-access.tsx",
      "cash-reconciliation": "components/homepage/cash-reconciliation.tsx",
      "finance-breakdown": "components/homepage/drivers.tsx",
    }
    for (const [id, file] of Object.entries(nested)) {
      const source = readFileSync(resolve(ROOT, file), "utf8")
      expect(source, id).toContain(`id="${id}"`)
      expect(source, id).not.toMatch(/<section\b/)
    }
  })

  it("renders lazily only after the feature zone", () => {
    const source = readFileSync(HOMEPAGE_PATH, "utf8")
    const zoneEnd = source.indexOf("<Devices")
    expect(source.indexOf('className="home-deferred"')).toBeGreaterThan(zoneEnd)
  })

  it("puts #features on Operations, not Finance overview", () => {
    const finance = readFileSync(FINANCE_OVERVIEW_PATH, "utf8")
    const operations = readFileSync(OPERATIONS_PATH, "utf8")
    expect(operations).toContain('id="features"')
    expect(finance).not.toContain('id="features"')
  })
})
