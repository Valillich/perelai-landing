"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { copyVisibleText } from "@/components/devices/copy-visible-text"
import { IconSwap } from "@/components/icon-swap"

interface CopyEmailLineProps {
  email: string
  /** `devices.help.copy`, `copied`, `copyFailed`: the footer and `/pricing` address line. */
  labels: { copy: string; copied: string; copyFailed: string }
  className?: string
}

/** How long the visible "copied" note stays before the line resets. */
const COPIED_NOTE_MS = 2500

/**
 * The support address as one button: pressing the address copies it (no
 * email app opens). The copy icon says what a press does; after a press the
 * icon turns into a check and a short note confirms it. In-app browsers
 * (Instagram, Telegram) that swallow `mailto:` are covered too. If the
 * browser refuses to copy, the address is left selected and a note asks to
 * copy it by hand. The clipboard is touched only in the click handler, and
 * nothing is tracked.
 */
export function CopyEmailLine({ email, labels, className }: CopyEmailLineProps) {
  const addressRef = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const copied = status === "copied"

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setStatus("idle"), COPIED_NOTE_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    const success = await copyVisibleText(email, addressRef.current)
    // The selection fallback leaves the address highlighted; once copied, it
    // is noise. On failure it stays selected for a manual copy.
    const selection = window.getSelection()
    if (success && selection && addressRef.current && selection.containsNode(addressRef.current, true)) {
      selection.removeAllRanges()
    }
    setStatus(success ? "copied" : "failed")
  }

  return (
    <div className={className}>
      {/* 44px tall hit area; negative margins keep the line as tall as the text. */}
      <button
        type="button"
        onClick={copy}
        aria-label={`${labels.copy}: ${email}`}
        title={labels.copy}
        className="-my-3 inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-md text-start text-[14px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        <span ref={addressRef} className="select-text [overflow-wrap:anywhere]">
          {email}
        </span>
        <IconSwap
          swapped={copied}
          first={<Copy aria-hidden="true" className="size-3.5" />}
          second={<Check aria-hidden="true" className="size-3.5 text-brand-600" />}
        />
      </button>
      <p
        role="status"
        className={status === "idle" ? "sr-only" : "mt-1 text-[12px] text-muted-foreground"}
      >
        {copied ? labels.copied : status === "failed" ? labels.copyFailed : ""}
      </p>
    </div>
  )
}
