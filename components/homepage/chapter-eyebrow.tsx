import { useTranslations } from "next-intl"
import { FEATURE_TOPICS, featureChapterNumber } from "@/lib/feature-navigation"
import { cn } from "@/lib/cn"

type ChapterId = (typeof FEATURE_TOPICS)[number]["id"]

/**
 * Chapter badge ("02 · Visit prepayments"). Reuses the feature navigator's
 * topic names so the badge, the side rail and the header menu always agree.
 */
export function ChapterEyebrow({ id, className }: { id: ChapterId; className?: string }) {
  const t = useTranslations("home.featureNav.topics")
  const topic = FEATURE_TOPICS.find(item => item.id === id)!

  return (
    <p className={cn("mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-600", className)}>
      <span className="mock-money">{featureChapterNumber(id)}</span>
      <span aria-hidden="true"> · </span>
      <span className="sr-only">: </span>
      {t(topic.key)}
    </p>
  )
}
