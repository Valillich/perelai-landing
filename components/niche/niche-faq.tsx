"use client"

import { FaqAccordion } from "@/components/faq-accordion"
import { analytics } from "@/lib/analytics"

export function NicheFaq({
  title,
  items,
}: {
  title: string
  items: Array<{ q: string; a: string }>
}) {
  return (
    <>
      <h2 className="hyphens-auto break-words text-balance text-[32px] font-bold leading-tight tracking-tight text-foreground sm:text-[42px]">
        {title}
      </h2>
      <FaqAccordion
        className="mt-8"
        items={items.map((item) => ({ key: item.q, question: item.q, answer: item.a }))}
        onOpen={(index) => {
          analytics.track({
            name: "faq_opened",
            properties: { question_id: `niche_faq_${index + 1}`, page_type: "niche" },
          })
        }}
      />
    </>
  )
}
