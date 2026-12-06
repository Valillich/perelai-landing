"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  detectBrowserMarket,
  formatCurrency,
  localePrimaryMarket,
  type SupportedMarket,
} from "@/lib/region"

interface RegionCurrencyProps {
  amount: number
  locale: string
  className?: string
  /** Optional transform after currency formatting (e.g. prefix `~`). */
  format?: (formatted: string, market: SupportedMarket) => string
}

const FixedMarketContext = createContext<SupportedMarket | null>(null)

/**
 * Pins every `RegionCurrency` inside to one market, skipping browser
 * detection. Used where several mocks must show one example currency side by
 * side: the homepage story (next to the fixed-USD cash drawer) and `/install`.
 */
export function FixedMarket({ market, children }: { market: SupportedMarket; children: ReactNode }) {
  return <FixedMarketContext.Provider value={market}>{children}</FixedMarketContext.Provider>
}

/** The market pinned by an enclosing `FixedMarket`, or `null`. */
export function useFixedMarket(): SupportedMarket | null {
  return useContext(FixedMarketContext)
}

/**
 * Server-safe initial paint uses the locale primary market; client updates
 * after mount so SSG HTML stays region-identical (LP5 / LP5b). Inside
 * `FixedMarket` the pinned market is used from the first paint.
 */
export function RegionCurrency({ amount, locale, className, format }: RegionCurrencyProps) {
  const fixedMarket = useContext(FixedMarketContext)
  const [detectedMarket, setMarket] = useState<SupportedMarket>(() => localePrimaryMarket(locale))

  useEffect(() => {
    if (fixedMarket) return
    setMarket(detectBrowserMarket(locale))
  }, [locale, fixedMarket])

  const market = fixedMarket ?? detectedMarket
  const formatted = formatCurrency(amount, market)

  return <span className={className}>{format ? format(formatted, market) : formatted}</span>
}
