import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, test } from "vitest"
import { getEnabledNichePages, getNichePageLocales } from "../config/niche-pages"
import { PUBLISHED_LOCALES } from "../i18n/locales"
import { checkUniquenessForPages, sharedTokenRatio, tokenize } from "../scripts/check-uniqueness.mjs"

describe("niche copy uniqueness", () => {
  test("checks each published niche against its homepage and every other published niche in that locale", () => {
    const result = spawnSync("pnpm", ["check:uniqueness"], {
      cwd: process.cwd(),
      encoding: "utf8",
    })

    expect(result.status, result.stderr || result.stdout).toBe(0)
    for (const locale of PUBLISHED_LOCALES) {
      const publishedPages = getEnabledNichePages().filter(page => getNichePageLocales(page).includes(locale))
      const comparisons = result.stdout.split("\n").filter(line => line.startsWith(`[${locale}]`))

      for (const page of publishedPages) {
        expect(comparisons.some(line => line.startsWith(`[${locale}] ${page.niche} vs homepage: `))).toBe(true)
      }
      const nicheComparisons = comparisons.filter(line => !line.includes(" vs homepage: "))
      expect(nicheComparisons).toHaveLength(publishedPages.length * (publishedPages.length - 1) / 2)
    }
  })

  test("normalizes equivalent composed and decomposed diacritics consistently", () => {
    expect(tokenize("éclair ação Über")).toEqual(tokenize("e\u0301clair ac\u0327a\u0303o U\u0308ber"))
  })

  test("fails when a thin/duplicate page overlaps more than 40% with the homepage", () => {
    const root = process.cwd()
    const homepageEn = JSON.parse(readFileSync(resolve(root, "messages/en/home.json"), "utf8"))
    const homepageTokens = tokenize(homepageEn)

    // Negative fixture: a thin page cloning the homepage copy
    const thinPageContent = {
      meta: { title: "Thin", description: "Thin" },
      eyebrow: homepageEn.hero.title,
      title: homepageEn.hero.title,
      subhead: homepageEn.hero.body,
      problem: homepageEn.problem,
      inbox: homepageEn.inbox,
      booking: homepageEn.booking,
      money: homepageEn.money,
      setup: homepageEn.setup,
      not: homepageEn.not,
      faq: homepageEn.faq,
    }

    const thinTokens = tokenize(thinPageContent)
    const result = sharedTokenRatio(thinTokens, homepageTokens)

    // Ratio must be > 0.40 (i.e. overlap > 40%)
    expect(result.ratio).toBeGreaterThan(0.4)

    const passed = checkUniquenessForPages(
      [
        {
          niche: "thin-duplicate-page",
          templateId: "independent_colorist",
          content: { en: thinPageContent },
        },
      ],
      ["en"],
    )

    expect(passed).toBe(false)
  })
})
