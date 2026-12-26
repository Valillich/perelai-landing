import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import { isPublishedLocale, PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { getLocalizedAlternates, localizePath } from "@/i18n/paths"
import {
  LEGAL_COPY,
  LEGAL_DOCUMENT_SLUGS,
  getLegalPublication,
  isLegalProductionGateEnabled,
  listArchivedVersions,
  loadLegalDocument,
  resolveLegalLanguage,
  type LegalDocumentSlug,
} from "@/lib/legal"
import { toAbsoluteLandingUrl } from "@/lib/seo"

type PageProps = {
  params: Promise<{ locale: string; document: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return PUBLISHED_LOCALES.flatMap((locale) =>
    LEGAL_DOCUMENT_SLUGS.map((document) => ({ locale, document }))
  )
}

/** `/uk` reads the approved Ukrainian text; every other locale reads English. */
function loadPageDocument(slug: LegalDocumentSlug, locale: PublishedLocale) {
  return loadLegalDocument(slug, {
    language: resolveLegalLanguage(slug, locale),
    isProduction: isLegalProductionGateEnabled(),
  })
}

/** An English text in a translated shell is the same document as the English page. */
function originalUrl(slug: LegalDocumentSlug, locale: PublishedLocale) {
  const { language } = getLegalPublication(slug, locale)
  return toAbsoluteLandingUrl(localizePath(language, `/legal/${slug}`))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, document } = await params
  if (!isPublishedLocale(locale) || !LEGAL_DOCUMENT_SLUGS.includes(document as LegalDocumentSlug)) {
    return {}
  }

  const slug = document as LegalDocumentSlug
  const doc = loadPageDocument(slug, locale)
  const meta = LEGAL_COPY[doc.language].documents[slug]
  const { locales, isOriginal } = getLegalPublication(slug, locale)
  const isDraft = doc.frontMatter.status === "draft"

  return {
    title: `${meta.title} — Perelai`,
    description: meta.description,
    alternates: {
      canonical: originalUrl(slug, locale),
      ...(isOriginal ? { languages: getLocalizedAlternates(`/legal/${slug}`, locale, locales) } : {}),
    },
    // Draft documents are strictly noindex per LGL-1
    robots: isDraft
      ? {
          index: false,
          follow: true,
          nocache: true,
          googleBot: {
            index: false,
            follow: true,
          },
        }
      : {
          index: true,
          follow: true,
        },
  }
}

export default async function LegalCanonicalPage({ params }: PageProps) {
  const { locale, document } = await params
  if (!isPublishedLocale(locale) || !LEGAL_DOCUMENT_SLUGS.includes(document as LegalDocumentSlug)) {
    notFound()
  }

  const slug = document as LegalDocumentSlug
  const canonicalUrl = originalUrl(slug, locale)
  const doc = loadPageDocument(slug, locale)

  const priorVersions = listArchivedVersions(slug, doc.language).filter((version) => version !== doc.frontMatter.version)

  return (
    <LegalDocumentPage
      document={doc}
      locale={locale as PublishedLocale}
      canonicalUrl={canonicalUrl}
      priorVersions={priorVersions}
    />
  )
}
