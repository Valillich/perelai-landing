import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { NextIntlClientProvider } from "next-intl"
import { FIRST_SCREEN_MS, HeroShowcase, ROTATE_MS } from "@/components/homepage/hero-showcase"
import { buildAppScreenDataset } from "@/lib/app-screen-mock"
import { VISIT_PREPAYMENT_DEMO, VISIT_WITHOUT_PREPAYMENT_DEMO } from "@/lib/launch-demo-fixture"
import enHome from "@/messages/en/home.json"
import uiStrings from "@/data/app-ui-strings.generated.json"

const REFERENCE = "2026-12-15T12:00:00.000Z"

const dataset = buildAppScreenDataset("independent_colorist", "en", "US", REFERENCE)
const labels = {
  ariaLabel: enHome.hero.showcase.ariaLabel,
  calendarTab: enHome.hero.showcase.calendarTab,
  financeTab: enHome.hero.showcase.financeTab,
  pending: enHome.hero.showcase.pending,
  caption: enHome.hero.imageCaption,
  categoryColor: enHome.finance.fixture.category.color,
  categoryStyling: enHome.finance.fixture.category.styling,
  openOrders: enHome.finance.fixture.openOrders,
  inboxReplay: enHome.hero.showcase.inboxReplay,
  inboxSummary: "Example Inbox summary",
  calendarUnpaid: enHome.hero.showcase.calendarUnpaid,
}
const inboxVisits = [
  { ...VISIT_PREPAYMENT_DEMO, serviceName: "Dimensional Color / Balayage", clientName: "Ana" },
  { ...VISIT_WITHOUT_PREPAYMENT_DEMO, serviceName: "Consultation", clientName: "Mia" },
]
const inboxTab = uiStrings.locales.en["inbox.title"]

describe("HeroShowcase inbox-first order and accessibility contract (DC1)", () => {
  it("renders Inbox, then Calendar, then Finance in the sr-only summary and tab markup", () => {
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale: "en",
        messages: { home: enHome },
        children: createElement(HeroShowcase, { dataset, labels, inboxVisits }),
      }),
    )

    const srOnlyMatch = html.match(/sr-only[^>]*>([^<]+)/)
    expect(srOnlyMatch?.[1]).toContain(`${inboxTab}, ${labels.calendarTab}, ${labels.financeTab}`)

    const inboxTabIndex = html.indexOf(`>${inboxTab}</button>`)
    const calendarTabIndex = html.indexOf(`>${labels.calendarTab}</button>`)
    const financeTabIndex = html.indexOf(`>${labels.financeTab}</button>`)
    expect(inboxTabIndex).toBeGreaterThan(-1)
    expect(calendarTabIndex).toBeGreaterThan(inboxTabIndex)
    expect(financeTabIndex).toBeGreaterThan(calendarTabIndex)

    // All screens share one grid cell, so Calendar markup is present on first
    // paint and reserves the height (CLS 0), only hidden.
    // The status badge uses the same app word as the button (FC2/FC12).
    expect(html).toContain(`>${uiStrings.locales.en["visit_detail.mark_as_paid"]}<`)
    expect(html).not.toContain("Settled")
    expect(html).toContain(labels.calendarUnpaid)
    // The Calendar demo settles the visit with the app's own "Paid" action
    // (FC2/FC12: completing a visit is not paying for it).
    expect(html).toContain(`${uiStrings.locales.en["visit_detail.mark_as_paid"]}</button>`)
    expect(html).not.toMatch(/Complete visit/)
  })

  it("renders the Inbox demo first with manual, keyboard-accessible screen controls", () => {
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale: "en",
        messages: { home: enHome },
        children: createElement(HeroShowcase, { dataset, labels, inboxVisits }),
      }),
    )

    // Inbox tab is selected on initial render; Calendar and Finance follow
    expect(html).toMatch(new RegExp(`aria-current="true"[^>]*>${inboxTab}</button>`))
    expect(html).toMatch(new RegExp(`aria-current="false"[^>]*>${labels.calendarTab}</button>`))
    expect(html).toMatch(new RegExp(`aria-current="false"[^>]*>${labels.financeTab}</button>`))

    expect(html).not.toContain('aria-pressed=')
    expect(html).toContain('focus-visible:ring-2')
  })
})

describe("Calendar demo day total follows the app's paid amount", () => {
  it("shows only paid visits in the selected day, and grows once the demo visit is paid", async () => {
    const { MockCalendarScreen } = await import("@/components/mock/MockCalendarScreen")
    const { formatDayTotal, UNPAID_DEMO_VISIT_INDEX } = await import("@/lib/app-screen-mock")
    const visits = dataset.base.visits
    const unpaid = visits[UNPAID_DEMO_VISIT_INDEX].amount
    const paidTotal = visits.reduce((sum, visit) => sum + visit.amount, 0) - unpaid
    const selected = dataset.calendarCells.find((cell) => cell.isSelected)
    expect(selected?.total).toBe(paidTotal)

    const render = (completed: boolean) =>
      renderToStaticMarkup(
        createElement(MockCalendarScreen, {
          dataset,
          paidLabel: uiStrings.locales.en["visit_detail.mark_as_paid"],
          pendingLabel: labels.pending,
          completionDemo: {
            completed,
            onToggle: () => {},
            buttonRef: { current: null },
            payLabel: "Paid",
            unpaidLabel: labels.calendarUnpaid,
            replayLabel: labels.inboxReplay,
          },
        }),
      )

    expect(render(false)).toContain(`>${formatDayTotal(paidTotal)}<`)
    expect(render(true)).toContain(`>${formatDayTotal(paidTotal + unpaid)}<`)
  })
})

describe("HeroShowcase advances on its own until the visitor takes over", () => {
  const source = readFileSync(join(process.cwd(), "components/homepage/hero-showcase.tsx"), "utf8")

  it("moves Inbox → Calendar → Finance on a timer and wraps around", () => {
    expect(ROTATE_MS).toBeGreaterThanOrEqual(5000)
    expect(source).toMatch(/window\.setTimeout\(\(\) => setIndex\(\(current\) => \(current \+ 1\) % screens\.length\), dwell\)/)
    expect(source).toContain("index === 0 ? FIRST_SCREEN_MS : ROTATE_MS")
    expect(source).toContain("window.clearTimeout(timer)")
    // The Inbox has an action to understand, so it stays longer than the rest.
    expect(FIRST_SCREEN_MS).toBeGreaterThan(ROTATE_MS)
  })

  it("stops for good on a tab pick or any press on a control inside a mock", () => {
    expect(source).toMatch(/onClick=\{\(\) => \{\s*setIndex\(screenIndex\)\s*setStopped\(true\)/)
    expect(source).toMatch(/onClickCapture=\{\(event\) => \{\s*if \(\(event\.target as Element\)\.closest\("button"\)\) setStopped\(true\)/)
    // Nothing ever sets it back.
    expect(source).not.toContain("setStopped(false)")
  })

  it("stops for good when a finger lands on the preview", () => {
    expect(source).toMatch(/onPointerDown=\{\(event\) => event\.pointerType === "touch" && setStopped\(true\)\}/)
  })

  it("pauses on mouse hover and keyboard focus, and never runs with reduced motion", () => {
    expect(source).toContain("const rotating = !stopped && !hovered && !focused && !prefersReducedMotion")
    expect(source).toMatch(/onPointerEnter=\{\(event\) => event\.pointerType === "mouse" && setHovered\(true\)\}/)
    expect(source).toMatch(/event\.currentTarget\.contains\(event\.relatedTarget/)
  })

  it("starts on the Inbox screen", () => {
    const html = renderToStaticMarkup(
      createElement(NextIntlClientProvider, {
        locale: "en",
        messages: { home: enHome },
        children: createElement(HeroShowcase, { dataset, labels, inboxVisits }),
      }),
    )
    expect(html).toMatch(new RegExp(`aria-current="true"[^>]*>${inboxTab}</button>`))
  })
})
