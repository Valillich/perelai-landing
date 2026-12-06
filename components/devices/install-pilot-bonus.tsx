import { ArrowUpRight, Mail, TicketPercent } from "lucide-react"
import { useTranslations } from "next-intl"
import { getPilotBonusValues, isPilotBonusLive } from "@/content/pilot-bonus"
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
 * one paragraph above the request link carries every term in one form for all
 * locales (owner decision 2026-12-06) — who can ask, the discount as a percent
 * of the first paid month, automatic renewal at the regular price, that Paddle
 * Checkout shows the amounts and taxes before payment, the request and use
 * dates in Kyiv time, the online place and that codes are limited. No money
 * amounts, no crossed-out prices, no counter.
 *
 * Shows only inside the request window and while codes remain
 * (`isPilotBonusLive`); closing it does not affect codes already issued.
 *
 * Server-only and script-free: the `mailto:` link sends no analytics, and
 * the copy (`devices.pilotBonus`) is kept out of client messages. Renders
 * nothing until the build enables it.
 */
export function InstallPilotBonus({ locale, email, className }: InstallPilotBonusProps) {
  const t = useTranslations("devices.pilotBonus")
  if (!isPilotBonusLive()) return null

  const values = getPilotBonusValues(locale)
  const subject = t("mailSubject")
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(t("mailBody"))}`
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
      <a
        href={mailto}
        aria-describedby="install-pilot-bonus-terms install-pilot-bonus-privacy"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-600/40 bg-card px-5 py-3 text-center text-[15px] font-semibold text-brand-700 transition-colors hover:border-brand-600 hover:bg-secondary sm:w-auto dark:text-brand-500"
      >
        <Mail aria-hidden="true" className="size-4 shrink-0" />
        {t("button")}
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
      </a>
      <div className="mt-4 space-y-1.5 text-[13px] leading-relaxed text-muted-foreground">
        <p>{t("optional")}</p>
        <p id="install-pilot-bonus-privacy">{t("privacy")}</p>
        <p>
          {t.rich("fallback", {
            subject,
            help: (chunks) => (
              <a href="#help" className={noteLink}>
                {chunks}
              </a>
            ),
          })}
        </p>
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
