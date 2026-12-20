import { CalendarDays, ChevronLeft, ChevronRight, Clock, RotateCcw, Wallet } from "lucide-react"
import type { MouseEvent, ReactNode, Ref } from "react"
import { MockCalendarGrid, type DaySelection } from "@/components/mock/MockCalendarGrid"
import { MockPaidButton } from "@/components/mock/MockPaidButton"
import { RegionCurrency } from "@/components/mock/region-currency"
import { cn } from "@/lib/cn"
import { UNPAID_DEMO_VISIT_INDEX, type AppScreenDataset } from "@/lib/app-screen-mock"

interface CalendarPayment {
  completed: boolean
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void
  buttonRef: Ref<HTMLButtonElement>
  /** The app's own "Paid" action (`visit_detail.mark_as_paid`): settling, not completing, makes the visit paid. */
  payLabel: string
  unpaidLabel: string
  replayLabel: string
  /** The one idle press hint on the Paid button, until the first press. */
  cue?: boolean
  /** Which of the day's visits is the demo; defaults to `UNPAID_DEMO_VISIT_INDEX`. */
  visitIndex?: number
  /** Added to the day cell once paid; defaults to the visit's full amount. */
  paidAmount?: number
  /**
   * A visit with a prepayment: the card shows the prepayment beside the
   * price and the balance still due (0 once paid), as the Inbox card does.
   */
  deposit?: { prepayment: number; balanceDue: number; balanceLabel: string }
}

interface MockCalendarScreenProps {
  dataset: AppScreenDataset
  /** Status pill copy — the app renders localized transaction statuses here. */
  paidLabel: string
  pendingLabel: string
  compact?: boolean
  selection?: DaySelection & {
    todayLabel: string
    emptyLabel: string
    scheduledLabel?: string
    packageLabel: string
  }
  completionDemo?: CalendarPayment | CalendarPayment[]
  /** Rendered before the month title, e.g. the app's Inbox button; makes the header readable. */
  headerStart?: ReactNode
  className?: string
}

/** The app's month grid and selected day, with an optional visit demo in the Hero. */
export function MockCalendarScreen({
  dataset,
  paidLabel,
  pendingLabel,
  compact = false,
  selection,
  completionDemo,
  headerStart,
  className,
}: MockCalendarScreenProps) {
  const visits = dataset.base.visits
  const today = selection && dataset.calendarCells.find((cell) => cell.isToday)
  const browsing = today && !today.isSelected
  const hero = Boolean(selection && !headerStart)
  const wrapService = browsing || hero
  const payments = Array.isArray(completionDemo) ? completionDemo : completionDemo ? [completionDemo] : []
  const replay = payments.find((payment) => payment.completed)
  // Interactive months already include all recorded payments in their cells.
  const selectedDayExtra = !selection && replay
    ? (replay.paidAmount ?? visits[replay.visitIndex ?? UNPAID_DEMO_VISIT_INDEX]?.amount ?? 0)
    : 0

  return (
    <div className={cn("mx-auto w-full max-w-[360px]", replay && headerStart ? "pb-11" : undefined)}>
      <div className={cn("flex flex-col", className)} aria-hidden={headerStart || selection ? undefined : "true"}>
        <div className={cn("mb-2 flex items-center justify-between gap-2", hero && "min-h-9")}>
          {headerStart}
          <h3 className={cn("mock-calendar-title", headerStart || selection ? "min-w-0 flex-1 flex-wrap gap-y-0!" : undefined)}>
            <span className={cn("mock-calendar-month capitalize", (compact || browsing) && "text-[16px]!")}>
              {dataset.monthLabel}
            </span>
            <span className={cn("mock-calendar-year", compact && "text-[10px]!")}>{dataset.yearLabel}</span>
          </h3>
          {selection && browsing && (
            <button
              type="button"
              onClick={() => {
                selection.onSelect(today.day)
                selection.todayRef.current?.focus({ preventScroll: true })
              }}
              className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-brand-600/10 px-2.5 text-[12px] font-semibold text-brand-700 hover:bg-brand-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:text-accent-purple-text"
            >
              {selection.todayLabel}
            </button>
          )}
          {!headerStart && !selection && (
            <div className="flex gap-2">
              {[ChevronLeft, ChevronRight].map((Icon, index) => (
                <span
                  key={index}
                  className={cn(
                    "mock-control-shadow flex items-center justify-center rounded-xl border border-border bg-card text-foreground",
                    compact ? "size-7" : "size-9",
                  )}
                >
                  <Icon className="size-4" />
                </span>
              ))}
            </div>
          )}
        </div>
        <MockCalendarGrid dataset={dataset} compact={compact} selectedDayExtra={selectedDayExtra} selection={selection} />
      </div>

      <div className={cn(
        "flex items-center justify-between gap-2 px-0.5",
        compact || hero ? "mt-2" : "mt-4",
        (completionDemo || selection) && "min-h-9",
      )}>
        <p
          aria-live={selection ? "polite" : undefined}
          aria-atomic={selection ? true : undefined}
          className={cn("font-semibold text-foreground", compact ? "text-[11px]" : "text-[13px]")}
        >
          {dataset.selectedDayLabel}
          {selection && <span className="sr-only"> · {visits.length || selection.emptyLabel}</span>}
        </p>
        <div className="flex items-center gap-2">
          {replay && (
            <button
              ref={replay.buttonRef}
              type="button"
              onClick={replay.onToggle}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-secondary px-2 text-[11px] font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <RotateCcw className="size-3 shrink-0" aria-hidden="true" />
              {replay.replayLabel}
            </button>
          )}
          <span className={cn(
            "mock-money rounded-full bg-secondary px-2 py-0.5 font-semibold text-muted-foreground",
            compact ? "text-[9px]" : "text-[11px]",
          )}>
            {dataset.selectedDayCount}
          </span>
        </div>
      </div>

      <div className="mt-2 space-y-2">
        {selection && visits.length === 0 && (
          <div className="mock-card-flat flex min-h-24 flex-col items-center justify-center gap-2 px-3 text-center">
            <CalendarDays className="size-6 text-brand-600" aria-hidden="true" />
            <p className="text-[13px] font-medium text-muted-foreground">{selection.emptyLabel}</p>
          </div>
        )}
        {visits.map((visit, index) => {
          const demo = payments.find((item) => (item.visitIndex ?? UNPAID_DEMO_VISIT_INDEX) === index)
          const isGhost = demo && !demo.completed
          const isUnpaid = demo ? !demo.completed : !selection && index === UNPAID_DEMO_VISIT_INDEX
          const deposit = demo?.deposit
          const paymentLabel = selection?.scheduledLabel ?? (isUnpaid ? (demo?.unpaidLabel ?? pendingLabel) : paidLabel)
          const payButton = isGhost ? (
            <MockPaidButton
              ref={demo.buttonRef}
              onClick={demo.onToggle}
              cue={demo.cue}
              ariaLabel={payments.length > 1 ? `${demo.payLabel} · ${visit.clientName}` : undefined}
            >
              {demo.payLabel}
            </MockPaidButton>
          ) : null

          return (
            <div
              key={`${visit.serviceName}-${index}`}
              className={cn(
                isGhost ? "mock-unpaid-visit" : "mock-card-flat",
                compact ? "p-2" : hero ? "p-2.5" : "p-3",
                demo && "transition-colors motion-reduce:transition-none",
                selection && "@container",
              )}
            >
              <div className={cn("flex items-stretch", compact || selection || deposit ? "gap-2" : "gap-3")}>
                <div className={cn(
                  "mock-brand-subtle flex shrink-0 flex-col items-center justify-center rounded-xl border border-border",
                  wrapService && "@max-[265px]:hidden",
                  compact ? "min-h-8 min-w-9 px-1" : "min-h-[46px] min-w-[50px] px-1.5",
                )}>
                  <Clock className={cn("mb-1 text-brand-600", compact ? "size-3" : "size-3.5")} aria-hidden="true" />
                  <span className={cn("mock-money whitespace-nowrap font-semibold leading-none text-foreground", compact ? "text-[10px]" : "text-[13px]")}>
                    {visit.timeLabel}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  {wrapService && (
                    <span className="mock-money mb-0.5 text-[11px] font-semibold text-brand-600 @min-[265px]:hidden">
                      {visit.timeLabel}
                    </span>
                  )}
                  <p className={cn(
                    "font-medium text-foreground",
                    wrapService ? "line-clamp-2 leading-tight [overflow-wrap:anywhere]" : "truncate",
                    compact ? "text-[11px]" : "text-[13.5px]",
                  )}>
                    {visit.serviceName}
                  </p>
                  <p className={cn("truncate text-muted-foreground", compact ? "text-[10px]" : "text-[12px]")}>
                    {visit.clientName}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end justify-center gap-1">
                  <div className="flex items-center gap-1.5">
                    {deposit && (
                      <span className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[6px] bg-emerald-500/10 px-1.5 text-[10px] font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
                        <Wallet className="size-[11px]" strokeWidth={2.25} aria-hidden="true" />
                        <RegionCurrency amount={deposit.prepayment} locale={dataset.locale} />
                      </span>
                    )}
                    {selection && visit.amount === 0 ? (
                      <span className="max-w-24 text-right text-[11px] font-medium text-muted-foreground">{selection.packageLabel}</span>
                    ) : (
                      <RegionCurrency
                        amount={visit.amount}
                        locale={dataset.locale}
                        className={cn("mock-money font-semibold text-foreground", compact ? "text-[11px]" : "text-[14px]")}
                      />
                    )}
                  </div>
                  <span
                    aria-live={demo ? "polite" : undefined}
                    className={cn(
                      "inline-flex items-center rounded-[10px] border px-1.5 py-0.5 font-semibold uppercase tracking-wide",
                      compact ? "text-[8px]" : "text-[10px]",
                      selection?.scheduledLabel
                        ? "border-brand-600/20 text-brand-700 dark:text-accent-purple-text"
                        : isUnpaid ? "border-muted-foreground/25 text-muted-foreground" : "border-success/25 text-success",
                    )}
                  >
                    {paymentLabel}
                  </span>
                </div>
              </div>

              {deposit ? (
                <div className={cn("mt-2 flex items-center justify-between gap-2", (!hero || isGhost) && "min-h-9")}>
                  <p className="min-w-0 text-[12px] text-muted-foreground">
                    {deposit.balanceLabel}{" "}
                    <RegionCurrency
                      amount={deposit.balanceDue}
                      locale={dataset.locale}
                      className="mock-money font-semibold text-foreground"
                    />
                  </p>
                  {payButton}
                </div>
              ) : isGhost && (
                <div className="mt-2 flex justify-end">
                  {payButton}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
