import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { buildMockDataset } from "../lib/mock-data.ts"
import { getNicheContent } from "../content/niches/index.ts"
import { getNichePageLocales, getEnabledNichePages } from "../config/niche-pages.ts"
import { PUBLISHED_LOCALES } from "../i18n/locales.ts"

const root = resolve(fileURLToPath(new URL("..", import.meta.url)))
const MAX_SHARED_TOKEN_RATIO = 0.4

function flattenText(value) {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(flattenText)
  if (value && typeof value === "object") return Object.values(value).flatMap(flattenText)
  return []
}

export function tokenize(value) {
  return new Set(
    flattenText(value)
      .join(" ")
      .normalize("NFKD")
      .toLocaleLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  )
}

function visibleNicheCopy(content, templateId, locale) {
  // LP7.3 explicitly permits the shared “What Perelai is not” and final CTA
  // to repeat. The checker measures the niche-specific rendered body instead.
  const {
    meta: _meta,
    research: _research,
    whatItIsNot: _whatItIsNot,
    cta: _cta,
    ...visibleCopy
  } = content
  let mockData = {}
  try {
    mockData = buildMockDataset(templateId, locale)
  } catch {
    // fallback if template has no mock dataset
  }
  return { visibleCopy, mockData }
}

export function sharedTokenRatio(nicheTokens, baselineTokens) {
  if (nicheTokens.size === 0) {
    throw new Error("Niche page rendered no copy to check")
  }

  const shared = [...nicheTokens].filter((token) => baselineTokens.has(token)).length
  const unionSize = new Set([...nicheTokens, ...baselineTokens]).size
  return { shared, unionSize, ratio: shared / unionSize }
}

/**
 * @param {readonly any[]} nichePageList
 * @param {readonly string[]} [locales]
 */
export function checkUniquenessForPages(nichePageList, locales = PUBLISHED_LOCALES) {
  let failed = false

  for (const locale of locales) {
    const homepage = JSON.parse(
      readFileSync(resolve(root, "messages", locale, "home.json"), "utf8"),
    )
    const homepageTokens = tokenize(homepage)

    const nicheTokensMap = new Map()

    for (const page of nichePageList) {
      if (!getNichePageLocales(page).includes(locale)) continue
      const content = page.content?.[locale] ?? getNicheContent(page, locale)

      const fullVisibleCopy = visibleNicheCopy(content, page.templateId, locale)
      const pageTokens = tokenize(fullVisibleCopy)
      nicheTokensMap.set(page.niche, pageTokens)

      const result = sharedTokenRatio(pageTokens, homepageTokens)
      const uniquePercent = (100 - result.ratio * 100).toFixed(1)

      console.log(
        `[${locale}] ${page.niche} vs homepage: ${uniquePercent}% unique (${result.shared}/${result.unionSize} shared vocabulary tokens)`,
      )

      if (result.ratio > MAX_SHARED_TOKEN_RATIO) {
        console.error(
          `[${locale}] ${page.niche}: copy overlaps ${(result.ratio * 100).toFixed(1)}% with the homepage; maximum allowed overlap is 40%.`,
        )
        failed = true
      }
    }

    // Pairwise comparison between enabled niche pages
    const pageEntries = [...nicheTokensMap.entries()]
    for (let i = 0; i < pageEntries.length; i++) {
      for (let j = i + 1; j < pageEntries.length; j++) {
        const [nicheA, tokensA] = pageEntries[i]
        const [nicheB, tokensB] = pageEntries[j]

        const pairResult = sharedTokenRatio(tokensA, tokensB)
        const pairUniquePercent = (100 - pairResult.ratio * 100).toFixed(1)

        console.log(
          `[${locale}] ${nicheA} vs ${nicheB}: ${pairUniquePercent}% unique (${pairResult.shared}/${pairResult.unionSize} shared tokens)`,
        )

        if (pairResult.ratio > MAX_SHARED_TOKEN_RATIO) {
          console.error(
            `[${locale}] ${nicheA} vs ${nicheB}: copy overlaps ${(pairResult.ratio * 100).toFixed(1)}%; maximum allowed is 40%.`,
          )
          failed = true
        }
      }
    }
  }

  return !failed
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const enabledPages = getEnabledNichePages()
  const ok = checkUniquenessForPages(enabledPages)
  if (!ok) process.exit(1)
}
