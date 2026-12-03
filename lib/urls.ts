import catalog from "@/data/niche-catalog.generated.json"
import { env } from "@/lib/env"
import { NICHE_PAGES } from "@/config/niche-pages"

export interface SignupUrlParams {
  niche?: string
  /** A validated app locale, forwarded only as the app's language UX hint. */
  locale?: string
  /** Untrusted acquisition choice, never purchase authority. */
  offer?: string
  /** Code-owned release output; never constructed from the current URL. */
  offerRelease?: { codes: readonly string[]; studioReleased: boolean }
}

interface NicheCatalog {
  supportedLocales?: string[]
  templates?: Array<{ id: string; nicheSlugs?: string[]; selectionAvailable?: boolean }>
}

const signupUrl = new URL("/register", env.NEXT_PUBLIC_APP_URL).toString()
const loginUrl = new URL("/login", env.NEXT_PUBLIC_APP_URL).toString()

const catalogData = catalog as NicheCatalog
const heldTemplateIds = new Set(NICHE_PAGES.filter(page => page.wave === "hold-legal").map(page => page.templateId))
const validNicheSlugs = new Set(
  (catalogData.templates ?? []).filter(template => template.selectionAvailable !== false && !heldTemplateIds.has(template.id)).flatMap((template) => template.nicheSlugs ?? []),
)
const supportedLocales = new Set(catalogData.supportedLocales ?? [])

function normalizedString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined

  const trimmed = value.trim()
  return trimmed || undefined
}

function validNiche(value: unknown): string | undefined {
  const normalized = normalizedString(value)?.toLowerCase()

  if (!normalized || normalized.length > 80 || !validNicheSlugs.has(normalized)) {
    return undefined
  }

  return normalized
}

function validLocale(value: unknown): string | undefined {
  const locale = normalizedString(value)?.toLowerCase()
  return locale && supportedLocales.has(locale) ? locale : undefined
}

function validReleasedOffer(value: unknown, release: SignupUrlParams["offerRelease"]): string | undefined {
  if (typeof value !== "string" || !release) return undefined
  if (value !== "SOLO_MONTHLY" && value !== "STUDIO_MONTHLY") return undefined
  if (!release.codes.includes(value)) return undefined
  if (value === "STUDIO_MONTHLY" && !release.studioReleased) return undefined
  return value
}

/**
 * Builds the narrow cross-origin handoff used by app registration. Runtime
 * input is deliberately fail-open: a malformed value yields generic signup.
 */
export function buildAppSignupUrl(params: SignupUrlParams): string {
  try {
    const url = new URL(signupUrl)
    const niche = validNiche(params?.niche)
    const locale = validLocale(params?.locale)
    const offer = validReleasedOffer(params?.offer, params?.offerRelease)

    if (niche) url.searchParams.set("niche", niche)
    if (locale) url.searchParams.set("lng", locale)
    if (offer) url.searchParams.set("offer", offer)

    return url.toString()
  } catch {
    return signupUrl
  }
}

/** Public booking slugs, matching the app's own check in `legalUrls.ts`. */
const BOOKING_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const BOOKING_SLUG_MAX_LENGTH = 128

/** The slug only when it can name a business; a token or a path never passes. */
export function validBookingSlug(value: unknown): string | undefined {
  const slug = normalizedString(value)
  if (!slug || slug.length > BOOKING_SLUG_MAX_LENGTH) return undefined
  return BOOKING_SLUG_PATTERN.test(slug) ? slug : undefined
}

/**
 * A business's public booking page, opened in the language of the document.
 * `from=legal` lets the booking app reopen the exact page the visitor left,
 * such as a personal link, whose token never reaches this site.
 */
export function buildBookingUrl(slug: string, locale?: string): string {
  const url = new URL(`/${slug}`, env.NEXT_PUBLIC_BOOKING_URL)
  url.searchParams.set("from", "legal")
  const lang = validLocale(locale)
  if (lang) url.searchParams.set("lang", lang)
  return url.toString()
}

export function buildAppLoginUrl(): string {
  return loginUrl
}
