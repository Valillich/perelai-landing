import { ArrowLeft, ChevronRight, Layers, Users, type LucideIcon } from "lucide-react"
import type { ReactNode, Ref } from "react"
import { railLabel } from "@/components/mock/MockDesktopRail"
import { RegionCurrency } from "@/components/mock/region-currency"
import type { AppLocale } from "@/i18n/locales"
import { installPhoneLabel, type InstallServiceRow } from "@/lib/install-demo"

export type InstallSettingsView = "root" | "services"

interface InstallSettingsScreenProps {
  locale: AppLocale
  view: InstallSettingsView
  /** The Services & Expenses list (`buildInstallServices`). */
  services: InstallServiceRow[]
  onOpenServices: () => void
  onBack: () => void
  /** Takes focus when Back returns to the root. */
  servicesRowRef?: Ref<HTMLButtonElement>
  /** Takes focus when the services list opens. */
  backRef?: Ref<HTMLButtonElement>
}

/**
 * The app's Settings tab at phone size, with the one path the demo opens.
 *
 * Root (`SettingsPage`): the "Work organization" section with its two tiles,
 * as `CabinetGridSection` / `CabinetGridItem` draw them. Only Services &
 * Expenses is a control; Team is drawn but inert (no chevron, no focus, no
 * hover), because the demo has no staff to show behind it. The rest of the
 * page (workspace card, booking link, privacy mode, account) is left out: it
 * needs a workspace, a link and a person the fixture doesn't have.
 *
 * Services (`ServicesEditorPage`): its header (Back, title, hint) and one card
 * per service with the name and price, read-only. No duration (the fixture
 * has none), no tabs, drag handles, add or save — nothing that would edit.
 */
export function InstallSettingsScreen({
  locale,
  view,
  services,
  onOpenServices,
  onBack,
  servicesRowRef,
  backRef,
}: InstallSettingsScreenProps) {
  const label = (key: Parameters<typeof installPhoneLabel>[1]) => installPhoneLabel(locale, key)

  if (view === "services") {
    return (
      <div className="mx-auto w-full max-w-[360px]" data-settings-view="services">
        <div className="-mx-3 -mt-3 mb-3 flex items-center gap-3 border-b border-border px-3 py-3">
          <button
            ref={backRef}
            type="button"
            onClick={onBack}
            aria-label={label("back")}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <h3 className="text-[18px] font-semibold leading-tight text-foreground">
              {label("services_editor.header_title")}
            </h3>
            <p className="text-[13px] text-muted-foreground">{label("settings_page.services_expenses_hint")}</p>
          </div>
        </div>

        <ul className="flex flex-col gap-3">
          {services.map((service) => (
            <li
              key={service.name}
              data-service-row=""
              className="rounded-2xl border border-border bg-card p-3 shadow-sm"
            >
              <p className="mb-2 text-[15px] font-semibold leading-tight text-foreground">{service.name}</p>
              <div className="flex w-1/2 min-w-0 flex-col rounded-lg border border-border bg-muted px-2 py-1.5">
                <span className="text-[9px] font-medium uppercase leading-tight text-muted-foreground">
                  {label("services_editor.price")}
                </span>
                <RegionCurrency
                  amount={service.price}
                  locale={locale}
                  className="mock-money text-[13px] font-bold text-foreground"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[360px]" data-settings-view="root">
      <h3 className="mock-calendar-title mb-2 flex min-h-11 items-center">
        <span className="mock-calendar-month">{railLabel(locale, "settings")}</span>
      </h3>

      <section className="space-y-3">
        <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">
          {label("settings_sections.work_organization")}
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div data-settings-tile="static" className={TILE}>
            <TileBody
              icon={Users}
              iconClassName="bg-[#ECFDF5] text-[#059669]"
              title={label("settings_page.team")}
              hint={label("settings_page.team_hint")}
            />
          </div>
          <button
            ref={servicesRowRef}
            type="button"
            onClick={onOpenServices}
            data-settings-tile="services"
            className={`${TILE} transition-colors hover:bg-brand-600/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600`}
          >
            <TileBody
              icon={Layers}
              iconClassName="bg-[#DBEAFE] text-[#2563EB]"
              title={label("settings_page.services_expenses")}
              hint={label("settings_page.services_expenses_hint")}
              chevron
            />
          </button>
        </div>
      </section>
    </div>
  )
}

const TILE =
  "flex min-h-[108px] min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-3 text-left shadow-[0_4px_12px_rgba(16,24,40,0.04)]"

function TileBody({
  icon: Icon,
  iconClassName,
  title,
  hint,
  chevron = false,
}: {
  icon: LucideIcon
  iconClassName: string
  title: ReactNode
  hint: ReactNode
  chevron?: boolean
}) {
  return (
    <>
      <span aria-hidden="true" className={`flex size-9 items-center justify-center rounded-lg ${iconClassName}`}>
        <Icon className="size-5" />
      </span>
      <span className="mt-3 flex items-end justify-between gap-2">
        <span className="block min-w-0">
          <span className="block hyphens-auto break-words text-[14px] font-semibold leading-tight text-foreground">
            {title}
          </span>
          <span className="mt-0.5 line-clamp-2 block text-[11px] text-muted-foreground">{hint}</span>
        </span>
        {chevron ? <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
      </span>
    </>
  )
}
