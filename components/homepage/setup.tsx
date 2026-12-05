import { CalendarCheck, Check, Contact, LayoutList, Link2, Wallet } from "lucide-react"
import { useTranslations } from "next-intl"
import { Reveal } from "@/components/landing/reveal"
import { cn } from "@/lib/cn"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { visitPrepaymentValues } from "@/lib/launch-demo-fixture"
import type { PublishedLocale } from "@/i18n/locales"

const VISIT_STEPS = [1, 2, 3, 4] as const
const START_STEPS = [
  { step: 1, Icon: LayoutList },
  { step: 2, Icon: Contact },
  { step: 3, Icon: Link2 },
] as const

/**
 * `#how` (DC1): one visit from booking to payment — the same $250 / $50 / $200
 * story the hero Inbox demo closes — followed by a compact "how to start"
 * block (templates, vCard, booking link). Sits directly under the hero so the
 * secondary hero CTA lands one screen down.
 */
export function Setup({ locale }: { locale: PublishedLocale }) {
  const t = useTranslations("home.setup")
  const values = {
    ...visitPrepaymentValues(locale),
    paid: inboxSettleLabel(locale, "visit_detail.mark_as_paid"),
    inbox: inboxSettleLabel(locale, "inbox.title"),
  }

  return (
    <section id="how" className="scroll-mt-24 bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center sm:mb-16">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
              {t("eyebrow")}
            </p>
          </Reveal>

          <Reveal delay={0.04}>
            <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("title")}
            </h2>
          </Reveal>
        </div>

        <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {VISIT_STEPS.map((step, index) => {
            const isLast = step === VISIT_STEPS.length
            return (
              <li key={step} className="border-t border-border pt-6">
                <Reveal delay={index * 0.04}>
                  <span
                    aria-hidden="true"
                    className="mock-money text-[13px] font-semibold tracking-wide text-brand-600"
                  >
                    {String(step).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-xl font-semibold text-foreground">
                    {t(`visit.step${step}.title`)}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                    {t(`visit.step${step}.body`, values)}
                  </p>
                  <p
                    className={cn(
                      "mock-money mt-4 inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold",
                      isLast || step === 2
                        ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                        : "bg-brand-600/10 text-brand-600",
                    )}
                  >
                    {step === 1 ? (
                      <CalendarCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : step === 2 ? (
                      <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : isLast ? (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span className="truncate">{t(`visit.step${step}.badge`, values)}</span>
                  </p>
                </Reveal>
              </li>
            )
          })}
        </ol>

        <Reveal>
          <p className="mt-8 text-[13px] text-subtle-text">{t("footnote")}</p>
        </Reveal>

        <Reveal>
          <div className="mt-12 rounded-[20px] border border-border bg-card/60 p-5 sm:p-6">
            <h3 className="text-[15px] font-semibold text-foreground">{t("startTitle")}</h3>
            <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {START_STEPS.map(({ step, Icon }) => (
                <li key={step} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600/10 text-brand-600"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-foreground">
                      {t(`step${step}Title`)}
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-muted-foreground">
                      {t(`step${step}Body`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
