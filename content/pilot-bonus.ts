import { PRICING_PLANS } from "@/content/pricing"
import { isPaidSubscriptionsLive } from "@/lib/pricing-release"

/**
 * CF-15 pilot bonus (docs/commercial-policy.md) — the single source for every
 * number the `/install` block shows. Locales carry placeholders only.
 *
 * Owner parameters 2026-12-05 are provisional until the Paddle Sandbox test:
 * re-check percent, billing periods, redemption cap and the code itself
 * against the real Paddle discount before turning the flag on.
 */
export const PILOT_BONUS = {
  /** Percent off the standard monthly base price. */
  discountPercent: 25,
  /** Number of discounted billing periods: only the first paid month. */
  discountedMonths: 1,
  /** The cardless STUDIO trial that comes before the first paid month (CF-05). */
  trialDays: 21,
  /** Paddle `usage_limit`: redemptions, not participants or places. */
  redemptionLimit: 20,
  /**
   * PLACEHOLDER — the Paddle discount code is not created yet. Replace with
   * the code verified in the Sandbox purchase before publication.
   */
  code: "PILOT25",
} as const

/**
 * Build-time publication flag. The offer tells people to enter the code in
 * Paddle Checkout, so it never shows while paid checkout itself is off.
 * Turn on only after legal 2026-12-05.1 is live everywhere and the Sandbox
 * purchase with the code has passed; static pages pick it up on rebuild.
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
    redemptionLimit: PILOT_BONUS.redemptionLimit,
    code: PILOT_BONUS.code,
  }
}
