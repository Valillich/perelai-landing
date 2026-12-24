"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { ChevronDown, Globe2 } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  PRICING_MARKETS, PRICING_REVISION, isPricingMarket, monthlyPrice, pricingCurrency,
  type PricingMarket, type PRICING_PLANS,
} from "@/content/pricing"
import type { PublishedLocale } from "@/i18n/locales"
import { chooseDisplayMarket, detectBrowserMarket, localePrimaryMarket } from "@/lib/region"

const CurrentMarket = createContext<PricingMarket | null>(null)

export function PricingMarketPicker({ locale, children }: { locale: PublishedLocale; children: ReactNode }) {
  const t = useTranslations("pricing.market")
  const [country, setCountry] = useState(() => localePrimaryMarket(locale))
  useEffect(() => {
    setCountry(detectBrowserMarket(locale))
  }, [locale])
  // Other markets exist for demo content. Don't invent a local subscription for them.
  const market = isPricingMarket(country) ? country : null

  return (
    <CurrentMarket.Provider value={market}>
      <div id="plans" data-price-revision={PRICING_REVISION} className="mb-6 flex justify-center">
        <label className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm font-medium">
          {t("label")}
          <span className="relative inline-flex max-w-full items-center">
            <Globe2 aria-hidden className="pointer-events-none absolute left-4 size-4 text-brand-600" />
            <select
              className="h-11 max-w-full cursor-pointer appearance-none rounded-full border border-border bg-card px-10 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              value={market ?? ""}
              onChange={event => {
                const value = event.currentTarget.value
                if (value === "auto" || isPricingMarket(value)) setCountry(chooseDisplayMarket(value, locale))
              }}
            >
              {!market && <option value="" disabled>{t("choose")}</option>}
              {PRICING_MARKETS.map(code => (
                <option key={code} value={code}>{t(code)} · {pricingCurrency(code)}</option>
              ))}
              <option value="auto">{t("auto")}</option>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 size-4" />
          </span>
        </label>
      </div>
      {children}
    </CurrentMarket.Provider>
  )
}

export function MonthlyAmount({ offer }: { offer: (typeof PRICING_PLANS)[number]["offerCode"] }) {
  const market = useContext(CurrentMarket)
  const t = useTranslations("pricing.market")
  return (
    <span aria-live="polite" aria-atomic="true" className="font-bold leading-none tracking-tight">
      {market ? (
        <span className="text-[42px]">{monthlyPrice(market, offer)}</span>
      ) : (
        <span className="grid gap-2 text-base">
          {PRICING_MARKETS.map(code => (
            <span key={code}>{t(code)} · {monthlyPrice(code, offer)}</span>
          ))}
        </span>
      )}
    </span>
  )
}
