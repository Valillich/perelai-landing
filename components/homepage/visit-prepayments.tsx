import { Check } from "lucide-react"
import { useTranslations } from "next-intl"
import { Reveal } from "@/components/landing/reveal"
import { MockVisitPrepaymentFlow } from "@/components/mock/MockVisitPrepaymentFlow"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { VISIT_PREPAYMENT_DEMO, formatVisitPrepaymentAmount } from "@/lib/launch-demo-fixture"
import { localePrimaryMarket } from "@/lib/market"
import type { PublishedLocale } from "@/i18n/locales"
import { ChapterEyebrow } from "./chapter-eyebrow"

const POINTS = ["point1", "point2", "point3"] as const

/**
 * Chapter 2 · Visit prepayments (DC3, FC11/FC11a). The same $250 / $50 / $200
 * visit as the hero demo and `#how`, before and at the appointment. Recording
 * a prepayment and the balance due work everywhere; online-booking rules (and
 * the waiver) only in supported markets after the business publishes its
 * prepayment terms, so that part is always qualified. Money reaches
 * the business's own account or payment link; Perelai does not process the
 * card payment. Refunds, retention and cancellation windows are deliberately
 * absent (FC10; windows only exist in some markets).
 */
export function VisitPrepayments({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home")
  const dataset = buildAppScreenDataset(
    "independent_colorist",
    locale,
    localePrimaryMarket(locale),
  )
  // Same service and client as the hero Inbox card for this visit.
  const serviceName = dataset.base.services.find((service) => service.nameKey.endsWith(".ic3"))?.name
    ?? dataset.base.services[0].name
  const clientName = dataset.base.clients[2] ?? dataset.base.clients[0]

  return (
    <section id="prepayments" className="home-band-raised border-y border-border py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="lg:order-2">
            <Reveal fade={false}>
              <ChapterEyebrow id="prepayments" />
              <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("prepayments.title")}
              </h2>
              <p className="mt-6 max-w-[54ch] text-lg text-muted-foreground">{t("prepayments.body")}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <ul className="mt-6 space-y-3">
                {POINTS.map((point) => (
                  <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-foreground">
                    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600/10 text-brand-600">
                      <Check className="size-3.5" />
                    </span>
                    <span>{t(`prepayments.${point}`)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:order-1">
            <MockVisitPrepaymentFlow
              locale={locale}
              serviceName={serviceName}
              clientName={clientName}
              labels={{
                summary: t("prepayments.summary"),
                caption: t("finance.caption"),
                tablist: t("prepayments.mock.tablist"),
                tabBefore: t("prepayments.mock.tabBefore"),
                tabAt: t("prepayments.mock.tabAt"),
                onlineBooking: t("prepayments.mock.onlineBooking"),
                status: t("prepayments.mock.status", {
                  amount: formatVisitPrepaymentAmount(VISIT_PREPAYMENT_DEMO.prepayment, locale),
                }),
                waiveHint: t("prepayments.mock.waiveHint"),
                marketNote: t("prepayments.mock.marketNote"),
              }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
