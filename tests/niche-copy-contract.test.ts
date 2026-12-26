import { describe, expect, test } from "vitest"
import { getEnabledNichePages, getNichePageLocales } from "../config/niche-pages"
import { getNicheContent } from "../content/niches"
import { content as italianLashCopy } from "../content/niches/lash-artist/it"
import { content as italianColoristCopy } from "../content/niches/premium-colorist/it"

const pushClaim = /\bpush\b|пуш/iu
const ambiguousFinanceClaim =
  /\b(?:earned|earnings|income|brought in|(?:net|true) margins?|outstanding balances?|what is (?:still )?outstanding)\b/i
// Phrases the finance contract rules out (FC1, FC5, FC9): real or net income, "did it pay off".
const financeClaimByLocale: Partial<Record<string, RegExp>> = {
  uk: /чист\p{L}+ (?:прибут|дох)|насправді приніс|реальн\p{L}+ (?:дох|прибут)/iu,
  ru: /чист\p{L}+ (?:прибыл|доход)|реальн\p{L}+ (?:прибыл|доход|заработ)/iu,
  pl: /zysk netto|naprawdę (?:przyniósł|się opłacił)/iu,
  es: /beneficio neto|ganancias? (?:netas?|reales?)|realmente mereció/iu,
  fr: /bénéfice net|revenus réels|réellement rapporté|vraiment été rentable/iu,
  de: /Nettogewinn|tatsächliche Einnahmen|tatsächlich (?:eingebracht|gelohnt)/iu,
  pt: /lucro líquido|faturamento real|realmente (?:rendeu|lucrativo)/iu,
  tr: /net kâr|gerçek gelir|gerçekten (?:karlı|kârlı|ne kazandır)/iu,
}
const publishedPages = getEnabledNichePages().flatMap(page =>
  getNichePageLocales(page).map(locale => ({ page, locale, name: `${page.path} (${locale})` })),
)

describe("niche copy claims", () => {
  test.each(publishedPages)("$name follows current product claims", ({ page, locale }) => {
    const { research: _research, ...publicCopy } = getNicheContent(page, locale)
    const text = JSON.stringify(publicCopy)

    expect(text).not.toMatch(pushClaim)
    if (locale === "en") {
      expect(text).not.toMatch(ambiguousFinanceClaim)
    }
    const financeClaim = financeClaimByLocale[locale]
    if (financeClaim) expect(text).not.toMatch(financeClaim)
  })

  test.each([
    { name: "lash artist", faq: italianLashCopy.faq },
    { name: "colorist", faq: italianColoristCopy.faq },
  ])("unpublished Italian $name FAQ follows the notification claims", ({ faq }) => {
    expect(JSON.stringify(faq)).not.toMatch(pushClaim)
  })
})
