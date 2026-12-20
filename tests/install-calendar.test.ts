import { describe, expect, it } from "vitest"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { buildInboxDemoVisits } from "@/lib/inbox-demo-visits"
import { buildInstallMonth, selectInstallDay } from "@/lib/demo-calendar"
import { buildInstallClients, buildInstallDemoDataset } from "@/lib/install-demo"
import { EXAMPLE_MARKET } from "@/lib/market"

function phone(locale: PublishedLocale, date = "2026-12-15") {
  const initial = buildAppScreenDataset("independent_colorist", locale, EXAMPLE_MARKET, date)
  const [visit] = buildInboxDemoVisits(initial)
  const base = buildInstallDemoDataset(initial, visit)
  const clients = buildInstallClients(base, visit)
  const month = buildInstallMonth(base, visit)
  const select = (day: number, paid: number[] = []) => selectInstallDay(month, base, clients, day, paid)
  return { month, select }
}

describe("day selection in the install demo", () => {
  it.each(PUBLISHED_LOCALES)("matches every selectable date to its appointments (%s)", (locale) => {
    const { select, month } = phone(locale)
    expect(month.today).toBe(15)
    expect(month.inbox.map((visit) => visit.id)).toEqual([15, 14])
    expect(month.days[1].visits).toEqual([])
    expect(month.days[2].visits).toMatchObject([{ amount: 255 }])
    expect(month.days[6].visits).toMatchObject([{ amount: 165 }])
    expect(month.days[12].visits).toMatchObject([{ amount: 0 }])
    expect(month.days[15].visits).toHaveLength(3)
    const formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" })
    for (let day = 1; day <= 31; day++) {
      const { calendar, outstanding, scheduled } = select(day)
      const selected = calendar.calendarCells.filter((cell) => cell.isSelected)
      expect(selected).toMatchObject([{ day, inCurrentMonth: true, isToday: day === 15 }])
      expect(calendar.selectedDayLabel).toBe(formatter.format(Date.UTC(2026, 11, day)))
      expect(calendar.selectedDayCount).toBe(calendar.base.visits.length)
      expect(outstanding?.id).toBe([14, 15].includes(day) ? day : undefined)
      if (scheduled || !calendar.selectedDayCount) {
        expect(selected[0].total).toBeNull()
        expect(selected[0].attentionCount).toBe(calendar.selectedDayCount || null)
      }
    }
  })

  it.each([["2026-02-15", 28], ["2028-02-15", 29], ["2026-11-15", 30], ["2026-08-15", 31]] as const)(
    "excludes adjacent dates, including for short and six-row months (%s)", (date, length) => {
      const { month, select } = phone("en", date)
      expect(Object.keys(month.days)).toHaveLength(length)
      const cells = select(length).calendar.calendarCells
      expect(cells.filter((cell) => cell.isSelected)).toMatchObject([{ day: length, inCurrentMonth: true }])
      expect(cells.filter((cell) => !cell.inCurrentMonth).every((cell) => !cell.isSelected)).toBe(true)
    },
  )

  it("keeps each payment on its own date and client across selection, bulk pay and replay", () => {
    const { select } = phone("en")
    // $255 + $165 + $65 from the ledger, then $50 + $154 + $155 on the 15th.
    for (const [paid, revenue, previous, today, eva, ana] of [
      [[], 844, null, 359, 0, 115],
      [[14], 1104, 260, 359, 260, 115],
      [[15], 1044, null, 559, 0, 315],
      [[14, 15], 1304, 260, 559, 260, 315],
      [[15, 14, 15], 1304, 260, 559, 260, 315],
      [[], 844, null, 359, 0, 115],
    ] as [number[], number, number | null, number, number, number][]) {
      for (const day of [14, 15, 1, 31]) {
        const { calendar, clients, finance } = select(day, paid)
        const cells = calendar.calendarCells.filter((cell) => cell.inCurrentMonth)
        expect(cells[13]).toMatchObject({ total: previous, hasUnread: !paid.includes(14) })
        expect(cells[14]).toMatchObject({ total: today, hasUnread: !paid.includes(15) })
        expect(cells.reduce((sum, cell) => sum + (cell.total ?? 0), 0)).toBe(revenue)
        expect(clients.monthRevenue).toBe(revenue)
        expect(clients.rows.find((row) => row.name === "Eva")?.ltv).toBe(eva)
        expect(clients.rows.find((row) => row.name === "Ana")?.ltv).toBe(ana)
        expect(finance.kpis).toEqual({ revenue, cost: 240, profit: revenue - 240 })
        expect(finance.trend.at(-1)?.profit).toBe(revenue - 240)
        expect(finance.feed.filter((row) => row.dateLabel === "Dec 14 · 12:00")).toHaveLength(Number(paid.includes(14)))
        expect(finance.feed.filter((row) => row.dateLabel === "Dec 15 · 16:00")).toHaveLength(Number(paid.includes(15)))
      }
    }
  })
})
