import uiStrings from "@/data/app-ui-strings.generated.json"
import type { AppLocale } from "@/i18n/locales"
import { VISIT_PREPAYMENT_DEMO } from "@/lib/launch-demo-fixture"

/**
 * Product strings the `#prepayments` mock (`MockVisitPrepaymentFlow`) renders
 * as visible text, exactly as the app shows them: the online-booking rule
 * (`DepositRuleFields`), the waiver action (`VisitDepositRequestSheet`) and the
 * checkout breakdown (`QuickVisitPaymentSheet`, shared with the hero demo).
 * Checked by `pnpm verify:niches` for every published locale.
 */
export const VISIT_PREPAYMENT_UI_KEYS = [
  "deposit_rules.online_title",
  "deposit_rules.new",
  "deposit_rules.example",
  "deposit_rules.waive_confirm_btn",
  "deposit.checkout_visit_cost",
  "deposit.checkout_deposit_received",
  "deposit.checkout_balance_due",
  "visit_detail.mark_as_paid",
] as const

export type VisitPrepaymentUiKey = (typeof VISIT_PREPAYMENT_UI_KEYS)[number]

export function visitPrepaymentLabel(
  locale: AppLocale,
  key: VisitPrepaymentUiKey,
  values: Record<string, string> = {},
): string {
  const bag = uiStrings.locales[locale] as Record<string, string> | undefined
  const value = bag?.[key]
  if (!value) {
    throw new Error(`Missing prepayment demo UI string for locale=${locale} key=${key}`)
  }
  return value.replace(/\{\{(\w+)\}\}/g, (match, name: string) => values[name] ?? match)
}

/** The booking rule behind the $50 prepayment: 20% of the $250 visit. */
export const VISIT_PREPAYMENT_RULE_PERCENT = Math.round(
  (VISIT_PREPAYMENT_DEMO.prepayment / VISIT_PREPAYMENT_DEMO.total) * 100,
)

/** Fixed date the example prepayment arrived (UTC), formatted per locale. */
export const VISIT_PREPAYMENT_RECEIVED_AT = Date.UTC(2026, 10, 18)
