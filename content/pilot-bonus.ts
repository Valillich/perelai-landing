import { isPaidSubscriptionsLive } from "@/lib/pricing-release"

/**
 * CF-15 pilot bonus (docs/commercial-policy.md) — the single source for every
 * number the `/install` block shows. Locales carry placeholders only.
 *
 * Codes are issued by hand on request: each one is created in Paddle with
 * `usage_limit = 1` and sent in a one-off reply (template in CF-15). There is
 * no public code anywhere on the site.
 *
 * Owner parameters 2026-12-05 are provisional until the Paddle Sandbox test:
 * re-check percent, billing periods and the issued-code limit against a real
 * Paddle discount before turning the flag on.
 */
export const PILOT_BONUS = {
  /** Percent off the standard monthly base price. */
  discountPercent: 25,
  /** Number of discounted billing periods: only the first paid month. */
  discountedMonths: 1,
  /** The cardless STUDIO trial that comes before the first paid month (CF-05). */
  trialDays: 21,
  /**
   * How many individual codes we issue during the pilot, counted by us in the
   * issue log — the cap we actually control. Not participants or places.
   */
  issuedCodeLimit: 20,
  /** Paddle `usage_limit` on each individual code: one subscription. */
  usageLimitPerCode: 1,
  /**
   * The one request and use window, shown in every locale (owner decision
   * 2026-12-06): a business sees the same terms whatever the page language.
   * Inclusive ISO dates, UTC calendar days: one boundary for every country,
   * the same clock Paddle uses for `expires_at` (owner decision 2026-12-06).
   */
  window: {
    // The first request day is the launch day, set at build time: see
    // `pilotRequestFrom()` (owner decision 2026-12-06: never a date before
    // requests were actually possible).
    /** Last day the request link shows (or earlier, once the codes run out). */
    requestUntil: "2027-03-31",
    /** Last day an issued code works in Paddle Checkout. */
    applyUntil: "2027-04-30",
  },
  /**
   * Paddle `expires_at` for every issued code: 00:00 UTC on the day after
   * `applyUntil`. Closing requests never touches it, so codes already issued
   * keep working to the end of `applyUntil`.
   */
  paddleExpiresAt: "2027-05-01T00:00:00Z",
} as const

/** UTC calendar day as `YYYY-MM-DD`, whatever the build machine's time zone. */
export function utcDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

/**
 * The first day of the request window: the UTC day the block first goes live,
 * from `NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM` (`YYYY-MM-DD`). Set it once in
 * the launch build to that build's UTC day and keep it on later rebuilds; never
 * set a day before requests were really possible. Missing, malformed or after
 * `requestUntil` → `null`, and the block stays off.
 */
export function pilotRequestFrom(): string | null {
  const value = process.env.NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM?.trim() ?? ""
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || utcDay(parsed) !== value) return null
  return value <= PILOT_BONUS.window.requestUntil ? value : null
}

/** True from the launch day to `requestUntil` inclusive, UTC calendar days. */
export function isRequestWindowOpen(now: Date = new Date()): boolean {
  const requestFrom = pilotRequestFrom()
  if (!requestFrom) return false
  const today = utcDay(now)
  return requestFrom <= today && today <= PILOT_BONUS.window.requestUntil
}

/**
 * Build-time publication gate for the request block. The offer tells people to
 * enter a code in Paddle Checkout, so it never shows while paid checkout is
 * off. It also shows only inside the request window and while codes remain:
 * set `NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED=true` once the issue log
 * reaches the cap. The page is static, so it opens and closes on rebuild — the
 * launch build sets `NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM` to its own UTC day;
 * schedule a rebuild at 00:00 UTC on the day after `requestUntil`. Hiding the
 * block does not touch codes already issued.
 *
 * Turn on only after legal 2026-12-05.1 is live everywhere and the Sandbox
 * purchase with a test code has passed.
 */
export function isPilotBonusLive(now: Date = new Date()): boolean {
  return (
    process.env.NEXT_PUBLIC_PILOT_BONUS_LIVE === "true" &&
    isPaidSubscriptionsLive() &&
    process.env.NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED !== "true" &&
    isRequestWindowOpen(now)
  )
}

/**
 * ICU values for `devices.pilotBonus.*`. Percent and dates only: no locale shows
 * money amounts, Paddle Checkout shows them before payment (owner decision
 * 2026-12-06); the standard prices stay on `/pricing`.
 */
export function getPilotBonusValues(locale: string) {
  const requestFrom = pilotRequestFrom()
  if (!requestFrom) throw new Error("NEXT_PUBLIC_PILOT_BONUS_REQUESTS_FROM must be the launch day (YYYY-MM-DD)")
  return {
    discount: new Intl.NumberFormat(locale, { style: "percent" }).format(
      PILOT_BONUS.discountPercent / 100,
    ),
    trialDays: PILOT_BONUS.trialDays,
    requestFrom: formatWindowDate(requestFrom, locale),
    requestUntil: formatWindowDate(PILOT_BONUS.window.requestUntil, locale),
    applyUntil: formatWindowDate(PILOT_BONUS.window.applyUntil, locale),
  }
}

/** "1 січня 2027 року" style: a calendar day, independent of the server's time zone. */
function formatWindowDate(isoDay: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`))
}
