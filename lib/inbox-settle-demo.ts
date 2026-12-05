import uiStrings from "@/data/app-ui-strings.generated.json"
import type { AppLocale } from "@/i18n/locales"

/**
 * Product strings the hero Inbox demo (`MockInboxSettleDemo`) and `#how`
 * render as visible text, exactly as the app shows them (`SwipeableGhostCard`
 * pill, `QuickVisitPaymentSheet` deposit summary, `InboxSheet` empty state).
 * Checked by `pnpm verify:niches` against `app-ui-strings.generated.json` for
 * every published locale. Kept outside the client component so server
 * components can read the same labels.
 */
export const INBOX_SETTLE_UI_KEYS = [
  "inbox.title",
  "inbox.unpaid_follow_ups",
  "inbox.mark_all_paid",
  "inbox.empty_caught_up",
  "visit_detail.mark_as_paid",
  "deposit.checkout_visit_cost",
  "deposit.checkout_deposit_received",
  "deposit.checkout_balance_due",
] as const

export type InboxSettleUiKey = (typeof INBOX_SETTLE_UI_KEYS)[number]

export function inboxSettleLabel(locale: AppLocale, key: InboxSettleUiKey): string {
  const bag = uiStrings.locales[locale] as Record<string, string> | undefined
  const value = bag?.[key]
  if (!value) {
    throw new Error(`Missing inbox demo UI string for locale=${locale} key=${key}`)
  }
  return value
}
