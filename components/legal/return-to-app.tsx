"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { analytics, trackAnalyticsEventOnce } from "@/lib/analytics"
import { LEGAL_COPY } from "@/lib/legal/copy"
import {
  buildLegalReturnDestination,
  validReturnFrom,
  type LegalReturnDestination,
  type LegalReturnFrom,
  type LegalReturnInput,
  type LegalReturnLabels,
} from "@/lib/legal/return"

export {
  buildLegalReturnDestination,
  type LegalReturnDestination,
  type LegalReturnFrom,
  type LegalReturnInput,
  type LegalReturnLabels,
}

type ReturnToAppLabels = LegalReturnLabels & Record<"home" | "closeTab" | "closeHint", string>

const DEFAULT_LABELS: ReturnToAppLabels = {
  ...LEGAL_COPY.en.returnTo,
  login: "← Back to log in",
  register: "← Back to sign up",
  forgot: "← Back to password recovery",
  booking: "← Back to booking",
}

/** Renders a safe return link from already-parsed legal query fields. */
export function ReturnToApp({
  labels = DEFAULT_LABELS,
  ...input
}: LegalReturnInput & { labels?: Partial<ReturnToAppLabels> }) {
  const destination = buildLegalReturnDestination(input)
  const resolvedLabels = { ...DEFAULT_LABELS, ...labels }
  const fallbackHref = input.locale === "en" ? "/" : `/${input.locale}`

  useEffect(() => {
    trackAnalyticsEventOnce(`legal_viewed:${input.page}:${input.version ?? "unknown"}:${input.locale}:${destination?.from ?? ""}`, {
      name: "legal_viewed",
      properties: {
        document: input.page,
        version: input.version ?? "unknown",
        locale: input.locale,
        from: destination?.from ?? null,
      },
    })
  }, [destination?.from, input.locale, input.page, input.version])

  if (!destination) {
    return (
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <a
          href={fallbackHref}
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-brand-600 transition-colors hover:text-brand-700"
        >
          {resolvedLabels.home}
        </a>
        <span className="text-[13px] text-muted-foreground">{resolvedLabels.closeTab}</span>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <a
        href={destination.href}
        onClick={() => {
          analytics.track({
            name: "legal_return_clicked",
            properties: {
              document: input.page,
              from: destination.from,
              destination: destination.destination,
            },
          })
        }}
        className="inline-flex items-center gap-2 text-[14px] font-semibold text-brand-600 transition-colors hover:text-brand-700"
      >
        {resolvedLabels[destination.from]}
      </a>
      {destination.showCloseInstruction && (
        <span className="text-[13px] text-muted-foreground">
          {resolvedLabels.closeHint}
        </span>
      )}
    </div>
  )
}

/** Reads only the documented legal query allowlist before delegating to ReturnToApp. */
export function LegalReturnToApp({
  page,
  locale,
  version,
  labels,
}: Pick<LegalReturnInput, "page" | "locale" | "version"> & {
  labels?: Partial<ReturnToAppLabels>
}) {
  const searchParams = useSearchParams()
  const from = validReturnFrom(searchParams.get("from"))

  if (!from) {
    return null
  }

  return (
    <ReturnToApp
      page={page}
      locale={locale}
      version={version}
      from={from}
      niche={searchParams.get("niche")}
      offer={searchParams.get("offer")}
      company={searchParams.get("company")}
      labels={labels}
    />
  )
}
