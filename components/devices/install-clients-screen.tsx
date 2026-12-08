import { ArrowUpRight, ChevronRight, User } from "lucide-react"
import { railLabel } from "@/components/mock/MockDesktopRail"
import { RegionCurrency } from "@/components/mock/region-currency"
import type { AppLocale } from "@/i18n/locales"
import { installPhoneLabel, type InstallClientsView } from "@/lib/install-demo"

interface InstallClientsScreenProps {
  locale: AppLocale
  view: InstallClientsView
}

/**
 * The app's Clients screen (`ClientsPage`) at phone size: the KPI cards
 * (total, active with its share of the total, at risk, month revenue), then
 * one card per client with initials, the engagement status pill, time since
 * the last visit and LTV. Every label is the app's own string; the time since
 * the last visit is `Intl.RelativeTimeFormat`'s short form, on its own line
 * under the name so it is never cut off.
 *
 * Left out on purpose: the filter tabs and search (they would be dead
 * controls here) and the preferred-staff avatar (the fixture has no staff).
 * The KPI cards sit in a 2×2 grid instead of the app's sideways scroller, so
 * the month revenue that the demo payment changes is on screen.
 */
export function InstallClientsScreen({ locale, view }: InstallClientsScreenProps) {
  const label = (key: Parameters<typeof installPhoneLabel>[1]) => installPhoneLabel(locale, key)
  const activeShare = view.total > 0 ? Math.round((view.active / view.total) * 100) : 0

  const kpis = [
    { key: "total", title: label("clients_page.kpi_total"), value: <>{view.total}</> },
    {
      key: "active",
      title: label("clients_page.kpi_active"),
      value: <>{view.active}</>,
      trend: (
        <>
          <span className="flex items-center text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="size-3" aria-hidden="true" />
            {activeShare}%
          </span>
          <span className="truncate text-[10px] font-medium text-muted-foreground">
            {label("clients_page.kpi_of_total")}
          </span>
        </>
      ),
    },
    { key: "risk", title: label("clients_page.kpi_at_risk"), value: <>{view.atRisk}</> },
    {
      key: "revenue",
      title: label("clients_page.kpi_month_rev"),
      value: <RegionCurrency amount={view.monthRevenue} locale={locale} className="text-success" />,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <ul className="mb-4 grid grid-cols-2 gap-2.5">
        {kpis.map((kpi) => (
          <li key={kpi.key} data-client-kpi={kpi.key} className="mock-glass-frame rounded-[18px]! p-1.5!">
            <div className="mock-card-elevated px-3! py-2.5!">
              <p className="mb-1 line-clamp-2 h-[28px] text-[11px] font-medium uppercase leading-tight tracking-wider text-muted-foreground">
                {kpi.title}
              </p>
              <p className="mock-money h-7 truncate text-[20px] font-bold leading-7 tracking-tight text-foreground">
                {kpi.value}
              </p>
              <div className="mt-1 flex h-[18px] items-center gap-1">{kpi.trend}</div>
            </div>
          </li>
        ))}
      </ul>

      <ul className="flex flex-col gap-2.5">
        {view.rows.map((client) => (
          <li key={client.name} data-client-row="" className="mock-card-flat rounded-2xl p-3.5">
            <div className="flex items-start gap-3">
              <div className="relative shrink-0" aria-hidden="true">
                <div className="mock-brand-subtle flex size-11 items-center justify-center rounded-full border border-border text-[13px] font-bold text-brand-600">
                  {client.initials}
                </div>
                <div className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                  <User className="size-2.5" />
                </div>
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className="truncate text-[15px] font-semibold leading-none text-foreground">{client.name}</p>
                {/* Its own line: beside the status pill it would be cut off in a phone-width card. */}
                <p data-client-recency="" className="mt-1 text-[12px] font-medium leading-4 text-muted-foreground">
                  {client.lastVisitLabel}
                </p>
                <span className="mt-1.5 inline-flex items-center rounded-[10px] border border-success/25 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-success">
                  {label("clients_page.status_active")}
                </span>
              </div>

              <div className="shrink-0 text-right">
                <RegionCurrency
                  amount={client.ltv}
                  locale={locale}
                  className="mock-money block text-[15px] font-semibold text-success"
                />
                <div className="mt-1 flex items-center justify-end gap-1">
                  <span className="text-[10px] font-medium text-muted-foreground">{label("clients_page.ltv")}</span>
                  {client.growing ? <ArrowUpRight className="size-3 text-emerald-500" aria-hidden="true" /> : null}
                </div>
              </div>

              <ChevronRight className="size-5 shrink-0 self-center text-muted-foreground/60" aria-hidden="true" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
