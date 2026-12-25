import catalog from "@/data/commercial-offers.generated.json"
import prices from "@/data/regional-prices.v1.json"

// CF-17, generated from the app by `pnpm generate:commercial`. Display only: the app owns
// eligibility and the checkout amount.
export const PRICING_REVISION = prices.revision
export type PricingMarket = keyof typeof prices.markets
export const PRICING_MARKETS = Object.keys(prices.markets) as PricingMarket[]

/**
 * Countries whose businesses can buy a subscription. Keep equal to `BILLING_PURCHASE_COUNTRIES`
 * of the app. Ukraine waits for a Ukrainian acquirer (owner decision 2026-12-25).
 */
const PURCHASE_MARKETS: readonly PricingMarket[] = ["US", "CA", "AU"]

export function isPurchaseMarket(code: PricingMarket) {
  return PURCHASE_MARKETS.includes(code)
}

export function isPricingMarket(code: string): code is PricingMarket {
  return Object.hasOwn(prices.markets, code)
}

export function pricingCurrency(code: PricingMarket) {
  return prices.markets[code].currency
}

/** Whether tax is part of the listed price or comes on top of it. */
export function pricingTaxMode(code: PricingMarket) {
  return prices.markets[code].taxMode as "ADDED" | "INCLUDED"
}

export function monthlyPrice(market: PricingMarket, offer: "SOLO_MONTHLY" | "STUDIO_MONTHLY") {
  const amount = prices.markets[market][offer] / 100
  switch (market) {
    case "US": return `$${amount}`
    case "CA": return `CA$${amount}`
    case "AU": return `A$${amount}`
    case "UA": return `${amount} ₴`
  }
}

export const PRICING_CAPABILITY_KEYS = [
  "calendar",
  "booking",
  "clients",
  "payments",
  "prepayments",
  "packages",
  "cashDrawer",
  "orders",
  "inbox",
  "finance",
  "insights",
] as const

export type PricingCapabilityKey = (typeof PRICING_CAPABILITY_KEYS)[number]

// Public display facts from the app's provider-neutral billing catalog.
// Informational while checkout remains disabled in the app.
export const PRICING_PLANS = catalog.offers
  .filter(offer => offer.publicStatus === "VISIBLE")
  .map(offer => ({
    code: offer.planCode.toLowerCase() as "solo" | "studio",
    name: offer.planCode,
    offerCode: offer.offerCode as "SOLO_MONTHLY" | "STUDIO_MONTHLY",
    monthlyUsd: offer.canonicalAmountMinor / 100,
    performerLimit: offer.performerLimit,
  }))
