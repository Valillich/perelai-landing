import uiStrings from "@/data/app-ui-strings.generated.json"
import type { InboxDemoVisit } from "@/components/mock/MockInboxSettleDemo"
import type { AppLocale } from "@/i18n/locales"
import type { AppScreenDataset, RecordedPayment } from "@/lib/app-screen-mock"
import { formatFeedDateLabel } from "@/lib/app-screen-mock"
import { FINANCE_VISIT_ROWS } from "@/lib/finance-fixture"
import { formatDemoVisitTime } from "@/lib/launch-demo-fixture"
import { CLIENT_NAME_KEYS } from "@/lib/mock-data"

/**
 * The `/install` phone demo: one visit, shared by the Calendar, the Inbox
 * sheet and Finance. Everything here is pure, so the money arithmetic is
 * tested once instead of being re-derived in three components.
 */

/**
 * Product strings the `/install` phone renders beyond the rail, Inbox and
 * calendar allowlists: the calendar header's Inbox button label
 * (`CalendarPage`), the Inbox sheet's close control (`InboxSheet`), and the
 * Clients tab's KPI titles, status pill and LTV caption (`ClientsPage`), and
 * the Settings tab's section, tiles and services list (`SettingsPage`,
 * `ServicesEditorPage`). Checked by `pnpm verify:niches` against
 * `app-ui-strings.generated.json`.
 */
export const INSTALL_PHONE_UI_KEYS = [
  "calendar.open_inbox",
  "actions.close",
  "clients_page.kpi_total",
  "clients_page.kpi_active",
  "clients_page.kpi_of_total",
  "clients_page.kpi_at_risk",
  "clients_page.kpi_month_rev",
  "clients_page.status_active",
  "clients_page.ltv",
  "settings_sections.work_organization",
  "settings_page.team",
  "settings_page.team_hint",
  "settings_page.services_expenses",
  "settings_page.services_expenses_hint",
  "services_editor.header_title",
  "services_editor.price",
  "back",
] as const

export type InstallPhoneUiKey = (typeof INSTALL_PHONE_UI_KEYS)[number]

export function installPhoneLabel(locale: AppLocale, key: InstallPhoneUiKey): string {
  const bag = uiStrings.locales[locale] as Record<string, string> | undefined
  const value = bag?.[key]
  if (!value) {
    throw new Error(`Missing install phone UI string for locale=${locale} key=${key}`)
  }
  return value
}

/**
 * Where the demo visit sits in the selected day's list. It comes first so its
 * Paid button stays on a 375×812 first screen; the day's two paid visits
 * follow it, later in the afternoon.
 */
export const INSTALL_DEMO_VISIT_INDEX = 0
const LATER_VISIT_HOURS = [17, 18] as const

/**
 * What the demo visit contributes before and after "Paid". The day cell shows
 * money received, so the prepayment counts from the start and paying adds the
 * balance only; Finance records the same balance once.
 */
export function settleDemoVisit(visit: Pick<InboxDemoVisit, "total" | "prepayment">, paid: boolean) {
  const balance = visit.total - visit.prepayment
  return {
    /** Received so far: counted in the day's total. */
    received: paid ? visit.total : visit.prepayment,
    /** Still owed on the visit. */
    balanceDue: paid ? 0 : balance,
    /** Recorded by the press itself: the day total and revenue grow by this. */
    recordedNow: paid ? balance : 0,
  }
}

/**
 * The line under the phone. Before the press the task names a Paid button,
 * so it shows only where one is (the Calendar tab or the open Inbox sheet);
 * elsewhere the line stays empty, its space reserved. The result shows on
 * every tab.
 */
export function demoHint(
  state: { paid: boolean; tab: string; inboxOpen: boolean },
  labels: { task: string; done: string },
): string {
  if (state.paid) return labels.done
  return state.tab === "calendar" || state.inboxOpen ? labels.task : ""
}

/**
 * The `/install` calendar day: the Inbox demo visit (same service, client,
 * time and total as `buildInboxDemoVisits(dataset)[0]`) first, unpaid, then
 * two paid visits. The day cell starts at the paid visits plus the
 * prepayment.
 */
export function buildInstallDemoDataset(
  dataset: AppScreenDataset,
  visit: InboxDemoVisit,
): AppScreenDataset {
  const locale = dataset.locale
  const later = dataset.base.visits.slice(0, LATER_VISIT_HOURS.length).map((paidVisit, index) => ({
    ...paidVisit,
    timeLabel: formatDemoVisitTime(locale, LATER_VISIT_HOURS[index]),
  }))
  const visits = [
    {
      serviceName: visit.serviceName,
      clientName: visit.clientName,
      timeLabel: formatDemoVisitTime(locale, visit.hourUtc),
      amount: visit.total,
    },
    ...later,
  ]
  const dayTotal =
    later.reduce((sum, paidVisit) => sum + paidVisit.amount, 0) + settleDemoVisit(visit, false).received

  return {
    ...dataset,
    base: { ...dataset.base, visits },
    calendarCells: dataset.calendarCells.map((cell) =>
      cell.isSelected ? { ...cell, total: dayTotal } : cell,
    ),
    selectedDayCount: visits.length,
  }
}

/** The Finance feed row the demo payment adds: the visit's service, on the selected day. */
export function buildDemoPaymentFeedItem(
  dataset: AppScreenDataset,
  visit: InboxDemoVisit,
): RecordedPayment {
  const day = Number(dataset.calendarCells.find((cell) => cell.isSelected)?.key.slice(8, 10))
  return {
    day,
    title: visit.serviceName,
    dateLabel: formatFeedDateLabel(
      dataset.locale,
      Number(dataset.yearLabel),
      monthIndexOf(dataset),
      day,
      `${String(visit.hourUtc).padStart(2, "0")}:00`,
    ),
    amount: visit.total - visit.prepayment,
    direction: "income",
  }
}

function monthIndexOf(dataset: AppScreenDataset): number {
  const selected = dataset.calendarCells.find((cell) => cell.isSelected)
  return selected ? Number(selected.key.slice(5, 7)) - 1 : 0
}

/** Initials as the app's Clients list draws them (`getInitials`). */
function initialsOf(name: string, locale: AppLocale): string {
  return name
    .split(" ")
    .map((part) => Array.from(part)[0] ?? "")
    .join("")
    .toLocaleUpperCase(locale)
    .slice(0, 2)
}

/**
 * The mock's "now" for the Clients list: the evening of the selected day,
 * after its last visit (18:00), so every visit on the calendar is in the past
 * — as the Inbox already treats the 16:00 visit.
 */
const CLIENTS_NOW_HOUR_UTC = 20
/** `CLIENT_ENGAGEMENT_AT_RISK_AFTER_DAYS` in the app's core library. */
const AT_RISK_AFTER_DAYS = 30

export interface InstallClientRow {
  name: string
  initials: string
  /** Time since the last visit, short and relative ("2 hr. ago", "3 days ago"). */
  lastVisitLabel: string
  /** Settled revenue from this client (the app's LTV), before the demo payment. */
  ltv: number
  /** Revenue inside the last month: the app's up arrow beside LTV. */
  growing: boolean
  /** The demo visit's client: their LTV grows when the visit is paid. */
  demo: boolean
}

export interface InstallClientsView {
  total: number
  active: number
  atRisk: number
  /** The app's "Month Rev.": every client's settled revenue this month. */
  monthRevenue: number
  rows: InstallClientRow[]
}

/**
 * The Clients tab, built the way `ClientsPage` is: KPI row (total, active,
 * at risk, month revenue) and one card per client with the engagement status,
 * time since the last visit, and LTV.
 *
 * Money comes from the Finance ledger (settled visits only), so the month
 * revenue equals Finance's revenue tile, and both grow by the same $200 when
 * the demo visit is paid (`withDemoClientPayment`). The last visit is the
 * selected day for anyone on the calendar that day, otherwise the ledger's.
 * Every client has a completed visit this month, so all are active and none
 * is at risk — the fixture has nobody else to show.
 */
export function buildInstallClients(dataset: AppScreenDataset, visit: InboxDemoVisit): InstallClientsView {
  const locale = dataset.locale
  const selected = dataset.calendarCells.find((cell) => cell.isSelected)
  const today = selected?.day ?? 1
  const todayHours = new Map<string, number>([[visit.clientName, visit.hourUtc]])
  dataset.base.visits.forEach((calendarVisit, index) => {
    if (index === INSTALL_DEMO_VISIT_INDEX) return
    todayHours.set(calendarVisit.clientName, LATER_VISIT_HOURS[index - 1] ?? 12)
  })
  const recency = new Intl.RelativeTimeFormat(locale, { style: "short" })

  const rows = dataset.base.clients
    .map((name, index) => {
      const key = CLIENT_NAME_KEYS[index]
      const ledger = FINANCE_VISIT_ROWS.filter((row) => row.clientKey === key)
      const settled = ledger.filter((row) => row.paymentStatus === "paid")
      const ltv = settled.reduce((sum, row) => sum + row.amount, 0)
      const hourToday = todayHours.get(name)
      // Ledger visits carry a day only; count them at noon.
      const hoursAgo = hourToday !== undefined
        ? CLIENTS_NOW_HOUR_UTC - hourToday
        : (today - Math.max(...ledger.map((row) => row.day))) * 24 + (CLIENTS_NOW_HOUR_UTC - 12)
      return { name, index, ltv, hoursAgo, growing: ltv > 0, demo: name === visit.clientName }
    })
    .sort((a, b) => a.hoursAgo - b.hoursAgo || a.index - b.index)

  const atRisk = rows.filter((row) => row.hoursAgo / 24 > AT_RISK_AFTER_DAYS).length
  return {
    total: rows.length,
    active: rows.length - atRisk,
    atRisk,
    monthRevenue: rows.reduce((sum, row) => sum + row.ltv, 0),
    rows: rows.map(({ name, ltv, hoursAgo, growing, demo }) => ({
      name,
      initials: initialsOf(name, locale),
      lastVisitLabel: hoursAgo < 24
        ? recency.format(-hoursAgo, "hour")
        : recency.format(-Math.floor(hoursAgo / 24), "day"),
      ltv,
      growing,
      demo,
    })),
  }
}

/** The Clients tab after the demo payment: the client's LTV and month revenue up by it. */
export function withDemoClientPayment(view: InstallClientsView, amount: number): InstallClientsView {
  if (!amount) return view
  return {
    ...view,
    monthRevenue: view.monthRevenue + amount,
    rows: view.rows.map((row) => (row.demo ? { ...row, ltv: row.ltv + amount, growing: true } : row)),
  }
}

export interface InstallServiceRow {
  name: string
  /** The price the calendar charges for it: a visit's amount on the selected day. */
  price: number
  /** The demo visit's service. */
  demo: boolean
}

/**
 * The Settings → Services & Expenses list: the template's services that the
 * selected day's visits use, in catalogue order, each priced at what its
 * visit costs on the calendar. The catalogue itself carries no prices or
 * durations, so a service the calendar doesn't show has no honest price and
 * stays out. The demo visit's service costs the visit's total.
 */
export function buildInstallServices(dataset: AppScreenDataset, visit: InboxDemoVisit): InstallServiceRow[] {
  const prices = new Map<string, number>()
  for (const calendarVisit of dataset.base.visits) {
    if (!prices.has(calendarVisit.serviceName)) prices.set(calendarVisit.serviceName, calendarVisit.amount)
  }
  prices.set(visit.serviceName, visit.total)
  return dataset.base.services.flatMap((service) => {
    const price = prices.get(service.name)
    return price === undefined ? [] : [{ name: service.name, price, demo: service.name === visit.serviceName }]
  })
}
