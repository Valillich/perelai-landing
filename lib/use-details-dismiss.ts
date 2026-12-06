"use client"

import { useEffect, type RefObject } from "react"

/**
 * Light-dismiss for a `<details>` menu: while it is open, a pointer press or
 * focus outside closes it, and Escape closes it and returns focus to its
 * `<summary>`. The menus stay `<details>` so they still open without
 * JavaScript; document listeners exist only while the menu is open. They are
 * attached straight from the `toggle` event rather than through React state,
 * so a quick tap right after opening is not missed.
 */
export function useDetailsDismiss(ref: RefObject<HTMLDetailsElement | null>) {
  useEffect(() => {
    const details = ref.current
    if (!details) return

    const isOutside = (target: EventTarget | null) =>
      target instanceof Node && !details.contains(target)

    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) details.open = false
    }
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) details.open = false
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      details.open = false
      details.querySelector<HTMLElement>(":scope > summary")?.focus()
    }

    let attached = false
    const attach = () => {
      document.addEventListener("pointerdown", onPointerDown)
      document.addEventListener("focusin", onFocusIn)
      document.addEventListener("keydown", onKeyDown)
      attached = true
    }
    const detach = () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("keydown", onKeyDown)
      attached = false
    }
    const sync = () => {
      if (details.open && !attached) attach()
      else if (!details.open && attached) detach()
    }

    // A visitor may open the menu before hydration.
    sync()
    details.addEventListener("toggle", sync)
    return () => {
      details.removeEventListener("toggle", sync)
      if (attached) detach()
    }
  }, [ref])
}
