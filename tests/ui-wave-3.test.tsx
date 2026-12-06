import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider, createTranslator } from "next-intl"
import { describe, expect, it, vi } from "vitest"
import { DevicePage } from "@/components/devices/device-page"
import { Faq } from "@/components/homepage/faq"
import { IconSwap } from "@/components/icon-swap"
import { LanguageSwitcher } from "@/components/language-switcher"
import { CopyEmailLine } from "@/components/landing/copy-email-line"
import { ScrollEdges } from "@/components/scroll-edges"
import { ThemeToggle } from "@/components/theme-toggle"
import { HOME_FAQ_ITEMS } from "@/config/home-faq"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { scrollEdges } from "@/lib/use-scroll-edges"

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) =>
    createElement("a", props, children),
  usePathname: () => "/",
}))

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8")
const CSS = read("app/globals.css")

function render(locale: PublishedLocale, node: ReactNode) {
  return renderToStaticMarkup(
    createElement(NextIntlClientProvider, {
      locale,
      messages: messagesByLocale[locale],
      timeZone: "UTC",
      children: node,
    }),
  )
}

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

/** The rule body inside the first `@media (prefers-reduced-motion: reduce)` that follows `marker`. */
function reducedMotionAfter(marker: string) {
  const start = CSS.indexOf("@media (prefers-reduced-motion: reduce)", CSS.indexOf(marker))
  return CSS.slice(start, CSS.indexOf("}\n  }", start))
}

describe("wave 3: reduced motion switches every new transition off", () => {
  it("icons, popovers and FAQ heights have a no-motion rule", () => {
    const reduce = reducedMotionAfter("Wave 3 motion polish")
    expect(reduce).toMatch(/\.icon-swap > \*/)
    expect(reduce).toMatch(/\.faq-accordion details::details-content/)
    expect(reduce).toMatch(/transition: none;/)
    expect(reduce).toMatch(/details\[open\] > \.popover-panel \{\s*animation: none;/)
  })

  it("popovers enter with a keyframe on every open, with scale rather than transform", () => {
    // `@starting-style` never fires in Chrome: a closed <details> keeps its
    // content styled, hidden only by `content-visibility`.
    expect(CSS).toMatch(/@keyframes popover-in \{\s*from \{\s*opacity: 0;\s*scale: 0\.96;/)
    expect(CSS).toMatch(/details\[open\] > \.popover-panel \{\s*animation: popover-in 160ms/)
    expect(CSS).not.toMatch(/@starting-style/)
  })

  it("the FAQ height rule keeps a condition Turbopack accepts", () => {
    // `selector(::details-content)` in the @supports condition made Turbopack
    // drop the whole `@layer components` block.
    expect(CSS).toMatch(/@supports \(interpolate-size: allow-keywords\) \{/)
    expect(CSS).not.toMatch(/@supports[^{]*selector\(::details-content\)/)
  })
})

describe("wave 3: paired icons crossfade in one slot", () => {
  const first = createElement("svg", { "data-icon": "a" })
  const second = createElement("svg", { "data-icon": "b" })

  it("renders both icons, hidden from assistive tech, swapped only on request", () => {
    const idle = renderToStaticMarkup(createElement(IconSwap, { first, second }))
    expect(idle).toMatch(/^<span aria-hidden="true" class="icon-swap">/)
    expect(idle).toContain('data-icon="a"')
    expect(idle).toContain('data-icon="b"')
    expect(idle).not.toContain("data-swapped")
    expect(renderToStaticMarkup(createElement(IconSwap, { first, second, swapped: true }))).toContain('data-swapped=""')
    expect(renderToStaticMarkup(createElement(IconSwap, { first, second, swapOn: "open" }))).toContain('data-swap="open"')
  })

  it("ThemeToggle renders the same server markup as before hydration: Moon, unswapped, no transition", () => {
    const html = renderToStaticMarkup(createElement(ThemeToggle))
    expect(html).toContain('aria-label="Switch to dark theme"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('data-instant=""')
    expect(html).not.toContain("data-swapped")
    expect(html.indexOf("lucide-moon")).toBeLessThan(html.indexOf("lucide-sun"))
  })

  it("the copy line keeps its label and status region", () => {
    const html = renderToStaticMarkup(
      createElement(CopyEmailLine, { email: "a@b.c", labels: { copy: "Copy", copied: "Copied", copyFailed: "Failed" } }),
    )
    expect(html).toContain('aria-label="Copy: a@b.c"')
    expect(html).toContain('role="status"')
    expect(html).toContain('class="icon-swap"')
  })

  it("every paired-icon site uses IconSwap instead of a conditional icon", () => {
    for (const path of [
      "components/theme-toggle.tsx",
      "components/landing/mobile-nav.tsx",
      "components/devices/install-help-card.tsx",
      "components/devices/copy-contact-field.tsx",
      "components/landing/copy-email-line.tsx",
    ]) {
      const source = read(path)
      expect(source, path).toContain("<IconSwap")
      expect(source, path).not.toMatch(/\? (Check|Sun|Moon) : (Copy|Sun|Moon)|group-open:hidden/)
    }
  })
})

describe("wave 3: scroll-edge masks only while a box overflows", () => {
  it("never marks a box that fits", () => {
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 })).toEqual({ start: false, end: false })
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 301, clientWidth: 300 })).toEqual({ start: false, end: false })
  })

  it("marks only the edge that hides content", () => {
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 800, clientWidth: 300 })).toEqual({ start: false, end: true })
    expect(scrollEdges({ scrollLeft: 200, scrollWidth: 800, clientWidth: 300 })).toEqual({ start: true, end: true })
    expect(scrollEdges({ scrollLeft: 500, scrollWidth: 800, clientWidth: 300 })).toEqual({ start: true, end: false })
  })

  it("server markup carries no mask state, so content is unmasked without JavaScript", () => {
    const html = renderToStaticMarkup(createElement(ScrollEdges, { className: "overflow-x-auto", children: "row" }))
    expect(html).toBe('<div class="scroll-edges overflow-x-auto">row</div>')
  })

  it("the mask exists only under the overflow attributes", () => {
    const block = CSS.slice(CSS.indexOf(".scroll-edges {"), CSS.indexOf("Header and footer `<details>` menus"))
    const maskRule = block.slice(block.indexOf("mask-image") - 120, block.indexOf("mask-image"))
    expect(maskRule).toMatch(/\.scroll-edges\[data-scroll-start\],\s*\.scroll-edges\[data-scroll-end\] \{\s*$/)
    expect(block.match(/mask-image/g)).toHaveLength(1)
  })

  it("is used on each sideways scroller", () => {
    for (const path of [
      "components/devices/device-showcase.tsx",
      "components/devices/device-page.tsx",
      "components/devices/device-density-ladder.tsx",
      "components/niche/niche-page.tsx",
      "components/legal/legal-nav.tsx",
      "components/homepage/hero-showcase.tsx",
    ]) {
      expect(read(path), path).toContain("<ScrollEdges")
    }
  })
})

describe("wave 3: one FAQ accordion on the homepage and /install", () => {
  it.each(PUBLISHED_LOCALES)("homepage FAQ keeps its id, questions, answers and first-open row (%s)", (locale) => {
    const html = render(locale, createElement(Faq))
    const t = createTranslator({ locale, messages: messagesByLocale[locale], namespace: "home" })
    expect(html).toContain('id="faq"')
    expect(html).toContain('class="faq-accordion space-y-4"')
    expect(html.match(/<details/g)).toHaveLength(HOME_FAQ_ITEMS.length)
    expect(html.match(/<details[^>]*\sopen=""/g)).toHaveLength(1)
    let cursor = 0
    for (const item of HOME_FAQ_ITEMS) {
      // The same strings the page's FAQPage JSON-LD is built from.
      const question = html.indexOf(escapeHtml(t(item.qKey)), cursor)
      const answer = html.indexOf(`<p>${escapeHtml(t(item.aKey))}</p>`, question)
      expect(question, `${item.id} question`).toBeGreaterThan(cursor - 1)
      expect(answer, `${item.id} answer`).toBeGreaterThan(question)
      cursor = answer
    }
  })

  it.each(PUBLISHED_LOCALES)("/install FAQ keeps its six questions and answers in order (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const t = createTranslator({ locale, messages: messagesByLocale[locale], namespace: "devices" })
    const faq = html.slice(html.indexOf('class="faq-accordion'))
    expect(faq.match(/<details/g)).toHaveLength(6)
    expect(faq.match(/<details[^>]*\sopen=""/g)).toHaveLength(1)
    let cursor = 0
    for (const n of [1, 2, 3, 4, 5, 6] as const) {
      const question = faq.indexOf(escapeHtml(t(`faq.q${n}`)), cursor)
      const answer = faq.indexOf(`<p>${escapeHtml(t(`faq.a${n}`))}</p>`, question)
      expect(question, `q${n}`).toBeGreaterThan(cursor - 1)
      expect(answer, `a${n}`).toBeGreaterThan(question)
      cursor = answer
    }
  })

  it("both pages render the same row: radius and focus ring", () => {
    const home = render("en", createElement(Faq))
    const install = render("en", createElement(DevicePage, { locale: "en" }))
    const row = (html: string) => html.slice(html.indexOf('class="faq-accordion')).match(/<details class="([^"]+)"/)?.[1]
    const summary = (html: string) => html.slice(html.indexOf('class="faq-accordion')).match(/<summary class="([^"]+)"/)?.[1]
    expect(row(home)).toBe(row(install))
    expect(row(home)).toContain("rounded-2xl")
    expect(summary(home)).toBe(summary(install))
    expect(summary(home)).toContain("focus-visible:outline-brand-600")
  })
})

describe("wave 3: menu panels enter from the trigger side", () => {
  it.each([
    ["components/landing/feature-menu.tsx", "origin-top-left"],
    ["components/landing/niche-menu.tsx", "origin-top"],
    ["components/landing/mobile-nav.tsx", "origin-top-right"],
  ])("%s", (path, origin) => {
    expect(read(path)).toMatch(new RegExp(`popover-panel [^"]*${origin}\\b`))
  })

  it("the language dropdown grows down from the header and up from the footer", () => {
    const down = render("en", createElement(LanguageSwitcher, { locale: "en", canonicalPath: "/" }))
    const up = render("en", createElement(LanguageSwitcher, { locale: "en", canonicalPath: "/", direction: "up" }))
    expect(down).toMatch(/class="popover-panel [^"]*origin-top-right/)
    expect(up).toMatch(/class="popover-panel [^"]*origin-bottom-right/)
  })
})

describe("wave 3: cash drawer tabs", () => {
  it("name their transitions and slide one pill", () => {
    const source = read("components/mock/MockCashDrawerSummary.tsx")
    expect(source).not.toContain("transition-all")
    expect(source).toMatch(/transition-transform duration-200 ease-out motion-reduce:transition-none/)
    expect(source).toMatch(/activeTab === "close" && "translate-x-full"/)
  })
})
