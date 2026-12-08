"use client"

import { useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { IconSwap } from "@/components/icon-swap"
import { copyVisibleText } from "./copy-visible-text"

interface CopyContactFieldProps {
  label: string
  value: string
  labels: { copy: string; copied: string; failed: string }
  /** Runs on each press, before copying; carries no copied text. */
  onCopy?: () => void
}

export function CopyContactField({ label, value, labels, onCopy }: CopyContactFieldProps) {
  const textRef = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const action = `${labels.copy}: ${label}`

  async function copy() {
    onCopy?.()
    const success = await copyVisibleText(value, textRef.current)
    setStatus(success ? "copied" : "failed")
  }

  return (
    <div className="min-w-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex items-center justify-between gap-2 border-b border-border">
        <span ref={textRef} className="select-all break-words text-[15px] font-medium text-foreground [overflow-wrap:anywhere]">
          {value}
        </span>
        <button type="button" onClick={copy} aria-label={action} title={action}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-brand-600 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2">
          <IconSwap
            swapped={status === "copied"}
            first={<Copy aria-hidden="true" className="size-4" />}
            second={<Check aria-hidden="true" className="size-4" />}
          />
        </button>
      </div>
      <span role="status" className={status === "failed" ? "text-sm text-muted-foreground" : "sr-only"}>
        {status === "copied" ? labels.copied : status === "failed" ? labels.failed : ""}
      </span>
    </div>
  )
}
