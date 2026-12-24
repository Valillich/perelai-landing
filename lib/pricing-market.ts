import { isPricingMarket, type PricingMarket } from "@/content/pricing"
import { MARKET_QUERY_PARAM, marketFromCode, TIMEZONE_MARKET_MAP } from "@/lib/region"

export interface PricingMarketSignals {
  timezone?: string
  language?: string
  search?: string
}

/** UTC and fixed offsets are valid timezones that name no country. */
const TIMEZONE_WITHOUT_COUNTRY = /^(?:UTC|UCT|GMT|Universal|Greenwich|Zulu|Etc\/|[+-]\d)/

function languageRegion(language: string | undefined): string | undefined {
  try {
    return language ? new Intl.Locale(language).region : undefined
  } catch {
    return undefined
  }
}

/**
 * The country whose price `/pricing` shows (CF-17). It is an estimate: the
 * payer's country is chosen in the app. Order: `?market=` for a check, the
 * timezone, the browser language region, then US. A timezone in any other
 * country means the US price at once.
 *
 * The page language is deliberately not a signal, and nothing is read from or
 * written to storage: the `perelai-market` pin belongs to the demo amounts.
 */
export function detectPricingMarket({ timezone, language, search }: PricingMarketSignals): PricingMarket {
  const requested = marketFromCode(new URLSearchParams(search).get(MARKET_QUERY_PARAM))
  const country =
    requested ??
    (timezone && !TIMEZONE_WITHOUT_COUNTRY.test(timezone)
      ? TIMEZONE_MARKET_MAP[timezone]
      : languageRegion(language))

  return country && isPricingMarket(country) ? country : "US"
}

export function detectBrowserPricingMarket(): PricingMarket {
  return detectPricingMarket({
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    search: window.location.search,
  })
}
