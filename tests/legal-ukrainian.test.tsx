import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import {
  getDefaultLegalContentDir,
  LEGAL_COPY,
  LEGAL_DOCUMENT_SLUGS,
  loadLegalDocument,
  resolveLegalLanguage,
  type LegalDocumentSlug,
} from "@/lib/legal"
import { PRODUCTION_LEGAL_IDENTITY } from "@/lib/legal/production-identity"

let search = new URLSearchParams()
vi.mock("next/navigation", () => ({ useSearchParams: () => search }))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) => createElement("a", props, children),
}))
vi.mock("@/components/landing/landing-header", () => ({ LandingHeader: () => null }))
vi.mock("@/components/landing/landing-footer", () => ({ LandingFooter: () => null }))

/** Invented texts. The real drafts are not approved and never enter the tests. */
function text(slug: LegalDocumentSlug, language: "en" | "uk", change: Record<string, string> = {}) {
  const meta = {
    document: slug, version: "2030-01-01.1", effectiveDate: "2030-01-01", status: "approved",
    sourceLocale: "en", approvedBy: "owner-synthetic-20300101", ...change,
  }
  const body = language === "uk"
    ? "# Вигаданий документ\n\nДив. [правила](/legal/privacy), [тарифи](/pricing#plans) та [Paddle](https://paddle.net). Пошта {{SUPPORT_EMAIL}}."
    : "# Invented document\n\nSee the [notice](/legal/privacy). Email {{SUPPORT_EMAIL}}."
  return `---\n${Object.entries(meta).map(([key, value]) => `${key}: "${value}"`).join("\n")}\n---\n\n${body}\n`
}

let dir: string
const put = (language: "en" | "uk", slug: LegalDocumentSlug, content = text(slug, language)) => {
  mkdirSync(join(dir, language), { recursive: true })
  writeFileSync(join(dir, language, `${slug}.md`), content)
}
const manifest = (...args: string[]) => {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/legal-manifest.ts", "--dir", ...(args[0]?.startsWith("/") ? [] : [dir]), ...args], { encoding: "utf8" })
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` }
}
const load = (slug: LegalDocumentSlug, siteLocale: string, isProduction = true) =>
  loadLegalDocument(slug, {
    language: resolveLegalLanguage(slug, siteLocale, dir), contentDir: dir, identity: PRODUCTION_LEGAL_IDENTITY, isProduction,
  })

beforeEach(() => {
  search = new URLSearchParams()
  dir = mkdtempSync(join(tmpdir(), "perelai-legal-"))
  for (const slug of LEGAL_DOCUMENT_SLUGS) put("en", slug)
  writeFileSync(join(dir, "versions.json"), "{}")
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe("Ukrainian legal documents", () => {
  it("keeps English on every locale, including uk, until a Ukrainian text is installed", () => {
    expect(manifest("--write").status).toBe(0)
    for (const locale of PUBLISHED_LOCALES) expect(load("terms", locale).language).toBe("en")
    expect(readdirSync(dir).sort()).toEqual(["en", "versions.json"])
  })

  it("serves an installed packet on uk only, with its own manifest and without changing the English one", () => {
    manifest("--write")
    const english = readFileSync(join(dir, "versions.json"), "utf8")
    for (const slug of LEGAL_DOCUMENT_SLUGS) put("uk", slug)
    expect(() => load("terms", "uk")).toThrow(/MANIFEST_UNPOPULATED/)
    expect(manifest("--write").status).toBe(0)
    expect(manifest().status).toBe(0)
    expect(readFileSync(join(dir, "versions.json"), "utf8")).toBe(english)

    const approvals = JSON.parse(readFileSync(join(dir, "uk/versions.json"), "utf8"))
    for (const slug of LEGAL_DOCUMENT_SLUGS) {
      const doc = load(slug, "uk")
      expect(doc.language).toBe("uk")
      expect(doc.interpolatedMarkdown).toContain("Вигаданий документ")
      expect(approvals[slug === "booking-terms" ? "bookingTerms" : slug]).toEqual({
        version: "2030-01-01.1", effectiveDate: "2030-01-01", sha256: doc.renderedHash, approvalRef: "owner-synthetic-20300101",
      })
      for (const locale of PUBLISHED_LOCALES.filter(code => code !== "uk")) expect(load(slug, locale).language).toBe("en")
    }

    // An archive is a plain copy of the folder.
    const archive = join(dir, "archive")
    cpSync(join(dir, "en"), join(archive, "en"), { recursive: true })
    cpSync(join(dir, "uk"), join(archive, "uk"), { recursive: true })
    cpSync(join(dir, "versions.json"), join(archive, "versions.json"))
    expect(manifest(archive).output.match(/^(en|uk)\/\S+ +2030-01-01\.1 2030-01-01 [a-f0-9]{64}$/gm)).toHaveLength(14)
  })

  it("names the operator in the language of the document", () => {
    const tokens = "\n{{LEGAL_PROVIDER_FULL_NAME}} | {{LEGAL_PROVIDER_FORM}} | {{COUNTRY_OF_REGISTRATION}} | {{BUSINESS_ADDRESS}} | {{TAX_NUMBER}}\n"
    for (const language of ["en", "uk"] as const) put(language, "terms", text("terms", language) + tokens)
    const { providerFullName, providerForm, countryOfRegistration, businessAddress, taxNumber } = PRODUCTION_LEGAL_IDENTITY
    expect(load("terms", "en", false).interpolatedMarkdown).toContain(
      [providerFullName, providerForm, countryOfRegistration, businessAddress, taxNumber].join(" | "))
    expect(load("terms", "uk", false).interpolatedMarkdown).toContain([
      "ІЛЛІЧОВ ВАЛЕРІЙ ВАЛЕРІЙОВИЧ", "фізична особа-підприємець (ФОП)", "Україна",
      "Україна, 79068, Львівська обл., місто Львів, вул. Замарстинівська, будинок 170Е, квартира 68", taxNumber,
    ].join(" | "))
  })

  it("never keeps the old Ukrainian address after the operator moves", () => {
    put("uk", "terms", `${text("terms", "uk")}\n{{BUSINESS_ADDRESS}}\n`)
    const moved = loadLegalDocument("terms", {
      language: "uk", contentDir: dir, isProduction: false,
      identity: { ...PRODUCTION_LEGAL_IDENTITY, businessAddress: "1 New Street, Kyiv, Ukraine" },
    })
    expect(moved.interpolatedMarkdown).toContain("1 New Street, Kyiv, Ukraine")
    expect(moved.interpolatedMarkdown).not.toContain("Замарстинівська")
  })

  it.each<[string, () => void, RegExp]>([
    ["a draft", () => put("uk", "terms", text("terms", "uk", { status: "draft" })), /STATUS_DRAFT/],
    ["an edited text", () => put("uk", "terms", `${text("terms", "uk")}\nДодано.\n`), /APPROVAL_HASH_MISMATCH/],
    ["a text older than the English one", () => {
      put("en", "terms", text("terms", "en", { version: "2030-02-01.1", effectiveDate: "2030-02-01" }))
    }, /TRANSLATION_OUTDATED/],
    ["an approval without the text", () => rmSync(join(dir, "uk/terms.md")), /file not found/],
  ])("stops production on %s instead of falling back to English", (_, spoil, error) => {
    for (const slug of LEGAL_DOCUMENT_SLUGS) put("uk", slug)
    manifest("--write")
    spoil()
    expect(() => load("terms", "uk")).toThrow(error)
    expect(manifest().status).not.toBe(0)
  })

  it("requires all seven Ukrainian texts in one packet", () => {
    put("uk", "terms")
    const result = manifest("--write")
    expect(result.status).not.toBe(0)
    expect(result.output).toContain("uk/privacy: the text is missing")
  })

  function page(slug: LegalDocumentSlug, locale: PublishedLocale) {
    return renderToStaticMarkup(createElement(NextIntlClientProvider, {
      locale, messages: messagesByLocale[locale], timeZone: "UTC",
      children: createElement(LegalDocumentPage, {
        document: load(slug, locale, false), locale, canonicalUrl: `https://perelai.com/${locale}/legal/${slug}`,
      }),
    }))
  }

  it("renders the Ukrainian page in Ukrainian, with Ukrainian links and no notice about English", () => {
    put("uk", "terms")
    search = new URLSearchParams({ from: "settings" })
    const html = page("terms", "uk")
    expect(html).toContain('lang="uk"')
    expect(html).toContain('href="/uk/legal/privacy"')
    expect(html).toContain('href="/uk/pricing#plans"')
    expect(html).toContain('href="https://paddle.net"')
    for (const { shortTitle } of Object.values(LEGAL_COPY.uk.documents)) expect(html).toContain(shortTitle)
    expect(html).toContain(LEGAL_COPY.uk.returnTo.settings)
    expect(html).not.toContain(messagesByLocale.uk.legal.englishNoticeText)
    expect(html).not.toMatch(/Version:|Effective:|Prior versions|Print \/|Return to|close this tab|Legal Centre/)
  })

  it("keeps the notice and the English page where no Ukrainian text exists", () => {
    for (const locale of ["uk", "pl"] as const) {
      const html = page("terms", locale)
      expect(html).toContain('lang="en"')
      expect(html).toContain(`href="/${locale}/legal/privacy"`)
      // Only the text: the navigation above it uses the mocked Link.
      expect(html.slice(html.indexOf("prose "))).not.toContain('href="/legal/')
      expect(html).toContain(messagesByLocale[locale].legal.englishNoticeText)
      expect(html).toContain("Legal Centre · Terms of Service")
    }
  })
})

describe("the notice about a missing translation", () => {
  // Which version prevails is a term of the contract, so the page must not state it.
  it.each(readdirSync("messages"))("says nothing about the prevailing version in %s", (locale) => {
    const legal = JSON.parse(readFileSync(join("messages", locale, "legal.json"), "utf8"))
    expect(legal.englishNoticeText).toBeTruthy()
    expect(JSON.stringify(legal)).not.toMatch(
      /authoritative|binding|prevail|обязывающ|обязательн|юридическую силу|визначальн|обов.язков|wiążąc|bindend|verbindlich|vincula|vincolant|foi|bağlayıcı/i,
    )
  })
})

describe("published Ukrainian documents", () => {
  const installed = LEGAL_DOCUMENT_SLUGS.filter(slug => resolveLegalLanguage(slug, "uk") === "uk")

  it("are either absent or complete and approved", () => {
    expect([0, LEGAL_DOCUMENT_SLUGS.length]).toContain(installed.length)
    for (const slug of installed) {
      const doc = loadLegalDocument(slug, { language: "uk", identity: PRODUCTION_LEGAL_IDENTITY, isProduction: true })
      expect(doc.interpolatedMarkdown).not.toMatch(/\[Internal|Release check|Render only if|\[verify/i)
    }
    expect(getDefaultLegalContentDir()).toMatch(/content\/legal$/)
  })
})
