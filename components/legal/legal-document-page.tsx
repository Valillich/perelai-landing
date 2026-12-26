import { Suspense } from "react"
import { useTranslations } from "next-intl"
import {
  LegalBackHomeLink,
  LegalChromeProvider,
  LegalMarketingFooter,
  LegalMarketingHeader,
} from "@/components/legal/legal-marketing-chrome"
import { LegalMarkdownRenderer } from "@/components/legal/legal-markdown-renderer"
import { LegalNav, LegalNavFallback } from "@/components/legal/legal-nav"
import { LegalPrintButton } from "@/components/legal/legal-print-button"
import { LegalReturnToApp } from "@/components/legal/return-to-app"
import { UkrainianVersionLink } from "@/components/ukrainian-version-link"
import type { PublishedLocale } from "@/i18n/locales"
import { localizePath } from "@/i18n/paths"
import type { ArchivedLegalDocument } from "@/lib/legal/archive"
import { LEGAL_COPY } from "@/lib/legal/copy"
import type { LoadedLegalDocument } from "@/lib/legal/types"

export function LegalDocumentPage({
  document,
  locale,
  canonicalUrl,
  priorVersions = [],
  isPrior = false,
}: {
  document: LoadedLegalDocument | ArchivedLegalDocument
  locale: PublishedLocale
  canonicalUrl: string
  /** Archived versions to link to, newest first. */
  priorVersions?: string[]
  /** The document itself is an archived version. */
  isPrior?: boolean
}) {
  const t = useTranslations("legal")
  const { slug, language, frontMatter, interpolatedMarkdown } = document
  const copy = LEGAL_COPY[language]
  const documentName = copy.documents[slug].title
  const isDraft = frontMatter.status === "draft"
  const currentPath = `/legal/${slug}`
  const canonicalPath = isPrior ? `${currentPath}/${frontMatter.version}` : currentPath
  const returnLabels = {
    ...copy.returnTo,
    login: `← ${t("returnTo.login")}`,
    register: `← ${t("returnTo.register")}`,
    forgot: `← ${t("returnTo.forgot")}`,
    booking: `← ${t("returnTo.booking")}`,
  }

  return (
    <LegalChromeProvider>
      <main className="flex min-h-screen flex-col bg-background text-foreground print:bg-white print:text-black">
        <LegalMarketingHeader locale={locale} canonicalPath={canonicalPath} />
        {locale === "en" && <UkrainianVersionLink pathname={canonicalPath} />}

        <article className="flex-1 px-4 py-10 sm:px-6 sm:py-16 print:p-0 print:py-4">
          <div className="mx-auto max-w-4xl print:max-w-none">
            <div className="print:hidden">
              <Suspense fallback={null}>
                <LegalReturnToApp page={slug} locale={locale} version={frontMatter.version} labels={returnLabels} />
              </Suspense>
              <Suspense fallback={<LegalNavFallback currentSlug={slug} language={language} />}>
                <LegalNav currentSlug={slug} language={language} />
              </Suspense>
            </div>

          {/* DRAFT PREVIEW BANNER */}
          {isDraft && (
            <aside
              role="alert"
              className="my-6 rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 p-5 text-foreground print:hidden"
            >
              <div className="flex items-center gap-2 text-[14px] font-bold tracking-wide uppercase text-amber-700 dark:text-amber-400">
                <span aria-hidden="true">⚠️</span>
                <span>DRAFT — NOT FOR PRODUCTION OR RELIANCE</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                This is an unapproved working draft. Counsel and the business owner must resolve every{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]">[TBD]</code> marker,
                verify facts and jurisdiction enforceability, and record approval in the immutable manifest before
                production publication.
              </p>
              <p className="mt-2 text-[13px] text-muted-foreground">
                Notice: Draft documents are strictly excluded from production search indexing (<code>noindex</code>).
              </p>
            </aside>
          )}

          {isPrior && (
            <aside className="my-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-[14px] text-foreground">
              <p>
                <strong>{copy.priorNotice}</strong>{" "}
                <a
                  href={localizePath(locale, currentPath)}
                  className="inline-block font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700 print:hidden"
                >
                  {copy.priorNoticeLink}
                </a>
              </p>
            </aside>
          )}

          {/* Document Header & Versioning Details */}
          <header className="border-b border-border pb-6 pt-2 print:border-b-2 print:border-black">
            <p className="text-[13px] font-semibold uppercase tracking-wider text-brand-600 print:text-black">
              {copy.centre} · {documentName}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground print:text-black">
              <div>
                <strong className="font-semibold text-foreground print:text-black">{copy.version}</strong>{" "}
                <span className="font-mono">{frontMatter.version}</span>
              </div>
              <div>
                <strong className="font-semibold text-foreground print:text-black">{copy.effective}</strong>{" "}
                <span>{frontMatter.effectiveDate}</span>
              </div>
              {frontMatter.existingCustomersFrom && (
                <div>
                  <strong className="font-semibold text-foreground print:text-black">{copy.existingCustomers}</strong>{" "}
                  <span>{copy.existingCustomersFrom(frontMatter.existingCustomersFrom)}</span>
                </div>
              )}
              {frontMatter.lastReviewedDate && (
                <div>
                  <strong className="font-semibold text-foreground print:text-black">{copy.lastReviewed}</strong>{" "}
                  <span>{frontMatter.lastReviewedDate}</span>
                </div>
              )}
            </div>

            {frontMatter.existingCustomersFrom && !isPrior && (
              <p className="mt-3 text-[13px] text-muted-foreground print:text-black">{copy.existingCustomersNote}</p>
            )}

            {/* Archive links */}
            {!isPrior && (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 text-[13px] text-muted-foreground print:hidden">
                <span>{copy.priorVersions}</span>
                {priorVersions.length === 0 && <span className="text-subtle-text">{copy.priorVersionsNote}</span>}
                {priorVersions.map((version) => (
                  <a
                    key={version}
                    href={localizePath(locale, `${currentPath}/${version}`)}
                    className="inline-flex min-h-8 items-center font-mono text-brand-600 underline underline-offset-2 hover:text-brand-700"
                  >
                    {version}
                  </a>
                ))}
              </div>
            )}
          </header>

          {/* The page language has no approved text of its own */}
          {locale !== language && (
            <div className="my-6 rounded-xl border border-border bg-muted/30 p-4 text-[14px] text-muted-foreground print:hidden">
              <p>
                <strong>{t("englishNoticeTitle")}</strong> {t("englishNoticeText")}
              </p>
            </div>
          )}

          {/* Rendered Prose */}
          <div className="mt-8 prose prose-slate max-w-none dark:prose-invert print:prose-neutral" lang={language}>
            <LegalMarkdownRenderer content={interpolatedMarkdown} locale={locale} />
          </div>

          {/* Return Home Footer Navigation */}
          <div className="mt-14 flex items-center justify-between border-t border-border pt-8 print:hidden">
            <LegalBackHomeLink label={t("backHome")} />
            <LegalPrintButton label={copy.print} />
          </div>
        </div>
      </article>

      <LegalMarketingFooter locale={locale} canonicalPath={canonicalPath} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${documentName} — Perelai`,
            url: canonicalUrl,
            inLanguage: language,
          }),
        }}
      />
    </main>
  </LegalChromeProvider>
)
}
