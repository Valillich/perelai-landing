import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import { isPublishedLocale, PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { localizePath } from "@/i18n/paths"
import {
  LEGAL_COPY,
  LEGAL_DOCUMENT_SLUGS,
  listArchivedVersions,
  loadArchivedDocument,
  type LegalDocumentSlug,
  type LegalLanguage,
} from "@/lib/legal"
import { toAbsoluteLandingUrl } from "@/lib/seo"

type PageProps = {
  params: Promise<{ locale: string; document: string; version: string }>
}

export const dynamicParams = false

const languageOf = (locale: PublishedLocale): LegalLanguage => (locale === "uk" ? "uk" : "en")

export function generateStaticParams() {
  return PUBLISHED_LOCALES.flatMap((locale) =>
    LEGAL_DOCUMENT_SLUGS.flatMap((document) =>
      listArchivedVersions(document, languageOf(locale)).map((version) => ({ locale, document, version }))
    )
  )
}

async function loadPage(params: PageProps["params"]) {
  const { locale, document, version } = await params
  const slug = document as LegalDocumentSlug
  if (
    !isPublishedLocale(locale) ||
    !LEGAL_DOCUMENT_SLUGS.includes(slug) ||
    !listArchivedVersions(slug, languageOf(locale)).includes(version)
  ) {
    return null
  }
  return {
    locale,
    archived: loadArchivedDocument(slug, version, languageOf(locale)),
    url: toAbsoluteLandingUrl(localizePath(locale, `/legal/${slug}/${version}`)),
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await loadPage(params)
  if (!page) return {}
  const { slug, language, frontMatter } = page.archived
  const { title, description } = LEGAL_COPY[language].documents[slug]
  return {
    title: `${title}, ${frontMatter.version} — Perelai`,
    description,
    alternates: { canonical: page.url },
    // Search must lead to the current text only.
    robots: { index: false, follow: true },
  }
}

/** A superseded version at a permanent address. */
export default async function ArchivedLegalPage({ params }: PageProps) {
  const page = await loadPage(params)
  if (!page) notFound()
  return <LegalDocumentPage document={page.archived} locale={page.locale} canonicalUrl={page.url} isPrior />
}
