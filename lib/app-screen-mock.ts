import uiStrings from "@/data/app-ui-strings.generated.json"
import type { AppLocale } from "@/i18n/locales"
import { buildMockDataset, type MockDataset } from "@/lib/mock-data"
import {
  FINANCE_OVERVIEW_FEED,
  FINANCE_TREND_CHECKPOINT_DAYS,
  getFinanceKpis,
  getFinanceTotals,
  getFinanceTrendProfit,
} from "@/lib/finance-fixture"
import { localePrimaryMarket, type SupportedMarket } from "@/lib/market"
import { MOCK_REFERENCE } from "@/lib/mock-reference"

/**
 * Mock data for the app-screen replicas (hero showcase, niche calendar).
 * Kept out of lib/mock-data.ts because verify-niches scans that file for
 * MOCK_UI_KEYS — nothing here needs generated app strings.
 *
 * KPI / trend / feed figures come from lib/finance-fixture.ts (FM3 §6 / FM4B).
 * Everything is derived from one reference instant fixed per build (the 15th of
 * the build month, `lib/mock-reference.ts`), never the visitor's clock, so the
 * statically generated HTML stays byte-identical between builds in a month.
 */

/** Same instant the niche mocks pin to. */
export const APP_SCREEN_REFERENCE = MOCK_REFERENCE

export interface AppScreenCalendarCell {
  /** ISO date key — also the React key. */
  key: string
  day: number
  inCurrentMonth: boolean
  isToday: boolean
  isSelected: boolean
  /** Day total in minor-unit-free major units, or null when the day is empty. */
  total: number | null
  /** Unconfirmed records awaiting a decision — renders as the primary count pill. */
  attentionCount: number | null
  /** Amber dot on the count pill. */
  hasUnread: boolean
}

export interface AppScreenTrendPoint {
  label: string
  profit: number
}

export interface AppScreenFeedItem {
  title: string
  dateLabel: string
  amount: number
  direction: "income" | "expense"
}

/** A payment recorded on the page (the `/install` demo): a feed row plus its day of the month. */
export interface RecordedPayment extends AppScreenFeedItem {
  day: number
}

export interface AppScreenCategoryLine {
  categoryId: "color" | "styling"
  settledRevenue: number
}

export interface AppScreenDataset {
  locale: AppLocale
  market: SupportedMarket
  base: MockDataset
  /** Mon-first grid covering the visible month, 7 columns. */
  calendarCells: AppScreenCalendarCell[]
  monthLabel: string
  yearLabel: string
  weekdayLabels: string[]
  selectedDayLabel: string
  selectedDayCount: number
  trend: AppScreenTrendPoint[]
  kpis: { revenue: number; cost: number; profit: number }
  /** Finance feed rows shown under the dashboard. */
  feed: AppScreenFeedItem[]
  /** Compact category breakdown for Finance overview / Hero (FM3 §6.7). */
  categoryBreakdown: AppScreenCategoryLine[]
  openOrderBalance: number
}

function hashSeed(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seeded(salt: string, base: number, spread: number): number {
  return base + (hashSeed(salt) % (spread + 1))
}

/** Monday-first weekday index, matching the app's `startOfWeek({weekStartsOn: 1})`. */
function mondayFirstIndex(date: Date): number {
  return (date.getUTCDay() + 6) % 7
}

function resolveFixtureName(locale: AppLocale, nameKey: string, base: MockDataset): string {
  const fromServices = [...base.services, ...base.addons, ...base.expenses].find(
    (item) => item.nameKey === nameKey,
  )
  if (fromServices) return fromServices.name

  const localeTable = uiStrings.locales[locale] as Record<string, string> | undefined
  const value = localeTable?.[nameKey]
  if (!value) {
    throw new Error(`Missing fixture UI string for locale=${locale} key=${nameKey}`)
  }
  return value
}

/**
 * The selected day's visit shown as unpaid in the Calendar mock (and settled by
 * the Hero demo's "Paid" action). Kept out of the day's paid total until paid.
 */
export const UNPAID_DEMO_VISIT_INDEX = 1

export function buildAppScreenDataset(
  templateId: string,
  locale: AppLocale,
  market: SupportedMarket = localePrimaryMarket(locale),
  referenceInstant: string | Date = APP_SCREEN_REFERENCE,
): AppScreenDataset {
  const instant = new Date(referenceInstant)
  if (Number.isNaN(instant.getTime())) {
    throw new Error(`Invalid referenceInstant: ${String(referenceInstant)}`)
  }

  const base = buildMockDataset(templateId, locale, market, instant)

  const year = instant.getUTCFullYear()
  const month = instant.getUTCMonth()
  const todayDay = instant.getUTCDate()
  const firstOfMonth = new Date(Date.UTC(year, month, 1))
  const leading = mondayFirstIndex(firstOfMonth)
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const rows = Math.ceil((leading + daysInMonth) / 7)

  // The selected day's cell shows what the app's cell shows: the day's paid
  // amount (`paidAmount`), so it adds up to the paid visits rendered beneath it.
  // The demo's unpaid visit joins the total only once it is marked paid.
  const selectedDayTotal = base.visits.reduce(
    (sum, visit, index) => (index === UNPAID_DEMO_VISIT_INDEX ? sum : sum + visit.amount),
    0,
  )

  const calendarCells: AppScreenCalendarCell[] = []
  for (let index = 0; index < rows * 7; index++) {
    const cellDate = new Date(Date.UTC(year, month, index - leading + 1))
    const day = cellDate.getUTCDate()
    const inCurrentMonth = cellDate.getUTCMonth() === month
    const key = cellDate.toISOString().slice(0, 10)

    if (!inCurrentMonth) {
      calendarCells.push({
        key,
        day,
        inCurrentMonth: false,
        isToday: false,
        isSelected: false,
        total: null,
        attentionCount: null,
        hasUnread: false,
      })
      continue
    }

    // Cosmetic density only — these totals never feed KPIs (FM3 §7 ban 2).
    const roll = hashSeed(`${templateId}:day:${key}`) % 10
    const isWeekend = mondayFirstIndex(cellDate) >= 5
    const isFuture = day > todayDay
    const isToday = day === todayDay
    const isBusy = isWeekend ? roll > 6 : roll > 2

    calendarCells.push({
      key,
      day,
      inCurrentMonth: true,
      isToday,
      isSelected: isToday,
      total: isToday
        ? selectedDayTotal
        : isBusy && !isFuture
          ? seeded(`${templateId}:total:${key}`, 60, 340)
          : null,
      attentionCount: isBusy && isFuture ? 1 + (roll % 3) : null,
      hasUnread: isFuture && roll === 9,
    })
  }

  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone: "UTC",
  }).format(instant)

  const weekdayFormatter = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  })
  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    weekdayFormatter
      .format(new Date(Date.UTC(2026, 5, 29 + index)))
      .replace(/\.$/, "")
      .slice(0, 2),
  )

  const selectedDayLabel = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(instant)

  const trendFormatter = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    timeZone: "UTC",
  })
  const trend: AppScreenTrendPoint[] = FINANCE_TREND_CHECKPOINT_DAYS.filter(
    (day) => day <= daysInMonth,
  ).map((day) => ({
    label: trendFormatter.format(new Date(Date.UTC(year, month, day))),
    profit: getFinanceTrendProfit(day),
  }))

  const kpis = getFinanceKpis()
  const totals = getFinanceTotals()

  const feedDateLabel = (day: number, time: string) =>
    formatFeedDateLabel(locale, year, month, day, time)

  const feed: AppScreenFeedItem[] = FINANCE_OVERVIEW_FEED.map((item) => ({
    title: resolveFixtureName(locale, item.nameKey, base),
    dateLabel: feedDateLabel(item.day, item.time),
    amount: item.amount,
    direction: item.direction,
  }))

  return {
    locale,
    market,
    base,
    calendarCells,
    monthLabel,
    yearLabel: String(year),
    weekdayLabels,
    selectedDayLabel,
    selectedDayCount: base.visits.length,
    trend,
    kpis,
    feed,
    categoryBreakdown: totals.byCategory.map((category) => ({
      categoryId: category.categoryId,
      settledRevenue: category.settledRevenue,
    })),
    openOrderBalance: totals.openOrderBalance,
  }
}

/**
 * Finance after a recorded payment: one new income row on top, revenue
 * plus profit (settled revenue − expenses) up by its amount, and the profit
 * trend up by it from the payment's day on.
 */
export function withRecordedPayment(
  dataset: AppScreenDataset,
  payment: RecordedPayment | undefined,
): AppScreenDataset {
  if (!payment) return dataset
  const { day, ...feedItem } = payment
  return {
    ...dataset,
    kpis: {
      ...dataset.kpis,
      revenue: dataset.kpis.revenue + payment.amount,
      profit: dataset.kpis.profit + payment.amount,
    },
    // The trend is cumulative profit at FINANCE_TREND_CHECKPOINT_DAYS (one
    // point per checkpoint, in order), so every point from the payment's
    // day on carries it.
    trend: dataset.trend.map((point, index) =>
      FINANCE_TREND_CHECKPOINT_DAYS[index] >= day
        ? { ...point, profit: point.profit + payment.amount }
        : point,
    ),
    feed: [feedItem, ...dataset.feed],
  }
}

/** A Finance feed row's date label: "Jul 15 · 16:00". `month` is 0-based. */
export function formatFeedDateLabel(
  locale: AppLocale,
  year: number,
  month: number,
  day: number,
  time: string,
): string {
  const date = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, day)))
  return `${date} · ${time}`
}

/**
 * Mirrors the app's `formatCalendarDayTotal` — day cells are ~44px wide, so
 * anything over 1000 collapses to a compact suffix rather than wrapping.
 */
export function formatDayTotal(value: number): string {
  const abs = Math.abs(value)
  const prefix = value < 0 ? "−" : ""

  if (abs < 1000) {
    return Number.isInteger(value) ? `${prefix}${abs}` : `${prefix}${abs.toFixed(2)}`
  }

  const compact = (scaled: number, suffix: string) =>
    `${prefix}${scaled.toFixed(2).replace(/\.?0+$/, "")}${suffix}`

  if (abs < 1_000_000) return compact(abs / 1_000, "k")
  if (abs < 1_000_000_000) return compact(abs / 1_000_000, "m")
  return compact(abs / 1_000_000_000, "b")
}
