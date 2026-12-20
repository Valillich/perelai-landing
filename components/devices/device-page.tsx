import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { CtaButton } from "@/components/cta-button"
import { CopyContactField } from "@/components/devices/copy-contact-field"
import { DeviceShowcase } from "@/components/devices/device-showcase"
import { FaqAccordion } from "@/components/faq-accordion"
import { InstallHelpCard } from "@/components/devices/install-help-card"
import { InstallPhoneDemo } from "@/components/devices/install-phone-demo"
import { InstallPilotBonus } from "@/components/devices/install-pilot-bonus"
import { InstallSteps } from "@/components/devices/install-steps"
import { PhoneResult } from "@/components/devices/phone-result"
import { IphoneGuideLink, PlatformGuide } from "@/components/devices/platform-guide"
import { FixedMarket } from "@/components/mock/region-currency"
import type { PublishedLocale } from "@/i18n/locales"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { buildInboxDemoVisits } from "@/lib/inbox-demo-visits"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { buildInstallMonth } from "@/lib/demo-calendar"
import {
  buildInstallClients,
  buildInstallDemoDataset,
  buildInstallServices,
} from "@/lib/install-demo"
import { formatDemoVisitTime, visitPrepaymentValues } from "@/lib/launch-demo-fixture"
import { EXAMPLE_MARKET } from "@/lib/market"
import { MOCK_REFERENCE } from "@/lib/mock-reference"
import { getPricingContactEmail } from "@/lib/pricing-contact"
import { siteConfig } from "@/lib/site"

/** The build's reference instant — SSG output stays byte-identical between builds in a month. */
const REFERENCE_INSTANT = MOCK_REFERENCE
const TEMPLATE = "independent_colorist"
const LANDING_PATH = "/install"
/** The app's public host for step text and art, e.g. `perelai.app`. */
const APP_HOST = new URL(siteConfig.links.app).host

interface DevicePageProps {
  locale: PublishedLocale
}

/**
 * Long-form `/install` composition (plan §7.1). Consumed by DVC4's route —
 * this module does not register navigation, metadata, or analytics page views.
 */
export function DevicePage({ locale }: DevicePageProps) {
  // One example currency for every mock on the page (see `EXAMPLE_MARKET`).
  return (
    <FixedMarket market={EXAMPLE_MARKET}>
      <DevicePageContent locale={locale} />
    </FixedMarket>
  )
}

function DevicePageContent({ locale }: DevicePageProps) {
  const t = useTranslations("devices")
  const tShowcase = useTranslations("home.hero.showcase")
  const dataset = buildAppScreenDataset(
    TEMPLATE,
    locale,
    EXAMPLE_MARKET,
    REFERENCE_INSTANT,
  )
  const paidLabel = inboxSettleLabel(locale, "visit_detail.mark_as_paid")
  const pendingLabel = tShowcase("pending")
  const supportEmail = getPricingContactEmail()
  // Open the calendar on the same prepayment example as the Inbox.
  const [demoVisit] = buildInboxDemoVisits(dataset)
  const demoDataset = buildInstallDemoDataset(dataset, demoVisit)
  // Amounts in the hint use the Inbox card's formatter; `/install` pins every
  // mock to `EXAMPLE_MARKET` (USD), which formats the same "$250".
  const demoValues = visitPrepaymentValues(locale)
  const copyLabels = { copy: t("help.copyField"), copied: t("help.copiedField"), failed: t("help.copyFieldFailed") }

  const faqs = [
    { q: t("faq.q1"), a: t("faq.a1") },
    { q: t("faq.q2"), a: t("faq.a2") },
    { q: t("faq.q3"), a: t("faq.a3") },
    { q: t("faq.q4"), a: t("faq.a4") },
    { q: t("faq.q5"), a: t("faq.a5") },
    { q: t("faq.q6"), a: t("faq.a6") },
  ] as const

  return (
    <div className="bg-background text-foreground">
      {/* 1. Hero — one action to try before any signup or install; the
          signup and the iPhone steps stay one press away. */}
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h1 className="text-balance text-[36px] font-bold leading-[1.05] tracking-tight text-foreground sm:text-[48px]">
              {t("hero.title")}
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted-foreground sm:text-[18px]">
              {t("hero.body")}
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-start">
              {/* Below `lg` the demo sits under this text; from `lg` it is beside it. */}
              <a
                href="#demo"
                className="inline-flex w-full items-center justify-center rounded-full bg-brand-600 px-6 py-3.5 text-[15px] font-semibold text-primary-foreground mock-cta-brand-shadow transition-colors hover:bg-brand-700 sm:w-auto lg:hidden dark:text-background dark:hover:bg-brand-500"
              >
                {t("hero.demo")}
              </a>
              <div className="flex flex-col items-center sm:items-start">
                <CtaButton
                  destination="signup"
                  landingPath={LANDING_PATH}
                  locale={locale}
                  location="install_hero_signup"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-6 py-3.5 text-[15px] font-semibold text-foreground backdrop-blur-xl transition-colors hover:bg-card sm:w-auto lg:border-transparent lg:bg-brand-600 lg:text-primary-foreground lg:shadow-[0_8px_24px_rgba(var(--brand-600-rgb),0.28)] lg:backdrop-blur-none lg:hover:bg-brand-700 lg:dark:text-background lg:dark:hover:bg-brand-500"
                >
                  {t("hero.signup")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </CtaButton>
                <p className="mt-2 text-[13px] text-subtle-text">{t("hero.trialMicro")}</p>
              </div>
            </div>
            <p className="mt-6 text-[15px] text-muted-foreground">
              {t.rich("hero.loginPrompt", {
                login: (chunks) => (
                  <CtaButton
                    destination="login"
                    landingPath={LANDING_PATH}
                    locale={locale}
                    location="install_login"
                    className="font-semibold text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-brand-600"
                  >
                    {chunks}
                  </CtaButton>
                ),
              })}
            </p>
            <p className="mt-2 text-[15px] text-muted-foreground">
              <IphoneGuideLink>{t("hero.iphoneLink")}</IphoneGuideLink>
            </p>
          </div>

          {/* The one task to try: mark the client's remaining payment as Paid,
              in a phone that behaves like the app. No scroll margin of its
              own: `html` already pads anchors by 6rem for the floating
              header, and a second 6rem would push the Paid button below a
              375×812 first screen. */}
          <div id="demo" className="relative lg:col-span-5">
            <InstallPhoneDemo
              dataset={demoDataset}
              month={buildInstallMonth(demoDataset, demoVisit)}
              clients={buildInstallClients(demoDataset, demoVisit)}
              services={buildInstallServices(demoDataset, demoVisit)}
              labels={{
                title: t("demo.title"),
                today: t("calendar.today"),
                empty: t("calendar.empty"),
                scheduled: t("calendar.scheduled"),
                task: t("demo.task", {
                  time: formatDemoVisitTime(locale, demoVisit.hourUtc),
                  paid: paidLabel,
                }),
                done: t("demo.done", demoValues),
                replay: tShowcase("inboxReplay"),
                unpaid: tShowcase("calendarUnpaid"),
              }}
            />
            <p className="mt-1 text-center text-[12px] font-medium text-subtle-text">{t("hero.caption")}</p>
          </div>
        </div>
      </section>

      {/* 1b. Help with the visitor's own services, right after the demo:
          the next step for someone who liked it, before any install steps. */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <InstallHelpCard email={supportEmail} className="mx-auto max-w-3xl" />
      </section>

      {/* 2. The result on iPhone (optionality only — other platforms' install benefits stay BLOCKED) */}
      <section className="border-t border-border px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)] lg:gap-16">
          <div>
            <h2 className="text-balance text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[36px]">
              {t("installBenefits.title")}
            </h2>
            <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted-foreground">
              {t("installBenefits.body")}
            </p>
            <div className="mt-8 rounded-[20px] border border-border bg-background p-6">
              <h3 className="text-[18px] font-semibold tracking-tight text-foreground">
                {t("installBenefits.fallbackTitle")}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {t("installBenefits.fallbackBody")}
              </p>
            </div>
          </div>
          <PhoneResult />
        </div>
      </section>

      {/* 3. Installation guidance — iPhone steps open by default, then the pilot bonus */}
      <section
        id="iphone"
        className="scroll-mt-20 border-t border-border bg-card-subtle px-4 py-20 sm:px-6 sm:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <PlatformGuide iphoneSteps={<InstallSteps locale={locale} appHost={APP_HOST} />} />
          <InstallPilotBonus locale={locale} email={supportEmail} className="mx-auto mt-10 max-w-3xl" />
        </div>
      </section>

      {/* 4. Responsive product proof */}
      <section className="border-t border-border bg-card-subtle px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <DeviceShowcase
            locale={locale}
            dataset={dataset}
            paidLabel={paidLabel}
            pendingLabel={pendingLabel}
          />
        </div>
      </section>

      {/* 5. Honest limitations — visible, not buried */}
      <section className="border-t border-border px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-balance text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[36px]">
            {t("limitations.title")}
          </h2>
          <ul className="mt-8 space-y-4 text-[16px] leading-relaxed text-muted-foreground">
            <li>{t("limitations.installVaries")}</li>
            <li>{t("limitations.noStore")}</li>
            <li>{t("limitations.online")}</li>
            <li>{t("limitations.browserDecides")}</li>
          </ul>
          <div className="mt-8 rounded-[20px] border border-border bg-card p-6">
            <h3 className="text-[18px] font-semibold tracking-tight text-foreground">
              {t("limitations.storeTitle")}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              {t.rich("limitations.storeBody", {
                steps: (chunks) => <IphoneGuideLink>{chunks}</IphoneGuideLink>,
              })}
            </p>
            {/* Install trouble has its own subject, apart from the services offer above. */}
            <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <CopyContactField label={t("help.recipient")} value={supportEmail} labels={copyLabels} />
              <CopyContactField label={t("help.subjectLabel")} value={t("limitations.supportSubject")} labels={copyLabels} />
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ — answers stay in the DOM (details content is always present) */}
      <section className="border-t border-border bg-card-subtle px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[36px]">
            {t("faq.title")}
          </h2>
          <FaqAccordion
            className="mt-10"
            items={faqs.map((faq) => ({ key: faq.q, question: faq.q, answer: faq.a }))}
          />
        </div>
      </section>

      {/* 7. Final CTA — create/login only; no install/download */}
      <section className="border-t border-border px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance text-[28px] font-bold leading-tight tracking-tight text-foreground sm:text-[38px]">
            {t("cta.title")}
          </h2>
          <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted-foreground">
            {t("cta.body")}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <CtaButton
              destination="signup"
              landingPath={LANDING_PATH}
              locale={locale}
              location="install_final_signup"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-[16px] font-semibold text-primary-foreground mock-cta-brand-shadow transition-colors hover:bg-brand-700 sm:w-auto dark:text-background dark:hover:bg-brand-500"
            >
              {t("cta.signup")}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </CtaButton>
            <CtaButton
              destination="login"
              landingPath={LANDING_PATH}
              locale={locale}
              location="install_login"
              className="inline-flex w-full items-center justify-center rounded-full border border-border bg-card/70 px-7 py-4 text-[16px] font-semibold text-foreground transition-colors hover:bg-card sm:w-auto"
            >
              {t("cta.login")}
            </CtaButton>
          </div>
          <p className="mt-4 text-[13px] text-subtle-text">{t("cta.micro")}</p>
        </div>
      </section>
    </div>
  )
}
