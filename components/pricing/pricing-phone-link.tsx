"use client"

import type { ReactNode } from "react"
import { Smartphone } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { analytics } from "@/lib/analytics"

/**
 * "Want to work from your phone?" beside the pricing CTA. A visitor looking
 * for an app-store app may leave before the FAQ, so the answer sits next to
 * the main action and leads to the iPhone steps on `/install`.
 */
export function PricingPhoneLink({ children }: { children: ReactNode }) {
  return (
    <Link
      href="/install#iphone"
      onClick={() =>
        analytics.track({
          name: "pricing_phone_link_clicked",
          properties: { source_page: "/pricing" },
        })
      }
      className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand-600/25 text-left bg-brand-600/[0.06] px-4 py-2 text-[14px] font-semibold text-brand-700 dark:text-accent-purple-text transition-colors hover:bg-brand-600/10"
    >
      <Smartphone aria-hidden="true" className="h-4 w-4 shrink-0" />
      {children}
    </Link>
  )
}
