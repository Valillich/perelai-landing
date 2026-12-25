"use client"

import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"
import { localizePath } from "@/i18n/paths"
import { saveLocaleChoice } from "@/i18n/saved-locale"

/**
 * Offers the Ukrainian version of an English page to a visitor in Ukraine who has
 * not chosen a language. It is in the HTML for everyone and stays hidden until the
 * head script marks `<html>`, so nothing moves after the first paint.
 */
export function UkrainianVersionLink({ pathname }: { pathname: string }) {
  // Keeps the way back to the app (`?from=`) and the section of the page.
  const [tail, setTail] = useState("")
  useEffect(() => setTail(window.location.search + window.location.hash), [])

  return (
    <div className="print:hidden">
      <div
        lang="uk"
        className="hidden px-4 pt-4 sm:px-6 [html[data-ukrainian-visitor]_&]:block"
      >
        <a
          href={`${localizePath("uk", pathname)}${tail}`}
          hrefLang="uk"
          onClick={() => saveLocaleChoice("uk")}
          className="mx-auto flex min-h-11 max-w-4xl flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-brand-600/30 bg-brand-600/10 px-4 py-3 text-center text-[15px] text-foreground transition-colors hover:bg-brand-600/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <span>Сайт Perelai є українською мовою.</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-brand-600">
            Відкрити українську версію
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </span>
        </a>
      </div>
    </div>
  )
}
