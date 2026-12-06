import { LandingHeader } from "@/components/landing/landing-header"
import { LandingFooter } from "@/components/landing/landing-footer"
import { Hero } from "./hero"
import { Operations } from "./operations"
import { VisitPrepayments } from "./visit-prepayments"
import { ConnectedRecords } from "./connected-records"
import { Collaboration } from "./collaboration"
import { FinanceOverview } from "./finance-overview"
import { Devices } from "./devices"
import { Setup } from "./setup"
import { Not } from "./not"
import { NicheRouter } from "./niche-router"
import { Faq } from "./faq"
import { FinalCta } from "./final-cta"
import { FeatureNavigator } from "./feature-navigator"
import { PageViewTracker } from "@/components/analytics/page-view-tracker"
import { FixedMarket } from "@/components/mock/region-currency"
import { EXAMPLE_MARKET } from "@/lib/market"
import type { PublishedLocale } from "@/i18n/locales"

/**
 * Hero → #how → six feature chapters (DC3: booking & Inbox, prepayments,
 * payments & packages, the dark financial summary, team, devices) → Not →
 * niches → FAQ → closing CTA. Sections after the feature zone render lazily
 * (`home-deferred`) so FeatureNavigator's measurements are never affected.
 * Every mock shows one example currency (`EXAMPLE_MARKET`), not the
 * visitor's region, so `$` and `£` never mix on the page.
 */
export function Homepage({ locale }: { locale: PublishedLocale }) {
  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <PageViewTracker landingPath="/" locale={locale} pageType="home" />
      <LandingHeader locale={locale} sectionAnchors />
      <FixedMarket market={EXAMPLE_MARKET}>
        <div className="flex-1">
          <Hero locale={locale} />
          <Setup locale={locale} />
          <div data-feature-zone className="relative pb-[calc(6rem+env(safe-area-inset-bottom))] feature-compact:grid feature-compact:grid-cols-[minmax(0,1fr)_minmax(0,72rem)_minmax(0,1fr)] feature-compact:pb-0">
            <FeatureNavigator />
            <div data-feature-content className="min-w-0 feature-compact:col-start-2 feature-compact:row-start-1">
              <Operations locale={locale} />
              <VisitPrepayments locale={locale} />
              <ConnectedRecords locale={locale} />
              <FinanceOverview locale={locale} />
              <Collaboration locale={locale} />
              <Devices locale={locale} />
            </div>
          </div>
          <div className="home-deferred">
            <Not />
          </div>
          <div className="home-deferred">
            <NicheRouter />
          </div>
          <div className="home-deferred">
            <Faq />
          </div>
          <FinalCta locale={locale} />
        </div>
      </FixedMarket>
      <LandingFooter locale={locale} />
    </main>
  )
}
