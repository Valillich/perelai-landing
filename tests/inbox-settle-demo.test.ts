import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it } from "vitest"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { MockInboxSettleDemo } from "@/components/mock/MockInboxSettleDemo"
import { Setup } from "@/components/homepage/setup"
import { INBOX_SETTLE_UI_KEYS, inboxSettleLabel } from "@/lib/inbox-settle-demo"
import {
  VISIT_PREPAYMENT_DEMO,
  formatVisitPrepaymentAmount,
} from "@/lib/launch-demo-fixture"
import { messagesByLocale } from "@/i18n/messages"
import uiStrings from "@/data/app-ui-strings.generated.json"

const decode = (html: string) =>
  html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")

function renderDemo(locale: (typeof PUBLISHED_LOCALES)[number]) {
  return decode(
    renderToStaticMarkup(
      createElement(MockInboxSettleDemo, {
        locale,
        serviceName: "Service",
        clientName: "Client",
        labels: { replay: "Replay", summary: "Summary" },
      }),
    ),
  )
}

describe("Visit prepayment demo fixture (FC11)", () => {
  it("balance due is visit cost minus prepayment", () => {
    const { total, prepayment, balanceDue } = VISIT_PREPAYMENT_DEMO
    expect(total - prepayment).toBe(balanceDue)
    expect([total, prepayment, balanceDue]).toEqual([250, 50, 200])
  })

  it("formats a negative prepayment line with a Unicode minus", () => {
    expect(formatVisitPrepaymentAmount(-50, "en")).toBe("−$50")
  })
})

describe("MockInboxSettleDemo (DC1 hero demo)", () => {
  it("declares only app keys that exist in every published locale", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const bag = uiStrings.locales[locale] as Record<string, string>
      for (const key of INBOX_SETTLE_UI_KEYS) {
        expect(bag[key], `${locale}.${key}`).toBeTruthy()
      }
    }
  })

  it.each(PUBLISHED_LOCALES)("%s: shows one money story ($250 − $50 = $200) with app labels", (locale) => {
    const html = renderDemo(locale)
    const amount = (value: number) => formatVisitPrepaymentAmount(value, locale)

    expect(html).toContain(amount(250))
    expect(html).toContain(amount(-50))
    expect(html).toContain(amount(200))
    expect(html).toContain(inboxSettleLabel(locale, "visit_detail.mark_as_paid"))
    expect(html).toContain(inboxSettleLabel(locale, "deposit.checkout_balance_due"))
    expect(html).toContain(
      inboxSettleLabel(locale, "inbox.unpaid_follow_ups").replace("{{count}}", "1"),
    )
    // The app hint msg_unpaid_one ("…to add $250 to revenue") is deliberately
    // absent: next to "Balance due $200" it would be a second, unexplained sum.
    expect(html).not.toMatch(/\{\{|<b>/)
  })

  it("renders the open state first with a real, focusable pay button", () => {
    const html = renderDemo("en")
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>[\s\S]*Paid<\/span><\/button>/)
    // The empty layer is mounted (it shares the card's grid cell so height
    // never changes) but hidden from sight, focus and assistive tech.
    const emptyLayer = html.slice(html.lastIndexOf('<div class="col-start-1 row-start-1'))
    expect(emptyLayer).toContain(inboxSettleLabel("en", "inbox.empty_caught_up"))
    expect(emptyLayer.slice(0, emptyLayer.indexOf(">")))
      .toMatch(/aria-hidden="true" style="visibility:hidden/)
    expect(html).toMatch(/<div class="col-start-1 row-start-1" aria-hidden="false" style="visibility:visible/)
    expect(html).toContain('<p class="sr-only" aria-live="polite"></p>')
  })

  it("animates only transform and opacity", () => {
    const source = readFileSync(resolve(process.cwd(), "components/mock/MockInboxSettleDemo.tsx"), "utf8")
    const animatedProps = [...source.matchAll(/(?:initial|animate|exit)=\{([^\n]*)\}\n/g)]
      .flatMap((match) => [...match[1].matchAll(/(\w+):/g)].map((prop) => prop[1]))
    expect(animatedProps.length).toBeGreaterThan(0)
    for (const prop of animatedProps) {
      expect(["opacity", "x", "y", "scale"], prop).toContain(prop)
    }
    expect(source).toContain("useReducedMotion")
  })

  it("renders deterministically", () => {
    expect(renderDemo("de")).toBe(renderDemo("de"))
  })
})

describe("#how — one visit from booking to payment (DC1)", () => {
  it.each(PUBLISHED_LOCALES)("%s: four steps with the demo amounts and the app's Paid label", (locale) => {
    const html = decode(
      renderToStaticMarkup(
        createElement(NextIntlClientProvider, {
          locale,
          messages: messagesByLocale[locale],
          children: createElement(Setup, { locale }),
        }),
      ),
    )
    expect(html).toContain('id="how"')
    expect(html.match(/<li class="border-t/g)).toHaveLength(4)
    for (const value of [250, 50, 200]) {
      expect(html).toContain(formatVisitPrepaymentAmount(value, locale))
    }
    expect(html).toContain(inboxSettleLabel(locale, "visit_detail.mark_as_paid"))
    expect(html).not.toMatch(/\{(total|prepayment|balance|paid|inbox)\}/)
  })
})
