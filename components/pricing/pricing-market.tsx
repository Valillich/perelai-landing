"use client"

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { PRICING_MARKETS, PRICING_PLANS, PRICING_REVISION, isPurchaseMarket, monthlyPrice, pricingTaxMode, type PricingMarket } from "@/content/pricing"
import { detectBrowserPricingMarket } from "@/lib/pricing-market"

/** `null` until the browser has detected the country. */
const CurrentMarket = createContext<PricingMarket | null>(null)

const subscribe = () => () => {}

/**
 * The server renders the US price in the plan cards for everyone. It holds its
 * place but stays invisible until the country is known, so a visitor never sees
 * one price replaced by another. Without JavaScript the `noscript` rule shows it.
 * Until detection, and for good if the scripts never load, a native disclosure
 * lists the price of every country.
 * `checkoutLive`: a country that is still closed says so next to its price.
 */
export function PricingMarketProvider({ checkoutLive, children }: { checkoutLive: boolean; children: ReactNode }) {
  const t = useTranslations("pricing.market")
  const tPlans = useTranslations("pricing.plans")
  const market = useSyncExternalStore(subscribe, detectBrowserPricingMarket, () => null)
  const marketNotes = PRICING_MARKETS.map(code => ({
    code,
    country: t(code),
    tax: t(pricingTaxMode(code)),
    availability: checkoutLive && !isPurchaseMarket(code) ? tPlans("availability") : null,
  }))

  return (
    <CurrentMarket.Provider value={market}>
      <noscript>
        <style>{"[data-price-pending]{visibility:visible}[data-price-fallback]{grid-row-start:2}"}</style>
      </noscript>
      {/* The disclosure and all market notes share a cell to reserve their height.
          If someone starts using the disclosure before hydration, let them finish. */}
      <div
        id="plans"
        data-price-revision={PRICING_REVISION}
        className="mx-auto mb-6 grid max-w-3xl text-center text-[14px] leading-relaxed text-muted-foreground"
      >
        <details
          data-price-fallback=""
          className={`group peer col-start-1 row-start-1 self-center ${market ? "invisible open:visible focus-within:visible" : ""}`}
        >
          <summary className="mx-auto flex min-h-6 w-fit cursor-pointer list-none items-center justify-center gap-1.5 rounded font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
            {t("priceGuide")}
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="mt-3 rounded-2xl border border-border bg-card p-4 text-left sm:p-6">
            <p>{tPlans("perBusiness")}. {t("billingCountry")}</p>
            <ul role="list" className="mt-4 grid gap-4 sm:grid-cols-2">
              {marketNotes.map(({ code, country, tax, availability }) => (
                <li key={code} className="border-t border-border pt-3">
                  <p className="font-semibold text-foreground">{country}</p>
                  {PRICING_PLANS.map(plan => (
                    <p key={plan.code} className="text-foreground">
                      {plan.name} {monthlyPrice(code, plan.offerCode)} {tPlans("perMonth")}
                    </p>
                  ))}
                  <p className="mt-1">{tax}{availability ? ` ${availability}` : null}</p>
                </li>
              ))}
            </ul>
          </div>
        </details>
        {marketNotes.map(({ code, country, tax, availability }) => (
          <p
            key={code}
            data-price-pending={!market && code === "US" ? "" : undefined}
            className={`col-start-1 row-start-1 self-center text-balance ${code === market ? "peer-open:invisible peer-focus-within:invisible" : "invisible"}`}
          >
            {country} {tax} {t("billingCountry")}{availability ? ` ${availability}` : null}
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
