import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { NextIntlClientProvider } from "next-intl"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { HeroShowcase } from "@/components/homepage/hero-showcase"
import { buildHeroMonth, selectDemoDay } from "@/lib/demo-calendar"
import { buildInboxDemoVisits } from "@/lib/inbox-demo-visits"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { VISIT_PREPAYMENT_DEMO, VISIT_WITHOUT_PREPAYMENT_DEMO } from "@/lib/launch-demo-fixture"
import enHome from "@/messages/en/home.json"
import uiStrings from "@/data/app-ui-strings.generated.json"

const REFERENCE = "2026-12-15T12:00:00.000Z"

const dataset = buildAppScreenDataset("independent_colorist", "en", "US", REFERENCE)
const labels = {
  ...messagesByLocale.en.devices.calendar,
  ariaLabel: enHome.hero.showcase.ariaLabel,
  calendarTab: enHome.hero.showcase.calendarTab,
  financeTab: enHome.hero.showcase.financeTab,
  pending: enHome.hero.showcase.pending,
  caption: enHome.hero.imageCaption,
  categoryColor: enHome.finance.fixture.category.color,
  categoryStyling: enHome.finance.fixture.category.styling,
  openOrders: enHome.finance.fixture.openOrders,
  inboxReplay: enHome.hero.showcase.inboxReplay,
  inboxSummary: "Example Inbox summary",
  calendarUnpaid: enHome.hero.showcase.calendarUnpaid,
}
const inboxVisits = [
  { ...VISIT_PREPAYMENT_DEMO, serviceName: "Dimensional Color / Balayage", clientName: "Ana" },
  { ...VISIT_WITHOUT_PREPAYMENT_DEMO, serviceName: "Consultation", clientName: "Mia" },
]
const month = buildHeroMonth(dataset, inboxVisits)
const inboxTab = uiStrings.locales.en["inbox.title"]

describe("English Inbox video", () => {
  it.each(PUBLISHED_LOCALES)("%s: only English offers the demo, with no media before a click", (locale) => {
    const render = () => renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale,
        timeZone: "UTC",
        messages: messagesByLocale[locale],
        children: createElement(HeroShowcase, {
          dataset: buildAppScreenDataset("independent_colorist", locale, "US", REFERENCE),
          labels,
          month,
        }),
      }),
    )
    try {
      vi.stubEnv("NEXT_PUBLIC_HERO_DEMO_ENABLED", "true")
      const html = render()
      expect(html.includes("Watch demo · 0:20")).toBe(locale === "en")
      expect(html.includes('aria-haspopup="dialog"')).toBe(locale === "en")
      expect(html).not.toMatch(/<video|\.mp4|poster=/)

      vi.stubEnv("NEXT_PUBLIC_HERO_DEMO_ENABLED", "false")
      const disabled = render()
      expect(disabled).not.toMatch(/Watch demo|<dialog|<video/)
      expect(disabled).toContain("$200")
    } finally {
      vi.unstubAllEnvs()
    }
  })
})

describe("HeroShowcase inbox-first order and accessibility contract (DC1)", () => {
  it("renders Inbox, then Calendar, then Finance in the sr-only summary and tab markup", () => {
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale: "en",
        messages: { home: enHome },
        children: createElement(HeroShowcase, { dataset, labels, month }),
      }),
    )

    const srOnlyMatch = html.match(/sr-only[^>]*>([^<]+)/)
    expect(srOnlyMatch?.[1]).toContain(`${inboxTab}, ${labels.calendarTab}, ${labels.financeTab}`)

    const inboxTabIndex = html.indexOf(`>${inboxTab}</button>`)
    const calendarTabIndex = html.indexOf(`>${labels.calendarTab}</button>`)
    const financeTabIndex = html.indexOf(`>${labels.financeTab}</button>`)
    expect(inboxTabIndex).toBeGreaterThan(-1)
    expect(calendarTabIndex).toBeGreaterThan(inboxTabIndex)
    expect(financeTabIndex).toBeGreaterThan(calendarTabIndex)

    // All screens stay mounted. Only Inbox participates in the initial layout.
    expect(html.match(/<div hidden="" inert="" aria-hidden="true"/g)).toHaveLength(2)
    // The status badge uses the same app word as the button (FC2/FC12).
    expect(html).toContain(`>${uiStrings.locales.en["visit_detail.mark_as_paid"]}<`)
    expect(html).not.toContain("Settled")
    expect(html).toContain(labels.calendarUnpaid)
    // The Calendar demo settles the visit with the app's own "Paid" action
    // (FC2/FC12: completing a visit is not paying for it).
    expect(html).toContain(`${uiStrings.locales.en["visit_detail.mark_as_paid"]}</button>`)
    expect(html).not.toMatch(/Complete visit/)
  })

  it("renders the Inbox demo first with manual, keyboard-accessible screen controls", () => {
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale: "en",
        messages: { home: enHome },
        children: createElement(HeroShowcase, { dataset, labels, month }),
      }),
    )

    // Inbox tab is selected on initial render; Calendar and Finance follow
    expect(html).toMatch(new RegExp(`aria-current="true"[^>]*>${inboxTab}</button>`))
    expect(html).toMatch(new RegExp(`aria-current="false"[^>]*>${labels.calendarTab}</button>`))
    expect(html).toMatch(new RegExp(`aria-current="false"[^>]*>${labels.financeTab}</button>`))

    expect(html.split("</figcaption>")[0]).not.toContain('aria-pressed=')
    expect(html.match(/data-day="\d+"/g)).toHaveLength(31)
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
    expect(html).not.toMatch(/lucide-chevron-(left|right)/)
    expect(html).toContain('focus-visible:ring-2')
  })
})

describe("shared Hero payments", () => {
  it.each(PUBLISHED_LOCALES)("%s: either visit, both and replay agree with the calendar and Finance", (locale) => {
    const base = buildAppScreenDataset("independent_colorist", locale, "US", REFERENCE)
    const appointments = buildInboxDemoVisits(base)
    const demo = buildHeroMonth(base, appointments)
    const [ana, mia] = demo.inbox
    expect(demo.inbox).toHaveLength(2)
    expect(demo.days[15].visits).toMatchObject(appointments.map((visit) => ({
      serviceName: visit.serviceName, clientName: visit.clientName, amount: visit.total,
    })))
    expect(ana.payment).toMatchObject({ day: 15, amount: 200 })
    expect(mia.payment).toMatchObject({ day: 15, amount: 120 })
    const cases = [
      { ids: [], added: 0 },
      { ids: [ana.id], added: 200 },
      { ids: [mia.id], added: 120 },
      { ids: [ana.id, mia.id], added: 320 },
      { ids: [mia.id, ana.id, mia.id], added: 320 },
      { ids: [], added: 0 },
    ]
    for (const { ids, added } of cases) {
      for (const date of [15, 1, 2, 14, 31]) {
        const { calendar, finance, payments } = selectDemoDay(demo, base, date, ids)
        expect(payments).toHaveLength(date === 15 ? 2 : 0)
        expect(calendar.calendarCells.find((cell) => cell.isToday)).toMatchObject({
          isSelected: date === 15, total: 50 + added, hasUnread: added < 320,
        })
        expect(calendar.calendarCells.reduce((sum, cell) => sum + (cell.total ?? 0), 0)).toBe(535 + added)
        expect(finance.kpis).toEqual({ revenue: 535 + added, profit: 295 + added, cost: 240 })
        expect(finance.trend.at(-1)?.profit).toBe(295 + added)
        expect(finance.feed.length).toBe(base.feed.length + new Set(ids).size)
        for (const visit of demo.inbox) {
          const rows = finance.feed.filter((item) => item.dateLabel === visit.payment.dateLabel)
          expect(rows).toHaveLength(Number(ids.includes(visit.id)))
          if (rows.length) expect(rows[0]).toMatchObject({
            title: `${visit.clientName} · ${visit.serviceName}`, amount: visit.total - visit.prepayment, direction: "income",
          })
        }
      }
    }
  })
})

describe("Calendar demo day total follows the app's paid amount", () => {
  it("shows only paid visits in the selected day, and grows once the demo visit is paid", async () => {
    const { MockCalendarScreen } = await import("@/components/mock/MockCalendarScreen")
    const { formatDayTotal, UNPAID_DEMO_VISIT_INDEX } = await import("@/lib/app-screen-mock")
    const visits = dataset.base.visits
    const unpaid = visits[UNPAID_DEMO_VISIT_INDEX].amount
    const paidTotal = visits.reduce((sum, visit) => sum + visit.amount, 0) - unpaid
    const selected = dataset.calendarCells.find((cell) => cell.isSelected)
    expect(selected?.total).toBe(paidTotal)

    const render = (completed: boolean) =>
      renderToStaticMarkup(
        createElement(MockCalendarScreen, {
          dataset,
          paidLabel: uiStrings.locales.en["visit_detail.mark_as_paid"],
          pendingLabel: labels.pending,
          completionDemo: {
            completed,
            onToggle: () => {},
            buttonRef: { current: null },
            payLabel: "Paid",
            unpaidLabel: labels.calendarUnpaid,
            replayLabel: labels.inboxReplay,
          },
        }),
      )

    expect(render(false)).toContain(`>${formatDayTotal(paidTotal)}<`)
    expect(render(true)).toContain(`>${formatDayTotal(paidTotal + unpaid)}<`)
  })
})

describe("HeroShowcase manual navigation", () => {
  it("never replaces the selected screen on a timer", () => {
    const source = readFileSync(join(process.cwd(), "components/homepage/hero-showcase.tsx"), "utf8")
    expect(source).not.toMatch(/set(?:Timeout|Interval)\(/)
    expect(source).toContain("onClick={() => setIndex(screenIndex)}")
  })
})
