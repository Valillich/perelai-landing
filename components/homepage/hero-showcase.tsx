"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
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

/** All screens share one grid cell so manual switching preserves the layout. */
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
    <div role="group" aria-roledescription="carousel" aria-label={labels.ariaLabel}>
      <figure className="overflow-hidden rounded-[24px] border border-border bg-card/40 p-3 shadow-[0_24px_60px_-20px_rgba(var(--brand-600-rgb),0.3)] sm:p-4">
        <p className="sr-only">
          {labels.ariaLabel}: {screens.map((screen) => screen.tab).join(", ")} — {labels.caption}
        </p>
        <div className="grid grid-cols-1">
          {screens.map((screen, screenIndex) => {
            const isActive = screenIndex === index

            return (
              <motion.div
                key={screen.key}
                // A child can override visibility, so hide the whole layer while
                // keeping its grid height and the demo state.
                className={cn("col-start-1 row-start-1", !isActive && "invisible opacity-0")}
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

        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 max-w-full rounded-full bg-secondary p-1">
            <ScrollEdges className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-full">
              {screens.map((screen, screenIndex) => (
                <button
                  key={screen.key}
                  type="button"
                  onClick={() => setIndex(screenIndex)}
                  aria-current={screenIndex === index}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-full px-2 py-1.5 text-[12px] font-semibold transition-colors sm:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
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

          <span className="text-[12px] font-medium text-subtle-text">{labels.caption}</span>
        </figcaption>
      </figure>
    </div>
  )
}

