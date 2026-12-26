"use client"

import { Link } from "@/i18n/navigation"
import { useSearchParams } from "next/navigation"
import { ScrollEdges } from "@/components/scroll-edges"
import { LEGAL_COPY } from "@/lib/legal/copy"
import { legalReturnQuery } from "@/lib/legal/return"
import { LEGAL_DOCUMENT_SLUGS, type LegalDocumentSlug, type LegalLanguage } from "@/lib/legal/types"

interface LegalNavProps {
  currentSlug: LegalDocumentSlug
  language?: LegalLanguage
}

function LegalNavContent({
  currentSlug,
  language = "en",
  returnQuery = "",
}: LegalNavProps & { returnQuery?: string }) {
  const copy = LEGAL_COPY[language]

  return (
    <nav
      aria-label={copy.nav}
      className="my-6 border-b border-border print:hidden"
    >
      <ScrollEdges className="flex gap-1 overflow-x-auto pb-2 sm:flex-wrap">
        {LEGAL_DOCUMENT_SLUGS.map((slug) => {
          const isActive = slug === currentSlug
          const isRefundPolicy = slug === "billing"

          return (
            <Link
              key={slug}
              href={`/legal/${slug}${returnQuery}`}
              className={`inline-flex shrink-0 items-center rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-brand-600 text-white shadow-sm dark:text-background"
                  : isRefundPolicy
                    ? "bg-brand-600/10 text-brand-700 dark:text-accent-purple-text hover:bg-brand-600/15"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {copy.documents[slug].shortTitle}
            </Link>
          )
        })}
      </ScrollEdges>
    </nav>
  )
}

/** Server-rendered navigation used while the client URL context hydrates. */
export function LegalNavFallback(props: LegalNavProps) {
  return <LegalNavContent {...props} />
}

/** Adds only the validated app return context after the legal page hydrates. */
export function LegalNav(props: LegalNavProps) {
  const searchParams = useSearchParams()

  return <LegalNavContent {...props} returnQuery={legalReturnQuery(searchParams)} />
}
