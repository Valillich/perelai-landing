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

/** How long each screen stays before the preview moves on. */
export const ROTATE_MS = 7000

/**
 * The Inbox screen is the one with an action to understand (read the balance,
 * then press Paid), so it stays longer before the first move.
 */
export const FIRST_SCREEN_MS = 12000

/**
 * The Hero product preview: Inbox, Calendar and Finance in one grid cell, so
 * switching never shifts layout. The screens advance on their own until the
 * visitor takes over: picking a tab or pressing any control inside a mock
 * (Paid, Show again, mark all) stops it for good. Mouse hover and keyboard
 * focus inside pause it, and reduced motion never starts it (WCAG 2.2.2).
 */
export function HeroShowcase({ dataset, labels, inboxVisits }: HeroShowcaseProps) {
  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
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

  const rotating = !stopped && !hovered && !focused && !prefersReducedMotion
  useEffect(() => {
    if (!rotating) return
    const dwell = index === 0 ? FIRST_SCREEN_MS : ROTATE_MS
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % screens.length), dwell)
    return () => window.clearTimeout(timer)
  }, [rotating, index, screens.length])

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={labels.ariaLabel}
      className="relative"
      // A finger on the preview means the visitor is trying it: stop for good.
      onPointerDown={(event) => event.pointerType === "touch" && setStopped(true)}
      // Mouse only: on touch a tap would leave the preview "hovered" for good.
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      {/* Phones: the demo label sits on the frame's top edge so it costs no height. */}
      <span
        aria-hidden="true"
        className="absolute left-4 top-0 z-10 -translate-y-1/2 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium leading-4 text-muted-foreground sm:hidden"
      >
        {labels.caption}
      </span>
      <figure className="overflow-hidden rounded-[24px] border border-border bg-card/40 p-2.5 shadow-[0_24px_60px_-20px_rgba(var(--brand-600-rgb),0.3)] sm:p-4">
        <p className="sr-only">
          {labels.ariaLabel}: {screens.map((screen) => screen.tab).join(", ")} — {labels.caption}
        </p>
        {/* Any press on a control inside a mock means the visitor is trying it: stop advancing. */}
        <div
          className="grid grid-cols-1"
          onClickCapture={(event) => {
            if ((event.target as Element).closest("button")) setStopped(true)
          }}
        >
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
                    compact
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
                  onClick={() => {
                    setIndex(screenIndex)
                    setStopped(true)
                  }}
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

          <span className="hidden text-[12px] font-medium text-subtle-text sm:inline">{labels.caption}</span>
        </figcaption>
      </figure>
    </div>
  )
}

