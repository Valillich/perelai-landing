import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { validateLegalIdentityEnv } from "./env"
import { verifyDocumentApproval } from "./hash"
import { interpolateLegalTokens } from "./interpolate"
import { localizeLegalIdentity } from "./production-identity"
import { parseAndValidateLegalMarkdown } from "./schema"
import {
  LEGAL_DOCUMENT_SLUGS,
  slugToManifestKey,
  type LegalApprovalManifest,
  type LegalDocumentFrontMatter,
  type LegalDocumentSlug,
  type LegalIdentity,
  type LegalLanguage,
  type LoadedLegalDocument,
} from "./types"

export interface LoadLegalDocumentOptions {
  language?: LegalLanguage
  contentDir?: string
  identity?: LegalIdentity
  envSource?: Record<string, string | undefined>
  manifest?: LegalApprovalManifest
  isProduction?: boolean
}

export function getDefaultLegalContentDir(): string {
  return path.join(process.cwd(), "content/legal")
}

/**
 * Canonical legal routes must run the full production document gate (identity,
 * draft/TBD, approval manifest/hash) with no environment escape: a leaked
 * `LEGAL_DRAFT_PREVIEW` flag must never weaken the public canonical URL.
 * Draft documents are served only from the isolated `legal-preview` route,
 * which is the sole consumer of `isLegalDraftPreviewEnabled`.
 */
export function isLegalProductionGateEnabled(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return env.NODE_ENV === "production"
}

/**
 * `LEGAL_DRAFT_PREVIEW=true` enables ONLY the dedicated `/legal-preview/*`
 * surface (always noindex). It has no effect on canonical legal routes.
 */
export function isLegalDraftPreviewEnabled(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return env.LEGAL_DRAFT_PREVIEW === "true"
}

/** `versions.json` approves the English texts, `uk/versions.json` the Ukrainian ones. */
export function getApprovalManifestPath(contentDir: string, language: LegalLanguage = "en"): string {
  return path.join(contentDir, language === "en" ? "" : language, "versions.json")
}

export function loadApprovalManifest(
  contentDir = getDefaultLegalContentDir(),
  language: LegalLanguage = "en"
): LegalApprovalManifest {
  const manifestPath = getApprovalManifestPath(contentDir, language)
  if (!existsSync(manifestPath)) {
    // A translation is optional. Without a manifest none of its texts is approved.
    if (language !== "en") return {} as LegalApprovalManifest
    throw new Error(`Approval manifest file not found at: ${manifestPath}`)
  }

  const rawJson = readFileSync(manifestPath, "utf-8")
  try {
    return JSON.parse(rawJson) as LegalApprovalManifest
  } catch (err) {
    throw new Error(`Failed to parse approval manifest at ${manifestPath}: ${String(err)}`)
  }
}

/**
 * The language a site locale reads a document in. A translation counts as soon
 * as its text or its approval exists, so a half-installed or unapproved one
 * stops the production build instead of quietly falling back to English.
 */
export function resolveLegalLanguage(
  slug: LegalDocumentSlug,
  siteLocale: string,
  contentDir = getDefaultLegalContentDir()
): LegalLanguage {
  if (siteLocale !== "uk") return "en"
  const hasText = existsSync(path.join(contentDir, "uk", `${slug}.md`))
  const hasApproval = Boolean(loadApprovalManifest(contentDir, "uk")[slugToManifestKey(slug)])
  return hasText || hasApproval ? "uk" : "en"
}

/** Where a document really exists: search engines are pointed at these pages only. */
export interface LegalPublication {
  language: LegalLanguage
  /** Site locales that carry a text in their own language. */
  locales: PublishedLocale[]
  /** The locale showing a text in another language is a copy of that original. */
  isOriginal: boolean
}

export function getLegalPublication(
  slug: LegalDocumentSlug,
  siteLocale: PublishedLocale,
  contentDir = getDefaultLegalContentDir()
): LegalPublication {
  const language = resolveLegalLanguage(slug, siteLocale, contentDir)
  return {
    language,
    locales: PUBLISHED_LOCALES.filter((locale) => resolveLegalLanguage(slug, locale, contentDir) === locale),
    isOriginal: language === siteLocale,
  }
}

const datesOf = ({ version, effectiveDate, existingCustomersFrom }: LegalDocumentFrontMatter) =>
  `${version} (${[effectiveDate, existingCustomersFrom].filter(Boolean).join(", ")})`

/**
 * Loads, parses, interpolates and verifies a canonical legal document.
 * 
 * In production mode (`isProduction: true`), rejects if any production gate fails:
 * - status === 'draft'
 * - unresolved [TBD]
 * - unresolved tokens
 * - manifest unpopulated or hash mismatch
 * - a translation whose version or dates differ from the English text
 */
export function loadLegalDocument(
  slug: LegalDocumentSlug,
  options: LoadLegalDocumentOptions = {}
): LoadedLegalDocument {
  if (!LEGAL_DOCUMENT_SLUGS.includes(slug)) {
    throw new Error(`Unknown legal document slug: '${slug}'. Allowed: ${LEGAL_DOCUMENT_SLUGS.join(", ")}`)
  }

  const language = options.language ?? "en"
  const contentDir = options.contentDir ?? getDefaultLegalContentDir()
  const isProduction = options.isProduction ?? (process.env.NODE_ENV === "production")

  const readDocument = (from: LegalLanguage) => {
    const filePath = path.join(contentDir, from, `${slug}.md`)
    if (!existsSync(filePath)) {
      throw new Error(`Legal document file not found: ${filePath}`)
    }
    const rawContent = readFileSync(filePath, "utf-8")
    return { rawContent, ...parseAndValidateLegalMarkdown(rawContent, slug) }
  }
  const { rawContent, frontMatter, body } = readDocument(language)

  // Resolve identity
  const identity =
    options.identity ??
    validateLegalIdentityEnv(options.envSource ?? process.env, { isProduction })

  // Interpolate tokens & optional blocks into the markdown body
  const interpolatedMarkdown = interpolateLegalTokens(body, localizeLegalIdentity(identity, language))

  // Load manifest (or use provided)
  const manifest = options.manifest ?? loadApprovalManifest(contentDir, language)

  // Verify approval and compute immutable hash
  const verification = verifyDocumentApproval({
    slug,
    frontMatter,
    renderedContent: interpolatedMarkdown,
    manifest,
  })

  if (language !== "en") {
    const { frontMatter: source } = readDocument("en")
    if (
      source.version !== frontMatter.version ||
      source.effectiveDate !== frontMatter.effectiveDate ||
      source.existingCustomersFrom !== frontMatter.existingCustomersFrom
    ) {
      verification.blockedReasons.push({
        code: "TRANSLATION_OUTDATED",
        message: `The '${language}' text of '${slug}' is ${datesOf(frontMatter)}, the English one is ${datesOf(source)}.`,
      })
      verification.validForProduction = false
    }
  }

  if (isProduction && !verification.validForProduction) {
    const reasonList = verification.blockedReasons.map((r) => `- [${r.code}] ${r.message}`).join("\n")
    throw new Error(
      `Production validation failed for legal document '${slug}' (${language}):\n${reasonList}`
    )
  }

  return {
    language,
    slug,
    frontMatter,
    rawMarkdown: rawContent,
    interpolatedMarkdown,
    renderedHash: verification.computedSha256,
    verification,
  }
}

/**
 * Loads and inspects all canonical legal documents for preview or pre-flight verification.
 */
export function loadAllLegalDocuments(
  options: LoadLegalDocumentOptions = {}
): Record<LegalDocumentSlug, LoadedLegalDocument> {
  const result = {} as Record<LegalDocumentSlug, LoadedLegalDocument>
  for (const slug of LEGAL_DOCUMENT_SLUGS) {
    result[slug] = loadLegalDocument(slug, options)
  }
  return result
}
