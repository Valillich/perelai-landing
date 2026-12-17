"use client"

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion"
import { Banknote, Check, CheckCheck, Clock, RotateCcw, Wallet } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import type { AppLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { formatDemoVisitTime, formatVisitPrepaymentAmount as formatDemoAmount } from "@/lib/launch-demo-fixture"

export interface InboxDemoVisit {
  serviceName: string
  clientName: string
  total: number
  prepayment: number
  hourUtc: number
}

interface MockInboxSettleDemoProps {
  locale: AppLocale
  visits: readonly InboxDemoVisit[]
  /** `summary` is a screen-reader description; omit it when visible text already explains the demo. */
  labels: { replay: string; summary?: string }
  /** Show the one idle press hint on the first Paid button. */
  cue?: boolean
  /** Phones only: tighter spacing so the balance sits higher (homepage hero). */
  compact?: boolean
  /** Told whether every visit is now paid (and again after "Show again"). */
  onSettledChange?: (settled: boolean) => void
  /**
   * Controlled mode: the paid visits' `hourUtc`, owned by the caller (the
   * `/install` phone shares it with its Calendar and Finance). Omit it and the
   * demo keeps its own state, as on the homepage.
   */
  paidHours?: readonly number[]
  /** Asked for the next paid list in controlled mode (Paid, mark all, Show again). */
  onPaidHoursChange?: (paidHours: number[]) => void
  /** Rendered after the count in the header row, e.g. a sheet's close button. */
  headerAction?: ReactNode
  className?: string
}

function InboxVisitCard({
  visit,
  locale,
  payButtonRef,
  onPay,
  cue = false,
  compact = false,
}: {
  visit: InboxDemoVisit
  locale: AppLocale
  payButtonRef: (button: HTMLButtonElement | null) => void
  onPay: (event: MouseEvent<HTMLButtonElement>) => void
  cue?: boolean
  compact?: boolean
}) {
  const isPresent = useIsPresent()
  const timeLabel = formatDemoVisitTime(locale, visit.hourUtc)
  const rows = [
    { key: "deposit.checkout_visit_cost" as const, amount: visit.total },
    { key: "deposit.checkout_deposit_received" as const, amount: -visit.prepayment },
    { key: "deposit.checkout_balance_due" as const, amount: visit.total - visit.prepayment },
  ]

  return (
    <div className={cn("mock-card-flat p-3", compact && "max-sm:p-2.5")} inert={!isPresent} aria-hidden={!isPresent}>
      <div className="flex items-stretch gap-3">
        <div className="mock-brand-subtle flex min-h-[46px] min-w-[50px] shrink-0 flex-col px-1.5 items-center justify-center rounded-xl border border-border">
          <Clock className="mb-1 size-3.5 text-brand-600" aria-hidden="true" />
          <span className="mock-money whitespace-nowrap text-[12px] font-semibold leading-none text-foreground">{timeLabel}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <p className="truncate text-[13.5px] font-medium text-foreground">{visit.serviceName}</p>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
            <p className="truncate text-[12px] text-muted-foreground">{visit.clientName}</p>
            {visit.prepayment > 0 && (
              <span className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[6px] bg-emerald-500/10 px-1.5 text-[10px] font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
                <Wallet className="size-[11px]" strokeWidth={2.25} aria-hidden="true" />
                {formatDemoAmount(visit.prepayment, locale)}
              </span>
            )}
          </div>
        </div>
        <span className="mock-money shrink-0 self-center text-[14px] font-semibold text-foreground">
          {formatDemoAmount(visit.total, locale)}
        </span>
      </div>

      {visit.prepayment > 0 && (
        <dl className={cn("mt-3 space-y-1.5 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-[12.5px]", compact && "max-sm:mt-2 max-sm:space-y-1 max-sm:py-2")}>
          {rows.map((row, index) => (
            <div
              key={row.key}
              className={cn(
                "flex items-baseline justify-between gap-3",
                index === rows.length - 1 && "border-t border-border/70 pt-1.5 font-semibold text-foreground",
              )}
            >
              <dt className={index === rows.length - 1 ? undefined : "text-muted-foreground"}>
                {inboxSettleLabel(locale, row.key)}
              </dt>
              <dd
                className={cn(
                  "mock-money",
                  index === 1 && "text-emerald-800 dark:text-emerald-400",
                  index === rows.length - 1 && "text-[15px]",
                )}
              >
                {formatDemoAmount(row.amount, locale)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className={cn("mt-2 flex justify-end", compact && "max-sm:mt-1.5")}>
        <button
          ref={payButtonRef}
          type="button"
          onClick={onPay}
          className={cn(
            // A border, a hairline shadow and a press response set the live
            // button apart from the flat status pills elsewhere on the page.
            "inline-flex min-h-9 min-w-[96px] items-center justify-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/12 px-4 text-[13px] font-semibold text-emerald-800 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:scale-[0.97] motion-reduce:active:scale-100 dark:text-emerald-400",
            cue && "demo-cue",
          )}
        >
          <Banknote className="size-4 shrink-0" aria-hidden="true" />
          <span>{inboxSettleLabel(locale, "visit_detail.mark_as_paid")}</span>
          <span className="sr-only"> · {visit.clientName}</span>
        </button>
      </div>
    </div>
  )
}

/** Visits can be marked paid one at a time or together. */
export function MockInboxSettleDemo({
  locale,
  visits,
  labels,
  cue = false,
  compact = false,
  onSettledChange,
  paidHours: controlledPaidHours,
  onPaidHoursChange,
  headerAction,
  className,
}: MockInboxSettleDemoProps) {
  const [ownPaidHours, setOwnPaidHours] = useState<number[]>([])
  const paidHours = controlledPaidHours ?? ownPaidHours
  const setPaidHours = (next: number[]) => {
    if (controlledPaidHours) onPaidHoursChange?.(next)
    else setOwnPaidHours(next)
  }
  // The hint stops for good after the first press, replay included.
  const [pressed, setPressed] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const payButtons = useRef(new Map<number, HTMLButtonElement>())
  const replayButton = useRef<HTMLButtonElement>(null)
  const shouldMoveFocus = useRef(false)
  const remaining = visits.filter((visit) => !paidHours.includes(visit.hourUtc))

  const title = inboxSettleLabel(locale, "inbox.title")
  const sectionLabel = inboxSettleLabel(locale, "inbox.unpaid_follow_ups")
    .replace("{{count}}", String(remaining.length))
  const emptyLabel = inboxSettleLabel(locale, "inbox.empty_caught_up")
  const bulkPaidLabel = inboxSettleLabel(locale, "inbox.mark_all_paid")
  const transition = { duration: prefersReducedMotion ? 0 : 0.22 }
  const countBadge = (
    <span
      className={cn(
        "mock-money inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[12px] font-semibold",
        remaining.length ? "bg-brand-600/10 text-brand-600" : "bg-secondary text-muted-foreground",
        compact && "max-sm:h-6 max-sm:min-w-6",
      )}
      aria-hidden="true"
    >
      {remaining.length}
    </span>
  )

  const settled = remaining.length === 0
  useEffect(() => {
    onSettledChange?.(settled)
  }, [settled, onSettledChange])

  useEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    const next = visits.find((visit) => !paidHours.includes(visit.hourUtc))
    const button = next ? payButtons.current.get(next.hourUtc) : replayButton.current
    button?.focus({ preventScroll: true })
  }, [paidHours, visits])

  return (
    <div className={cn("mx-auto flex w-full max-w-[360px] flex-col", className)}>
      {labels.summary && <p className="sr-only">{labels.summary}</p>}
      <div className={cn("mb-3 flex items-center justify-between gap-2", compact && "max-sm:mb-2")}>
        <h3 className="mock-calendar-title">
          <span className="mock-calendar-month">{title}</span>
        </h3>
        {headerAction ? (
          <div className="flex items-center gap-2">
            {countBadge}
            {headerAction}
          </div>
        ) : countBadge}
      </div>

      <div className={remaining.length ? "mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5" : "sr-only"}>
        <p role="status" className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {remaining.length ? sectionLabel : emptyLabel}
        </p>
        {/* One visit has nothing to close together. */}
        {visits.length > 1 && remaining.length > 0 && (
          <button
            type="button"
            onClick={(event) => {
              shouldMoveFocus.current = document.activeElement === event.currentTarget
              setPressed(true)
              setPaidHours(visits.map((visit) => visit.hourUtc))
            }}
            className="ml-auto inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-brand-600/20 bg-brand-600/10 px-3 py-1.5 text-start text-[12px] font-semibold leading-tight text-brand-700 transition-[color,background-color,transform] duration-150 ease-out hover:bg-brand-600/15 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:text-accent-purple-text"
          >
            <CheckCheck className="size-3.5 shrink-0" aria-hidden="true" />
            {bulkPaidLabel}
          </button>
        )}
      </div>

      <div className="relative flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {remaining.map((visit, index) => (
            <motion.div
              key={visit.hourUtc}
              layout={prefersReducedMotion ? false : "position"}
              exit={{ opacity: 0 }}
              transition={transition}
            >
              <InboxVisitCard
                visit={visit}
                locale={locale}
                payButtonRef={(button) => {
                  if (button) payButtons.current.set(visit.hourUtc, button)
                  else payButtons.current.delete(visit.hourUtc)
                }}
                compact={compact}
                cue={cue && !pressed && index === 0}
                onPay={(event) => {
                  shouldMoveFocus.current = document.activeElement === event.currentTarget
                  setPressed(true)
                  if (!paidHours.includes(visit.hourUtc)) setPaidHours([...paidHours, visit.hourUtc])
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {remaining.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center py-6 text-center">
            <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-emerald-500/10">
              <Check className="size-7 text-emerald-800 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className="text-[14px] font-medium text-muted-foreground">{emptyLabel}</p>
            <button
              ref={replayButton}
              type="button"
              onClick={(event) => {
                shouldMoveFocus.current = document.activeElement === event.currentTarget
                setPaidHours([])
              }}
              className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[12.5px] font-semibold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {labels.replay}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
