"use client"

import { ArrowUpRight, Mail } from "lucide-react"
import { useTranslations } from "next-intl"
import { analytics } from "@/lib/analytics"
import { cn } from "@/lib/cn"

import { CopyContactField } from "./copy-contact-field"

interface InstallHelpCardProps {
  /** From `getPricingContactEmail()`, resolved on the server. */
  email: string
  className?: string
}

/**
 * The offer to add a visitor's services for them (`#help`): a price list or a
 * few services by email, and we help set them up.
 *
 * `mailto:` is the primary action. In-app browsers (Instagram, Telegram)
 * often swallow `mailto:`, so the address and the subject are also visible
 * and copyable, as in the pilot block. The clipboard is touched only inside
 * the click handler, never during render, and analytics carry no address or
 * text.
 */
export function InstallHelpCard({ email, className }: InstallHelpCardProps) {
  const t = useTranslations("devices.help")
  const copyLabels = { copy: t("copyField"), copied: t("copiedField"), failed: t("copyFieldFailed") }

  const mailto = `mailto:${email}?subject=${encodeURIComponent(t("mailSubject"))}&body=${encodeURIComponent(t("mailBody"))}`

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
      <div className="mt-6">
        <a
          href={mailto}
          aria-describedby="install-help-email-hint"
          onClick={() =>
            analytics.track({
              name: "install_help_requested",
              properties: { channel: "email", source_page: "/install" },
            })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-center text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-brand-700 sm:w-auto dark:text-background dark:hover:bg-brand-500"
        >
          <Mail aria-hidden="true" className="size-4 shrink-0" />
          {t("button")}
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </a>
        <p id="install-help-email-hint" className="mt-1.5 text-center text-[13px] text-muted-foreground sm:text-start">
          {t("emailHint")}
        </p>
      </div>
      <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <CopyContactField
          label={t("recipient")}
          value={email}
          labels={copyLabels}
          onCopy={() =>
            analytics.track({
              name: "install_help_requested",
              properties: { channel: "copy_email", source_page: "/install" },
            })
          }
        />
        <CopyContactField label={t("subjectLabel")} value={t("mailSubject")} labels={copyLabels} />
      </div>
    </section>
  )
}
