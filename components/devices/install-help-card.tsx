"use client"

import { useRef, useState } from "react"
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react"
import { useTranslations } from "next-intl"
import { analytics } from "@/lib/analytics"
import { cn } from "@/lib/cn"

/**
 * Selects the visible address and asks the browser to copy the selection.
 * If the browser refuses, the address stays selected, so the person can use
 * the system "Copy" menu instead.
 */
function copyBySelection(node: HTMLElement | null): boolean {
  if (!node) return false
  const selection = window.getSelection()
  if (!selection) return false
  const range = document.createRange()
  range.selectNodeContents(node)
  selection.removeAllRanges()
  selection.addRange(range)
  try {
    return document.execCommand("copy")
  } catch {
    return false
  }
}

interface InstallHelpCardProps {
  /** From `getPricingContactEmail()`, resolved on the server. */
  email: string
  className?: string
}

/**
 * The founder's personal offer of help, under the iPhone steps (`#help`).
 *
 * `mailto:` is the primary action. In-app browsers (Instagram, Telegram)
 * often swallow `mailto:`, so the address is also visible as text and has
 * its own copy button. The clipboard is touched only inside the click
 * handler, never during render, and analytics carry no address or text.
 */
export function InstallHelpCard({ email, className }: InstallHelpCardProps) {
  const t = useTranslations("devices.help")
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle")
  const copied = copyStatus === "copied"
  const addressRef = useRef<HTMLSpanElement>(null)

  const mailto = `mailto:${email}?subject=${encodeURIComponent(t("mailSubject"))}&body=${encodeURIComponent(t("mailBody"))}`

  const copyEmail = async () => {
    analytics.track({
      name: "install_help_requested",
      properties: { channel: "copy_email", source_page: "/install" },
    })
    try {
      await navigator.clipboard.writeText(email)
      setCopyStatus("copied")
      return
    } catch {
      // In-app browsers often deny the async clipboard; fall back to a selection.
    }
    setCopyStatus(copyBySelection(addressRef.current) ? "copied" : "failed")
  }

  return (
    <section
      id="help"
      aria-labelledby="install-help-title"
      className={cn(
        "scroll-mt-24 rounded-[24px] border border-brand-600/25 bg-card p-6 shadow-[0_12px_36px_rgba(16,24,40,0.05)] sm:p-8",
        className,
      )}
    >
      <h2 id="install-help-title" className="text-[22px] font-bold tracking-tight text-foreground sm:text-[24px]">
        {t("title")}
      </h2>
      <p className="mt-2 text-pretty text-[16px] leading-relaxed text-foreground sm:text-[17px]">{t("body")}</p>
      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{t("details")}</p>
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-2">
        <div>
          <a
            href={mailto}
            aria-describedby="install-help-email-hint"
            onClick={() =>
              analytics.track({
                name: "install_help_requested",
                properties: { channel: "email", source_page: "/install" },
              })
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-center text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-brand-700 dark:text-background dark:hover:bg-brand-500"
          >
            <Mail aria-hidden="true" className="size-4 shrink-0" />
            {t("button")}
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
          </a>
          <p id="install-help-email-hint" className="mt-1.5 text-center text-[13px] text-muted-foreground">
            {t("emailHint")}
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={copyEmail}
            aria-describedby="install-help-email-address"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-center text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
            ) : (
              <Copy aria-hidden="true" className="size-4 shrink-0" />
            )}
            {copied ? t("copied") : t("copy")}
          </button>
          <p id="install-help-email-address" className="mt-1.5 break-all text-center text-[13px]">
            <span ref={addressRef} className="select-all font-medium text-muted-foreground">
              {email}
            </span>
          </p>
          <p role="status" className={copyStatus === "failed" ? "mt-2 text-center text-[13px] text-muted-foreground" : "sr-only"}>
            {copied ? t("copied") : copyStatus === "failed" ? t("copyFailed") : ""}
          </p>
        </div>
      </div>
    </section>
  )
}
