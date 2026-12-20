import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { NextIntlClientProvider } from "next-intl"
import { describe, expect, it, vi } from "vitest"
import { DevicePage } from "@/components/devices/device-page"
import { Hero } from "@/components/homepage/hero"
import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { messagesByLocale } from "@/i18n/messages"
import { PhoneResult } from "@/components/devices/phone-result"
import { railLabel } from "@/components/mock/MockDesktopRail"
import { buildAppScreenDataset, formatDayTotal } from "@/lib/app-screen-mock"
import { buildInboxDemoVisits } from "@/lib/inbox-demo-visits"
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { buildInstallDemoDataset, demoHint, installPhoneLabel } from "@/lib/install-demo"
import { formatDemoVisitTime, VISIT_PREPAYMENT_DEMO } from "@/lib/launch-demo-fixture"
import { EXAMPLE_MARKET } from "@/lib/market"
import { getPricingContactEmail } from "@/lib/pricing-contact"

vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...props }: { children: ReactNode; href: string }) =>
    createElement("a", props, children),
  usePathname: () => "/install",
}))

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
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

const count = (html: string, needle: string) => html.split(needle).length - 1

describe("/install first screen: try one task before signing up or installing", () => {
  it.each(PUBLISHED_LOCALES)("offers the demo, the trial, login and the iPhone steps in that order (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const hero = messagesByLocale[locale].devices.hero
    const at = (text: string) => html.indexOf(text)

    const title = at(`>${escapeHtml(hero.title)}</h1>`)
    const demoLink = at('href="#demo"')
    const signup = at(escapeHtml(hero.signup))
    const trial = at(escapeHtml(hero.trialMicro))
    const login = at(`>${escapeHtml(hero.loginPrompt.match(/<login>(.*)<\/login>/)![1])}</a>`)
    const iphone = at(`href="#iphone"`)
    const demo = at('id="demo"')

    expect(title, "h1").toBeGreaterThan(-1)
    expect(demoLink, "demo link after the title").toBeGreaterThan(title)
    expect(signup, "signup after the demo link").toBeGreaterThan(demoLink)
    expect(trial, "trial terms under signup").toBeGreaterThan(signup)
    expect(login, "login after the trial terms").toBeGreaterThan(trial)
    expect(iphone, "iPhone steps link after login").toBeGreaterThan(login)
    expect(demo, "demo after the text").toBeGreaterThan(iphone)
    // The whole first screen asks for nothing to be installed or downloaded.
    expect(html.slice(0, demo)).not.toMatch(/App Store|Google Play|download/i)
  })

  const demoSection = (html: string) => html.slice(html.indexOf('id="demo"'), html.indexOf('id="help"'))
  const time = (locale: PublishedLocale) => formatDemoVisitTime(locale, VISIT_PREPAYMENT_DEMO.hourUtc)

  it.each(PUBLISHED_LOCALES)("heads the phone with a light h2, and puts the hint and caption under it (%s)", (locale) => {
    const section = demoSection(render(locale, createElement(DevicePage, { locale })))
    const { demo, hero } = messagesByLocale[locale].devices
    const paid = inboxSettleLabel(locale, "visit_detail.mark_as_paid")
    const task = demo.task.replace("{time}", time(locale)).replace("{paid}", paid)
    const frame = section.indexOf("mock-device-bezel")

    const heading = section.match(/<h2 class="([^"]*)">([^<]*)<\/h2>/)
    expect(heading?.[2]).toBe(escapeHtml(demo.title))
    expect(heading?.[1]).toContain("text-[15px]")
    expect(section.indexOf(heading![0])).toBeLessThan(frame)

    const hint = section.indexOf('aria-live="polite" data-demo-hint=""')
    expect(hint, "the live hint is under the phone, not above it").toBeGreaterThan(frame)
    expect(section.slice(0, frame)).not.toContain("data-demo-hint")
    expect(section.slice(hint, section.indexOf("</p>", hint)), "the task shows first").toMatch(
      new RegExp(`>${escapeHtml(task).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
    )
    // Quiet text, then the "Example data" caption.
    expect(section.slice(section.lastIndexOf("<div", hint), hint)).toContain("text-[12px] font-medium")
    expect(section.indexOf(`>${escapeHtml(hero.caption)}</p>`)).toBeGreaterThan(hint)
    // The space of the longer text is reserved by invisible copies.
    expect(section).toContain(`<p aria-hidden="true" class="invisible col-start-1 row-start-1">${escapeHtml(task)}</p>`)
    // The {time} and {paid} values are the exact strings on the calendar card.
    expect(section.slice(frame)).toContain(`>${escapeHtml(time(locale))}</span>`)
    expect(count(section, `${escapeHtml(paid)}</button>`), "exactly one Paid button").toBe(1)
    expect(section).not.toContain(escapeHtml(inboxSettleLabel(locale, "inbox.mark_all_paid")))
    expect(section.match(/(?<![-\w])demo-cue(?![-\w])/g), "one press hint, on the Paid button").toHaveLength(1)
  })

  it("shows the task only beside a Paid button, and the result on every tab", () => {
    const labels = { task: "T", done: "D" }
    expect(demoHint({ paid: false, tab: "calendar", inboxOpen: false }, labels)).toBe("T")
    expect(demoHint({ paid: false, tab: "clients", inboxOpen: false }, labels)).toBe("")
    expect(demoHint({ paid: false, tab: "finance", inboxOpen: false }, labels)).toBe("")
    expect(demoHint({ paid: false, tab: "calendar", inboxOpen: true }, labels)).toBe("T")
    expect(demoHint({ paid: false, tab: "settings", inboxOpen: false }, labels), "Settings before the press").toBe("")
    for (const tab of ["calendar", "clients", "finance", "settings"]) {
      expect(demoHint({ paid: true, tab, inboxOpen: false }, labels)).toBe("D")
    }
    for (const paid of [true, false]) {
      expect(demoHint({ paid, tab: "calendar", inboxOpen: false, onDemoDay: false }, labels)).toBe("")
      expect(demoHint({ paid, tab: "calendar", inboxOpen: true, onDemoDay: false }, labels)).toBe(paid ? "D" : "T")
    }
  })

  it("pulses the Inbox dot while any visit is unpaid, and not for reduced motion", () => {
    const phone = readFileSync(join(process.cwd(), "components/devices/install-phone-demo.tsx"), "utf8")
    expect(phone).toMatch(/\{paidIds.length < month.inbox.length && \(\s*<span[\s\S]*?className="inbox-unread-pulse /)
    const html = render("en", createElement(DevicePage, { locale: "en" }))
    expect(html.match(/inbox-unread-pulse/g)).toHaveLength(1)
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8")
    const keyframes = css.slice(css.indexOf("@keyframes inbox-unread-pulse"), css.indexOf("@media", css.indexOf("@keyframes inbox-unread-pulse")))
    expect(keyframes).toMatch(/opacity/)
    expect(keyframes).toMatch(/transform/)
    expect(keyframes).not.toMatch(/box-shadow|width|height|top|left/)
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.inbox-unread-pulse::after \{\s*animation: none;/)
  })

  it.each(PUBLISHED_LOCALES)("lets assistive technology read the Finance and Clients screens (%s)", (locale) => {
    const section = demoSection(render(locale, createElement(DevicePage, { locale })))
    const screen = (id: string) => {
      const start = section.indexOf(`data-phone-screen="${id}"`)
      return section.slice(start, section.indexOf("data-phone-screen=", start + 10))
    }
    const finance = screen("finance")
    expect(finance).not.toContain('class="flex flex-col" aria-hidden="true"')
    expect(finance).not.toContain('class="mt-4" aria-hidden="true"')
    const dataset = buildAppScreenDataset("independent_colorist", locale, EXAMPLE_MARKET, "2026-12-15T12:00:00.000Z")
    expect(finance).toContain(`>${escapeHtml(dataset.base.labels["chart_labels.revenue"])}</p>`)
    expect(finance).toContain(`>${escapeHtml(dataset.feed[0].dateLabel)}</p>`)
    const clients = section.slice(section.indexOf('data-phone-screen="clients"'), section.indexOf('data-phone-screen="finance"'))
    expect(clients).toContain(`>${escapeHtml(installPhoneLabel(locale, "clients_page.kpi_total"))}</p>`)
    expect(clients.match(/data-client-row=""/g)).toHaveLength(5)
  })

  it.each(PUBLISHED_LOCALES)("is a live phone: four nav buttons in the app's order, Calendar current (%s)", (locale) => {
    const section = demoSection(render(locale, createElement(DevicePage, { locale })))
    const keys = ["nav.calendar", "clients", "finance", "settings"] as const
    const labels = new Set(keys.map((key) => escapeHtml(railLabel(locale, key))))
    const navButtons = [...section.matchAll(/<button type="button" aria-label="([^"]*)"[^>]*>/g)].filter((match) =>
      labels.has(match[1]),
    )

    expect(navButtons.map((match) => match[1])).toEqual(keys.map((key) => escapeHtml(railLabel(locale, key))))
    expect(navButtons[0][0]).toContain('aria-current="true"')
    for (const match of navButtons.slice(1)) expect(match[0]).not.toContain("aria-current")
    // Inactive screens stay in the DOM, hidden and inert.
    expect(section).toContain('data-phone-screen="calendar" class=')
    expect(section).toContain('data-phone-screen="clients" hidden="" inert=""')
    expect(section).toContain('data-phone-screen="finance" hidden="" inert=""')
    expect(section).toContain('data-phone-screen="settings" hidden="" inert=""')
    // The phone itself is not hidden from assistive technology.
    const frame = section.indexOf('<div class="flex overflow-hidden border border-border bg-card mock-device-bezel')
    expect(frame).toBeGreaterThan(-1)
    expect(section.slice(0, frame)).not.toContain('aria-hidden="true"><div class="flex overflow-hidden')
  })

  it.each(PUBLISHED_LOCALES)("has the app's Inbox button with an unread dot, and the sheet closed (%s)", (locale) => {
    const section = demoSection(render(locale, createElement(DevicePage, { locale })))
    const button = section.match(/<button type="button" aria-label="([^"]*)" aria-haspopup="dialog" aria-expanded="false"/)
    expect(button?.[1]).toBe(escapeHtml(installPhoneLabel(locale, "calendar.open_inbox")))
    expect(section).toContain("data-unread-dot")
    expect(section).not.toContain('role="dialog"')
    // The Clients tab opens straight on the app's KPI tiles: the bottom bar
    // already names the screen, so it carries no heading of its own.
    const clientsStart = section.indexOf('data-phone-screen="clients"')
    expect(clientsStart).toBeGreaterThan(-1)
    const clients = section.slice(clientsStart, section.indexOf('data-phone-screen="', clientsStart + 1))
    expect(clients).not.toContain(`>${escapeHtml(railLabel(locale, "clients"))}</span></h3>`)
    expect(clients).toContain(escapeHtml(installPhoneLabel(locale, "clients_page.kpi_total")))
  })

  it.each(PUBLISHED_LOCALES)("opens the month with one keyboard stop on the demo day (%s)", (locale) => {
    const section = demoSection(render(locale, createElement(DevicePage, { locale })))
    const buttons = section.match(/<button [^>]*data-day="\d+"[^>]*>/g) ?? []
    expect(buttons.length).toBeGreaterThanOrEqual(28)
    expect(buttons.filter((button) => button.includes('tabindex="0"'))).toEqual([buttons[14]])
    expect(buttons[14]).toContain('aria-current="date"')
    expect(buttons[14]).toContain('aria-pressed="true"')
    expect(buttons.every((button) => button.includes("aria-label="))).toBe(true)
    expect(section.slice(0, section.indexOf('data-phone-screen="clients"'))).not.toMatch(/lucide-chevron-(left|right)/)
  })

  it.each(PUBLISHED_LOCALES)("starts the day total with the $50 prepayment only (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const dataset = buildAppScreenDataset("independent_colorist", locale, EXAMPLE_MARKET, "2026-12-15T12:00:00.000Z")
    const [visit] = buildInboxDemoVisits(dataset)
    const day = buildInstallDemoDataset(dataset, visit)
    const total = day.calendarCells.find((cell) => cell.isSelected)!.total!
    const paidVisits = day.base.visits.slice(1).reduce((sum, paidVisit) => sum + paidVisit.amount, 0)
    expect(total).toBe(paidVisits + VISIT_PREPAYMENT_DEMO.prepayment)
    expect(demoSection(html)).toContain(`>${formatDayTotal(total)}</span>`)
  })

  it("shares one paid state between the Calendar, the Inbox sheet and Finance", () => {
    const phone = readFileSync(join(process.cwd(), "components/devices/install-phone-demo.tsx"), "utf8")
    expect(phone).toContain("completed: paid,")
    expect(phone).toContain("paidIds={paidIds}")
    expect(phone).toContain("onPaidIdsChange={updatePayments}")
    expect(phone).toContain("dataset={view.finance} readable")
    expect(phone).toContain("{hint}")
    expect(phone).toContain("view={view.clients}")
    expect(phone).toContain('aria-live="polite"')
    // The sheet: dialog, Esc, backdrop, focus in and back, reduced motion.
    expect(phone).toContain('role="dialog"')
    expect(phone).toContain('event.key === "Escape"')
    expect(phone).toMatch(/data-sheet-backdrop=""[\s\S]*?onClick=\{closeInbox\}/)
    expect(phone).toContain("sheet.current?.focus(")
    expect(phone).toContain("inboxButton.current?.focus(")
    expect(phone).toContain("useReducedMotion")
    expect(phone).toContain('<DeviceFrame size="phone"')
    // No CSS zoom: the phone fits 375px as drawn, so Paid keeps its 36px.
    expect(phone).not.toMatch(/zoom/)
  })

  it("keeps both visits and the bulk button in the homepage demo", () => {
    const html = render("en", createElement(Hero, { locale: "en" }))
    expect(count(html, "<span>Paid</span>")).toBe(2)
    expect(html).toContain(escapeHtml(inboxSettleLabel("en", "inbox.mark_all_paid")))
  })
})

describe("/install copy for the phone demo", () => {
  it.each(PUBLISHED_LOCALES)("has the task and the result with their placeholders, and no old demo keys (%s)", (locale) => {
    const { demo, result } = messagesByLocale[locale].devices
    expect(Object.keys(demo).sort()).toEqual(["done", "task", "title"])
    expect(demo.title.trim().length, `${locale} title`).toBeGreaterThan(0)
    expect(demo.title.length, `${locale} title stays short`).toBeLessThanOrEqual(24)
    for (const placeholder of ["{time}", "{paid}"]) expect(demo.task, `${locale} task`).toContain(placeholder)
    for (const placeholder of ["{prepayment}", "{balance}", "{total}"]) expect(demo.done, `${locale} done`).toContain(placeholder)
    expect(Object.keys(result).sort()).toEqual(["fromIcon", "ownWindow"])
  })

  it.each(PUBLISHED_LOCALES)("section 2 shows the Home Screen phone only, with its caption (%s)", (locale) => {
    const html = render(locale, createElement(PhoneResult))
    const { result } = messagesByLocale[locale].devices
    expect(count(html, "mock-device-bezel"), "one phone").toBe(1)
    expect(html).toContain(">Perelai</span>")
    expect(html).not.toContain(escapeHtml(railLabel(locale, "nav.calendar")))
    expect(html).toContain(escapeHtml(result.fromIcon))
    expect(html).toContain(escapeHtml(result.ownWindow))
  })
})

describe("/install help card: guidance on one service", () => {
  const email = getPricingContactEmail()

  it("offers a worked example without promising catalog entry on the visitor’s behalf", () => {
    const { help } = messagesByLocale.ru.devices
    expect(help.title).toBe("Разберём ваш прайс на примере одной услуги")
    expect(help.body).toBe(
      "Пришлите ссылку на публичный прайс или названия, цены и длительность двух-трёх услуг. Покажем, что добавить в каталог и как сделать первую запись.",
    )
    expect(help.mailSubject).toBe("Настройка услуг в Perelai")
  })

  it.each(PUBLISHED_LOCALES)("comes right after the demo, before the iPhone steps (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const help = html.indexOf('id="help"')
    expect(help).toBeGreaterThan(html.indexOf('id="demo"'))
    expect(help).toBeLessThan(html.indexOf('id="iphone"'))
  })

  it.each(PUBLISHED_LOCALES)("drafts the email and shows the address and subject to copy (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const help = messagesByLocale[locale].devices.help
    const card = html.slice(html.indexOf('id="help"'), html.indexOf("</section>", html.indexOf('id="help"')))

    expect(card).toContain(escapeHtml(help.title))
    expect(card).toContain(`href="mailto:${email}?subject=${escapeHtml(encodeURIComponent(help.mailSubject))}&amp;body=${escapeHtml(encodeURIComponent(help.mailBody))}"`)
    expect(card).toContain(escapeHtml(help.response))
    expect(card).toContain(escapeHtml(help.privacy))
    expect(card).toContain(escapeHtml(help.emailHint))
    const prefix = locale === "en" ? "" : `/${locale}`
    expect(card).toContain(`href="${prefix}/legal/terms"`)
    expect(card).toContain(`href="${prefix}/legal/privacy"`)
    expect(card.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2)
    expect(card).toContain(`aria-label="${escapeHtml(`${help.copyField}: ${help.recipient}`)}"`)
    expect(card).toContain(`aria-label="${escapeHtml(`${help.copyField}: ${help.subjectLabel}`)}"`)
    expect(card).toContain(`>${email}</span>`)
    expect(card).toContain(`>${escapeHtml(help.mailSubject)}</span>`)
  })
})

describe("/install: install trouble and the closing button", () => {
  const email = getPricingContactEmail()

  it.each(PUBLISHED_LOCALES)("the App Store block gives an iPhone support subject, not the services card (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const { limitations, help } = messagesByLocale[locale].devices
    expect(limitations.storeBody, locale).not.toMatch(/<help>/)
    expect(html).not.toContain('href="#help"')
    const block = html.slice(html.indexOf(escapeHtml(limitations.storeTitle)))
    expect(block).toContain(`>${email}</span>`)
    expect(block).toContain(`>${escapeHtml(limitations.supportSubject)}</span>`)
    expect(limitations.supportSubject, locale).not.toBe(help.mailSubject)
  })

  it.each(PUBLISHED_LOCALES)("the closing signup button says the same as the first one (%s)", (locale) => {
    const devices = messagesByLocale[locale].devices
    expect(devices.cta.signup).toBe(devices.hero.signup)
  })

  it("brand buttons switch to dark text in the dark theme", () => {
    const page = readFileSync(join(process.cwd(), "components/devices/device-page.tsx"), "utf8")
    expect(page).toMatch(/href="#demo"[\s\S]*?lg:hidden dark:text-background/)
    expect(page).toContain("lg:dark:text-background")
    expect(page).toMatch(/install_final_signup[\s\S]*?dark:text-background/)
  })
})

describe("owner-approved Russian and English source copy (2026-12-08)", () => {
  it("ru", () => {
    const { hero, demo } = messagesByLocale.ru.devices
    expect(hero.title).toBe("Perelai на телефоне")
    expect(hero.body).toBe(
      "Записывайте клиентов и отмечайте оплаты прямо в браузере. Попробуйте на примере одного визита — без установки и регистрации.",
    )
    expect(hero.demo).toBe("Попробовать на примере")
    expect(hero.signup).toBe("Создать аккаунт")
    expect(hero.trialMicro).toBe("21 день бесплатно, без карты.")
    expect(hero.loginPrompt).toBe("Уже пользуетесь Perelai? <login>Войти</login>")
    expect(hero.iphoneLink).toBe("Как добавить иконку на iPhone")
    expect(demo.title).toBe("Пример без регистрации")
    expect(demo.task).toBe("У визита на {time} нажмите «{paid}».")
    expect(demo.done).toBe("Визит оплачен полностью. Аванс — {prepayment}, доплата — {balance}. Всего {total}.")
    expect(messagesByLocale.ru.devices.limitations.supportSubject).toBe("Не получается добавить Perelai на iPhone")
    expect(messagesByLocale.ru.devices.cta.signup).toBe("Создать аккаунт")
    expect(messagesByLocale.ru.devices.cta.title).toBe("Добавьте свои услуги и запишите первого клиента.")
    expect(messagesByLocale.ru.devices.limitations.noStore).toBe("Perelai нет в App Store и Google Play.")
    expect(messagesByLocale.ru.devices.hero).not.toHaveProperty("eyebrow")
  })

  it("en", () => {
    const { hero, demo } = messagesByLocale.en.devices
    expect(demo.title).toBe("Demo without sign-up")
    expect(demo.task).toBe("Tap “{paid}” on the {time} visit.")
    expect(demo.done).toBe("Paid in full. Deposit: {prepayment}. Final payment: {balance}. Total: {total}.")
    expect(hero.title).toBe("Perelai on your phone")
    expect(hero.body).toBe(
      "Book clients and record payments in your browser. Try it with a sample appointment without installing anything or signing up.",
    )
    expect(hero.demo).toBe("Try the demo")
    expect(hero.signup).toBe("Create an account")
    expect(hero.trialMicro).toBe("21 days free. No card required.")
    expect(hero.loginPrompt).toBe("Already use Perelai? <login>Log in</login>")
    expect(hero.iphoneLink).toBe("How to add Perelai to your iPhone Home Screen")
  })
})
