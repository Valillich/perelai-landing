import { ArrowUpRight, Mail } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { CopyContactField } from "@/components/devices/copy-contact-field"
import type { PublishedLocale } from "@/i18n/locales"
import { localizePath } from "@/i18n/paths"

interface SupportContactProps {
  email: string
  placement: "install" | "home" | "pricing"
  prompt?: string
  questionSubject?: string
  onRequest?: (channel: "email" | "copy_email") => void
}

/** Only static, localized copy belongs in a draft. Sending always happens in the visitor's mail app. */
export function SupportContact({ email, placement, prompt, questionSubject, onRequest }: SupportContactProps) {
  const t = useTranslations("devices.help")
  const locale = useLocale() as PublishedLocale
  const copyLabels = { copy: t("copyField"), copied: t("copiedField"), failed: t("copyFieldFailed") }
  const subject = questionSubject ?? t("mailSubject")
  const body = placement === "pricing" ? "" : `&body=${encodeURIComponent(t("mailBody"))}`
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}${body}`
  const hintId = `${placement}-help-email-hint`
  const legalLink = "font-medium text-brand-600 underline underline-offset-2 hover:text-brand-700 dark:hover:text-brand-500"

  return (
    <div className="text-start">
      <p className="text-pretty text-[15px] leading-relaxed text-foreground sm:text-base">
        {prompt ?? t("body")}
      </p>
      <div className="mt-3 space-y-1 text-sm leading-relaxed text-muted-foreground">
        <p>
          {t("response")}{" "}
          <a href={localizePath(locale, "/legal/terms")} target="_blank" rel="noopener noreferrer" className={legalLink}>
            {t("termsLink")}
          </a>
        </p>
        <p>
          {t("privacy")}{" "}
          <a href={localizePath(locale, "/legal/privacy")} target="_blank" rel="noopener noreferrer" className={legalLink}>
            {t("privacyLink")}
          </a>
        </p>
      </div>
      <div className="mt-5">
        <a
          href={mailto}
          aria-describedby={hintId}
          onClick={onRequest && (() => onRequest("email"))}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-center text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-brand-700 dark:text-background dark:hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto dark:text-background dark:hover:bg-brand-500"
        >
          <Mail aria-hidden="true" className="size-4 shrink-0" />
          {t("button")}
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </a>
        <p id={hintId} className="mt-1.5 text-center text-[13px] text-muted-foreground sm:text-start">
          {t("emailHint")}
        </p>
      </div>
      <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <CopyContactField
          label={t("recipient")}
          value={email}
          labels={copyLabels}
          onCopy={onRequest && (() => onRequest("copy_email"))}
        />
        <CopyContactField label={t("subjectLabel")} value={subject} labels={copyLabels} />
      </div>
    </div>
  )
}
