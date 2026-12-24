import {afterEach, describe, expect, it, vi} from "vitest"
import {getOfferSignupRelease} from "@/lib/pricing-release"
import {buildAppSignupUrl} from "@/lib/urls"
import catalog from "@/data/commercial-offers.generated.json"
import prices from "@/data/regional-prices.v1.json"
import {PRICING_PLANS} from "@/content/pricing"
import {spawnSync} from "node:child_process"
import {mkdirSync, mkdtempSync, writeFileSync, rmSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"

afterEach(() => vi.unstubAllEnvs())

describe("commercial handoff", () => {
  it("verifies the app projection and rejects a stale landing artifact", () => {
    const verified = spawnSync(process.execPath, ["--import", "tsx", "scripts/commercial-catalog.mjs"], {encoding: "utf8"})
    expect(verified.status, verified.stderr).toBe(0)
    const dir = mkdtempSync(join(tmpdir(), "perelai-commercial-"))
    try {
      const target = join(dir, "commercial.json")
      const stale = structuredClone(catalog)
      stale.offers[0].canonicalAmountMinor = 1800
      writeFileSync(target, `${JSON.stringify(stale, null, 2)}\n`)
      const rejected = spawnSync(process.execPath, ["--import", "tsx", "scripts/commercial-catalog.mjs"], {
        encoding: "utf8", env: {...process.env, VERIFY_COMMERCIAL_CATALOG_PATH: target},
      })
      expect(rejected.status).not.toBe(0)
      expect(rejected.stderr).toContain("Stale commercial catalog")
    } finally {
      rmSync(dir, {recursive: true, force: true})
    }
  })
  describe("regional prices from the app", () => {
    // A stand-in app, so the result does not depend on the branch of the sibling checkout.
    function verify(regional: string | undefined, pinned: unknown = prices) {
      const dir = mkdtempSync(join(tmpdir(), "perelai-regional-"))
      try {
        const billing = join(dir, "libs/core/src/billing")
        mkdirSync(billing, {recursive: true})
        writeFileSync(join(billing, "public-offers.ts"), `export const getPublicOfferCatalog = () => (${JSON.stringify(catalog)})`)
        if (regional !== undefined) writeFileSync(join(billing, "regional-prices.ts"), regional)
        const target = join(dir, "regional.json")
        writeFileSync(target, `${JSON.stringify(pinned, null, 2)}\n`)
        return spawnSync(process.execPath, ["--import", "tsx", "scripts/commercial-catalog.mjs"], {
          encoding: "utf8", env: {...process.env, PERELAI_APP_REPO: dir, VERIFY_REGIONAL_PRICES_PATH: target},
        })
      } finally {
        rmSync(dir, {recursive: true, force: true})
      }
    }
    const app = (table: unknown) => `export const getRegionalPriceCatalog = () => (${JSON.stringify(table)})`
    const withUa = (change: object) => ({...prices, markets: {...prices.markets, UA: {...prices.markets.UA, ...change}}})

    it("accepts the pinned table", () => {
      const result = verify(app(prices))
      expect(result.status, result.stderr).toBe(0)
    })
    it.each([
      ["an app without the file", undefined, prices, "has no getRegionalPriceCatalog()"],
      ["an app without the function", "export const other = 1", prices, "has no getRegionalPriceCatalog()"],
      ["a hand-edited landing file", app(prices), withUa({SOLO_MONTHLY: 19900}), "Stale regional prices"],
      ["a tax mode changed in the app", app(withUa({taxMode: "ADDED"})), prices, "Stale regional prices"],
      ["an amount the owner has not approved", app(withUa({SOLO_MONTHLY: 19900})), prices, "not approved in CF-17: UA UAH 199 / 499"],
      ["an unknown tax mode", app(withUa({taxMode: "NONE"})), prices, "Unsupported regional price schema: UA"],
      ["another base revision", app({...prices, baseRevision: "launch-1"}), prices, "another commercial revision"],
    ])("rejects %s", (_, regional, pinned, message) => {
      const result = verify(regional, pinned)
      expect(result.status).not.toBe(0)
      expect(result.stderr).toContain(message)
    })
  })
  it("keeps display facts consistent with app-exported monthly offers", () => {
    expect(PRICING_PLANS.map(plan => [plan.offerCode, plan.monthlyUsd, plan.performerLimit]))
      .toEqual(catalog.offers.map(offer => [offer.offerCode, offer.canonicalAmountMinor / 100, offer.performerLimit]))
    expect(catalog.offers.map(offer => offer.offerCode)).toEqual(["SOLO_MONTHLY", "STUDIO_MONTHLY"])
    expect(JSON.stringify(catalog)).not.toMatch(/paddle|https?:|checkout|customer|(?:pri|pro|ctm)_/i)
  })

  it.each([
    ["false", "false", []], ["false", "true", []],
    ["true", "false", ["SOLO_MONTHLY"]],
    ["true", "true", ["SOLO_MONTHLY", "STUDIO_MONTHLY"]],
  ])("requires paid release %s and TEAM release %s", (billing, team, codes) => {
    vi.stubEnv("NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE", billing)
    vi.stubEnv("NEXT_PUBLIC_TEAM_RELEASED", team)
    const release = getOfferSignupRelease()
    expect(release.codes).toEqual(codes)
    for (const offer of ["SOLO_MONTHLY", "STUDIO_MONTHLY", "STUDIO_PLUS", "FOUNDING_MONTHLY", "SOLO_ANNUAL"]) {
      const url = new URL(buildAppSignupUrl({offer, offerRelease: release, locale: "pl"}))
      expect(url.searchParams.get("offer")).toBe(codes.includes(offer) ? offer : null)
      expect(url.searchParams.get("lng")).toBe("pl")
      expect([...url.searchParams.keys()]).not.toEqual(expect.arrayContaining(["country", "currency", "priceId"]))
    }
  })
})
