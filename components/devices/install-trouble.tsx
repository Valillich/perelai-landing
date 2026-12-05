"use client"

import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { analytics } from "@/lib/analytics"

interface InstallTroubleProps {
  step: "share" | "add"
  label: string
  children: ReactNode
}

/**
 * The "I don't see it" help under an install step. A native `<details>`, so
 * it works and stays in the static HTML without JavaScript; the client part
 * only reports that it was opened.
 */
export function InstallTrouble({ step, label, children }: InstallTroubleProps) {
  return (
    <details
      className="group mt-3 rounded-2xl border border-border bg-background [&_summary::-webkit-details-marker]:hidden"
      onToggle={(event) => {
        if (event.currentTarget.open) {
          analytics.track({
            name: "install_steps_help_opened",
            properties: { step, source_page: "/install" },
          })
        }
      }}
    >
      <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-[14px] font-medium text-foreground">
        {label}
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-3 px-4 pb-4 text-[14px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </details>
  )
}
