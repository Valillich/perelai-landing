import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { CtaButton } from "@/components/cta-button"
import { Reveal } from "@/components/landing/reveal"
import type { CtaPosition } from "@/lib/analytics"
import { cn } from "@/lib/cn"
import type { PublishedLocale } from "@/i18n/locales"

interface CtaCardProps {
  locale: PublishedLocale
  /** English canonical path of the page the card sits on. */
  landingPath: string
  location: CtaPosition
  title: string
  body: string
  buttonLabel: string
  microcopy: ReactNode
  /** Optional second helper line under the button (e.g. the verification email note). */
  secondaryMicrocopy?: string
  /** Only niche pages carry an acquisition slug. */
  niche?: string
  className?: string
}

/**
 * The single closing-CTA block. Every page that ends in "create a workspace"
 * renders this one component, so the card and its button cannot drift apart
 * per page the way the homepage and pricing copies did.
 */
export function CtaCard({
  locale,
  landingPath,
  location,
  title,
  body,
  buttonLabel,
  microcopy,
  secondaryMicrocopy,
  niche,
  className,
}: CtaCardProps) {
  return (
    <Reveal className={cn("mx-auto max-w-3xl", className)}>
      <div className="rounded-[24px] border border-brand-600/15 bg-brand-600/5 p-8 text-center sm:p-12">
        <div className="mx-auto max-w-2xl space-y-8">
          <div className="space-y-4">
            <h2 className="text-balance text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[38px]">
              {title}
            </h2>
            <p className="text-pretty text-[17px] leading-relaxed text-muted-foreground">{body}</p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <CtaButton
              destination="signup"
              niche={niche}
              landingPath={landingPath}
              locale={locale}
              location={location}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-[16px] font-semibold text-white shadow-[0_10px_30px_rgba(106,76,255,0.24)] transition-colors hover:bg-brand-700 dark:text-background dark:hover:bg-brand-500"
            >
              {buttonLabel}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </CtaButton>
            <div className="space-y-1">
              <p className="text-[13px] text-subtle-text">{microcopy}</p>
              {secondaryMicrocopy ? (
                <p className="text-[13px] text-subtle-text">{secondaryMicrocopy}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  )
}
