"use client"

import { useEffect, useState } from "react"
import {
  formatCurrency,
  localePrimaryMarket,
  SUPPORTED_MARKETS,
  type MarketInfo,
  type SupportedMarket,
} from "@/lib/market"

export { formatCurrency, localePrimaryMarket, SUPPORTED_MARKETS }
export type { MarketInfo, SupportedMarket }

/**
 * US, UA, CA and AU follow IANA zone.tab 2026f in full, plus the older names
 * (tzdata "backward") that browsers still report, such as Europe/Kiev.
 */
export const TIMEZONE_MARKET_MAP: Record<string, SupportedMarket> = {
  // United States
  "America/Adak": "US",
  "America/Anchorage": "US",
  "America/Boise": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Detroit": "US",
  "America/Indiana/Indianapolis": "US",
  "America/Indiana/Knox": "US",
  "America/Indiana/Marengo": "US",
  "America/Indiana/Petersburg": "US",
  "America/Indiana/Tell_City": "US",
  "America/Indiana/Vevay": "US",
  "America/Indiana/Vincennes": "US",
  "America/Indiana/Winamac": "US",
  "America/Juneau": "US",
  "America/Kentucky/Louisville": "US",
  "America/Kentucky/Monticello": "US",
  "America/Los_Angeles": "US",
  "America/Menominee": "US",
  "America/Metlakatla": "US",
  "America/New_York": "US",
  "America/Nome": "US",
  "America/North_Dakota/Beulah": "US",
  "America/North_Dakota/Center": "US",
  "America/North_Dakota/New_Salem": "US",
  "America/Phoenix": "US",
  "America/Sitka": "US",
  "America/Yakutat": "US",
  "Pacific/Honolulu": "US",
  // United States, older names
  "America/Atka": "US",
  "America/Fort_Wayne": "US",
  "America/Indianapolis": "US",
  "America/Knox_IN": "US",
  "America/Louisville": "US",
  "America/Shiprock": "US",
  "Navajo": "US",
  "US/Alaska": "US",
  "US/Aleutian": "US",
  "US/Arizona": "US",
  "US/Central": "US",
  "US/East-Indiana": "US",
  "US/Eastern": "US",
  "US/Hawaii": "US",
  "US/Indiana-Starke": "US",
  "US/Michigan": "US",
  "US/Mountain": "US",
  "US/Pacific": "US",

  // Ukraine
  "Europe/Kyiv": "UA",
  "Europe/Simferopol": "UA",
  // Ukraine, older names
  "Europe/Kiev": "UA",
  "Europe/Uzhgorod": "UA",
  "Europe/Zaporozhye": "UA",

  // Canada
  "America/Atikokan": "CA",
  "America/Blanc-Sablon": "CA",
  "America/Cambridge_Bay": "CA",
  "America/Creston": "CA",
  "America/Dawson": "CA",
  "America/Dawson_Creek": "CA",
  "America/Edmonton": "CA",
  "America/Fort_Nelson": "CA",
  "America/Glace_Bay": "CA",
  "America/Goose_Bay": "CA",
  "America/Halifax": "CA",
  "America/Inuvik": "CA",
  "America/Iqaluit": "CA",
  "America/Moncton": "CA",
  "America/Rankin_Inlet": "CA",
  "America/Regina": "CA",
  "America/Resolute": "CA",
  "America/St_Johns": "CA",
  "America/Swift_Current": "CA",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Whitehorse": "CA",
  "America/Winnipeg": "CA",
  // Canada, older names
  "America/Coral_Harbour": "CA",
  "America/Montreal": "CA",
  "America/Nipigon": "CA",
  "America/Pangnirtung": "CA",
  "America/Rainy_River": "CA",
  "America/Thunder_Bay": "CA",
  "America/Yellowknife": "CA",
  "Canada/Atlantic": "CA",
  "Canada/Central": "CA",
  "Canada/Eastern": "CA",
  "Canada/Mountain": "CA",
  "Canada/Newfoundland": "CA",
  "Canada/Pacific": "CA",
  "Canada/Saskatchewan": "CA",
  "Canada/Yukon": "CA",

  // Australia
  "Antarctica/Macquarie": "AU",
  "Australia/Adelaide": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Broken_Hill": "AU",
  "Australia/Darwin": "AU",
  "Australia/Eucla": "AU",
  "Australia/Hobart": "AU",
  "Australia/Lindeman": "AU",
  "Australia/Lord_Howe": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Perth": "AU",
  "Australia/Sydney": "AU",
  // Australia, older names
  "Australia/ACT": "AU",
  "Australia/Canberra": "AU",
  "Australia/Currie": "AU",
  "Australia/LHI": "AU",
  "Australia/NSW": "AU",
  "Australia/North": "AU",
  "Australia/Queensland": "AU",
  "Australia/South": "AU",
  "Australia/Tasmania": "AU",
  "Australia/Victoria": "AU",
  "Australia/West": "AU",
  "Australia/Yancowinna": "AU",

  // Poland
  "Europe/Warsaw": "PL",

  // United Kingdom
  "Europe/London": "GB",
  "Europe/Belfast": "GB",

  // Germany
  "Europe/Berlin": "DE",
  "Europe/Busingen": "DE",

  // France
  "Europe/Paris": "FR",

  // Spain
  "Europe/Madrid": "ES",
  "Atlantic/Canary": "ES",
  "Africa/Ceuta": "ES",

  // Other European Union / Eurozone
  "Europe/Dublin": "EU",
  "Europe/Rome": "EU",
  "Europe/Amsterdam": "EU",
  "Europe/Brussels": "EU",
  "Europe/Vienna": "EU",
  "Europe/Helsinki": "EU",
  "Europe/Lisbon": "EU",
  "Europe/Athens": "EU",
  "Europe/Tallinn": "EU",
  "Europe/Riga": "EU",
  "Europe/Vilnius": "EU",
  "Europe/Bratislava": "EU",
  "Europe/Ljubljana": "EU",
  "Europe/Zagreb": "EU",
  "Europe/Nicosia": "EU",
  "Europe/Malta": "EU",
  "Europe/Luxembourg": "EU",
}

/** Written only by an explicit override; never by automatic detection. */
export const MARKET_STORAGE_KEY = "perelai-market"
export const MARKET_QUERY_PARAM = "market"

const MARKET_RESET_VALUES = new Set(["auto", "reset", "clear", ""])

export interface MarketStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface DetectionOptions {
  timezone?: string
  language?: string
  /** An explicit market choice, which outranks every detection signal. */
  override?: string | null
}

function isValidMarket(code: unknown): code is SupportedMarket {
  return typeof code === "string" && code in SUPPORTED_MARKETS
}

export function marketFromCode(value: unknown): SupportedMarket | undefined {
  if (typeof value !== "string") return undefined

  const candidate = value.trim().toUpperCase()
  return isValidMarket(candidate) ? candidate : undefined
}

/**
 * Resolves the explicit market override, applying `?market=` first so a
 * tester can pin a market that IP geolocation could never change: detection
 * reads the browser's timezone and language, not the visitor's exit node.
 *
 * `?market=auto` clears the pin and returns to automatic detection.
 */
export function resolveMarketOverride({
  search,
  storage,
}: {
  search?: string | null
  storage?: MarketStorage
} = {}): SupportedMarket | undefined {
  const requested = search ? new URLSearchParams(search).get(MARKET_QUERY_PARAM) : null

  if (requested !== null) {
    if (MARKET_RESET_VALUES.has(requested.trim().toLowerCase())) {
      try {
        storage?.removeItem(MARKET_STORAGE_KEY)
      } catch {
        // Storage can be unavailable; the visitor simply keeps automatic detection.
      }
      return undefined
    }

    const market = marketFromCode(requested)
    if (market) {
      try {
        storage?.setItem(MARKET_STORAGE_KEY, market)
      } catch {
        // A non-persisted override still applies to this render.
      }
      return market
    }
  }

  try {
    return marketFromCode(storage?.getItem(MARKET_STORAGE_KEY))
  } catch {
    return undefined
  }
}

/**
 * Client-side market detection following the precedence rules:
 * 1. Explicit `perelai-market` override (query parameter or stored choice)
 * 2. Timezone -> Country mapping
 * 3. navigator.language region subtag (e.g. 'en-GB' -> 'GB')
 * 4. Locale primary market (uk->UA, pl->PL, de->DE, fr->FR, es->ES, ru->US, en->US)
 * 5. Default fallback 'US'
 */
export function detectMarket(locale?: string, options: DetectionOptions = {}): SupportedMarket {
  // 1. Explicit override
  const override = marketFromCode(options.override)
  if (override) return override

  // 2. Timezone -> Country
  const tz =
    options.timezone ??
    (typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined)
  if (tz && tz in TIMEZONE_MARKET_MAP) {
    return TIMEZONE_MARKET_MAP[tz]
  }

  // 3. navigator.language region subtag ('en-GB' -> 'GB')
  const lang =
    options.language ??
    (typeof navigator !== "undefined" ? navigator.language : undefined)
  if (lang) {
    const parts = lang.split(/[-_]/)
    if (parts.length > 1) {
      const regionSubtag = parts[parts.length - 1].toUpperCase()
      if (isValidMarket(regionSubtag)) {
        return regionSubtag
      }
    }
  }

  // 4. Locale primary market fallback
  // 5. Default 'US'
  return localePrimaryMarket(locale)
}

function browserStorage(): MarketStorage | undefined {
  try {
    return window.localStorage
  } catch {
    // Storage access can throw outright when cookies are blocked.
    return undefined
  }
}

/** Browser entry point: reads the live override before detecting. */
export function detectBrowserMarket(locale?: string): SupportedMarket {
  if (typeof window === "undefined") return localePrimaryMarket(locale)
  return detectMarket(locale, {
    override: resolveMarketOverride({ search: window.location.search, storage: browserStorage() }),
  })
}

export interface UseMarketResult {
  market: SupportedMarket
  info: MarketInfo
  isHydrated: boolean
  formatAmount: (amount: number) => string
}

/**
 * Hydration-safe React hook.
 * Server renders the locale's primary market to guarantee byte-identical SSG output.
 * Client updates to the detected market in useEffect after mount.
 */
export function useMarket(locale?: string): UseMarketResult {
  const primary = localePrimaryMarket(locale)
  const [market, setMarket] = useState<SupportedMarket>(primary)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
    setMarket(detectBrowserMarket(locale))
  }, [locale])

  const info = SUPPORTED_MARKETS[market]

  return {
    market,
    info,
    isHydrated,
    formatAmount: (amount: number) => formatCurrency(amount, market),
  }
}
