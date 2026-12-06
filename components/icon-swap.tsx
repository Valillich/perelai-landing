import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Two small icons in one grid slot that crossfade (opacity, scale, blur) via
 * `.icon-swap` in globals.css. `first` shows until `swapped`; with
 * `swapOn="open"` the swap follows the nearest `<details>` instead, in CSS
 * only. Both icons stay `aria-hidden`: the control's label says what it does.
 * Meant for 14–20px glyphs only.
 */
export function IconSwap({
  first,
  second,
  swapped = false,
  swapOn,
  instant = false,
  className,
}: {
  first: ReactNode
  second: ReactNode
  swapped?: boolean
  swapOn?: "open"
  /** Swap without a transition, e.g. for a state restored on mount. */
  instant?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("icon-swap", className)}
      data-swapped={swapped ? "" : undefined}
      data-swap={swapOn}
      data-instant={instant ? "" : undefined}
    >
      {first}
      {second}
    </span>
  )
}
