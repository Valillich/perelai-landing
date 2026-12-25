import { execFileSync } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { afterEach, describe, expect, it, vi } from "vitest"
import sitemap from "@/app/sitemap"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import ArchivedPage, { generateMetadata, generateStaticParams } from "@/app/[locale]/legal/[document]/[version]/page"
import { messagesByLocale } from "@/i18n/messages"
import type { PublishedLocale } from "@/i18n/locales"
import {
  getLegalArchiveDir,
  LEGAL_COPY,
  LEGAL_DOCUMENT_SLUGS,
  listArchivedVersions,
  loadArchivedDocument,
  loadLegalDocument,
  validateDocumentFrontMatter,
  verifyDocumentApproval,
  type LegalApprovalManifest,
} from "@/lib/legal"
import { PRODUCTION_LEGAL_IDENTITY } from "@/lib/legal/production-identity"

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  notFound: () => { throw new Error("NOT_FOUND") },
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) => createElement("a", props, children),
}))
vi.mock("@/components/landing/landing-header", () => ({ LandingHeader: () => null }))
vi.mock("@/components/landing/landing-footer", () => ({ LandingFooter: () => null }))

const render = (locale: PublishedLocale, page: ReactNode) =>
  renderToStaticMarkup(createElement(NextIntlClientProvider, {
    locale, messages: messagesByLocale[locale], timeZone: "UTC", children: page,
  }))
const params = (locale: string, document: string, version: string) => ({ params: Promise.resolve({ locale, document, version }) })

describe("superseded legal documents", () => {
  it("keeps every version that was in force, word for word", () => {
    expect(Object.fromEntries(LEGAL_DOCUMENT_SLUGS.map((slug) => [slug, listArchivedVersions(slug, "en")]))).toMatchObject({
      terms: expect.arrayContaining(["2026-12-05.1", "2026-11-01.2"]),
      privacy: expect.arrayContaining(["2026-12-19.1", "2026-11-24.1", "2026-11-01.2"]),
      dpa: expect.arrayContaining(["2026-11-24.1", "2026-11-01.2"]),
      "booking-terms": expect.arrayContaining(["2026-11-24.1", "2026-11-01.2"]),
      cookies: expect.arrayContaining(["2026-11-01.2"]),
      subprocessors: expect.arrayContaining(["2026-12-19.1", "2026-11-01.2"]),
      billing: expect.arrayContaining(["2026-12-05.1", "2026-11-17.1", "2026-11-01.2"]),
    })
    // Loading checks the hash approved at the time.
    for (const { document, version } of generateStaticParams()) {
      const doc = loadArchivedDocument(document, version, "en")
      expect(doc.frontMatter).toMatchObject({ document, version, status: "approved" })
      expect(doc.interpolatedMarkdown).not.toMatch(/\{\{|\[TBD|Render only if/)
    }
  })

  it("stops the build on an edited archive", () => {
    const dir = mkdtempSync(join(tmpdir(), "perelai-legal-archive-"))
    try {
      cpSync(getLegalArchiveDir(), dir, { recursive: true })
      const file = join(dir, "en/terms/2026-11-01.2.md")
      writeFileSync(file, readFileSync(file, "utf8").replace("Perelai", "Another"))
      expect(() => loadArchivedDocument("terms", "2026-11-01.2", "en", dir)).toThrow(/not the text that was published/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it("shows an old version with a way to the current one, outside search", async () => {
    const page = params("uk", "terms", "2026-11-01.2")
    const html = render("uk", await ArchivedPage(page))
    expect(html).toContain(LEGAL_COPY.en.priorNotice)
    expect(html).toContain('href="/uk/legal/terms"')
    expect(html).toContain('lang="en"')
    expect(await generateMetadata(page)).toMatchObject({
      robots: { index: false },
      alternates: { canonical: expect.stringMatching(/\/uk\/legal\/terms\/2026-11-01\.2$/) },
    })
    expect(JSON.stringify(sitemap())).not.toMatch(/\/legal\/[a-z-]+\/\d/)
    await expect(ArchivedPage(params("en", "terms", "2026-10-01.1"))).rejects.toThrow("NOT_FOUND")
    await expect(ArchivedPage(params("en", "unknown", "2026-11-01.2"))).rejects.toThrow("NOT_FOUND")
  })

  it("adds nothing for a commit whose versions are archived", () => {
    const run = () => execFileSync("git", ["cat-file", "-e", "80a072a"])
    try { run() } catch { return } // A shallow clone has no history.
    const output = execFileSync(process.execPath, ["--import", "tsx", "scripts/legal-archive.ts", "80a072a"], { encoding: "utf8" })
    expect(output.match(/already archived/g)).toHaveLength(7)
  })
})

describe("a later day for existing customers", () => {
  const front = {
    document: "terms", version: "2030-01-01.1", effectiveDate: "2030-01-01", status: "approved",
    sourceLocale: "en", approvedBy: "owner-synthetic",
  }
  afterEach(() => vi.restoreAllMocks())

  it("needs at least 30 days", () => {
    const from = (existingCustomersFrom?: string) =>
      validateDocumentFrontMatter({ ...front, ...(existingCustomersFrom ? { existingCustomersFrom } : {}) }).existingCustomersFrom
    expect(from()).toBeUndefined()
    expect(from("2030-01-31")).toBe("2030-01-31")
    for (const bad of ["2030-01-30", "2030-02-30", "soon"]) expect(() => from(bad)).toThrow(/existingCustomersFrom/)
  })

  it("must be the approved day", () => {
    const check = (inText?: string, inManifest?: string) => verifyDocumentApproval({
      slug: "terms",
      frontMatter: { ...validateDocumentFrontMatter(front), existingCustomersFrom: inText },
      renderedContent: "text",
      manifest: { terms: {
        version: front.version, effectiveDate: front.effectiveDate, approvalRef: "x", existingCustomersFrom: inManifest,
        sha256: "982d9e3eb996f559e633f4d194def3761d909f5a3b647d1a851fead67c32c9d1",
      } } as LegalApprovalManifest,
    }).blockedReasons.map(({ code }) => code)
    expect(check()).toEqual([])
    expect(check("2030-02-01", "2030-02-01")).toEqual([])
    expect(check("2030-02-01")).toEqual(["DATE_INVALID"])
    expect(check(undefined, "2030-02-01")).toEqual(["DATE_INVALID"])
  })

  it.each(["en", "uk"] as const)("is on the page next to the first day, with links to old versions (%s)", (language) => {
    const loaded = loadLegalDocument("terms", { language, identity: PRODUCTION_LEGAL_IDENTITY, isProduction: false })
    const page = (existingCustomersFrom?: string) => render(language, createElement(LegalDocumentPage, {
      document: { ...loaded, frontMatter: { ...loaded.frontMatter, existingCustomersFrom } },
      locale: language, canonicalUrl: "https://perelai.com/legal/terms", priorVersions: ["2026-12-05.1"],
    }))
    const copy = LEGAL_COPY[language]
    expect(page("2030-02-01")).toContain(copy.existingCustomersFrom("2030-02-01"))
    expect(page("2030-02-01")).toContain(copy.existingCustomersNote)
    expect(page("2030-02-01")).toContain(`href="${language === "uk" ? "/uk" : ""}/legal/terms/2026-12-05.1"`)
    expect(page()).not.toContain(copy.existingCustomers)
    expect(page()).not.toContain(copy.priorVersionsNote)
  })
})
