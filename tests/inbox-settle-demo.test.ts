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
  VISIT_WITHOUT_PREPAYMENT_DEMO,
  formatVisitPrepaymentAmount,
} from "@/lib/launch-demo-fixture"
import { messagesByLocale } from "@/i18n/messages"
import uiStrings from "@/data/app-ui-strings.generated.json"

const decode = (html: string) =>
  html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")

function renderDemo(locale: (typeof PUBLISHED_LOCALES)[number], paidHours: number[] = []) {
  return decode(
    renderToStaticMarkup(
      createElement(MockInboxSettleDemo, {
        locale,
        variant: "hero",
        paidHours,
        visits: [
          { ...VISIT_PREPAYMENT_DEMO, serviceName: "Colour", clientName: "First client" },
          { ...VISIT_WITHOUT_PREPAYMENT_DEMO, serviceName: "Consultation", clientName: "Second client" },
        ],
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

  it.each(PUBLISHED_LOCALES)("%s: shows two visits, one with a prepayment, with app labels", (locale) => {
    const html = renderDemo(locale)
    const amount = (value: number) => formatVisitPrepaymentAmount(value, locale)

    expect(html.match(/mock-unpaid-visit/g)).toHaveLength(2)
    expect(html.match(/lucide-banknote/g)).toHaveLength(2)
    for (const value of [250, -50, 200, 120]) {
      expect(html.split(amount(value))).toHaveLength(2)
    }
    expect(html.split(amount(50))).toHaveLength(2)
    expect(html).toContain(inboxSettleLabel(locale, "deposit.checkout_visit_cost"))
    expect(html).toContain(inboxSettleLabel(locale, "deposit.checkout_deposit_received"))
    expect(html).toContain(inboxSettleLabel(locale, "visit_detail.mark_as_paid"))
    expect(html).toContain(inboxSettleLabel(locale, "inbox.mark_all_paid"))
    expect(html).toContain(inboxSettleLabel(locale, "deposit.checkout_balance_due"))
    expect(html).toContain(
      inboxSettleLabel(locale, "inbox.unpaid_follow_ups").replace("{{count}}", "2"),
    )
    // The app hint msg_unpaid_one ("…to add $250 to revenue") is deliberately
    // absent: next to "Balance due $200" it would be a second, unexplained sum.
    expect(html).not.toMatch(/\{\{|<b>/)
  })

  it.each(PUBLISHED_LOCALES)("%s: shows the right client after either payment, then offers replay", (locale) => {
    const first = VISIT_PREPAYMENT_DEMO.hourUtc
    const second = VISIT_WITHOUT_PREPAYMENT_DEMO.hourUtc
    const paid = inboxSettleLabel(locale, "visit_detail.mark_as_paid")
    const count = inboxSettleLabel(locale, "inbox.unpaid_follow_ups")
    for (const [hour, client, due] of [[first, "First client", 120], [second, "Second client", 200]] as const) {
      const html = renderDemo(locale, [hour])
      expect(html.match(/mock-unpaid-visit/g)).toHaveLength(1)
      expect(html.match(/lucide-banknote/g)).toHaveLength(1)
      expect(html).toContain(count.replace("{{count}}", "1"))
      expect(html).toContain(`${client} · ${paid}`)
      expect(html).toContain(formatVisitPrepaymentAmount(due, locale))
      expect(html).not.toContain(inboxSettleLabel(locale, "inbox.mark_all_paid"))
      expect(html).not.toContain("Summary")
      expect(html).toContain("Replay")
    }
    const empty = renderDemo(locale, [first, second])
    expect(empty).not.toContain("mock-unpaid-visit")
    expect(empty).not.toContain("lucide-banknote")
    expect(empty).toContain(inboxSettleLabel(locale, "inbox.empty_caught_up"))
    expect(empty).not.toContain("<article")
    expect(empty).toContain("Replay")
  })

  it("offers both individual pay actions and the bulk action before replay", () => {
    const html = renderDemo("en")
    expect(html.match(/<button[^>]*type="button"/g)).toHaveLength(3)
    expect(html).toContain("Mark all paid")
    expect(html.indexOf("Mark all paid")).toBeGreaterThan(html.lastIndexOf("</article>"))
    expect(html).toContain("Paid</span>")
    expect(html).toContain("First client")
    expect(html).toContain("Second client")
    expect(html).toContain('role="status"')
    expect(html).not.toContain(inboxSettleLabel("en", "inbox.empty_caught_up"))
    expect(html).not.toContain("Replay")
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
          timeZone: "UTC",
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
