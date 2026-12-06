"use client"

import { useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { copyVisibleText } from "@/components/devices/copy-visible-text"
import { cn } from "@/lib/cn"

interface CopyEmailLineProps {
  email: string
  /** `devices.help.*`: the same reviewed strings as the `/install` help card. */
  labels: { copy: string; copied: string; copyFailed: string }
  /**
   * Make the address itself the `mailto:` link. Clicking a visible address is
   * expected to open the email app; a label such as "Contact us" is not.
   */
  linked?: boolean
  className?: string
}

/**
 * The support address as visible text with a copy button: either under a
 * `mailto:` link or (`linked`) as the link itself. In-app browsers (Instagram, Telegram) often swallow `mailto:`; here
 * the address can still be read, selected or copied. The clipboard is touched
 * only in the click handler, and nothing is tracked.
 */
export function CopyEmailLine({ email, labels, linked = false, className }: CopyEmailLineProps) {
  const addressRef = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const copied = status === "copied"
  const Icon = copied ? Check : Copy

  const copy = async () => {
    const success = await copyVisibleText(email, addressRef.current)
    setStatus(success ? "copied" : "failed")
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-0.5">
        {linked ? (
          <a
            href={`mailto:${email}`}
            className="text-[14px] text-muted-foreground transition-colors [overflow-wrap:anywhere] hover:text-foreground"
          >
            <span ref={addressRef}>{email}</span>
          </a>
        ) : (
          <span
            ref={addressRef}
            className="select-all text-[13px] text-subtle-text [overflow-wrap:anywhere]"
          >
            {email}
          </span>
        )}
        {/* 44px hit area; negative margins keep the line as tall as the text. */}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? labels.copied : labels.copy}
          title={labels.copy}
          className="-my-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-brand-600"
        >
          <Icon aria-hidden="true" className={cn("size-3.5", copied && "text-brand-600")} />
        </button>
      </div>
      <p role="status" className={status === "failed" ? "mt-1 text-[12px] text-muted-foreground" : "sr-only"}>
        {copied ? labels.copied : status === "failed" ? labels.copyFailed : ""}
      </p>
    </div>
  )
}
