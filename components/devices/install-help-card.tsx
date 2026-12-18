"use client"

import { useTranslations } from "next-intl"
import { SupportContact } from "@/components/landing/support-contact"
import { analytics } from "@/lib/analytics"
import { cn } from "@/lib/cn"

interface InstallHelpCardProps {
  /** From `getPricingContactEmail()`, resolved on the server. */
  email: string
  className?: string
}

export function InstallHelpCard({ email, className }: InstallHelpCardProps) {
  const t = useTranslations("devices.help")

  return (
    <section
      id="help"
      aria-labelledby="install-help-title"
      className={cn(
        "scroll-mt-24 rounded-[24px] border border-brand-600/25 bg-card p-6 shadow-[0_12px_36px_rgba(16,24,40,0.05)] sm:p-8",
        className,
      )}
    >
      <h2 id="install-help-title" className="mb-2 text-[22px] font-bold tracking-tight text-foreground sm:text-[24px]">
        {t("title")}
      </h2>
      <SupportContact
        email={email}
        placement="install"
        onRequest={(channel) =>
          analytics.track({
            name: "install_help_requested",
            properties: { channel, source_page: "/install" },
          })
        }
      />
    </section>
  )
}
