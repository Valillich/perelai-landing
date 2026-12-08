import { Banknote, ChevronLeft, ChevronRight, Clock, RotateCcw, Wallet } from "lucide-react"
import type { MouseEvent, ReactNode, Ref } from "react"
import { MockCalendarGrid } from "@/components/mock/MockCalendarGrid"
import { RegionCurrency } from "@/components/mock/region-currency"
import { cn } from "@/lib/cn"
import { UNPAID_DEMO_VISIT_INDEX, type AppScreenDataset } from "@/lib/app-screen-mock"

interface MockCalendarScreenProps {
  dataset: AppScreenDataset
  /** Status pill copy — the app renders localized transaction statuses here. */
  paidLabel: string
  pendingLabel: string
  compact?: boolean
  completionDemo?: {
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
     * client and the balance still due (0 once paid), as the Inbox card does.
     */
    deposit?: { prepayment: number; balanceDue: number; balanceLabel: string }
  }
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
  completionDemo,
  headerStart,
  className,
}: MockCalendarScreenProps) {
  const visits = dataset.base.visits
  const demoIndex = completionDemo?.visitIndex ?? UNPAID_DEMO_VISIT_INDEX
  // The app's day cell shows the paid amount, so paying the demo visit adds it.
  const selectedDayExtra = completionDemo?.completed
    ? (completionDemo.paidAmount ?? visits[demoIndex]?.amount ?? 0)
    : 0

  return (
    <div className={cn("mx-auto w-full max-w-[360px]", completionDemo?.completed && "pb-11")}>
      <div className={cn("flex flex-col", className)} aria-hidden={headerStart ? undefined : "true"}>
        <div className="mb-2 flex items-center justify-between gap-2">
          {headerStart}
          <h3 className={cn("mock-calendar-title", headerStart ? "min-w-0 flex-1 justify-center" : undefined)}>
            <span className={cn("mock-calendar-month capitalize", compact && "text-[16px]!")}>
              {dataset.monthLabel}
            </span>
            <span className={cn("mock-calendar-year", compact && "text-[10px]!")}>{dataset.yearLabel}</span>
          </h3>
          <div className="flex gap-2" aria-hidden={headerStart ? "true" : undefined}>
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
        </div>
        <MockCalendarGrid dataset={dataset} compact={compact} selectedDayExtra={selectedDayExtra} />
      </div>

      <div className={cn(
        "flex items-center justify-between gap-2 px-0.5",
        compact ? "mt-2" : "mt-4",
        completionDemo && "min-h-9",
      )}>
        <p className={cn("font-semibold text-foreground", compact ? "text-[11px]" : "text-[13px]")}>
          {dataset.selectedDayLabel}
        </p>
        <div className="flex items-center gap-2">
          {completionDemo?.completed && (
            <button
              ref={completionDemo.buttonRef}
              type="button"
              onClick={completionDemo.onToggle}
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-secondary px-2 text-[11px] font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <RotateCcw className="size-3 shrink-0" aria-hidden="true" />
              {completionDemo.replayLabel}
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
        {visits.map((visit, index) => {
          const demo = index === demoIndex ? completionDemo : undefined
          const isGhost = demo && !demo.completed
          const isUnpaid = index === demoIndex && !demo?.completed
          const deposit = demo?.deposit
          const paymentLabel = isUnpaid ? (demo?.unpaidLabel ?? pendingLabel) : paidLabel
          const payButton = isGhost ? (
            <button
              ref={demo.buttonRef}
              type="button"
              onClick={demo.onToggle}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-[12px] font-semibold text-white transition-[background-color,transform] duration-150 ease-out [--demo-cue-color:rgba(var(--brand-600-rgb),0.7)] hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:scale-[0.97] motion-reduce:active:scale-100 dark:text-background dark:hover:bg-brand-500",
                demo.cue && "demo-cue",
              )}
            >
              <Banknote className="size-3.5" aria-hidden="true" />
              {demo.payLabel}
            </button>
          ) : null

          return (
            <div
              key={`${visit.serviceName}-${index}`}
              className={cn(
                "mock-card-flat",
                compact ? "p-2" : "p-3",
                demo && "transition-colors motion-reduce:transition-none",
                isGhost && "border-dashed! border-brand-600/40! bg-brand-600/5! shadow-none!",
              )}
            >
              <div className={cn("flex items-stretch", compact ? "gap-2" : "gap-3")}>
                <div className={cn(
                  "mock-brand-subtle flex shrink-0 flex-col items-center justify-center rounded-xl border border-border",
                  compact ? "min-h-8 min-w-9 px-1" : "min-h-[46px] min-w-[50px] px-1.5",
                )}>
                  <Clock className={cn("mb-1 text-brand-600", compact ? "size-3" : "size-3.5")} aria-hidden="true" />
                  <span className={cn("mock-money whitespace-nowrap font-semibold leading-none text-foreground", compact ? "text-[10px]" : "text-[13px]")}>
                    {visit.timeLabel}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <p className={cn("truncate font-medium text-foreground", compact ? "text-[11px]" : "text-[13.5px]")}>
                    {visit.serviceName}
                  </p>
                  {deposit ? (
                    <div className="flex min-w-0 items-center gap-1.5">
                      <p className={cn("truncate text-muted-foreground", compact ? "text-[10px]" : "text-[12px]")}>
                        {visit.clientName}
                      </p>
                      <span className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[6px] bg-emerald-500/10 px-1.5 text-[10px] font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
                        <Wallet className="size-[11px]" strokeWidth={2.25} aria-hidden="true" />
                        <RegionCurrency amount={deposit.prepayment} locale={dataset.locale} />
                      </span>
                    </div>
                  ) : (
                    <p className={cn("truncate text-muted-foreground", compact ? "text-[10px]" : "text-[12px]")}>
                      {visit.clientName}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-end justify-center gap-1">
                  <RegionCurrency
                    amount={visit.amount}
                    locale={dataset.locale}
                    className={cn("mock-money font-semibold text-foreground", compact ? "text-[11px]" : "text-[14px]")}
                  />
                  <span
                    aria-live={demo ? "polite" : undefined}
                    className={cn(
                      "inline-flex items-center rounded-[10px] border px-1.5 py-0.5 font-semibold uppercase tracking-wide",
                      compact ? "text-[8px]" : "text-[10px]",
                      isUnpaid ? "border-muted-foreground/25 text-muted-foreground" : "border-success/25 text-success",
                    )}
                  >
                    {paymentLabel}
                  </span>
                </div>
              </div>

              {deposit ? (
                <div className="mt-2 flex min-h-9 items-center justify-between gap-2">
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
