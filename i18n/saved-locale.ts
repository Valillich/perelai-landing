import type { PublishedLocale } from "@/i18n/locales"

/** Holds only a language the visitor chose. Opening a page never writes it. */
export const LOCALE_COOKIE = "NEXT_LOCALE"
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

/**
 * `auto-ru` in the same cookie means "the server took ru from the browser for the
 * entry page". It is not a choice: the head script removes it before the first
 * paint, and it expires in a minute where scripts are off.
 */
export const AUTO_LOCALE_PREFIX = "auto-"
export const AUTO_LOCALE_SECONDS = 60

/** Set on `<html>` for a visitor in Ukraine who has not chosen a language. */
export const UKRAINIAN_VISITOR_ATTRIBUTE = "data-ukrainian-visitor"

export function saveLocaleChoice(locale: PublishedLocale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax`
  document.documentElement.removeAttribute(UKRAINIAN_VISITOR_ATTRIBUTE)
}
