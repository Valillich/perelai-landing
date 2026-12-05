import { useTranslations } from "next-intl"
import { Reveal } from "@/components/landing/reveal"
import { MockDriversBreakdown } from "@/components/mock/MockDriversBreakdown"
import { getFinanceTotals } from "@/lib/finance-fixture"
import { clientDisplayName } from "@/lib/mock-data"
import type { PublishedLocale } from "@/i18n/locales"

/** Breakdown tile of the Financial summary chapter; keeps the old `#finance-breakdown` anchor. */
export function Drivers({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home")
  const totals = getFinanceTotals()

  return (
    <div id="finance-breakdown" className="flex flex-col">
      <Reveal>
        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {t("drivers.title")}
        </h3>
        <p className="mt-3 max-w-[54ch] text-[16px] leading-relaxed text-muted-foreground">{t("drivers.body")}</p>
      </Reveal>

      <Reveal delay={0.08} className="mt-6 flex-1">
        <MockDriversBreakdown
          locale={locale}
          caption={t("finance.caption")}
          categories={totals.byCategory.map((category) => ({
            categoryId: category.categoryId,
            label:
              category.categoryId === "color"
                ? t("finance.fixture.category.color")
                : t("finance.fixture.category.styling"),
            settledRevenue: category.settledRevenue,
            expenses: category.expenses,
            calculatedProfit: category.calculatedProfit,
          }))}
          clients={totals.byClient.map((client) => ({
            ...client,
            label: clientDisplayName(locale, client.clientKey),
          }))}
        />
      </Reveal>
    </div>
  )
}
