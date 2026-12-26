import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import catalog from "@/data/niche-catalog.generated.json"
import {
  NICHE_PAGES,
  RESERVED_SLUGS,
  getEnabledNichePageBySlug,
  getNichePageLocales,
  getNicheStaticParams,
} from "@/config/niche-pages"
import { PUBLISHED_LOCALES } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { getLocalizedAlternates } from "@/i18n/paths"
import { getNicheContent } from "@/content/niches"
import { nicheLabelKeys } from "@/lib/niche-labels"
import { buildLocalizedPageMetadata } from "@/lib/seo"
import { buildAppSignupUrl } from "@/lib/urls"
import de from "@/messages/de/home.json"
import en from "@/messages/en/home.json"
import es from "@/messages/es/home.json"
import fr from "@/messages/fr/home.json"
import pl from "@/messages/pl/home.json"
import pt from "@/messages/pt/home.json"
import ru from "@/messages/ru/home.json"
import tr from "@/messages/tr/home.json"
import uk from "@/messages/uk/home.json"

const homeMessages = { de, en, es, fr, pl, pt, ru, tr, uk }
import { content as englishContent } from "@/content/niches/premium-colorist/en"
import { content as lashEnglishContent } from "@/content/niches/lash-artist/en"

describe("the published niche pages", () => {
  test.each(["aesthetic_clinic", "advanced_skincare", "massage", "spa", "personal_trainer", "yoga_instructor"])("holds %s routes and aliases in every published locale", (templateId) => {
    const page = NICHE_PAGES.find(candidate => candidate.templateId === templateId)!
    expect(page.enabled).toBe(false)
    for (const locale of PUBLISHED_LOCALES) {
      for (const path of [page.path, ...(page.aliases ?? [])]) {
        expect(getEnabledNichePageBySlug(path.slice(1), locale)).toBeUndefined()
      }
      expect(getNicheStaticParams().filter(param => param.locale === locale).map(param => param.nichePage)).not.toContain(page.path.slice(1))
    }
  })
  test("publishes all nine enabled niches in all nine locales", () => {
    const expected = [
      ["for-independent-colorists", PUBLISHED_LOCALES],
      ["for-lash-artists", PUBLISHED_LOCALES],
      ["for-nail-artists", PUBLISHED_LOCALES],
      ["for-barbers", PUBLISHED_LOCALES],
      ["for-salons", PUBLISHED_LOCALES],
      ["for-makeup-artists", PUBLISHED_LOCALES],
      ["for-music-teachers", PUBLISHED_LOCALES],
      ["for-career-coaches", PUBLISHED_LOCALES],
      ["for-photographers", PUBLISHED_LOCALES],
    ] as const
    expect(getNicheStaticParams()).toEqual(
      expected.flatMap(([nichePage, locales]) => locales.map(locale => ({ locale, nichePage }))),
    )
  })

  test("publishes reciprocal hreflang clusters for every enabled niche page", () => {
    for (const path of [
      "/for-lash-artists",
      "/for-salons",
      "/for-music-teachers",
    ]) {
      expect(Object.keys(getLocalizedAlternates(path, "en")).sort()).toEqual(
        [...PUBLISHED_LOCALES, "x-default"].sort(),
      )
    }
  })

  test("every locale a page declares has a content module and its router label keys", () => {
    for (const page of NICHE_PAGES.filter((candidate) => candidate.enabled)) {
      for (const locale of getNichePageLocales(page)) {
        expect(() => getNicheContent(page, locale)).not.toThrow()

        const keys = nicheLabelKeys(page)
        expect(keys, `${page.niche}: missing router keys`).not.toBeNull()
        if (!keys) continue
        const messages = homeMessages[locale] as unknown as Record<
          string,
          Record<string, unknown>
        >
        for (const key of [keys.label, keys.description]) {
          const [namespace, name] = key.split(".")
          expect(
            messages[namespace]?.[name],
            `${page.niche}: missing ${key} in messages/${locale}/home.json`,
          ).toBeTruthy()
        }
      }
    }
  })

  test("titles the details section itself instead of repeating its first card", () => {
    const source = readFileSync("components/niche/niche-page.tsx", "utf8")
    expect(source).not.toContain("content.pains[0]")
    for (const locale of PUBLISHED_LOCALES) {
      const { detailsTitle } = messagesByLocale[locale].niche
      expect(detailsTitle, locale).toBeTruthy()
      for (const page of NICHE_PAGES.filter((candidate) => candidate.enabled)) {
        const { pains } = getNicheContent(page, locale)
        expect(pains.map((pain) => pain.title), `${locale} ${page.niche}`).not.toContain(detailsTitle)
      }
    }
  })

  test("keeps titles within the limit and unique in each language", () => {
    for (const locale of PUBLISHED_LOCALES) {
      const { pricing, devices } = messagesByLocale[locale]
      const titles = [
        homeMessages[locale].meta.title,
        pricing.meta.title,
        devices.meta.title,
        ...NICHE_PAGES.filter((page) => page.enabled).map((page) => getNicheContent(page, locale).meta.title),
      ]
      expect(new Set(titles).size, locale).toBe(titles.length)
      for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(60)
    }
  })

  test("product mocks add no headings to the page outline", () => {
    for (const file of readdirSync("components/mock")) {
      expect(readFileSync(`components/mock/${file}`, "utf8"), file).not.toMatch(/<h[1-6]\b/)
    }
  })

  test("keeps application and locale routes out of the niche-page namespace", () => {
    expect(RESERVED_SLUGS).toEqual(
      expect.arrayContaining(["pricing", "privacy", "sitemap.xml", "en", "uk", "pl"]),
    )
    expect(getEnabledNichePageBySlug("pricing")).toBeUndefined()
    expect(getEnabledNichePageBySlug("for-independent-colorists")?.niche).toBe("premium-colorist")
  })

  test("uses actual independent-colorist service, add-on and expense vocabulary", () => {
    const template = catalog.templates.find((item) => item.id === "independent_colorist")
    expect(template?.services.map((item) => item.nameKey)).toContain(
      "templates.independent_colorist.services.ic2",
    )
    expect(template?.addons.map((item) => item.nameKey)).toContain(
      "templates.independent_colorist.addons.ic_add_bond",
    )
    expect(template?.expenses.map((item) => item.nameKey)).toContain(
      "templates.independent_colorist.expenses.ice1",
    )
    const coloristWords = englishContent.terminology.map((row) => row.theirWord).join(" ")
    expect(coloristWords.indexOf("Root Color")).toBeLessThan(coloristWords.indexOf("Bond Treatment"))
    expect(coloristWords.indexOf("Bond Treatment")).toBeLessThan(coloristWords.indexOf("Color Product"))
  })

  test("hands the app the colorist niche and language without marketing attribution", () => {
    const url = new URL(
      buildAppSignupUrl({
        niche: getEnabledNichePageBySlug("for-independent-colorists")?.niche,
        locale: "uk",
      }),
    )

    expect(url.pathname).toBe("/register")
    expect(url.searchParams.get("niche")).toBe("premium-colorist")
    expect(url.searchParams.get("landing_path")).toBeNull()
    expect(url.searchParams.get("lng")).toBe("uk")
  })

  test("uses the lash artist template vocabulary and hands off the approved lash slug", () => {
    const template = catalog.templates.find((item) => item.id === "brow_lash_artist")
    expect(template?.bookingConfig.requiresStaff).toBe(false)
    expect(template?.services.map((item) => item.nameKey)).toEqual(
      expect.arrayContaining([
        "templates.brow_lash_artist.services.bl5",
        "templates.brow_lash_artist.services.bl6",
      ]),
    )
    expect(template?.addons.map((item) => item.nameKey)).toContain(
      "templates.brow_lash_artist.addons.bl_add_tint",
    )
    expect(template?.expenses.map((item) => item.nameKey)).toContain(
      "templates.brow_lash_artist.expenses.ble1",
    )

    expect(lashEnglishContent.setup.steps).toHaveLength(3)
    expect(lashEnglishContent.terminology.map((row) => row.theirWord).join(" ")).toContain(
      "Lash Extensions",
    )
    expect(lashEnglishContent.terminology.map((row) => row.theirWord).join(" ")).toContain(
      "Supplies & Adhesive",
    )

    const url = new URL(
      buildAppSignupUrl({
        niche: getEnabledNichePageBySlug("for-lash-artists")?.niche,
        locale: "pl",
      }),
    )

    expect(url.pathname).toBe("/register")
    expect(url.searchParams.get("niche")).toBe("lash-artist")
    expect(url.searchParams.get("landing_path")).toBeNull()
    expect(url.searchParams.get("lng")).toBe("pl")
  })
})

// Owner requested publication of these niches in every available language.
describe("the enabled MVP niches", () => {
  test.each(["barber", "nail_salon", "makeup_artist", "photographer", "career_coach"])("publishes %s in all nine locales", (templateId) => {
    const page = NICHE_PAGES.find(candidate => candidate.templateId === templateId)!
    expect(page.enabled).toBe(true)
    expect(getNichePageLocales(page)).toEqual(PUBLISHED_LOCALES)
    for (const locale of PUBLISHED_LOCALES) {
      expect(getEnabledNichePageBySlug(page.path.slice(1), locale)?.templateId).toBe(templateId)
      expect(Object.keys(getLocalizedAlternates(page.path, locale, getNichePageLocales(page))).sort()).toEqual([...PUBLISHED_LOCALES, "x-default"].sort())
      const content = getNicheContent(page, locale)
      expect(content.research.verbatims).toEqual([])
      const metadata = buildLocalizedPageMetadata({ locale, pathname: page.path, ...content.meta, availableLocales: getNichePageLocales(page) })
      expect(metadata.openGraph?.alternateLocale).toHaveLength(PUBLISHED_LOCALES.length - 1)
      const keys = nicheLabelKeys(page)!
      for (const key of [keys.label, keys.description]) {
        const [, name] = key.split(".")
        expect(homeMessages[locale].nicheRouter).toHaveProperty(name)
      }
      const url = new URL(buildAppSignupUrl({ niche: page.niche, locale }))
      expect(url.searchParams.get("niche")).toBe(page.niche)
      expect(url.searchParams.get("lng")).toBe(locale)
      expect(catalog.templates.find(item => item.id === templateId)?.bookingConfig.mode).toBe("APPOINTMENT")
    }
  })
})
