import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

export interface FaqAccordionItem {
  /** Stable React key. */
  key: string
  question: ReactNode
  answer: ReactNode
}

/**
 * The one FAQ list used on the homepage, `/install` and niche pages: `<details>` rows, so
 * every answer is in the DOM (search engines, find-in-page, no JavaScript)
 * and the first one starts open. `.faq-accordion` in globals.css adds the
 * smooth height change where the browser supports it.
 *
 * No client boundary of its own: a server page renders it as is, and a client
 * parent may pass `onOpen` (e.g. for the existing `faq_opened` event).
 */
export function FaqAccordion({
  items,
  onOpen,
  className,
}: {
  items: readonly FaqAccordionItem[]
  onOpen?: (index: number) => void
  className?: string
}) {
  return (
    <div className={cn("faq-accordion space-y-4", className)}>
      {items.map((item, index) => (
        <details
          key={item.key}
          className="group overflow-hidden rounded-2xl border border-border bg-card [&_summary::-webkit-details-marker]:hidden"
          open={index === 0}
          onToggle={
            onOpen
              ? (event) => {
                  if (event.currentTarget.open) onOpen(index)
                }
              : undefined
          }
        >
          <summary className="flex cursor-pointer items-center justify-between p-6 font-medium text-foreground transition-colors hover:bg-secondary/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 [-webkit-tap-highlight-color:transparent]">
            {item.question}
            <span
              aria-hidden="true"
              className="relative ml-4 h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
            >
              <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-muted-foreground" />
              <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-muted-foreground" />
            </span>
          </summary>
          <div className="p-6 pt-0 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
