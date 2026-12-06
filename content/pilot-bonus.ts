import { PRICING_PLANS } from "@/content/pricing"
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
   * Request and use window, shown only in the Ukrainian block (`uk`), where
   * public discount advertising must name start and end dates. Provisional
   * until the owner confirms them; Paddle `expires_at` on each code must
   * match `applyUntil`. Inclusive ISO dates (Europe/Kyiv calendar days).
   */
  ukraineWindow: {
    requestFrom: "2027-01-01",
    requestUntil: "2027-03-31",
    applyUntil: "2027-04-30",
  },
} as const

/**
 * Build-time publication flag. The offer tells people to enter a code in
 * Paddle Checkout, so it never shows while paid checkout itself is off.
 * Turn on only after legal 2026-12-05.1 is live everywhere and the Sandbox
 * purchase with a test code has passed; static pages pick it up on rebuild.
 */
export function isPilotBonusLive(): boolean {
  return process.env.NEXT_PUBLIC_PILOT_BONUS_LIVE === "true" && isPaidSubscriptionsLive()
}

/** Discounted first-month amount in USD cents, rounded to the cent. */
export function discountedMinor(standardMinor: number): number {
  return Math.round((standardMinor * (100 - PILOT_BONUS.discountPercent)) / 100)
}

/** Same notation as `/pricing` (`$19`), with cents only when there are any. */
export function formatUsd(minor: number): string {
  const whole = minor % 100 === 0
  return `$${whole ? minor / 100 : (minor / 100).toFixed(2)}`
}

function planMinor(code: "solo" | "studio"): number {
  const plan = PRICING_PLANS.find((candidate) => candidate.code === code)
  if (!plan) throw new Error(`Missing ${code} plan in the commercial catalog`)
  return Math.round(plan.monthlyUsd * 100)
}

/** ICU values for `devices.pilotBonus.*`, derived from the catalog and CF-15. */
export function getPilotBonusValues(locale: string) {
  const solo = planMinor("solo")
  const studio = planMinor("studio")
  return {
    discount: new Intl.NumberFormat(locale, { style: "percent" }).format(
      PILOT_BONUS.discountPercent / 100,
    ),
    trialDays: PILOT_BONUS.trialDays,
    soloFirstMonth: formatUsd(discountedMinor(solo)),
    studioFirstMonth: formatUsd(discountedMinor(studio)),
    soloPrice: formatUsd(solo),
    studioPrice: formatUsd(studio),
    requestFrom: formatWindowDate(PILOT_BONUS.ukraineWindow.requestFrom, locale),
    requestUntil: formatWindowDate(PILOT_BONUS.ukraineWindow.requestUntil, locale),
    applyUntil: formatWindowDate(PILOT_BONUS.ukraineWindow.applyUntil, locale),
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
