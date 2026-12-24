import { afterEach, describe, expect, test, vi } from "vitest"
import { detectBrowserPricingMarket, detectPricingMarket } from "../lib/pricing-market"
import { detectMarket, MARKET_STORAGE_KEY } from "../lib/region"

describe("pricing country", () => {
  test.each([
    ["Europe/Kyiv", "UA"],
    ["Europe/Kiev", "UA"],
    ["America/New_York", "US"],
    ["America/Boise", "US"],
    ["America/Regina", "CA"],
    ["America/Moncton", "CA"],
    ["Australia/Darwin", "AU"],
  ])("timezone %s gives %s whatever the browser language", (timezone, market) => {
    expect(detectPricingMarket({ timezone, language: "uk-UA" })).toBe(market)
    expect(detectPricingMarket({ timezone, language: "en-CA" })).toBe(market)
  })

  test.each(["Europe/Stockholm", "Europe/Warsaw", "Europe/London", "America/Mexico_City", "America/Nassau"])(
    "a known timezone outside the four countries (%s) gives the US price at once",
    (timezone) => {
      expect(detectPricingMarket({ timezone, language: "uk-UA" })).toBe("US")
      expect(detectPricingMarket({ timezone, language: "en-AU" })).toBe("US")
    },
  )

  test.each([undefined, "", "UTC", "Etc/UTC", "Etc/GMT+5", "GMT", "+02:00"])(
    "timezone %s names no country, so the browser language region decides",
    (timezone) => {
      expect(detectPricingMarket({ timezone, language: "uk-UA" })).toBe("UA")
      expect(detectPricingMarket({ timezone, language: "en-CA" })).toBe("CA")
      expect(detectPricingMarket({ timezone, language: "en-Latn-AU" })).toBe("AU")
      expect(detectPricingMarket({ timezone, language: "sv-SE" })).toBe("US")
    },
  )

  test("a language without a region never selects a country", () => {
    for (const language of ["uk", "en", "", undefined, "not a language"]) {
      expect(detectPricingMarket({ language })).toBe("US")
    }
  })

  test("?market= overrides detection for a check", () => {
    const visitor = { timezone: "Europe/Stockholm", language: "sv-SE" }
    expect(detectPricingMarket({ ...visitor, search: "?via=demo&market=ua" })).toBe("UA")
    expect(detectPricingMarket({ timezone: "Europe/Kyiv", search: "?market=PL" })).toBe("US")
    for (const search of ["?market=auto", "?market=", "?market=atlantis", "?market=toString"]) {
      expect(detectPricingMarket({ timezone: "Europe/Kyiv", search })).toBe("UA")
    }
  })
})

describe("pricing country in the browser", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  function visit(url: string, timeZone: string, stored?: string) {
    const storage = { getItem: vi.fn(() => stored ?? null), setItem: vi.fn(), removeItem: vi.fn() }
    vi.stubGlobal("window", { location: new URL(url), localStorage: storage })
    vi.stubGlobal("navigator", { language: "uk-UA" })
    vi.spyOn(Intl, "DateTimeFormat").mockReturnValue({
      resolvedOptions: () => ({ timeZone }),
    } as unknown as Intl.DateTimeFormat)
    return storage
  }

  test("the Ukrainian page shows the US price in Sweden", () => {
    visit("https://perelai.com/uk/pricing", "Europe/Stockholm")
    expect(detectBrowserPricingMarket()).toBe("US")
  })

  test("an old stored choice changes demo amounts but not the price", () => {
    const storage = visit("https://perelai.com/pricing", "Europe/Kyiv", "CA")
    expect(detectBrowserPricingMarket()).toBe("UA")
    expect(storage.getItem).not.toHaveBeenCalled()
    expect(detectMarket("en", { override: "CA" })).toBe("CA")
  })

  test("?market= is not remembered for the price", () => {
    const storage = visit("https://perelai.com/pricing?market=AU", "Europe/Kyiv")
    expect(detectBrowserPricingMarket()).toBe("AU")
    expect(storage.setItem).not.toHaveBeenCalled()
    visit("https://perelai.com/pricing", "Europe/Kyiv")
    expect(detectBrowserPricingMarket()).toBe("UA")
    expect(MARKET_STORAGE_KEY).toBe("perelai-market")
  })
})
