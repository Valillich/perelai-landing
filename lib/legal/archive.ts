import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { computeDocumentHash } from "./hash"
import { parseAndValidateLegalMarkdown } from "./schema"
import type {
  LegalApprovalManifestEntry,
  LegalDocumentFrontMatter,
  LegalDocumentSlug,
  LegalLanguage,
} from "./types"

/** Superseded versions of one language, as they were published. Written by `pnpm legal:archive`. */
export type LegalArchiveManifest = Partial<Record<LegalDocumentSlug, LegalApprovalManifestEntry[]>>

export interface ArchivedLegalDocument {
  language: LegalLanguage
  slug: LegalDocumentSlug
  frontMatter: LegalDocumentFrontMatter
  interpolatedMarkdown: string
}

export function getLegalArchiveDir(): string {
  return path.join(process.cwd(), "content/legal-archive")
}

export function loadArchiveManifest(language: LegalLanguage, archiveDir = getLegalArchiveDir()): LegalArchiveManifest {
  const file = path.join(archiveDir, language, "versions.json")
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf-8")) as LegalArchiveManifest) : {}
}

/** Archived versions a reader of this language can open, newest first. */
export function listArchivedVersions(
  slug: LegalDocumentSlug,
  language: LegalLanguage,
  archiveDir = getLegalArchiveDir()
): string[] {
  const languages: LegalLanguage[] = language === "en" ? ["en"] : [language, "en"]
  const versions = languages.flatMap((code) =>
    (loadArchiveManifest(code, archiveDir)[slug] ?? []).map((entry) => entry.version)
  )
  return [...new Set(versions)].sort().reverse()
}

/**
 * One superseded version, in the requested language or in English when it was
 * published in English only. The file holds the text with the operator's details
 * already filled in, so a later change of those details never rewrites it, and a
 * text that differs from its published hash stops the build.
 */
export function loadArchivedDocument(
  slug: LegalDocumentSlug,
  version: string,
  language: LegalLanguage,
  archiveDir = getLegalArchiveDir()
): ArchivedLegalDocument {
  const entryIn = (code: LegalLanguage) =>
    loadArchiveManifest(code, archiveDir)[slug]?.find((entry) => entry.version === version)
  const found = entryIn(language) ? language : "en"
  const entry = entryIn(found)
  if (!entry) throw new Error(`No archived version '${version}' of '${slug}'`)

  const raw = readFileSync(path.join(archiveDir, found, slug, `${version}.md`), "utf-8")
  const { frontMatter, body } = parseAndValidateLegalMarkdown(raw, slug)
  if (
    frontMatter.version !== version ||
    frontMatter.effectiveDate !== entry.effectiveDate ||
    computeDocumentHash(body) !== entry.sha256
  ) {
    throw new Error(`The archived '${slug}' ${version} (${found}) is not the text that was published`)
  }
  return { language: found, slug, frontMatter, interpolatedMarkdown: body }
}
