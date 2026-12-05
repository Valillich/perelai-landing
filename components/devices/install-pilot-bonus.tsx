import { useTranslations } from "next-intl"
import { getPilotBonusValues, isPilotBonusLive } from "@/content/pilot-bonus"
import { Link } from "@/i18n/navigation"
import type { PublishedLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"

interface InstallPilotBonusProps {
  locale: PublishedLocale
  className?: string
}

/**
 * CF-15 pilot bonus, next to the help card on `/install`.
 *
 * The discount, its single billing period, both first-month prices, the
 * standard renewal price with tax and the redemption cap stay in one
 * paragraph (promo-code legal spec §4). Standard prices are shown as they
 * are, never crossed out; there is no counter or deadline. Renders nothing
 * until the build enables it, so a merged branch cannot publish the offer.
 */
export function InstallPilotBonus({ locale, className }: InstallPilotBonusProps) {
  const t = useTranslations("devices.pilotBonus")
  if (!isPilotBonusLive()) return null

  const values = getPilotBonusValues(locale)

  return (
    <section
      id="pilot-bonus"
      aria-labelledby="install-pilot-bonus-title"
      className={cn(
        "scroll-mt-24 rounded-[24px] border border-border bg-card p-6 sm:p-8",
        className,
      )}
    >
      <h2
        id="install-pilot-bonus-title"
        className="text-[20px] font-bold tracking-tight text-foreground sm:text-[22px]"
      >
        {t("title")}
      </h2>
      <p className="mt-2 text-pretty text-[16px] leading-relaxed text-foreground">
        {t("offer", values)}
      </p>
      <div className="mt-5 rounded-[16px] bg-secondary px-4 py-3.5 sm:px-5">
        <p className="text-[15px] leading-relaxed text-foreground">
          {t.rich("code", {
            code: values.code,
            mark: (chunks) => (
              <code className="select-all whitespace-nowrap rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[15px] font-semibold tracking-wide">
                {chunks}
              </code>
            ),
          })}
        </p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{t("how")}</p>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
        {t.rich("terms", {
          link: (chunks) => (
            <Link
              href="/legal/billing"
              className="font-medium text-brand-600 underline-offset-2 hover:underline"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </section>
  )
}
