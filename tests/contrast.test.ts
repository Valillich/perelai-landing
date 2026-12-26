import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8")
const block = (selector: string) => css.slice(css.indexOf(`${selector} {`)).split("\n}")[0]
const themes = { light: block(":root"), dark: block(".dark") }

type Theme = keyof typeof themes
type Rgb = [number, number, number]

function color(theme: Theme, name: string): Rgb {
  const hex = themes[theme].match(new RegExp(`--${name}: #([0-9a-f]{6});`))?.[1]
  if (!hex) throw new Error(`--${name} is not a hex color in ${theme}`)
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
}

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: Rgb, b: Rgb) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const tint = (over: Rgb, base: Rgb, alpha: number) => over.map((c, i) => c * alpha + base[i] * (1 - alpha)) as Rgb

/** WCAG 2.2 AA for text below 24px (or 18.66px bold). */
const AA = 4.5

describe("text contrast", () => {
  it.each(["light", "dark"] as const)("%s: helper text reads on every surface it sits on", (theme) => {
    for (const surface of ["background", "card", "card-subtle", "band", "secondary"]) {
      expect(contrast(color(theme, "subtle-text"), color(theme, surface)), surface).toBeGreaterThanOrEqual(AA)
    }
  })

  it.each(["light", "dark"] as const)("%s: amounts read on a card and on their own tint", (theme) => {
    const success = color(theme, "success")
    const card = color(theme, "card")
    expect(contrast(success, card)).toBeGreaterThanOrEqual(AA)
    expect(contrast(success, tint(success, card, 0.1))).toBeGreaterThanOrEqual(AA)
  })

  it("brand buttons keep their label readable at rest and on hover", () => {
    const white: Rgb = [255, 255, 255]
    expect(contrast(white, color("light", "brand-600"))).toBeGreaterThanOrEqual(AA)
    expect(contrast(white, color("light", "brand-700"))).toBeGreaterThanOrEqual(AA)
    // Dark buttons use `dark:text-background dark:hover:bg-brand-500`.
    expect(contrast(color("dark", "background"), color("dark", "brand-600"))).toBeGreaterThanOrEqual(AA)
    expect(contrast(color("dark", "background"), color("dark", "brand-500"))).toBeGreaterThanOrEqual(AA)
  })

  it("brand labels on a brand tint use the stronger tone", () => {
    // `text-brand-700 dark:text-accent-purple-text` on `bg-brand-600/10`.
    const light = tint(color("light", "brand-600"), color("light", "background"), 0.1)
    const dark = tint(color("dark", "brand-600"), color("dark", "card"), 0.1)
    expect(contrast(color("light", "brand-700"), light)).toBeGreaterThanOrEqual(AA)
    expect(contrast(color("dark", "accent-purple-text"), dark)).toBeGreaterThanOrEqual(AA)
  })

  it.each([
    "components/homepage/hero.tsx",
    "components/cta-card.tsx",
    "components/landing/landing-header.tsx",
    "components/landing/support-contact.tsx",
    "components/niche/niche-page.tsx",
    "components/pricing/pricing-page.tsx",
    "components/devices/device-page.tsx",
  ])("%s: every brand button switches its label in the dark theme", (file) => {
    const source = readFileSync(join(process.cwd(), file), "utf8")
    const buttons = source.match(/"[^"]*\bbg-brand-600 [^"]*hover:bg-brand-700[^"]*"/g) ?? []
    expect(buttons.length).toBeGreaterThan(0)
    for (const button of buttons) {
      expect(button).toContain("dark:text-background")
      expect(button).toContain("dark:hover:bg-brand-500")
    }
  })
})
