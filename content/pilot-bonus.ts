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
   * Inclusive ISO dates, Europe/Kyiv calendar days.
   */
  window: {
    /** First day the request link shows. */
    requestFrom: "2026-12-05",
    /** Last day the request link shows (or earlier, once the codes run out). */
    requestUntil: "2027-03-31",
    /** Last day an issued code works in Paddle Checkout. */
    applyUntil: "2027-04-30",
  },
  /**
   * Paddle `expires_at` for every issued code: the start of the day after
   * `applyUntil` in Kyiv (00:00 EEST = UTC+3), written in UTC. Closing
   * requests never touches it, so codes already issued keep working to the end
   * of `applyUntil`.
   */
  paddleExpiresAt: "2027-04-30T21:00:00Z",
} as const

/** Calendar day in Kyiv as `YYYY-MM-DD`, whatever the build machine's time zone. */
export function kyivDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Kyiv",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

/** True from `requestFrom` to `requestUntil` inclusive, Kyiv calendar days. */
export function isRequestWindowOpen(now: Date = new Date()): boolean {
  const today = kyivDay(now)
  return PILOT_BONUS.window.requestFrom <= today && today <= PILOT_BONUS.window.requestUntil
}

/**
 * Build-time publication gate for the request block. The offer tells people to
 * enter a code in Paddle Checkout, so it never shows while paid checkout is
 * off. It also shows only inside the request window and while codes remain:
 * set `NEXT_PUBLIC_PILOT_BONUS_CODES_EXHAUSTED=true` once the issue log
 * reaches the cap. The page is static, so it opens and closes on rebuild —
 * the block appears with the first build on or after `requestFrom`; schedule a
 * rebuild at 00:00 Kyiv on the day after `requestUntil`. Hiding the block does not touch codes already issued.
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
  return {
    discount: new Intl.NumberFormat(locale, { style: "percent" }).format(
      PILOT_BONUS.discountPercent / 100,
    ),
    trialDays: PILOT_BONUS.trialDays,
    requestFrom: formatWindowDate(PILOT_BONUS.window.requestFrom, locale),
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
