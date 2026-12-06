import { useTranslations } from "next-intl"
import { DeviceDensityLadder } from "@/components/devices/device-density-ladder"
import { InstallHelpLink } from "@/components/devices/install-help-link"
import { Reveal } from "@/components/landing/reveal"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { EXAMPLE_MARKET } from "@/lib/market"
import { DeviceSectionTracker } from "@/components/analytics/device-section-tracker"
import type { PublishedLocale } from "@/i18n/locales"
import { ChapterEyebrow } from "./chapter-eyebrow"
import { GoogleDataAccess } from "./google-data-access"

/**
 * Chapter 6 · Devices: the device showcase on a dark stage, then the compact
 * Google sign-in and Calendar disclosure (`#google-calendar`), visible without
 * expanding anything.
 */
export function Devices({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home")
  const dataset = buildAppScreenDataset(
    "independent_colorist",
    locale,
    EXAMPLE_MARKET,
  )

  return (
    <section id="devices" className="relative py-20 sm:py-28">
      <DeviceSectionTracker surface="home" locale={locale} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <ChapterEyebrow id="devices" />
            <h2 className="text-balance text-[32px] font-bold leading-tight tracking-tight text-foreground sm:text-[42px]">
              {t("devices.title")}
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">
              {t("devices.body")}
            </p>
          </Reveal>
        </div>

        {/* Only the device showcase sits on a dark stage (like Financial
            summary); the heading and the Google block stay light. `.dark`
            renders the mocks with the app's own dark tokens. */}
        <Reveal delay={0.16} className="dark devices-stage mt-12 rounded-[28px] p-3 text-foreground sm:rounded-[36px] sm:p-6 lg:p-8">
          <DeviceDensityLadder
            dataset={dataset}
            labels={{
              summary: t("devices.summary"),
              paid: inboxSettleLabel(locale, "visit_detail.mark_as_paid"),
              pending: t("hero.showcase.pending"),
              caption: t("devices.caption"),
            }}
          />
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-8 text-center">
            <InstallHelpLink
              href="/install"
              sourceSurface="home_section"
              className="inline-flex items-center text-[15px] font-medium text-brand-600 underline decoration-brand-600/30 underline-offset-4 transition-colors hover:decoration-brand-600"
            >
              {t("devices.link")} →
            </InstallHelpLink>
          </div>
        </Reveal>

        {/* Outside Reveal and without disclosure: the Google purposes are in the initial HTML. */}
        <GoogleDataAccess locale={locale} />
      </div>
    </section>
  )
}
