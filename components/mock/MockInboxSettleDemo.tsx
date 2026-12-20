"use client"

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion"
import { Check, CheckCheck, Clock, RotateCcw, Wallet } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { MockPaidButton } from "@/components/mock/MockPaidButton"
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
  /** Multi-day examples identify each visit independently of its time. */
  id?: number
  dateLabel?: string
}

function visitId(visit: InboxDemoVisit) {
  return visit.id ?? visit.hourUtc
}

interface MockInboxSettleDemoProps {
  locale: AppLocale
  visits: readonly InboxDemoVisit[]
  /** `summary` is a screen-reader description; omit it when visible text already explains the demo. */
  labels: { replay: string; summary?: string }
  /** Show the one idle press hint on the first Paid button. */
  cue?: boolean
  /** The landing page emphasizes the balance. The install sheet mirrors the app. */
  variant?: "hero" | "app"
  /** Told whether every visit is now paid (and again after "Show again"). */
  onSettledChange?: (settled: boolean) => void
  /**
   * Both the Hero and the install phone share payment IDs with Calendar
   * and Finance. Standalone previews can keep their own state.
   */
  paidIds?: readonly number[]
  /** Asked for the next paid list in controlled mode (Paid, mark all, Show again). */
  onPaidIdsChange?: (paidIds: number[]) => void
  /** Optional header control, e.g. a sheet's close button or the English demo. */
  headerAction?: ReactNode
  className?: string
}

interface VisitCardProps {
  visit: InboxDemoVisit
  locale: AppLocale
  payButton: ReactNode
}

function HeroVisitCard({ visit, locale, payButton }: VisitCardProps) {
  const isPresent = useIsPresent()
  const hasDeposit = visit.prepayment > 0
  return (
    <article
      inert={!isPresent}
      aria-hidden={!isPresent}
      className="mock-unpaid-visit p-3 sm:p-4"
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600/10 text-[16px] font-semibold text-brand-700 dark:text-accent-purple-text sm:size-10"
        >
          {visit.clientName.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h4 className="text-[16px] font-semibold leading-tight tracking-tight">{visit.clientName}</h4>
            <span className="whitespace-nowrap text-[12px] tabular-nums text-muted-foreground">
              {formatDemoVisitTime(locale, visit.hourUtc)}
            </span>
          </div>
          <p className="mt-0.5 text-pretty text-[13px] leading-snug text-muted-foreground">{visit.serviceName}</p>
        </div>
      </div>
      {hasDeposit && (
        <dl className="my-3 space-y-1 border-y border-dashed border-border py-2.5 text-[13px] text-muted-foreground">
          <div className="flex items-baseline justify-between gap-2">
            <dt>{inboxSettleLabel(locale, "deposit.checkout_visit_cost")}</dt>
            <dd className="mock-money font-semibold text-foreground">{formatDemoAmount(visit.total, locale)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt>{inboxSettleLabel(locale, "deposit.checkout_deposit_received")}</dt>
            <dd className="mock-money font-semibold text-emerald-800 dark:text-emerald-400">
              {formatDemoAmount(-visit.prepayment, locale)}
            </dd>
          </div>
        </dl>
      )}
      <div className={cn("flex flex-wrap items-center justify-between gap-2", !hasDeposit && "mt-2")}>
        <dl>
          <dt className={hasDeposit ? "text-[13px] font-medium text-muted-foreground" : "sr-only"}>
            {inboxSettleLabel(locale, "deposit.checkout_balance_due")}
          </dt>
          <dd className={cn("font-bold leading-tight tabular-nums", hasDeposit ? "text-[32px] tracking-tight" : "text-[19px]")}>
            {formatDemoAmount(visit.total - visit.prepayment, locale)}
          </dd>
        </dl>
        {payButton}
      </div>
    </article>
  )
}

function AppVisitCard({ visit, locale, payButton }: VisitCardProps) {
  const isPresent = useIsPresent()
  const timeLabel = formatDemoVisitTime(locale, visit.hourUtc)
  const rows = [
    { key: "deposit.checkout_visit_cost" as const, amount: visit.total },
    { key: "deposit.checkout_deposit_received" as const, amount: -visit.prepayment },
    { key: "deposit.checkout_balance_due" as const, amount: visit.total - visit.prepayment },
  ]

  return (
    <div className="mock-unpaid-visit p-3" inert={!isPresent} aria-hidden={!isPresent}>
      {visit.dateLabel && <p className="mb-2 text-[12px] font-medium text-muted-foreground">{visit.dateLabel}</p>}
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
        <dl className="mt-3 space-y-1.5 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-[12.5px]">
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

      <div className="mt-2 flex justify-end">
        {payButton}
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
  variant = "app",
  onSettledChange,
  paidIds: controlledPaidIds,
  onPaidIdsChange,
  headerAction,
  className,
}: MockInboxSettleDemoProps) {
  const [ownPaidIds, setOwnPaidIds] = useState<number[]>([])
  const paidIds = controlledPaidIds ?? ownPaidIds
  const setPaidIds = (next: number[]) => {
    if (controlledPaidIds) onPaidIdsChange?.(next)
    else setOwnPaidIds(next)
  }
  // The hint stops for good after the first press, replay included.
  const [pressed, setPressed] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const payButtons = useRef(new Map<number, HTMLButtonElement>())
  const replayButton = useRef<HTMLButtonElement>(null)
  const shouldMoveFocus = useRef(false)
  const remaining = visits.filter((visit) => !paidIds.includes(visitId(visit)))
  const hero = variant === "hero"
  const VisitCard = hero ? HeroVisitCard : AppVisitCard
  const paidVisit = hero && remaining.length > 0 && paidIds.length === 1
    ? visits.find((visit) => visitId(visit) === paidIds[0])
    : undefined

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
    const next = visits.find((visit) => !paidIds.includes(visitId(visit)))
    const button = next ? payButtons.current.get(visitId(next)) : replayButton.current
    button?.focus({ preventScroll: true })
  }, [paidIds, visits])

  const replay = (
    <button
      ref={replayButton}
      type="button"
      onClick={(event) => {
        shouldMoveFocus.current = document.activeElement === event.currentTarget
        setPaidIds([])
      }}
      className={cn(
        "inline-flex items-center gap-1.5 self-center rounded-full border border-border bg-card px-3.5 font-semibold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
        hero ? "mt-3 min-h-11 text-[13px]" : "mt-4 min-h-9 text-[12.5px]",
      )}
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      {labels.replay}
    </button>
  )

  return (
    <div className={cn("mx-auto flex w-full max-w-[360px] flex-col", hero && "min-h-[29.5rem] sm:min-h-[30rem]", className)}>
      {labels.summary && paidIds.length === 0 && <p className="sr-only">{labels.summary}</p>}
      <div className={hero ? "flex flex-wrap items-center justify-between gap-x-2 px-1" : "mb-3 flex items-center justify-between gap-2"}>
        <h3 className={hero ? "text-[23px] font-bold leading-tight tracking-tight" : "mock-calendar-month"}>{title}</h3>
        {hero ? headerAction : (
          <div className="flex items-center gap-2">
            {countBadge}
            {headerAction}
          </div>
        )}
      </div>
      <div role="status" aria-atomic="true" className={settled ? "sr-only" : hero ? "mb-3 px-1" : "mb-2 px-0.5"}>
        <p className={cn("text-muted-foreground", hero ? "mt-0.5 text-[13px]" : "text-[11px] font-semibold uppercase tracking-wide")}>
          {settled ? emptyLabel : sectionLabel}
        </p>
        {paidVisit && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-[14px] font-semibold text-emerald-800 dark:text-emerald-400">
            <Check className="size-4" aria-hidden="true" />
            {paidVisit.clientName} · {inboxSettleLabel(locale, "visit_detail.mark_as_paid")}
          </p>
        )}
      </div>

      <div className={cn("relative flex flex-col gap-2.5", hero && !paidVisit && "flex-1 justify-center")}>
        <AnimatePresence initial={false} mode="popLayout">
          {remaining.map((visit, index) => (
            <motion.div
              key={visitId(visit)}
              layout={prefersReducedMotion ? false : "position"}
              exit={{ opacity: 0 }}
              transition={transition}
            >
              <VisitCard
                visit={visit}
                locale={locale}
                payButton={
                  <MockPaidButton
                    ref={(button) => {
                      if (button) payButtons.current.set(visitId(visit), button)
                      else payButtons.current.delete(visitId(visit))
                    }}
                    cue={cue && !pressed && index === 0}
                    onClick={(event) => {
                      shouldMoveFocus.current = document.activeElement === event.currentTarget
                      setPressed(true)
                      if (!paidIds.includes(visitId(visit))) setPaidIds([...paidIds, visitId(visit)])
                    }}
                  >
                    <span>{inboxSettleLabel(locale, "visit_detail.mark_as_paid")}</span>
                    <span className="sr-only"> · {visit.clientName}</span>
                  </MockPaidButton>
                }
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {paidVisit && replay}
        {settled && (
          <div className="flex min-h-48 flex-col items-center justify-center py-6 text-center">
            <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-emerald-500/10">
              <Check className="size-7 text-emerald-800 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className={hero ? "text-[19px] font-semibold tracking-tight" : "text-[14px] font-medium text-muted-foreground"}>{emptyLabel}</p>
            {replay}
          </div>
        )}
      </div>

      {remaining.length > 1 && (
        <button
          type="button"
          onClick={(event) => {
            shouldMoveFocus.current = document.activeElement === event.currentTarget
            setPressed(true)
            setPaidIds(visits.map(visitId))
          }}
          className="mt-1 inline-flex min-h-11 items-center justify-center gap-1.5 self-center rounded-xl px-3 text-[13px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:text-emerald-300"
        >
          <CheckCheck className="size-4" aria-hidden="true" />
          {bulkPaidLabel}
        </button>
      )}
    </div>
  )
}
