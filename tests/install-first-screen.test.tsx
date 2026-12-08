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
import { inboxSettleLabel } from "@/lib/inbox-settle-demo"
import { visitPrepaymentValues } from "@/lib/launch-demo-fixture"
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

  it.each(PUBLISHED_LOCALES)("states the task with the demo's own amounts and the app's Paid word (%s)", (locale) => {
    const html = render(locale, createElement(DevicePage, { locale }))
    const demo = messagesByLocale[locale].devices.demo
    const paid = inboxSettleLabel(locale, "visit_detail.mark_as_paid")
    const values = visitPrepaymentValues(locale)

    for (const placeholder of ["{total}", "{prepayment}", "{balance}", "{paid}"]) {
      expect(demo.body, `${locale} demo.body ${placeholder}`).toContain(placeholder)
    }
    const section = html.slice(html.indexOf('id="demo"'), html.indexOf('id="help"'))
    expect(section).toContain(escapeHtml(demo.title))
    expect(section).toContain(values.total)
    expect(section).toContain(values.prepayment)
    expect(section).toContain(values.balance)
    // One visit, one Paid button, and no "mark all" for a single visit.
    expect(count(section, `<span>${escapeHtml(paid)}</span>`)).toBe(1)
    expect(section).not.toContain(escapeHtml(inboxSettleLabel(locale, "inbox.mark_all_paid")))
    expect(section).toContain("demo-cue")
  })

  it.each(PUBLISHED_LOCALES)("has a result line with the same amounts for after the press (%s)", (locale) => {
    const demo = messagesByLocale[locale].devices.demo
    expect(demo.doneTitle.trim().length, locale).toBeGreaterThan(0)
    for (const placeholder of ["{total}", "{prepayment}", "{balance}"]) {
      expect(demo.doneBody, `${locale} demo.doneBody ${placeholder}`).toContain(placeholder)
    }
    // The task shows first; the result is not in the first render.
    const html = render(locale, createElement(DevicePage, { locale }))
    expect(html).toContain(escapeHtml(demo.title))
    expect(html).not.toContain(escapeHtml(demo.doneTitle))
  })

  it("swaps the task for the result when the visit is paid, and back on replay", () => {
    const wrapper = readFileSync(join(process.cwd(), "components/devices/install-demo.tsx"), "utf8")
    const inbox = readFileSync(join(process.cwd(), "components/mock/MockInboxSettleDemo.tsx"), "utf8")
    expect(wrapper).toContain("onSettledChange={setSettled}")
    expect(wrapper).toMatch(/settled \? labels\.doneTitle : labels\.title/)
    expect(wrapper).toMatch(/settled \? labels\.doneBody : labels\.body/)
    expect(wrapper).toContain('aria-live="polite"')
    expect(inbox).toMatch(/const settled = remaining\.length === 0/)
    expect(inbox).toMatch(/onSettledChange\?\.\(settled\)/)
  })

  it("keeps both visits and the bulk button in the homepage demo", () => {
    const html = render("en", createElement(Hero, { locale: "en" }))
    expect(count(html, "<span>Paid</span>")).toBe(2)
    expect(html).toContain(escapeHtml(inboxSettleLabel("en", "inbox.mark_all_paid")))
  })
})

describe("/install help card: we add the visitor's services", () => {
  const email = getPricingContactEmail()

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
    expect(card).toContain(`href="mailto:${email}?subject=${escapeHtml(encodeURIComponent(help.mailSubject))}&amp;body=`)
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
    const { hero, demo, help } = messagesByLocale.ru.devices
    expect(hero.title).toBe("Perelai на телефоне")
    expect(hero.body).toBe(
      "Записывайте клиентов и отмечайте оплаты прямо в браузере. В примере ниже можно попробовать без регистрации.",
    )
    expect(hero.demo).toBe("Попробовать на примере")
    expect(hero.signup).toBe("Начать бесплатный период")
    expect(hero.trialMicro).toBe("21 день без карты.")
    expect(hero.loginPrompt).toBe("Уже пользуетесь Perelai? <login>Войти</login>")
    expect(hero.iphoneLink).toBe("Как добавить иконку на iPhone")
    expect(demo.title).toBe("Клиент доплатил за визит. Отметьте оплату.")
    expect(help.title).toBe("Поможем добавить ваши услуги")
    expect(help.body).toBe(
      "Пришлите ссылку на прайс или просто названия, цены и длительность нескольких услуг. Поможем внести их в Perelai и покажем, как записать первого клиента.",
    )
    expect(help.mailSubject).toBe("Помощь с настройкой услуг")
    expect(demo.doneTitle).toBe("Визит полностью оплачен.")
    expect(demo.doneBody).toBe("Клиент внёс {prepayment} авансом и доплатил {balance}. Итого {total}.")
    expect(messagesByLocale.ru.devices.limitations.supportSubject).toBe("Не получается добавить Perelai на iPhone")
    expect(messagesByLocale.ru.devices.cta.signup).toBe("Начать бесплатный период")
    expect(messagesByLocale.ru.devices.cta.title).toBe("Добавьте свои услуги и запишите первого клиента.")
    expect(messagesByLocale.ru.devices.limitations.noStore).toBe("Perelai нет в App Store и Google Play.")
    expect(messagesByLocale.ru.devices.hero).not.toHaveProperty("eyebrow")
  })

  it("en", () => {
    const { hero } = messagesByLocale.en.devices
    expect(hero.title).toBe("Open Perelai on your phone")
    expect(hero.body).toBe(
      "Manage appointments and track payments in your browser. Try the demo without installing anything or signing up.",
    )
    expect(hero.demo).toBe("Try the demo")
    expect(hero.signup).toBe("Start free trial")
    expect(hero.trialMicro).toBe("21 days. No card required.")
    expect(hero.loginPrompt).toBe("Already use Perelai? <login>Log in</login>")
    expect(hero.iphoneLink).toBe("How to add Perelai to your iPhone Home Screen")
  })
})
