import { useLocale, useTranslations } from "next-intl"
import { Reveal } from "@/components/landing/reveal"
import { MockCashDrawerSummary } from "@/components/mock/MockCashDrawerSummary"
import type { AppLocale } from "@/i18n/locales"

/**
 * Cash drawer tile of the Financial summary chapter (POS2 §3C); keeps the old
 * `#cash-reconciliation` anchor. Shown as an example-data preview only: public
 * availability is still NO-GO under DR7, so nothing here promises it.
 */
export function CashReconciliation() {
  const t = useTranslations("home")
  const locale = useLocale() as AppLocale

  return (
    <div id="cash-reconciliation" className="flex flex-col">
      <Reveal>
        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {t("drawer.title")}
        </h3>
        <p className="mt-3 max-w-[54ch] text-[16px] leading-relaxed text-muted-foreground">{t("drawer.body")}</p>
      </Reveal>

      <Reveal delay={0.08} className="mt-6 flex-1">
        <MockCashDrawerSummary
          locale={locale}
          labels={{
            summary: t("drawer.summary"),
            caption: t("drawer.caption"),
          }}
        />
      </Reveal>
    </div>
  )
}
