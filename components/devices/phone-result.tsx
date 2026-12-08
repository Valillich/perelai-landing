import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { DeviceFrame } from "@/components/devices/device-frame"
import { BRAND_MARK_SRC } from "@/components/landing/brand-mark-src"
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
              <span className="whitespace-nowrap text-[10px] font-semibold leading-none text-foreground">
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

/**
 * The result before the steps: an iPhone Home Screen carrying the Perelai
 * icon, and what pressing it does. A DOM mock inside the shared neutral
 * `DeviceFrame`; nothing here is a screenshot, and nothing reads the
 * visitor's device. The schedule itself is the first screen's phone demo.
 */
export function PhoneResult({ className }: { className?: string }) {
  const t = useTranslations("devices.result")

  return (
    <figure className={cn("mx-auto w-full max-w-[300px]", className)}>
      <div aria-hidden="true" className="flex justify-center">
        <DeviceFrame size="phone" className="h-[400px] w-[200px] shrink-0 sm:h-[460px] sm:w-[230px]">
          <HomeScreenMock iconLabel="Perelai" />
        </DeviceFrame>
      </div>
      <figcaption className="mt-5 flex items-start justify-center gap-1.5 text-center text-[13px] font-medium leading-snug text-muted-foreground">
        <span>{t("fromIcon")}</span>
        <ArrowRight aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
        <span>{t("ownWindow")}</span>
      </figcaption>
    </figure>
  )
}
