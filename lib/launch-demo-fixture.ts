/**
 * Fixed demonstration data for POS2 homepage preview components.
 * Package, administrator access, and cash drawer session scenarios.
 * These are NOT real user data — purely illustrative marketing examples.
 */

/** Package redemption example: 3 visits total, 1 used, 2 remaining. */
export const PACKAGE_DEMO = {
  total: 3,
  used: 1,
  remaining: 2,
  unit: "visits" as const,
} as const

/** Cash drawer session closing scenario (POS2 §3C). */
export const DRAWER_DEMO = {
  /** Opening float entered by the operator. */
  opening: 100,
  /** Cash received during the session (visit payments allocated to cash). */
  cashReceived: 50,
  /** System-calculated expected amount: opening + cashReceived. */
  expected: 150,
  /** Operator's physical count at closing. */
  counted: 145,
  /** Difference: counted − expected. Negative means short. */
  difference: -5,
  /** Fixed demo currency code and symbol. */
  currency: "USD" as const,
  currencySymbol: "$",
} as const

/** Administrator workspace access example (POS2 §3B). */
export const ADMIN_DEMO = {
  role: "Administrator" as const,
  isPerformer: false,
} as const

/**
 * Visit prepayment example for the hero Inbox demo and `#how` (DC1, FC11).
 * Balance due = total − prepayment; demo currency is fixed USD.
 */
export const VISIT_PREPAYMENT_DEMO = {
  total: 250,
  prepayment: 50,
  balanceDue: 200,
  currency: "USD" as const,
  /** Visit start (UTC hour) shown on the card; formatted per locale. */
  hourUtc: 16,
} as const

/** A second visit in the Inbox example, payable in full at checkout. */
export const VISIT_WITHOUT_PREPAYMENT_DEMO = { total: 120, prepayment: 0, hourUtc: 17 } as const

/**
 * Formats a VISIT_PREPAYMENT_DEMO amount: fixed USD in US style ("$250") in
 * every locale — the same shape the hero Calendar replica uses for its USD
 * market — whole units and a Unicode minus for negatives. `locale` is kept in
 * the signature so callers stay locale-explicit if the demo currency changes.
 */
export function formatVisitPrepaymentAmount(amount: number, _locale?: string): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: VISIT_PREPAYMENT_DEMO.currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(Math.abs(amount))
  return amount < 0 ? `−${formatted}` : formatted
}

/**
 * A demo visit's start time as the Inbox card shows it ("4:00 PM", "16:00").
 * The `/install` calendar and its hint line use the same call, so the three
 * always print the same string.
 */
export function formatDemoVisitTime(locale: string, hourUtc: number, minute = 0): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 6, 15, hourUtc, minute)))
}

/** Placeholder values for strings that quote the demo amounts. */
export function visitPrepaymentValues(locale: string) {
  return {
    total: formatVisitPrepaymentAmount(VISIT_PREPAYMENT_DEMO.total, locale),
    prepayment: formatVisitPrepaymentAmount(VISIT_PREPAYMENT_DEMO.prepayment, locale),
    balance: formatVisitPrepaymentAmount(VISIT_PREPAYMENT_DEMO.balanceDue, locale),
  }
}
