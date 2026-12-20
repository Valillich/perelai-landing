"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { HeroDemo } from "@/components/homepage/hero-demo"
import { MockCalendarScreen } from "@/components/mock/MockCalendarScreen"
import { MockFinanceScreen } from "@/components/mock/MockFinanceScreen"
import { MockInboxSettleDemo, type InboxDemoVisit } from "@/components/mock/MockInboxSettleDemo"
import { ScrollEdges } from "@/components/scroll-edges"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { cn } from "@/lib/cn"
import type { AppScreenDataset } from "@/lib/app-screen-mock"

interface HeroShowcaseProps {
  dataset: AppScreenDataset
  labels: {
    ariaLabel: string
    calendarTab: string
    financeTab: string
    pending: string
    caption: string
    categoryColor: string
    categoryStyling: string
    openOrders: string
    /** Hero Inbox demo (DC1). */
    inboxReplay: string
    inboxSummary: string
    calendarUnpaid: string
  }
  inboxVisits: readonly InboxDemoVisit[]
}

/** Keep the selected screen and its state until the visitor switches screens. */
export function HeroShowcase({ dataset, labels, inboxVisits }: HeroShowcaseProps) {
  const [index, setIndex] = useState(0)
  const [calendarCompleted, setCalendarCompleted] = useState(false)
  // The Calendar press hint stops for good after the first press.
  const [calendarPressed, setCalendarPressed] = useState(false)
  const calendarControl = useRef<HTMLButtonElement>(null)
  const shouldMoveCalendarFocus = useRef(false)
  const prefersReducedMotion = useReducedMotion()
  // The badge and the button use the app's own word (FC2/FC12: Paid = settled).
  const paidLabel = inboxSettleLabel(dataset.locale, "visit_detail.mark_as_paid")

  useEffect(() => {
    if (!shouldMoveCalendarFocus.current) return
    shouldMoveCalendarFocus.current = false
    calendarControl.current?.focus({ preventScroll: true })
  }, [calendarCompleted])

  const screens = [
    { key: "inbox", tab: inboxSettleLabel(dataset.locale, "inbox.title") },
    { key: "calendar", tab: labels.calendarTab },
    { key: "finance", tab: labels.financeTab },
  ] as const

  return (
    <div role="group" aria-label={labels.ariaLabel} className="relative">
      {/* The demo label sits on the frame's top edge so it costs no height. */}
      <span
        aria-hidden="true"
        className="absolute left-4 top-0 z-10 -translate-y-1/2 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium leading-4 text-muted-foreground"
      >
        {labels.caption}
      </span>
      <figure className="overflow-hidden rounded-[24px] border border-border bg-card/40 p-2.5 shadow-[0_24px_60px_-20px_rgba(var(--brand-600-rgb),0.3)] sm:p-4">
        <figcaption className="mx-auto mb-3 mt-2 max-w-[360px] sm:mt-0">
          <div className="flex min-w-0 rounded-2xl bg-secondary p-1">
            <ScrollEdges className="flex w-full min-w-0 items-stretch gap-1 overflow-x-auto rounded-xl">
              {screens.map((screen, screenIndex) => (
                <button
                  key={screen.key}
                  type="button"
                  onClick={() => setIndex(screenIndex)}
                  aria-current={screenIndex === index}
                  className={cn(
                    "min-h-9 flex-auto rounded-xl px-1.5 py-1 text-[12px] font-semibold leading-tight transition-colors sm:px-2 sm:text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600",
                    screenIndex === index
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {screen.tab}
                </button>
              ))}
            </ScrollEdges>
          </div>
        </figcaption>
        <p className="sr-only">
          {labels.ariaLabel}: {screens.map((screen) => screen.tab).join(", ")} — {labels.caption}
        </p>
        {/* Keep demo state mounted. Only the visible screen sets the frame height. */}
        <div>
          {screens.map((screen, screenIndex) => {
            const isActive = screenIndex === index

            return (
              <motion.div
                key={screen.key}
                hidden={!isActive}
                initial={false}
                animate={{
                  // Slide only — fading glass mocks flashes the shell underlay on iOS.
                  x: prefersReducedMotion || isActive ? 0 : screenIndex < index ? -28 : 28,
                }}
                transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                inert={!isActive}
                aria-hidden={!isActive}
              >
                {screen.key === "inbox" ? (
                  <MockInboxSettleDemo
                    variant="hero"
                    headerAction={dataset.locale === "en" && process.env.NEXT_PUBLIC_HERO_DEMO_ENABLED !== "false" && <HeroDemo />}
                    cue={isActive}
                    locale={dataset.locale}
                    visits={inboxVisits}
                    labels={{ replay: labels.inboxReplay, summary: labels.inboxSummary }}
                  />
                ) : screen.key === "calendar" ? (
                  <MockCalendarScreen
                    dataset={dataset}
                    paidLabel={paidLabel}
                    pendingLabel={labels.pending}
                    completionDemo={{
                      completed: calendarCompleted,
                      onToggle: (event) => {
                        shouldMoveCalendarFocus.current = document.activeElement === event.currentTarget
                        setCalendarPressed(true)
                        setCalendarCompleted((completed) => !completed)
                      },
                      buttonRef: calendarControl,
                      payLabel: paidLabel,
                      unpaidLabel: labels.calendarUnpaid,
                      replayLabel: labels.inboxReplay,
                      cue: isActive && !calendarPressed,
                    }}
                  />
                ) : (
                  <MockFinanceScreen
                    dataset={dataset}
                    categoryLabels={{
                      color: labels.categoryColor,
                      styling: labels.categoryStyling,
                    }}
                    openOrdersLabel={labels.openOrders}
                  />
                )}
              </motion.div>
            )
          })}
        </div>
      </figure>
    </div>
  )
}

