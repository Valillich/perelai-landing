"use client"

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { PRICING_MARKETS, PRICING_REVISION, isPurchaseMarket, monthlyPrice, pricingTaxMode, type PricingMarket, type PRICING_PLANS } from "@/content/pricing"
import { detectBrowserPricingMarket } from "@/lib/pricing-market"

/** `null` until the browser has detected the country. */
const CurrentMarket = createContext<PricingMarket | null>(null)

const subscribe = () => () => {}

/**
 * The server renders the US price for everyone. It holds its place but stays
 * invisible until the country is known, so a visitor never sees one price
 * replaced by another. Without JavaScript the `noscript` rule shows it.
 * `checkoutLive`: a country that is still closed says so next to its price.
 */
export function PricingMarketProvider({ checkoutLive, children }: { checkoutLive: boolean; children: ReactNode }) {
  const t = useTranslations("pricing.market")
  const tPlans = useTranslations("pricing.plans")
  const market = useSyncExternalStore(subscribe, detectBrowserPricingMarket, () => null)

  return (
    <CurrentMarket.Provider value={market}>
      <noscript>
        <style>{"[data-price-pending]{visibility:visible}"}</style>
      </noscript>
      {/* All notes share one grid cell: the longest sets the height, so nothing moves. */}
      <div
        id="plans"
        data-price-revision={PRICING_REVISION}
        className="mx-auto mb-6 grid max-w-3xl text-center text-[14px] leading-relaxed text-muted-foreground"
      >
        {PRICING_MARKETS.map(code => (
          <p
            key={code}
            data-price-pending={!market && code === "US" ? "" : undefined}
            className={`col-start-1 row-start-1 text-balance ${code === market ? "" : "invisible"}`}
          >
            {t(code)} {t(pricingTaxMode(code))} {t("billingCountry")}
            {checkoutLive && !isPurchaseMarket(code) ? ` ${tPlans("availability")}` : null}
          </p>
        ))}
      </div>
      {children}
    </CurrentMarket.Provider>
  )
}

export function MonthlyPrice({ offer }: { offer: (typeof PRICING_PLANS)[number]["offerCode"] }) {
  const market = useContext(CurrentMarket)
  const t = useTranslations("pricing.plans")
  return (
    <p
      data-price-pending={market ? undefined : ""}
      className={`mt-8 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 ${market ? "" : "invisible"}`}
    >
      <span className="text-[42px] font-bold leading-none tracking-tight">{monthlyPrice(market ?? "US", offer)}</span>
      <span className="text-[14px] text-muted-foreground">{t("perMonth")}</span>
    </p>
  )
}
