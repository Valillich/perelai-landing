import { MockBottomNav, type BottomNavTabId } from "@/components/mock/MockBottomNav"
import { MockCalendarScreen } from "@/components/mock/MockCalendarScreen"
import { cn } from "@/lib/cn"
import type { AppScreenDataset } from "@/lib/app-screen-mock"

interface MockMobileShellProps {
  dataset: AppScreenDataset
  paidLabel: string
  pendingLabel: string
  activeTab?: BottomNavTabId
  compactCalendar?: boolean
  className?: string
}

/**
 * The phone composition: the shipped Calendar screen plus the bottom navigation
 * pill (`apps/web/src/components/layout/BottomNavigation.tsx`), which shows the
 * label only for the current destination.
 *
 * The bar exists here for one reason: a resized website and a real application
 * differ in exactly one visible place, the navigation chrome. Rendering the
 * bottom bar against `MockDesktopShell`'s 82px rail *is* the responsive claim,
 * made before anything is read.
 */
export function MockMobileShell({
  dataset,
  paidLabel,
  pendingLabel,
  activeTab = "calendar",
  compactCalendar = false,
  className,
}: MockMobileShellProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex w-full flex-col justify-end gap-3 bg-background", className)}
    >
      {/*
        `min-h-0` + `overflow-hidden` so a height-clamped frame crops the screen
        from the bottom of the flex line rather than pushing the navigation bar
        out of view. The bar is the reason this shell exists.
      */}
      <div className="min-h-0 flex-1 overflow-hidden px-3 pt-3">
        <MockCalendarScreen
          dataset={dataset}
          paidLabel={paidLabel}
          pendingLabel={pendingLabel}
          compact={compactCalendar}
        />
      </div>

      <div className="shrink-0 px-3 pb-3">
        <MockBottomNav
          locale={dataset.locale}
          activeTab={activeTab}
          compact={compactCalendar}
        />
      </div>
    </div>
  )
}
