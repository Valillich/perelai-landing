import { defineRouting } from "next-intl/routing"
import { PUBLISHED_LOCALES } from "@/i18n/locales"

export const routing = defineRouting({
  locales: PUBLISHED_LOCALES,
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  // Page metadata owns the locale cluster; some niches have only EN/RU/UK.
  alternateLinks: false,
  // next-intl would save the language of every opened page, replacing the visitor's
  // own choice. `saveLocaleChoice` and `proxy.ts` own the cookie instead.
  localeCookie: false,
})
