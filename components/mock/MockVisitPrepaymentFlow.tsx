"use client"

import { Banknote, CalendarCheck, Check, Clock, Globe, UserRound, Wallet } from "lucide-react"
import { useId, useRef, useState, type KeyboardEvent } from "react"
import type { AppLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"
import { VISIT_PREPAYMENT_DEMO, formatVisitPrepaymentAmount as formatAmount } from "@/lib/launch-demo-fixture"
import {
  VISIT_PREPAYMENT_RECEIVED_AT,
  VISIT_PREPAYMENT_RULE_PERCENT,
  visitPrepaymentLabel as appLabel,
} from "@/lib/visit-prepayment-demo"

export interface MockVisitPrepaymentFlowProps {
  locale: AppLocale
  serviceName: string
  clientName: string
  labels: {
    summary: string
    caption: string
    tablist: string
    tabBefore: string
    tabAt: string
    onlineBooking: string
    /** Already interpolated with the prepayment amount. */
    status: string
    /** Short question before the waiver action, e.g. "Regular client?". */
    waiveHint: string
    /** Online-booking rules exist only in supported markets. */
    marketNote: string
  }
  className?: string
}

const TABS = ["before", "at"] as const
type Tab = (typeof TABS)[number]

/**
 * `#prepayments` (DC3, FC11): one $250 visit before and at the appointment.
 * Two calm tabs, no autoplay. Both panels share one grid cell, so the frame
 * always takes the taller panel's height and switching never shifts layout.
 * Product labels come from the app (`visitPrepaymentLabel`); the landing only
 * supplies tab names, the status line and the caption.
 */
export function MockVisitPrepaymentFlow({
  locale,
  serviceName,
  clientName,
  labels,
  className,
}: MockVisitPrepaymentFlowProps) {
  const [tab, setTab] = useState<Tab>("before")
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const total = formatAmount(VISIT_PREPAYMENT_DEMO.total, locale)
  const prepayment = formatAmount(VISIT_PREPAYMENT_DEMO.prepayment, locale)
  const timeLabel = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 10, 20, VISIT_PREPAYMENT_DEMO.hourUtc)))
  const receivedOn = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(VISIT_PREPAYMENT_RECEIVED_AT))

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = TABS.length - 1
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
        : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
          : event.key === "Home" ? 0
            : event.key === "End" ? last
              : null
    if (next === null) return
    event.preventDefault()
    setTab(TABS[next])
    tabRefs.current[next]?.focus()
  }

  // Same visit card in both tabs: only its stage changes.
  const bookingChip = (
    <p className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-600/10 px-2.5 py-1 text-[11.5px] font-semibold text-brand-600">
      <Globe className="size-3" aria-hidden="true" />
      {labels.onlineBooking}
    </p>
  )

  const visitHeader = (
    <div className="flex items-stretch gap-3">
      <div className="mock-brand-subtle flex min-h-[46px] min-w-[50px] shrink-0 flex-col px-1.5 items-center justify-center rounded-xl border border-border">
        <Clock className="mb-1 size-3.5 text-brand-600" aria-hidden="true" />
        <span className="mock-money whitespace-nowrap text-[12px] font-semibold leading-none text-foreground">{timeLabel}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <p className="truncate text-[13.5px] font-medium text-foreground">{serviceName}</p>
        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[12px] text-muted-foreground">
          <UserRound className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{clientName}</span>
        </p>
      </div>
      <span className="mock-money shrink-0 self-center text-[14px] font-semibold text-foreground">{total}</span>
    </div>
  )

  const checkoutRows = [
    { key: "deposit.checkout_visit_cost" as const, amount: VISIT_PREPAYMENT_DEMO.total, note: null },
    { key: "deposit.checkout_deposit_received" as const, amount: -VISIT_PREPAYMENT_DEMO.prepayment, note: receivedOn },
    { key: "deposit.checkout_balance_due" as const, amount: VISIT_PREPAYMENT_DEMO.balanceDue, note: null },
  ]

  return (
    <figure className={cn("mock-surface-elevated-shadow overflow-hidden rounded-[24px] border border-border bg-card p-4 sm:p-5", className)}>
      <p className="sr-only">{labels.summary}</p>

      <div
        role="tablist"
        aria-label={labels.tablist}
        className="relative mx-auto grid w-full max-w-[360px] grid-cols-2 rounded-full bg-secondary p-1"
      >
        <span
          aria-hidden="true"
          className={cn(
            "mock-control-shadow absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card transition-transform duration-200 ease-out motion-reduce:transition-none",
            tab === "at" && "translate-x-full",
          )}
        />
        {TABS.map((id, index) => (
          <button
            key={id}
            ref={element => { tabRefs.current[index] = element }}
            id={`${baseId}-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`${baseId}-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={event => onKeyDown(event, index)}
            className={cn(
              "relative z-10 min-h-9 truncate rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
              tab === id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {id === "before" ? labels.tabBefore : labels.tabAt}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-4 grid w-full max-w-[360px] grid-cols-1">
        {TABS.map(id => {
          const active = tab === id
          return (
            <div
              key={id}
              id={`${baseId}-panel-${id}`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${id}`}
              aria-hidden={!active}
              inert={!active}
              // The active panel is a tab stop, so Tab from the tab list lands on the example.
              tabIndex={active ? 0 : -1}
              className={cn(
                "col-start-1 row-start-1 min-w-0 rounded-[14px] transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                active ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              {id === "before" ? (
                <>
                  <div className="mock-card-flat p-3">
                    {bookingChip}
                    {visitHeader}

                    <div className="mt-3 rounded-xl border border-border/70 bg-card px-3 py-2.5">
                      <p className="text-[12px] font-semibold text-foreground">
                        {appLabel(locale, "deposit_rules.online_title")}
                      </p>
                      <p className="mock-money mt-1 text-[12.5px] text-muted-foreground">
                        {appLabel(locale, "deposit_rules.example", { total, amount: prepayment })}
                        <span className="text-muted-foreground"> · {VISIT_PREPAYMENT_RULE_PERCENT}%</span>
                      </p>
                      <p className="mt-2 inline-flex rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {appLabel(locale, "deposit_rules.new")}
                      </p>
                    </div>

                    <p className="mock-money mt-3 flex items-start gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-[12.5px] font-semibold text-emerald-800 dark:text-emerald-400">
                      <CalendarCheck className="mt-px size-4 shrink-0" aria-hidden="true" />
                      <span>{labels.status}</span>
                    </p>
                  </div>

                  {/* A different client, not this booking: kept outside the confirmed card. */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-dashed border-border px-3 py-2">
                    <span className="text-[12px] text-muted-foreground">{labels.waiveHint}</span>
                    <span className="inline-flex min-h-8 items-center gap-1.5 text-[12.5px] font-semibold text-brand-600">
                      <Check className="size-3.5" aria-hidden="true" />
                      {appLabel(locale, "deposit_rules.waive_confirm_btn")}
                    </span>
                  </div>
                  <p className="mt-2 px-1 text-[11.5px] leading-snug text-muted-foreground">{labels.marketNote}</p>
                </>
              ) : (
                <div className="mock-card-flat p-3">
                  {bookingChip}
                  {visitHeader}
                  <dl className="mt-3 space-y-1.5 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-[12.5px]">
                    {checkoutRows.map((row, index) => {
                      const isTotal = index === checkoutRows.length - 1
                      return (
                        <div
                          key={row.key}
                          className={cn(
                            "flex items-baseline justify-between gap-3",
                            isTotal && "border-t border-border/70 pt-1.5 font-semibold text-foreground",
                          )}
                        >
                          <dt className={cn("min-w-0", !isTotal && "text-muted-foreground")}>
                            {appLabel(locale, row.key)}
                            {row.note && <span className="text-muted-foreground"> · {row.note}</span>}
                          </dt>
                          <dd
                            className={cn(
                              "mock-money shrink-0",
                              index === 1 && "text-emerald-800 dark:text-emerald-400",
                              isTotal && "text-[15px]",
                            )}
                          >
                            {formatAmount(row.amount, locale)}
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 rounded-[6px] bg-emerald-500/10 px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-emerald-800 dark:text-emerald-400">
                      <Wallet className="size-[11px]" strokeWidth={2.25} aria-hidden="true" />
                      {prepayment}
                    </span>
                    {/* Picture of the app's action, not a control: the hero demo is the interactive one. */}
                    <span className="inline-flex min-h-9 min-w-[96px] items-center justify-center gap-1.5 rounded-full bg-emerald-500/12 px-4 text-[13px] font-semibold text-emerald-800 dark:text-emerald-400">
                      <Banknote className="size-4 shrink-0" aria-hidden="true" />
                      {appLabel(locale, "visit_detail.mark_as_paid")}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <figcaption className="mt-4 text-center text-[12px] font-medium text-subtle-text">{labels.caption}</figcaption>
    </figure>
  )
}
