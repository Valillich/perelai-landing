import { useTranslations } from "next-intl"
import { Reveal } from "@/components/landing/reveal"
import { MockFinanceKpis } from "@/components/mock/MockFinanceKpis"
import { FixedMarket } from "@/components/mock/region-currency"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { EXAMPLE_MARKET } from "@/lib/market"
import type { PublishedLocale } from "@/i18n/locales"
import { CashReconciliation } from "./cash-reconciliation"
import { ChapterEyebrow } from "./chapter-eyebrow"
import { Drivers } from "./drivers"
import { FinancialStates } from "./financial-states"

/**
 * Chapter 4 · Financial summary (DC3 + DC4): the one dark block on the page.
 * Brings together the period overview (revenue, recorded costs, calculated
 * profit by week and month), the separate-states thesis, the breakdown
 * (`#finance-breakdown`) and the cash drawer preview (`#cash-reconciliation`,
 * example data only — DR7). The stage carries `.dark`, so the mocks inside
 * render with the app's own dark tokens in either site theme. All amounts are
 * one example currency (USD).
 */
export function FinanceOverview({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home")
  // One example currency for the whole chapter: the cash drawer example
  // (`DRAWER_DEMO`) is fixed USD, so the overview and breakdown are pinned to
  // the US market too instead of following the visitor's region. The whole
  // homepage story is pinned the same way (`Homepage`).
  const market = EXAMPLE_MARKET
  const dataset = buildAppScreenDataset("independent_colorist", locale, market)

  return (
    <section id="finance-overview" className="px-3 py-12 sm:px-4 sm:py-16 lg:px-6">
      <FixedMarket market={market}>
        <div className="dark finance-stage mx-auto max-w-7xl rounded-[28px] px-4 py-14 text-foreground sm:rounded-[36px] sm:px-8 sm:py-20 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Reveal fade={false}>
                <ChapterEyebrow id="finance-overview" />
                <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {t("finance.title")}
                </h2>
                <p className="mt-6 max-w-[54ch] text-lg text-muted-foreground">{t("finance.body")}</p>
              </Reveal>
              <FinancialStates />
            </div>

            <Reveal delay={0.1}>
              <MockFinanceKpis
                dataset={dataset}
                categoryLabels={{
                  color: t("finance.fixture.category.color"),
                  styling: t("finance.fixture.category.styling"),
                }}
                openOrdersLabel={t("finance.fixture.openOrders")}
                summary={t("finance.summary")}
              />
            </Reveal>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-12 sm:mt-20 lg:grid-cols-2 lg:gap-10">
            <Drivers locale={locale} />
            <CashReconciliation />
          </div>
        </div>
      </FixedMarket>
    </section>
  )
}
