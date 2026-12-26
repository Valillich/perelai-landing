import catalog from "@/data/niche-catalog.generated.json"
import { getNicheContent } from "@/content/niches"
import { getEnabledNichePages } from "@/config/niche-pages"
import { PRICING_CAPABILITY_KEYS, PRICING_MARKETS, PRICING_PLANS, PRICING_REVISION, isPurchaseMarket, monthlyPrice, pricingCurrency } from "@/content/pricing"
import devicesEn from "@/messages/en/devices.json"
import homeEn from "@/messages/en/home.json"
import pricingEn from "@/messages/en/pricing.json"
import { getPricingContactEmail } from "@/lib/pricing-contact"
import { SUPPORTED_MARKETS } from "@/lib/market"
import { isPaidSubscriptionsLive } from "@/lib/pricing-release"
import { toAbsoluteLandingUrl } from "@/lib/seo"

function bulletList(items: string[]): string {
  return items.map((item) => `- ${item}`).join("\n")
}

function monthlyPlans(): string[] {
  return [
    `Standard monthly prices by billing country (${PRICING_REVISION})`,
    ...PRICING_MARKETS.map(code => {
      const plans = PRICING_PLANS.map(plan =>
        `${plan.name}: ${monthlyPrice(code, plan.offerCode)}${pricingEn.plans.perMonth}`
      )
      const closed = isPaidSubscriptionsLive() && !isPurchaseMarket(code) ? `. ${pricingEn.plans.availability}` : ""
      return `${SUPPORTED_MARKETS[code].name} (${pricingCurrency(code)}): ${plans.join(", ")}; ${pricingEn.plans.perBusiness}${closed}`
    }),
    ...PRICING_PLANS.map(plan => {
      const capacity = pricingEn.plans[plan.code].capacity.replace("{limit}", String(plan.performerLimit))
      const adminNote = plan.code === "studio" ? ` ${pricingEn.plans.studio.admin}. ${pricingEn.plans.studio.adminNote}` : ""
      return `${plan.name}: ${capacity} ${pricingEn.plans[plan.code].access}.${adminNote}`
    }),
  ]
}

function supportDetails(): string[] {
  return [
    pricingEn.support.plans,
    pricingEn.support.trial,
    `Email ${getPricingContactEmail()}. ${devicesEn.help.privacy}`,
  ]
}

export function buildLlmsTxt(): string {
  const publishedNiches = getEnabledNichePages().map((page) => {
    const { hero } = getNicheContent(page, "en")
    return `[${hero.eyebrow}](${toAbsoluteLandingUrl(page.path)}): ${hero.subhead}`
  })
  const capabilities = PRICING_CAPABILITY_KEYS.map((key) => pricingEn.capabilities[key])
  const selectableTemplates = catalog.templates.filter(template => template.selectionAvailable === true)
  const selectableGroupIds = new Set(selectableTemplates.map(template => template.groupId))
  const selectableGroups = catalog.groups.filter(group => selectableGroupIds.has(group.id))
  const groups = selectableGroups.map((group) => group.label).join(", ")

  return [
    "# Perelai",
    "",
    homeEn.meta.description,
    "",
    "## What Perelai is",
    `Perelai: ${homeEn.meta.description} ${homeEn.finance.body}`,
    "",
    "## Core capabilities",
    bulletList([
      `${homeEn.hero.title} ${homeEn.hero.accent}`,
      homeEn.money.detail,
      homeEn.inbox.detail,
      homeEn.booking.detail,
      `${homeEn.prepayments.body} ${homeEn.prepayments.point3}`,
    ]),
    "",
    "## Platform & app stores",
    devicesEn.faq.a1,
    "",
    "## Who it is for",
    bulletList([
      "Independent service professionals.",
      `Small service teams of up to ${Math.max(...PRICING_PLANS.map(plan => plan.performerLimit))} service professionals.`,
    ]),
    "",
    "## Pages by profession",
    bulletList(publishedNiches),
    "",
    `## ${pricingEn.capabilities.title}`,
    bulletList(capabilities),
    "",
    "## Trial and monthly plans",
    bulletList([
      pricingEn.hero.body,
      pricingEn.trial.body,
      pricingEn.cta.micro,
      pricingEn.billing.body,
      ...monthlyPlans(),
      ...supportDetails(),
      pricingEn.market.billingCountry,
      pricingEn.plans.currency,
      ...(!isPaidSubscriptionsLive() ? [pricingEn.plans.availability] : []),
    ]),
    "",
    `## ${pricingEn.largerTeams.title}`,
    pricingEn.largerTeams.body,
    pricingEn.largerTeams.note,
    `${pricingEn.largerTeams.contact}: ${getPricingContactEmail()}`,
    "",
    "## What Perelai is not",
    bulletList([
      `${homeEn.not.item1Title} — ${homeEn.not.item1Body}`,
      `${homeEn.not.item2Title} — ${homeEn.not.item2Body}`,
      `${homeEn.not.item3Title} — ${homeEn.not.item3Body}`,
    ]),
    "",
    "## Supported business types",
    bulletList([
      `${selectableTemplates.length} selectable business types across ${selectableGroups.length} groups (${groups}).`,
    ]),
    "",
    "## Key URLs",
    bulletList([
      `[Homepage](${toAbsoluteLandingUrl("/")})`,
      `[Devices & Install](${toAbsoluteLandingUrl("/install")})`,
      `[Pricing](${toAbsoluteLandingUrl("/pricing")})`,
      `[Pricing in Markdown](${toAbsoluteLandingUrl("/pricing.md")})`,
      `[Terms](${toAbsoluteLandingUrl("/legal/terms")})`,
      `[Privacy](${toAbsoluteLandingUrl("/legal/privacy")})`,
    ]),
    "",
    "## Source freshness",
    bulletList([
      `Catalog commit: ${catalog.sourceCommit}`,
      `Generated at: ${catalog.generatedAt}`,
    ]),
    "",
    "llms.txt is optional discovery metadata for AI systems. It does not claim Google ranking impact.",
  ].join("\n")
}

export function buildPricingMarkdown(): string {
  const capabilities = PRICING_CAPABILITY_KEYS.map((key) => pricingEn.capabilities[key])

  return [
    "# Perelai Pricing",
    "",
    `Source page: ${toAbsoluteLandingUrl("/pricing")}`,
    "",
    "## Trial and monthly plans",
    bulletList([
      pricingEn.hero.body,
      pricingEn.trial.body,
      pricingEn.cta.micro,
      ...monthlyPlans(),
      ...supportDetails(),
      pricingEn.market.billingCountry,
      pricingEn.plans.currency,
      ...(!isPaidSubscriptionsLive() ? [pricingEn.plans.availability] : []),
      pricingEn.billing.body,
      pricingEn.billing.renewal,
    ]),
    "",
    `## ${pricingEn.largerTeams.title}`,
    pricingEn.largerTeams.body,
    pricingEn.largerTeams.note,
    `${pricingEn.largerTeams.contact}: ${getPricingContactEmail()}`,
    "",
    `## ${pricingEn.capabilities.title}`,
    bulletList(capabilities),
    "",
    "## FAQ",
    `- ${pricingEn.faq.q1} ${pricingEn.faq.a1}`,
    `- ${pricingEn.faq.q2} ${pricingEn.faq.a2}`,
    `- ${pricingEn.faq.q3} ${pricingEn.faq.a3}`,
    `- ${pricingEn.faq.q4} ${pricingEn.faq.a4}`,
    `- ${pricingEn.faq.q5} ${pricingEn.faq.a5}`,
    `- ${pricingEn.faq.q6} ${pricingEn.faq.a6}`,
    `- ${pricingEn.faq.q7} ${pricingEn.faq.a7}`,
    `- ${pricingEn.faq.q8} ${pricingEn.faq.a8}`,
    `- ${pricingEn.faq.q9} ${pricingEn.faq.a9}`,
  ].join("\n")
}
