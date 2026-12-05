"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Banknote, Check, Clock, RotateCcw, Wallet } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { AppLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import {
  VISIT_PREPAYMENT_DEMO,
  formatVisitPrepaymentAmount as formatDemoAmount,
} from "@/lib/launch-demo-fixture"

function formatDemoTime(locale: AppLocale): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 6, 15, VISIT_PREPAYMENT_DEMO.hourUtc, 0)))
}

type DemoState = "open" | "settling" | "done"

interface MockInboxSettleDemoProps {
  locale: AppLocale
  serviceName: string
  clientName: string
  labels: {
    /** "Show again" button. */
    replay: string
    /** Screen-reader description of the whole example. */
    summary: string
  }
  /** Called on the first real interaction so the parent stops auto-rotating. */
  onInteract?: () => void
  className?: string
}

const SETTLE_MS = 900

/**
 * Hero Inbox demo (DC1): one past visit waiting for payment after a
 * prepayment — visit cost $250, prepayment $50, balance due $200. The visitor
 * taps the card's "Paid" pill, as in the app (`visit_detail.mark_as_paid`), the
 * visit is settled and the Inbox shows its empty state. Only transform and
 * opacity animate; the layers share one grid cell so height never changes.
 */
export function MockInboxSettleDemo({
  locale,
  serviceName,
  clientName,
  labels,
  onInteract,
  className,
}: MockInboxSettleDemoProps) {
  const [state, setState] = useState<DemoState>("open")
  const prefersReducedMotion = useReducedMotion()
  const payButtonRef = useRef<HTMLButtonElement>(null)
  const replayButtonRef = useRef<HTMLButtonElement>(null)
  const focusAfterChange = useRef<"pay" | "replay" | null>(null)

  const { total, prepayment, balanceDue } = VISIT_PREPAYMENT_DEMO
  const isDone = state === "done"
  const count = isDone ? 0 : 1

  const title = inboxSettleLabel(locale, "inbox.title")
  const sectionLabel = inboxSettleLabel(locale, "inbox.unpaid_follow_ups").replace(
    "{{count}}",
    String(count),
  )
  const emptyLabel = inboxSettleLabel(locale, "inbox.empty_caught_up")
  const paidLabel = inboxSettleLabel(locale, "visit_detail.mark_as_paid")

  useEffect(() => {
    if (state !== "settling") return
    const timer = window.setTimeout(
      () => {
        focusAfterChange.current = "replay"
        setState("done")
      },
      prefersReducedMotion ? 0 : SETTLE_MS,
    )
    return () => window.clearTimeout(timer)
  }, [state, prefersReducedMotion])

  useEffect(() => {
    if (focusAfterChange.current === "replay" && state === "done") {
      replayButtonRef.current?.focus({ preventScroll: true })
      focusAfterChange.current = null
    } else if (focusAfterChange.current === "pay" && state === "open") {
      payButtonRef.current?.focus({ preventScroll: true })
      focusAfterChange.current = null
    }
  }, [state])

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.32, ease: [0.32, 0.72, 0, 1] as const }

  const rows = [
    { key: "deposit.checkout_visit_cost" as const, amount: total },
    { key: "deposit.checkout_deposit_received" as const, amount: -prepayment },
    { key: "deposit.checkout_balance_due" as const, amount: balanceDue },
  ]

  return (
    <div className={cn("mx-auto flex w-full max-w-[360px] flex-col", className)}>
      <p className="sr-only">{labels.summary}</p>

      {/* Inbox header with the live counter. */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="mock-calendar-title">
          <span className="mock-calendar-month">{title}</span>
        </h3>
        <span
          className={cn(
            "mock-money inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[12px] font-semibold transition-colors",
            count > 0 ? "bg-brand-600/10 text-brand-600" : "bg-secondary text-muted-foreground",
          )}
          aria-hidden="true"
        >
          {count}
        </span>
      </div>

      {/* Both layers stay mounted in one grid cell: the card always reserves
          the height, so settling and replaying never shift layout (CLS 0). */}
      <div className="grid grid-cols-1">
        <motion.div
          className="col-start-1 row-start-1"
          initial={false}
          animate={isDone ? { opacity: 0, y: -12, scale: 0.98 } : { opacity: 1, y: 0, scale: 1 }}
          transition={transition}
          style={{ visibility: isDone ? "hidden" : "visible" }}
          aria-hidden={isDone}
        >
          <p className="mb-2 px-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {sectionLabel}
          </p>

          <div
            className={cn(
              "mock-card-flat p-3 transition-colors duration-300",
              state === "settling" && "border-emerald-500/40 bg-emerald-500/[0.06]",
            )}
          >
            <div className="flex items-stretch gap-3">
              <div className="mock-brand-subtle flex min-h-[46px] w-[50px] shrink-0 flex-col items-center justify-center rounded-xl border border-border">
                <Clock className="mb-1 h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                <span className="mock-money text-[12px] font-semibold leading-none text-foreground">
                  {formatDemoTime(locale)}
                </span>
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-center">
                <p className="truncate text-[13.5px] font-medium text-foreground">{serviceName}</p>
                <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
                  <p className="truncate text-[12px] text-muted-foreground">{clientName}</p>
                  {/* Replica of VisitDepositChip, kind="deposit". */}
                  <span className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[6px] bg-emerald-500/10 px-1.5 text-[10px] font-bold tabular-nums text-[#1B8A4A] dark:text-emerald-400">
                    <Wallet className="h-[11px] w-[11px]" strokeWidth={2.25} aria-hidden="true" />
                    {formatDemoAmount(prepayment, locale)}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end justify-center">
                <span className="mock-money text-[14px] font-semibold text-foreground">
                  {formatDemoAmount(total, locale)}
                </span>
              </div>
            </div>

            {/* Prepayment breakdown, labels from QuickVisitPaymentSheet. */}
            <dl className="mt-3 space-y-1.5 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-[12.5px]">
              {rows.map((row, index) => (
                <div
                  key={row.key}
                  className={cn(
                    "flex items-baseline justify-between gap-3",
                    index === rows.length - 1 &&
                      "border-t border-border/70 pt-1.5 font-semibold text-foreground",
                  )}
                >
                  <dt className={index === rows.length - 1 ? undefined : "text-muted-foreground"}>
                    {inboxSettleLabel(locale, row.key)}
                  </dt>
                  <dd
                    className={cn(
                      "mock-money",
                      index === 1 && "text-[#1B8A4A] dark:text-emerald-400",
                      index === rows.length - 1 && "text-[15px]",
                    )}
                  >
                    {formatDemoAmount(row.amount, locale)}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-3 flex justify-end">
              <button
                ref={payButtonRef}
                type="button"
                disabled={state !== "open"}
                onClick={() => {
                  onInteract?.()
                  setState("settling")
                }}
                className={cn(
                  "inline-flex min-h-9 min-w-[96px] items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  state === "open"
                    ? "bg-emerald-500/12 text-[#1B8A4A] hover:bg-emerald-500/20 dark:text-emerald-400"
                    : "bg-emerald-600 text-white",
                )}
              >
                {state === "open" ? (
                  <Banknote className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{paidLabel}</span>
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="col-start-1 row-start-1 flex flex-col items-center justify-center py-6 text-center"
          initial={false}
          animate={isDone ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
          transition={transition}
          style={{ visibility: isDone ? "visible" : "hidden" }}
          aria-hidden={!isDone}
        >
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
            <Check className="h-7 w-7 text-[#1B8A4A] dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="text-[14px] font-medium text-muted-foreground">{emptyLabel}</p>
          <button
            ref={replayButtonRef}
            type="button"
            onClick={() => {
              onInteract?.()
              focusAfterChange.current = "pay"
              setState("open")
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-[12.5px] font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.replay}
          </button>
        </motion.div>
      </div>

      <p className="sr-only" aria-live="polite">
        {state === "done" ? emptyLabel : ""}
      </p>
    </div>
  )
}
