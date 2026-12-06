import { TicketPercent } from "lucide-react"
import { useTranslations } from "next-intl"
import { getPilotBonusValues, isPilotBonusLive } from "@/content/pilot-bonus"
import { CopyContactField } from "./copy-contact-field"
import { Link } from "@/i18n/navigation"
import type { PublishedLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"

interface InstallPilotBonusProps {
  locale: PublishedLocale
  /** From `getPricingContactEmail()`, the same address as the help card. */
  email: string
  className?: string
}

/**
 * CF-15 pilot bonus, under the help card on `/install`.
 *
 * Codes are issued by hand on request, so there is no code on the page: the
 * one paragraph above the contact fields carries every term in one form for all
 * locales (owner decision 2026-12-06) — who can ask, the discount as a percent
 * of the first paid month, automatic renewal at the regular price, that Paddle
 * Checkout shows the amounts and taxes before payment, the request and use
 * dates in UTC, the online place and that codes are limited. No money
 * amounts, no crossed-out prices, no counter.
 *
 * Shows only inside the request window and while codes remain
 * (`isPilotBonusLive`); closing it does not affect codes already issued.
 *
 * Only the copy controls need client interaction.
 */
export function InstallPilotBonus({ locale, email, className }: InstallPilotBonusProps) {
  const t = useTranslations("devices.pilotBonus")
  if (!isPilotBonusLive()) return null

  const values = getPilotBonusValues(locale)
  const copyLabels = { copy: t("copy"), copied: t("copied"), failed: t("copyFailed") }
  const noteLink = "font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-600"

  return (
    <section
      id="pilot-bonus"
      aria-labelledby="install-pilot-bonus-title"
      className={cn(
        "scroll-mt-24 rounded-[24px] border border-dashed border-border bg-background/70 p-6 sm:p-8",
        className,
      )}
    >
      <h2
        id="install-pilot-bonus-title"
        className="flex items-center gap-2.5 text-[18px] font-semibold tracking-tight text-foreground sm:text-[20px]"
      >
        <TicketPercent aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
        {t("title", values)}
      </h2>
      <p
        id="install-pilot-bonus-terms"
        className="mt-3 text-pretty text-[15px] leading-relaxed text-foreground sm:text-[16px]"
      >
        {t("offer", values)}
      </p>
      <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <CopyContactField label={t("recipient")} value={email} labels={copyLabels} />
        <CopyContactField label={t("subjectLabel")} value={t("mailSubject")} labels={copyLabels} />
      </div>
      <div className="mt-4 space-y-1.5 text-[13px] leading-relaxed text-muted-foreground">
        <p>{t("optional")}</p>
        <p id="install-pilot-bonus-privacy">{t("privacy")}</p>
        <p>
          {t.rich("terms", {
            link: (chunks) => (
              <Link href="/legal/billing" className={noteLink}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </section>
  )
}
