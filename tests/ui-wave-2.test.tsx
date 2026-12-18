import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it, vi } from "vitest"
import { LandingFooter } from "@/components/landing/landing-footer"
import { MockCalendarScreen } from "@/components/mock/MockCalendarScreen"
import { MockInboxSettleDemo } from "@/components/mock/MockInboxSettleDemo"
import { PricingPage } from "@/components/pricing/pricing-page"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { EXAMPLE_MARKET } from "@/lib/market"
import { getPricingContactEmail } from "@/lib/pricing-contact"

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) =>
    createElement("a", props, children),
  usePathname: () => "/",
}))

const CSS = readFileSync(join(process.cwd(), "app/globals.css"), "utf8")
const COPY_LINE = readFileSync(join(process.cwd(), "components/landing/copy-email-line.tsx"), "utf8")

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
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("<", "&lt;")

describe("contact address you can read and copy", () => {
  const email = getPricingContactEmail()

  it.each(PUBLISHED_LOCALES)("footer: Contact us is a label and pressing the address copies it, no mailto (%s)", (locale) => {
    const html = render(locale, createElement(LandingFooter, { locale }))
    const help = messagesByLocale[locale].devices.help
    const contact = escapeHtml(messagesByLocale[locale].home.footer.contact)
    expect(html).toContain(`<p class="text-[14px] text-muted-foreground">${contact}</p>`)
    expect(html).not.toContain("mailto:")
    const button = html.indexOf(`aria-label="${escapeHtml(`${help.copy}: ${email}`)}"`)
    expect(button, "the address is a copy button").toBeGreaterThan(-1)
    expect(html.indexOf(`>${email}</span>`, button)).toBeGreaterThan(button)
    expect(html).toContain('role="status"')
  })

  it.each(PUBLISHED_LOCALES)("/pricing larger-teams block shows the address under its mailto link (%s)", (locale) => {
    const html = render(locale, createElement(PricingPage, { locale }))
    const contact = escapeHtml(messagesByLocale[locale].pricing.largerTeams.contact)
    const link = html.indexOf(contact)
    expect(link).toBeGreaterThan(-1)
    expect(html.indexOf(`>${email}</span>`, link)).toBeGreaterThan(link)
    const largerTeams = html.slice(html.lastIndexOf("<aside", link), html.indexOf("</aside>", link))
    expect(largerTeams.match(/href="mailto:/g), "only the Email us link in this block opens mail").toHaveLength(1)
    expect(largerTeams).toContain(`href="mailto:${email}"`)
  })

  it("copies only on click and tracks nothing", () => {
    expect(COPY_LINE).toContain("onClick={copy}")
    expect(COPY_LINE).not.toMatch(/analytics|href=/)
  })
})

describe("one idle press hint in the Hero demo", () => {
  const visits = [
    { serviceName: "A", clientName: "Ann", total: 250, prepayment: 50, hourUtc: 10 },
    { serviceName: "B", clientName: "Bea", total: 150, prepayment: 0, hourUtc: 12 },
  ]
  const labels = { replay: "Show again", summary: "Summary" }
  // The class token only, not the `--demo-cue-color` variable.
  const cueCount = (html: string) => html.match(/(?<![-\w])demo-cue(?![-\w])/g)?.length ?? 0

  it("marks only the first Paid button when asked, and none otherwise", () => {
    const withCue = renderToStaticMarkup(createElement(MockInboxSettleDemo, { locale: "en", visits, labels, cue: true }))
    expect(cueCount(withCue)).toBe(1)
    expect(withCue.indexOf("demo-cue")).toBeLessThan(withCue.indexOf("Bea"))
    const without = renderToStaticMarkup(createElement(MockInboxSettleDemo, { locale: "en", visits, labels }))
    expect(cueCount(without)).toBe(0)
  })

  it("marks the Calendar Paid button only while its cue is on", () => {
    const dataset = buildAppScreenDataset("independent_colorist", "en", EXAMPLE_MARKET)
    const calendar = (cue: boolean) =>
      renderToStaticMarkup(
        createElement(MockCalendarScreen, {
          dataset,
          paidLabel: "Paid",
          pendingLabel: "Pending",
          completionDemo: {
            completed: false,
            onToggle: () => {},
            buttonRef: null,
            payLabel: "Paid",
            unpaidLabel: "Unpaid",
            replayLabel: "Show again",
            cue,
          },
        }),
      )
    expect(cueCount(calendar(true))).toBe(1)
    expect(cueCount(calendar(false))).toBe(0)
  })

  it("animates transform and opacity only, and stops for reduced motion", () => {
    const keyframes = CSS.slice(CSS.indexOf("@keyframes demo-cue"), CSS.indexOf("@media (prefers-reduced-motion: reduce)", CSS.indexOf("@keyframes demo-cue")))
    expect(keyframes).toMatch(/opacity/)
    expect(keyframes).toMatch(/transform/)
    expect(keyframes).not.toMatch(/box-shadow|width|height|top|left/)
    expect(CSS).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.demo-cue::after \{\s*animation: none;/)
  })
})
