import { Calendar, DollarSign, Settings, Users, type LucideIcon } from "lucide-react"
import {
  railLabel,
  type DesktopRailUiKey,
} from "@/components/mock/MockDesktopRail"
import type { AppLocale } from "@/i18n/locales"
import { cn } from "@/lib/cn"

/**
 * The four destinations the app's `BottomNavigation` renders, in its order.
 * Labels resolve through the same generated allowlist the rail uses, so the
 * two chromes can never disagree about what a destination is called.
 */
export const BOTTOM_NAV_TABS = [
  { id: "calendar", icon: Calendar, key: "nav.calendar" },
  { id: "clients", icon: Users, key: "clients" },
  { id: "finance", icon: DollarSign, key: "finance" },
  { id: "settings", icon: Settings, key: "settings" },
] as const satisfies ReadonlyArray<{
  id: string
  icon: LucideIcon
  key: DesktopRailUiKey
}>

export type BottomNavTabId = (typeof BOTTOM_NAV_TABS)[number]["id"]

interface MockBottomNavProps {
  locale: AppLocale
  activeTab: BottomNavTabId
  /** The destinations to show, in the app's order; all four by default. */
  tabs?: readonly BottomNavTabId[]
  compact?: boolean
  /**
   * Makes every destination a real button (accessible name on each,
   * `aria-current` on the active one). Without it the bar is a static
   * picture, as in `MockMobileShell`.
   */
  onSelect?: (tab: BottomNavTabId) => void
  className?: string
}

/**
 * The bottom navigation pill (`apps/web/src/components/layout/BottomNavigation.tsx`),
 * which labels the current destination only.
 */
export function MockBottomNav({
  locale,
  activeTab,
  tabs,
  compact = false,
  onSelect,
  className,
}: MockBottomNavProps) {
  const shown = tabs ? BOTTOM_NAV_TABS.filter((tab) => tabs.includes(tab.id)) : BOTTOM_NAV_TABS

  return (
    <div className={cn("mx-auto flex w-full max-w-[400px] items-center justify-between gap-1 rounded-full border border-border bg-card p-1.5 mock-bottom-bar-shadow", className)}>
      {shown.map((tab) => {
        const Icon = tab.icon
        const isActive = tab.id === activeTab
        const label = railLabel(locale, tab.key)
        const itemClassName = cn(
          "flex min-w-0 flex-col items-center justify-center gap-[3px] rounded-full py-2",
          compact && isActive ? "flex-[1.35]" : "flex-1",
          isActive ? "bg-brand-600/[0.08] text-brand-600" : "text-muted-foreground",
        )
        const content = (
          <>
            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            {/* The app labels the current tab only. */}
            {isActive ? (
              <span className={cn(
                "max-w-full truncate font-bold leading-none",
                compact ? "px-0.5 text-center text-[8px]" : "text-[9px]",
              )}>
                {label}
              </span>
            ) : null}
          </>
        )

        return onSelect ? (
          <button
            key={tab.id}
            type="button"
            aria-label={label}
            aria-current={isActive ? "true" : undefined}
            onClick={() => onSelect(tab.id)}
            className={cn(
              itemClassName,
              "min-h-11 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
            )}
          >
            {content}
          </button>
        ) : (
          <div key={tab.id} className={itemClassName}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
