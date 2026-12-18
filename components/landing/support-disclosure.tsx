"use client"

import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/cn"
import { SupportContact } from "./support-contact"

type SupportDisclosureProps = {
  email: string
  label: string
  prompt: string
} & (
  | { placement: "home"; questionSubject?: never }
  | { placement: "pricing"; questionSubject: string }
)

export function SupportDisclosure({ label, ...contact }: SupportDisclosureProps) {
  const titleId = `${contact.placement}-help-title`

  return (
    <details
      className="group mt-1.5 [&_summary::-webkit-details-marker]:hidden"
      aria-labelledby={titleId}
    >
      <summary
        id={titleId}
        className={cn(
          "flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded text-[15px] font-semibold text-brand-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
          contact.placement === "pricing" && "mx-auto",
        )}
      >
        {label}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
      </summary>
      <div className="mt-2 border-t border-border pt-4">
        <SupportContact {...contact} />
      </div>
    </details>
  )
}
