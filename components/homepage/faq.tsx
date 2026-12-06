"use client"

import { useTranslations } from "next-intl"
import { FaqAccordion } from "@/components/faq-accordion"
import { Reveal } from "@/components/landing/reveal"
import { HOME_FAQ_ITEMS } from "@/config/home-faq"
import { analytics } from "@/lib/analytics"

export function Faq() {
  const t = useTranslations("home")

  return (
    <section id="faq" className="scroll-mt-28 py-20 sm:py-28 px-4 border-t border-border bg-background">
      <Reveal className="max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-center mb-12 text-foreground">
          {t("faq.title")}
        </h2>

        <FaqAccordion
          items={HOME_FAQ_ITEMS.map((item) => ({
            key: item.id,
            question: t(item.qKey),
            answer: t(item.aKey),
          }))}
          onOpen={(index) => {
            analytics.track({
              name: "faq_opened",
              properties: { question_id: `home_faq_${HOME_FAQ_ITEMS[index].id}`, page_type: "home" },
            })
          }}
        />
      </Reveal>
    </section>
  )
}
