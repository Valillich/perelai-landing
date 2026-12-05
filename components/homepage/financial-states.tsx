import { Layers } from "lucide-react"
import { useTranslations } from "next-intl"

/** The separate-states thesis, set inside the Financial summary chapter. */
export function FinancialStates() {
  const t = useTranslations("home")

  return (
    <p className="mt-8 flex max-w-[54ch] gap-3 border-l-2 border-brand-600 pl-4 text-[15px] leading-relaxed text-foreground">
      <Layers aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
      <span>{t("states.title")}</span>
    </p>
  )
}
