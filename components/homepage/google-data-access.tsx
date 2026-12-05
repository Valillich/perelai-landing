import { ArrowUpRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { isGoogleCalendarReleased } from "@/lib/google-calendar-release"
import { localizePath } from "@/i18n/paths"
import type { PublishedLocale } from "@/i18n/locales"

/**
 * Public, server-rendered disclosure: readable without login, JavaScript or
 * expansion. Compact tile in the Devices chapter (DC3).
 */
export function GoogleDataAccess({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home.googleAccess")

  return (
    <aside
      id="google-calendar"
      aria-labelledby="google-access-title"
      className="mx-auto mt-12 max-w-4xl rounded-2xl border border-border bg-card p-5 sm:mt-16 sm:p-6"
    >
      <h3 id="google-access-title" className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
        {t("title")}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-[14px] leading-relaxed text-muted-foreground md:grid-cols-2">
        <p>{t("signIn")}</p>
        <p>{t("calendar")}</p>
        {!isGoogleCalendarReleased() && <p>{t("availability")}</p>}
        <p>{t("optional")}</p>
      </div>
      <a
        href={localizePath(locale, "/legal/privacy")}
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-brand-600 underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
      >
        {t("privacyLink")}
        <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </aside>
  )
}
