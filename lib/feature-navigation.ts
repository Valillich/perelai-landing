import { localizePath } from "@/i18n/paths"
import type { PublishedLocale } from "@/i18n/locales"

/**
 * Page order is also the reading order in both navigation surfaces: six
 * chapters (DC3). Retired topics keep their anchors as nested ids —
 * `#google-calendar` inside `#devices`, `#cash-reconciliation` and
 * `#finance-breakdown` inside `#finance-overview` — so old links still land.
 */
export const FEATURE_TOPICS = [
  { id: "features", key: "booking" },
  { id: "prepayments", key: "prepayments" },
  { id: "payments-packages", key: "payments" },
  { id: "finance-overview", key: "finance" },
  { id: "team-access", key: "team" },
  { id: "devices", key: "devices" },
] as const

/** Two-digit chapter number for a topic id, e.g. "02" for prepayments. */
export function featureChapterNumber(id: (typeof FEATURE_TOPICS)[number]["id"]) {
  return String(FEATURE_TOPICS.findIndex(topic => topic.id === id) + 1).padStart(2, "0")
}

export function featureHref(locale: PublishedLocale, canonicalPath: string, id: string) {
  return canonicalPath === "/" ? `#${id}` : `${localizePath(locale, "/")}#${id}`
}

/** The last topic crossing the reading line stays active, including gaps. */
export function currentFeatureIndex(tops: number[], readingLine: number) {
  let index = 0
  for (let i = 0; i < tops.length; i++) {
    if (tops[i] <= readingLine) index = i
  }
  return index
}

/** Fill between successive chapter anchors; a collapsed gap counts as done once crossed. */
export function featureSegmentProgress(top: number, nextTop: number, readingLine: number) {
  if (nextTop <= top) return readingLine >= nextTop ? 1 : 0
  return Math.min(1, Math.max(0, (readingLine - top) / (nextTop - top)))
}
