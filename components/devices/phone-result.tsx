import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { DeviceFrame } from "@/components/devices/device-frame"
import { BRAND_MARK_SRC } from "@/components/landing/brand-mark-src"
import { MockMobileShell } from "@/components/mock/MockMobileShell"
import type { AppScreenDataset } from "@/lib/app-screen-mock"
import { cn } from "@/lib/cn"

/**
 * The Perelai icon as it sits on a Home Screen: the brand mark on the brand
 * fill, drawn as a CSS background so the mock needs no image element.
 */
export function PerelaiHomeIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block shrink-0 bg-brand-600 bg-cover bg-center", className)}
      style={{ backgroundImage: `url(${BRAND_MARK_SRC})` }}
    />
  )
}

/** Neutral placeholder tiles: no other app's icon, no Apple glyph. */
const GRID_TILES = 12
const PERELAI_TILE = 5

function HomeScreenMock({ iconLabel }: { iconLabel: string }) {
  return (
    <div aria-hidden="true" className="flex h-full w-full flex-col justify-between bg-background px-3 pb-3 pt-6">
      <div className="grid grid-cols-3 gap-x-2.5 gap-y-3.5">
        {Array.from({ length: GRID_TILES }, (_, index) =>
          index === PERELAI_TILE ? (
            <div key={index} className="flex flex-col items-center gap-1">
              <span className="relative block w-full">
                <PerelaiHomeIcon className="aspect-square w-full rounded-[24%] shadow-[0_4px_10px_rgba(106,76,255,0.35)]" />
                <span className="pointer-events-none absolute -inset-[3px] rounded-[28%] ring-2 ring-brand-600/70" />
              </span>
              <span className="whitespace-nowrap text-[8px] font-semibold leading-none text-foreground">
                {iconLabel}
              </span>
            </div>
          ) : (
            <div key={index} className="flex flex-col items-center gap-1">
              <span className="block aspect-square w-full rounded-[24%] bg-muted" />
              <span className="block h-[5px] w-3/4 rounded-full bg-border" />
            </div>
          ),
        )}
      </div>
      <div className="grid grid-cols-3 gap-2.5 rounded-[16px] bg-muted/70 p-2">
        {[0, 1, 2].map((index) => (
          <span key={index} className="block aspect-square w-full rounded-[24%] bg-border" />
        ))}
      </div>
    </div>
  )
}

interface PhoneResultProps {
  dataset: AppScreenDataset
  paidLabel: string
  pendingLabel: string
  className?: string
}

/**
 * The result before the steps: an iPhone Home Screen carrying the Perelai
 * icon, and the schedule that icon opens in its own window. Both screens are
 * DOM mocks inside the shared neutral `DeviceFrame`; nothing here is a
 * screenshot, and nothing reads the visitor's device.
 */
export function PhoneResult({ dataset, paidLabel, pendingLabel, className }: PhoneResultProps) {
  const t = useTranslations("devices.result")

  return (
    <figure className={cn("mx-auto w-full max-w-[424px]", className)}>
      <p className="sr-only">{t("summary")}</p>
      {/*
        Drawn at one size (424px wide) and scaled with CSS `zoom` on narrow
        screens, so the calendar keeps its proportions instead of reflowing
        into a cramped month grid. `zoom` scales layout too, so nothing
        overflows the viewport.
      */}
      <div
        aria-hidden="true"
        className="flex items-end justify-center [zoom:0.76] min-[400px]:[zoom:0.85] min-[470px]:[zoom:1]"
      >
        <DeviceFrame size="phone" className="relative z-10 -mr-4 mb-10 h-[300px] w-[150px] shrink-0">
          <HomeScreenMock iconLabel="Perelai" />
        </DeviceFrame>
        <DeviceFrame size="phone" className="h-[540px] w-[290px] shrink-0">
          <MockMobileShell
            dataset={dataset}
            paidLabel={paidLabel}
            pendingLabel={pendingLabel}
            compactCalendar
            className="h-full"
          />
        </DeviceFrame>
      </div>
      <figcaption className="mt-4 text-center text-[12px] font-medium leading-snug text-muted-foreground">
        <span className="grid grid-cols-[34fr_66fr] items-start gap-3">
          <span>{t("fromIcon")}</span>
          <span className="inline-flex items-start justify-center gap-1.5">
            <ArrowRight aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0 text-brand-600" />
            {t("ownWindow")}
          </span>
        </span>
        <span className="mt-2 block text-subtle-text">{t("caption")}</span>
      </figcaption>
    </figure>
  )
}
