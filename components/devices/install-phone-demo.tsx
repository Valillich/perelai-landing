"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Inbox, X } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { DeviceFrame } from "@/components/devices/device-frame"
import { InstallClientsScreen } from "@/components/devices/install-clients-screen"
import { InstallSettingsScreen, type InstallSettingsView } from "@/components/devices/install-settings-screen"
import { MockBottomNav, type BottomNavTabId } from "@/components/mock/MockBottomNav"
import { MockCalendarScreen } from "@/components/mock/MockCalendarScreen"
import { MockFinanceScreen } from "@/components/mock/MockFinanceScreen"
import { MockInboxSettleDemo } from "@/components/mock/MockInboxSettleDemo"
import type { AppScreenDataset } from "@/lib/app-screen-mock"
import { selectInstallDay, type DemoMonth } from "@/lib/demo-calendar"
import { cn } from "@/lib/cn"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import {
  INSTALL_DEMO_VISIT_INDEX,
  demoHint,
  installPhoneLabel,
  type InstallClientsView,
  type InstallServiceRow,
} from "@/lib/install-demo"

/** The phone's destinations: the app's bottom bar, in the app's order. */
export const INSTALL_PHONE_TABS = ["calendar", "clients", "finance", "settings"] as const satisfies readonly BottomNavTabId[]
type InstallPhoneTab = (typeof INSTALL_PHONE_TABS)[number]

interface InstallPhoneDemoProps {
  /** The `/install` day (`buildInstallDemoDataset`): the demo visit first, unpaid. */
  dataset: AppScreenDataset
  month: DemoMonth
  /** The Clients tab before the payment (`buildInstallClients`). */
  clients: InstallClientsView
  /** Settings → Services & Expenses (`buildInstallServices`). */
  services: InstallServiceRow[]
  /** Site copy, resolved on the server with the card's own time and Paid word filled in. */
  labels: {
    /** The light heading above the phone. */
    title: string
    today: string
    empty: string
    scheduled: string
    task: string
    done: string
    replay: string
    unpaid: string
  }
  className?: string
}

/** One month and one list of payments shared by all four phone tabs. */
export function InstallPhoneDemo({ dataset, month, clients, services, labels, className }: InstallPhoneDemoProps) {
  const locale = dataset.locale
  const [selected, setSelected] = useState(month.today)
  const [paidIds, setPaidIds] = useState<number[]>([])
  const todayRef = useRef<HTMLButtonElement>(null)
  // The press hint stops for good after the first press, replay included.
  const [pressed, setPressed] = useState(false)
  const [tab, setTab] = useState<InstallPhoneTab>("calendar")
  const [inboxOpen, setInboxOpen] = useState(false)
  const [settingsView, setSettingsView] = useState<InstallSettingsView>("root")
  const prefersReducedMotion = useReducedMotion()

  const calendarControl = useRef<HTMLButtonElement>(null)
  const shouldMoveCalendarFocus = useRef(false)
  const inboxButton = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const returnFocusToInbox = useRef(false)
  const servicesRow = useRef<HTMLButtonElement>(null)
  const servicesBack = useRef<HTMLButtonElement>(null)
  // Set by a press inside Settings, so leaving the tab (which resets it to the root) moves no focus.
  const moveSettingsFocus = useRef(false)

  const view = selectInstallDay(month, dataset, clients, selected, paidIds)
  const visit = view.outstanding
  const paid = paidIds.includes(selected)
  const hint = demoHint({
    paid: paidIds.includes(month.today),
    tab,
    inboxOpen,
    onDemoDay: selected === month.today,
  }, labels)
  const paidLabel = inboxSettleLabel(locale, "visit_detail.mark_as_paid")
  const inboxTitle = inboxSettleLabel(locale, "inbox.title")

  const updatePayments = (next: number[]) => {
    setPressed(true)
    setPaidIds(next)
  }

  const closeInbox = () => {
    returnFocusToInbox.current = true
    setInboxOpen(false)
  }

  useEffect(() => {
    if (!shouldMoveCalendarFocus.current) return
    shouldMoveCalendarFocus.current = false
    calendarControl.current?.focus({ preventScroll: true })
  }, [paid])

  useEffect(() => {
    if (inboxOpen) {
      sheet.current?.focus({ preventScroll: true })
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") closeInbox()
      }
      document.addEventListener("keydown", onKeyDown)
      return () => document.removeEventListener("keydown", onKeyDown)
    }
    // The calendar stops being inert in this same commit, so the button can take focus.
    if (returnFocusToInbox.current) {
      returnFocusToInbox.current = false
      inboxButton.current?.focus({ preventScroll: true })
    }
  }, [inboxOpen])

  useEffect(() => {
    if (!moveSettingsFocus.current) return
    moveSettingsFocus.current = false
    const target = settingsView === "services" ? servicesBack.current : servicesRow.current
    target?.focus({ preventScroll: true })
  }, [settingsView])

  const showSettings = (next: InstallSettingsView) => {
    moveSettingsFocus.current = true
    setSettingsView(next)
  }

  const transition = { duration: prefersReducedMotion ? 0 : 0.24, ease: [0.32, 0.72, 0, 1] as const }

  const inboxButtonNode = (
    <button
      ref={inboxButton}
      type="button"
      onClick={() => setInboxOpen(true)}
      aria-label={installPhoneLabel(locale, "calendar.open_inbox")}
      aria-haspopup="dialog"
      aria-expanded={inboxOpen}
      className="mock-control-shadow relative flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-[background-color,transform] duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:scale-95 motion-reduce:active:scale-100"
    >
      <span className="relative">
        <Inbox className="size-6" aria-hidden="true" />
        {/* A different day can still have an outstanding payment. */}
        {paidIds.length < month.inbox.length && (
          <span
            aria-hidden="true"
            data-unread-dot=""
            className="inbox-unread-pulse absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-card bg-amber-500"
          />
        )}
      </span>
    </button>
  )

  const screens: Record<InstallPhoneTab, ReactNode> = {
    calendar: (
      <MockCalendarScreen
        dataset={view.calendar}
        selection={{
          onSelect: setSelected,
          todayRef,
          todayLabel: labels.today,
          emptyLabel: labels.empty,
          packageLabel: installPhoneLabel(locale, "memberships.package_credit_applied"),
          scheduledLabel: view.scheduled ? labels.scheduled : undefined,
        }}
        paidLabel={paidLabel}
        pendingLabel={labels.unpaid}
        headerStart={inboxButtonNode}
        completionDemo={visit && {
          completed: paid,
          onToggle: (event) => {
            shouldMoveCalendarFocus.current = document.activeElement === event.currentTarget
            updatePayments(paid ? paidIds.filter((id) => id !== selected) : [...paidIds, selected])
          },
          buttonRef: calendarControl,
          payLabel: paidLabel,
          unpaidLabel: labels.unpaid,
          replayLabel: labels.replay,
          cue: !pressed && selected === month.today,
          visitIndex: INSTALL_DEMO_VISIT_INDEX,
          deposit: visit.prepayment ? {
            prepayment: visit.prepayment,
            balanceDue: paid ? 0 : visit.payment.amount,
            balanceLabel: inboxSettleLabel(locale, "deposit.checkout_balance_due"),
          } : undefined,
        }}
      />
    ),
    clients: <InstallClientsScreen locale={locale} view={view.clients} />,
    finance: <MockFinanceScreen dataset={view.finance} readable />,
    settings: (
      <InstallSettingsScreen
        locale={locale}
        view={settingsView}
        services={services}
        onOpenServices={() => showSettings("services")}
        onBack={() => showSettings("root")}
        servicesRowRef={servicesRow}
        backRef={servicesBack}
      />
    ),
  }

  return (
    <div className={cn("mx-auto w-full max-w-[360px]", className)}>
      <h2 className="mb-2.5 text-center text-[15px] font-semibold tracking-tight text-foreground">{labels.title}</h2>

      <DeviceFrame size="phone" className="h-[660px] w-full">
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-0" inert={inboxOpen}>
            {INSTALL_PHONE_TABS.map((id) => (
              <div
                key={id}
                data-phone-screen={id}
                hidden={id !== tab}
                inert={id !== tab}
                className="absolute inset-0 overflow-y-auto px-3 pb-24 pt-3 [scrollbar-width:none]"
              >
                {screens[id]}
              </div>
            ))}

            <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
              <MockBottomNav
                locale={locale}
                activeTab={tab}
                tabs={INSTALL_PHONE_TABS}
                onSelect={(next) => {
                  setTab(next as InstallPhoneTab)
                  // Settings opens at its root again once you've been elsewhere.
                  if (next !== "settings") setSettingsView("root")
                }}
              />
            </div>
          </div>

          <AnimatePresence>
            {inboxOpen && (
              <motion.div key="inbox" className="absolute inset-0 z-20">
                <motion.div
                  aria-hidden="true"
                  data-sheet-backdrop=""
                  className="absolute inset-0 bg-foreground/25"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  onClick={closeInbox}
                />
                <motion.div
                  ref={sheet}
                  role="dialog"
                  aria-label={inboxTitle}
                  tabIndex={-1}
                  className="absolute inset-x-0 bottom-0 max-h-[88%] overflow-y-auto rounded-t-[28px] border-t border-border bg-card px-4 pb-5 pt-2 shadow-[0_-12px_32px_-16px_rgba(var(--mock-shadow-rgb),0.35)] focus:outline-none"
                  initial={{ y: prefersReducedMotion ? 0 : "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: prefersReducedMotion ? 0 : "100%" }}
                  transition={transition}
                >
                  <div aria-hidden="true" className="mx-auto mb-3 h-1 w-9 rounded-full bg-border" />
                  <MockInboxSettleDemo
                    locale={locale}
                    visits={month.inbox}
                    labels={{ replay: labels.replay }}
                    paidIds={paidIds}
                    onPaidIdsChange={updatePayments}
                    headerAction={
                      <button
                        type="button"
                        onClick={closeInbox}
                        aria-label={installPhoneLabel(locale, "actions.close")}
                        className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        <X className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    }
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DeviceFrame>

      {/*
        Under the phone, as quiet as the caption after it. Both texts share one
        grid cell with invisible copies, so the space is reserved and nothing
        moves when the task gives way to the result or a tab hides the task.
      */}
      <div className="mt-3 grid text-center text-[12px] font-medium leading-[18px] text-muted-foreground">
        <p aria-hidden="true" className="invisible col-start-1 row-start-1">{labels.task}</p>
        <p aria-hidden="true" className="invisible col-start-1 row-start-1">{labels.done}</p>
        <p aria-live="polite" data-demo-hint="" className="col-start-1 row-start-1">
          {hint}
        </p>
      </div>
    </div>
  )
}
