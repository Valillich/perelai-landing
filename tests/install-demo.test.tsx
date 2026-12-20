import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { InstallClientsScreen } from "@/components/devices/install-clients-screen"
import { InstallSettingsScreen } from "@/components/devices/install-settings-screen"
import { railLabel } from "@/components/mock/MockDesktopRail"
import { MockCalendarScreen } from "@/components/mock/MockCalendarScreen"
import { MockFinanceScreen } from "@/components/mock/MockFinanceScreen"
import { MockInboxSettleDemo } from "@/components/mock/MockInboxSettleDemo"
import { FixedMarket } from "@/components/mock/region-currency"
import uiStrings from "@/data/app-ui-strings.generated.json"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import {
  buildAppScreenDataset,
  formatDayTotal,
  formatFeedDateLabel,
  withRecordedPayment,
} from "@/lib/app-screen-mock"
import { buildInboxDemoVisits } from "@/lib/inbox-demo-visits"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import {
  INSTALL_DEMO_VISIT_INDEX,
  INSTALL_PHONE_UI_KEYS,
  buildDemoPaymentFeedItem,
  buildInstallClients,
  buildInstallDemoDataset,
  buildInstallServices,
  installPhoneLabel,
  settleDemoVisit,
  withDemoClientPayment,
} from "@/lib/install-demo"
import { FINANCE_TREND_CHECKPOINT_DAYS } from "@/lib/finance-fixture"
import {
  VISIT_PREPAYMENT_DEMO,
  formatDemoVisitTime,
  formatVisitPrepaymentAmount,
} from "@/lib/launch-demo-fixture"
import { EXAMPLE_MARKET, SUPPORTED_MARKETS, formatCurrency } from "@/lib/market"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const REFERENCE = "2026-12-15T12:00:00.000Z"

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
const count = (html: string, needle: string) => html.split(needle).length - 1

function setup(locale: (typeof PUBLISHED_LOCALES)[number] = "en") {
  const dataset = buildAppScreenDataset("independent_colorist", locale, EXAMPLE_MARKET, REFERENCE)
  const [visit] = buildInboxDemoVisits(dataset)
  const day = buildInstallDemoDataset(dataset, visit)
  return { dataset, visit, day }
}

describe("/install demo money: $250 visit, $50 prepayment, $200 balance", () => {
  it("counts the prepayment before Paid, and the balance only when paid", () => {
    expect(settleDemoVisit(VISIT_PREPAYMENT_DEMO, false)).toEqual({ received: 50, balanceDue: 200, recordedNow: 0 })
    expect(settleDemoVisit(VISIT_PREPAYMENT_DEMO, true)).toEqual({ received: 250, balanceDue: 0, recordedNow: 200 })
  })

  it("grows the calendar day by $200, not $250, when the visit is paid", () => {
    const { visit, day } = setup()
    const selected = day.calendarCells.find((cell) => cell.isSelected)!
    const render = (completed: boolean) =>
      renderToStaticMarkup(
        createElement(MockCalendarScreen, {
          dataset: day,
          paidLabel: "Paid",
          pendingLabel: "Unpaid",
          completionDemo: {
            completed,
            onToggle: () => {},
            buttonRef: null,
            payLabel: "Paid",
            unpaidLabel: "Unpaid",
            replayLabel: "Show again",
            visitIndex: INSTALL_DEMO_VISIT_INDEX,
            paidAmount: settleDemoVisit(visit, true).recordedNow,
            deposit: {
              prepayment: visit.prepayment,
              balanceDue: settleDemoVisit(visit, completed).balanceDue,
              balanceLabel: "Balance due",
            },
          },
        }),
      )

    const before = render(false)
    const after = render(true)
    expect(count(before, "mock-unpaid-visit")).toBe(1)
    expect(count(before, "lucide-banknote")).toBe(1)
    expect(after).not.toContain("mock-unpaid-visit")
    expect(after).not.toContain("lucide-banknote")
    expect(before).toContain(`>${formatDayTotal(selected.total!)}</span>`)
    expect(after).toContain(`>${formatDayTotal(selected.total! + 200)}</span>`)
    expect(after).not.toContain(`>${formatDayTotal(selected.total! + 250)}</span>`)
    expect(before).toMatch(/Balance due <span[^>]*>\$200<\/span>/)
    expect(after).toMatch(/Balance due <span[^>]*>\$0<\/span>/)
  })

  it("makes the calendar's unpaid visit the Inbox's prepayment visit", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const { visit, day } = setup(locale)
      const demo = day.base.visits[INSTALL_DEMO_VISIT_INDEX]
      expect(demo).toEqual({
        serviceName: visit.serviceName,
        clientName: visit.clientName,
        timeLabel: formatDemoVisitTime(locale, VISIT_PREPAYMENT_DEMO.hourUtc),
        amount: VISIT_PREPAYMENT_DEMO.total,
      })
      // Nobody else on the day is the same client with the same service.
      expect(day.base.visits.slice(1).some((other) => other.clientName === visit.clientName)).toBe(false)
    }
  })

  it("records the balance in Finance once: one new top row, revenue and profit +$200", () => {
    const { visit, day } = setup()
    const payment = buildDemoPaymentFeedItem(day, visit)
    expect(payment).toEqual({
      day: 15,
      title: visit.serviceName,
      dateLabel: formatFeedDateLabel("en", 2026, 11, 15, "16:00"),
      amount: 200,
      direction: "income",
    })
    expect(payment.dateLabel).toBe("Dec 15 · 16:00")

    const recorded = withRecordedPayment(day, payment)
    expect(recorded.kpis).toEqual({
      revenue: day.kpis.revenue + 200,
      cost: day.kpis.cost,
      profit: day.kpis.profit + 200,
    })
    const { day: _day, ...row } = payment
    expect(_day).toBe(15)
    expect(recorded.feed).toEqual([row, ...day.feed])
    expect(withRecordedPayment(day, undefined)).toBe(day)

    const html = renderToStaticMarkup(
      createElement(FixedMarket, {
        market: EXAMPLE_MARKET,
        children: createElement(MockFinanceScreen, { dataset: day, recordedPayment: payment }),
      }),
    )
    expect(html).toContain(">$735</span>")
    expect(html).toContain(">$495</span>")
    expect(html.indexOf("Dec 15 · 16:00")).toBeLessThan(html.indexOf(day.feed[0].dateLabel))
  })

  it.each(PUBLISHED_LOCALES)("prints the demo amounts in one currency on the calendar, Inbox and hint (%s)", (locale) => {
    // `/install` pins every mock to EXAMPLE_MARKET; the Inbox card and the
    // hint use the fixed-USD demo formatter. They must print the same.
    expect(VISIT_PREPAYMENT_DEMO.currency).toBe(SUPPORTED_MARKETS[EXAMPLE_MARKET].currency)
    for (const amount of [50, 200, 250]) {
      expect(formatCurrency(amount, EXAMPLE_MARKET)).toBe(formatVisitPrepaymentAmount(amount, locale))
    }
  })
})

describe("the controllable Inbox demo", () => {
  const { visit } = setup()
  const render = (paidHours?: number[]) =>
    renderToStaticMarkup(
      createElement(MockInboxSettleDemo, { locale: "en", visits: [visit], labels: { replay: "Show again" }, paidHours }),
    )

  it("follows the caller's paid list when given one", () => {
    const pending = render([])
    expect(pending).toContain("<span>Paid</span>")
    expect(count(pending, "mock-unpaid-visit")).toBe(1)
    expect(count(pending, "lucide-banknote")).toBe(1)
    const settled = render([visit.hourUtc])
    expect(settled).not.toContain("mock-unpaid-visit")
    expect(settled).not.toContain("lucide-banknote")
    expect(settled).not.toContain("<span>Paid</span>")
    expect(settled).toContain(inboxSettleLabel("en", "inbox.empty_caught_up"))
  })

  it("keeps its own state without one", () => {
    expect(render()).toContain("<span>Paid</span>")
  })
})

describe("the /install Clients tab", () => {
  const renderClients = (locale: (typeof PUBLISHED_LOCALES)[number], amount: number) => {
    const { visit, day } = setup(locale)
    return renderToStaticMarkup(
      createElement(FixedMarket, {
        market: EXAMPLE_MARKET,
        children: createElement(InstallClientsScreen, {
          locale,
          view: withDemoClientPayment(buildInstallClients(day, visit), amount),
        }),
      }),
    )
  }

  it("takes its money from the Finance ledger, so month revenue equals Finance revenue", () => {
    const { visit, day } = setup()
    const view = buildInstallClients(day, visit)
    expect(view).toMatchObject({ total: 5, active: 5, atRisk: 0, monthRevenue: day.kpis.revenue })
    const paid = withDemoClientPayment(view, settleDemoVisit(visit, true).recordedNow)
    expect(paid.monthRevenue).toBe(withRecordedPayment(day, buildDemoPaymentFeedItem(day, visit)).kpis.revenue)
    const ltv = (v: typeof view) => v.rows.find((row) => row.name === visit.clientName)!.ltv
    expect(ltv(paid) - ltv(view)).toBe(200)
    expect(withDemoClientPayment(view, 0)).toBe(view)
  })

  it.each(PUBLISHED_LOCALES)("lists every client, most recent visit first, with app-style initials (%s)", (locale) => {
    const { visit, day } = setup(locale)
    const { rows } = buildInstallClients(day, visit)
    expect(rows.map((row) => row.name).sort()).toEqual([...day.base.clients].sort())
    // On the calendar today: hours ago, the latest visit first; short and relative.
    const recency = new Intl.RelativeTimeFormat(locale, { style: "short" })
    expect(rows.slice(0, 3).map((row) => row.lastVisitLabel)).toEqual([2, 3, 4].map((n) => recency.format(-n, "hour")))
    for (const row of rows.slice(3)) expect(row.lastVisitLabel).toMatch(/\d/)
    expect(rows[2].name).toBe(visit.clientName)
    for (const row of rows) expect(row.initials).toBe(Array.from(row.name)[0].toLocaleUpperCase(locale))
  })

  it.each(PUBLISHED_LOCALES)("shows the app's KPI titles, status pill and LTV caption (%s)", (locale) => {
    const html = renderClients(locale, 0)
    for (const key of INSTALL_PHONE_UI_KEYS.filter((k) => k.startsWith("clients_page."))) {
      expect(html, key).toContain(`${escapeHtml(installPhoneLabel(locale, key))}<`)
    }
    expect(html.match(/data-client-kpi=/g)).toHaveLength(4)
    expect(html.match(/data-client-row=/g)).toHaveLength(5)
    expect(count(html, `>${escapeHtml(installPhoneLabel(locale, "clients_page.status_active"))}</span>`)).toBe(5)
    // Readable: nothing around the KPIs or rows is hidden; avatars and arrows are.
    expect(html).not.toMatch(/<ul[^>]*aria-hidden/)
    expect(html).toContain('<div class="relative shrink-0" aria-hidden="true">')
  })

  it.each(PUBLISHED_LOCALES)("shows the whole time since the last visit, on its own line (%s)", (locale) => {
    const { visit, day } = setup(locale)
    const html = renderClients(locale, 0)
    for (const row of buildInstallClients(day, visit).rows) {
      expect(html).toContain(`<p data-client-recency="" class="mt-1 text-[12px] font-medium leading-4 text-muted-foreground">${escapeHtml(row.lastVisitLabel)}</p>`)
    }
    const recencyTags = html.match(/<p data-client-recency=""[^>]*>/g) ?? []
    expect(recencyTags).toHaveLength(5)
    for (const tag of recencyTags) expect(tag).not.toMatch(/truncate|line-clamp|nowrap|overflow/)
    const lib = readFileSync(join(process.cwd(), "lib/install-demo.ts"), "utf8")
    expect(lib).toContain('new Intl.RelativeTimeFormat(locale, { style: "short" })')
  })

  it("moves month revenue and the client's LTV by $200 when paid", () => {
    const before = renderClients("en", 0)
    const after = renderClients("en", 200)
    expect(before).toContain(">$535</span>")
    expect(after).toContain(">$735</span>")
    expect(before).toContain(">$115</span>")
    expect(after).toContain(">$315</span>")
  })
})

describe("the /install Settings tab and its services path", () => {
  const renderSettings = (locale: (typeof PUBLISHED_LOCALES)[number], view: "root" | "services") => {
    const { visit, day } = setup(locale)
    return renderToStaticMarkup(
      createElement(FixedMarket, {
        market: EXAMPLE_MARKET,
        children: createElement(InstallSettingsScreen, {
          locale,
          view,
          services: buildInstallServices(day, visit),
          onOpenServices: () => {},
          onBack: () => {},
        }),
      }),
    )
  }

  it.each(PUBLISHED_LOCALES)("root: one control, Services & Expenses, under the app's labels (%s)", (locale) => {
    const html = renderSettings(locale, "root")
    const label = (key: Parameters<typeof installPhoneLabel>[1]) => escapeHtml(installPhoneLabel(locale, key))
    expect(html).toContain(`>${escapeHtml(railLabel(locale, "settings"))}</span></h3>`)
    expect(html).toContain(`>${label("settings_sections.work_organization")}</h4>`)
    expect(count(html, "<button")).toBe(1)
    const button = html.slice(html.indexOf("<button"), html.indexOf("</button>"))
    expect(button).toContain(`>${label("settings_page.services_expenses")}</span>`)
    expect(button).toContain(`>${label("settings_page.services_expenses_hint")}</span>`)
    expect(button).toContain("lucide-chevron-right")
    // Team is drawn, but static: not a control, not focusable, no chevron or hover.
    const team = html.slice(html.indexOf('data-settings-tile="static"'), html.indexOf("<button"))
    expect(team).toContain(`>${label("settings_page.team")}</span>`)
    expect(team).not.toMatch(/tabindex|role=|hover:|lucide-chevron/)
    expect(count(html, "lucide-chevron-right")).toBe(1)
    expect(html).not.toMatch(/tabindex/)
  })

  it.each(PUBLISHED_LOCALES)("services: Back with the app's label, at least three services, the demo one at $250 (%s)", (locale) => {
    const { visit, day } = setup(locale)
    const services = buildInstallServices(day, visit)
    expect(services.length).toBeGreaterThanOrEqual(3)
    const demo = services.find((service) => service.demo)!
    expect(demo).toMatchObject({ name: visit.serviceName, price: 250 })
    // Every price is what that service's visit costs on the calendar.
    for (const service of services) {
      const onCalendar = day.base.visits.find((calendarVisit) => calendarVisit.serviceName === service.name)
      expect(service.price).toBe(onCalendar!.amount)
    }
    expect(day.base.visits[INSTALL_DEMO_VISIT_INDEX]).toMatchObject({ serviceName: visit.serviceName, amount: 250 })

    const html = renderSettings(locale, "services")
    expect(count(html, "<button")).toBe(1)
    expect(html).toMatch(new RegExp(`<button type="button" aria-label="${escapeHtml(installPhoneLabel(locale, "back"))}"`))
    expect(html).toContain(`>${escapeHtml(installPhoneLabel(locale, "services_editor.header_title"))}</h3>`)
    expect(html.match(/data-service-row=""/g)).toHaveLength(services.length)
    expect(count(html, `>${escapeHtml(installPhoneLabel(locale, "services_editor.price"))}</span>`)).toBe(services.length)
    const demoRow = html.slice(html.indexOf(`>${escapeHtml(demo.name)}</p>`))
    expect(demoRow.slice(0, demoRow.indexOf("</li>"))).toContain(`>${formatVisitPrepaymentAmount(250)}</span>`)
    // Readable: nothing but icons is hidden.
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(1)
  })

  it("opens the services list from the Services row, Back focuses that row again, leaving the tab resets", () => {
    const phone = readFileSync(join(process.cwd(), "components/devices/install-phone-demo.tsx"), "utf8")
    expect(phone).toContain('onOpenServices={() => showSettings("services")}')
    expect(phone).toContain('onBack={() => showSettings("root")}')
    expect(phone).toContain('const target = settingsView === "services" ? servicesBack.current : servicesRow.current')
    expect(phone).toContain('if (next !== "settings") setSettingsView("root")')
  })
})

describe("the Finance chart follows the payment", () => {
  it("adds $200 to cumulative profit from Dec 15 on, and only there", () => {
    const { visit, day } = setup()
    const recorded = withRecordedPayment(day, buildDemoPaymentFeedItem(day, visit))
    expect(recorded.trend.map((point) => point.label)).toEqual(day.trend.map((point) => point.label))
    recorded.trend.forEach((point, index) => {
      const checkpoint = FINANCE_TREND_CHECKPOINT_DAYS[index]
      expect(point.profit - day.trend[index].profit, `day ${checkpoint}`).toBe(checkpoint >= 15 ? 200 : 0)
    })
    // The last point is the profit tile.
    expect(recorded.trend.at(-1)!.profit).toBe(recorded.kpis.profit)
    // Reset is the original dataset, untouched.
    expect(withRecordedPayment(day, undefined).trend).toBe(day.trend)
  })
})

describe("Finance on /install is readable; elsewhere it stays a picture", () => {
  const { visit, day } = setup()
  const render = (readable?: boolean) =>
    renderToStaticMarkup(
      createElement(FixedMarket, {
        market: EXAMPLE_MARKET,
        children: createElement(MockFinanceScreen, {
          dataset: day,
          recordedPayment: buildDemoPaymentFeedItem(day, visit),
          readable,
        }),
      }),
    )

  it("hides the whole screen by default", () => {
    const html = render()
    expect(html.match(/<div class="flex flex-col" aria-hidden="true">/g)).toHaveLength(1)
    expect(html).toContain('<div class="mt-4" aria-hidden="true">')
  })

  it("exposes the KPI tiles and feed rows, and hides chart, tabs and icons, when readable", () => {
    const html = render(true)
    const before = (needle: string) => html.slice(0, html.indexOf(needle))
    // No hidden ancestor above the KPI tiles or the feed.
    const kpi = ">Revenue</p>"
    const row = ">Dec 15 · 16:00</p>"
    expect(html).toContain(kpi)
    expect(html).toContain(row)
    for (const needle of [kpi, row]) {
      const open = before(needle).match(/<div[^>]*aria-hidden="true"[^>]*>/g) ?? []
      const closedOrSelf = open.every((tag) => !/class="(flex flex-col|mt-4)"/.test(tag))
      expect(closedOrSelf, needle).toBe(true)
    }
    // Period tabs and chart each sit in their own hidden wrapper.
    expect(html.match(/<div aria-hidden="true"><div class="(flex w-full items-center justify-center rounded-lg bg-secondary|mock-glass-frame)/g)).toHaveLength(2)
    expect(html.match(/aria-hidden="true" class="flex h-9 w-9 shrink-0/g)?.length).toBe(day.feed.length + 1)
  })
})

describe("app strings the /install phone adds", () => {
  it.each(PUBLISHED_LOCALES)("are generated for %s", (locale) => {
    const bag = uiStrings.locales[locale] as Record<string, string>
    for (const key of INSTALL_PHONE_UI_KEYS) {
      expect(uiStrings.allowlist).toContain(key)
      expect(bag[key]?.trim().length, `${locale} ${key}`).toBeGreaterThan(0)
    }
  })
})
