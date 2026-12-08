"use client"

import { useState } from "react"
import { MockInboxSettleDemo, type InboxDemoVisit } from "@/components/mock/MockInboxSettleDemo"
import type { AppLocale } from "@/i18n/locales"

interface InstallDemoProps {
  locale: AppLocale
  visit: InboxDemoVisit
  /** Resolved on the server, amounts and the Paid word already filled in. */
  labels: {
    title: string
    body: string
    doneTitle: string
    doneBody: string
    replay: string
    caption: string
  }
}

/**
 * The `/install` first-screen task: one visit to mark as Paid. Once it is
 * paid, the task gives way to what was recorded; "Show again" brings the task
 * back. The text is a polite live region, so the change is announced.
 */
export function InstallDemo({ locale, visit, labels }: InstallDemoProps) {
  const [settled, setSettled] = useState(false)

  return (
    <div className="rounded-[24px] border border-border bg-card/40 p-4 shadow-[0_24px_60px_-20px_rgba(var(--brand-600-rgb),0.3)] sm:p-5">
      <div aria-live="polite" className="mb-4 rounded-2xl bg-brand-600/[0.06] px-4 py-3">
        <h2 className="text-[15px] font-semibold leading-snug text-foreground">
          {settled ? labels.doneTitle : labels.title}
        </h2>
        <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
          {settled ? labels.doneBody : labels.body}
        </p>
      </div>
      <MockInboxSettleDemo
        cue
        locale={locale}
        visits={[visit]}
        labels={{ replay: labels.replay }}
        onSettledChange={setSettled}
      />
      <p className="mt-3 text-center text-[12px] font-medium text-subtle-text">{labels.caption}</p>
    </div>
  )
}
