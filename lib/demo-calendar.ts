import type { InboxDemoVisit } from "@/components/mock/MockInboxSettleDemo"
import { withRecordedPayment, type AppScreenDataset, type RecordedPayment } from "@/lib/app-screen-mock"
import { FINANCE_OVERVIEW_FEED, FINANCE_VISIT_ROWS } from "@/lib/finance-fixture"
import { buildDemoPaymentFeedItem, withDemoClientPayment, type InstallClientsView } from "@/lib/install-demo"
import { formatDemoVisitTime } from "@/lib/launch-demo-fixture"
import { clientDisplayName, type MockVisit } from "@/lib/mock-data"

interface DemoDay {
  label: string
  visits: MockVisit[]
  scheduled: boolean
}

interface DemoPayment extends InboxDemoVisit {
  id: number
  visitIndex: number
  dateLabel: string
  payment: RecordedPayment
}

export interface DemoMonth {
  today: number
  days: Record<number, DemoDay>
  inbox: DemoPayment[]
}

/** Hero has two outstanding visits today. The install phone also has a prior-day payment. */
export function buildHeroMonth(dataset: AppScreenDataset, visits: readonly InboxDemoVisit[]) {
  return buildDemoMonth(dataset, visits, "hero")
}

export function buildInstallMonth(dataset: AppScreenDataset, visit: InboxDemoVisit) {
  return buildDemoMonth(dataset, [visit], "install")
}

function buildDemoMonth(dataset: AppScreenDataset, appointments: readonly InboxDemoVisit[], variant: "hero" | "install"): DemoMonth {
  const { base, locale, calendarCells } = dataset
  const today = calendarCells.find((cell) => cell.isToday)!.day
  const dates = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" })
  // Keep only the guided appointments on the Hero's opening day. The phone
  // also has two already-paid visits included in its starting Finance totals.
  const openingVisits = variant === "install" ? base.visits : appointments.map((visit) => ({
    serviceName: visit.serviceName,
    clientName: visit.clientName,
    timeLabel: formatDemoVisitTime(locale, visit.hourUtc),
    amount: visit.total,
  }))
  const templates = variant === "install" ? openingVisits : [...openingVisits, base.visits[1]]
  const days: DemoMonth["days"] = {}
  for (const cell of calendarCells) {
    if (!cell.inCurrentMonth) continue
    const scheduled = cell.day > today
    const visits = scheduled
      ? Array.from({ length: cell.attentionCount ?? 0 }, (_, index) => {
          const template = templates[(cell.day + index) % templates.length]
          return {
            ...template,
            clientName: base.clients[(cell.day + index) % base.clients.length],
            timeLabel: formatDemoVisitTime(locale, 10 + index * 3),
          }
        })
      : []
    days[cell.day] = { label: dates.format(new Date(cell.key)), visits, scheduled }
  }

  days[today].visits = openingVisits
  const inbox = appointments.map((visit, visitIndex) => ({
    ...visit,
    id: variant === "install" ? today : visit.hourUtc,
    visitIndex,
    dateLabel: days[today].label,
    payment: variant === "install" ? buildDemoPaymentFeedItem(dataset, visit) : {
      ...buildDemoPaymentFeedItem(dataset, visit),
      title: `${visit.clientName} · ${visit.serviceName}`,
      dateLabel: `${days[today].label} · ${openingVisits[visitIndex].timeLabel}`,
    },
  }))
  const catalogue = [...base.services, ...base.addons]
  for (const row of FINANCE_VISIT_ROWS) {
    if (row.day >= today || row.status !== "completed") continue
    if (variant === "hero" && row.paymentStatus === "pending") continue
    const serviceName = catalogue.find((item) => item.nameKey === row.nameKey)!.name
    const clientName = clientDisplayName(locale, row.clientKey)
    const feedTime = FINANCE_OVERVIEW_FEED.find((item) => item.sourceId === row.id)?.time
    const day = days[row.day]
    const [hourUtc, minute] = (feedTime ?? "12:00").split(":").map(Number)
    const timeLabel = formatDemoVisitTime(locale, hourUtc, minute)
    // An add-on belongs to the preceding service, not a second appointment.
    const previous = day.visits.at(-1)
    if (row.nameKey.includes(".addons.") && previous?.clientName === clientName) {
      previous.serviceName += ` + ${serviceName}`
      previous.amount += row.amount
      continue
    }
    day.visits.push({ serviceName, clientName, timeLabel, amount: row.amount })
    if (row.paymentStatus === "pending") {
      const unpaid = { serviceName, clientName, hourUtc, total: row.amount, prepayment: 0 }
      inbox.push({
        ...unpaid,
        id: row.day,
        visitIndex: day.visits.length - 1,
        dateLabel: day.label,
        payment: buildDemoPaymentFeedItem(dataset, unpaid, row.day),
      })
    }
  }
  return { today, days, inbox }
}

/** A calendar selection changes only the displayed day. Rebuild payments from the
 * immutable starting month so replay, bulk pay and switching tabs never double count. */
export function selectDemoDay(
  month: DemoMonth,
  dataset: AppScreenDataset,
  selected: number,
  paidIds: readonly number[],
) {
  const day = month.days[selected]
  const payments = month.inbox.filter((entry) => entry.payment.day === selected)
  let finance = dataset
  for (const id of new Set(paidIds)) {
    const entry = month.inbox.find((item) => item.id === id)
    if (!entry) continue
    finance = withRecordedPayment(finance, entry.payment)
  }
  const calendar: AppScreenDataset = {
    ...dataset,
    base: { ...dataset.base, visits: day.visits },
    selectedDayCount: day.visits.length,
    selectedDayLabel: day.label,
    calendarCells: dataset.calendarCells.map((cell) => {
      if (!cell.inCurrentMonth) return cell
      const { visits, scheduled } = month.days[cell.day]
      const due = month.inbox.reduce((total, entry) =>
        entry.payment.day === cell.day && !paidIds.includes(entry.id) ? total + entry.payment.amount : total, 0)
      const received = visits.reduce((sum, visit) => sum + visit.amount, 0) - due
      return {
        ...cell,
        isSelected: cell.day === selected,
        total: !scheduled && received > 0 ? received : null,
        attentionCount: scheduled || received === 0 ? visits.length || null : null,
        hasUnread: due > 0,
      }
    }),
  }
  return { calendar, finance, payments, scheduled: day.scheduled }
}

export function selectInstallDay(
  month: DemoMonth,
  dataset: AppScreenDataset,
  clients: InstallClientsView,
  selected: number,
  paidIds: readonly number[],
) {
  const view = selectDemoDay(month, dataset, selected, paidIds)
  const customers = month.inbox.reduce((current, entry) => paidIds.includes(entry.id)
    ? withDemoClientPayment(current, entry.payment.amount, entry.clientName)
    : current, clients)
  return { ...view, clients: customers, outstanding: view.payments[0] }
}
